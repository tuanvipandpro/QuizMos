import { createFirebaseVerifier } from '../auth.js';
import { ApiError } from '../config.js';
import { createSourceMirror } from './mirror.js';
import { createQuizStorage } from './storage.js';
import { fail } from './records.js';

async function body(request) {
  if (!request.headers.get('Content-Type')?.startsWith('application/json') || !request.body)
    fail('INVALID');
  const limit = 1024 * 1024;
  if (Number(request.headers.get('Content-Length')) > limit) fail('SIZE', 413);
  const reader = request.body.getReader(),
    chunks = [];
  let bytes = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > limit) {
      await reader.cancel();
      fail('SIZE', 413);
    }
    chunks.push(value);
  }
  try {
    return JSON.parse(
      new TextDecoder('utf-8', { fatal: true }).decode(await new Blob(chunks).arrayBuffer())
    );
  } catch {
    fail('INVALID');
  }
}
export function createCustomWorker({
  verify = createFirebaseVerifier(),
  makeMirror = createSourceMirror,
  now = Date.now,
} = {}) {
  let mirror, previousEnv;
  function services(env) {
    if (!mirror || previousEnv !== env) {
      mirror = makeMirror(env);
      previousEnv = env;
    }
    return { mirror, storage: createQuizStorage(env.QUIZZES_DB, env.QUIZZES_BUCKET, mirror, now) };
  }
  return {
    async fetch(request, env) {
      const url = new URL(request.url),
        origin = request.headers.get('origin');
      const headers = {
        'Cache-Control': 'private, no-store',
        'Content-Type': 'application/json',
        Vary: 'Origin',
      };
      const reply = (value, status = 200) =>
        new Response(JSON.stringify(value), { status, headers });
      try {
        if (origin) {
          if (
            !(env.ALLOWED_ORIGINS || '')
              .split(',')
              .map((s) => s.trim())
              .includes(origin)
          )
            fail('PERMISSION', 403);
          headers['Access-Control-Allow-Origin'] = origin;
        }
        const match =
          /^\/v1\/custom-quizzes(?:\/(slot-[123])(?:\/(content|checkpoint|import))?)?$/.exec(
            url.pathname
          );
        if (!match) fail('MISSING', 404);
        if (request.method === 'OPTIONS')
          return new Response(null, {
            status: 204,
            headers: {
              ...headers,
              'Access-Control-Allow-Methods': 'GET,POST,PATCH,PUT,DELETE,OPTIONS',
              'Access-Control-Allow-Headers': 'Authorization,Content-Type',
            },
          });
        const uid = await verify(request, env.FIREBASE_PROJECT_ID, now());
        if (uid.includes('/')) fail('AUTH', 401);
        if (!env.QUIZZES_DB || !env.QUIZZES_BUCKET || !['live', 'import'].includes(env.CUSTOM_MODE))
          fail('MAINTENANCE', 503);
        const { mirror, storage } = services(env);
        const [, slot, operation] = match;
        if (env.CUSTOM_MODE === 'live') await storage.checkTraffic(uid);
        const mode = await mirror.mode();
        if (env.CUSTOM_MODE === 'import') {
          if (mode !== 'frozen' || !env.MIGRATION_UID || uid !== env.MIGRATION_UID)
            fail('PERMISSION', 403);
          if (!slot && request.method === 'GET' && url.searchParams.has('inventory'))
            return reply(await storage.inventory(url.searchParams.get('after')));
          if (request.method === 'GET' && url.searchParams.has('owner')) {
            const owner = url.searchParams.get('owner');
            if (!owner || owner.includes('/') || owner.length > 128) fail('INVALID');
            if (!slot) return reply(await storage.list(owner));
            if (operation === 'content')
              return reply(
                await storage.read(
                  owner,
                  slot,
                  url.searchParams.get('instance'),
                  Number(url.searchParams.get('version'))
                )
              );
          }
          if (!slot || operation !== 'import' || request.method !== 'PUT') fail('MAINTENANCE', 503);
          const input = await body(request);
          return reply(await storage.mutate(input.owner, 'import', slot, input));
        }
        if (mode !== 'cloudflare') fail('MAINTENANCE', 503);
        if (!slot && request.method === 'GET') return reply(await storage.list(uid));
        if (slot && operation === 'content' && request.method === 'GET')
          return reply(
            await storage.read(
              uid,
              slot,
              url.searchParams.get('instance'),
              Number(url.searchParams.get('version'))
            )
          );
        const kind =
          !slot && request.method === 'POST'
            ? 'create'
            : slot && !operation && request.method === 'PATCH'
              ? 'rename'
              : slot && !operation && request.method === 'DELETE'
                ? 'remove'
                : operation === 'content' && request.method === 'PUT'
                  ? 'replace'
                  : operation === 'checkpoint' && request.method === 'PUT'
                    ? 'checkpoint'
                    : null;
        if (!kind) fail('METHOD', 405);
        return reply(await storage.mutate(uid, kind, slot || null, await body(request)));
      } catch (error) {
        if (error instanceof ApiError) return reply({ error: error.code }, error.status);
        if (typeof error.code === 'string' && error.code.startsWith('CUSTOM_'))
          return reply({ error: error.code.slice(7) }, error.code === 'CUSTOM_SIZE' ? 413 : 400);
        return reply({ error: 'UNAVAILABLE' }, 503);
      }
    },
    async scheduled(_event, env) {
      if (!['live', 'import'].includes(env.CUSTOM_MODE)) return;
      const { mirror, storage } = services(env);
      if ((await mirror.mode()) === (env.CUSTOM_MODE === 'live' ? 'cloudflare' : 'frozen'))
        await storage.reconcile();
    },
  };
}
export default createCustomWorker();
