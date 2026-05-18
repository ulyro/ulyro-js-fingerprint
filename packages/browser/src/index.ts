import { getOrCreateDeviceId, resetDeviceId } from './deviceId.js';
import { sha256Hex } from './hash.js';
import { buildPayload } from './payload.js';
import {
  detectLanguage,
  detectPlatform,
  detectScreenClass,
  detectTimezone,
} from './signals.js';
import {
  FINGERPRINT_VERSION,
  type FingerprintResult,
  type GenerateOptions,
} from './types.js';

export const UlyroFingerprint = {
  async generate(options: GenerateOptions = {}): Promise<FingerprintResult> {
    const tenantSalt = options.tenantSalt ?? '';
    const mode = options.mode ?? 'privacy_preserving';
    if (mode !== 'privacy_preserving') {
      throw new Error(
        `UlyroFingerprint: unsupported mode "${String(mode)}". V1 supports "privacy_preserving" only.`
      );
    }
    const { id: localDeviceId, createdAt } = getOrCreateDeviceId();
    const timezone = detectTimezone();
    const language = detectLanguage();
    const platform = detectPlatform();
    const screenClass = detectScreenClass();
    const payload = buildPayload({
      tenantSalt,
      localDeviceId,
      timezone,
      language,
      platform,
      screenClass,
    });
    const hash = await sha256Hex(payload);
    return {
      fingerprint: `sha256:${hash}`,
      fingerprintVersion: FINGERPRINT_VERSION,
      signals: {
        timezone,
        language,
        platform,
        screenClass,
        deviceIdGeneratedAt: createdAt,
      },
    };
  },
  reset(): void {
    resetDeviceId();
  },
};

export { FINGERPRINT_VERSION };
export type {
  FingerprintMode,
  FingerprintResult,
  GenerateOptions,
  Platform,
  ScreenClass,
  Signals,
} from './types.js';
