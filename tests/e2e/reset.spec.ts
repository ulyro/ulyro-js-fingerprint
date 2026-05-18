import { expect, test } from '@playwright/test';

test('reset() invalidates the persisted device id and regenerates a new fingerprint', async ({ page }) => {
  await page.goto('/tests/e2e/fixtures/test-page.html');
  await expect.poll(() => page.evaluate(() => window.__hasApi?.())).toBe(true);

  const before = await page.evaluate(() => window.__generate({ tenantSalt: 'reset-salt' }));

  await page.evaluate(() => window.__reset());

  const after = await page.evaluate(() => window.__generate({ tenantSalt: 'reset-salt' }));
  expect(after.fingerprint).not.toBe(before.fingerprint);
  expect(after.signals.deviceIdGeneratedAt).not.toBe(before.signals.deviceIdGeneratedAt);
});
