# Paint & Profits — Agent HQ

> **Historical dashboard snapshot.** The current prototype is the split HTML/CSS/JavaScript application documented in `Dashboard/README.md`; descriptions of toast-only demo controls below no longer define current behavior.

**Interactive mockup of the internal AI-agent command center**
Built August 24, 2026 · Live artifact: https://claude.ai/code/artifact/4ed8eb38-670a-489c-8e32-4ac517bf6819
Source file: `pp-agent-hq.html` (single self-contained HTML file, in this folder)

---

## 1. The brief

Dillon asked for a quick but good-looking mockup of an internal dashboard — shadcn/ui as the visual reference, "not just normal" — with:

1. **Left sidebar** with the Paint & Profits logo at the top.
2. **Agents** — a table of all agents showing what they're currently working on, how much they've spent, what AI model they use, and their main job. Clicking an agent opens an editor to change its **knowledge files**, **scripts**, **APIs** (with an easy data-source swap, e.g. Samurai → Semrush SEO data), and an **SOP / description** telling the agent exactly what to do.
3. **Pipeline** — a GHL / Miro-style canvas: move around freely, add agents or steps between existing ones, and click any agent to open the same editor.
4. **Dashboard** — exact API-token spend, cost per website, and number of websites built.

Added mid-build:

5. **Projects** — a place to start a new project, each with a progress bar showing how far from done it is.
6. **Websites** — every finished site deployed to Vercel with its link and a status pill: **gray = Pending → red = Not approved → green = Approved**. A rejected site takes a written note about what's wrong and goes back through the cycle.
7. **Branding** — use the real branding assets (`Branding Assets.zip`), with the **PP& brandmark in the top-left corner**.

## 2. Design direction

| Element | Choice |
|---|---|
| Reference | shadcn/ui — committed single-theme dark ops console |
| Ground | `#09090b` page · `#131316` cards · hairline `rgba(255,255,255,.08)` borders |
| Ink | `#fafafa` primary · `#a1a1aa` secondary · `#85858f` muted |
| Accent | **Brand blue `#3CB4FD`** — sampled from the ampersand in the actual brandmark |
| Status colors | Gray pending · red not-approved · green approved (exactly as specced) |
| Type | **Geist** (UI) + **Geist Mono** (numbers, code, domains) — the Vercel/shadcn pairing |
| Logo | PP& brandmark embedded as a data URI in a white tile, top-left |
| Charts | Validated 3-slot palette (blue/orange/aqua), passed the color-vision-deficiency and contrast checks on the dark surface |

## 3. What was built

### Dashboard
- Stat tiles: **$190.70** API spend (August), **23** websites built, **$8.29** avg cost per website, **5/6** agents active.
- 30-day API-spend area chart with crosshair + tooltip.
- Spend by model (Opus / Sonnet / Haiku donut) and spend by agent (bars).
- **Cost per website** table splitting token cost vs. data-API cost per build.

### Agents
Table columns: agent + role, currently working on, model, data source, spend (Aug), status (Working / Idle / Needs input). Every row opens the editor drawer.

**The editor drawer (4 tabs):**
- **SOP** — the agent's full standard operating procedure, editable in place.
- **Knowledge** — file holder: upload zone plus per-file remove. Files persist per agent.
- **Scripts** — expandable, editable code blocks (e.g. `seo-pull.js`, `harvest.py`).
- **APIs & Model** — model dropdown (Opus 5 / Sonnet 5 / Haiku 4.5 / GPT-5), **data-source dropdown for the one-click Samurai Engine → Semrush SEO data swap**, per-API toggles, and an "Add API" flow.

### The agent roster (demo data)

| Agent | Job | Model | Aug spend |
|---|---|---|---|
| Scout | Lead harvester — scrapes prospect sites for logo, colors, phone, photos (rejects watermarked/stock) | Haiku 4.5 | $12.40 |
| Samurai | SEO data & keywords — top 25 commercial-intent keywords per city, hands Draftsman a keyword map | Opus 5 | $46.75 |
| Draftsman | Site builder — 5-page kit-template site: home + 3 city pages + flagship service page | Sonnet 5 | $84.10 |
| Herald | GBP post writer — monthly Localith-ready batches from each client's cadence page | Sonnet 5 | $22.90 |
| Inspector | QA reviewer — links, forms, phone match, Lighthouse budgets, revision-note verification | Sonnet 5 | $18.35 |
| Shipwright | Vercel deployer — deploys from a clean stage only, writes the URL to the Websites board | Haiku 4.5 | $6.20 |

### Pipeline (GHL / Miro-style canvas)
- Lead intake → Scout → Samurai → Draftsman → Inspector → **Client approval gate** → Shipwright.
- Red dashed feedback loop: *not approved → back to Draftsman*.
- Drag the background to pan, drag nodes to rearrange, zoom controls, fit-to-view on open.
- **+** button on any connection inserts an agent or a blank step between two nodes.
- Click an agent node → same editor drawer. Click a step → rename/delete popover.

### Projects
- **+ New project** modal (business name, URL, niche, target cities) kicks off the pipeline — Scout starts harvesting immediately.
- Each card: progress bar with %, current stage + agent, six-stage tracker (Harvest → SEO → Build → QA → Approval → Deployed), spend so far, revision-cycle badge.

### Websites
- Every deployed site with its `*.vercel.app` link, deploy date, and build cost.
- Status cycle exactly as specced: **Pending (gray)** → **Approve (green)** or **Reject (red)**.
- Rejecting requires a written revision note; the note shows under the row and travels with the site.
- **Send back through pipeline** re-enters the site as a revision-cycle project with the note attached.

## 4. Quality pass

A 17-agent adversarial review workflow (3 reviewers × JS logic / spec coverage / layout, each finding independently verified by a skeptic agent) confirmed **12 real defects, all fixed**:

| # | Finding | Fix |
|---|---|---|
| 1–3 | HTML injection in rejection notes, project names, and step labels (unescaped `innerHTML`) | Added an escape helper at every user-input render sink |
| 4 | Drawer "Save" silently discarded knowledge/scripts/API edits | All drawer edits now persist to agent state |
| 5 | Rejected-site recycle desynced Websites vs. Projects and piled up duplicate cards | Recycled sites leave the board and update (not duplicate) their revision project |
| 6 | Insert-step popover used a stale edge midpoint after dragging a node | Popover closes on any node/zoom interaction |
| 7 | Pipeline default view clipped the last node on 1280–1400 px laptops | Fit-to-content zoom computed from viewport on open |
| 8 | Agent rows, canvas nodes, and dropzone were mouse-only | Keyboard focus + Enter/Space activation + visible focus rings |
| 9 | Muted text (#70707a) failed WCAG contrast on dark surfaces | Lightened to #85858f (≥4.5:1) |
| 10 | Area chart crosshair drifted after resizing while on another tab | Chart re-renders on tab entry; resize guarded |
| 11 | Approve/Reject buttons had no hover feedback (CSS cascade collision) | Explicit hover states |
| 12 | First/last chart axis labels wrong month / clipped | Corrected labels and padding |

Every view was verified with rendered screenshots at 1440 px and 1280 px.

## 5. Files & links

- **Live mockup:** https://claude.ai/code/artifact/4ed8eb38-670a-489c-8e32-4ac517bf6819 (private until shared from the page's share menu)
- **Source:** `pp-agent-hq.html` — single file, no build step; open it in any browser or hand it to the build team as the spec.
- **Deck:** `Agent-HQ-Deck.pptx` — walkthrough presentation of everything above.
- **Branding used:** `Desktop/ALL/Presintation/Branding Assets.zip` → `BRANDMARK TRANSPARENT BG.png`, brand blue `#3CB4FD` sampled from the ampersand.

## 6. Ideas for the next round

- Wire the dashboard numbers to real usage exports (Anthropic API usage + Vercel API).
- Persist agent SOPs/knowledge to real storage; the drawer is already shaped for it.
- Live progress on project cards driven by actual pipeline events.
- Client-facing approval link so customers can approve/reject with notes themselves.
