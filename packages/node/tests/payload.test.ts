import { describe, expect, it } from 'vitest';
import { buildPayload } from '../src/payload.js';

describe('buildPayload', () => {
  const base = {
    tenantSalt: 'salt',
    localDeviceId: '550e8400-e29b-41d4-a716-446655440000',
    timezone: 'Africa/Abidjan',
    language: 'fr-FR',
    platform: 'ios' as const,
    screenClass: 'mobile' as const,
  };

  it('joins all 6 parts with a pipe separator in the canonical order', () => {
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
    const a = buildPayload(base);
    const b = buildPayload(base);
    expect(a).toBe(b);
  });

  it('changes output when any single field changes', () => {
    const reference = buildPayload(base);
    expect(buildPayload({ ...base, tenantSalt: 'other' })).not.toBe(reference);
    expect(buildPayload({ ...base, localDeviceId: 'other-id' })).not.toBe(reference);
    expect(buildPayload({ ...base, timezone: 'Europe/Paris' })).not.toBe(reference);
    expect(buildPayload({ ...base, language: 'en-US' })).not.toBe(reference);
    expect(buildPayload({ ...base, platform: 'android' })).not.toBe(reference);
    expect(buildPayload({ ...base, screenClass: 'desktop' })).not.toBe(reference);
  });
});
