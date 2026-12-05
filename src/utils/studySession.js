import {
  emptyAnswer,
  isAnswerComplete,
  isAnswerCorrect,
  shuffleQuestionOptions,
  validateQuizQuestions,
} from './questionModel.js';
import { canonicalQuizId, QUIZ_ID_ALIASES } from '../data/quizAliases.js';
import { canonicalQuizHash } from './navigation.js';
import { getExamFeedbackMode } from '../data/examModes.js';
import { EXAM_GRADING_VERSION } from '../data/examHistoryLimits.js';
import { secureId, UUID_PATTERN } from './secureId.js';
import { orderObjectKeys } from './questionFingerprint.js';
import { parseCloudQuizId } from './customQuizModel.js';
import { sampleStudyPool } from './studySettings.js';
import { sessionSettingsError } from './certificationProfile.js';
import { PCA_PRACTICE_REVIEW } from '../data/pcaPracticeReview.js';
import {
  isOriginalAb100Exam,
  migrateAb100Draft,
  validOriginalAb100Selection,
} from './ab100Revision.js';

export const SESSION_PREFIX = 'quiz-study-v1:';

function rawQuestionFingerprint(questions) {
  const text = JSON.stringify(questions);
  let hash = 2166136261;
  for (let index = 0; index < text.length; index++)
    hash = Math.imul(hash ^ text.charCodeAt(index), 16777619);
  return (hash >>> 0).toString(36) + ':' + questions.length;
}

export function questionFingerprint(questions) {
  return 'v2:' + rawQuestionFingerprint(orderObjectKeys(questions));
}

// Known public-bank revisions, before the PCA and GAL imports. Only append-only
// changes and newly added retired flags on the existing prefix are compatible.
const PUBLIC_BANK_DRAFTS = {
  'gcp-pca': { count: 279, signature: 'v2:1qaq81n:279', legacy: '1qaq81n:279' },
  'gcp-gal': { count: 56, signature: 'v2:1twiedv:56', legacy: 'xn69jh:56' },
};

function migratePublicBankDraft(key, saved, questions, mode) {
  const match = /^quiz-study-v1:([^:]+):(gcp-pca|gcp-gal):(exam|practice)$/.exec(key);
  if (!match || match[3] !== mode) return null;
  const revision = PUBLIC_BANK_DRAFTS[match[2]];
  if (
    questions.length <= revision.count ||
    ![revision.signature, revision.legacy].includes(saved.signature)
  )
    return null;
  if (
    questions
      .slice(0, revision.count)
      .some((question) => question.retired !== undefined && typeof question.retired !== 'boolean')
  )
    return null;
  const previous = questions
    .slice(0, revision.count)
    .map(({ retired: _retired, ...question }) => question);
  if (questionFingerprint(previous) !== revision.signature) return null;
  if (new Set(questions.map((question) => String(question.id))).size !== questions.length)
    return null;
  if (mode === 'practice') {
    if (
      !Array.isArray(saved.answers) ||
      saved.answers.length !== revision.count ||
      saved.index >= revision.count
    )
      return null;
    return {
      ...saved,
      signature: questionFingerprint(questions),
      answers: [...saved.answers, ...questions.slice(revision.count).map(emptyAnswer)],
    };
  }
  if (!Array.isArray(saved.questions)) return null;
  const originals = new Map(previous.map((question) => [String(question.id), question]));
  if (
    !saved.questions.every((question) => {
      const original = originals.get(String(question.id));
      return original && questionFingerprint([question]) === questionFingerprint([original]);
    })
  )
    return null;
  return { ...saved, signature: questionFingerprint(questions) };
}

function restorePreReviewPcaQuestions(questions) {
  return questions.map((question) =>
    Object.hasOwn(PCA_PRACTICE_REVIEW.originals, question.id)
      ? PCA_PRACTICE_REVIEW.originals[question.id]
      : question
  );
}

function migratePcaPracticeReviewDraft(key, saved, questions, mode, signature) {
  if (
    !key.startsWith(SESSION_PREFIX) ||
    !key.endsWith(`:gcp-pca:${mode}`) ||
    signature !== PCA_PRACTICE_REVIEW.correctedSignature
  )
    return null;
  const previous = restorePreReviewPcaQuestions(questions);
  const beforeReview = [PCA_PRACTICE_REVIEW.signature, PCA_PRACTICE_REVIEW.legacy].includes(
    saved.signature
  );
  const candidate = beforeReview ? saved : migratePublicBankDraft(key, saved, previous, mode);
  if (!candidate) return null;
  if (mode === 'practice') {
    if (!Array.isArray(candidate.answers) || candidate.answers.length !== questions.length)
      return null;
    // Responses to corrected wording must be selected again. Other positions and answers survive.
    return {
      ...candidate,
      signature,
      answers: candidate.answers.map((answer, index) =>
        Object.hasOwn(PCA_PRACTICE_REVIEW.originals, questions[index].id)
          ? emptyAnswer(questions[index])
          : answer
      ),
    };
  }
  if (!Array.isArray(candidate.questions)) return null;
  const originals = new Map(previous.map((question) => [String(question.id), question]));
  const contentSignature = ({ retired: _retired, ...question }) => questionFingerprint([question]);
  if (
    !candidate.questions.every((question) => {
      const original = originals.get(String(question.id));
      return original && contentSignature(question) === contentSignature(original);
    })
  )
    return null;
  return {
    ...candidate,
    signature,
    pcaArchiveRevision: beforeReview ? 'before-practice-review' : 'before-expansion',
  };
}

export function examArchiveSourceQuestions(session, questions) {
  if (session.pcaArchiveRevision === undefined) return questions;
  if (
    session.historySource?.kind !== 'bank' ||
    session.historySource.id !== 'gcp-pca' ||
    session.signature !== PCA_PRACTICE_REVIEW.correctedSignature
  )
    return null;
  const previous = restorePreReviewPcaQuestions(questions);
  if (session.pcaArchiveRevision === 'before-practice-review') return previous;
  if (session.pcaArchiveRevision === 'before-expansion')
    return previous
      .slice(0, PUBLIC_BANK_DRAFTS['gcp-pca'].count)
      .map(({ retired: _retired, ...question }) => question);
  return null;
}

function compatibleLegacyCloudDraft(key, saved, questions, mode) {
  // The caller's current cloud key comes from a server-confirmed owner/instance/
  // contentVersion. Rules require a new version for any actual content edit.
  const match = /^quiz-study-v1:(.+):(cloud:slot-[123]:[^:]+):v([1-9][0-9]*):(exam|practice)$/.exec(
    key
  );
  const identity = match && parseCloudQuizId(match[2]);
  if (
    !identity ||
    match[1] === 'guest' ||
    match[4] !== mode ||
    !Number.isSafeInteger(Number(match[3])) ||
    !new RegExp(`^[0-9a-z]+:${questions.length}$`).test(saved.signature || '') ||
    (Object.hasOwn(saved, 'historyOwner') && saved.historyOwner !== match[1])
  )
    return false;
  const source = saved.historySource;
  if (
    source &&
    (source.kind !== 'custom' ||
      source.id !== identity.instanceId ||
      source.instanceId !== identity.instanceId ||
      source.slotId !== identity.slotId ||
      source.contentVersion !== Number(match[3]))
  )
    return false;
  if (mode === 'practice') return true;
  validateQuizQuestions(saved.questions, { allowLegacyIncomplete: true });
  const current = new Map(questions.map((question) => [String(question.id), question]));
  return saved.questions.every(
    (question) =>
      JSON.stringify(orderObjectKeys(question)) ===
      JSON.stringify(orderObjectKeys(current.get(String(question.id))))
  );
}

export function sessionKey(uid, quizId, mode) {
  return `${SESSION_PREFIX}${uid || 'guest'}:${canonicalQuizId(quizId)}:${mode}`;
}

export const examEligibleQuestions = (questions) => questions.filter((q) => q.retired !== true);

export function createExamSession(
  questions,
  count,
  minutes,
  {
    now = Date.now(),
    random = Math.random,
    feedbackMode,
    idFactory = secureId,
    historyOwner = null,
    captureHistory = false,
    historySource = null,
    selectionQuestions = null,
    sessionSettings = null,
  } = {}
) {
  if (!examEligibleQuestions(questions).length)
    throw new Error('An exam needs at least one eligible question.');
  if (selectionQuestions) {
    const originals = new Map(questions.map((question) => [String(question.id), question]));
    if (
      selectionQuestions.some(
        (question) =>
          question.retired === true ||
          questionFingerprint([question]) !==
            questionFingerprint([originals.get(String(question.id))])
      )
    )
      throw sessionSettingsError('INVALID_POOL');
  }
  const pool = selectionQuestions
    ? sampleStudyPool(
        selectionQuestions.map((question) => ({ key: String(question.id), question })),
        count,
        random
      ).map((item) => item.question)
    : examEligibleQuestions(questions);
  if (!selectionQuestions)
    for (let index = pool.length - 1; index > 0; index--) {
      const other = Math.floor(random() * (index + 1));
      [pool[index], pool[other]] = [pool[other], pool[index]];
    }
  const size = Number.isInteger(count) && count > 0 ? count : 50;
  const selected = pool
    .slice(0, Math.min(size, pool.length))
    .map((question) => shuffleQuestionOptions(question, random));
  return {
    attemptId: idFactory(),
    startedAt: now,
    gradingVersion: EXAM_GRADING_VERSION,
    historyOwner,
    captureHistory: !!captureHistory && !!historyOwner && !!historySource,
    historySource,
    signature: questionFingerprint(questions),
    questions: selected,
    answers: selected.map(emptyAnswer),
    index: 0,
    flags: [],
    deadline: now + minutes * 60000,
    submitted: false,
    timeExpired: false,
    feedbackMode: getExamFeedbackMode(feedbackMode).id,
    ...(sessionSettings ? { sessionSettings: JSON.parse(JSON.stringify(sessionSettings)) } : {}),
  };
}

export function initialStudySession(
  storage,
  key,
  questions,
  mode,
  create,
  {
    fresh = null,
    initialIndex = null,
    entryToken = null,
    historyOwner = null,
    captureHistory = false,
    historySource = null,
    idFactory = secureId,
  } = {}
) {
  if (typeof entryToken === 'string') entryToken = canonicalQuizHash(entryToken);
  const restored = readStudySession(storage, key, questions, mode);
  // Back to an older start URL must not replace a newer running draft.
  const olderLink = fresh && restored?.freshToken && Number(fresh) < Number(restored.freshToken);
  const value =
    restored && (!fresh || restored.freshToken === fresh || olderLink) ? restored : create();
  const index =
    initialIndex !== null && value.entryToken !== entryToken
      ? Math.max(0, Math.min(initialIndex, questions.length - 1))
      : value.index;
  return {
    ...value,
    ...(mode === 'exam' && !value.submitted
      ? {
          attemptId: UUID_PATTERN.test(value.attemptId || '') ? value.attemptId : idFactory(),
          startedAt: Number.isSafeInteger(value.startedAt) ? value.startedAt : null,
          gradingVersion: value.gradingVersion || EXAM_GRADING_VERSION,
          historyOwner: Object.hasOwn(value, 'historyOwner') ? value.historyOwner : historyOwner,
          historySource: value.historySource || historySource,
          captureHistory:
            !!captureHistory &&
            !!historySource &&
            !!historyOwner &&
            (!Object.hasOwn(value, 'historyOwner') || value.historyOwner === historyOwner),
        }
      : {}),
    index,
    freshToken: olderLink ? value.freshToken : fresh || value.freshToken,
    entryToken: entryToken || value.entryToken,
  };
}

export function finishExam(session, now = Date.now(), submit = false) {
  if (session.submitted || (!submit && now < session.deadline)) return session;
  const timeExpired = now >= session.deadline;
  return {
    ...session,
    submitted: true,
    timeExpired,
    endedAt: timeExpired ? session.deadline : now,
    endReason: timeExpired ? 'expired' : 'submitted',
  };
}

export function answerExamQuestion(session, value, now = Date.now()) {
  if (session.submitted) return session;
  if (now >= session.deadline) return finishExam(session, now);
  return {
    ...session,
    answers: session.answers.map((answer, index) => (index === session.index ? value : answer)),
  };
}

export function studySessionKeys(key, mode) {
  const keys = [key];
  for (const [alias, canonicalId] of Object.entries(QUIZ_ID_ALIASES)) {
    const suffix = `:${canonicalId}:${mode}`;
    if (key.startsWith(SESSION_PREFIX) && key.endsWith(suffix))
      keys.push(key.slice(0, -suffix.length) + `:${alias}:${mode}`);
  }
  return keys;
}

export function readStudySession(storage, key, questions, mode) {
  let restored = null;
  for (const candidateKey of studySessionKeys(key, mode)) {
    const candidate = readStoredStudySession(storage, candidateKey, questions, mode);
    if (!candidate) continue;
    if (typeof candidate.entryToken === 'string')
      candidate.entryToken = canonicalQuizHash(candidate.entryToken);
    if (
      !restored ||
      (mode === 'exam' && Number(candidate.freshToken) > Number(restored.freshToken || 0))
    )
      restored = candidate;
  }
  return restored;
}

function readStoredStudySession(storage, key, questions, mode) {
  try {
    let saved = JSON.parse(storage.getItem(key));
    if (!saved || !Number.isInteger(saved.index) || saved.index < 0) return null;
    const signature = questionFingerprint(questions);
    if (saved.signature !== signature) {
      const migrated =
        migrateAb100Draft(key, saved, questions, mode, signature) ||
        migratePcaPracticeReviewDraft(key, saved, questions, mode, signature) ||
        migratePublicBankDraft(key, saved, questions, mode);
      if (migrated) saved = migrated;
      if (
        !migrated &&
        saved.signature !== rawQuestionFingerprint(questions) &&
        !compatibleLegacyCloudDraft(key, saved, questions, mode)
      )
        return null;
      // Migrate metadata only, including completed eligible History drafts.
      // Keep the saved questions/option order, answers and absolute deadline.
      saved = { ...saved, signature };
    }
    if (mode === 'practice') {
      if (
        saved.index >= questions.length ||
        !Array.isArray(saved.answers) ||
        saved.answers.length !== questions.length
      )
        return null;
      return saved;
    }
    const originalExam = isOriginalAb100Exam(key, saved, signature);
    if (
      !Array.isArray(saved.questions) ||
      !saved.questions.length ||
      (!originalExam && saved.questions.length > questions.length) ||
      saved.index >= saved.questions.length ||
      !Array.isArray(saved.answers) ||
      saved.answers.length !== saved.questions.length ||
      !Number.isFinite(saved.deadline) ||
      typeof saved.submitted !== 'boolean' ||
      !Array.isArray(saved.flags) ||
      !saved.flags.every(
        (index) => Number.isInteger(index) && index >= 0 && index < saved.questions.length
      )
    )
      return null;
    const ids = new Set(questions.map((question) => String(question.id)));
    if (
      originalExam
        ? !validOriginalAb100Selection(saved.questions)
        : !saved.questions.every((question) => ids.has(String(question.id)))
    )
      return null;
    validateQuizQuestions(saved.questions, { allowLegacyIncomplete: true });
    // Additive migration: retain the old draft and deadline, defaulting to Standard.
    return { ...saved, feedbackMode: getExamFeedbackMode(saved.feedbackMode).id };
  } catch {
    return null;
  }
}

export function examStats(session) {
  let correct = 0;
  let answered = 0;
  session.questions.forEach((question, index) => {
    if (isAnswerComplete(question, session.answers[index])) answered++;
    if (isAnswerCorrect(question, session.answers[index])) correct++;
  });
  return {
    correct,
    answered,
    incorrect: answered - correct,
    unanswered: session.questions.length - answered,
  };
}

export function clearStudySessions(storage, uid) {
  try {
    const prefix = `${SESSION_PREFIX}${uid || 'guest'}:`;
    for (const key of Object.keys(storage)) if (key.startsWith(prefix)) storage.removeItem(key);
  } catch {
    /* Browser storage is optional. */
  }
}
