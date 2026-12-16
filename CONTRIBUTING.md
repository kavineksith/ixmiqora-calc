# Contributing to Ixmiqora Calc

Thanks for your interest in improving Ixmiqora Calc. The project is **single-maintainer**
(Kavin Eksith, @kavineksith); pull requests are reviewed as time allows.

## Getting set up

```bash
git clone https://github.com/kavineksith/ixmiqora-calc.git
cd ixmiqora-calc
npm install        # sass, esbuild, typescript, vitest, @types/jquery, vite
npm run dev        # http://localhost:3000 — Vite dev server (serves the root)
npm run build      # esbuild + sass → assets/js/app.js + assets/css/main.css
npm run qa         # typecheck + test + build
npm test           # vitest run (231 tests)
```

You need **Node.js 20+** (see `.nvmrc`). The TypeScript engine is in `engine/`; the
browser app is in `src/ts/`; styles are in `src/sass/`; vendored runtime libraries
are in `vendor/`.

## Before you open a pull request

1. **Open an issue first** for anything beyond a small fix.
2. **Branch from `main`**: `git checkout -b fix/my-bug`.
3. **Keep the app offline-first.** No new runtime network requests, no new CDN
   dependency. If you genuinely need a new third-party library, vendor it locally
   under `vendor/`, add its license to [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md),
   and say why in the PR.
4. **Pass `npm run qa`** — that runs `tsc --noEmit`, `vitest run`, and the build.
5. **Update [CHANGELOG.md](CHANGELOG.md)** under an `[Unreleased]` heading.
6. **Don't bump the version** in `package.json` — the maintainer cuts releases.

## Code style

- TypeScript strict mode (`tsconfig.json`); 2-space indentation (`.editorconfig`).
- The math engine (`engine/`) is **pure** — no DOM, no jQuery, no browser globals.
  Keep it that way so it stays unit-testable and reusable.
- UI code (`src/ts/ui/`) may use jQuery (the vendored global); keep DOM access there.
- SASS partials in `src/sass/_*.scss`; entry is `main.scss`.

## Commit messages

Imperative mood: `Add logb to evaluator functions`, not `Added`. Reference issues as
`Fixes #123`.

## Licensing

By contributing you agree your changes are licensed under the project's [MIT license](LICENSE).
