# Migration Audit — Ixmiqora Calc v1.x → v2.0

**Date:** 2026-12-11 · **Roles:** software engineering + QA + audit ·
**Status:** complete, verified

> This file is the living source-tree companion to the release audits: what
> changed, what was fixed, and how to verify it — updated for the v2.1.0
> rebrand (section 6).

## 1. What was migrated

The platform was re-platformed from Next.js 16 / React 19 / Prisma / Zod /
Tailwind to the requested fully static stack — **custom SASS, jQuery 3,
Bootstrap Icons, sql.js, animate.css, anime.js, TypeScript, offline vendor
folder, PWA service worker** — with the same UI and the same feature set.

| Layer | v1.x | v2.0 |
| --- | --- | --- |
| UI runtime | React 19 | jQuery 3.7.1 (vendored) |
| Styling | Tailwind 4 + shadcn/ui | custom SASS (19 partials), same tokens |
| Icons | lucide-react | Bootstrap Icons 1.13.2 (local fonts) |
| Database | Prisma + SQLite (server) | sql.js 1.17.0 (WASM) → IndexedDB |
| Validation | Zod (server) | custom schema layer (zod parity, tested) |
| Toasts | sonner | own toast system |
| Animation | tw-animate-css | animate.css 4.1.1 + anime.js 3.2.2 |
| Delivery | Node server | static PWA (sw.js, 28 precached assets) |
| Engine | pure TS | **unchanged** (same files, vendored decimal.js) |

## 2. Ported with fix-history intact

The v1.x fix identifiers traveled with their code:

- **ENG-14** repeat-equals finds the last operator via the tokenizer
- **ENG-15** ± unwraps `-(…)` only when balanced *(see AF-02)*
- **ENG-17** memory register exact via Decimal strings
- **ENG-18** Windows-style `%` semantics in Standard mode
- **UI-02** result sound/TTS react to the evaluated state
- **UI-03** all nine audio settings honored
- **UI-05** debounced (350 ms) history search
- **UI-08/09/12/13** aria labels, single live region, CE exponent, error restart
- **UI-15** unit-conversion selects reset on category change
- **INT-01** recovery restores the memory register; newest snapshot wins
- **INT-02** every settings field is consumed
- **API-02/05/07/09/13/14/17/18** validation, star semantics, confirmations,
  built-in theme protection, import guards, quota, parsed DTOs
- **DB-06** LIKE search semantics with escaped wildcards
- **SEC-05** recovery write cadence (400 ms local / 2.5 s DB)

## 3. Audit findings

### AF-01 — All Clear reset engine options (v1.x defect, FIXED)

`CLEAR_ALL` rebuilt state from the INITIAL constant, which reset
`engineOpts` (angle unit → radians, precision → 12, separators → off) while
preserving the displayed `angleUnit` (DEG). After AC in DEG mode,
`sin(100)` computed in **radians** (0.506 instead of 0.985) with no visible
indication. v2.0 preserves settings-derived engine options through All
Clear. Regression: `tests/app/calc-state.test.ts` → "AF-01".

### AF-02 — the ± unwrap was dead code (v1.x defect, FIXED)

The ENG-15 balance scan started at index 0, where the paren depth is always
zero, so every `-(…)` was classified unbalanced and re-wrapped — the
intended unwrap never fired for any input. v2.0 scans after the leading
`-(` and requires the matching `)` at the end; the corrupted-input guard
(`-(5)*(3)` must NOT unwrap) is preserved. Regression: same test file.

### Migration defects caught by QA and fixed

1. The tooltip system was initially initialized with `document.body` as its
   container — the first tooltip show emptied the page. Fixed: dedicated
   `#tooltip` container + document-level delegated bindings.
2. The keypad body was not subscribed to mode changes — the display updated
   but the keypad never re-rendered. Fixed: `renderBody` wired to the calc
   store's change event.
3. Design defect caught before shipping: bare-letter app shortcuts
   (h/s/t) collided with expression typing. Redesigned as Alt-prefixed
   bindings (`Alt+H/S/T`, `Ctrl+1/2/3`, `?`/`F1`).

## 4. Verification summary

| Gate | Result |
| --- | --- |
| Tests | **227 / 227** (174 ported + 53 new; 14 suites) |
| Type check | `tsc --noEmit` strict — 0 errors |
| Build | esbuild 0 errors (197 KB JS), SASS 0 errors (35 KB CSS) |
| Browser QA | 16 feature flows, 0 console errors |
| Responsive | 375/390/740×360/1280 viewports — no overflow, compaction verified |
| Offline | server stopped → app reloads + calculates + persists |
| PWA | SW registered, 28 assets precached, installable |

## 5. Reproduce

```bash
npm install && npm run qa     # typecheck + 227 tests + build
npm run serve                 # http://0.0.0.0:3000 with production headers
```

For the browser-QA procedure, see TESTING.md.

## 6. v2.1.0 rebrand audit (2026-12-11)

Scope: full rebrand to **Ixmiqora Calc**. The
rebrand touches identity only; the UI layout, math engine, feature set,
security headers, consent model and storage schema are unchanged.

| Area | Change | Verification |
| --- | --- | --- |
| Shell identity | title, meta, manifest (`name`/`short_name`/`description`/colors), icon links, favicon.ico | browser smoke test |
| Brand strings | header, footer, About card, consent banner, toasts, notices | typecheck + vitest (notices suite) |
| Code identifiers | database class, `ixmiqora:*` custom events, modal root class, export filenames | `tsc --noEmit` strict, 0 errors |
| Storage identity | IndexedDB `ixmiqora` / record `ixmiqora.sqlite` + one-time adoption of the pre-rebrand database | 4 new adoption tests (import + cleanup, non-SQLite rejection, foreign-store rejection, write-failure safety) |
| Service worker | cache `ixmiqora-2.1.0`, 15 icon assets + favicon precached | precache manifest re-audited |
| Assets | new icon family 16–1024 px + maskable 512/1024 + ICO + Apple touch; logos in `brand/`; old icon files deleted, not renamed | file inventory |
| Docs & legal | every `.md` rebranded; PRIVACY applies-to bumped to v2.1.0 | zero-occurrence sweep |

**Zero-occurrence sweep (post-rebrand):** the only remaining matches for the
letter sequence are legitimate English words — *numerator* (fractions engine,
decimal.js), *enumerates* / *enumerable* (English prose, jQuery and decimal.js
internals) and decimal.js's `NUMERALS` constant. None reference the previous
product name in any casing.

**Data-safety design note:** the adoption routine never hard-codes the
retired database name. It enumerates `indexedDB.databases()`, imports the
first foreign database that carries this app's `db` object store **and**
passes the SQLite magic-header check, writes it under the new name, and
deletes the legacy database only after a successful write. A mid-flight
failure (quota, private mode) leaves the legacy record intact so the next
boot retries. `indexedDB.databases()` is unavailable only in legacy
browsers, where the app simply starts fresh rather than risk importing
foreign data.

**v2.1.0 verification gates:** `tsc --noEmit` — 0 errors; vitest — **231/231**
(227 ported + 4 new); esbuild — 0 errors, 0 warnings; SASS — 0 errors;
browser smoke test — title/header/footer/About render Ixmiqora, no console
errors, icons resolve.
