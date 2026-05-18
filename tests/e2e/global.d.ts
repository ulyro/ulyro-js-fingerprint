import type { FingerprintResult, GenerateOptions } from '@ulyro/fingerprint-node';

declare global {
  interface Window {
    UlyroFingerprint: {
      generate(options?: GenerateOptions): Promise<BrowserFingerprintResult>;
      reset(): void;
    };
    __generate: (options?: GenerateOptions) => Promise<BrowserFingerprintResult>;
    __reset: () => void;
    __hasApi: () => boolean;
  }
}

export interface BrowserFingerprintResult extends FingerprintResult {
  signals: {
    timezone: string;
    language: string;
    platform: 'ios' | 'android' | 'windows' | 'mac' | 'linux' | 'other';
    screenClass: 'mobile' | 'tablet' | 'desktop';
    deviceIdGeneratedAt: string;
  };
}

export {};
