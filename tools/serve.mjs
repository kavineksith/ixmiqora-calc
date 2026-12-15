// tools/serve.mjs — the static file server for Ixmiqora v2.2.1.
//
// Serves the whole app from the project root on 0.0.0.0:3000 with the
// security headers the v1.x Next.js proxy applied (ported to static hosting
// — the same headers belong in any production web-server config; see
// INSTALLATION.md):
//   - Content-Security-Policy: default-src 'self' + wasm-unsafe-eval (sql.js
//     WebAssembly) — no unsafe-inline for scripts
//   - X-Content-Type-Options, X-Frame-Options, Referrer-Policy,
//     Permissions-Policy, COOP/CORP
//   - correct MIME types (application/wasm, font/woff2, webmanifest…)
//
// Usage: node tools/serve.mjs [port]   (default 3000)

import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const PORT = Number(process.argv[2] ?? process.env.PORT ?? 3000);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".wasm": "application/wasm",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".md": "text/markdown; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
};

const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  // style-src-attr: the UI sets ~120 dynamic style="..." attributes (theme
  // swatches, advanced-panel grids). v2.1.0 shipped without it, which
  // silently blocked every one of them under the strict CSP (invisible
  // swatches, lost layout tweaks). Attributes only — <style> ELEMENTS stay
  // blocked; stylesheets remain same-origin only. CSSOM writes via
  // el.style.setProperty were never affected.
  "style-src 'self'",
  "style-src-attr 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "worker-src 'self'",
  "script-src-elem 'self'",
  "style-src-elem 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
  // sql.js executes its SQLite engine as WebAssembly:
  "script-src 'self' 'wasm-unsafe-eval'",
]
  .join("; ")
  .replace("script-src 'self';", ""); // dedupe: full directive comes last

const HEADERS = {
  "Content-Security-Policy": CSP,
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "no-referrer",
  "Permissions-Policy":
    "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Cross-Origin-Resource-Policy": "same-origin",
  "Cache-Control": "no-cache", // SW handles caching; always revalidate files
};

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? "/", "http://localhost");
    let pathname = decodeURIComponent(url.pathname);
    if (pathname === "/") pathname = "/index.html";
    const filePath = path.normalize(path.join(root, pathname));

    // path-traversal protection (SEC: never serve outside the project
    // root). The separator matters: startsWith(root) alone would also admit
    // sibling directories whose name begins with the root's basename
    // (e.g. "<root>-evil/…").
    if (filePath !== root && !filePath.startsWith(root + path.sep)) {
      res.writeHead(403).end("Forbidden");
      return;
    }

    let body;
    try {
      body = await fs.readFile(filePath);
    } catch {
      // SPA fallback: unknown paths → index.html (no client routes today,
      // but keeps deep links working if any are added later).
      body = await fs.readFile(path.join(root, "index.html"));
      res.writeHead(200, { ...HEADERS, "Content-Type": MIME[".html"] });
      res.end(body);
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const headers = { ...HEADERS, "Content-Type": MIME[ext] ?? "application/octet-stream" };
    if (ext === ".wasm" || ext === ".woff2" || ext === ".png" || ext === ".woff") {
      // immutable-ish assets: the service worker version-busts them
      headers["Cache-Control"] = "public, max-age=604800";
    }
    res.writeHead(200, headers);
    res.end(body);
  } catch {
    res.writeHead(500).end("Internal error");
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`[serve] Ixmiqora v2.2.1 static server → http://0.0.0.0:${PORT}`);
});
