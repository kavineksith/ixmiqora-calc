# Testing

**227 tests, 14 suites, zero failures** — `npm test`.

The suite is a direct continuation of the v1.x Vitest suite: every portable
v1.x test was carried over (174 tests), and the server-bound API-contract
suite was replaced by new client-side suites that test the layers that now
carry those responsibilities (53 new tests).

## Suite map

| Suite | Tests | Origin |
| --- | --- | --- |
| `tests/engine/arithmetic` | 11 | ported v1.x |
| `tests/engine/precedence` | 8 | ported v1.x |
| `tests/engine/scientific` | 20 | ported v1.x |
| `tests/engine/trigonometry` | 15 | ported v1.x |
| `tests/engine/edge-cases` | 23 | ported v1.x |
| `tests/engine/number-theory` | 13 | ported v1.x |
| `tests/engine/statistics` | 10 | ported v1.x |
| `tests/engine/programmer` | 9 | ported v1.x |
| `tests/engine/regression-v1` | 46 | ported v1.x |
| `tests/app/consent-engine` | 19 | ported v1.x |
| `tests/app/db-layer` | 22 | **new** — the sql.js database layer, running the REAL WASM engine in Node: schema, persistence round-trip, theme seeding/protection (API-13/14), history list/search/pagination (DB-06), starred semantics (API-09), settings validation, recovery newest-wins, image quota/magic-bytes, privacy purge |
| `tests/app/calc-state` | 10 | **new** — the ported reducer: repeat-equals (ENG-14), percentage (ENG-18), ± unwrap (ENG-15), memory exactness (ENG-17), error restart (UI-13), CE exponent (UI-12), plus the AF-01/AF-02 audit regressions |
| `tests/app/engine-contracts` | 18 | **new** — the validation layer's zod-parity contracts (settings defaults, theme schema incl. rgba/transparent, expression pattern incl. `<<`/`>>` shifts per API-06, history import shapes, image magic bytes, filename sanitization) |
| `tests/app/notices` | 8 | **new** — the third-party inventory is kept in sync with the vendor folder (every shipped lib declared, license files present, stack switch stated) |

## Commands

```bash
npm test            # vitest run
npm run test:watch  # vitest (watch)
npm run typecheck   # tsc --noEmit (strict, zero errors)
npm run build       # esbuild + sass (production bundle)
```

## How the DB layer runs real SQLite in Node

sql.js ships as a UMD script for `<script>` tags. The test loader
(`loadVendoredSqlJs()` in `tests/app/db-layer.test.ts`) evaluates the exact
vendored `sql-wasm.js` inside a function scope that reproduces the
script-tag environment (`module`, `exports`, `require`, `__dirname`) — so
the tests exercise the same bytes the browser executes, loading the same
`sql-wasm.wasm`.

## Browser QA (per release)

Beyond the unit suite, every release is verified in a real headless
Chromium against the running static server (`tools/serve.mjs`):

1. **Boot** — zero console errors; all assets 200; CSP headers present.
2. **Calculator flows** — keyboard input, evaluation, live preview, repeat
   equals, DEG/RAD, error states and the error ribbon.
3. **Panels** — history (search/filter/star/reuse/copy/delete/pagination),
   settings (all 13 categories, dirty tracking, save/reset), themes
   (switch/editor/import), consent banner (accept/reject/customize).
4. **Keyboard shortcuts** — the v1.x calculator keys plus Alt+H/S/T,
   Ctrl+1/2/3, ?/F1.
5. **Responsive** — 375×667, 390×844, 740×360 (short-landscape compaction:
   8-column standard keypad, 40px keys, footer hidden), 1280×800: no
   horizontal overflow at any size; visual screenshots compared against
   the v1.x design.
6. **Offline/PWA** — service worker registered, 28 assets precached, then
   the server is stopped entirely: the app reloads and calculates offline,
   the database persists.
7. **Audit-fix regressions** — AF-01 (angle unit after All Clear) and
   AF-02 (± unwrap) re-verified in the live UI.
