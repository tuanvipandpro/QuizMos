import { contentHash } from './contentHash.js';
import { orderObjectKeys } from './questionFingerprint.js';
import { canonicalQuizId } from '../data/quizAliases.js';
import { findQuiz } from '../data/quizzes.js';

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
export const reportError = (code) =>
  Object.assign(new Error(`REPORT_${code}`), { code: `REPORT_${code}` });
const fail = (code = 'INVALID') => {
  throw reportError(code);
};

export function reportReason(value) {
  if (typeof value !== 'string') fail();
  const reason = value.trim();
  if ([...reason].length < 10 || [...reason].length > 2000 || bytes(reason) > 8000) fail('REASON');
  if (
    [...reason].some((character) => {
      const code = character.codePointAt(0);
      return (
        (code >= 0xd800 && code <= 0xdfff) ||
        (code < 32 && ![9, 10, 13].includes(code)) ||
        code === 127
      );
    })
  )
    fail('REASON');
  // This catches common accidental credentials; it is not an exhaustive DLP claim.
  if (
    /-----BEGIN [A-Z ]*PRIVATE KEY-----|\bBearer\s+\S+|\bAIza[\w-]{20,}|\b(?:sk-|gh[pousr]_|github_pat_)[\w-]{12,}/i.test(
      reason
    )
  )
    fail('SENSITIVE');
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
    typeof source.quizId !== 'string' ||
    !source.quizId.trim() ||
    bytes(source.quizId) > 240 ||
    typeof source.questionId !== 'string' ||
    !source.questionId.trim() ||
    bytes(source.questionId) > 240 ||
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
    if (!Number.isSafeInteger(source.contentVersion) || source.contentVersion < 1) fail();
  } else if (source.contentVersion !== null) fail();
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
  if (!user?.uid || user.isAnonymous || !user.emailVerified) fail('AUTH');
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
  return contentHash(JSON.stringify(orderObjectKeys(payload)));
}

export function nextReportQuota(previous, now, reportId) {
  if (!Number.isSafeInteger(now) || now < 0 || !digest(reportId)) fail();
  if (
    previous &&
    (!Number.isSafeInteger(previous.windowStart) ||
      previous.windowStart < 0 ||
      previous.windowStart > now ||
      !Number.isInteger(previous.count) ||
      previous.count < 1 ||
      previous.count > REPORT_DAILY_LIMIT)
  )
    fail();
  const reset = !previous || now - previous.windowStart >= REPORT_WINDOW_MS;
  const count = reset ? 1 : previous.count + 1;
  if (count > REPORT_DAILY_LIMIT) fail('QUOTA');
  return { windowStart: reset ? now : previous.windowStart, count, lastReportId: reportId };
}

export function validateReportReview(review, source, updates = []) {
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
    if (typeof review.note !== 'string' || !review.note.trim() || review.note.length > 2000)
      fail('REVIEW');
    if (review.status === 'resolved' && source.kind === 'bank') {
      if (
        !updates.some((update) => update.id === review.updateId && update.bankId === source.quizId)
      )
        fail('REVIEW');
    } else if (review.updateId !== null) fail('REVIEW');
  }
  return review;
}
