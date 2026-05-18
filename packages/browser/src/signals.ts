import type { Platform, ScreenClass } from './types.js';

interface UserAgentData {
  platform?: string;
}

export function detectTimezone(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return tz || 'UTC';
  } catch {
    return 'UTC';
  }
}

export function detectLanguage(): string {
  try {
    if (typeof navigator !== 'undefined' && navigator.language) {
      return navigator.language;
    }
  } catch {
    // ignore
  }
  return 'unknown';
}

export function detectPlatform(): Platform {
  try {
    const uaData = (navigator as Navigator & { userAgentData?: UserAgentData }).userAgentData;
    if (uaData && typeof uaData.platform === 'string' && uaData.platform.length > 0) {
      return normalizePlatform(uaData.platform);
    }
  } catch {
    // ignore
  }
  try {
    const ua = navigator.userAgent ?? '';
    return platformFromUserAgent(ua);
  } catch {
    return 'other';
  }
}

export function detectScreenClass(): ScreenClass {
  try {
    if (typeof window === 'undefined' || typeof window.innerWidth !== 'number') {
      return 'desktop';
    }
    const w = window.innerWidth;
    if (w < 768) return 'mobile';
    if (w < 1024) return 'tablet';
    return 'desktop';
  } catch {
    return 'desktop';
  }
}

function normalizePlatform(raw: string): Platform {
  const value = raw.toLowerCase();
  if (value.includes('ios') || value.includes('iphone') || value.includes('ipad')) return 'ios';
  if (value.includes('android')) return 'android';
  if (value.includes('mac')) return 'mac';
  if (value.includes('win')) return 'windows';
  if (value.includes('linux')) return 'linux';
  return 'other';
}

export function platformFromUserAgent(ua: string): Platform {
  if (!ua) return 'other';
  const lower = ua.toLowerCase();
  if (/iphone|ipad|ipod/.test(lower)) return 'ios';
  if (lower.includes('android')) return 'android';
  if (lower.includes('windows')) return 'windows';
  if (lower.includes('mac os') || lower.includes('macintosh')) return 'mac';
  if (lower.includes('linux')) return 'linux';
  return 'other';
}
