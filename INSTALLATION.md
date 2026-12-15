# Installation

Ixmiqora v2.0 is a **fully static PWA**. There is no server, no database
server, no environment variables — just files.

## Requirements

- **To run it:** any modern browser (Chrome 90+, Edge 90+, Firefox 90+,
  Safari 15+). WebAssembly is required for the local database (sql.js).
- **To build from source:** Node.js 20+ and npm. The dev dependencies
  (TypeScript, esbuild, Dart Sass, Vitest) install once and everything else
  is offline.

## Build from source

```bash
npm install          # dev-only toolchain (TypeScript, esbuild, sass, vitest)
npm test             # optional: 227 tests
npm run typecheck    # optional: strict type check
npm run build        # → assets/css/main.css + assets/js/app.js
npm run serve        # → http://0.0.0.0:3000
```

Development with live rebuild:

```bash
npm run watch        # sass --watch + esbuild --watch
npm run serve        # in a second shell
```

## Production hosting

The build output is the whole project directory (index.html + assets/ +
vendor/ + icons/ + legal/ + sw.js + manifest.webmanifest). Serve it with any
web server. The only requirements:

1. **Correct MIME types** — in particular `application/wasm` for
   `vendor/sql.js/sql-wasm.wasm` and `font/woff2` for the Bootstrap Icons
   fonts.
2. **Security headers** — at minimum a CSP that allows WebAssembly:
   `script-src 'self' 'wasm-unsafe-eval'`. `tools/serve.mjs` is the
   reference implementation of the full header set.

### nginx

```nginx
server {
    listen 443 ssl http2;
    root /var/www/ixmiqora;
    index index.html;

    types { application/wasm wasm; }

    add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self'; style-src-attr 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "DENY" always;
    add_header Referrer-Policy "no-referrer" always;
    add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;
}
```

### Caddy

```caddyfile
example.com {
    root * /var/www/ixmiqora
    header {
        Content-Security-Policy "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self'; style-src-attr 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"
        X-Content-Type-Options "nosniff"
        X-Frame-Options "DENY"
        Referrer-Policy "no-referrer"
        Permissions-Policy "camera=(), microphone=(), geolocation=()"
    }
    encode zstd gzip
    file_server
}
```

### Static hosts (Netlify/Vercel/Cloudflare Pages/GitHub Pages)

Deploy the directory as-is. Set the security headers via the platform's
`_headers`/`vercel.json` if desired; the app functions without them, but
the headers harden it. (On GitHub Pages the project pages path prefix must
be reflected in `sw.js` `PRECACHE_URLS` and `manifest.webmanifest`.)

## Installing as an app (PWA)

Open the site, then use your browser's "Install app" / "Add to Home Screen".
The service worker precaches the app shell — the calculator, history,
themes, settings and uploaded backgrounds all work offline afterwards,
because every piece of data is stored locally (IndexedDB + localStorage).

## Data location (per device)

| Data | Where |
| --- | --- |
| Database (history, themes, settings, snapshots, images) | IndexedDB `ixmiqora` — a serialized sql.js/SQLite file |
| Cached settings/theme copies (fast boot) | localStorage |
| Consent record | localStorage (`calc.consent.v1`) — never purged by Delete-all |
| App shell | Cache Storage (service worker) |

Clearing site data (browser settings) removes everything at once.
