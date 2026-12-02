import { accountCases } from './viewports.js';
import { translate } from '../../src/i18n/messages.js';
import { waitForUiMotion } from './uiMotion.js';
import { test, expect } from '@playwright/test';
test('localized discussion composer fits the study viewport', async ({ page }, info) => {
  await page.route('**/*', (r) =>
    ['127.0.0.1', 'localhost'].includes(new URL(r.request().url()).hostname)
      ? r.continue()
      : r.abort()
  );
  await page.goto('./');
  await page.evaluate(() => {
    sessionStorage.setItem('quiz-e2e-bank-discussions', '1');
    localStorage.setItem(
      'quiz-e2e-auth',
      JSON.stringify({ uid: 'test-alice', emailVerified: true })
    );
  });
  for (const { width, height, language, theme } of accountCases(info.project.name)) {
    await page.setViewportSize({ width, height });
    await page.evaluate(
      ({ language, theme }) => {
        localStorage.setItem('quiz-app-language', language);
        localStorage.setItem('quiz-app-theme', theme);
      },
      { language, theme }
    );
    await page.goto('./#/quiz/dp-800');
    await page.reload();
    const t = (key) => translate(language, key);
    await page.getByRole('button', { name: t('Discussion'), exact: true }).click();
    const modal = page.getByRole('dialog');
    await modal.getByRole('button', { name: t('New topic') }).click();
    await expect(modal.getByLabel(t('Public alias'))).toBeVisible();
    await expect(modal.getByLabel(t('Message for review'))).toBeVisible();
    expect(await modal.evaluate((e) => e.scrollWidth <= e.clientWidth + 1)).toBe(true);
    await waitForUiMotion(modal);
    await page.screenshot({
      path: info.outputPath('composer-' + width + '-' + language + '-' + theme + '.png'),
    });
    await modal.getByLabel(t('Public alias')).focus();
    await page.keyboard.press('Escape');
    await expect(modal).toBeHidden();
  }
});
test('verified author retains input on failure and a moderator can publish for guest reading', async ({
  page,
  context,
}, info) => {
  const phone = info.project.name === 'phone';
  if (phone) await page.setViewportSize({ width: 320, height: 844 });
  await context.route('**/*', (r) =>
    ['127.0.0.1', 'localhost'].includes(new URL(r.request().url()).hostname)
      ? r.continue()
      : r.abort()
  );
  await context.addInitScript(() => {
    sessionStorage.setItem('quiz-e2e-bank-discussions', '1');
    localStorage.setItem(
      'quiz-e2e-auth',
      JSON.stringify({ uid: 'author', displayName: 'Author', emailVerified: true })
    );
  });
  await page.goto('./#/quiz/dp-800');
  const open = () => page.getByRole('button', { name: 'Discussion', exact: true }).click();
  await open();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'New topic' }).click();
  await dialog.getByLabel('Public alias').fill('A learner');
  await dialog.getByLabel('Message for review').fill('How do the graph edges work?');
  await page.evaluate(() => sessionStorage.setItem('quiz-e2e-discussions-fail', '1'));
  await dialog.getByRole('button', { name: 'Submit for review' }).click();
  await expect(dialog.getByRole('alert')).toBeVisible();
  await expect(dialog.getByLabel('Message for review')).toHaveValue('How do the graph edges work?');
  await page.evaluate(() => sessionStorage.removeItem('quiz-e2e-discussions-fail'));
  await dialog.getByRole('button', { name: 'Submit for review' }).click();
  await expect(dialog).toContainText('Submitted for review.');
  const switchUser = (detail) =>
    page.evaluate(
      (detail) => window.dispatchEvent(new CustomEvent('quiz-e2e-auth-change', { detail })),
      detail
    );
  await switchUser({ uid: 'test-moderator', displayName: 'Moderator', emailVerified: true });
  await expect(dialog).toBeHidden();
  await open();
  await dialog.getByRole('button', { name: 'Pending review', exact: true }).click();
  await dialog.getByRole('button', { name: 'Approve', exact: true }).click();
  await expect(dialog).toContainText('No posts here yet.');
  await switchUser(null);
  await expect(dialog).toBeHidden();
  await open();
  await expect(dialog).toContainText('How do the graph edges work?');
  await expect(dialog.getByRole('button', { name: 'New topic' })).toHaveCount(0);
  await waitForUiMotion(dialog);
  await dialog.getByRole('button', { name: 'Refresh', exact: true }).focus();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});
