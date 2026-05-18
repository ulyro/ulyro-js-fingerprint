export type Platform = 'ios' | 'android' | 'windows' | 'mac' | 'linux' | 'other';

export type ScreenClass = 'mobile' | 'tablet' | 'desktop';

export interface ComputeFingerprintInput {
  tenantSalt?: string;
  localDeviceId: string;
  timezone: string;
  language: string;
  platform: Platform;
  screenClass: ScreenClass;
}

export interface FingerprintResult {
  fingerprint: string;
  fingerprintVersion: string;
}

export const FINGERPRINT_VERSION = 'ulyro-sdk-v1';
