import { sha256Hex } from './hash.js';
import { buildPayload } from './payload.js';
import {
  FINGERPRINT_VERSION,
  type ComputeFingerprintInput,
  type FingerprintResult,
} from './types.js';

export function computeFingerprint(input: ComputeFingerprintInput): FingerprintResult {
  const payload = buildPayload({
    tenantSalt: input.tenantSalt ?? '',
    localDeviceId: input.localDeviceId,
    timezone: input.timezone,
    language: input.language,
    platform: input.platform,
    screenClass: input.screenClass,
  });
  return {
    fingerprint: `sha256:${sha256Hex(payload)}`,
    fingerprintVersion: FINGERPRINT_VERSION,
  };
}

export { FINGERPRINT_VERSION };
export type {
  Platform,
  ScreenClass,
  ComputeFingerprintInput,
  FingerprintResult,
} from './types.js';
