import { Miniflare } from 'miniflare';
import { readFile } from 'node:fs/promises';
import { createCustomWorker } from '../../worker/custom-quizzes/index.js';
import { createFirebaseVerifier } from '../../worker/auth.js';
import { generateKeyPair, SignJWT } from 'jose';

export async function privateQuizHarness() {
  const mf = new Miniflare({
    modules: true,
    script: 'export default {fetch(){return new Response("local only")}}',
    compatibilityDate: '2026-07-30',
    d1Databases: ['QDB'],
    r2Buckets: ['QB'],
  });
  const db = await mf.getD1Database('QDB'),
    bucket = await mf.getR2Bucket('QB');
  const sql = await readFile(
    new URL('../../worker/custom-quizzes/migrations/0001_private_quizzes.sql', import.meta.url),
    'utf8'
  );
  for (const statement of sql.split(';').filter((s) => s.trim())) await db.prepare(statement).run();
  const { privateKey, publicKey } = await generateKeyPair('RS256');
  const project = 'demo-quiz-app',
    clock = { now: Date.now() },
    control = { mode: 'cloudflare', failGrant: false, failRevoke: false };
  const token = async (uid, claims = {}) =>
    new SignJWT({
      auth_time: Math.floor(clock.now / 1000) - 2,
      firebase: { sign_in_provider: 'google.com' },
      ...claims,
    })
      .setProtectedHeader({ alg: 'RS256', kid: 'test-key' })
      .setSubject(uid)
      .setAudience(claims.aud || project)
      .setIssuer('https://securetoken.google.com/' + project)
      .setIssuedAt(Math.floor(clock.now / 1000) - 1)
      .setExpirationTime(claims.exp ?? Math.floor(clock.now / 1000) + 3600)
      .sign(privateKey);
  const grants = new Set(),
    revoked = new Set();
  const marker = (uid, slot, m) => JSON.stringify([uid, slot, m.instanceId, m.contentVersion]);
  const mirror = {
    mode: async () => control.mode,
    async grant(...args) {
      if (control.failGrant) throw Error('fixture unavailable');
      grants.add(marker(...args));
    },
    async revoke(...args) {
      if (control.failRevoke) throw Error('fixture unavailable');
      revoked.add(marker(...args));
    },
  };
  const env = {
    FIREBASE_PROJECT_ID: project,
    CUSTOM_MODE: 'live',
    ALLOWED_ORIGINS: 'http://127.0.0.1:5174',
    QUIZZES_DB: db,
    QUIZZES_BUCKET: bucket,
  };
  const verify = createFirebaseVerifier(async (kid) => {
    if (kid !== 'test-key') throw Error();
    return publicKey;
  });
  const worker = createCustomWorker({ verify, makeMirror: () => mirror, now: () => clock.now });
  const endpoint = 'https://private.example.test';
  const fetchImpl = (url, init) => worker.fetch(new Request(url, init), env);
  return {
    db,
    bucket,
    env,
    worker,
    clock,
    control,
    mirror,
    token,
    fetchImpl,
    endpoint,
    dispose: () => mf.dispose(),
    validSource: (uid, slot, meta) =>
      grants.has(marker(uid, slot, meta)) && !revoked.has(marker(uid, slot, meta)),
  };
}
