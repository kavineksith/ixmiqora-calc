# Changelog

All notable changes to the Ixmiqora Calc are documented here.

## 2.2.1 — 2026-12-11

**The release-readiness pass.** A second full all-lens audit (build, tests,
static analysis, runtime/DOM, PWA, security, accessibility, brand,
responsive, integration cross-check) ran against 2.2.0 to certify it for
public release. The application itself was defect-free; the three findings
below are all in the bundled development server, and none affected the
shipped PWA in production hosting. No engine, UI or behavior change is part
of this release.

### Fixed — development server (`tools/serve.mjs`)

- **SEC: the path-traversal guard accepted sibling directories whose name
  begins with the app root's basename.** `filePath.startsWith(root)` matched
  `/srv/ixmiqora-static-evil/…` when the app was served from
  `/srv/ixmiqora-static`, because the check lacked a path-separator
  boundary. The guard now requires the resolved path to be the root itself
  or start with `root + path.sep`; encoded traversal
  (`/..%2fetc%2fpasswd`) and the sibling-prefix bypass both return 403
  (verified live), while legitimate in-root paths are unchanged.
- The server banner and startup log still identified as "v2.1" — aligned
  to the current release.
- The header comment pointed to a `docs/DEPLOYMENT.md` that has never
  existed; it now references `INSTALLATION.md`, which carries the
  production nginx/Caddy configs.

### Verified — release certification

- 247/247 tests, `tsc --noEmit` clean, SASS + esbuild builds with 0 errors
  and 0 warnings.
- Live-browser matrix: arithmetic (7+2=9), scientific (sin(9°) =
  0.15643446504), advanced (GCD(12,18)=6), history panel + export flow,
  tooltips with shortcut hints, F1 shortcut reference, dialog focus trap /
  Escape / focus restoration, zero page errors and zero console output
  across the whole session.
- Transparent theme + UI opacity: slider previews live (0.4), composes
  with the theme (0.4 × 0.4 = 0.16 + 8px blur), and survives reload.
- PWA: service worker active, full offline reload (shell, 46 keypad
  buttons, persisted theme/opacity), online badge flips both ways, every
  manifest icon matches its declared dimensions and is precached.
- Responsive: no horizontal overflow at 320 / 360 / 375 / 390 / 768 /
  1024 / 1280 / 1920 px and in short-landscape (740×360); the card fills
  its track (294 px → 576 px) on the fluid rem scale.
- Brand: zero pre-rebrand name occurrences (only numerator/numerates);
  no CDN/external runtime references; version strings aligned to 2.2.1
  (package.json, service-worker cache identity `ixmiqora-2.2.1`, About
  card, SASS/esbuild banners) so returning offline clients pick up the
  release.

## 2.2.0 — 2026-12-11

**The transparent-theme release.** Adds a user-facing UI opacity control
paired with the Transparent theme, plus a full all-lens re-audit pass (SE,
QA, Auditor) that found and fixed three latent layout/z-index defects.

### Added — transparency

- **UI opacity setting (Settings → Display → UI opacity, 20–100%).**
  A new global slider that fades the calculator surfaces in real time.
  The rendered surface opacity is the product of the active theme's own
  transparency and this value — with the built-in Transparent theme
  (40% translucent, blurred) the card can be dialled from 40% down to
  an almost fully see-through 8%. The value is validated to the 0.2–1
  range at every write boundary (defaults parity + range pinned by new
  tests in `tests/app/engine-contracts.test.ts`), previews live while
  dragging, and survives reloads via the settings store (DB + consent-
  gated localStorage cache). Exposed to CSS as `--ui-opacity` on the
  document root and composed into `.calc-card` as
  `calc(var(--calc-transparency) * var(--ui-opacity, 1))`.
- Service worker precache now covers every manifest-referenced icon
  (`icon-1024.png`, `maskable-1024.png`) so offline PWA installs never
  miss an asset.

### Fixed — layout (all-viewport card collapse)

- **The calculator card collapsed to its min-content width on every
  viewport** (141px on phones, 373px at 1920px instead of 512px). The
  v2 port mounts the card inside `#calculator-root`, which is a flex
  item of `.calc-page-main` — without an explicit basis the wrapper
  shrank and `.calc-card`'s `width:100%` had nothing to resolve against.
  (In v1.x the card itself was the `w-full` flex item.) `.calc-page-main
  > *` now takes the full row; the card correctly fills the track at
  390/768/1280/1920px and keeps following the fluid rem scaling system.

### Fixed — layering (consent banner over modal dialogs)

- **The consent banner (z-index 95) painted above the modal dialog
  layer (80)**, covering the Settings dialog's Save/Cancel footer on
  first run — a fresh visitor literally could not close the dialog
  (reproduced: the click landed on the banner). The banner now sits on
  a registered `--z-banner: 75` layer between the overlay (70) and the
  dialog (80): passive notices never block a modal interaction, and it
  remains above the header and dropdowns.

### Fixed — responsive (short-landscape widening was dead code)

- The v1.2.0 short-landscape rule `.calc-mode-standard { max-width:
  40rem }` (orientation: landscape, ≤620px tall) could never win
  against `_card.scss`'s `.calc-card.calc-mode-standard` (0,2,0 vs
  0,1,0 specificity), so the landscape card stayed at the portrait
  width while the keypad reflowed to 8 columns. The override now matches
  specificity and the card widens to 40rem as designed.

### Removed — dead code

- `builtInThemeNames()` (unused export) and the unnecessary `export` on
  the internal-only `THEME_VARS_KEY` constant.

## 2.1.1 — 2026-12-11

**The full-lens QA release.** Every subsystem was audited through nine
lenses (build, tests, static analysis, runtime/DOM, PWA, security,
accessibility, brand, responsive) and every finding fixed. No engine or
behavior change is part of this release.

### Fixed — accessibility (WCAG AA)

- **Button contrast now passes AA in every built-in theme.** v1.x shipped
  white-on-emerald operator buttons (2.54:1), amber memory buttons
  (2.15:1) and red AC buttons (3.76:1). The failing pairs in Light,
  Dark, Midnight, OLED Black, Classic Calculator, Modern Glass,
  Liquid Glass, Transparent, Minimal and High Contrast were corrected
  (operator buttons to #047857 with white text, 5.48:1; memory buttons
  to #b45309, 5.02:1; destructive buttons to #dc2626, 4.83:1; and
  per-theme dark foregrounds where the theme is built on saturated
  colors). Pinned by the new `tests/app/theme-a11y.test.ts` so a future
  theme edit cannot reintroduce a failure.
- **Theme dropdown now closes on Escape** and returns focus to the
  trigger (WAI-ARIA menu pattern; the custom select already did).
- The dropdown menu height now fits all ten built-in themes — the last
  item ("Transparent") was half-clipped by the 20rem cap (a v1.x
  carry-over). Swatches carry an inner ring so very light themes
  (Light, Minimal) remain visible on the popover.

### Fixed — CSP regressions (silent feature loss under the strict policy)

- **Inline style attributes are allowed again** via a
  `style-src-attr 'unsafe-inline'` directive. The v2.1.0 CSP blocked
  all ~120 dynamic style attributes: theme swatches rendered empty,
  and the Advanced-panel grids and the theme editor lost their layout
  tweaks. Style *elements* and remote stylesheets stay blocked; an
  attribute-only allowance is strictly stronger than v1's blanket
  unsafe-inline.
- **The pre-paint theme restore runs again.** The inline script in
  `index.html` was blocked by the strict script-src policy, causing a
  flash of the default theme on every reload. It now lives in
  `assets/js/boot-theme.js` (external, same-origin, ~14 lines), which
  the strict policy allows.
- **Advanced-panel action buttons render as buttons again.** A bare
  `.btn` (no variant) carried no background or border, so 15+ actions
  (GCD, LCM, isPrime, Factorise, P(n,k), C(n,k), Compute, Convert,
  Convert to all bases, Days between, Generate) rendered as bare text.
  The shadcn-equivalent default variant (solid primary) is now the
  `.btn` base, as in v1; the ghost variant resets it.

### Fixed — upgrade path (stale clients)

- **Changed built-in themes now refresh in existing databases.**
  `ensureSeeded()` only created missing rows, so an install that was
  seeded with pre-2.1.1 colors kept them forever. Official themes
  (user-protected, never editable) now update in place when the shipped
  configuration changes; custom themes are never touched. Pinned by two
  new db-layer tests.
- **Service worker version bumps with the release**
  (`ixmiqora-2.1.1`): the 2.1.0 cache would have served the old bundle
  to returning offline clients indefinitely.
- `sw.js` returns a real 503 Response when a request is neither cached
  nor reachable — respondWith(undefined) previously threw a TypeError.

### Fixed — documentation accuracy

- `legal/SECURITY.md` still described the v1 Next.js server (API
  endpoints, CSRF proxy, Zod middleware, upload directory). It now
  documents the v2 static PWA reality: the strict CSP, parameterized
  sql.js, path-traversal-safe server, service-worker scope,
  consent-gated storage and the vendored supply chain.
- The `INSTALLATION.md` nginx/Caddy examples now carry the corrected
  CSP.
- Version references aligned to 2.1.1 (package.json, notices, About
  card, SASS/esbuild banners).

### Verified (no change needed)

- 246/246 tests pass (231 existing + 15 new regression tests).
- Full offline reload through the service worker; online badge flips
  correctly.
- XSS neutral: expression input is filtered and rendered as text;
  sql.js is parameterized-only; history/theme names escape through
  `esc()`.
- No "Numera" brand remnants (only legitimate words — numerator,
  NUMERALS, enumerates).
- No horizontal overflow at 375, 768, 1366 and 1920 px; em/rem/vh/vw
  scaling intact (zero non-zero px literals in the SASS layer).

## 2.1.0 — 2026-12-11

**The Ixmiqora rebrand release.** The product identity becomes
**Ixmiqora Calc** ("Think clearly. Calculate
precisely."), applied end-to-end: shell, code, storage identity, exports,
service worker and documentation. No UI-layout, engine or behavior change is
part of this release.

### Changed — brand

- Browser title, description, application metadata and PWA manifest identity
  (`name`, `short_name`, `description`, `theme_color` `#111C39`,
  `background_color` `#0A1022`) now carry the Ixmiqora brand.
- New icon family: app icons 16–1024 px, maskable 512/1024 px, a 180 px
  Apple touch icon and a multi-size `favicon.ico`; the transparent logos and
  the standalone mark ship in `brand/`.
- Header, footer, About card and consent banner copy are Ixmiqora.
- Export filenames (`ixmiqora-history-export.json`, `ixmiqora-themes.json`,
  `ixmiqora-data-export.json`) and the service-worker cache identity
  (`ixmiqora-2.1.0`) follow the new name.

### Added — data safety

- **One-time pre-rebrand database adoption.** The IndexedDB database is now
  named `ixmiqora` (record key `ixmiqora.sqlite`). On the first launch after
  updating, the previous release's database is discovered via
  `indexedDB.databases()`, validated against the SQLite magic header,
  imported, and only then deleted — settings, history, themes and uploaded
  backgrounds survive the rebrand. If anything fails midway the legacy
  record is left untouched and adoption retries on the next boot.
- `tests/app/legacy-adoption.test.ts` — 4 tests pinning the adoption
  contract (import + cleanup, non-SQLite rejection, foreign-store rejection,
  write-failure safety).

### Removed

- Every occurrence of the pre-rebrand product name from code, identifiers,
  filenames, documentation and legal documents; the old icon files were
  deleted and replaced by the Ixmiqora set (not renamed).

### Tests

- **231 passing** (227 ported + 4 new adoption tests).

## 2.0.0 — 2026-12-11

**The stack migration release.** The entire application is rebuilt as a fully
static, offline-vendored PWA with the same UI, the same math engine and the
same feature set as v1.2.0. Full details: [MIGRATION_AUDIT.md](./MIGRATION_AUDIT.md).

### Changed — technology stack

- **Next.js 16 + React 19 → static HTML + jQuery 3.7.1.** The whole UI layer
  is rebuilt with jQuery and hand-written, WAI-ARIA-pattern components
  (dialog/sheet with focus trap, listbox select with full keyboard support,
  accordion, tabs, switch, slider, dropdown menu).
- **Tailwind CSS 4 + shadcn/ui → custom SASS.** A 19-partial design system
  (`src/sass/`) reproduces the v1.x visual language (tokens, spacing scale,
  radii, component anatomy) with a fluid **em/rem/vh/vw scaling system**:
  the root font-size scales with the viewport (14px on small phones → 16px
  desktop-identical → 18px on kiosk-width screens), so the entire interface
  scales proportionally on any screen or device.
- **Lucide icons → Bootstrap Icons 1.13.2**, with WOFF2/WOFF fonts served
  locally.
- **Prisma + SQLite server → sql.js 1.17.0** (SQLite compiled to WebAssembly)
  running entirely in the browser, persisted to IndexedDB with a localStorage
  fallback. Same five tables, same constraints, same service rules
  (create-only seeding, built-in protection, import-overwrite guards).
- **Zod (server) → a custom schema layer** (`src/ts/core/validation.ts`)
  with zod-parity semantics (strip-mode, defaults, optional/required) —
  pinned by tests.
- **tw-animate-css → animate.css 4.1.1 + anime.js 3.2.2** for panel/toast
  entrances and result-pop / mode-switch micro-animations (all
  reduced-motion aware).
- **Node.js server → none.** `tools/serve.mjs` is a build-agnostic static
  server with the production security headers (CSP incl.
  `'wasm-unsafe-eval'` for sql.js, nosniff, X-Frame-Options DENY,
  Referrer-Policy, Permissions-Policy, COOP/CORP); any static host works.
- **Service worker rewritten** for the fully static model: 28 precached
  assets (app shell, vendor libs incl. the WASM binary, icons, legal docs),
  offline-first — the complete app (including history, themes, settings and
  uploaded backgrounds) keeps working with the network down.

### Added

- **Tooltips on every interactive element** (new system): hover, keyboard-
  focus and touch aware, viewport-positioned, with keyboard-shortcut hints
  (`data-tip` / `data-tip-kbd`).
- **New app-level keyboard shortcuts** (documented in Settings → Keyboard
  Shortcuts and in the tooltips): `Alt+H` history, `Alt+S` settings,
  `Alt+T` theme picker, `Ctrl+1/2/3` mode switch, `?`/`F1` shortcut
  reference. Alt-prefixed by design so expression typing is never hijacked.
- **DB-layer integration tests** (22 tests) running the real sql.js engine
  in Vitest; **state-machine tests** (10) and **validation-contract tests**
  pinning zod parity; **notices tests** pinning the vendor inventory.
- **One-time migration of the v1.x offline history queue** into the local
  database.

### Fixed (audit findings — see MIGRATION_AUDIT.md)

- **AF-01**: All Clear silently reset the engine options — after AC, the
  angle unit reverted to *radians* while the display kept showing DEG
  (e.g. AC → `sin(100)` computed in radians), and display precision /
  thousands separators reverted until the next settings edit. Engine
  options now survive All Clear.
- **AF-02**: the `±` unwrap of `-(…)` was dead code — the balance scan
  started at index 0 where the paren depth is always 0, so every
  `-(expression)` was re-wrapped instead of unwrapped. The scan now starts
  after the leading `-(`.

### Removed

- The Node.js server, the `/api/*` route handlers, Prisma, Zod, Next.js,
  React, Radix, sonner, Tailwind and every other v1.x runtime dependency.
  The v1.x offline history queue (`calc.history.queue`) is imported once and
  then retired — with a local database there is nothing to sync to.

### Tests

- **227 passing** (174 ported from v1.x + 53 new): 9 engine suites,
  consent engine, sql.js database layer, calculator state machine (incl.
  AF-01/AF-02 regressions), validation contracts, third-party notices.

---

## 1.2.0 — 2026-12-10

(See the v1.x archive for the previous release history: responsive overhaul
with mode-aware card widths, short-landscape compaction, real-calculator
display model, scientific side-by-side panels, advanced two-column layout.)

## 1.1.1 — 2026-12-09

Legal & transparency release: About tab with the full third-party inventory
and MIT text, legal documents served offline from /legal, consent deep-link
from the banner.

## 1.1.0 — 2026-12-08

Privacy overhaul: region-aware consent engine (10 regimes), persistence gates
at every write site, privacy purge endpoint, background images feature,
recovery snapshot reconciliation fix (INT-01), debounced recovery posts
(SEC-05), offline history queue drain fix (INT-05).

## 1.0.x — 2026-12-0x

Initial releases: three calculator modes, the pure-TS math engine
(Decimal.js + BigInt), 10 themes, history panel with search/filter/sort/star,
settings (13 categories), Web Audio + TTS, WCAG 2.2 AA accessibility, the
v1.0 audit fixes (ENG/UI/INT/API/DB/SEC series).
