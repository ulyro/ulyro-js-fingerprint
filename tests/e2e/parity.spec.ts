import { expect, test } from '@playwright/test';
import { computeFingerprint } from '@ulyro/fingerprint-node';

test('browser fingerprint output matches @ulyro/fingerprint-node for the same signals', async ({ page }) => {
  await page.goto('/tests/e2e/fixtures/test-page.html');
  await expect.poll(() => page.evaluate(() => window.__hasApi?.())).toBe(true);

  const fp = await page.evaluate(async () => {
    return await window.__generate({ tenantSalt: 'cross-platform-parity-salt' });
  });

  const localDeviceId = await page.evaluate(() => window.localStorage.getItem('__ulyro_device_id'));
  expect(localDeviceId).toBeTruthy();

  const recomputed = computeFingerprint({
    tenantSalt: 'cross-platform-parity-salt',
    localDeviceId: localDeviceId as string,
    timezone: fp.signals.timezone,
    language: fp.signals.language,
    platform: fp.signals.platform,
    screenClass: fp.signals.screenClass,
  });

  expect(fp.fingerprint).toBe(recomputed.fingerprint);
  expect(fp.fingerprintVersion).toBe(recomputed.fingerprintVersion);
  expect(fp.fingerprintVersion).toBe('ulyro-sdk-v1');
});
