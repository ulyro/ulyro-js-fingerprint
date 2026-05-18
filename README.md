# @ulyro/fingerprint

> Privacy-preserving JavaScript fingerprint SDK for [Ulyro](https://ulyro.com).
> MIT licensed, open source, audit-ready.

`@ulyro/fingerprint` produces a stable opaque identifier for the end-user / device that integrates Ulyro file-scan APIs. It is **deliberately privacy-preserving** : it never reads canvas, WebGL, audio, font lists, battery, or network info. It uses 5 benign signals plus a locally-stored UUID v4.

## Packages

| Package | Description | Install |
|---|---|---|
| [`@ulyro/fingerprint`](./packages/browser) | Browser SDK (ESM + CJS + UMD) | `npm install @ulyro/fingerprint` |
| [`@ulyro/fingerprint-node`](./packages/node) | Server-side parity helper | `npm install @ulyro/fingerprint-node` |

## Quick start

### Browser (npm)

```js
import { UlyroFingerprint } from '@ulyro/fingerprint';

const fp = await UlyroFingerprint.generate({
  tenantSalt: 'bank_acme_salt_xxx',
  mode: 'privacy_preserving',
});

await fetch('https://api.ulyro.com/v1/scans', {
  method: 'POST',
  headers: { 'Authorization': 'Bearer ulyro_live_...' },
  body: JSON.stringify({
    fileUrl: '...',
    actor: {
      fingerprint: fp.fingerprint,
      fingerprintVersion: fp.fingerprintVersion,
    },
  }),
});
```

### Browser (CDN, no build step)

```html
<script src="https://cdn.ulyro.com/fingerprint/v1.js"
        integrity="sha384-..."
        crossorigin="anonymous"
        async></script>
<script>
  window.addEventListener('load', async () => {
    const fp = await UlyroFingerprint.generate({ tenantSalt: 'bank_acme_salt_xxx' });
    console.log(fp.fingerprint);
  });
</script>
```

The current SRI integrity hash is published at `https://cdn.ulyro.com/fingerprint/v1.integrity.json`.

### Server-side

```js
import { computeFingerprint } from '@ulyro/fingerprint-node';

const fp = computeFingerprint({
  tenantSalt: 'bank_acme_salt_xxx',
  localDeviceId: '550e8400-e29b-41d4-a716-446655440000',
  timezone: 'Africa/Abidjan',
  language: 'fr-FR',
  platform: 'ios',
  screenClass: 'mobile',
});
```

Same algorithm, same output for the same input. See the [parity test](./tests/e2e/parity.spec.ts).

## What's inside the fingerprint

```
payload = tenantSalt + "|" + localDeviceId + "|" + timezone + "|" + language + "|" + platform + "|" + screenClass
fingerprint = "sha256:" + sha256_hex(payload)
```

| Signal | Source | Example |
|---|---|---|
| `timezone` | `Intl.DateTimeFormat().resolvedOptions().timeZone` | `Africa/Abidjan` |
| `language` | `navigator.language` (BCP 47) | `fr-FR` |
| `platform` | `navigator.userAgentData.platform` + UA fallback | `ios` |
| `screenClass` | `window.innerWidth` bucketed | `mobile` |
| `localDeviceId` | UUID v4, stored in `localStorage` + cookie fallback | `550e8400-...` |

## What the SDK does NOT do

| Banned technique | Why |
|---|---|
| Canvas fingerprinting | Highly identifying, privacy-hostile, blocked by some browsers |
| WebGL fingerprinting | Same as canvas |
| Audio context fingerprinting | Same |
| Font enumeration | High entropy, not necessary for our use case |
| Plugin / extension enumeration | Cross-site tracking vector |
| Battery API | Already deprecated in major browsers for tracking concerns |
| Network info API | Same |
| Cross-site tracking | Out of scope, ever |

This is locked by [ADR-063](https://github.com/ulyro/ulyro/blob/main/specs/decisions/ADR-063-actor-fingerprint-sdk-js-v1.md). A "rich" mode is not on the roadmap.

## Positioning vs `fingerprint.js`

| Aspect | `@ulyro/fingerprint` | `fingerprint.js` (open source) |
|---|---|---|
| Default signals | 5 benign | Canvas, WebGL, audio, fonts, plugins, ~30 signals |
| Bundle size (gzipped) | ~5 KB | ~50 KB |
| GDPR / privacy | Designed for it | Requires DPIA in most EU contexts |
| Identifier stability | Strong (UUID-anchored) | Strong but fingerprint-attack resistant |
| License | MIT | Business Source / commercial for Pro |
| Intent | Pseudonymous device hint for scan attribution | Full anti-fraud identifier |

If you need rich tracking signals, use `fingerprint.js` Pro. If you want a small, auditable, privacy-positioned identifier for B2B file-scan attribution, use this SDK.

## Persistence and reset

The SDK persists `localDeviceId` in `localStorage` (key `__ulyro_device_id`) with a `cookie` fallback (`SameSite=Strict; Secure; Max-Age=31536000`).

If the end-user clears site data, the next call to `generate()` produces a new identifier. This is the intended privacy tradeoff.

To force a reset (for example after a user logout) :

```js
UlyroFingerprint.reset();
const fpAfterReset = await UlyroFingerprint.generate({ tenantSalt: '...' });
// new localDeviceId, new fingerprint
```

## Versioning

Each fingerprint result includes `fingerprintVersion: "ulyro-sdk-v1"`. If the algorithm ever changes (new signal, different hash), the version bumps to `ulyro-sdk-v2`, and Ulyro's backend uses `client_fingerprint_version` to keep aggregations coherent.

## Development

```bash
pnpm install
pnpm build              # tsup, all packages
pnpm test               # vitest, all packages
pnpm e2e                # playwright cross-browser (Chromium + Firefox + WebKit + mobile)
```

To run E2E locally, install browsers first :

```bash
pnpm exec playwright install --with-deps
```

## Release process

Pushing a `v*` git tag triggers `.github/workflows/release.yml` :

1. Runs the full test matrix.
2. Publishes `@ulyro/fingerprint` and `@ulyro/fingerprint-node` to npm with provenance.
3. Computes SHA-384 SRI hash on the UMD bundle.
4. Uploads to `s3://cdn-ulyro-com/fingerprint/v1.js` (and `.map`) with `Cache-Control: public, max-age=31536000, immutable`.
5. Writes `s3://cdn-ulyro-com/fingerprint/v1.integrity.json`.
6. Invalidates CloudFront paths `/fingerprint/v1*`.
7. Creates a GitHub Release with the integrity hash in the body.

See [infra/README.md](./infra/README.md) for the underlying Terraform.

## Documentation

Full integration guides : [docs/sdk-fingerprint.md](./docs/sdk-fingerprint.md), mirrored at `https://docs.ulyro.com/sdk/fingerprint`.

## License

MIT. See [LICENSE](./LICENSE).
