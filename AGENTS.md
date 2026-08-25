# AGENTS.md

## Cursor Cloud specific instructions

This repository is a **no-build, dependency-free static prototype** (the "Agent HQ" control-plane dashboard). There is no `package.json`, lockfile, or third-party dependency to install. It relies only on the pre-installed system `node` and `python3` toolchains.

### Services / how to run

- **Dashboard (the app):** a static site served over HTTP. Run `python3 -m http.server 8080` from the repo root, then open `http://localhost:8080/Dashboard/pp-agent-hq.html`. The entry page is `Dashboard/pp-agent-hq.html`; state persists in the browser via `localStorage`, so use a fresh profile or clear storage to see the seeded demo state.
- Opening the HTML file directly (`file://`) mostly works, but serving over HTTP matches production (GitHub Pages / Vercel) behavior and is preferred.

### Validation / "tests" (no test runner, just Node scripts)

- `node Dashboard/tests/static-check.mjs` — validates the dashboard HTML, data contracts, unique IDs, scheduling/blocker logic fixtures, and asset references.
- `node QA/package-check.mjs` — validates all HTML documents, inline scripts, and local asset references across the package.
- Both scripts exit non-zero on failure and print a `... PASSED` line on success. A benign `WARNING:` about no build-ready template is expected.

### Notes / gotchas

- There is no lint or build step; the two Node scripts above are the closest thing to CI and should pass before committing.
- Never add real API keys/secrets to `Dashboard/data/seed.js` or anywhere in the repo — the prototype only stores environment-variable *names*.
- `CANONICAL-SYSTEM-SPEC.md` is the authoritative source when older docs disagree.
