import { describe, expect, it } from 'vitest';
import { sha256Hex } from '../src/hash.js';

describe('sha256Hex (browser, must match node output)', () => {
  it('matches the canonical hash of the reference payload', async () => {
    const payload = 'salt|550e8400-e29b-41d4-a716-446655440000|Africa/Abidjan|fr-FR|ios|mobile';
    await expect(sha256Hex(payload)).resolves.toBe(
      'a42edc541e7701ffc6d9a66707501e2beaf636dcdd03e5e03b4140a2c4606634'
    );
  });

  it('matches the known SHA-256 of an empty string', async () => {
    await expect(sha256Hex('')).resolves.toBe(
      'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'
    );
  });

  it('matches the known SHA-256 of "abc"', async () => {
    await expect(sha256Hex('abc')).resolves.toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'
    );
  });

  it('produces lowercase hex output of length 64', async () => {
    const out = await sha256Hex('ulyro');
    expect(out).toMatch(/^[0-9a-f]{64}$/);
  });

  it('handles unicode payloads via UTF-8 encoding', async () => {
    await expect(sha256Hex('é')).resolves.toBe(
      '4a99557e4033c3539de2eb65472017cad5f9557f7a0625a09f1c3f6e2ba69c4c'
    );
  });
});
