import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { archivedQuestion } from '../src/utils/examHistorySnapshot.js';
import { formatQuestionText } from '../src/utils/questionModel.js';
import {
  resolveQuestionPresentation,
  stemPresentationFingerprint,
} from '../src/utils/questionPresentation.js';
import { projectQuizPdf, quizPdfAccess } from '../src/utils/quizPdf.js';
import { questionFingerprint, readStudySession, sessionKey } from '../src/utils/studySession.js';

const bank = JSON.parse(readFileSync(new URL('../public/quiz/Azure/AI-103.json', import.meta.url)));
const presentation = JSON.parse(
  readFileSync(new URL('../src/data/questionPresentation/ai-103.json', import.meta.url))
);
const ids = [1, 2, 8, 27, 28, 54, 56, 61, 62, 66, 67, 68].map((number) => 'ai-103-' + number);
const getQuestion = (id) => bank.find((question) => question.id === id);
const normalize = (text) => text.trim().replace(/\s+/g, ' ');
const blockText = (blocks) => blocks.flatMap((block) => block.items ?? block.text).join(' ');

test('all 12 AI-103 layouts reconstruct the exact source words and preserve the original prompt', () => {
  assert.deepEqual(Object.keys(presentation), ids);
  for (const id of ids) {
    const { question } = getQuestion(id);
    const view = resolveQuestionPresentation(question, presentation[id]);
    assert.ok(view, id);
    const blocks = [...(view.context?.blocks ?? []), ...view.blocks];
    assert.equal(normalize(blockText(blocks)), normalize(question), id);
    assert.equal(view.blocks.filter((block) => block.kind === 'prompt').length, 1, id);
    assert.ok(view.context?.blocks.every((block) => block.kind !== 'prompt') ?? true, id);
  }
});

test('Contoso requirements remain visible and the HOTSPOT question uses its final instruction', () => {
  const deployment = resolveQuestionPresentation(
    getQuestion(ids[0]).question,
    presentation[ids[0]]
  );
  assert.equal(deployment.context.title, 'Contoso');
  assert.match(blockText(deployment.context.blocks), /Overview - Company Information/);
  assert.match(blockText(deployment.blocks), /without requiring reserved throughput capacity/);
  assert.equal(
    deployment.blocks.find((block) => block.kind === 'prompt').text,
    'What should you configure?'
  );

  const hotspot = resolveQuestionPresentation(
    getQuestion('ai-103-8').question,
    presentation['ai-103-8']
  );
  assert.equal(hotspot.context, undefined);
  assert.deepEqual(
    hotspot.blocks.filter((block) => block.kind === 'list').map((block) => block.items.length),
    [4, 4]
  );
  assert.equal(
    hotspot.blocks.find((block) => block.kind === 'prompt').text,
    'Select the correct Guardrails/Storage access configuration combination.'
  );
});

test('stale stems and ambiguous anchors fall back and valid code keeps its indentation', () => {
  const stem =
    'Overview. Repeated. Repeated. Choose one.\n\n  const settings = {\n    active: true,\n  };';
  const layout = {
    fingerprint: stemPresentationFingerprint(stem),
    context: { title: 'Deployment', until: 'Choose one.' },
    blocks: [
      { kind: 'paragraph', start: 'Overview.' },
      { kind: 'prompt', start: 'Choose one.' },
      { kind: 'code', start: '  const settings' },
    ],
  };
  assert.equal(
    resolveQuestionPresentation(stem, layout).blocks[1].text,
    '  const settings = {\n    active: true,\n  };'
  );
  assert.equal(resolveQuestionPresentation(stem + ' revised', layout), null);
  assert.equal(
    resolveQuestionPresentation(stem, {
      ...layout,
      blocks: [
        layout.blocks[0],
        { kind: 'paragraph', start: 'Repeated.' },
        ...layout.blocks.slice(1),
      ],
    }),
    null
  );
});

test('AI-103 Copy, PDF, archive and saved Practice continue to use the original records', () => {
  const quiz = { id: 'ai-103', kind: 'bank', name: 'AI-103', questions: bank };
  const pdf = projectQuizPdf(quiz, null, quizPdfAccess(quiz, null));
  for (const id of ids) {
    const question = getQuestion(id);
    assert.ok(formatQuestionText(question).startsWith(question.question + '\n\n'));
    assert.equal(archivedQuestion(question).question, question.question);
    assert.equal(pdf.questions.find((entry) => entry.id === id).stem, question.question);
  }
  assert.deepEqual(
    pdf.questions.map((question) => question.imageUrl),
    bank.map((question) => question.imageUrl ?? '')
  );

  const index = bank.findIndex((question) => question.id === 'ai-103-8');
  const answers = bank.map(() => null);
  answers[index] = bank[index].answer[0];
  const saved = { index, answers, signature: questionFingerprint(bank) };
  const storage = { getItem: () => JSON.stringify(saved) };
  const key = sessionKey('ai103-review', 'ai-103', 'practice');
  assert.deepEqual(readStudySession(storage, key, bank, 'practice'), saved);
});
