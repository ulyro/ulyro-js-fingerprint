# Changelog

All notable changes to this project will be documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-05-18

### Added

- Initial release of `@ulyro/fingerprint` (browser) and `@ulyro/fingerprint-node` (server).
- Privacy-preserving fingerprint algorithm based on 5 benign signals : timezone, language, platform, screen class, and a locally-stored UUID v4 device id.
- Public API : `UlyroFingerprint.generate({ tenantSalt, mode })` and `UlyroFingerprint.reset()`.
- `computeFingerprint(signals)` helper for server-side parity hashing.
- Persistence : `localStorage` key `__ulyro_device_id` with cookie fallback (`SameSite=Strict; Secure; Max-Age=31536000`).
- Browser bundle outputs : ESM, CJS, UMD (global `UlyroFingerprint`).
- Node bundle outputs : ESM, CJS, TypeScript types.
- CDN distribution at `https://cdn.ulyro.com/fingerprint/v1.js` with immutable cache and SRI integrity manifest.
- Cross-browser Playwright suite (Chromium, Firefox, WebKit, mobile Chrome, mobile Safari) plus browser-vs-node parity test.

### Explicit non-features (banned by design)

- Canvas fingerprinting
- WebGL fingerprinting
- Audio fingerprinting
- Font enumeration
- Plugin / extension enumeration
- Battery API, network info API
- Cross-site tracking
