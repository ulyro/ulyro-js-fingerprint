# @ulyro/fingerprint

Privacy-preserving JavaScript fingerprint SDK for [Ulyro](https://ulyro.com).

Produces a stable, opaque, pseudonymous identifier for the end-user / device that integrates Ulyro file-scan APIs. **No canvas, no WebGL, no audio, no fonts, no battery, no network info, no cross-site tracking.** Just 5 benign signals plus a locally-stored UUID v4.

## Install

```bash
npm install @ulyro/fingerprint
```

Or via CDN (no build step) :

```html
<script src="https://cdn.ulyro.com/fingerprint/v1.js"
        integrity="sha384-..."
        crossorigin="anonymous"
        async></script>
```

The current SRI integrity hash is published at `https://cdn.ulyro.com/fingerprint/v1.integrity.json`.

## Usage

```ts
import { UlyroFingerprint } from '@ulyro/fingerprint';

const fp = await UlyroFingerprint.generate({
  tenantSalt: 'bank_acme_salt_xxx',     // optional, recommended for cross-customer isolation
  mode: 'privacy_preserving',           // only mode supported in v1, default
});

console.log(fp.fingerprint);            // "sha256:9c0b7f4d..."
console.log(fp.fingerprintVersion);     // "ulyro-sdk-v1"
console.log(fp.signals);                // { timezone, language, platform, screenClass, deviceIdGeneratedAt }
```

Send to Ulyro :

```ts
await fetch('https://api.ulyro.com/v1/scans', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer ulyro_live_...',
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    fileUrl: '...',
    actor: {
      fingerprint: fp.fingerprint,
      fingerprintVersion: fp.fingerprintVersion,
      // ...your own externalUserId / sessionId / etc.
    },
  }),
});
```

## API

### `UlyroFingerprint.generate(options?)`

Returns a `Promise<FingerprintResult>`.

| Option | Type | Default | Description |
|---|---|---|---|
| `tenantSalt` | `string` | `''` | Per-tenant salt mixed into the hash. Use a unique value per customer to avoid cross-tenant fingerprint collisions. |
| `mode` | `'privacy_preserving'` | `'privacy_preserving'` | Only mode supported in v1. Future modes will go through a versioned API. |

Result shape :

```ts
interface FingerprintResult {
  fingerprint: string;          // "sha256:<64 hex chars>"
  fingerprintVersion: string;   // "ulyro-sdk-v1"
  signals: {
    timezone: string;           // IANA, e.g. "Africa/Abidjan"
    language: string;           // BCP 47, e.g. "fr-FR"
    platform: 'ios' | 'android' | 'windows' | 'mac' | 'linux' | 'other';
    screenClass: 'mobile' | 'tablet' | 'desktop';
    deviceIdGeneratedAt: string; // ISO 8601 timestamp
  };
}
```

### `UlyroFingerprint.reset()`

Clears the persisted `localDeviceId` from `localStorage` and the cookie. The next call to `generate()` produces a brand new identifier.

Use this when the end-user logs out and you do not want the next user on the same device to inherit the previous fingerprint.

## Algorithm

```
payload = tenantSalt + "|" + localDeviceId + "|" + timezone + "|" + language + "|" + platform + "|" + screenClass
fingerprint = "sha256:" + sha256_hex(payload)
```

Hashing uses `crypto.subtle.digest('SHA-256', ...)`. This requires a **secure context** (HTTPS or `localhost`). On insecure contexts the SDK throws.

## Persistence

`localDeviceId` is a UUID v4 stored in :

1. `localStorage` (key `__ulyro_device_id`) - primary.
2. Cookie `__ulyro_device_id` (`Path=/; Max-Age=31536000; SameSite=Strict; Secure`) - fallback.

If both are missing, a new UUID v4 is generated via `crypto.randomUUID()` (or `crypto.getRandomValues` fallback on older Safari) and persisted to both stores.

## Bundle formats

This package ships :

| Format | File | Use case |
|---|---|---|
| ESM | `dist/index.js` | Modern bundlers (Vite, Rollup, esbuild, Webpack 5) |
| CJS | `dist/index.cjs` | Older Node consumers, legacy Webpack |
| UMD | `dist/index.umd.js` | CDN `<script>` tag, exposes `window.UlyroFingerprint` |

Bundle size (gzipped) : ~5 KB.

## Browser support

Requires :

- Web Crypto API (`crypto.subtle`) - all modern browsers from 2017+ on HTTPS or localhost.
- `Intl.DateTimeFormat` - universal.
- `localStorage` or cookies - graceful degradation between the two.

Tested on (via Playwright in CI) :

- Chrome / Chromium
- Firefox
- Safari / WebKit
- Mobile Chrome (Android, Pixel 5 viewport)
- Mobile Safari (iOS, iPhone 13 viewport)

## Privacy stance

This SDK is **deliberately** not a tracker.

| Banned technique | Why |
|---|---|
| Canvas fingerprinting | Highly identifying, privacy-hostile |
| WebGL fingerprinting | Same |
| Audio context fingerprinting | Same |
| Font enumeration | High entropy, not needed |
| Plugin / extension enumeration | Cross-site vector |
| Battery API | Deprecated for privacy reasons |
| Network info API | Same |
| Cross-site tracking | Out of scope, ever |

Locked by [ADR-063](https://github.com/ulyro/ulyro/blob/main/specs/decisions/ADR-063-actor-fingerprint-sdk-js-v1.md).

## License

MIT. See the [main repo](https://github.com/ulyro/ulyro-js-fingerprint).
