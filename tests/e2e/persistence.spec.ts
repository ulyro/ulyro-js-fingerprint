import { expect, test } from '@playwright/test';

test('localDeviceId persists across page reloads, producing identical fingerprint', async ({ page }) => {
  await page.goto('/tests/e2e/fixtures/test-page.html');
  await expect.poll(() => page.evaluate(() => window.__hasApi?.())).toBe(true);

  const first = await page.evaluate(() => window.__generate({ tenantSalt: 'persistence-salt' }));
  expect(first.fingerprint).toMatch(/^sha256:[0-9a-f]{64}$/);

  await page.reload();
  await expect.poll(() => page.evaluate(() => window.__hasApi?.())).toBe(true);

  const second = await page.evaluate(() => window.__generate({ tenantSalt: 'persistence-salt' }));
  expect(second.fingerprint).toBe(first.fingerprint);
  expect(second.signals.deviceIdGeneratedAt).toBe(first.signals.deviceIdGeneratedAt);
});

test('falls back to cookie when localStorage is cleared', async ({ page }) => {
  await page.goto('/tests/e2e/fixtures/test-page.html');
  await expect.poll(() => page.evaluate(() => window.__hasApi?.())).toBe(true);

  const first = await page.evaluate(() => window.__generate({ tenantSalt: 'fallback-salt' }));

  await page.evaluate(() => window.localStorage.clear());
  const restored = await page.evaluate(() => window.__generate({ tenantSalt: 'fallback-salt' }));
  expect(restored.fingerprint).toBe(first.fingerprint);
});
