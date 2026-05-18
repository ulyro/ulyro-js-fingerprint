import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  detectLanguage,
  detectPlatform,
  detectScreenClass,
  detectTimezone,
  platformFromUserAgent,
} from '../src/signals.js';

describe('detectTimezone', () => {
  it('returns the IANA timezone reported by Intl', () => {
    const tz = detectTimezone();
    expect(typeof tz).toBe('string');
    expect(tz.length).toBeGreaterThan(0);
  });
});

describe('detectLanguage', () => {
  it('returns a BCP 47 string from navigator.language', () => {
    const lang = detectLanguage();
    expect(typeof lang).toBe('string');
    expect(lang.length).toBeGreaterThan(0);
  });
});

describe('platformFromUserAgent', () => {
  it('maps iPhone UA to "ios"', () => {
    expect(
      platformFromUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15')
    ).toBe('ios');
  });

  it('maps iPad UA to "ios"', () => {
    expect(
      platformFromUserAgent('Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15')
    ).toBe('ios');
  });

  it('maps Android UA to "android"', () => {
    expect(
      platformFromUserAgent('Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36')
    ).toBe('android');
  });

  it('maps Windows UA to "windows"', () => {
    expect(
      platformFromUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36')
    ).toBe('windows');
  });

  it('maps Mac UA to "mac"', () => {
    expect(
      platformFromUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15')
    ).toBe('mac');
  });

  it('maps Linux UA to "linux"', () => {
    expect(
      platformFromUserAgent('Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36')
    ).toBe('linux');
  });

  it('falls back to "other" on unrecognized UA', () => {
    expect(platformFromUserAgent('curl/8.4.0')).toBe('other');
    expect(platformFromUserAgent('')).toBe('other');
  });
});

describe('detectPlatform', () => {
  it('returns a Platform enum value', () => {
    const p = detectPlatform();
    expect(['ios', 'android', 'windows', 'mac', 'linux', 'other']).toContain(p);
  });
});

describe('detectScreenClass', () => {
  const originalInnerWidth = window.innerWidth;

  afterEach(() => {
    Object.defineProperty(window, 'innerWidth', {
      value: originalInnerWidth,
      writable: true,
      configurable: true,
    });
    vi.restoreAllMocks();
  });

  it('returns "mobile" when width < 768', () => {
    Object.defineProperty(window, 'innerWidth', { value: 500, configurable: true });
    expect(detectScreenClass()).toBe('mobile');
  });

  it('returns "tablet" when 768 <= width < 1024', () => {
    Object.defineProperty(window, 'innerWidth', { value: 800, configurable: true });
    expect(detectScreenClass()).toBe('tablet');
  });

  it('returns "desktop" when width >= 1024', () => {
    Object.defineProperty(window, 'innerWidth', { value: 1440, configurable: true });
    expect(detectScreenClass()).toBe('desktop');
  });

  it('returns "desktop" at exactly 1024', () => {
    Object.defineProperty(window, 'innerWidth', { value: 1024, configurable: true });
    expect(detectScreenClass()).toBe('desktop');
  });

  it('returns "tablet" at exactly 768', () => {
    Object.defineProperty(window, 'innerWidth', { value: 768, configurable: true });
    expect(detectScreenClass()).toBe('tablet');
  });
});
