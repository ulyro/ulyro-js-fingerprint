import {
  DEVICE_ID_COOKIE_KEY,
  DEVICE_ID_COOKIE_TIMESTAMP_KEY,
  DEVICE_ID_STORAGE_KEY,
  DEVICE_ID_TIMESTAMP_STORAGE_KEY,
  ONE_YEAR_SECONDS,
} from './types.js';

const UUID_V4_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export interface PersistedDeviceId {
  id: string;
  createdAt: string;
}

export function getOrCreateDeviceId(): PersistedDeviceId {
  const fromLocal = readLocalStorage();
  if (fromLocal) {
    syncCookieIfMissing(fromLocal);
    return fromLocal;
  }
  const fromCookie = readCookie();
  if (fromCookie) {
    writeLocalStorage(fromCookie);
    return fromCookie;
  }
  const fresh: PersistedDeviceId = {
    id: generateUuidV4(),
    createdAt: new Date().toISOString(),
  };
  writeLocalStorage(fresh);
  writeCookie(fresh);
  return fresh;
}

export function resetDeviceId(): void {
  clearLocalStorage();
  clearCookie();
}

export function generateUuidV4(): string {
  const cryptoObj = globalThis.crypto;
  if (cryptoObj && typeof cryptoObj.randomUUID === 'function') {
    return cryptoObj.randomUUID();
  }
  if (cryptoObj && typeof cryptoObj.getRandomValues === 'function') {
    const bytes = new Uint8Array(16);
    cryptoObj.getRandomValues(bytes);
    bytes[6] = ((bytes[6] as number) & 0x0f) | 0x40;
    bytes[8] = ((bytes[8] as number) & 0x3f) | 0x80;
    const hex: string[] = [];
    for (let i = 0; i < 16; i++) {
      hex.push((bytes[i] as number).toString(16).padStart(2, '0'));
    }
    return `${hex.slice(0, 4).join('')}-${hex.slice(4, 6).join('')}-${hex.slice(6, 8).join('')}-${hex.slice(8, 10).join('')}-${hex.slice(10, 16).join('')}`;
  }
  throw new Error(
    'UlyroFingerprint: no cryptographic random source available. Requires a secure context.'
  );
}

export function isValidUuidV4(value: string): boolean {
  return UUID_V4_REGEX.test(value);
}

function readLocalStorage(): PersistedDeviceId | null {
  const storage = safeLocalStorage();
  if (!storage) return null;
  try {
    const id = storage.getItem(DEVICE_ID_STORAGE_KEY);
    if (!id || !isValidUuidV4(id)) return null;
    const createdAt = storage.getItem(DEVICE_ID_TIMESTAMP_STORAGE_KEY) ?? new Date().toISOString();
    return { id, createdAt };
  } catch {
    return null;
  }
}

function writeLocalStorage(value: PersistedDeviceId): void {
  const storage = safeLocalStorage();
  if (!storage) return;
  try {
    storage.setItem(DEVICE_ID_STORAGE_KEY, value.id);
    storage.setItem(DEVICE_ID_TIMESTAMP_STORAGE_KEY, value.createdAt);
  } catch {
    // localStorage may be full or disabled
  }
}

function clearLocalStorage(): void {
  const storage = safeLocalStorage();
  if (!storage) return;
  try {
    storage.removeItem(DEVICE_ID_STORAGE_KEY);
    storage.removeItem(DEVICE_ID_TIMESTAMP_STORAGE_KEY);
  } catch {
    // ignore
  }
}

function readCookie(): PersistedDeviceId | null {
  if (typeof document === 'undefined' || !document.cookie) return null;
  const cookies = parseCookies(document.cookie);
  const id = cookies[DEVICE_ID_COOKIE_KEY];
  if (!id || !isValidUuidV4(id)) return null;
  const createdAt = cookies[DEVICE_ID_COOKIE_TIMESTAMP_KEY] ?? new Date().toISOString();
  return { id, createdAt };
}

function writeCookie(value: PersistedDeviceId): void {
  if (typeof document === 'undefined') return;
  const isSecure = typeof location !== 'undefined' && location.protocol === 'https:';
  const flags = `Path=/; Max-Age=${ONE_YEAR_SECONDS}; SameSite=Strict${isSecure ? '; Secure' : ''}`;
  document.cookie = `${DEVICE_ID_COOKIE_KEY}=${encodeURIComponent(value.id)}; ${flags}`;
  document.cookie = `${DEVICE_ID_COOKIE_TIMESTAMP_KEY}=${encodeURIComponent(value.createdAt)}; ${flags}`;
}

function clearCookie(): void {
  if (typeof document === 'undefined') return;
  const isSecure = typeof location !== 'undefined' && location.protocol === 'https:';
  const flags = `Path=/; Max-Age=0; SameSite=Strict${isSecure ? '; Secure' : ''}`;
  document.cookie = `${DEVICE_ID_COOKIE_KEY}=; ${flags}`;
  document.cookie = `${DEVICE_ID_COOKIE_TIMESTAMP_KEY}=; ${flags}`;
}

function syncCookieIfMissing(value: PersistedDeviceId): void {
  if (typeof document === 'undefined') return;
  const cookies = parseCookies(document.cookie);
  if (cookies[DEVICE_ID_COOKIE_KEY] !== value.id) {
    writeCookie(value);
  }
}

function parseCookies(raw: string): Record<string, string> {
  const out: Record<string, string> = {};
  if (!raw) return out;
  const parts = raw.split(';');
  for (const part of parts) {
    const eq = part.indexOf('=');
    if (eq === -1) continue;
    const key = part.slice(0, eq).trim();
    const value = part.slice(eq + 1).trim();
    if (!key) continue;
    try {
      out[key] = decodeURIComponent(value);
    } catch {
      out[key] = value;
    }
  }
  return out;
}

function safeLocalStorage(): Storage | null {
  try {
    if (typeof window === 'undefined') return null;
    return window.localStorage;
  } catch {
    return null;
  }
}
