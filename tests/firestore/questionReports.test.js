import { before, after, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { assertFails, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { createQuestionReportRepository } from '../../src/services/questionReportRepository.js';
import { quizUpdates } from '../../src/data/quizUpdates.js';
import {
  createReportPayload,
  REPORT_WINDOW_MS,
  reportIdentity,
} from '../../src/utils/questionReports.js';

assert.equal(process.env.FIRESTORE_EMULATOR_HOST, '127.0.0.1:8080');
assert.equal(process.env.GCLOUD_PROJECT, 'demo-quiz-app');

const uid = 'reporter';
const bankUpdate = quizUpdates[0];
const verified = { email_verified: true, firebase: { sign_in_provider: 'google.com' } };
const reportPath = (id, owner = uid) => `users/${owner}/questionReports/${id}`;
const quotaPath = `users/${uid}/questionReportState/intake`;
const submitted = { status: 'submitted', reviewer: null, note: null, updateId: null };
const question = { id: 'q1', question: 'Question text stays local.' };
const payload = (i = 0) =>
  createReportPayload({
    user: { uid, emailVerified: true },
    quiz: { id: bankUpdate.bankId },
    question,
    category: 'answer',
    reason: `Reason for report ${i}. Cần xem lại.`,
  });
let env;
const client = (owner = uid, token = verified) =>
  env.authenticatedContext(owner, token).firestore();

before(async () => {
  const rules = await fs.readFile(
    new URL('../../firebase/firestore.rules', import.meta.url),
    'utf8'
  );
  env = await initializeTestEnvironment({
    projectId: 'demo-quiz-app',
    firestore: { host: '127.0.0.1', port: 8080, rules },
  });
});
beforeEach(async () => env.clearFirestore());
after(async () => env?.cleanup());

function intakeBatch(db, id, value, { quota = {}, record = {} } = {}) {
  const batch = writeBatch(db);
  batch.set(doc(db, reportPath(id)), {
    payload: value,
    review: submitted,
    createdAt: serverTimestamp(),
    ...record,
  });
  batch.set(doc(db, quotaPath), {
    times: [],
    lastAt: serverTimestamp(),
    lastReportId: id,
    ...quota,
  });
  return batch.commit();
}

test('only a verified owner can submit or read reports; trusted review is read-only to learners', async () => {
  const db = client();
  const repository = createQuestionReportRepository(db);
  const value = await payload();
  const { id } = await repository.submit(uid, value);
  const target = doc(db, reportPath(id));
  const stranger = client('other');
  const unverified = client(uid, { ...verified, email_verified: false });
  const anonymous = client(uid, { ...verified, firebase: { sign_in_provider: 'anonymous' } });
  for (const other of [stranger, unverified, anonymous, env.unauthenticatedContext().firestore()]) {
    await assertFails(getDoc(doc(other, reportPath(id))));
    await assertFails(createQuestionReportRepository(other).list(uid));
    await assertFails(intakeBatch(other, await reportIdentity(await payload(1)), await payload(1)));
  }
  await assertFails(getDocs(collection(db, `users/${uid}/questionReports`)));
  await assertFails(updateDoc(target, { review: { ...submitted, status: 'resolved' } }));
  await assertFails(deleteDoc(target));
  await assertFails(deleteDoc(doc(db, quotaPath)));
  const review = {
    status: 'resolved',
    reviewer: 'reviewer-01',
    note: 'Checked with the source.',
    updateId: bankUpdate.id,
  };
  await env.withSecurityRulesDisabled(async (ctx) =>
    updateDoc(doc(ctx.firestore(), reportPath(id)), { review })
  );
  const { items } = await repository.list(uid);
  assert.deepEqual(
    items.map((item) => item.review),
    [review]
  );
  assert.deepEqual(items[0].payload, value);
});

test('quota and report must be written together with valid metadata and canonical ID', async () => {
  const db = client();
  const value = await payload();
  const id = await reportIdentity(value);
  await assertFails(
    setDoc(doc(db, quotaPath), { times: [], lastAt: serverTimestamp(), lastReportId: id })
  );
  await assertFails(
    setDoc(doc(db, reportPath(id)), {
      payload: value,
      review: submitted,
      createdAt: serverTimestamp(),
    })
  );
  await assertFails(intakeBatch(db, 'a'.repeat(64), value));
  await assertFails(intakeBatch(db, id, { ...value, extraContent: 'Question text' }));
  await assertFails(
    intakeBatch(db, id, { ...value, reason: 'Authorization: Bearer fixture-token' })
  );
  await assertFails(
    intakeBatch(db, id, value, { record: { review: { ...submitted, status: 'in-review' } } })
  );
  await assertFails(intakeBatch(db, id, value, { quota: { lastAt: Timestamp.fromMillis(0) } }));
  await assertFails(intakeBatch(db, id, value, { quota: { times: [Timestamp.fromMillis(0)] } }));
});

test('transactional retry is idempotent and concurrent submissions cannot exceed five', async () => {
  const repository = createQuestionReportRepository(client());
  const value = await payload();
  const twins = await Promise.all([repository.submit(uid, value), repository.submit(uid, value)]);
  assert.equal(twins[0].id, twins[1].id);
  assert.equal(twins.filter((item) => item.duplicate).length, 1);
  for (let i = 1; i < 4; i++) await repository.submit(uid, await payload(i));
  const candidates = await Promise.all([payload(4), payload(5)]);
  const results = await Promise.allSettled(candidates.map((item) => repository.submit(uid, item)));
  assert.equal(results.filter((item) => item.status === 'fulfilled').length, 1);
  assert.equal((await repository.list(uid)).items.length, 5);
  assert.equal((await repository.submit(uid, value)).duplicate, true);
  const quota = (await getDoc(doc(client(), quotaPath))).data();
  assert.equal(quota.times.length, 4);
  await assertFails(
    intakeBatch(client(), await reportIdentity(await payload(6)), await payload(6), {
      quota: { times: [...quota.times.slice(1), quota.lastAt] },
    })
  );
});

test('only the oldest expired entry becomes available in a rolling window', async () => {
  const now = Date.now();
  await env.withSecurityRulesDisabled(async (ctx) =>
    setDoc(doc(ctx.firestore(), quotaPath), {
      times: [now - REPORT_WINDOW_MS - 10000, now - 4000, now - 3000, now - 2000].map(
        Timestamp.fromMillis
      ),
      lastAt: Timestamp.fromMillis(now - 1000),
      lastReportId: 'a'.repeat(64),
    })
  );
  const repository = createQuestionReportRepository(client());
  assert.equal((await repository.submit(uid, await payload())).duplicate, false);
  await assert.rejects(repository.submit(uid, await payload(1)), { code: 'REPORT_QUOTA' });
});

test('cloud reports require the reporter’s current custom-quiz instance and content version', async () => {
  const instanceId = 'ccf8a744-bf97-4115-8461-8bdef80dc40b';
  const quiz = {
    kind: 'cloud-custom',
    id: `cloud:slot-1:${instanceId}`,
    owner: uid,
    contentVersion: 2,
  };
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, `users/${uid}/customQuizzes/slot-1`), { instanceId, contentVersion: 1 });
    await setDoc(doc(db, 'users/other/customQuizzes/slot-1'), { instanceId, contentVersion: 2 });
  });
  const base = await payload();
  const custom = await createReportPayload({
    user: { uid, emailVerified: true },
    quiz,
    question,
    category: base.category,
    reason: base.reason,
  });
  const repository = createQuestionReportRepository(client());
  await assertFails(repository.submit(uid, custom));
  await env.withSecurityRulesDisabled(async (ctx) =>
    updateDoc(doc(ctx.firestore(), `users/${uid}/customQuizzes/slot-1`), { contentVersion: 2 })
  );
  assert.equal((await repository.submit(uid, custom)).duplicate, false);
});
