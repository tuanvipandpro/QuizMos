import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { privateQuizHarness } from '../fixtures/privateQuizHarness.mjs';
import { createCloudQuizHttp } from '../../src/services/cloudQuizHttp.js';
import { secureId } from '../../src/utils/secureId.js';
import {
  inventory,
  compareInventory,
  documentFields,
  decodeField,
} from '../../scripts/private-quiz-migration.mjs';
import { fingerprint } from '../../worker/custom-quizzes/records.js';

let h;
before(async () => {
  h = await privateQuizHarness();
});
after(async () => h?.dispose());
const q = {
  id: 'one',
  question: 'Pick a letter',
  options: { A: 'Alpha', B: 'Beta' },
  answer: ['A'],
};
const input = (title = 'Example') => ({ title, questions: [q], instanceId: secureId() });
const api = (uid) =>
  createCloudQuizHttp(
    h.endpoint,
    { getCurrentUser: () => ({ uid }), getIdToken: () => h.token(uid) },
    { fetchImpl: h.fetchImpl }
  );
const send = async (uid, suffix, method, body, claims) =>
  h.fetchImpl(h.endpoint + '/v1/custom-quizzes' + suffix, {
    method,
    headers: {
      Authorization: 'Bearer ' + (await h.token(uid, claims)),
      'Content-Type': 'application/json',
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

test('owner CRUD, generation-scoped content, quota races, stale operations and durable retries', async () => {
  const uid = 'alice',
    service = api(uid),
    first = input();
  const same = await Promise.all([service.create(uid, first), service.create(uid, first)]);
  assert.equal(same[0], same[1]);
  await assert.rejects(service.create(uid, { ...first, title: 'changed' }), {
    code: 'CUSTOM_CONFLICT',
  });
  await service.create(uid, input('two'));
  const last = await Promise.allSettled([
    service.create(uid, input('three')),
    service.create(uid, input('four')),
  ]);
  assert.equal(last.filter((r) => r.status === 'fulfilled').length, 1);
  let list = await service.list(uid);
  assert.equal(list.length, 3);
  assert.ok(list.every((m) => !m.questions));
  let meta = list.find((m) => m.instanceId === first.instanceId);
  assert.deepEqual((await service.content(uid, meta)).questions, first.questions);
  assert.ok(h.validSource(uid, meta.slotId, meta));
  assert.equal((await api('bob').list('bob')).length, 0);
  await assert.rejects(api('bob').content('bob', meta), { code: 'CUSTOM_MISSING' });
  await service.checkpoint(uid, meta, 0, 'one');
  await assert.rejects(service.checkpoint(uid, meta, 1, 'wrong'), { code: 'CUSTOM_INVALID' });
  await service.rename(uid, meta, 'New name');
  list = await service.list(uid);
  meta = list.find((m) => m.instanceId === first.instanceId);
  assert.equal(meta.checkpoint.questionId, 'one');
  assert.equal(meta.contentVersion, 1);
  const updated = { title: 'Replaced', questions: [{ ...q, id: 'new' }] };
  await service.replace(uid, meta, updated);
  await service.replace(uid, meta, updated);
  const next = (await service.list(uid)).find((m) => m.instanceId === meta.instanceId);
  assert.equal(next.checkpoint, null);
  assert.equal(next.contentVersion, 2);
  assert.ok(!h.validSource(uid, meta.slotId, meta));
  await assert.rejects(service.content(uid, meta), { code: 'CUSTOM_CONFLICT' });
  await service.remove(uid, next);
  await service.remove(uid, next);
  const fresh = input('Reused');
  assert.equal(await service.create(uid, fresh), next.slotId);
  await assert.rejects(service.checkpoint(uid, next, 0, 'new'), { code: 'CUSTOM_CONFLICT' });
  assert.ok(!h.validSource(uid, next.slotId, next));
});

test('server token, count, nested answers, bytes and method checks; local max-envelope benchmark', async () => {
  for (const claims of [
    { firebase: { sign_in_provider: 'anonymous' } },
    { aud: 'other' },
    { exp: 5 },
  ])
    assert.equal((await send('security', '', 'GET', undefined, claims)).status, 401);
  assert.equal((await h.fetchImpl(h.endpoint + '/v1/custom-quizzes')).status, 401);
  for (const questions of [
    [],
    Array.from({ length: 101 }, (_, i) => ({ ...q, id: i })),
    [q, q],
    [{ ...q, answer: ['Z'] }],
  ]) {
    const create = input();
    assert.equal(
      (await send('security', '', 'POST', { ...create, questions, operationId: create.instanceId }))
        .status,
      400
    );
  }
  const huge = input();
  assert.equal(
    (
      await send('security', '', 'POST', {
        ...huge,
        questions: [{ ...q, explanation: 'a'.repeat(1024 * 1024) }],
        operationId: huge.instanceId,
      })
    ).status,
    413
  );
  for (const [i, name] of ['yes-no', 'dropdown-inline', 'drag-drop-inline', 'multiple'].entries()) {
    const questions = JSON.parse(
      await fs.readFile(new URL('../../public/examples/quiz-' + name + '.json', import.meta.url))
    );
    const uid = 'format' + i;
    await api(uid).create(uid, { ...input(), questions });
    assert.equal((await api(uid).list(uid))[0].questionCount, questions.length);
  }
  const large = Array.from({ length: 100 }, (_, i) => ({
    ...q,
    id: i,
    explanation: 'x'.repeat(7400),
  }));
  const start = performance.now();
  await api('bench').create('bench', { ...input(), questions: large });
  console.log(
    'Local signed-token + 100-question intake, bytes and elapsed ms:',
    JSON.stringify(large).length,
    Math.round(performance.now() - start)
  );
});

test('repair failures between systems and garbage collection preserve visibility', async () => {
  const uid = 'fault',
    svc = api(uid),
    initial = input();
  await svc.create(uid, initial);
  const meta = (await svc.list(uid))[0];
  const replaced = { title: 'New', questions: [{ ...q, id: 'q2' }] };
  h.control.failRevoke = true;
  await assert.rejects(svc.replace(uid, meta, replaced));
  assert.ok(h.validSource(uid, meta.slotId, meta));
  assert.deepEqual((await svc.content(uid, meta)).questions, [q]);
  h.control.failRevoke = false;
  h.control.failGrant = true;
  await assert.rejects(svc.replace(uid, meta, replaced));
  assert.ok(!h.validSource(uid, meta.slotId, meta));
  h.control.failGrant = false;
  await h.worker.scheduled(null, h.env);
  const next = (await svc.list(uid))[0];
  assert.ok(h.validSource(uid, next.slotId, next));
  await svc.replace(uid, meta, replaced);
  assert.equal((await svc.list(uid))[0].revision, 2);
  h.clock.now += 2 * 86400000;
  await h.worker.scheduled(null, h.env);
  assert.deepEqual((await svc.content(uid, next)).questions, replaced.questions);
});

test('lost R2 writes and D1 commit failures recover or expire without occupying a permanent slot', async () => {
  const uid = 'interrupted',
    service = api(uid),
    initial = input('Unfinished');
  const bucket = h.env.QUIZZES_BUCKET;
  h.env.QUIZZES_BUCKET = {
    async put(...args) {
      await bucket.put(...args);
      throw Error('Lost upload response');
    },
  };
  try {
    await assert.rejects(service.create(uid, initial));
    assert.equal((await service.list(uid)).length, 0);
  } finally {
    h.env.QUIZZES_BUCKET = bucket;
  }
  const orphan = await h.db
    .prepare('SELECT object_key FROM cq_ops WHERE owner=? AND id=?')
    .bind(uid, initial.instanceId)
    .first();
  assert.ok(await bucket.head(orphan.object_key));
  h.clock.now += 86400001;
  await h.worker.scheduled(null, h.env);
  h.clock.now += 86400001;
  await h.worker.scheduled(null, h.env);
  assert.equal(await bucket.head(orphan.object_key), null);
  await assert.rejects(service.create(uid, initial), { code: 'CUSTOM_CONFLICT' });
  const valid = input('Prepared');
  h.env.QUIZZES_DB = {
    prepare: h.db.prepare.bind(h.db),
    batch: async () => {
      throw Error('D1 write failed');
    },
  };
  try {
    await assert.rejects(service.create(uid, valid));
    assert.equal((await service.list(uid)).length, 0);
  } finally {
    h.env.QUIZZES_DB = h.db;
  }
  await h.worker.scheduled(null, h.env);
  await service.create(uid, valid);
  const list = await service.list(uid);
  assert.equal(list.length, 1);
  assert.equal(list[0].instanceId, valid.instanceId);
});

test('frozen import preserves owner, versions, nanoseconds and checkpoints and verifies parity', async () => {
  h.control.mode = 'frozen';
  h.env.CUSTOM_MODE = 'import';
  h.env.MIGRATION_UID = 'operator';
  try {
    const stamp = { seconds: 100, nanoseconds: 123456789 },
      id = secureId(),
      record = {
        ...input(),
        revision: 8,
        contentVersion: 3,
        questionCount: 1,
        createdAt: stamp,
        updatedAt: stamp,
        checkpoint: null,
      };
    record.checkpoint = {
      instanceId: record.instanceId,
      contentVersion: 3,
      questionIndex: 0,
      questionId: 'one',
      savedAt: stamp,
    };
    const row = { owner: 'imported', slot: 'slot-2', record };
    await inventory([row]);
    assert.deepEqual(decodeField({ mapValue: { fields: documentFields(record) } }), record);
    const body = { owner: row.owner, record, operationId: id };
    assert.equal((await send('other', '/slot-2/import', 'PUT', body)).status, 403);
    for (let i = 0; i < 2; i++)
      assert.equal((await send('operator', '/slot-2/import', 'PUT', body)).status, 200);
    const list = await (await send('operator', '?owner=imported', 'GET')).json();
    assert.equal(list.length, 1);
    assert.equal(list[0].contentHash, await fingerprint(record.questions));
    const stored = await (
      await send(
        'operator',
        '/slot-2/content?owner=imported&instance=' + record.instanceId + '&version=3',
        'GET'
      )
    ).json();
    await compareInventory(
      [row],
      [{ ...row, record: Object.fromEntries(Object.keys(record).map((k) => [k, stored[k]])) }]
    );
    assert.equal((await send('operator', '?inventory=1', 'GET')).status, 200);
  } finally {
    h.env.CUSTOM_MODE = 'live';
    h.control.mode = 'cloudflare';
  }
});
