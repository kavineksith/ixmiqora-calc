# Third-Party Software Notices

**Ixmiqora Calc v2.2.0** — MIT-licensed open-source software.
This document is the complete inventory of third-party components: what
ships inside the app, what builds it, what is explicitly *not* used, and
where to reach every upstream project. The same inventory is rendered
in-app under Settings → About (the single source of truth is
`src/ts/core/notices.ts`).

> Ixmiqora bundles the open-source components listed below from its offline
> vendor folder. They are provided by their respective projects under their
> own licenses. Ixmiqora's authors do not own, endorse, guarantee or warrant
> any of them — for questions, bugs, security issues or license texts,
> contact the upstream projects via the linked websites.

## 1. Application libraries (vendored, shipped, offline)

Served from `vendor/` — the app makes zero network requests. Their code
executes on your machine when you use the calculator.

| Component | Version | License | Role in Ixmiqora | Upstream | License file |
| --- | --- | --- | --- | --- | --- |
| jQuery | 3.7.1 | MIT | DOM traversal, events and the UI layer | https://jquery.com | `vendor/jquery/LICENSE.txt` |
| Bootstrap Icons | 1.13.2 | MIT | Icon set (WOFF2/WOFF fonts served locally) | https://icons.getbootstrap.com | `vendor/bootstrap-icons/LICENSE` |
| sql.js | 1.17.0 | MIT | SQLite compiled to WebAssembly — the local database engine | https://sql.js.org | `vendor/sql.js/LICENSE` |
| SQLite | 3.x (WASM build inside sql.js) | Public Domain | The embedded relational database | https://www.sqlite.org | (public domain) |
| animate.css | 4.1.1 | MIT | Entrance/exit animations for panels, dialogs and toasts | https://animate.style | `vendor/animate-css/LICENSE` |
| anime.js | 3.2.2 | MIT | Result-pop and keypad transition animations | https://animejs.com | `vendor/anime-js/LICENSE.md` |
| decimal.js | 10.6.0 | MIT | Arbitrary-precision arithmetic (compiled into the app bundle) | https://github.com/MikeMcl/decimal.js | `vendor/decimal-js/LICENSE.md` |

## 2. Build, test & development tools (NOT shipped)

Used to compile and verify Ixmiqora. None of these are present in the
published app or execute on your machine at runtime.

| Tool | Version | License | Role | Upstream |
| --- | --- | --- | --- | --- |
| TypeScript | 5.x | Apache-2.0 | Type checking for engine + app sources (erased at build) | https://www.typescriptlang.org |
| esbuild | 0.25.x | MIT | JavaScript/TypeScript bundler + minifier | https://esbuild.github.io |
| Dart Sass (npm `sass`) | 1.x | MIT | SASS → CSS compiler (styles are compiled away at build time) | https://sass-lang.com |
| Vitest | 2.x | MIT | Unit/regression test runner (227 tests) | https://vitest.dev |
| @types/jquery, @types/node | 3.5.x / 22.x | MIT | TypeScript types — compile-time only | https://github.com/DefinitelyTyped/DefinitelyTyped |

## 3. System components Ixmiqora relies on (your machine)

| Component | Role |
| --- | --- |
| Your web browser | renders the UI and runs the PWA — no server involved |
| WebAssembly | executes the sql.js/SQLite engine fully client-side |
| IndexedDB | persists the SQLite database file on your device (localStorage as fallback) |
| Cache Storage + service worker | make the app installable and usable offline |
| Your operating system's fonts | the UI uses the system font stack; no fonts are fetched |

## 4. Frequently asked about — NOT used in Ixmiqora v2.0

| Not used | What is used instead |
| --- | --- |
| Electron | A static PWA — your browser is the runtime |
| React / React DOM | jQuery 3 (vendored) — no virtual DOM |
| Next.js / any Node.js server | Fully static files + a service worker |
| Prisma ORM | sql.js (SQLite compiled to WebAssembly, client-side) |
| Zod | A custom schema-validating layer (src/ts/core/validation.ts) |
| Tailwind CSS | Custom SASS compiled by Dart Sass |
| Radix UI / shadcn | Hand-built accessible components in jQuery |
| Lucide icons | Bootstrap Icons (vendored with its font files) |
| sonner | Ixmiqora's own toast system (animate.css transitions) |
| Google Fonts / webfont CDNs | Your operating system's font stack |
| Google Analytics / any tracker | Nothing — zero telemetry by design |

## 5. Ixmiqora's own license

MIT — see `legal/LICENSE`. The v1.x releases of Ixmiqora stated the same
license; v2.0 continues it.

## 6. Contact

Ixmiqora issues: the project README documents the repository. Upstream
component issues: the "Upstream" links in section 1.
