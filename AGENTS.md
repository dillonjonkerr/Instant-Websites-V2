# AGENTS.md

## Cursor Cloud specific instructions

This repository is a **no-build, zero-dependency** static web prototype ("Agent HQ" / Instant Websites V2) plus specs and design assets. There is no package manager, lockfile, backend, or container. Node.js and Python 3 (both preinstalled) are the only toolchain needed, and the validation scripts use Node built-in modules only — there is nothing to `npm install`.

### Services

- **Agent HQ dashboard** (the one runnable product): a client-side control plane at `Dashboard/pp-agent-hq.html` using vanilla JS + browser `localStorage`. No backend. The DataForSEO/Vercel/OpenAI/etc. references in `Dashboard/data/seed.js` and `CANONICAL-SYSTEM-SPEC.md` are for an unbuilt future backend and store env-var **names only** — they are not needed to run or test what exists.

### Run (dev)

- Serve the repo root with a static server and open the dashboard (see `README.md` for the exact command and URL): `python3 -m http.server 8080` then `http://localhost:8080/Dashboard/pp-agent-hq.html`.
- Non-obvious: serve from the **repo root**, not `Dashboard/`, because the entry page is loaded at the path `/Dashboard/pp-agent-hq.html`. The page can be opened via `file://` too, but a server matches GitHub/Vercel behavior.
- Non-obvious: dashboard state persists in browser `localStorage`. To reset to seed data, clear site data / `localStorage` for the origin (there is no server-side reset).
- Newly created projects scheduled for a future date go to the queue (with a "queued for <date>, slot N" toast) rather than into "Today's production plan"; today's three slots stay protected. This is expected behavior, not a bug.

### Lint / test

- There is no separate linter. The two Node validation scripts are the test/lint suite and require no dependencies (commands are documented in `README.md`): `node Dashboard/tests/static-check.mjs` and `node QA/package-check.mjs`.
- These validate data contracts, unique HTML ids, inline-script syntax, local asset resolution, dated production slots, agent contracts, absence of secret-like values, and the Preview -> Approval -> Production ordering.
- Non-obvious: `package-check.mjs` asserts the presence of specific binary/reference assets (a `.pptx` deck, >= 2 PDFs, the branding PNG) and fails on any `.DS_Store`, `__MACOSX`, or empty file — do not remove those assets or commit macOS metadata/empty files.

### Build

- There is no build step (static files served as-is).
