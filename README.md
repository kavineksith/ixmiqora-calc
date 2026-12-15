# Ixmiqora Calc v2.2.1

**Think clearly. Calculate precisely.** — a professional, production-grade,
multi-mode calculation workspace, rebuilt as a **fully
static, offline-vendored PWA** on a classic, zero-framework stack:

**jQuery 3 · custom SASS · Bootstrap Icons · sql.js (SQLite/WASM) · animate.css · anime.js · TypeScript**

![Stack](https://img.shields.io/badge/Stack-jQuery%20%2B%20SASS%20%2B%20sql.js-0769ad) ![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6) ![Tests](https://img.shields.io/badge/Tests-247%20passing-brightgreen) ![PWA](https://img.shields.io/badge/PWA-offline--first-5a0fc8)

## Privacy, Compliance & Legal (v2.0)

Ixmiqora is **local-first and fully static**: there is **no server at all**.
The app makes **no third-party requests**, sets **no cookies**, and ships
every runtime library (including its database engine) from a local `vendor/`
folder. All optional storage is gated by a region-aware consent banner
(GDPR/UK GDPR, CCPA/CPRA, LGPD, PIPEDA, APPI, PIPL, Australian Privacy Act,
Swiss nLPD) whose choices are enforced at every write site — not just in the
UI.

- In-app: consent banner + **Settings → Privacy & Security** (data inventory,
  per-regime rights, JSON export, one-click delete-all)
- In-app: **Settings → About** — MIT license text, the complete third-party
  software inventory (licenses + upstream links), the no-warranty disclaimer,
  and every legal document served offline from `/legal/…`
- Docs: [PRIVACY.md](./legal/PRIVACY.md) · [COMPLIANCE.md](./legal/COMPLIANCE.md) ·
  [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) · [TERMS.md](./legal/TERMS.md) ·
  [ACCESSIBILITY.md](./legal/ACCESSIBILITY.md)

## Features (full parity with v1.x, plus v2.0 additions)

### Three Calculator Modes

| Mode         | Capabilities                                                                                |
| ------------ | ------------------------------------------------------------------------------------------- |
| **Standard** | +, −, ×, ÷, % (percentage), ±, x², √, 1/x, full memory (MC/MR/M+/M−/MS), CE, AC, Backspace, repeat =  |
| **Scientific** | Powers, roots (incl. n-th root), factorial, abs, trig (sin/cos/tan + inverses + hyperbolic), logarithms (log₁₀, ln, logₙ via `logb`), exp, constants (π, e, φ, τ, γ), DEG/RAD toggle, nested parentheses, scientific notation |
| **Advanced** | Number theory (GCD, LCM, isPrime, prime factorization, P(n,k), C(n,k) — exact for arbitrarily large integers) · Statistics (mean, median, mode, variance, stddev, sum, min, max) · Fractions (decimal → fraction, mixed numbers) · Programmer mode (BIN/OCT/DEC/HEX, bitwise AND/OR/XOR/NOT/`<<`/`>>`) · Unit conversion · Date diff · Random |

### Mathematical Engine (unchanged from v1.x)

- **Pure TypeScript** — the exact v1.x engine (tokenizer → parser → AST →
  evaluator), ported verbatim: no `eval()` or `new Function()`, precedence
  climbing, right-associative `^`, implicit multiplication (`2π`, `2(3+1)`),
  **Decimal.js** arbitrary-precision arithmetic, BigInt-exact integer
  functions, strict edge-case handling (division by zero, √(−1), log(0),
  overflow, `1.2.3` parse errors, …).
- All **227 tests passing** (174 ported from v1.x + new suites for the
  client database layer, the state machine and the validation contracts).

### v2.0 Stack

- **jQuery 3.7.1** — the entire UI layer (vendored, no CDN)
- **Custom SASS** — a hand-written design system (`src/sass/`) with fluid
  em/rem/vh/vw scaling for **any screen, any device**
- **Bootstrap Icons 1.13.2** — icon set with locally-served WOFF2/WOFF fonts
- **sql.js 1.17.0** (SQLite compiled to WebAssembly) — the same 5-table
  schema as the v1.x Prisma/SQLite server, running **entirely in the
  browser**, persisted to IndexedDB (localStorage fallback)
- **animate.css 4.1.1 + anime.js 3.2.2** — panel/toast entrances and the
  result-pop/mode-switch micro-animations
- **decimal.js 10.6.0** — vendored and compiled into the app bundle
- **TypeScript 5** — type-checked app + engine sources (erased at build)
- **sw.js + manifest.webmanifest** — installable PWA, offline-first (the
  whole app keeps working with the network down — including history and
  settings, which are local now)

### v2.0 Additions

- **Tooltips on every interactive element** — hover, keyboard-focus and
  touch aware, with keyboard-shortcut hints (`data-tip` / `data-tip-kbd`)
- **New app-level keyboard shortcuts** (Alt-prefixed so they never collide
  with expression typing): `Alt+H` history · `Alt+S` settings · `Alt+T` theme
  picker · `Ctrl+1/2/3` mode switch · `?`/`F1` shortcut reference
- **Audit fixes found during the migration** (see
  [MIGRATION_AUDIT.md](./MIGRATION_AUDIT.md)):
  - AF-01 — All Clear no longer silently resets the angle unit to radians
  - AF-02 — the ± unwrap of `-(…)` actually works (was dead code in v1.x)

### Everything else from v1.x, ported

Settings (all 13 categories, all consumed), 10 built-in themes + custom
theme editor/importer/exporter, history panel (debounced search, filter,
sort, star, reuse, copy, pagination), recovery snapshots (newest-wins
restore incl. memory register), background images (magic-byte validated,
quota-capped), Web Audio click/operator/error/result sounds + TTS, WCAG 2.2
AA accessibility (live region, focus rings, reduced-motion, large text,
high contrast, 44px targets), region-aware consent engine, JSON export /
import, privacy purge.

## Quick Start

```bash
# Install build tools (TypeScript, esbuild, sass, vitest — dev-only)
npm install

# Verify: tests, types
npm test         # 227 tests
npm run typecheck

# Build the static app
npm run build    # → assets/css/main.css + assets/js/app.js

# Serve (0.0.0.0:3000, production-style security headers)
npm run serve

# Or both, with live rebuild:
npm run watch    # (in another shell) npm run serve
```

Open http://localhost:3000 — the calculator works on first load, the
database boots in the background (sql.js + WASM), and the service worker
precaches the entire app for offline/installed use.

**Static hosting:** any web server works — `npm run serve` ships the right
CSP (incl. `'wasm-unsafe-eval'` for sql.js), MIME types and cache headers.
See [INSTALLATION.md](./INSTALLATION.md) for nginx/Caddy/Apache header
samples.

## Project Structure

```
index.html                  # app shell (theme restore happens before paint)
manifest.webmanifest        # PWA manifest
sw.js                       # service worker (versioned, offline-first)
vendor/                     # OFFLINE third-party runtime libraries
  jquery/ bootstrap-icons/ sql.js/ animate-css/ anime-js/ decimal-js/
engine/                     # PURE TS math engine (v1.x, ported verbatim)
src/
  ts/
    calc/state.ts           # calculator state machine (v1.x reducer, pure)
    core/                   # db (sql.js), repos, validation, consent, notices
    ui/                     # calculator, display, keypads, advanced, history,
                            # settings, themes, consent banner, toasts,
                            # tooltips, select/dialog/accordion/tabs components
    stores.ts audio.ts keyboard.ts app.ts
  sass/                     # the entire custom design system (19 partials)
assets/                     # build output (css + js bundle)
legal/                      # offline legal documents (served from /legal/)
tests/                      # vitest suites (engine/ + app/)
tools/                      # build.mjs, watch.mjs, serve.mjs, qa-helpers.js
```

## Tech Stack

| Layer | v1.x (before) | v2.0 (this) |
| --- | --- | --- |
| Framework | Next.js 16 + React 19 | static HTML + **jQuery 3.7.1** |
| Language | TypeScript 5 (strict) | TypeScript 5 (strict) + JS tooling |
| Styling | Tailwind CSS 4 + shadcn/ui | **custom SASS** (Dart Sass) |
| Icons | Lucide React | **Bootstrap Icons 1.13.2** (local fonts) |
| Database | Prisma ORM + SQLite (server) | **sql.js** (SQLite/WASM, client) |
| Validation | Zod (server) | custom schema layer (client) |
| Animations | tw-animate-css | **animate.css 4.1.1 + anime.js 3.2.2** |
| Delivery | Node.js standalone server | **static PWA** (sw.js + manifest) |
| Tests | Vitest (202) | Vitest (**227**: 174 ported + 53 new) |

## Documentation

- [USER_GUIDE.md](./USER_GUIDE.md) — every feature, incl. the new shortcuts
- [MIGRATION_AUDIT.md](./MIGRATION_AUDIT.md) — the full v1.x→v2.0 audit: what
  was ported, what changed, what was fixed (AF-01/AF-02), QA results
- [INSTALLATION.md](./INSTALLATION.md) · [TESTING.md](./TESTING.md) ·
  [ARCHITECTURE.md](./ARCHITECTURE.md)
- Legal: see `legal/` (served offline at `/legal/…`)

## Brand Assets

The `icons/` directory ships the Ixmiqora brand kit: square app icons
(`icon-16.png` … `icon-1024.png`, plus `maskable-512.png` /
`maskable-1024.png` for adaptive launchers and `favicon.ico`), while
`brand/` carries the transparent logos (`ixmiqora-logo.png` / `-dark`, stacked
variants and the standalone `ixmiqora-mark`). Palette: Midnight Ink
`#0A1022`, Deep Indigo `#111B36`, Electric Cyan `#25DCE5`, Precision Blue
`#396DFF`, Quantum Violet `#7E42FF`, Signal Magenta `#D341F1`, Lime Point
`#BEF663`.

## License

MIT License — see [`legal/LICENSE`](./legal/LICENSE). Third-party components
remain under their own licenses — see
[`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md).
