# Privacy Policy — Ixmiqora Calc

_Effective: 2026-12-11 · Maintainer: Kavin Eksith (@kavineksith)_

Ixmiqora Calc is **offline-first and local-only**. This privacy policy explains what the app does with
your data — which is, by design, very little.

## 1. What we collect

**Nothing.** Ixmiqora Calc has no server, no analytics, no telemetry, and no advertising. It never sends
your calculations, history, settings or usage data anywhere. There is no account and no identifier
that ties you to a remote service.

## 2. What is stored on your device

Storage is **consent-gated**. On first launch you choose a privacy level; the consent banner is
region-aware (GDPR/UK GDPR, CCPA/CPRA, LGPD, PIPEDA, APPI, PIPL, Australian Privacy Act, Swiss
nLPD) and choices are enforced at **every** write site, not just in the UI.

- **Essential only** (the default) — **nothing is stored**. Your session lives in memory and is
  cleared when you close the tab.
- **Preferences** (opt-in) — theme and UI preferences.
- **History** (opt-in) — your calculation history, saved to an IndexedDB-backed SQLite database
  (sql.js / WebAssembly), with a `localStorage` fallback.
- **Backgrounds** (opt-in) — chosen decorative backgrounds.

You can change your choice or revoke consent at any time from **Settings → Privacy & Security**.
Revoking **immediately deletes** the data covered by the revoked category. A one-click **Delete
all** and a **JSON export** of everything stored are also in that panel.

## 3. Cookies

Ixmiqora Calc sets **no cookies**. The theme is restored before first paint via an external script and
`localStorage` (subject to your consent choice), not a cookie.

## 4. Your rights (GDPR / CCPA / similar)

Because no data leaves your device, exercising your rights is direct:
- **Access / portability** — Settings → Privacy & Security → **Export all data** (JSON).
- **Erasure** — revoke consent, or use **Delete all**.
- **Correction** — edit any history entry or setting; changes save immediately.

The in-app Settings → Privacy & Security panel also shows the **data inventory** and your
**per-regime rights** for the region the app detected.

## 5. Children's privacy

Ixmiqora Calc is a general-purpose calculation tool and is not directed at children under 16. It collects
no personal data from anyone.

## 6. Changes to this policy

Material changes will be noted in [CHANGELOG.md](CHANGELOG.md) and dated above. The in-app copy
under `/legal/PRIVACY.md` is kept in sync.

## 7. Contact

Open an issue at <https://github.com/kavineksith/ixmiqora-calc/issues>, or use a GitHub security advisory for
privacy-sensitive reports.
