import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { viewportCases } from './viewports.js';
import { createExamSession } from '../../src/utils/studySession.js';

const bank = JSON.parse(
  readFileSync(new URL('../../public/quiz/Azure/AB-100.json', import.meta.url))
);
test.beforeEach(async ({ page }) => {
  await page.route('**/*', (route) =>
    new URL(route.request().url()).hostname === '127.0.0.1' ? route.continue() : route.abort()
  );
});

test('case context is separate, keyboard accessible and fits the viewport', async ({
  page,
}, info) => {
  await page.goto('./');
  for (const view of viewportCases(info.project.name)) {
    await page.setViewportSize({ width: view.width, height: view.height });
    await page.evaluate(({ language, theme }) => {
      localStorage.setItem('quiz-app-language', language);
      localStorage.setItem('quiz-app-theme', theme);
    }, view);
    await page.goto('about:blank');
    await page.goto('./#/quiz/ab-100/practice?question=ab-100-1');
    const card = page.locator('.quiz-question-card');
    await expect(card.getByRole('heading', { level: 2 })).toContainText('should the CFO assess');
    const toggle = card.locator('summary');
    await expect(toggle).toHaveText(
      (view.language === 'vi' ? 'Tình huống: ' : 'Case study: ') + 'Contoso AI Adoption'
    );
    await toggle.focus();
    await page.keyboard.press('Enter');
    await expect(card.getByRole('heading', { name: 'Overview', exact: true })).toBeVisible();
    await expect(card.getByRole('listitem').first()).toContainText('Chief Technology Officer');
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)
    ).toBe(true);
    await page.keyboard.press('Space');
    await expect(card.getByRole('heading', { name: 'Overview', exact: true })).toBeHidden();
    await expect(card.getByRole('checkbox')).toHaveCount(4);
  }
});

test('corrected native questions render in Practice and Exam', async ({ page }) => {
  const drag = bank[0],
    dropdown = bank[70];
  await page.goto('./#/quiz/ab-100/practice?question=' + drag.id);
  for (const part of drag.slots) {
    const key = drag.answer[part.id];
    await page
      .locator('.dd-choice-bank')
      .getByRole('button', { name: key + '. ' + drag.options[part.id][key], exact: true })
      .click();
    await page.locator('[data-dd-slot="' + part.id + '"]').click();
  }
  await expect(page.locator('.question-feedback')).toContainText('Correct');
  const session = createExamSession(bank, 120, 60, { random: () => 0.999 });
  session.index = session.questions.findIndex((q) => q.id === dropdown.id);
  await page.evaluate(
    (value) => sessionStorage.setItem('quiz-study-v1:guest:ab-100:exam', JSON.stringify(value)),
    session
  );
  await page.goto('./#/quiz/ab-100/exam');
  await expect(page.getByRole('combobox')).toHaveCount(dropdown.slots.length);
  await page.locator('.question-case summary').click();
  await expect(
    page.getByRole('heading', { name: 'Infrastructure migration', exact: true })
  ).toBeVisible();
});
