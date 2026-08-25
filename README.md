# Instant Websites V2 - Start Here

This package now separates the **working local control-plane prototype** from the historical prompts, design references and brand assets.

## Current status

- `Dashboard/pp-agent-hq.html` is the repaired Agent HQ prototype.
- The dashboard has a Templates area, a progressive three-step contractor intake, explicit agent contracts, a three-sites-per-day capacity view, preview-before-approval logic, revision cycles and local browser persistence.
- `CANONICAL-SYSTEM-SPEC.md` is the authority when older files disagree.
- This ZIP is **not yet the website-building engine**. The generator, executable templates, harvester, photo enhancer, validator, workers, database and provider integrations referenced by the older documents are not included.

## Open the dashboard

For the most reliable local preview, open a terminal in this folder and run:

```bash
python3 -m http.server 8080
```

Then visit:

```text
http://localhost:8080/Dashboard/pp-agent-hq.html
```

The page can also be opened directly, but a local server matches how it will behave on GitHub/Vercel.

## Swap the main dashboards

The left sidebar is the dashboard switcher:

1. **Drag a row** (the dotted grip, or the row itself) to swap the order of Dashboard, Production, Templates, Agents, Pipeline and Websites.
2. **Pin a star** on any row to make that view the home dashboard. It opens first the next time you load Agent HQ.
3. **Alt+↑ / Alt+↓** while a sidebar item is focused moves that dashboard without a mouse.
4. **Reset layout** appears after you change the order or home pin; it restores the original list and the ops Dashboard as home.

The layout is stored in the same versioned browser persistence as projects and agent contracts.

## Run the no-dependency check

With Node.js installed:

```bash
node Dashboard/tests/static-check.mjs
node QA/package-check.mjs
```

The checks validate the data contracts, unique IDs, all HTML documents and inline scripts, local assets, dated production slots, project/template references, agent capacity, absence of secret-like values and the required Preview -> Approval -> Production order.

## Package map

| Path | Purpose | Authority |
|---|---|---|
| `CANONICAL-SYSTEM-SPEC.md` | Current product logic, gates and production contract | **Canonical** |
| `PRODUCTION-READINESS-AUDIT.md` | What was broken, what was repaired and what still blocks a real production app | Current audit |
| `Dashboard/` | Functional local Agent HQ prototype, seed data and tests | Current prototype |
| `WireFrames/` | Contractor page structure and photo-direction references | Design reference |
| `SEO-SYSTEM.md` / `SEO-BUILD-PROMPT.md` | SEO mapping and API rules | Specialist reference |
| `BUILD-PROMPT.md` / `INSTANT-WEBSITE-BUILDER.md` | Original product brief and reconstruction history | Historical/bootstrap reference |
| `Design Assets/` | Earlier playbook and prompts | Historical reference |
| `Presentation/` | TPG redesign presentation example | Worked example |
| `P&P BRANDING/` | Paint & Profits logo exports | Brand assets |
| `Agent-HQ-Deck.pptx` | Walkthrough of the previous dashboard mockup | Historical snapshot |

## Decision order

When two files conflict, use this order:

1. `CANONICAL-SYSTEM-SPEC.md`
2. The contracts visible inside the current Agent HQ dashboard
3. Stage-specific SEO and wireframe specifications
4. Historical prompts, recaps and presentation files

Never paste API keys into the dashboard or commit them to GitHub. The prototype stores environment-variable **names only**; real secrets belong in the server/Vercel environment.
