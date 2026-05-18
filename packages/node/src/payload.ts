import type { Platform, ScreenClass } from './types.js';

export interface PayloadParts {
  tenantSalt: string;
  localDeviceId: string;
  timezone: string;
  language: string;
  platform: Platform;
  screenClass: ScreenClass;
}

export function buildPayload(parts: PayloadParts): string {
  return [
    parts.tenantSalt,
    parts.localDeviceId,
    parts.timezone,
    parts.language,
    parts.platform,
    parts.screenClass,
  ].join('|');
}
