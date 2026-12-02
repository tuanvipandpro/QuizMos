import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import { chromium, expect } from '@playwright/test';

const base = process.env.VITE_BASE || '/quiz-app/';
const root = path.resolve('dist');
let refreshNavigations = 0;
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === base && url.searchParams.has('quizmos-refresh')) refreshNavigations++;
    if (!url.pathname.startsWith(base)) throw Error();
    const file = path.resolve(root, url.pathname.slice(base.length) || 'index.html');
    if (!file.startsWith(root + path.sep)) throw Error();
    const bytes = await fs.readFile(file);
    const type = {
      '.html': 'text/html',
      '.js': 'text/javascript',
      '.css': 'text/css',
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.svg': 'image/svg+xml',
      '.json': 'application/json',
      '.webmanifest': 'application/manifest+json',
    }[path.extname(file)];
    res.writeHead(200, { 'Content-Type': type || 'application/octet-stream' });
    res.end(bytes);
  } catch {
    res.writeHead(404);
    res.end();
  }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
let browser;
try {
  browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 320, height: 844 } });
  const origin = 'http://127.0.0.1:' + server.address().port;
  const url = origin + base;
  const page = await context.newPage();
  await page.goto(url + '#/library');
  await page.getByRole('textbox', { name: 'Find a certification' }).fill('DP-800');
  const row = page.locator('.library-quiz-row');
  await row.getByRole('button', { name: 'Download for offline practice' }).click();
  await expect(row).toContainText('Available offline', { timeout: 60000 });
  await page.goto(url + '?quizmos-refresh=smoke#/library');
  await page.getByRole('textbox', { name: 'Find a certification' }).fill('DP-800');
  assert.equal(refreshNavigations, 1);
  await row.getByRole('button', { name: 'Practice', exact: true }).click();
  await page.getByRole('radio', { name: /^D\./ }).check();
  await context.setOffline(true);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.getByText('Question 1 of 101', { exact: true })).toBeVisible();
  await expect(page.getByRole('radio', { name: /^D\./ })).toBeChecked();
  await page.goto(url + '#/library');
  await page.getByRole('textbox', { name: 'Find a certification' }).fill('DP-800');
  await row.getByRole('button', { name: 'Remove download' }).click();
  await expect(row.getByRole('button', { name: 'Download for offline practice' })).toBeVisible();
  await context.setOffline(false);
  await page.getByRole('textbox', { name: 'Find a certification' }).fill('AI-103');
  await row.getByRole('button', { name: 'Download for offline practice' }).click();
  await expect(row).toContainText('Available offline', { timeout: 60000 });
  await context.route('**/quiz/Azure/AI-103-assets/*', (route) => route.abort());
  await row.getByRole('button', { name: 'Update download' }).click();
  await expect(row.getByRole('status')).toContainText('Download failed');
  await expect(row).toContainText('Available offline');
  await context.setOffline(true);
  await page.goto(url + '#/quiz/ai-103/practice?question=ai-103-study-122');
  await expect(page.locator('.question-image-trigger img')).toBeVisible();
  await expect
    .poll(() => page.locator('.question-image-trigger img').evaluate((img) => img.naturalWidth))
    .toBeGreaterThan(0);
  assert.equal(
    await page.evaluate(
      () => globalThis.document.documentElement.scrollWidth <= globalThis.innerWidth
    ),
    true
  );
} finally {
  await browser?.close();
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
}
