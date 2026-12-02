import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, setDoc, Timestamp } from 'firebase/firestore';
import { runMigration } from '../../scripts/private-quiz-migration.mjs';
import { generateKeyPair, exportPKCS8 } from 'jose';
import { createSourceMirror } from '../../worker/custom-quizzes/mirror.js';
import { privateQuizHarness } from '../fixtures/privateQuizHarness.mjs';
import { createCloudQuizHttp } from '../../src/services/cloudQuizHttp.js';
import { createCustomCandidate } from '../../src/utils/customQuizModel.js';
assert.equal(process.env.FIRESTORE_EMULATOR_HOST, '127.0.0.1:8080');
assert.equal(process.env.GCLOUD_PROJECT, 'demo-quiz-app');

test('migration backup, repeat import, parity and rollback reconcile actual emulator slots', async () => {
  const h = await privateQuizHarness();
  const env = await initializeTestEnvironment({
    projectId: 'demo-quiz-app',
    firestore: { host: '127.0.0.1', port: 8080 },
  });
  const folder = await fs.mkdtemp(path.join(os.tmpdir(), 'quizmos-demo-migration-'));
  try {
    await env.clearFirestore();
    const questions = [
      { id: 'q1', question: 'Synthetic example', options: { A: 'One', B: 'Two' }, answer: ['A'] },
    ];
    const candidate = createCustomCandidate('Migrated', questions);
    await env.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.firestore(),
        time = new Timestamp(1700000000, 123456000);
      await setDoc(doc(db, 'users/alice/customQuizzes/slot-1'), {
        ...candidate,
        createdAt: time,
        updatedAt: time,
      });
      await setDoc(doc(db, 'quizmosControl/customStorage'), { authority: 'frozen' });
    });
    h.env.MIGRATION_UID = 'operator';
    h.env.CUSTOM_MODE = 'import';
    h.control.mode = 'frozen';
    const firebaseBase =
      'http://127.0.0.1:8080/v1/projects/demo-quiz-app/databases/(default)/documents';
    const { privateKey } = await generateKeyPair('RS256', { extractable: true });
    const realMirror = createSourceMirror(
      {
        FIREBASE_PROJECT_ID: 'demo-quiz-app',
        SOURCE_CLIENT_EMAIL: 'fixture@example.test',
        SOURCE_SIGNING_KEY: await exportPKCS8(privateKey),
      },
      async (url, init) => {
        if (url === 'https://oauth2.googleapis.com/token')
          return Response.json({ access_token: 'owner', expires_in: 300 });
        const prefix =
          'https://firestore.googleapis.com/v1/projects/demo-quiz-app/databases/(default)/documents';
        assert.ok(url.startsWith(prefix + '/'));
        return fetch(firebaseBase + url.slice(prefix.length), init);
      }
    );
    Object.assign(h.mirror, realMirror);
    const authority = (value) =>
      env.withSecurityRulesDisabled((ctx) =>
        setDoc(doc(ctx.firestore(), 'quizmosControl/customStorage'), { authority: value })
      );
    const clients = () => ({
      firebase: async (suffix, method = 'GET', body) => {
        const r = await fetch(firebaseBase + suffix, {
          method,
          headers: { Authorization: 'Bearer owner', 'Content-Type': 'application/json' },
          body: body ? JSON.stringify(body) : undefined,
        });
        assert.ok(r.ok, 'emulator source operation ' + method + ' returned ' + r.status);
        return r.json();
      },
      api: async (suffix, method = 'GET', body) => {
        const r = await h.fetchImpl(h.endpoint + '/v1/custom-quizzes' + suffix, {
          method,
          headers: {
            Authorization: 'Bearer ' + (await h.token('operator')),
            'Content-Type': 'application/json',
          },
          body: body ? JSON.stringify(body) : undefined,
        });
        assert.ok(r.ok, 'emulator target operation ' + method + ' returned ' + r.status);
        return r.json();
      },
    });
    const run = (action, file, flag) =>
      runMigration([action, path.join(folder, file), flag], clients);
    await run('backup', 'source.json');
    await run('dry-run', 'source.json');
    await run('import', 'source.json', '--apply');
    await run('import', 'source.json', '--apply');
    await run('verify', 'source.json');
    await authority('cloudflare');
    h.env.CUSTOM_MODE = 'live';
    h.control.mode = 'cloudflare';
    const api = (uid) =>
      createCloudQuizHttp(
        h.endpoint,
        { getCurrentUser: () => ({ uid }), getIdToken: () => h.token(uid) },
        { fetchImpl: h.fetchImpl }
      );
    const [old] = await api('alice').list('alice');
    await api('alice').remove('alice', old);
    await api('bob').create('bob', createCustomCandidate('New after cutover', questions));
    h.env.CUSTOM_MODE = 'import';
    h.control.mode = 'frozen';
    await authority('frozen');
    await run('rollback', 'before-restore.json', '--apply');
    await run('backup', 'after.json');
    const restored = JSON.parse(await fs.readFile(path.join(folder, 'after.json'), 'utf8'));
    assert.equal(restored.length, 1);
    assert.equal(restored[0].owner, 'bob');
    assert.equal(restored[0].record.title, 'New after cutover');
  } finally {
    await env.cleanup();
    await h.dispose();
    for (const name of ['source.json', 'before-restore.json', 'after.json'])
      await fs.rm(path.join(folder, name), { force: true });
    await fs.rmdir(folder);
  }
});
