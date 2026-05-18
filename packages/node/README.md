# @ulyro/fingerprint-node

Server-side parity helper for the Ulyro privacy-preserving fingerprint.

This package implements the same hash algorithm as [`@ulyro/fingerprint`](https://www.npmjs.com/package/@ulyro/fingerprint) so a backend can produce the exact same `fingerprint` value as the browser SDK, given the same input signals.

Use it when :

- You already capture the signals server-side (for example via a backend session that already knows the user's timezone / language / platform).
- You want to verify a client-submitted fingerprint by recomputing it.
- You're running parity tests in CI.

For a typical end-user scenario, prefer the browser SDK : it handles `localDeviceId` persistence, signal collection, and hashing in one call.

## Install

```bash
npm install @ulyro/fingerprint-node
```

## Usage

```ts
import { computeFingerprint } from '@ulyro/fingerprint-node';

const result = computeFingerprint({
  tenantSalt: 'bank_acme_salt_xxx',
  localDeviceId: '550e8400-e29b-41d4-a716-446655440000',
  timezone: 'Africa/Abidjan',
  language: 'fr-FR',
  platform: 'ios',
  screenClass: 'mobile',
});

console.log(result.fingerprint);          // sha256:a42edc54...
console.log(result.fingerprintVersion);   // ulyro-sdk-v1
```

## Algorithm

```
payload = tenantSalt + "|" + localDeviceId + "|" + timezone + "|" + language + "|" + platform + "|" + screenClass
fingerprint = "sha256:" + sha256_hex(payload)
```

The output is byte-for-byte identical to what `@ulyro/fingerprint` produces in a browser for the same input. See the [parity test](https://github.com/ulyro/ulyro-js-fingerprint/blob/main/tests/e2e/parity.spec.ts).

## Types

```ts
type Platform = 'ios' | 'android' | 'windows' | 'mac' | 'linux' | 'other';
type ScreenClass = 'mobile' | 'tablet' | 'desktop';

interface ComputeFingerprintInput {
  tenantSalt?: string;
  localDeviceId: string;
  timezone: string;
  language: string;
  platform: Platform;
  screenClass: ScreenClass;
}

interface FingerprintResult {
  fingerprint: string;          // "sha256:<64 hex chars>"
  fingerprintVersion: string;   // "ulyro-sdk-v1"
}
```

## License

MIT. See the [main repo](https://github.com/ulyro/ulyro-js-fingerprint).
