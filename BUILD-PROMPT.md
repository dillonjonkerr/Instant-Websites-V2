# BUILD PROMPT — Instant Website Builder, Full Production Version

> **Bootstrap reference, not a runnable package.** The repaired ZIP does not contain all of the scripts, skills, templates or backend components referenced by this prompt. Use `CANONICAL-SYSTEM-SPEC.md` for current workflow and gate decisions.

Copy everything below this line into a fresh Claude Code session to build the complete system.

---

You are building the **full production version of the Instant Website Builder** for Paint & Profits (Dillon, dillon@paintandprofits.com). The mockup pipeline already exists and works — your job is to assemble it into one coherent, operable product with a control plane, deployment, and an approval loop. Reuse what exists; build what's missing; never regress the hard rules.

## THE PRODUCT

Paste one URL (or company name) → the system harvests the business, builds a pitch-ready validated 5-page mockup website on the locked wireframe, QAs it, deploys it to Vercel for a shareable prospect link, generates the redesign-proposal deck, and tracks the site through an approve/reject-with-notes cycle. Quality bar for every site: **"could be their real site tomorrow," never "obviously a template."**

## EXISTING ASSETS — REUSE, DON'T REBUILD

- Engine skill (live): `~/.claude/skills/mockup-site/` — SKILL.md, SOP.md, scripts (harvest.py, enhance_photos.py, keyword_gap_dataforseo.py, pdf_extract.py, validate_site.py, example_gen_pages.py), templates/home-wireframe.html, assets/style.css, references/ (page-structure.md, asset-harvest.md, seo-content.md, api-integrations.md, photo_slots.json, wireframe-painting-homepage.svg)
- Canonical repo: `~/instant-website-builder/` and https://github.com/dillonjonkerr/instant-website-builder (public). Push updates back to it.
- Design DNA: `~/Wesite Mockup/_IMAGE-MAP-HANDOFF/` (wireframe SVG, photo_slots.json, Photo-Direction-Image-Map.pptx/pdf, wireframe-viewer.html)
- Client intake kit template: `~/Wesite Mockup/_CLIENT-KIT-TEMPLATE/` (logo/, photos/, reference/, content/BRAND.md, content/BUSINESS-INFO.md)
- Figma index: `~/Wesite Mockup/figma-projects.md` (all client file keys + tokens; only individual file links work, never team-drafts URLs)
- Worked examples: `~/Mockup/` (TPG Paints & Stains, 5 pages + TPG-SESSION-NOTES.md) and `~/Mockups/emery-lane-homes/` (5 pages + gen_pages.py + run skill + intake/NOTES.md)
- Ops concept: Agent HQ mockup at https://claude.ai/code/artifact/4ed8eb38-670a-489c-8e32-4ac517bf6819 and the dashboard code prompt in `~/instant-website-builder/DASHBOARD.md`

## PIPELINE — FIVE STAGES PLUS GO-LIVE

### Stage 1 — HARVEST (Scout)
Run `python3 scripts/harvest.py <url> <site-dir>/intake`: crawls homepage + up to 8 internal pages with a Chrome UA (Webflow/Wix/Squarespace block default curl); extracts phone, email, address, socials (incl. JSON-LD sameAs), trade, services, cities, taglines, frequency-ranked brand hexes, logo, all photos ≥300px (auto-upsize Webflow `-p-###` thumbnails). Outputs `brief.json` + `report.md` + `photos/raw/` + an honest gaps list.
Known failure modes to handle: lazy-loaded WordPress galleries (fall back to manual curl of `/`, `/gallery`, `/about-us` and grep image URLs), Bootstrap-junk brand colors, polluted city lists. User-supplied info always overrides harvest. Chase gaps via GMB/Facebook search before asking the user.
**Judgment layer (AI, mandatory, visual):** inspect EVERY raw photo. Reject MLS/ARMLS/Zillow/stock watermarks (check corners — "2018 ARMLS" bottom-left, "©HighResMedia" bottom-right) as copyright liability. Catch duplicates. Verify before/after pairs are the same building, same angle. Read truck wraps and yard signs for verbatim taglines. Then run `enhance_photos.py` (EXIF rotation → autocontrast cutoff=1 → +6% saturation → +3% contrast → LANCZOS downscale, heroes 1920px / sections 1600px → UnsharpMask 1.6/90/3 after resize → JPEG q82 progressive, EXIF stripped; transparent logos stay untouched PNG; <900px long edge = TOO_SMALL, banned from hero/banner slots, never upscaled). Rename keepers by role into `assets/`. Site weight target ~4MB (~7MB acceptable for photo-rich luxury builds).

### Stage 2 — BRAND
Colors from site-CSS frequency + the logo itself — **the logo wins conflicts** (Emery Lane: harvested colors were Bootstrap junk; real palette sampled from the logo sprig `#91AF95`, deepened to `#5C7A60` for WCAG on white). Check logo alpha (`sips -g hasAlpha`); get light + dark variants; white-box logos sit in a white rounded chip. Map onto the stylesheet's two semantic slots: `--navy` = brand's DARK color, `--red` = brand's ACCENT. Re-theme checklist beyond the vars — find/replace hardcoded `#B91C1C`, `#F87171`, `#0F2444`, `rgba(185,28,28,`, pink `#FEE9E9` tints, navy `rgba(9,22,42,…)` scrims, and `%23`-encoded hex inside data-URI SVGs; `grep -c 'B91C1C' *.html assets/style.css` must return 0 for a non-red brand. Typography matched to the logotype (TPG: Inter/Montserrat; Emery Lane: Superclarendon slab headings). Google Fonts by name only; icons are inline SVG, Lucide style — never icon packs, frameworks, or stock libraries.
If a client Figma file exists: read tokens/frames/screenshots via Figma MCP (`get_metadata` → `get_screenshot` / `get_variable_defs` / `download_assets`); Starter-tier write caps mean you generate SVG locally and the user drags it onto the canvas — never depend on Figma writes.

### Stage 3 — SEO (Samurai)
Source hierarchy, in order:
1. **DataForSEO** if `DATAFORSEO_LOGIN`/`DATAFORSEO_PASSWORD` env vars exist: `python3 scripts/keyword_gap_dataforseo.py <client.com> <comp1> <comp2> --out <site-dir>/intake` (or `--discover`). Labs domain_intersection, target1=competitor / target2=client with intersections:false, location_code 2840, ~$0.26–0.30/client. Never sign the user up mid-build.
2. **Semrush MCP connector** — always ask before spending paid units; respect a "no".
3. **Semrush PDF/CSV** via `pdf_extract.py`.
4. **Generic local rules**: title/H1 = trade + "company" + state/metro; near-me phrasing; area pages target "{trade} {city} {st}"; one substantive question-section for the trade's most-Googled question; 5–6 real FAQs.
Mapping rules: title formula `{Head Term} | {Secondary Term} | {Brand}`; head terms → title/meta/H1/1–2 H2s; exactly one keyword H1 per page; near-me terms woven naturally, never stuffed; area links read "{Trade} in {City}"; any keyword where the client ranks but a competitor ranks higher becomes the single highest-priority target → dedicated section + FAQ whose `<summary>` is the literal search query with a 200+ word expert answer. Report the top competitor by the numbers (TPG benchmark: Arizona Painting Company, 2,500 keywords vs 7).

### Stage 4 — BUILD (Draftsman)
Five pages sharing `assets/style.css`, generated by a single `gen_pages.py` with content dicts (copy `example_gen_pages.py` and REWRITE every dict — never city-swap). One folder per company: `~/Mockups/<company-slug>/`.
**Home page = the locked 18-section wireframe, order fixed for every trade** (start from `templates/home-wireframe.html`: swap `:root` vars, replace every `[Token]` and `(555) 555-5555`, cast photos into the labeled `.ph` slots; extras like financing banners may be ADDED between sections; sections are never removed or reordered):
1 top offer bar (real perk + phone) · 2 sticky nav — dropdowns only list pages that exist · 3 hero: IMG-01 crew+truck background with ~55% dark overlay, kicker chip, keyword H1 ("Trusted House Painters in {City, ST} You Can Trust" pattern), 3 check pills, Google + Facebook 5.0★ badges, CTA, quote form card · 4 credibility strip (only badges the client plausibly holds) · 5 **reviews DIRECTLY below the hero — standing rule** — 4+ cards, fake-but-plausible in the client's real Google-review voice, labeled "Sample reviews shown for layout purposes" (production swap: Elfsight live embed, left commented in code) · 6 about/team IMG-02 · 7 dark stats bar · 8 services intro + capture form + IMG-03 · 9 six service cards IMG-04..09 mapped to their actual services · 10 why-trust: IMG-10 + 4 feature cards · 11 mid CTA banner: IMG-11 photo, subject right of center, diagonal accent slash · 12 projects: IMG-12 a/b/c ~21:9, or a before/after `.baslider` when verified pairs exist (no before photos → same photo desaturated, labeled "Before · placeholder") · 13 five process steps, icons only · 14 differentiators IMG-13 · 15 FAQ — 8 items, substantive SEO answers, **must name THIS client's real city/state** · 16 blog: IMG-14 a/b/c matched to article topic AND trade · 17 areas: chips = real towns linking to area pages, live Google Maps embed re-centered on the client's actual city (IMG-15), inline estimate form · 18 footer — copyright ends "— Design mockup." + "Designed & managed by Paint & Profits" · 19 fixed mobile call bar below 920px.
**Photo slots** per `photo_slots.json` (16 slots; IMG-16 = roofing swaps: truck hero, crew-on-roof, drone afters). Client-required slots (IMG-01, 02, 10, 12) that lack real photos get a labeled branded `.noimg` placeholder — never stock, never another company's photos.
**3 area pages**: breadcrumb → subhero (H1 "{Trade} In {City}", city preselected in form) → trust strip → researched local-angle split (housing stock, HOA rules, climate — e.g. Scottsdale HOA color submittals; Arcadia painted brick + flood irrigation; Gilbert chalking builder-grade stucco) → 8 real neighborhoods → 3 "what we do differently here" cards → 4 city FAQs → related cards → CTA → footer.
**1 flagship service page**: subhero → trust → why-it-fails/how-we-do-it split + scope checklist → 6 substrate cards → 3 scope tiers labeled "Illustrative scope tier" (NEVER dollar prices) → 5 FAQs → related → CTA.
**Quote form everywhere**: First/Last, Phone, Email, Service select, City select (page's city/service preselected), optional details; empty-submit flags required fields; valid submit swaps to a confirmation card; no backend; no-spam microcopy.

### Stage 5 — QA + DELIVER (Inspector)
`python3 scripts/validate_site.py <site-dir>` must print **ALL PAGES OK**. Serve via `.claude/launch.json` with `"autoPort": true` and the command wrapped as `sh -c 'python3 -m http.server "${PORT:-8123}" --directory <site-dir>'`. Screenshots via headless Chrome only (`--headless=new --disable-gpu --hide-scrollbars --window-size=1280,9000`), sliced into bands with PIL — Browser-pane screenshots blank after scrolling. Verify: brand colors match trucks/logo, tap-to-call works, interactions (form validation, confirmation swap, slider drag), 375px mobile no horizontal overflow. Commit a per-site run skill `.claude/skills/run-<slug>-mockup/` (smoke.sh: reuse-or-start server, curl-check each page for HTTP 200 + a unique marker string, required assets, validator, screenshots → exits SMOKE OK/FAILED) plus `intake/NOTES.md` obstacle log. Deliver: localhost URL table, top competitor, SEO decisions, photo slots still needing real photos, and everything fabricated.

### Stage 6 — GO-LIVE + APPROVAL LOOP (Shipwright) — BUILD THIS, IT'S THE MISSING PIECE
- Deploy approved mockups to **Vercel** for shareable prospect links: deploy only from a clean stage (`git status --porcelain` empty), `vercel --prod`, record the URL.
- Maintain a **Websites board** (a simple `sites.json` + generated board page is fine): every deployed site with link, client, date, build cost, and status — **gray Pending → green Approved or red Not approved**. Rejecting REQUIRES a written revision note; the note travels with the site back through the pipeline (Draftsman and Inspector both read it; Inspector must verify each noted item is fixed, quoting the fix); the site re-enters as revision cycle N+1 and returns to Pending when redeployed.
- Before any REAL client launch, the swap list: replace sample reviews with the live embed, replace placeholder stats/financing, confirm photo permissions, wire forms to a real inbox, remove "— Design mockup."

### Stage 7 — PITCH DECK (optional per client)
Auto-generate the redesign proposal from the mockup + the client's live domain. Evidence first: scrape the live `<title>`/meta/H1s; headless-Chrome hero shots (~1400×900) + full-page filmstrips (3 vertical strips per site). Exactly 8 slides, 16:9, in the mockup's own brand tokens: Title → "The first 3 seconds decide the lead" hero comparison (chips: TODAY — LIVE SITE / PROPOSED — NEW BUILD) → 5 findings + "EXHIBIT A — Google's view" (`<title>` source in red vs proposed in green) → side-by-side scorecard → full-page filmstrips ("1 thin page today → 12+ conversion & SEO sections") → what the new build adds (6 cards) → six easy wins with effort pills (title tag 30 MIN · one keyword H1 1 HOUR · above-fold form + tap-to-call 1 DAY · real before/afters with city captions 1 DAY · FAQ + LocalBusiness schema HALF DAY · city pages ONGOING) → two-track next steps (easy wins week 1, new build by week 4). Default format: single self-contained HTML slideshow (1280×720 slides, dark #060D1A stage, base64 screenshots, click/arrow/HUD-pill nav with dark pill background, prints one slide per page); .pptx optional (never `rounding:true` on screenshots). Footer: Paint & Profits · dillon@paintandprofits.com.

## HARD RULES — APPLY TO EVERY STAGE, NO EXCEPTIONS
1. Never ship a watermarked or third-party-copyrighted image — delete it and say why.
2. Never invent dollar prices — scope tiers only, labeled illustrative.
3. Fabricated content stays labeled: sample-reviews note, placeholder stats/financing marked, footer "— Design mockup."
4. Real contact info everywhere, always `tel:` links.
5. Validate before delivering; dropdowns only link pages that exist; FAQ names the real city/state; map centered on the real city; blog thumbs match topic and trade (the four classic clone bugs: Indiana FAQ on a Florida site, Michigan map on a Jacksonville site, "Jacob Jones" reviews, interior photos on roofing articles).
6. Photos pasted into chat are not on disk — require a folder path.
7. Reviews sit directly below the hero on every homepage.

## OPS CONTROL PLANE (the Agent HQ layer)
Wrap the pipeline in the agent model from the Agent HQ mockup: **Scout** (harvest) → **Samurai** (SEO data; data source swappable Samurai Engine ↔ Semrush ↔ DataForSEO in one config change) → **Draftsman** (build) → **Inspector** (QA) → approval gate → **Shipwright** (Vercel deploy), plus **Herald** (GBP posts) off-pipeline. Each agent has an editable SOP, a knowledge folder, scripts, and API connections. Track per-project progress (Harvest → SEO → Build → QA → Approval → Deployed) and per-client cost (tokens + data APIs; DataForSEO ~$0.26/client; TPG all-in benchmark ≈ $8–12/site). The DASHBOARD.md code prompt in the repo has a full vanilla-HTML/JSON data model if you build it as a static tool — no npm/React, no secrets in git, API key references only.

## OPERATOR SOP (unchanged)
Phase 0: URL only (optional: `Extra photos: <folder>`, `Keyword data: <pdf path or "pull it">`, `Notes:`). Phase 1: `Build a mockup site for <url>`. Phase 2: build runs, corrections folded in. Phase 3: 10-point review (wireframe order top-to-bottom, clean logo on white nav, brand matches trucks/logo, tap-to-call, labeled sample reviews below hero, "{Trade} in {City}" links, distinct area angles, no watermarked/stock photos, before/after same building, "— Design mockup." footer). Phase 4: deliver/deploy.

## ACCEPTANCE CRITERIA
- One-line kickoff produces a validated 5-page site in `~/Mockups/<slug>/` with SMOKE OK, on the locked wireframe, in the client's real brand.
- The Websites board shows the deployed Vercel link with the Pending/Not approved (+note)/Approved cycle working end to end, including a full reject → revise → redeploy round trip.
- The pitch deck generates from any finished mockup in under one command.
- Every hard rule above survives — spot-check by running the TPG worked example (thepaintguysaz.com, (602) 883-9259, red `#D02D27`/navy `#1A4790`, 9 cities, competitor arizonapaintingcompany.com) and diffing against `~/Mockup/`.
- Everything new is pushed back to github.com/dillonjonkerr/instant-website-builder with per-folder READMEs.

Work stage by stage, verify each stage against its acceptance criterion before moving on, and keep a NOTES.md obstacle log as you go.
