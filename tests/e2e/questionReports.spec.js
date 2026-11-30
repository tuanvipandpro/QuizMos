import { expect, test } from '@playwright/test';
import { quizUpdates } from '../../src/data/quizUpdates.js';
import { translate } from '../../src/i18n/messages.js';
import { accountCases } from './viewports.js';
import { waitForUiMotion } from './uiMotion.js';

const alice = { uid: 'test-alice', displayName: 'Reporter', emailVerified: true };
const flag = 'quiz-e2e-question-reports';
const reason = 'The marked answer seems inconsistent with the description.';
const quiz = quizUpdates[0].bankId;
const practice = './#/quiz/' + quiz + '/practice';
const setItem = (page, key, value) =>
  page.evaluate(([key, value]) => sessionStorage.setItem(key, value), [key, value]);

test.beforeEach(async ({ context }) => {
  await context.route('**/*', (route) =>
    ['127.0.0.1', 'localhost'].includes(new URL(route.request().url()).hostname)
      ? route.continue()
      : route.abort()
  );
  await context.addInitScript(
    ({ flag, alice }) => {
      sessionStorage.setItem(flag, '1');
      if (!localStorage.getItem('quiz-e2e-auth')) {
        localStorage.setItem('quiz-e2e-auth', JSON.stringify(alice));
      }
    },
    { flag, alice }
  );
});

const trigger = (page, t = (value) => value) =>
  page.getByRole('button', { name: t('Report a problem'), exact: true });

async function openReport(page, t = (value) => value) {
  await trigger(page, t).click();
  const dialog = page.getByRole('dialog', { name: t('Report a problem'), exact: true });
  await expect(dialog).toBeVisible();
  await waitForUiMotion(dialog);
  return dialog;
}

test('preview, retry, submitted status and exact update link fit supported views', async ({
  page,
}, info) => {
  test.setTimeout(120000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const { width, height, language, theme } of accountCases(info.project.name)) {
    const t = (text) => translate(language, text);
    await page.setViewportSize({ width, height });
    await page.goto(practice);
    await page.evaluate(
      ({ language, theme }) => {
        localStorage.setItem('quiz-app-language', language);
        localStorage.setItem('quiz-app-theme', theme);
      },
      { language, theme }
    );
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', language);
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    const dialog = await openReport(page, t);
    const input = dialog.getByRole('textbox', { name: t('Report reason') });
    await dialog.getByRole('button', { name: t('Preview report'), exact: true }).click();
    await expect(dialog.getByRole('alert')).toContainText(
      t('Enter a reason between 10 and 2,000 characters.')
    );
    await expect(input).toBeFocused();
    await input.fill(reason);
    await dialog.getByRole('combobox', { name: t('Problem type') }).selectOption('explanation');
    await dialog.getByRole('combobox', { name: t('Explanation source') }).selectOption('included');
    await dialog.getByRole('button', { name: t('Preview report'), exact: true }).click();
    await expect(dialog).toContainText(t('Review what will be sent'));
    await expect(dialog).toContainText(t('Included explanation'));
    await expect(dialog).toContainText(reason);
    await expect(dialog).not.toContainText(await page.locator('.question-title').textContent());
    expect(
      await dialog.evaluate((element) => {
        const bounds = element.getBoundingClientRect();
        return bounds.left >= 0 && bounds.right <= innerWidth;
      })
    ).toBe(true);
    const send = dialog.getByRole('button', { name: t('Send report'), exact: true });
    await expect(send).toBeInViewport();
    await page.screenshot({
      path: info.outputPath(`report-${width}x${height}-${language}-${theme}.png`),
    });
    await setItem(page, flag + '-fail', '1');
    await send.click();
    await expect(dialog.getByRole('alert')).toContainText(
      t('Could not load or send the report. Try again.')
    );
    await expect(dialog).toContainText(reason);
    await page.evaluate((key) => sessionStorage.removeItem(key), flag + '-fail');
    await send.click();
    await expect(dialog.getByRole('status')).toContainText(
      /Report submitted|Đã gửi báo cáo|already submitted|đã được gửi/
    );
    await page.evaluate(
      ({ key, id }) => {
        const data = JSON.parse(sessionStorage.getItem(key));
        data[0].review = {
          status: 'resolved',
          note: 'Checked with the source.',
          reviewer: 'reviewer-01',
          updateId: id,
        };
        sessionStorage.setItem(key, JSON.stringify(data));
      },
      { key: flag + ':' + alice.uid, id: quizUpdates[0].id }
    );
    await dialog.getByRole('button', { name: t('My reports'), exact: true }).click();
    await expect(dialog).toContainText(t('Resolved'));
    await expect(dialog).toContainText('Checked with the source.');
    await expect(
      dialog.getByRole('link', { name: t('View reviewed quiz update') })
    ).toHaveAttribute('href', '#/updates?entry=' + encodeURIComponent(quizUpdates[0].id));
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(trigger(page, t)).toBeFocused();
  }
  await page.goto('./#/updates?entry=' + encodeURIComponent(quizUpdates[0].id));
  await expect(page.locator('.quiz-updates-list li[tabindex="-1"]')).toBeFocused();
});

test('running exams keep the deadline, answers and flags while reporting', async ({ page }) => {
  await page.goto('./#/quiz/gcp-gal?mode=exam');
  await page.getByRole('button', { name: 'Start mock exam', exact: true }).click();
  await expect(page.getByRole('timer')).toBeVisible();
  await page.locator('.question-option input').first().check();
  await page.getByRole('button', { name: 'Flag', exact: true }).click();
  const session = () =>
    page.evaluate(() => {
      const { deadline, answers, flags } = JSON.parse(
        sessionStorage.getItem('quiz-study-v1:test-alice:gcp-gal:exam')
      );
      return { deadline, answers, flags };
    });
  const initial = await session();
  const dialog = await openReport(page);
  await expect(dialog.getByRole('option', { name: 'Explanation', exact: true })).toHaveCount(0);
  await dialog.getByRole('textbox', { name: 'Report reason' }).fill(reason);
  await dialog.getByRole('button', { name: 'Preview report' }).click();
  await dialog.getByRole('button', { name: 'Send report' }).click();
  await expect(dialog.getByRole('status')).toHaveText('Report submitted');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  expect(await session()).toEqual(initial);
  await expect(page.getByRole('timer')).toBeVisible();
});

test('changing the active question or account drops stale report UI', async ({ page }) => {
  await page.goto(practice);
  const dialog = await openReport(page);
  await dialog.getByRole('textbox', { name: 'Report reason' }).fill(reason);
  await dialog.getByRole('button', { name: 'Preview report' }).click();
  await dialog.getByRole('button', { name: 'Send report' }).click();
  await expect(dialog.getByRole('status')).toHaveText('Report submitted');
  await setItem(page, flag + '-defer', '1');
  await dialog.getByRole('button', { name: 'My reports' }).click();
  await expect
    .poll(() => page.evaluate((key) => sessionStorage.getItem(key), flag + '-list-started'))
    .toBe(alice.uid);
  await page.evaluate(() =>
    window.dispatchEvent(
      new CustomEvent('quiz-e2e-auth-change', {
        detail: { uid: 'test-bob', displayName: 'Other learner', emailVerified: true },
      })
    )
  );
  await expect(dialog).toBeHidden();
  await page.evaluate((key) => {
    sessionStorage.removeItem(key);
    window.dispatchEvent(new Event('quiz-e2e-question-reports-list-complete'));
  }, flag + '-defer');
  await openReport(page);
  await dialog.getByRole('button', { name: 'My reports' }).click();
  await expect(dialog).toContainText('You have no reports yet.');
  await expect(dialog).not.toContainText(reason);
  await dialog.getByRole('button', { name: 'New report' }).click();
  await dialog.getByRole('textbox', { name: 'Report reason' }).fill(reason);
  await page.goto(practice + '?question=2');
  await expect(dialog).toBeHidden();
  await openReport(page);
  await expect(dialog.getByRole('textbox', { name: 'Report reason' })).toHaveValue('');
});

test('guest and unverified accounts can inspect reporting before authentication', async ({
  page,
}) => {
  await page.goto(practice);
  for (const user of [{ uid: 'unverified', emailVerified: false }, null]) {
    await page.evaluate(
      (detail) => window.dispatchEvent(new CustomEvent('quiz-e2e-auth-change', { detail })),
      user
    );
    const dialog = await openReport(page);
    await expect(dialog).toContainText('Sign in with a verified account');
    await expect(dialog.getByRole('button', { name: 'Preview report' })).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  }
});
