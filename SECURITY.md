# Security Policy

## Supported versions

Only the latest release of Ixmiqora Calc receives security fixes. Update to the newest version
before reporting.

## Reporting a vulnerability

**Do not open a public GitHub issue for security problems.** Use GitHub's private vulnerability
reporting: **[Report a vulnerability](
https://github.com/kavineksith/ixmiqora-calc/security/advisories/new)**.

Please include:
- a description of the issue and its impact,
- the steps to reproduce (a minimal HTML/JS snippet is ideal),
- the browser and OS you tested on, and
- any suggested fix.

You will receive an acknowledgement within 72 hours. Please do not disclose the issue publicly
until a fix is released.

## Threat model

Ixmiqora Calc is **offline-first and fully static**. The realistic threats are:
- **Tampering with the served files** — mitigated by a strict Content-Security-Policy
  (`default-src 'self'`, `script-src 'self' 'wasm-unsafe-eval'`, `object-src 'none'`).
- **Path traversal** — the bundled dev server (`tools/serve.mjs`) guards against encoded
  traversal and the sibling-prefix bypass (fixed in v2.2.1; see CHANGELOG). Any production
  reverse proxy you add must enforce its own path normalization.
- **Consent bypass** — mitigated by enforcing consent at **every** write site in the data
  layer (`src/ts/core/`), not just in the consent banner UI.
- **No `eval()` / `new Function()`** — the math engine is a hand-written tokenizer → parser →
  AST → evaluator. Untrusted expressions cannot execute arbitrary code.

## Disclosure policy

- Coordinated disclosure: we agree a release date, you publish your write-up after the fix is out.
- Credit is given in the [CHANGELOG.md](CHANGELOG.md) entry unless you prefer to remain anonymous.
