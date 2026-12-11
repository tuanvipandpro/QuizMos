import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { createExamSession, sessionKey } from '../../src/utils/studySession.js';
import { formatQuestionText } from '../../src/utils/questionModel.js';
import { accountCases } from './viewports.js';

const bank = JSON.parse(
  readFileSync(new URL('../../public/quiz/AWS/AWS_SAA.json', import.meta.url))
);
const roles = bank.find(({ id }) => String(id) === '360');
const task = 'Which solution will meet these requirements?';

test.beforeEach(async ({ page }) => {
  await page.route('**/*', (route) =>
    new URL(route.request().url()).hostname === '127.0.0.1' ? route.continue() : route.abort()
  );
});

async function verifyPersonaQuestion(page) {
  const card = page.locator('.quiz-question-card');
  await expect(card.getByRole('heading', { level: 2, name: task, exact: true })).toBeVisible();
  const requirements = card.getByRole('list').first();
  await expect(requirements.getByRole('listitem')).toHaveCount(3);
  await expect(requirements.getByRole('listitem').first()).toContainText('Administrator:');
  await expect(requirements).not.toContainText('least privilege');
  await expect(
    card.getByText(/must ensure that all the user personas have least privilege/)
  ).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
}

test('bank list and standalone task fit Practice and Exam in both themes', async ({
  page,
}, info) => {
  await page.goto('./');
  for (const view of accountCases(info.project.name)) {
    await page.setViewportSize({ width: view.width, height: view.height });
    const exam = createExamSession(bank, 1, 30, { selectionQuestions: [roles] });
    await page.evaluate(
      ({ view, exam, key }) => {
        localStorage.setItem('quiz-app-language', view.language);
        localStorage.setItem('quiz-app-theme', view.theme);
        sessionStorage.setItem(key, JSON.stringify(exam));
      },
      { view, exam, key: sessionKey(null, 'aws-saa', 'exam') }
    );
    await page.goto('about:blank');
    await page.goto('./#/quiz/aws-saa/practice?question=360');
    await verifyPersonaQuestion(page);
    await page.goto('./#/quiz/aws-saa/exam');
    await verifyPersonaQuestion(page);
  }
});

test('the practice deep link, keyboard answer, reload and clipboard retain the original question', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: (text) => Promise.resolve(sessionStorage.setItem('clipboard-fixture', text)),
      },
    });
  });
  await page.goto('./#/quiz/aws-saa/practice?question=360');
  await verifyPersonaQuestion(page);
  const card = page.locator('.quiz-question-card');
  const choice = card.getByRole('radio', { name: /Create IAM roles for each user persona/ });
  await choice.focus();
  await page.keyboard.press('Space');
  await expect(choice).toBeChecked();
  await page.reload();
  await expect(choice).toBeChecked();
  await page.getByRole('button', { name: 'Copy', exact: true }).click();
  expect(await page.evaluate(() => sessionStorage.getItem('clipboard-fixture'))).toBe(
    formatQuestionText(roles)
  );
});

test('an uploaded question with identical source and ID receives no bank-specific formatting', async ({
  page,
}) => {
  await page.goto('./#/my-quizzes');
  await page.locator('input[type=file]').setInputFiles({
    name: 'matching-public-stem.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify([roles])),
  });
  await page.getByRole('button', { name: 'Use this quiz', exact: true }).click();
  await page.getByRole('button', { name: 'Start practice', exact: true }).click();
  const card = page.locator('.quiz-question-card');
  await expect(card.getByRole('heading', { level: 2 })).toHaveText(roles.question);
  await expect(card.getByRole('list')).toHaveCount(0);
});
