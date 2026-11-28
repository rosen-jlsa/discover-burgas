import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
const base = process.env.AUDIT_BASE_URL || 'http://localhost:3001';
await mkdir('screenshots/release', { recursive: true });
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } }); page.setDefaultTimeout(30000);
  await page.goto(`${base}/bg`);
  await page.locator('#ds-library').scrollIntoViewIfNeeded();
  await page.locator('.card-reveal').first().click();
  await page.getByRole('button', { name: 'Виж мястото', exact: true }).first().click();
  await page.getByRole('dialog').waitFor(); console.log('Dialog opened');
  const photo = page.getByRole('dialog').locator('img').first();
  await photo.waitFor(); console.log('Dialog photo visible');
  await page.waitForFunction(() => { const img = document.querySelector('dialog img, [role="dialog"] img'); return img?.complete && img.naturalWidth > 0; });
  await page.screenshot({ path: 'screenshots/release/mobile-book.png' });
  await page.keyboard.press('Escape');
  await page.goto(`${base}/bg/demo/sign/archaeological-museum`);
  await page.evaluate(() => { window.print = () => { window.__printRequested = true; }; });
  await page.getByRole('button', { name: 'Отпечатай знака' }).click();
  assert.ok(await page.evaluate(() => window.__printRequested));
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Изтегли QR (SVG)' }).click();
  assert.match((await downloadPromise).suggestedFilename(), /\.svg$/);
  await page.screenshot({ path: 'screenshots/release/mobile-sign.png', fullPage: true });
  await page.route('**/_next/image?*', route => route.abort());
  await page.goto(`${base}/bg/places/archaeological-museum`);
  await page.waitForFunction(() => [...document.images].some(img => img.src.includes('archaeological') && !img.src.includes('/_next/image') && img.complete && img.naturalWidth > 0));
  await page.screenshot({ path: 'screenshots/release/mobile-photo-fallback.png' });
  await page.unroute('**/_next/image?*');
  await page.goto(`${base}/bg/map`);
  await page.screenshot({ path: 'screenshots/release/mobile-map.png', fullPage: true });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(`${base}/bg`);
  await page.screenshot({ path: 'screenshots/release/desktop-home.png' });
  console.log('PASS: mobile book photo, Escape, print action, SVG download, original-photo fallback and rendered screenshots.');
} finally { await browser.close(); }

