import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { ab100Revision } from '../src/data/ab100Revision.js';
import { questionSignature } from '../src/utils/quizImport.js';
import { questionText } from '../src/utils/questionText.js';
import { validateQuizQuestions } from '../src/utils/questionModel.js';
import { questionFingerprint, readStudySession } from '../src/utils/studySession.js';
import { resolveCheckpoint } from '../src/utils/quizProgress.js';
import { archivedQuestion } from '../src/utils/examHistorySnapshot.js';
import { ab100ArchiveFingerprint } from '../src/utils/ab100Revision.js';

const bank = JSON.parse(readFileSync(new URL('../public/quiz/Azure/AB-100.json', import.meta.url)));

test('AB-100 has all 120 distinct export records in source order with the original scoring and interactions', () => {
  validateQuizQuestions(bank);
  const source = bank.map(({ id: _id, caseStudy: _case, includesCaseStudy: _inline, ...q }) => q);
  assert.equal(source.length, 120);
  assert.equal(new Set(source.map(questionSignature)).size, 120);
  assert.equal(
    createHash('sha256').update(JSON.stringify(source)).digest('hex'),
    '94d5f27ac396f209372ecf4c92be0f5d6ae14948cd8ca0f893f7dd54f2b1a06e'
  );
  assert.equal(questionFingerprint(bank), ab100Revision.correctedSignature);
});

test('case references and embedded stems preserve the export paragraphs once, including in an archive', () => {
  for (const q of bank.filter((q) => q.includesCaseStudy)) {
    const rendered = questionText(q);
    for (const paragraph of q.question.split('\n\n'))
      assert.equal(rendered.split(paragraph).length, 2);
    assert.equal(archivedQuestion(q).question, rendered);
  }
  assert.match(questionText(bank[36]), /^Case study: Contoso AI Adoption/);
  assert.ok(questionText(bank[36]).endsWith(bank[36].question));
});

test('AB-100 practice moves saved positions, remaps option text and clears incompatible answers', () => {
  const answers = Array(135).fill(null);
  answers[0] = ['B', 'D'];
  answers[66] = 'D';
  answers[111] = { slot1: 'B', slot2: 'A' };
  const stored = { signature: ab100Revision.signature, answers, index: 0 };
  const storage = { getItem: () => JSON.stringify(stored) };
  const session = readStudySession(
    storage,
    'quiz-study-v1:learner:ab-100:practice',
    bank,
    'practice'
  );
  assert.equal(session.index, 36);
  assert.deepEqual(session.answers[36].sort(), ['C', 'D']);
  assert.equal(session.answers[7], null);
  assert.deepEqual(session.answers[0], answers[111]);
  assert.equal(
    resolveCheckpoint(bank, { questionId: 'ab-100-1', questionIndex: 0 }, 'ab-100').index,
    36
  );
  assert.equal(
    readStudySession(storage, 'quiz-study-v1:learner:another:practice', bank, 'practice'),
    null
  );
});

test('old exam snapshots retain their original grading and provenance', async () => {
  const { caseStudy: _case, ...q } = bank[36];
  const original = {
    signature: ab100Revision.signature,
    index: 0,
    answers: [['C', 'D']],
    questions: [q],
    deadline: 12345,
    submitted: true,
    flags: [0],
    historySource: { kind: 'bank', id: 'ab-100' },
  };
  const key = 'quiz-study-v1:learner:ab-100:exam';
  const restored = readStudySession({ getItem: () => JSON.stringify(original) }, key, bank, 'exam');
  assert.deepEqual(restored.questions, original.questions);
  assert.equal(restored.deadline, original.deadline);
  assert.equal(await ab100ArchiveFingerprint(restored), ab100Revision.archiveFingerprint);
  restored.questions[0].answer = ['A', 'B'];
  assert.equal(await ab100ArchiveFingerprint(restored), null);
});
