import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createReportPayload,
  reportIdentity,
  reportReason,
  nextReportQuota,
  prepareReportReview,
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
test('only one submission becomes available when the oldest timestamp expires', () => {
  const times = [100, 200, 300, 400, 500];
  assert.throws(() => nextReportQuota(times, 101), { code: 'REPORT_QUOTA' });
  const now = 100 + REPORT_WINDOW_MS;
  const remaining = nextReportQuota(times, now);
  assert.deepEqual(remaining, [200, 300, 400, 500]);
  assert.throws(() => nextReportQuota([...remaining, now], now + 1), { code: 'REPORT_QUOTA' });
});
test('bank resolutions require a matching reviewed update, not a generic build', () => {
  const review = {
    status: 'resolved',
    reviewer: 'maintainer',
    note: 'Answer reviewed against primary source.',
    updateId: 'reviewed-update',
  };
  assert.throws(() => validateReportReview(review, { kind: 'bank', quizId: 'aws-aip-c01' }, []), {
    code: 'REPORT_REVIEW',
  });
  assert.equal(
    validateReportReview(review, { kind: 'bank', quizId: 'aws-aip-c01' }, [
      { id: 'reviewed-update', bankId: 'aws-aip-c01' },
    ]),
    review
  );
});

test('a resolution requires ownership of a claimed review and a matching public update', () => {
  const source = { kind: 'bank', quizId: 'aws-aip-c01' };
  const updates = [{ id: 'update-fixture', bankId: source.quizId }];
  const submitted = { status: 'submitted', reviewer: null, note: null, updateId: null };
  const claimed = {
    status: 'in-review',
    reviewer: 'reviewer-01',
    note: 'Review started.',
    updateId: null,
  };
  const resolved = {
    ...claimed,
    status: 'resolved',
    note: 'Checked with the source.',
    updateId: updates[0].id,
  };
  assert.deepEqual(prepareReportReview(submitted, claimed, source, updates), claimed);
  assert.deepEqual(prepareReportReview(claimed, resolved, source, updates), resolved);
  for (const [before, after] of [
    [submitted, resolved],
    [resolved, claimed],
    [claimed, { ...resolved, reviewer: 'reviewer-02' }],
    [claimed, { ...resolved, updateId: 'unknown-update' }],
  ])
    assert.throws(() => prepareReportReview(before, after, source, updates), {
      code: 'REPORT_REVIEW',
    });
});
