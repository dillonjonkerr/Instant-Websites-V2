# Instant Website Builder — The Full Record

> **Historical reconstruction.** This file preserves the earlier product record. When it conflicts with the repaired dashboard or `CANONICAL-SYSTEM-SPEC.md`, the canonical spec wins. Several executable paths mentioned below are not present in this ZIP.

**Paint & Profits · compiled August 25, 2026**
Reconstructed from all eight sessions in the Instant Website Builder category: Main (INSTANT WEBSITE + fork), Presentation, Painting/Roofing Design Wireframes, Website Design Assets for Claude, Emerly Lane V2 (+ fork), and Emerlane Homes — plus the four surviving folders on disk.

---

## 1. What the Instant Website Builder is

**Paste one URL into Claude Code → get a pitch-ready, validated 5-page mockup website for a local service business** (painter, roofer, HVAC, any contractor) that looks like the company built it themselves — their real logo, photos, taglines, brand colors, and cities. Quality bar: *"could be their real site tomorrow," not "obviously a template."*

The engine is the **`mockup-site` Claude Code skill**, backed by a locked 18-section homepage wireframe, a 16-slot photo specification, an automated URL harvester, a photo-enhancement pass, a keyword-gap SEO layer, a validator, and an operator SOP. One line kicks off a build:

```
Build a mockup site for <url>
```

Business context: Paint & Profits sells ~$5,000 sites + $1,500/mo SEO to painting/roofing contractors. Mockups are the pitch weapon; the presentation layer turns each mockup into a redesign proposal deck.

## 2. Where everything lives

| Asset | Location |
|---|---|
| **The engine** (mockup-site skill, live install) | `~/.claude/skills/mockup-site/` |
| **Canonical backup / source of truth** | `~/instant-website-builder/` + public repo **github.com/dillonjonkerr/instant-website-builder** |
| Design DNA (wireframe SVG, photo_slots.json, Photo Direction deck) | `~/instant-website-builder/wireframe-handoff/` and `~/Wesite Mockup/_IMAGE-MAP-HANDOFF/` |
| Wireframe viewer (offline) | `Desktop/Instant Websites/WireFrames/wireframe-viewer.html` |
| TPG worked example (5-page build + session notes) | `~/Mockup/` and `~/instant-website-builder/examples/tpg-paints-and-stains/` |
| Emery Lane Homes build (5 pages + run skill + notes) | `~/Mockups/emery-lane-homes/` |
| Client intake kit template | `~/Wesite Mockup/_CLIENT-KIT-TEMPLATE/` |
| Figma project index (all client files + tokens) | `~/Wesite Mockup/figma-projects.md` |
| Handoff artifact (wireframe + spec cards, branded) | https://claude.ai/code/artifact/aa1a75ee-b2be-4a32-9882-cbf5df8ac1c1 |
| Standalone wireframe viewer (no login) | https://claude.ai/code/artifact/ff83bac0-4d71-4774-9840-03476c463678 |
| Agent HQ ops-dashboard mockup (Aug 24 session) | https://claude.ai/code/artifact/4ed8eb38-670a-489c-8e32-4ac517bf6819 |

Client Figma files (individual file links only — team-drafts URLs can't be read): Legacy Painting `zyttDFTewYOvMzhbzItqzt` (Home node 1:8) · ACS Roofers v1 `pOV3XNTWRFKf8Kjuuz90fW` · ACS Roofers v2 `exmYN5nwtdMCPX3iANbU1L` · Pro Vision Painting `MYH23DqAN7b5vZfvVsIa37` · Superior Roofing `IYW1F9Y4XoQpQaFA6OdYPj` · internal Wireframe + Image Map `Tpyj7WTuy0wruJi301MFTY`.

## 3. The story, chat by chat

### 3.1 Emerly Lane V2 — the first TPG landing page
Dillon supplied three saveweb2zip archives (custompainting-inc.com, elitepaintcompany.com, thepaintguysaz.com) plus a business brief for TPG Paints & Stains. Claude reverse-engineered the shared "lead-gen formula" (hero + quote form card, trust strip, services, before/afters, process, testimonials, areas, FAQ, CTA), frequency-counted hex codes in TPG's own site to find the real brand (red `#d02d27` ×41, navy `#1a4790` ×21), pulled the real logo and 13 photos, and shipped a single self-contained `index.html` (~35KB + images) in Montserrat with the Elite Paint quote-form field set. Sample testimonials labeled, footer marked "Design mockup — not a live website." *(The output folder `Desktop/tpg-paints-mockup/` later went missing in a folder reorganization; the HTML remains recoverable from the transcript.)*

### 3.2 Main — INSTANT WEBSITE: the 5-page TPG build becomes the system
The flagship chat. Built the full TPG mockup (home + Scottsdale/Arcadia/Gilbert area pages + exterior-painting service page) with real scraped assets — including reading taglines off truck wraps ("Best in the West — Better Than the Rest") and rejecting 4 ARMLS/MLS-watermarked photos. A hand-written zero-dependency PDF extractor decoded a Semrush Keyword Gap report and drove the SEO rewrite: "painting company" (40,500/mo) and "house painting" (18,100/mo) into title/H1/H2s; a dedicated section + FAQ for "best exterior paint for arizona" (TPG #49 vs Arizona Painting Company #14 — top competitor, 2,500 keywords vs TPG's 7).

Then the generalization: everything packaged into the **`mockup-site` skill** (SKILL.md playbook, SOP.md, re-themable style.css with semantic `--navy`/`--red` slots, validator, PDF extractor, worked-example generator, reference docs). **`harvest.py`** made intake one line: crawls homepage + up to 8 internal pages → `brief.json`, `report.md`, `photos/raw/`, honest gaps list. Dillon declared his wireframe the **permanent homepage blueprint** — 18-section order fixed forever, colors re-themable, extras addable between sections but never removed/reordered — and Claude built `templates/home-wireframe.html` from it. SEO APIs were researched: Surfer rejected ($299/mo), **DataForSEO won** (~$0.26/client keyword gap, `keyword_gap_dataforseo.py`). Everything was pushed to the public GitHub repo.

### 3.3 Presentation — the pitch deck layer
Turned the TPG mockup into a client-facing sales deck: live site vs. redesign, side by side. Key evidence style: "Exhibit A — Google's view of the homepage" showing the live site's actual `<title>TPG</title>` against the proposed keyword title. Fixed 8-slide structure (Title → 3-second hero comparison → 5 findings + Exhibit A → scorecard table → full-page filmstrips "1 thin page vs 12+ sections" → what the new build adds → **six easy wins with effort tags** (title tag 30 MIN → city pages ONGOING) → two-track next steps). Delivered first as `.pptx`, rebuilt on request as a **single self-contained HTML slideshow** (`Desktop/TPG-Website-Redesign.html`, 1280×720 slides on a dark stage, base64 screenshots, arrow-key/click navigation) — the format Dillon chose to keep.

### 3.4 Painting/Roofing Design Wireframes — the design DNA
Analyzed all five client Figma mockups (screenshotted full pages, sliced with PIL, read strip by strip — frame names were useless), used Legacy Painting (17 pages) as flagship, and produced the developer handoff package: **`photo_slots.json`** (single source of truth for 16 photo slots), the **annotated wireframe SVG** (2020×8572, 18 sections, hatched photo boxes, red IMG tags, spec rail), the **16-slide Photo Direction PPTX/PDF** (one slide per slot: shot, specs, do/don't, sourcing), an offline HTML viewer, and two published artifacts. Also caught four real clone-template bugs that became the standing QA checklist: Indiana FAQ on a Florida site, Michigan map on a Jacksonville site, "Jacob Jones" lorem reviews, interior photos on roofing blog articles. Figma Starter-tier write caps forced the permanent workaround: generate SVG locally, drag onto the Figma canvas by hand.

### 3.5 Website Design Assets for Claude — the intake system
Answered "what do I need to download for Claude?" with: almost nothing. Claude reads Figma directly (tokens, frames, screenshots, asset exports), Google Fonts load by name, icons are inline SVG (Lucide style) — never icon packs, templates, or stock libraries. Produced the **`_CLIENT-KIT-TEMPLATE/`** (logo/, purpose-named photos/, reference/, content/BRAND.md + BUSINESS-INFO.md), the **`figma-projects.md`** index, and **`enhance_photos.py`** — the automatic photo-quality pass wired into the skill (EXIF rotation, auto-levels, +6% saturation, +3% contrast, LANCZOS downscale — heroes 1920px, sections 1600px — post-resize unsharp, EXIF-stripped JPEG q82; transparent logos untouched; <900px long edge flagged TOO_SMALL and banned from hero/banner slots, never upscaled). Proven on TPG's hero: 2.7MB → 390KB.

### 3.6 Emerlane Homes — the repeatability proof
`/mockup-site` run on emerylanehomes.com (luxury design-build, Phoenix): harvester found 0 photos (lazy-loaded WordPress gallery) and junk Bootstrap colors — the judgment layer recovered both (manual curl with browser UA; palette sampled from the logo sprig: sage `#91AF95` deepened to `#5C7A60` for WCAG). 31 of 35 photos kept (4 MLS-watermarked rejected), 5 pages generated by `gen_pages.py`, re-themed with documented traps (pink tints, navy scrims, `%23`-encoded hex in data-URI SVGs, a `.sec-navy h3` white-on-white bug). Left behind a committed **run skill** (`smoke.sh` — serve, curl-check every page for markers, validate, screenshot → "SMOKE OK"). The chat ended with the christening: *"let's create a new directory for instant website builder — we call it the instant website builder."*

### 3.7 Agent HQ (Aug 24) — the ops layer concept
A separate session built the **Agent HQ dashboard mockup**: the agent crew (Scout=harvest, Samurai=SEO data, Draftsman=build, Herald=GBP posts, Inspector=QA, Shipwright=Vercel deploy), a pipeline canvas with an approval gate and revision loop, per-agent editors (SOP / knowledge / scripts / APIs with one-click data-source swap), projects with progress bars, and a Websites board with the gray Pending → red Not approved (+ revision note) → green Approved cycle. This is the control plane the production version wraps around the pipeline. (A code-prompt for a lighter ops dashboard also exists in `~/instant-website-builder/DASHBOARD.md`.)

## 4. The system spec (current canon)

### 4.1 The 5-stage pipeline
1. **Harvest** — `harvest.py <url> <site-dir>/intake` → brief.json / report.md / photos/raw/. Then the judgment layer: visually inspect every photo; reject MLS/ARMLS/stock watermarks; verify before/after pairs are the same building + angle; mine truck-wrap slogans; run `enhance_photos.py`; rename by role. User-supplied info always overrides harvest; gaps chased via GMB/Facebook before asking.
2. **Brand** — colors from site-CSS frequency + the logo itself; **logo wins conflicts**; check alpha channel; map onto semantic slots `--navy` (dark) / `--red` (accent); grep-verify no hardcoded old-brand hexes remain (`#B91C1C`, `#F87171`, `#0F2444`, `rgba(185,28,28,`).
3. **SEO** — source hierarchy: ① DataForSEO (`keyword_gap_dataforseo.py`, ~$0.26/client, needs `DATAFORSEO_LOGIN/PASSWORD` env) ② Semrush MCP (ask before spending units) ③ Semrush PDF/CSV via `pdf_extract.py` ④ generic local rules. Title formula `{Head Term} | {Secondary Term} | {Brand}`; head terms → title/H1/1–2 H2s; near-me phrased naturally; competitor-outranked keyword → dedicated section + FAQ whose `<summary>` is the literal query with a 200+ word answer.
4. **Build** — home starts from `templates/home-wireframe.html` (18 locked sections below); 3 area pages with genuinely different local angles (never city-swapped); 1 flagship service page with illustrative scope tiers; quote form on every page (city/service preselected). One folder per company: `~/Mockups/<slug>/`.
5. **QA + deliver** — `validate_site.py` must print ALL PAGES OK; serve via `.claude/launch.json` (http.server, autoPort with `sh -c '... "${PORT:-...}"'`); headless-Chrome full-page screenshots (`--headless=new --window-size=1280,9000`, sliced with PIL — the Browser pane blanks after scrolls); 375px mobile check; deliver URL table + report (top competitor, SEO decisions, photo slots still needed, everything fabricated).

### 4.2 The locked 18-section homepage (order fixed for every trade)
1 Top offer bar · 2 Sticky nav (dropdowns only list pages that exist) · 3 Hero — IMG-01 crew+truck bg, ~55% navy overlay, keyword H1, 3 check pills, Google+FB 5.0★ badges, quote form card · 4 Credibility strip (only plausible badges) · 5 **Reviews directly below hero** (standing rule; fake-but-plausible in the client's real review voice, labeled "Sample reviews shown for layout") · 6 About/team (IMG-02) · 7 Stats bar · 8 Services intro + capture form (IMG-03) · 9 Six service cards (IMG-04…09) · 10 Why-trust (IMG-10 branded crew candid) · 11 Mid CTA banner (IMG-11, subject right of center, diagonal accent slash) · 12 Projects (IMG-12 a/b/c ~21:9, or before/after slider with verified pairs) · 13 Five process steps (icons, no photos) · 14 Differentiators (IMG-13) · 15 FAQ (8 items — must name THIS client's real city/state) · 16 Blog (IMG-14 a/b/c, topic+niche matched) · 17 Areas + live Google Maps embed re-centered per client (IMG-15) + inline form · 18 Footer ("— Design mockup." + "Designed & managed by Paint & Profits") · 19 Mobile call bar <920px.

### 4.3 Photo slots (photo_slots.json — 16 slots)
IMG-01 hero crew+wrapped truck 16:9 min 2400×1350 (client-required) · IMG-02 team/owner min 1200×900 (client-required — "a stock team destroys trust") · IMG-03 ladder action 4:3 min 1600×1200 · IMG-04..09 service cards 4:3 min 900×675 · IMG-10 branded crew candid (client-required) · IMG-11 boom-lift drama, subject in right half, min 1600×900 · IMG-12 a/b/c projects ~21:9 min 2000×900 (client-only — "stock here is lying to customers"); before/after pairs identical framing · IMG-13 interior cutting-in · IMG-14 blog thumbs matched to topic AND trade · IMG-15 live Maps embed, real city, 500–650px, desaturated · IMG-16 roofing variant swaps (truck hero / crew-on-roof / drone afters). Missing client-required slots get a labeled `.noimg` placeholder — never stock, never another company's photos.

### 4.4 Hard rules (non-negotiable)
- Never ship a watermarked or third-party-copyrighted image — delete it and say why.
- Never invent dollar prices — scope tiers only, labeled illustrative.
- Fabricated content stays labeled: sample reviews note, placeholder stats/financing marked, footer "— Design mockup."
- Real contact info everywhere, with `tel:` links.
- Validate before delivering; FAQ copy must name the client's real city/state.
- Photos pasted into chat are unusable — always a folder path.

### 4.5 Known brands / worked examples
| Client | Palette | Font | Pages |
|---|---|---|---|
| TPG Paints & Stains | red `#D02D27`/`#B91C1C` + navy `#1A4790`/`#0F2444` | Inter (5-pager) / Montserrat (landing) | 5 + deck |
| Emery Lane Homes | sage `#5C7A60` (+`#A8C3AC`) + warm ink `#1E221E` | Inter + Superclarendon slab | 5 + run skill |
| Legacy Painting (Figma) | red `#E61D2C`, title `#181E26`, bg `#F2F3F7` | — | flagship reference |
| Kind Home Painting | — | — | served at autoPort (launch.json) |

## 5. Unfinished / open items across all chats
- **Vercel deploys** of TPG and Emery Lane for shareable prospect links (go-live = vercel CLI from a clean stage) — started, never completed. "Push live" was the last interrupted instruction in two chats.
- **DataForSEO live activation** — script written, never hit the live API ($50 deposit + env vars, then a supervised first run on TPG vs arizonapaintingcompany.com).
- The **four clone-template bugs** in the Figma drafts (Indiana FAQ, Michigan map, lorem reviews, mismatched blog thumbs) — flagged, not fixed in the drafts.
- **Real-ESRGAN upscaling** for TOO_SMALL photos — offered, never approved.
- The **agent-ops dashboard** (DASHBOARD.md code prompt + Agent HQ mockup) — designed, not built as a working tool.
- Easy wins on the live TPG site (title tag, single H1, schema, tap-to-call) — proposed in the deck, not shipped.
- Remaining TPG city pages (Chandler, Mesa, Tempe, Surprise, Goodyear, Cave Creek); forms are front-end demos everywhere.

## 6. The companion file
**`BUILD-PROMPT.md`** (next to this file) is the self-contained master prompt: paste it into a fresh Claude Code session to build the full production version of the Instant Website Builder from scratch, with every spec above encoded.
