# Deprecation Policy — Ixmiqora Calc

This document lists deprecated features and the schedule for their removal.

## Currently deprecated

_None._ v2.x is the current line. No v2.x feature is currently deprecated.

## Historical deprecations (already removed)

### Removed in v2.0

- **The Next.js server and Prisma/SQLite backend.** v1.x's server-side architecture was removed in
  favour of the fully static, offline-vendored PWA. See [MIGRATION.md](MIGRATION.md). There is no
  upgrade path that keeps the server — v2.x is a clean break.
- **Server-side history persistence.** History now lives in the browser (IndexedDB-backed sql.js).
  v1.x server history is **not** automatically migrated.

## Policy

When a feature is deprecated:
1. It is announced in [CHANGELOG.md](CHANGELOG.md) under a `Deprecated` heading.
2. It continues to work for at least one minor release.
3. It is removed in the next major release, with the removal noted in the CHANGELOG.

The math engine API (`engine/`) follows [Semantic Versioning](https://semver.org/); breaking
changes to its exports are major-version bumps.
