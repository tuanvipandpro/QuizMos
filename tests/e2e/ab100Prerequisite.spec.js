import { test, expect } from '@playwright/test';
import { AB_100_ASSOCIATE_CERTIFICATIONS } from '../../src/data/certificationProfiles.js';
import { translate } from '../../src/i18n/messages.js';
import { accountCases } from './viewports.js';

test('AB-100 keeps the prerequisite visible and reveals the eligible list on demand', async ({
  page,
}, info) => {
  test.setTimeout(120000);
  await page.route('**/*', (route) =>
    new URL(route.request().url()).hostname === '127.0.0.1' ? route.continue() : route.abort()
  );
  await page.goto('./');
  let language;
  for (const view of accountCases(info.project.name)) {
    const { width, height, theme } = view;
    language = view.language;
    const t = (key) => translate(language, key);
    await page.setViewportSize({ width, height });
    await page.evaluate(
      ({ language, theme }) => {
        localStorage.setItem('quiz-app-language', language);
        localStorage.setItem('quiz-app-theme', theme);
      },
      { language, theme }
    );
    await page.goto('./#/quiz/ab-100');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', language);
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);

    const panel = page.getByRole('region', { name: t('AB-100 certification prerequisite') });
    const disclosure = panel.locator('details');
    const summary = disclosure.locator('summary');
    await expect(panel.locator('p')).toHaveText(
      t(
        'To earn the Expert certification, pass AB-100 and earn at least one of these Associate certifications.'
      )
    );
    await expect(summary).toContainText(t('Eligible Associate certifications'));
    await expect(summary).toContainText(String(AB_100_ASSOCIATE_CERTIFICATIONS.length));
    await expect(disclosure).toHaveJSProperty('open', false);
    await expect(panel.getByRole('list')).toBeHidden();
    expect((await summary.boundingBox()).height).toBeGreaterThanOrEqual(44);

    const shot = 'ab100-' + width + '-' + language + '-' + theme;
    await page.screenshot({ path: info.outputPath(shot + '-collapsed.png') });
    await summary.focus();
    await summary.press('Enter');
    await expect(disclosure).toHaveJSProperty('open', true);
    await expect(summary).toBeFocused();
    const entries = panel.getByRole('listitem');
    await expect(entries).toHaveCount(AB_100_ASSOCIATE_CERTIFICATIONS.length);
    expect(
      await entries.evaluateAll((items) =>
        items.map((item) =>
          Array.from(item.children, (part) => part.textContent.trim()).join(' — ')
        )
      )
    ).toEqual(AB_100_ASSOCIATE_CERTIFICATIONS);
    expect(
      await panel.evaluate((element) => {
        const bounds = element.getBoundingClientRect();
        return (
          bounds.left >= 0 &&
          bounds.right <= innerWidth &&
          element.scrollWidth <= element.clientWidth
        );
      })
    ).toBe(true);
    await panel.screenshot({ path: info.outputPath(shot + '-expanded.png') });
    await summary.press('Space');
    await expect(disclosure).toHaveJSProperty('open', false);
  }

  await page
    .getByRole('button', { name: translate(language, 'Start practice'), exact: true })
    .click();
  await expect(page.locator('.question-title')).toBeVisible();
  await page.goto('./#/quiz/ai-103');
  await expect(page.getByRole('heading', { level: 1, name: /AI-103/ })).toBeVisible();
  await expect(page.locator('.ab100-prerequisite')).toHaveCount(0);
});
