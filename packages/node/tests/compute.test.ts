import { describe, expect, it } from 'vitest';
import { computeFingerprint, FINGERPRINT_VERSION } from '../src/index.js';

describe('computeFingerprint', () => {
  const baseInput = {
    tenantSalt: 'salt',
    localDeviceId: '550e8400-e29b-41d4-a716-446655440000',
    timezone: 'Africa/Abidjan',
    language: 'fr-FR',
    platform: 'ios' as const,
    screenClass: 'mobile' as const,
  };

  it('returns the canonical fingerprint for the reference test vector', () => {
    const result = computeFingerprint(baseInput);
    expect(result.fingerprint).toBe(
      'sha256:a42edc541e7701ffc6d9a66707501e2beaf636dcdd03e5e03b4140a2c4606634'
    );
    expect(result.fingerprintVersion).toBe('ulyro-sdk-v1');
  });

  it('exposes FINGERPRINT_VERSION constant as "ulyro-sdk-v1"', () => {
    expect(FINGERPRINT_VERSION).toBe('ulyro-sdk-v1');
  });

  it('treats missing tenantSalt as empty string', () => {
    const { tenantSalt: _ignored, ...withoutSalt } = baseInput;
    const result = computeFingerprint(withoutSalt);
    expect(result.fingerprint).toBe(
      'sha256:ceb894f3d2bd46d2c825b59654cf8e0d62590076b2fd68d2c1bcc9d3c05846a0'
    );
  });

  it('produces the same fingerprint for identical inputs (deterministic)', () => {
    expect(computeFingerprint(baseInput).fingerprint).toBe(
      computeFingerprint(baseInput).fingerprint
    );
  });

  it('produces different fingerprints when any field changes', () => {
    const reference = computeFingerprint(baseInput).fingerprint;
    expect(computeFingerprint({ ...baseInput, tenantSalt: 'other' }).fingerprint).not.toBe(reference);
    expect(computeFingerprint({ ...baseInput, localDeviceId: 'x' }).fingerprint).not.toBe(reference);
    expect(computeFingerprint({ ...baseInput, timezone: 'Europe/Paris' }).fingerprint).not.toBe(reference);
    expect(computeFingerprint({ ...baseInput, language: 'en-US' }).fingerprint).not.toBe(reference);
    expect(computeFingerprint({ ...baseInput, platform: 'android' }).fingerprint).not.toBe(reference);
    expect(computeFingerprint({ ...baseInput, screenClass: 'desktop' }).fingerprint).not.toBe(reference);
  });

  it('formats fingerprint as "sha256:" prefix + 64 hex chars', () => {
    const result = computeFingerprint(baseInput);
    expect(result.fingerprint).toMatch(/^sha256:[0-9a-f]{64}$/);
  });
});
