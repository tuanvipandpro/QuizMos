import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createReportPayload,
  reportIdentity,
  reportReason,
  nextReportQuota,
  validateReportReview,
  REPORT_WINDOW_MS,
} from '../src/utils/questionReports.js';
const user = { uid: 'fixture-owner', emailVerified: true };
const question = {
  id: 'q1',
  question: 'Private question',
  options: { A: 'A', B: 'B' },
  answer: ['A'],
  explanation: 'Private explanation',
};
const args = {
  user,
  quiz: { kind: 'bank', id: 'aws-aip-c01' },
  question,
  category: 'answer',
  reason: 'The supplied answer appears inconsistent.',
};
test('report projection carries identity without source content and remains immutable', async () => {
  const before = JSON.stringify(args);
  const payload = await createReportPayload(args);
  assert.equal(JSON.stringify(args), before);
  assert.equal(payload.source.fingerprint.length, 64);
  assert.ok(!JSON.stringify(payload).includes('Private'));
  assert.equal(
    await reportIdentity(payload),
    await reportIdentity(await createReportPayload(args))
  );
  const changed = await createReportPayload({ ...args, question: { ...question, answer: ['B'] } });
  assert.notEqual(await reportIdentity(payload), await reportIdentity(changed));
});
test('unverified, anonymous and cross-owner private reports are rejected', async () => {
  for (const invalid of [null, { uid: 'x' }, { ...user, isAnonymous: true }])
    await assert.rejects(createReportPayload({ ...args, user: invalid }), { code: 'REPORT_AUTH' });
  await assert.rejects(
    createReportPayload({
      ...args,
      quiz: { kind: 'cloud-custom', id: 'private', owner: 'other', contentVersion: 1 },
    }),
    { code: 'REPORT_OWNER' }
  );
});
test('reason preserves plain text but rejects oversized input, invalid Unicode and obvious credentials', () => {
  assert.equal(reportReason('  An answer needs review.  '), 'An answer needs review.');
  for (const input of [
    'short',
    'x'.repeat(2001),
    'reason contains \ud800 invalid',
    'Authorization: Bearer fixture-token',
  ])
    assert.throws(() => reportReason(input));
});
test('quota uses a rolling day without allowing arbitrary date buckets', () => {
  let quota;
  for (let i = 0; i < 5; i++) quota = nextReportQuota(quota, 100, 'a'.repeat(64));
  assert.equal(quota.count, 5);
  assert.throws(() => nextReportQuota(quota, 101, 'b'.repeat(64)), { code: 'REPORT_QUOTA' });
  assert.equal(nextReportQuota(quota, 100 + REPORT_WINDOW_MS, 'b'.repeat(64)).count, 1);
});
test('bank resolutions require a matching reviewed update, not a generic build', () => {
  const review = {
    status: 'resolved',
    reviewer: 'maintainer',
    note: 'Answer reviewed against primary source.',
    updateId: 'reviewed-update',
  };
  assert.throws(() => validateReportReview(review, { kind: 'bank', quizId: 'aws-aip-c01' }), {
    code: 'REPORT_REVIEW',
  });
  assert.equal(
    validateReportReview(review, { kind: 'bank', quizId: 'aws-aip-c01' }, [
      { id: 'reviewed-update', bankId: 'aws-aip-c01' },
    ]),
    review
  );
});
