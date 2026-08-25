# SEO Engine — The Reusable System

> **Specialist reference.** Use this file for SEO reasoning and mapping details. `CANONICAL-SYSTEM-SPEC.md` controls the current provider order, gate ownership, evidence requirements and production workflow.

**Paint & Profits · compiled August 25, 2026**
This is a tool, not a project. It runs the same way for every client — Peach Painting today, any painter, roofer, or contractor tomorrow. Nothing in here belongs to one client; real client names appear only as clearly-labeled examples.

---

## 1. What this is

The SEO engine is stage 3 of the Instant Website Builder. For **every client**, it does the same five things:

1. **Pull keyword data** for {Client} and their real competitors (cheapest available source, ~$0.26/client when automated).
2. **Find the gap** — which searches {Client}'s market is winning that {Client} isn't — and name the true competitor by the numbers.
3. **Map the winning terms into {Client}'s NEW website** — titles, H1s, sections, FAQs, area pages — before the copy is written.
4. **Generate {Client}'s SEO pitch** — their new website side-by-side with their current live website, plus easy wins they can ship immediately.
5. **Track and report monthly** once they're on the retainer.

Standing principle from the skill: **"APIs supply numbers; the build supplies sense"** — keyword choice, local angles, and content judgment are never automated away.

## 2. The system files (the tool itself)

```
~/.claude/skills/mockup-site/
├── references/seo-content.md          ← the mapping rules: keyword data → page copy
├── references/api-integrations.md     ← the data-source hierarchy + DataForSEO setup/costs
├── scripts/keyword_gap_dataforseo.py  ← automated keyword-gap pull (~$0.26/client)
└── scripts/pdf_extract.py             ← zero-dependency Semrush PDF decoder
```

Canonical backup of all four: `~/instant-website-builder/skill/` + github.com/dillonjonkerr/instant-website-builder.

Also part of the engine, already wired into Claude Code:
- **Semrush MCP connector** — live keyword research, organic research, competitor gap, position tracking, site audit
- **`semrush-hidden-gems` skill** — monthly client win reports with branded charts
- **`gbp-post-generator` + `gbp-cadence-setup` skills** — Google Business Profile posting per client (local SEO)

## 3. Step 1 — Pull keyword data (source hierarchy, first available wins)

1. **DataForSEO** (`scripts/keyword_gap_dataforseo.py`) — available when `DATAFORSEO_LOGIN`/`DATAFORSEO_PASSWORD` env vars exist. ~$0.26–0.30 per client; $50 deposit ≈ 190 clients.
   ```bash
   python3 scripts/keyword_gap_dataforseo.py {client.com} {comp1} {comp2} --out <site-dir>/intake
   python3 scripts/keyword_gap_dataforseo.py {client.com} --discover --out <site-dir>/intake
   ```
   Outputs `gap.json` + `gap-brief.md` per client; `--discover` auto-finds competitors and filters directories (Yelp/Angi/HomeAdvisor/Thumbtack). API contract: HTTP Basic; `domain_intersection` with `intersections:false` = target1 ranks, target2 doesn't → **target1=competitor, target2=client**; `location_code` 2840 = US; errors at `tasks[0].status_code != 20000`.
2. **Semrush MCP connector** — `competitors_research` → `organic_research`. Costs paid units: tell the user before pulling, respect a "no."
3. **Semrush PDF/CSV** supplied at kickoff → `pdf_extract.py`.
4. **No data** → the generic local-service rules in §5 (they hold for every trade).

Rule: if credentials aren't present, fall back silently — never sign the user up or push a plan mid-build.

## 4. Step 2 — Read the gap (same analysis for every client)

- **Organic keyword counts per domain** → who {Client}'s real competitor is and how far behind they are. Reported in one line. (Exclude national franchise pages by judgment.)
- **Missing/Weak keyword lists with volumes** → the content targets.
- **Shared keywords with positions** → any keyword where {Client} already ranks but a competitor ranks higher is the **single highest-priority target** — they're on the board, better content can move them.

## 5. Step 3 — Map targets into {Client}'s new website

- **Head terms** (highest volume) → `<title>`, meta, H1, 1–2 H2s. Title formula: **`{Head Term} | {Secondary Term} | {Brand}`**. Exactly one keyword H1 per page.
- **Near-me / local intent** → phrased naturally ("Searching for a house painter near you?"), never stuffed. Area links always read "{Trade} in {City}".
- **Question keywords / anything {Client} already ranks for** → a dedicated on-page section PLUS an FAQ item whose `<summary>` is the literal search query, answered with 200+ words of real expertise. Thin answers don't move rankings; every FAQ answer is a mini content asset.
- **The 5-page architecture is itself the SEO play**: home carries the head terms; 3 area pages target "{trade} {city} {st}" with genuinely different researched local angles (never city-swapped); the flagship service page owns the money service.
- Photo captions/alt text name city + work ("{Service} — {City}, {ST}"). FAQ copy must name {Client}'s real city/state. Map embed centered on {Client}'s real city.

**Generic rules when there's no keyword data** (every trade): title/H1 = {trade} + "company" + {state/metro} · near-me phrasing in hero and areas · area pages target "{trade} {city} {st}" · one substantive question-section on the trade's most-Googled question ("best exterior paint for {state}", "how much does a roof replacement cost in {metro}") · FAQ of 5–6 real questions with expert answers.

## 6. Step 4 — {Client}'s SEO pitch (generated fresh for every client)

**The pitch always compares {Client}'s NEW website — the one we just built for them — against {Client}'s own current live site.** If the client is Peach Painting, the deck shows Peach Painting's new site vs peachpainting.com. Never another client's site, never a stock example.

Per-client inputs: the finished mockup + its `assets/style.css` (the deck is skinned in {Client}'s own brand tokens) and {Client}'s live domain. Evidence gathered fresh each time: scrape their live `<title>`/meta/H1s; headless-Chrome hero shots of both sites; full-page filmstrips of both sites; section counts.

The repeatable 8-slide structure:
1. Title — "PAINT & PROFITS × {CLIENT}"
2. "The first 3 seconds decide the lead" — their live hero vs their new hero
3. What's holding {Client}'s current site back — 5 findings + **"Exhibit A — Google's view"**: their actual `<title>` source vs the proposed keyword title
4. Side-by-side scorecard (title tag, H1, lead capture, proof, depth, local targeting)
5. Full-page filmstrips — "{N} thin page(s) today → 12+ conversion & SEO sections"
6. What the new build adds — 6 cards from THEIR new site
7. **The easy wins** — six fixes shippable on {Client}'s live site now, with effort tags: title tag + meta (30 MIN) · one keyword H1 per page (1 HOUR) · above-fold quote form + tap-to-call (1 DAY) · real before/afters with city captions (1 DAY) · FAQ + LocalBusiness schema (HALF DAY) · city pages (ONGOING)
8. Two-track next steps — easy wins week 1, new site live by week 4, then measure

Output: `{Client}-Website-Redesign.html` — a single self-contained HTML slideshow (base64 screenshots, arrow-key/click navigation, prints one slide per page); `.pptx` optional.

## 7. Step 5 — Track and report (the $1,500/mo retainer loop)

Per retained client: Semrush **position tracking** on their target keywords and city pages · a **GBP cadence page** + monthly post batch (`gbp-cadence-setup` / `gbp-post-generator` → Localith CSV) · a monthly **hidden-gems report** (`semrush-hidden-gems`: ranking gains, traffic, backlinks, branded charts for the client deck) · a per-client `seo-log.md` tying every win to the action that caused it.

## 8. Per-client output checklist

Every client engagement produces, in their own folder (`~/Mockups/{client-slug}/`):

- [ ] `intake/gap-brief.md` — keyword gap + competitor verdict (or "generic rules applied" note)
- [ ] `intake/seo-targets` — targets → page mapping (title/meta/H1/H2s/question section/FAQs per page)
- [ ] The 5-page site with targets wired in
- [ ] `{Client}-Website-Redesign.html` — their pitch deck, their sites, their brand
- [ ] On retainer: position tracking + GBP cadence page + monthly hidden-gems report

## 9. Hard rules (every client, every time)

1. Never keyword-stuff; natural phrasing always wins.
2. Never fabricate rankings, review counts, or schema data.
3. Ask before spending paid Semrush units; DataForSEO only with the user's own credentials.
4. One keyword H1 per page. Real city/state in FAQ and map, always {Client}'s own.
5. Question sections and FAQ answers are 200+ words of genuine expertise, or they don't ship.
6. Every data pull reports its actual cost.

## 10. Appendix — past runs (proof, not templates)

**TPG Paints & Stains** — the first full run and the regression test for the tooling (only client with a live data pull so far). Semrush Keyword Gap PDF decoded by `pdf_extract.py`; competitor verdict: Arizona Painting Company (2,500 keywords vs 7); head terms "painting company" 40,500/mo + "house painting" 18,100/mo into title/H1/H2s; near-me cluster (27,100 / 18,100 / 12,100) woven through; "best exterior paint for arizona" (client #49 vs #14) → dedicated section + FAQ. Resulting title: "Arizona House Painting Company | Local Painters Near You | TPG Paints & Stains" vs their live `<title>TPG</title>`. Full record: `~/Mockup/TPG-SESSION-NOTES.md`. Use these numbers to sanity-check the first live DataForSEO run.

**Emery Lane Homes** — the no-data path, proving the generic rules: "custom home builders Phoenix" / "custom home builder in {city} AZ" titles/H1s + a cost-drivers section and FAQ targeting "how much does it cost to build a custom home in Phoenix". Notes: `~/Mockups/emery-lane-homes/intake/NOTES.md`.

## 11. Status & what's left to switch on

- **DataForSEO** — script written, never run live. Activate once (account + $50 deposit + env vars in `~/.zshrc`), then a supervised first pull sanity-checked against the TPG numbers above. From then on every client's gap pull is automatic.
- **Semrush units** — were empty as of Aug 13, 2026 (top up at semrush.com/mcp-access); until topped up, the connector path and the "striking distance" deck slide are unavailable.
- **The retainer loop** (position tracking + monthly reporting) — the ingredients exist, the loop isn't stood up for any client yet.
- Surfer SEO — researched, rejected ($299/mo), deliberately out of the system.

## 12. Companion file

**`SEO-BUILD-PROMPT.md`** — the self-contained prompt to build the production version of this engine.
