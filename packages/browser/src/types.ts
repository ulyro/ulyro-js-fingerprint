export type Platform = 'ios' | 'android' | 'windows' | 'mac' | 'linux' | 'other';

export type ScreenClass = 'mobile' | 'tablet' | 'desktop';

export type FingerprintMode = 'privacy_preserving';

export interface GenerateOptions {
  tenantSalt?: string;
  mode?: FingerprintMode;
}

export interface Signals {
  timezone: string;
  language: string;
  platform: Platform;
  screenClass: ScreenClass;
  deviceIdGeneratedAt: string;
}

export interface FingerprintResult {
  fingerprint: string;
  fingerprintVersion: string;
  signals: Signals;
}

export const FINGERPRINT_VERSION = 'ulyro-sdk-v1';

export const DEVICE_ID_STORAGE_KEY = '__ulyro_device_id';
export const DEVICE_ID_TIMESTAMP_STORAGE_KEY = '__ulyro_device_id_at';
export const DEVICE_ID_COOKIE_KEY = '__ulyro_device_id';
export const DEVICE_ID_COOKIE_TIMESTAMP_KEY = '__ulyro_device_id_at';
export const ONE_YEAR_SECONDS = 31_536_000;
