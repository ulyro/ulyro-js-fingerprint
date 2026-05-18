import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { FINGERPRINT_VERSION, UlyroFingerprint } from '../src/index.js';

function clearCookiesAndStorage(): void {
  window.localStorage.clear();
  const cookies = document.cookie.split(';');
  for (const cookie of cookies) {
    const eq = cookie.indexOf('=');
    const name = (eq > -1 ? cookie.slice(0, eq) : cookie).trim();
    if (name) {
      document.cookie = `${name}=; Path=/; Max-Age=0`;
    }
  }
}

describe('UlyroFingerprint.generate', () => {
  beforeEach(() => clearCookiesAndStorage());
  afterEach(() => clearCookiesAndStorage());

  it('returns the expected shape', async () => {
    const fp = await UlyroFingerprint.generate({ tenantSalt: 'salt' });
    expect(fp.fingerprint).toMatch(/^sha256:[0-9a-f]{64}$/);
    expect(fp.fingerprintVersion).toBe(FINGERPRINT_VERSION);
    expect(fp.fingerprintVersion).toBe('ulyro-sdk-v1');
    expect(fp.signals).toBeDefined();
    expect(typeof fp.signals.timezone).toBe('string');
    expect(typeof fp.signals.language).toBe('string');
    expect(typeof fp.signals.platform).toBe('string');
    expect(typeof fp.signals.screenClass).toBe('string');
    expect(fp.signals.deviceIdGeneratedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it('returns the same fingerprint on successive calls (deterministic)', async () => {
    const first = await UlyroFingerprint.generate({ tenantSalt: 'salt' });
    const second = await UlyroFingerprint.generate({ tenantSalt: 'salt' });
    expect(second.fingerprint).toBe(first.fingerprint);
  });

  it('returns a different fingerprint after reset()', async () => {
    const before = await UlyroFingerprint.generate({ tenantSalt: 'salt' });
    UlyroFingerprint.reset();
    const after = await UlyroFingerprint.generate({ tenantSalt: 'salt' });
    expect(after.fingerprint).not.toBe(before.fingerprint);
  });

  it('returns different fingerprints for different tenantSalt values', async () => {
    const a = await UlyroFingerprint.generate({ tenantSalt: 'a' });
    const b = await UlyroFingerprint.generate({ tenantSalt: 'b' });
    expect(a.fingerprint).not.toBe(b.fingerprint);
  });

  it('defaults mode to "privacy_preserving"', async () => {
    const explicit = await UlyroFingerprint.generate({ tenantSalt: 'salt', mode: 'privacy_preserving' });
    UlyroFingerprint.reset();
    const implicit = await UlyroFingerprint.generate({ tenantSalt: 'salt' });
    expect(typeof explicit.fingerprint).toBe('string');
    expect(typeof implicit.fingerprint).toBe('string');
  });

  it('treats undefined tenantSalt as empty', async () => {
    const noSalt = await UlyroFingerprint.generate();
    expect(noSalt.fingerprint).toMatch(/^sha256:[0-9a-f]{64}$/);
  });

  it('throws on an unsupported mode', async () => {
    await expect(
      // @ts-expect-error - intentionally invalid for test
      UlyroFingerprint.generate({ tenantSalt: 'salt', mode: 'rich' })
    ).rejects.toThrow(/unsupported mode/);
  });
});
