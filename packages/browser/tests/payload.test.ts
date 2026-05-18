import { describe, expect, it } from 'vitest';
import { buildPayload } from '../src/payload.js';

describe('buildPayload (browser, must match @ulyro/fingerprint-node)', () => {
  const base = {
    tenantSalt: 'salt',
    localDeviceId: '550e8400-e29b-41d4-a716-446655440000',
    timezone: 'Africa/Abidjan',
    language: 'fr-FR',
    platform: 'ios' as const,
    screenClass: 'mobile' as const,
  };

  it('joins all 6 parts with pipe separator in the canonical order', () => {
    expect(buildPayload(base)).toBe(
      'salt|550e8400-e29b-41d4-a716-446655440000|Africa/Abidjan|fr-FR|ios|mobile'
    );
  });

  it('handles an empty tenantSalt by leaving a leading pipe', () => {
    expect(buildPayload({ ...base, tenantSalt: '' })).toBe(
      '|550e8400-e29b-41d4-a716-446655440000|Africa/Abidjan|fr-FR|ios|mobile'
    );
  });

  it('is deterministic across calls', () => {
    expect(buildPayload(base)).toBe(buildPayload(base));
  });
});
