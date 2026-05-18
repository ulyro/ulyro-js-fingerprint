export async function sha256Hex(input: string): Promise<string> {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle || typeof subtle.digest !== 'function') {
    throw new Error(
      'UlyroFingerprint: Web Crypto API (crypto.subtle) is not available. ' +
        'This SDK requires a secure context (HTTPS or localhost).'
    );
  }
  const data = new TextEncoder().encode(input);
  const buffer = await subtle.digest('SHA-256', data);
  return bytesToHex(new Uint8Array(buffer));
}

function bytesToHex(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i++) {
    const byte = bytes[i] as number;
    out += byte.toString(16).padStart(2, '0');
  }
  return out;
}
