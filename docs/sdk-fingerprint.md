# Ulyro fingerprint SDK

> Documentation for `@ulyro/fingerprint` and `@ulyro/fingerprint-node`.
> This page mirrors `https://docs.ulyro.com/sdk/fingerprint`.

The Ulyro fingerprint SDK helps you populate the `actor.fingerprint` field on Ulyro scan requests. It is **privacy-preserving by design** and explicitly does not implement canvas, WebGL, audio, or font-based tracking.

## Why we built this

When you POST a scan to `https://api.ulyro.com/v1/scans`, you can attach a block describing the **end-user** behind the upload :

```json
{
  "fileUrl": "https://...",
  "actor": {
    "fingerprint": "sha256:9c0b7f4d...",
    "fingerprintVersion": "ulyro-sdk-v1",
    "externalUserId": "u_42",
    "sessionId": "sess_abc"
  }
}
```

The `fingerprint` is an opaque, stable, pseudonymous identifier. Ulyro uses it to :

- Group scans by end-user across multiple uploads, even if `externalUserId` is missing.
- Surface forensic attribution on the reporting page.
- Power workspace rules (e.g. block scans from a fingerprint that has triggered N infections in 24h).

You can compute the fingerprint any way you want, but doing it consistently across browsers and platforms is fiddly. This SDK does it for you, with a privacy-positioned algorithm.

## Quick start

### React, Vue, Svelte, anything with npm

```bash
npm install @ulyro/fingerprint
```

```ts
import { UlyroFingerprint } from '@ulyro/fingerprint';

const fp = await UlyroFingerprint.generate({
  tenantSalt: process.env.NEXT_PUBLIC_ULYRO_TENANT_SALT,
});

await fetch('/api/scan', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    file: { url: '...' },
    actor: {
      fingerprint: fp.fingerprint,
      fingerprintVersion: fp.fingerprintVersion,
    },
  }),
});
```

### CDN snippet (no build step)

```html
<script src="https://cdn.ulyro.com/fingerprint/v1.js"
        integrity="sha384-..."
        crossorigin="anonymous"
        async></script>
<script>
  window.addEventListener('load', async () => {
    const fp = await window.UlyroFingerprint.generate({
      tenantSalt: 'your_per_customer_salt',
    });
    console.log(fp.fingerprint);
  });
</script>
```

The current SRI integrity hash is published at `https://cdn.ulyro.com/fingerprint/v1.integrity.json`. Update it after every Ulyro SDK release.

### Server-side (Node)

If you already collect timezone, language, platform, etc. server-side, use the helper :

```bash
npm install @ulyro/fingerprint-node
```

```ts
import { computeFingerprint } from '@ulyro/fingerprint-node';

const fp = computeFingerprint({
  tenantSalt: 'your_per_customer_salt',
  localDeviceId: '550e8400-e29b-41d4-a716-446655440000',
  timezone: 'Africa/Abidjan',
  language: 'fr-FR',
  platform: 'ios',
  screenClass: 'mobile',
});
```

Same hash output as the browser SDK for the same inputs.

## Framework recipes

### Next.js App Router

```tsx
// app/_components/fingerprint-provider.tsx
'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import { UlyroFingerprint, type FingerprintResult } from '@ulyro/fingerprint';

const FingerprintContext = createContext<FingerprintResult | null>(null);

export function FingerprintProvider({ children, tenantSalt }: { children: React.ReactNode; tenantSalt: string }) {
  const [fp, setFp] = useState<FingerprintResult | null>(null);
  useEffect(() => {
    UlyroFingerprint.generate({ tenantSalt }).then(setFp).catch(console.error);
  }, [tenantSalt]);
  return <FingerprintContext.Provider value={fp}>{children}</FingerprintContext.Provider>;
}

export const useFingerprint = () => useContext(FingerprintContext);
```

### Vue 3 (Composition API)

```ts
// composables/useFingerprint.ts
import { onMounted, ref } from 'vue';
import { UlyroFingerprint, type FingerprintResult } from '@ulyro/fingerprint';

export function useFingerprint(tenantSalt: string) {
  const fingerprint = ref<FingerprintResult | null>(null);
  onMounted(async () => {
    fingerprint.value = await UlyroFingerprint.generate({ tenantSalt });
  });
  return { fingerprint };
}
```

### Vanilla JS

```js
import { UlyroFingerprint } from '@ulyro/fingerprint';

let cached;
async function getFingerprint() {
  if (!cached) {
    cached = await UlyroFingerprint.generate({ tenantSalt: 'your_per_customer_salt' });
  }
  return cached;
}

document.querySelector('#upload').addEventListener('change', async (e) => {
  const fp = await getFingerprint();
  await uploadToUlyro(e.target.files[0], fp);
});
```

### Express middleware (server-side fingerprint)

```ts
import express from 'express';
import { computeFingerprint } from '@ulyro/fingerprint-node';

const app = express();
app.use((req, _res, next) => {
  if (req.session?.fingerprintSignals) {
    req.scanActor = {
      fingerprint: computeFingerprint(req.session.fingerprintSignals).fingerprint,
      fingerprintVersion: 'ulyro-sdk-v1',
    };
  }
  next();
});
```

## API reference

### `UlyroFingerprint.generate(options)`

```ts
type FingerprintMode = 'privacy_preserving';

interface GenerateOptions {
  tenantSalt?: string;
  mode?: FingerprintMode;
}

interface Signals {
  timezone: string;
  language: string;
  platform: 'ios' | 'android' | 'windows' | 'mac' | 'linux' | 'other';
  screenClass: 'mobile' | 'tablet' | 'desktop';
  deviceIdGeneratedAt: string;
}

interface FingerprintResult {
  fingerprint: string;
  fingerprintVersion: string;
  signals: Signals;
}

declare function generate(options?: GenerateOptions): Promise<FingerprintResult>;
```

**Behavior** :

- Returns a Promise that resolves to a `FingerprintResult`.
- Calling `generate()` multiple times on the same device returns the same `fingerprint` (deterministic).
- Throws if `mode` is anything other than `'privacy_preserving'`.
- Throws if the page is loaded over plain HTTP and `crypto.subtle` is unavailable (secure context required).

### `UlyroFingerprint.reset()`

```ts
declare function reset(): void;
```

Clears the persisted `localDeviceId` from both `localStorage` and the cookie. The next call to `generate()` produces a brand new identifier.

Use cases :

- User logs out on a shared device.
- Compliance request to dissociate the device from its previous identity.

### `computeFingerprint(input)` (Node)

```ts
interface ComputeFingerprintInput {
  tenantSalt?: string;
  localDeviceId: string;
  timezone: string;
  language: string;
  platform: 'ios' | 'android' | 'windows' | 'mac' | 'linux' | 'other';
  screenClass: 'mobile' | 'tablet' | 'desktop';
}

declare function computeFingerprint(input: ComputeFingerprintInput): {
  fingerprint: string;
  fingerprintVersion: string;
};
```

Synchronous. Pure function. No I/O.

## Algorithm

```
payload = tenantSalt + "|" + localDeviceId + "|" + timezone + "|" + language + "|" + platform + "|" + screenClass
fingerprint = "sha256:" + sha256_hex(payload)
```

The `|` separator was chosen because none of the signal values can contain it in their canonical form. UTF-8 encoding is used for the hash input on both browser and Node.

## Best practices

### Use a per-customer `tenantSalt`

Two different customers integrating Ulyro should produce *different* fingerprints for the same end-user device. Pass a customer-specific salt so the same Pixel 7 in Abidjan does not fingerprint identically across banks.

Treat the salt as low-sensitivity : losing it does not enable any attack, just cross-customer linkability for the leaker.

### Call `generate()` once per session, cache in memory

`generate()` does ~1 KB of work : a few synchronous DOM reads and one `crypto.subtle.digest` call. It's fast, but there is no need to call it on every file upload.

Cache the result in your auth context (React context, Vuex store, etc.) and reuse it for the lifetime of the page.

### Call `reset()` on logout

If your app has user logout, call `UlyroFingerprint.reset()` in the logout handler. This prevents the next user on the same device from inheriting the previous user's fingerprint.

### Do not version-pin the CDN URL with a wildcard

The path `/fingerprint/v1.js` is permanently stable. If we ever bump the algorithm to `ulyro-sdk-v2`, the URL becomes `/fingerprint/v2.js`. Same SRI guarantee. Same `v1.js` will keep working forever.

### Trust the `fingerprintVersion`

When you store the fingerprint server-side or aggregate it, **always store the version alongside** :

```sql
INSERT INTO scans (client_fingerprint, client_fingerprint_version, ...)
VALUES ('sha256:9c0b...', 'ulyro-sdk-v1', ...);
```

Ulyro's reporting tooling uses the version to group aggregations correctly across breaking algorithm changes.

## What the SDK does NOT do

| Banned technique | Why |
|---|---|
| Canvas fingerprinting | Highly identifying, privacy-hostile, blocked by some browsers |
| WebGL fingerprinting | Same |
| Audio context fingerprinting | Same |
| Font enumeration | High entropy, not needed for our use case |
| Plugin / extension enumeration | Cross-site tracking vector |
| Battery API | Already deprecated in major browsers for tracking concerns |
| Network info API | Same |
| Cross-site tracking | Out of scope, ever |

This is locked by [ADR-063](https://github.com/ulyro/ulyro/blob/main/specs/decisions/ADR-063-actor-fingerprint-sdk-js-v1.md). A "rich" mode is not on the roadmap.

## Comparison vs `fingerprint.js`

| Aspect | `@ulyro/fingerprint` | `fingerprint.js` (open source) |
|---|---|---|
| Default signals | 5 benign | Canvas, WebGL, audio, fonts, plugins, ~30 signals |
| Bundle size (gzipped) | ~5 KB | ~50 KB |
| GDPR / privacy | Designed for it | Requires DPIA in most EU contexts |
| Identifier stability | Strong (UUID-anchored, survives subtle browser changes) | Strong but fingerprint-attack resistant |
| License | MIT | Business Source for Pro version |
| Intent | Pseudonymous device hint for scan attribution | Anti-fraud identifier with strong cross-session linkability |
| Cookie / localStorage requirement | Yes (one UUID stored) | No (uses passive signals) |

**If you need anti-fraud** : `fingerprint.js` Pro. They do it well. Pay them.

**If you need a small, auditable, privacy-positioned identifier** for B2B file-scan attribution that does not lock you out of EU compliance : `@ulyro/fingerprint`. The 5 signals plus a stored UUID is enough entropy for our use case (linking scans from the same browser session), and far below the threshold where data-protection authorities object.

## Versioning

| Version | Algorithm | Status |
|---|---|---|
| `ulyro-sdk-v1` | sha256(salt + UUID + tz + lang + platform + screenClass), 5 signals | **Current** |

If we ever add a signal or change the hash, we bump to `ulyro-sdk-v2`. The version is part of every result. Ulyro's backend stores `client_fingerprint_version` alongside `client_fingerprint`, so historical aggregations stay coherent across breaking changes.

## Support

- Issues : https://github.com/ulyro/ulyro-js-fingerprint/issues
- npm : https://www.npmjs.com/package/@ulyro/fingerprint
- CDN status : `curl -I https://cdn.ulyro.com/fingerprint/v1.js`
