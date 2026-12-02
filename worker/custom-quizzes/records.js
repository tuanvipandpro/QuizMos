import { orderObjectKeys } from '../../src/utils/questionFingerprint.js';
import { contentHash } from '../../src/utils/contentHash.js';
import {
  checkCustomQuizSize,
  createCustomCandidate,
  customQuizTitle,
  readCustomQuiz,
} from '../../src/utils/customQuizModel.js';
import { UUID_PATTERN } from '../../src/utils/secureId.js';
import { CUSTOM_QUIZ_SLOTS } from '../../src/data/customQuizLimits.js';
import { ApiError } from '../config.js';
export const canonical = (value) => JSON.stringify(orderObjectKeys(value));
export const fingerprint = (value) => contentHash(canonical(value));
export const fail = (code, status = 400) => {
  throw new ApiError(code, status);
};
const validTime = (value) =>
  (Number.isSafeInteger(value) && value >= 0) ||
  (value &&
    Number.isSafeInteger(value.seconds) &&
    Number.isInteger(value.nanoseconds) &&
    value.nanoseconds >= 0 &&
    value.nanoseconds < 1e9);
export function validateInput(kind, body, slot) {
  if (!body || typeof body !== 'object' || !UUID_PATTERN.test(body.operationId)) fail('INVALID');
  const fields = {
    create: ['title', 'questions', 'instanceId'],
    replace: ['title', 'questions', 'instanceId', 'revision'],
    rename: ['title', 'instanceId', 'revision'],
    remove: ['instanceId', 'revision'],
    checkpoint: ['instanceId', 'contentVersion', 'questionIndex', 'questionId'],
    import: ['owner', 'record'],
  }[kind];
  if (
    !fields ||
    Object.keys(body).some((k) => k !== 'operationId' && !fields.includes(k)) ||
    fields.some((k) => !Object.hasOwn(body, k))
  )
    fail('INVALID');
  if (kind !== 'create' && !CUSTOM_QUIZ_SLOTS.includes(slot)) fail('INVALID');
  if (kind === 'import') {
    const { owner, record } = body;
    if (typeof owner !== 'string' || !owner || owner.includes('/') || owner.length > 128 || !record)
      fail('INVALID');
    const keys = [
      'title',
      'questions',
      'instanceId',
      'revision',
      'contentVersion',
      'questionCount',
      'checkpoint',
      'createdAt',
      'updatedAt',
    ];
    if (
      keys.some((k) => !Object.hasOwn(record, k)) ||
      Object.keys(record).some((k) => !keys.includes(k))
    )
      fail('INVALID');
    if (
      !validTime(record.createdAt) ||
      !validTime(record.updatedAt) ||
      record.revision < record.contentVersion ||
      (record.checkpoint && !validTime(record.checkpoint.savedAt))
    )
      fail('INVALID');
    if (readCustomQuiz(slot, record, owner).invalid) fail('INVALID');
    checkCustomQuizSize(record);
  } else {
    if (!UUID_PATTERN.test(body.instanceId)) fail('INVALID');
    for (const key of ['contentVersion', 'revision'])
      if (key in body && (!Number.isSafeInteger(body[key]) || body[key] < 1)) fail('INVALID');
    if (kind === 'create' || kind === 'replace')
      createCustomCandidate(body.title, body.questions, body.instanceId);
    if (kind === 'rename') customQuizTitle(body.title);
    if (
      kind === 'checkpoint' &&
      (!Number.isSafeInteger(body.questionIndex) ||
        body.questionIndex < 0 ||
        typeof body.questionId !== 'string')
    )
      fail('INVALID');
  }
}
export async function nextRecord(kind, body, old, questions, now) {
  if (kind === 'remove') return null;
  if (kind === 'import' || kind === 'create' || kind === 'replace') {
    const input = kind === 'import' ? body.record : body;
    const { questions: items, ...source } =
      kind === 'import'
        ? input
        : createCustomCandidate(input.title, input.questions, input.instanceId);
    const meta = {
      ...source,
      contentHash: await fingerprint(items),
      formatVersion: 1,
      bytes: new TextEncoder().encode(canonical(items)).length,
    };
    if (kind !== 'import') {
      meta.createdAt = old?.createdAt ?? now;
      meta.updatedAt = now;
      meta.contentVersion = (old?.contentVersion || 0) + 1;
      meta.revision = (old?.revision || 0) + 1;
    }
    const { contentHash: _hash, formatVersion: _format, bytes: _bytes, ...envelope } = meta;
    checkCustomQuizSize({ ...envelope, questions: items });
    return meta;
  }
  if (kind === 'rename')
    return {
      ...old,
      title: customQuizTitle(body.title),
      revision: old.revision + 1,
      updatedAt: now,
    };
  if (
    !questions[body.questionIndex] ||
    String(questions[body.questionIndex].id) !== body.questionId
  )
    fail('INVALID');
  return {
    ...old,
    updatedAt: now,
    checkpoint: {
      instanceId: old.instanceId,
      contentVersion: old.contentVersion,
      questionIndex: body.questionIndex,
      questionId: body.questionId,
      savedAt: now,
    },
  };
}
