import { ab100Revision } from '../data/ab100Revision.js';
import { emptyAnswer, hasAnyAnswer } from './questionModel.js';
import { fingerprintQuestions } from './questionFingerprint.js';

const oldRows = new Map(ab100Revision.rows.map((row) => [row[0], row]));

export function questionIndexById(questions, id, quizId) {
  const key = String(id);
  const index = questions.findIndex((q) => String(q.id) === key);
  if (index >= 0 || quizId !== 'ab-100') return index;
  const retained = oldRows.get(key)?.[1];
  return retained ? questions.findIndex((q) => q.id === retained) : -1;
}

export function migrateAb100Draft(key, saved, questions, mode, signature) {
  if (
    !key.endsWith(':ab-100:' + mode) ||
    !key.startsWith('quiz-study-v1:') ||
    signature !== ab100Revision.correctedSignature ||
    ![ab100Revision.signature, ab100Revision.legacySignature].includes(saved.signature)
  )
    return null;
  if (mode === 'exam') return { ...saved, signature, ab100OriginalExam: true };
  const { rows } = ab100Revision;
  if (
    !Array.isArray(saved.answers) ||
    saved.answers.length !== rows.length ||
    saved.index >= rows.length
  )
    return null;
  const positions = new Map(questions.map((q, i) => [q.id, i]));
  const answers = questions.map(emptyAnswer);
  for (const [i, [, id, keys]] of rows.entries()) {
    const index = positions.get(id);
    const answer = saved.answers[i];
    if (index === undefined || !keys || answer == null) continue;
    const remap = (key) =>
      typeof key === 'string' && /^[A-Z]$/.test(key) ? keys[key.charCodeAt(0) - 65] : undefined;
    const mapped =
      keys === 'same' ? answer : Array.isArray(answer) ? answer.map(remap) : remap(answer);
    if (
      hasAnyAnswer(questions[index], mapped) &&
      (!Array.isArray(mapped) || mapped.every((k) => Object.hasOwn(questions[index].options, k)))
    )
      answers[index] = mapped;
  }
  return {
    ...saved,
    signature,
    answers,
    index: positions.get(rows[saved.index][1]) ?? Math.min(saved.index, questions.length - 1),
  };
}

export function isOriginalAb100Exam(key, saved, signature) {
  return (
    key.startsWith('quiz-study-v1:') &&
    key.endsWith(':ab-100:exam') &&
    saved.ab100OriginalExam === true &&
    signature === ab100Revision.correctedSignature
  );
}

export function validOriginalAb100Selection(questions) {
  return (
    Array.isArray(questions) &&
    questions.length > 0 &&
    new Set(questions.map((q) => q.id)).size === questions.length &&
    questions.every((q) => oldRows.has(q.id))
  );
}

// Validate the frozen questions against the published revision before archiving
// an exam that started before the correction. Its original grading still applies.
export async function ab100ArchiveFingerprint(session) {
  if (
    session.historySource?.kind !== 'bank' ||
    session.historySource.id !== 'ab-100' ||
    session.signature !== ab100Revision.correctedSignature ||
    !validOriginalAb100Selection(session.questions)
  )
    return null;
  const digests = await Promise.all(session.questions.map((q) => fingerprintQuestions([q])));
  return digests.every((hash, i) => hash === oldRows.get(session.questions[i].id)[3])
    ? ab100Revision.archiveFingerprint
    : null;
}
