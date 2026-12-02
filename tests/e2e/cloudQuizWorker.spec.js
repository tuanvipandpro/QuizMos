import { test, expect } from '@playwright/test';
import fs from 'node:fs';
test('My quizzes uses the local signed-token Worker, D1 and R2 through Practice, Resume and Mock Exam', async ({
  page,
}, info) => {
  const uid = 'cf-' + info.project.name;
  await page.route('**/*', (r) =>
    ['localhost', '127.0.0.1'].includes(new URL(r.request().url()).hostname)
      ? r.continue()
      : r.abort()
  );
  await page.addInitScript((uid) => {
    localStorage.setItem(
      'quiz-e2e-auth',
      JSON.stringify({ uid, displayName: 'Fixture', emailVerified: true })
    );
    sessionStorage.setItem('quiz-e2e-custom-worker', '1');
  }, uid);
  const calls = [];
  page.on('request', (r) => {
    if (r.url().includes('/v1/custom-quizzes'))
      calls.push(r.method() + ' ' + new URL(r.url()).pathname);
  });
  await page.goto('./#/my-quizzes');
  const questions = JSON.parse(
    fs.readFileSync(new URL('../../public/examples/quiz-single.json', import.meta.url))
  );
  questions.push({ ...questions[0], id: 'second' });
  await page.locator('input[type=file]').setInputFiles({
    name: 'Worker quiz.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(questions)),
  });
  await page.getByRole('button', { name: 'Save to my quizzes', exact: true }).click();
  const card = page.locator('.cloud-quiz-card').filter({ hasText: 'Worker quiz' });
  await expect(card).toBeVisible();
  expect(calls.some((s) => s.endsWith('/content'))).toBe(false);
  await card.getByRole('button', { name: 'Practice', exact: true }).click();
  await expect(page.locator('.question-title')).toBeVisible();
  await page.getByRole('button', { name: 'Next question', exact: true }).click();
  await page.getByRole('button', { name: 'Save position', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Position saved', exact: true })).toBeVisible();
  await page.goto('./#/my-quizzes');
  await card.getByRole('button', { name: 'Resume', exact: true }).click();
  await expect(page.getByText('Question 2 of 2', { exact: true })).toBeVisible();
  await page.goto('./#/my-quizzes');
  await card.getByRole('button', { name: 'Mock exam', exact: true }).click();
  await page.getByRole('button', { name: 'Start mock exam', exact: true }).click();
  await expect(page.getByRole('timer')).toBeVisible();
  expect(calls.some((s) => s.startsWith('PUT') && s.endsWith('/checkpoint'))).toBe(true);
});
