import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  generateUuidV4,
  getOrCreateDeviceId,
  isValidUuidV4,
  resetDeviceId,
} from '../src/deviceId.js';

function clearCookiesAndStorage(): void {
  window.localStorage.clear();
  const cookies = document.cookie.split(';');
  for (const cookie of cookies) {
    const eq = cookie.indexOf('=');
    const name = (eq > -1 ? cookie.slice(0, eq) : cookie).trim();
    if (name) {
      document.cookie = `${name}=; Path=/; Max-Age=0`;
    }
  }
}

describe('deviceId', () => {
  beforeEach(() => clearCookiesAndStorage());
  afterEach(() => clearCookiesAndStorage());

  describe('generateUuidV4', () => {
    it('produces a valid RFC 4122 UUID v4 string', () => {
      const id = generateUuidV4();
      expect(isValidUuidV4(id)).toBe(true);
    });

    it('produces a different UUID on each call', () => {
      const a = generateUuidV4();
      const b = generateUuidV4();
      expect(a).not.toBe(b);
    });
  });

  describe('getOrCreateDeviceId', () => {
    it('generates and persists a new id when localStorage and cookie are empty', () => {
      const { id, createdAt } = getOrCreateDeviceId();
      expect(isValidUuidV4(id)).toBe(true);
      expect(createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
      expect(window.localStorage.getItem('__ulyro_device_id')).toBe(id);
      expect(window.localStorage.getItem('__ulyro_device_id_at')).toBe(createdAt);
      expect(document.cookie).toContain('__ulyro_device_id=');
    });

    it('returns the existing id from localStorage on subsequent calls', () => {
      const first = getOrCreateDeviceId();
      const second = getOrCreateDeviceId();
      expect(second.id).toBe(first.id);
      expect(second.createdAt).toBe(first.createdAt);
    });

    it('falls back to cookie when localStorage was cleared', () => {
      const original = getOrCreateDeviceId();
      window.localStorage.clear();
      const recovered = getOrCreateDeviceId();
      expect(recovered.id).toBe(original.id);
      expect(window.localStorage.getItem('__ulyro_device_id')).toBe(original.id);
    });

    it('ignores an invalid stored value and regenerates', () => {
      window.localStorage.setItem('__ulyro_device_id', 'not-a-uuid');
      const result = getOrCreateDeviceId();
      expect(result.id).not.toBe('not-a-uuid');
      expect(isValidUuidV4(result.id)).toBe(true);
    });
  });

  describe('resetDeviceId', () => {
    it('clears localStorage and cookie, causing a new id on next call', () => {
      const before = getOrCreateDeviceId();
      resetDeviceId();
      expect(window.localStorage.getItem('__ulyro_device_id')).toBeNull();
      expect(document.cookie).not.toContain(`__ulyro_device_id=${before.id}`);
      const after = getOrCreateDeviceId();
      expect(after.id).not.toBe(before.id);
      expect(isValidUuidV4(after.id)).toBe(true);
    });
  });
});
