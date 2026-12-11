import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { formatQuestionText } from '../../src/utils/questionModel.js';
import { createExamSession, sessionKey } from '../../src/utils/studySession.js';
import { accountCases } from './viewports.js';

const bank = JSON.parse(
  readFileSync(new URL('../../public/quiz/Azure/AI-103.json', import.meta.url))
);
const deployment = bank.find((question) => question.id === 'ai-103-1');
const hotspot = bank.find((question) => question.id === 'ai-103-8');

test.beforeEach(async ({ page }) => {
  await page.route('**/*', (route) =>
    new URL(route.request().url()).hostname === '127.0.0.1' ? route.continue() : route.abort()
  );
});

async function verifyCase(page, language) {
  const card = page.locator('.quiz-question-card');
  const prompt = card.getByRole('heading', {
    level: 2,
    name: 'What should you configure?',
    exact: true,
  });
  await expect(prompt).toBeVisible();
  await expect(card.locator('.question-title')).toContainText(
    'without requiring reserved throughput capacity'
  );
  const disclosure = card.locator('details');
  const summary = disclosure.locator('summary');
  await expect(summary).toHaveText(
    language === 'vi' ? 'Tình huống: Contoso' : 'Case study: Contoso'
  );
  await expect(disclosure).not.toHaveAttribute('open', '');
  const overview = disclosure.getByRole('heading', {
    name: 'Overview - Company Information',
    exact: true,
  });
  await expect(overview).toBeHidden();
  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(overview).toBeVisible();
  await page.keyboard.press('Space');
  await expect(overview).toBeHidden();
  await expect(card.getByRole('radio')).toHaveCount(4);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
}

test('AI-103 case sections and keyboard disclosure fit Practice and Exam in both themes', async ({
  page,
}, info) => {
  await page.goto('./');
  for (const view of accountCases(info.project.name)) {
    await page.setViewportSize({ width: view.width, height: view.height });
    const exam = createExamSession(bank, 1, 30, { selectionQuestions: [deployment] });
    await page.evaluate(
      ({ view, exam, key }) => {
        localStorage.setItem('quiz-app-language', view.language);
        localStorage.setItem('quiz-app-theme', view.theme);
        sessionStorage.setItem(key, JSON.stringify(exam));
      },
      { view, exam, key: sessionKey(null, 'ai-103', 'exam') }
    );
    await page.goto('about:blank');
    await page.goto('./#/quiz/ai-103/practice?question=ai-103-1');
    await verifyCase(page, view.language);
    await page.goto('./#/quiz/ai-103/exam');
    await verifyCase(page, view.language);
  }
});

test('AI-103 HOTSPOT keeps the final task, lists, copied source and saved response', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: (text) => Promise.resolve(sessionStorage.setItem('clipboard-fixture', text)),
      },
    });
  });
  await page.goto('./#/quiz/ai-103/practice?question=ai-103-8');
  const card = page.locator('.quiz-question-card');
  await expect(card.getByRole('heading', { level: 2 })).toHaveText(
    'Select the correct Guardrails/Storage access configuration combination.'
  );
  const lists = card.getByRole('list');
  await expect(lists).toHaveCount(2);
  for (const list of await lists.all()) await expect(list.getByRole('listitem')).toHaveCount(4);
  const correct = card.getByRole('radio', { name: new RegExp('^' + hotspot.answer[0] + '\\.') });
  await correct.focus();
  await page.keyboard.press('Space');
  await expect(correct).toBeChecked();
  await page.reload();
  await expect(correct).toBeChecked();
  await page.getByRole('button', { name: 'Copy', exact: true }).click();
  expect(await page.evaluate(() => sessionStorage.getItem('clipboard-fixture'))).toBe(
    formatQuestionText(hotspot)
  );
});
