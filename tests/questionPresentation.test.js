import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { quizzes } from '../src/data/quizzes.js';
import { archivedQuestion } from '../src/utils/examHistorySnapshot.js';
import { fingerprintQuestions } from '../src/utils/questionFingerprint.js';
import { formatQuestionText } from '../src/utils/questionModel.js';
import { resolveCheckpoint } from '../src/utils/quizProgress.js';
import { projectQuizPdf, quizPdfAccess } from '../src/utils/quizPdf.js';
import { createReportPayload } from '../src/utils/questionReports.js';
import { createNotebookReference } from '../src/utils/studyNotebook.js';
import { questionFingerprint } from '../src/utils/studySession.js';
import {
  resolveQuestionPresentation,
  stemPresentationFingerprint,
} from '../src/utils/questionPresentation.js';

const records = JSON.parse(
  readFileSync(new URL('../public/quiz/AWS/AWS_SAA.json', import.meta.url))
);
const presentation = JSON.parse(
  readFileSync(new URL('../src/data/questionPresentation/aws-saa.json', import.meta.url))
);
const normalize = (text) => text.trim().replace(/\s+/g, ' ');
const textFromBlocks = (blocks) => blocks.map((b) => b.items?.join(' ') ?? b.text).join(' ');

test('all presentation files match a canonical bank, known stable IDs, and complete source text', () => {
  const directory = new URL('../src/data/questionPresentation/', import.meta.url);
  const names = readdirSync(directory).filter((name) => name.endsWith('.json'));
  assert.ok(names.length);
  const compare = (text) => normalize(text).replace(/([.!?;:]) ([•●▪■►◦])/gu, '$1$2');
  for (const name of names) {
    const bank = quizzes.find((quiz) => quiz.id + '.json' === name);
    assert.ok(bank, name);
    const bankQuestions = JSON.parse(
      readFileSync(new URL('../public/' + bank.file, import.meta.url))
    );
    const entries = JSON.parse(readFileSync(new URL(name, directory)));
    for (const [id, entry] of Object.entries(entries)) {
      const label = bank.id + '/' + id;
      const question = bankQuestions.find((question) => String(question.id) === id);
      assert.ok(question, label);
      const view = resolveQuestionPresentation(question.question, entry);
      assert.ok(view, label);
      const blocks = [...(view.context?.blocks || []), ...view.blocks];
      assert.equal(compare(textFromBlocks(blocks)), compare(question.question), label);
      for (const block of blocks.filter(({ kind }) => kind === 'code'))
        assert.ok(question.question.includes(block.text), label);
    }
  }
});

test('all review items retain their exact words, ordering and explicit task and list boundaries', () => {
  assert.equal(Object.keys(presentation).length, 23);
  let lists = 0;
  for (const [id, entry] of Object.entries(presentation)) {
    const question = records.find((q) => String(q.id) === id);
    const format = resolveQuestionPresentation(question.question, entry);
    assert.ok(format, id);
    assert.equal(normalize(textFromBlocks(format.blocks)), normalize(question.question), id);
    assert.equal(format.blocks.filter((block) => block.kind === 'prompt').length, 1, id);
    for (const block of format.blocks.filter((block) => block.kind === 'list')) {
      lists++;
      assert.ok(
        block.items.every((item) => item.startsWith('• ')),
        id
      );
    }
  }
  assert.equal(lists, 14);
  const role = records.find((question) => String(question.id) === '360');
  const list = resolveQuestionPresentation(role.question, presentation[360]).blocks.find(
    (block) => block.kind === 'list'
  );
  assert.equal(list.items.length, 3);
  assert.ok(list.items.every((item) => !item.includes('least privilege')));
});

test('stale, missing, ambiguous or out-of-order boundaries fail back to the source stem', () => {
  const stem = 'Overview here. Repeated fact. Repeated fact. Make a choice.';
  const original = {
    fingerprint: stemPresentationFingerprint(stem),
    blocks: [
      { kind: 'paragraph', start: 'Overview here.' },
      { kind: 'prompt', start: 'Make a choice.' },
    ],
  };
  assert.ok(resolveQuestionPresentation(stem, original));
  assert.equal(resolveQuestionPresentation(stem.replace('here', 'now?'), original), null);
  assert.equal(
    resolveQuestionPresentation(stem, { ...original, blocks: [...original.blocks].reverse() }),
    null
  );
  assert.equal(
    resolveQuestionPresentation(stem, {
      ...original,
      blocks: [
        original.blocks[0],
        { kind: 'paragraph', start: 'Repeated fact.' },
        original.blocks[1],
      ],
    }),
    null
  );
  assert.equal(
    resolveQuestionPresentation(stem, {
      ...original,
      context: { title: 'Case', until: 'Missing boundary.' },
    }),
    null
  );
});

test('explicit case and code blocks keep indentation and the imperative task visible', () => {
  const stem =
    'Case summary.\n\nExisting app\nDetails.\n\nConfigure it.\n\n  const plan = {\n    task: true,\n  };';
  const spec = {
    fingerprint: stemPresentationFingerprint(stem),
    context: { title: 'Deployment', until: 'Configure it.' },
    blocks: [
      { kind: 'paragraph', start: 'Case summary.' },
      { kind: 'heading', start: 'Existing app' },
      { kind: 'paragraph', start: 'Details.' },
      { kind: 'prompt', start: 'Configure it.' },
      { kind: 'code', start: '  const plan' },
    ],
  };
  const format = resolveQuestionPresentation(stem, spec);
  assert.equal(format.context.blocks.length, 3);
  assert.equal(format.blocks[0].kind, 'prompt');
  assert.equal(format.blocks[1].text, '  const plan = {\n    task: true,\n  };');
});

test('annotated source bullets may touch previous sentence punctuation', () => {
  const stem = 'These requirements apply:• First condition.• Second condition. Choose one.';
  const items = ['• First condition.', '• Second condition.'];
  const entry = {
    fingerprint: stemPresentationFingerprint(stem),
    blocks: [
      { kind: 'paragraph', start: 'These requirements apply:' },
      { kind: 'list', start: items[0], items },
      { kind: 'prompt', start: 'Choose one.' },
    ],
  };
  assert.deepEqual(resolveQuestionPresentation(stem, entry).blocks[1].items, items);
});

test('bank source hashes, notebook, report, checkpoint and text exports use canonical data', async () => {
  const question = records.find(({ id }) => String(id) === '360');
  const quiz = { id: 'aws-saa', kind: 'bank', name: 'AWS SAA', questions: [question] };
  const report = () =>
    createReportPayload({
      quiz,
      question,
      category: 'question',
      reason: 'Review the existing user persona requirements.',
      user: { uid: 'member', emailVerified: true },
    });
  const reportBefore = await report();
  const notebookBefore = await createNotebookReference(quiz, question, 'member');
  const examFingerprintBefore = await fingerprintQuestions(records);
  const draftBefore = questionFingerprint(records);
  assert.ok(resolveQuestionPresentation(question.question, presentation[360]));
  assert.deepEqual(await report(), reportBefore);
  assert.deepEqual(await createNotebookReference(quiz, question, 'member'), notebookBefore);
  assert.equal(await fingerprintQuestions(records), examFingerprintBefore);
  assert.equal(questionFingerprint(records), draftBefore);
  assert.equal(resolveCheckpoint(records, { questionId: '360' }, quiz.id).index, 359);
  assert.equal(archivedQuestion(question).question, question.question);
  assert.equal(
    projectQuizPdf(quiz, null, quizPdfAccess(quiz, null)).questions[0].stem,
    question.question
  );
  assert.ok(formatQuestionText(question).startsWith(question.question + '\n\n'));
});
