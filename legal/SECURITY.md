# Security

This document describes the security controls implemented in the Ixmiqora
Precision Calculation Studio v2. It describes the **shipped system as
verified** — every claim below is backed by the vitest suite (231 checks:
engine, app-layer, db-layer, consent, notices, legacy adoption) and by
manual browser verification against the served headers.

## Threat Model

Ixmiqora v2 is a **fully static, offline-first PWA**. There is no server, no
API and no database service: the entire application is a set of static
files served by any static web server, and all user data lives in the
visitor's own browser (IndexedDB + localStorage, consent-gated).

- The user runs the app on their own device/host; data never leaves it.
- No authentication is required or needed — nothing is shared across
  visitors; each browser has its own private database.
- Do not host the files on a network you do not trust **with the intent of
  sharing one browser profile among untrusted users** — as with any
  local-first web app, whoever can use the browser profile can use (and
  read) its data. For untrusted environments, give each user their own
  browser profile.
- The dev/prod server (`tools/serve.mjs`) applies the full production
  header set below; when using nginx/Caddy/anything else, copy the headers
  from `INSTALLATION.md` verbatim.

## Controls

### 1. Content-Security-Policy (defense in depth)

```
default-src 'self';
script-src 'self' 'wasm-unsafe-eval';
style-src 'self';
style-src-attr 'unsafe-inline';
img-src 'self' data: blob:;
font-src 'self';
connect-src 'self';
worker-src 'self';
script-src-elem 'self';
style-src-elem 'self';
object-src 'none';
base-uri 'none';
form-action 'none';
frame-ancestors 'none';
```

- **No remote scripts or styles, ever** — every dependency (jQuery,
  Bootstrap Icons, sql.js, animate.css, anime.js, decimal.js) is vendored
  into `vendor/` and served same-origin. There are no CDN requests at all
  (verified: zero cross-origin URLs outside informational links in the
  About/notices screen).
- `script-src 'self'` — no inline scripts. The theme pre-paint bootstrap is
  an external file (`assets/js/boot-theme.js`) precisely so the strict
  policy allows it. `wasm-unsafe-eval` is required by sql.js's
  WebAssembly engine (it is not classic `eval` of remote strings).
- `style-src-attr 'unsafe-inline'` — allows **only** the style *attribute*
  (used by ~120 dynamic UI tweaks such as theme swatches). `<style>`
  *elements* and remote stylesheets remain blocked.
- `frame-ancestors 'none'` prevents clickjacking; `object-src 'none'`,
  `base-uri 'none'`, `form-action 'none'` close the remaining injection
  surfaces.

### 2. XSS (Cross-Site Scripting)

- Every user-influenced string that is interpolated into HTML — history
  entries, theme names, aria-labels, button labels — passes through
  `esc()` (`src/ts/ui/components.ts`), which escapes `& < > " '`.
- Calculator expressions are rendered as **text nodes**, never HTML.
  Injecting `<img onerror=…>` through the keyboard is impossible: the
  tokenizer only accepts valid expression characters, and the display
  path uses `.textContent`.
- Imported themes are JSON-only, schema-validated (`themeConfigSchema`:
  colors must be hex/rgba/`transparent`, numbers clamped) — **no JS, CSS or
  HTML is ever executed from user input**.
- The CSP above is a second layer: even a hypothetical unescaped string
  could not load remote payloads or run inline scripts.

### 3. SQL Injection

sql.js's **parameterized** query API is used exclusively
(`src/ts/core/db.ts` — `all/get/run` all bind `params` arrays; values are
never interpolated into SQL text). History search uses bound `LIKE`
parameters. This is pinned by `tests/app/db-layer.test.ts`.

### 4. Path Traversal (serving layer)

`tools/serve.mjs` normalizes every request path and rejects anything that
resolves outside the project root with **403**. Unknown paths fall back to
`index.html` (SPA fallback), never to a filesystem listing.

### 5. Service Worker Scope

`sw.js` intercepts **GET, same-origin requests only**. Cross-origin
requests pass through untouched (and there are none by design). The cache
is versioned (`ixmiqora-<APP_VERSION>`); stale caches are deleted on
activation, so returning offline clients cannot be pinned to an old app
shell forever.

### 6. Storage & Consent

- All persistence (history, settings, themes, uploaded background images,
  crash-recovery snapshots) is **gated by the consent system**; with a
  category refused, the corresponding data is neither written nor kept.
- Uploaded background images are size- and MIME-validated client-side
  (magic bytes, dimension caps, quota) before being stored as records in
  the local sql.js database — there is no writable upload directory on
  any server.
- The **privacy purge** (Settings → Privacy & Security) removes every
  trace from the browser (IndexedDB, localStorage keys, caches) — pinned
  by `tests/app/consent-engine.test.ts` and the db-layer suite.

### 7. Supply Chain

- Third-party code is vendored and checksum-stable — the app never fetches
  code at runtime, so a compromised CDN cannot inject anything.
- Build tooling (TypeScript, esbuild, SASS, vitest) runs only at build
  time; nothing from `node_modules` ships to the client.
- The complete inventory with upstream links is maintained in
  `THIRD_PARTY_NOTICES.md` and rendered in-app under Settings → About.

## Limitations (documented honestly)

- The CSP is not nonce-based. `style-src-attr 'unsafe-inline'` is required
  for the dynamic style attributes the UI layer generates; this allows
  style *attributes* only — inline `<style>` elements and remote
  stylesheets remain blocked, and styles cannot execute script.
- A local-first app cannot defend a browser profile the user themselves
  hands to someone else; threat separation is by browser profile.
- `wasm-unsafe-eval` is required by sql.js (SQLite compiled to
  WebAssembly). Allowing Wasm compilation is standard for offline-first
  databases; no remote strings are evaluated.
