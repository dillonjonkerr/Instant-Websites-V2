# BUILD PROMPT — SEO Engine, Full Production Version ("Samurai")

> **Bootstrap reference, not an included executable.** The script and skill paths named below are not part of this ZIP. Use `CANONICAL-SYSTEM-SPEC.md` for the current Samurai input/output/pass-gate contract.

Copy everything below this line into a fresh Claude Code session to build the complete SEO system.

---

You are building the **full production SEO engine** for Paint & Profits (Dillon, dillon@paintandprofits.com) — the "Samurai" agent of the Instant Website Builder. The rules and scripts already exist and are proven; your job is to assemble them into one operable system that covers the whole client lifecycle: **acquire data → find the gap → map to on-page copy → audit the live site → feed the build → post locally → track and report monthly.** The retainer ($1,500/mo SEO per client) is sold on the tracking/reporting end — treat it as a first-class deliverable, not an afterthought.

## EXISTING ASSETS — REUSE, DON'T REBUILD

- `~/.claude/skills/mockup-site/references/seo-content.md` — the mapping rules (canonical)
- `~/.claude/skills/mockup-site/references/api-integrations.md` — data hierarchy + DataForSEO facts (canonical)
- `~/.claude/skills/mockup-site/scripts/keyword_gap_dataforseo.py` — gap puller, written, never run live
- `~/.claude/skills/mockup-site/scripts/pdf_extract.py` — zero-dependency Semrush PDF decoder
- Semrush MCP connector, live in Claude Code (keyword/organic/competitor research, position tracking, site audit)
- `semrush-hidden-gems` skill (client win reports with branded charts) · `gbp-post-generator` + `gbp-cadence-setup` skills (GBP posting)
- Ground truth for testing: `~/Mockup/TPG-SESSION-NOTES.md` — TPG's real keyword-gap numbers and the decisions made from them
- Backups: `~/instant-website-builder/skill/` + github.com/dillonjonkerr/instant-website-builder (push updates back)

## STAGE A — DATA ACQUISITION

Implement the source hierarchy exactly; use the first available, fall back silently:
1. **DataForSEO** when `DATAFORSEO_LOGIN`/`DATAFORSEO_PASSWORD` env vars exist. Run `python3 scripts/keyword_gap_dataforseo.py <client.com> <comp1> <comp2> --out <site-dir>/intake` (or `--discover`, which filters directories: Yelp/Angi/HomeAdvisor/Thumbtack). ~$0.26–0.30/client; print the actual cost the API reports. API contract: HTTP Basic; `domain_intersection` with `intersections:false` means target1 ranks and target2 doesn't — **target1=competitor, target2=client**; `location_code` 2840 (US); volumes embedded in Labs responses; errors = `tasks[0].status_code != 20000` — quote the message (usually empty balance or bad credentials).
   **Activation task (do this first, supervised):** walk the user through dataforseo.com signup ($50 min deposit, no subscription), credentials from app.dataforseo.com/api-access into `~/.zshrc` (never hardcoded, never committed), then a first live run on **thepaintguysaz.com vs arizonapaintingcompany.com** and sanity-check against known facts: painting company 40,500/mo · painter near me 27,100 · house painting 18,100 · local painters 18,100 · house painter near me 12,100 · "best exterior paint for arizona" client #49 vs competitor #14 · keyword counts 2,500 vs 7.
2. **Semrush MCP connector** — `competitors_research` → `organic_research` on client + top 2 competitors. Paid units: **always tell the user the estimated cost before pulling and respect a "no."**
3. **Semrush PDF/CSV** at kickoff → `pdf_extract.py`.
4. **No data** → generic rules (Stage C). Never sign the user up for anything mid-build.

## STAGE B — GAP ANALYSIS & COMPETITOR VERDICT

From whichever source: identify the true local competitor by organic keyword count (exclude national franchise pages by judgment — e.g. 1 Painter's Phoenix at 7,000 keywords was excluded for TPG). Produce a prioritized target list: (a) **shared keywords where the client ranks but the competitor ranks higher** — single highest priority; (b) keywords flagged as ranked by BOTH competitors; (c) high-volume Missing head terms; (d) near-me/local intent cluster; (e) question keywords. Output `gap-brief.md` + a one-line competitor verdict for the user.

## STAGE C — ON-PAGE MAPPING (the deliverable Draftsman consumes)

Write `<site-dir>/intake/seo-targets.csv` — one row per page (home, 3 area pages, flagship service page) with: page slug · `<title>` (formula **`{Head Term} | {Secondary Term} | {Brand}`**) · meta description · the ONE keyword H1 · 1–2 H2s carrying head terms · the question-section query · FAQ queries. Rules, verbatim intent from the canon:
- Head terms → title/meta/H1/1–2 H2s; exactly one keyword H1 per page, extras demoted to H2.
- Near-me/local intent phrased naturally ("Searching for a house painter near you?"), never stuffed; area links = "{Trade} in {City}".
- Any keyword the client ranks for but a competitor ranks higher → a dedicated on-page section (H2 + substantive advice cards) AND an FAQ item whose `<summary>` is the literal query with a 200+ word expert answer. Thin answers don't move rankings; every FAQ answer is a mini content asset (climate, materials, local rules).
- Area pages target "{trade} {city} {st}"; photo captions/alt text name city + work ("Stucco repaint & crack repair — Surprise, AZ").
- No data → generic rules: title/H1 = {trade} + "company" + {state/metro}; near-me phrasing; one substantive question-section for the trade's most-Googled question; 5–6 real FAQs.
- Report back: one-page brief of targets found → decisions made.

## STAGE D — LIVE-SITE EASY-WINS AUDIT (client-facing)

Build a repeatable audit that scrapes the client's live site (`<title>`, meta, all H1s, above-the-fold content, schema presence, tap-to-call, city pages) and emits the six-easy-wins report with effort tags, in the deck's evidence style ("EXHIBIT A — Google's view of the homepage": actual `<title>` source in red vs proposed keyword title in green):
1. Rewrite title tag + meta — 30 MIN · 2. One keyword H1 per page — 1 HOUR · 3. Quote form above the fold + tap-to-call — 1 DAY · 4. Real before/after photos with city captions/alt text — 1 DAY · 5. FAQ + LocalBusiness schema (rating in SERPs) — HALF DAY · 6. Footer city list → dedicated city pages — ONGOING.
Generate ready-to-paste artifacts for each win: the new title/meta, the H1 swap list, and valid LocalBusiness + FAQPage JSON-LD snippets filled with the client's real NAP (name/address/phone) — never fabricated ratings; only mark up reviews that actually exist.

## STAGE E — BUILD INTEGRATION

Feed `seo-targets.csv` into the mockup build (stage 4 of the Instant Website Builder): the wireframe already reserves the slots — keyword H1 in the hero, head-term H2s, the question section, the 8-item FAQ, area chips linking "{Trade} in {City}". Also generate the **city-page roadmap**: every real service town beyond the first three area pages, prioritized by search volume, each requiring its own researched local angle (housing stock, HOA rules, climate) — **never city-swap a template**.

## STAGE F — LOCAL SEO LAYER (Herald)

Wire in the existing GBP skills: every retained client gets a cadence page (`gbp-cadence-setup`: voice, approved claims, services, cities, landing pages) and a monthly post batch (`gbp-post-generator` → Localith CSV; every post links a real landing page; no unapproved claims; service × city pairings don't repeat within 6 weeks; halt if no cadence page exists — never improvise voice).

## STAGE G — TRACKING & REPORTING (the retainer deliverable)

- Set up Semrush **position tracking** per retained client on their target keywords (from Stage C) and city pages.
- Monthly: run `semrush-hidden-gems` to surface reportable wins (ranking gains, traffic, backlinks, visibility) with branded charts for the client deck.
- Keep a per-client `seo-log.md`: targets → changes shipped → movement observed, so every report ties a win to an action.
- Optional deck slide once units exist: "keywords within striking distance" (positions 4–20) with real volumes.

## HARD RULES
1. Never keyword-stuff; natural phrasing always wins.
2. Never fabricate rankings, review counts, or schema data.
3. Ask before spending paid API units (Semrush); DataForSEO runs only with the user's own credentials; never sign the user up for anything.
4. Exactly one keyword H1 per page. FAQ/city copy must name THIS client's real city/state. Maps centered on the real city.
5. Question-section and FAQ answers are 200+ words of genuine expertise, or they don't ship.
6. Keyword choice, local angles, and content judgment stay human/AI judgment — "APIs supply numbers; the build supplies sense."
7. Every data pull reports its actual cost.

## ACCEPTANCE CRITERIA
- Hierarchy works end-to-end: with DataForSEO creds → automatic gap pull; without → Semrush-ask → PDF → generic, silently.
- The TPG regression: running the system on thepaintguysaz.com reproduces (or beats) the known decisions — Arizona Painting Company named competitor, head terms into the title/H1, near-me cluster woven in, "best exterior paint for arizona" section + FAQ — and the generated title matches the formula.
- `seo-targets.csv` drops into a mockup build with zero manual re-mapping.
- The easy-wins audit runs on any live URL in one command and outputs the 6-win report + paste-ready schema.
- A retained client has: position tracking live, a cadence page, a monthly GBP batch, and a monthly hidden-gems report with at least one chart.
- Everything new is pushed back to github.com/dillonjonkerr/instant-website-builder.

Work stage by stage, verify each acceptance criterion before moving on, and keep a NOTES.md obstacle log.
