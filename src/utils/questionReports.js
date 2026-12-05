import { contentHash } from './contentHash.js';
import { orderObjectKeys } from './questionFingerprint.js';
import { canonicalQuizId } from '../data/quizAliases.js';
import { findQuiz } from '../data/quizzes.js';
import { parseCloudQuizId } from './customQuizModel.js';

export const REPORT_CATEGORIES = ['question', 'answer', 'illustration', 'explanation'];
export const REPORT_EXPLANATION_SOURCES = ['none', 'included', 'app-ai', 'byok'];
export const REPORT_STATUSES = ['submitted', 'in-review', 'resolved', 'rejected'];
export const REPORT_DAILY_LIMIT = 5;
export const REPORT_WINDOW_MS = 24 * 60 * 60 * 1000;
const bytes = (value) => new TextEncoder().encode(value).length;
const record = (value) => value && typeof value === 'object' && !Array.isArray(value);
const exact = (value, fields) =>
  record(value) &&
  Object.keys(value).length === fields.length &&
  fields.every((key) => Object.hasOwn(value, key));
const digest = (value) => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const sensitive =
  /-----BEGIN [A-Z ]*PRIVATE KEY-----|\bBearer\s+\S+|\bAIza[\w-]{20,}|\b(?:sk-|gh[pousr]_|github_pat_)[\w-]{12,}/i;
const hasInvalidCharacters = (value) =>
  [...value].some((character) => {
    const code = character.codePointAt(0);
    return (
      (code >= 0xd800 && code <= 0xdfff) ||
      (code < 32 && ![9, 10, 13].includes(code)) ||
      code === 127
    );
  });
const boundedId = (value) =>
  typeof value === 'string' &&
  !!value.trim() &&
  bytes(value) <= 240 &&
  !sensitive.test(value) &&
  !hasInvalidCharacters(value);
export const canSubmitReports = (user) =>
  !!user?.uid && !user.isAnonymous && user.emailVerified === true;
export const reportError = (code) =>
  Object.assign(new Error(`REPORT_${code}`), { code: `REPORT_${code}` });
const fail = (code = 'INVALID') => {
  throw reportError(code);
};

export function reportReason(value) {
  if (typeof value !== 'string') fail();
  const reason = value.trim();
  if ([...reason].length < 10 || [...reason].length > 2000 || bytes(reason) > 8000) fail('REASON');
  if (hasInvalidCharacters(reason)) fail('REASON');
  // This catches common accidental credentials; it is not an exhaustive DLP claim.
  if (sensitive.test(reason)) fail('SENSITIVE');
  return reason;
}

export function validateReportPayload(value) {
  if (
    !exact(value, ['schemaVersion', 'source', 'category', 'reason', 'explanationSource']) ||
    value.schemaVersion !== 1
  )
    fail();
  const source = value.source;
  if (
    !exact(source, ['kind', 'quizId', 'questionId', 'contentVersion', 'fingerprint']) ||
    !['bank', 'cloud-custom', 'tab-upload'].includes(source.kind) ||
    !boundedId(source.quizId) ||
    !boundedId(source.questionId) ||
    !digest(source.fingerprint)
  )
    fail();
  if (source.kind === 'bank') {
    if (
      canonicalQuizId(source.quizId) !== source.quizId ||
      !findQuiz(source.quizId) ||
      source.contentVersion !== null
    )
      fail();
  } else if (source.kind === 'cloud-custom') {
    if (
      !parseCloudQuizId(source.quizId) ||
      !Number.isSafeInteger(source.contentVersion) ||
      source.contentVersion < 1
    )
      fail();
  } else if (source.quizId !== 'custom' || source.contentVersion !== null) fail();
  if (
    !REPORT_CATEGORIES.includes(value.category) ||
    !REPORT_EXPLANATION_SOURCES.includes(value.explanationSource) ||
    reportReason(value.reason) !== value.reason
  )
    fail();
  if (value.category !== 'explanation' && value.explanationSource !== 'none') fail();
  if (value.category === 'explanation' && value.explanationSource === 'none') fail();
  return value;
}

export async function createReportPayload({
  quiz,
  question,
  category,
  reason,
  explanationSource = 'none',
  user,
}) {
  if (!canSubmitReports(user)) fail('AUTH');
  if (!quiz || !question || !['string', 'number'].includes(typeof question.id)) fail();
  const kind = quiz.kind || 'bank';
  if (kind !== 'bank' && quiz.owner !== user.uid) fail('OWNER');
  const payload = {
    schemaVersion: 1,
    source: {
      kind,
      quizId: kind === 'bank' ? canonicalQuizId(quiz.id) : quiz.id,
      questionId: String(question.id),
      contentVersion: kind === 'cloud-custom' ? quiz.contentVersion : null,
      fingerprint: await contentHash(JSON.stringify(orderObjectKeys(question))),
    },
    category,
    reason: reportReason(reason),
    explanationSource,
  };
  return validateReportPayload(payload);
}

export async function reportIdentity(payload) {
  validateReportPayload(payload);
  const { schemaVersion, source, category, explanationSource, reason } = payload;
  const [quizId, questionId] = await Promise.all([
    contentHash(source.quizId),
    contentHash(source.questionId),
  ]);
  // Keep this framing in sync with questionReportIdentity in Firestore Rules.
  return contentHash(
    [
      schemaVersion,
      source.kind,
      quizId,
      questionId,
      String(source.contentVersion),
      source.fingerprint,
      category,
      explanationSource,
      reason,
    ].join('|')
  );
}

export function nextReportQuota(times, now) {
  if (
    !Number.isSafeInteger(now) ||
    now < 0 ||
    !Array.isArray(times) ||
    times.length > REPORT_DAILY_LIMIT ||
    times.some(
      (time, i) => !Number.isSafeInteger(time) || time < 0 || (i > 0 && time < times[i - 1])
    )
  )
    fail();
  if (times.length === REPORT_DAILY_LIMIT) {
    if (now - times[0] < REPORT_WINDOW_MS) fail('QUOTA');
    return times.slice(1);
  }
  return times;
}

export function validateReportReview(review, source, updates = null) {
  if (
    !exact(review, ['status', 'reviewer', 'note', 'updateId']) ||
    !REPORT_STATUSES.includes(review.status)
  )
    fail('REVIEW');
  if (review.status === 'submitted') {
    if (review.reviewer !== null || review.note !== null || review.updateId !== null)
      fail('REVIEW');
  } else {
    if (
      typeof review.reviewer !== 'string' ||
      !review.reviewer.trim() ||
      review.reviewer.length > 160
    )
      fail('REVIEW');
    if (
      typeof review.note !== 'string' ||
      !review.note.trim() ||
      review.note.length > 2000 ||
      sensitive.test(review.note) ||
      sensitive.test(review.reviewer)
    )
      fail('REVIEW');
    if (review.status === 'resolved' && source.kind === 'bank') {
      if (
        !boundedId(review.updateId) ||
        (updates &&
          !updates.some(
            (update) => update.id === review.updateId && update.bankId === source.quizId
          ))
      )
        fail('REVIEW');
    } else if (review.updateId !== null) fail('REVIEW');
  }
  return review;
}

export function prepareReportReview(current, next, source, updates) {
  validateReportReview(current, source, updates);
  validateReportReview(next, source, updates);
  if (current.status === 'submitted' && next.status === 'in-review') return next;
  if (
    current.status === 'in-review' &&
    ['resolved', 'rejected'].includes(next.status) &&
    next.reviewer === current.reviewer
  )
    return next;
  fail('REVIEW');
}
