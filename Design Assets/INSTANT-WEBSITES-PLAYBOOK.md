# Instant Websites — Full System Playbook

> **Historical playbook.** It describes the intended system and external paths, not executable contents of this ZIP. Current operating decisions live in `../CANONICAL-SYSTEM-SPEC.md`.

Everything from the build-out sessions in one place: what the system is, where every
piece lives, the end-to-end pipeline, the page anatomy, the theming/QA/serving/deploy
procedures, every gotcha we actually hit, and the reference builds.
Paired file: `BUILD-PROMPT.md` — Part A runs a client build, Part B rebuilds the
whole system from scratch.

---

## 1. What this is

A one-prompt pipeline that turns a contractor's URL (and optionally a Figma mockup)
into a pitch-ready, 5-page website that looks like the company built it themselves:
their logo, their photos (inspected + enhanced), their colors, their cities, their
taglines. Target niches: painting, roofing, luxury builders, any local contractor.

The bar: **"could be their real site tomorrow"** — never "obviously a template."

When a client buys, the same folder goes live on Vercel in minutes (§10).

---

## 2. Where everything lives

| Piece | Path |
|---|---|
| The skill (auto-triggers on build requests) | `~/.claude/skills/mockup-site/` |
| — scraper/harvester | `scripts/harvest.py` |
| — photo auto-enhancer | `scripts/enhance_photos.py` |
| — area/service page generator (worked example) | `scripts/example_gen_pages.py` |
| — QA validator | `scripts/validate_site.py` |
| — keyword pull (DataForSEO, ~$0.26/client) | `scripts/keyword_gap_dataforseo.py` |
| — Semrush PDF text extractor | `scripts/pdf_extract.py` |
| — shared stylesheet (all sites re-theme this) | `assets/style.css` |
| — homepage wireframe template (IMG-01…15 slots) | `templates/home-wireframe.html` |
| — per-slot photo specs (source of truth) | `references/photo_slots.json` |
| — harvest / page-structure / SEO / API reference docs | `references/*.md` |
| This product home (playbook + prompts) | `~/Instant Websites/` |
| Finished builds (one folder per client, self-contained) | `~/Mockups/<company-slug>/` |
| — per-build run skill (serve + smoke + screenshots) | `<build>/.claude/skills/run-<slug>*/` |
| Dev-server registry (Browser pane) | `~/Desktop/.claude/launch.json` |
| Client intake kit template (duplicate per client) | `/Users/dillonjonker/Wesite Mockup/_CLIENT-KIT-TEMPLATE/` |
| Figma mockup index (client links + pulled tokens) | `/Users/dillonjonker/Wesite Mockup/figma-projects.md` |
| Image-map handoff kit (wireframe SVG, photo deck) | `/Users/dillonjonker/Wesite Mockup/_IMAGE-MAP-HANDOFF/` |
| Logo kits (Looka-style exports) | `~/Desktop/Branding Assets/`, `Branding Assets 2/` |
| Reference past build (pre-system) | `~/Desktop/tpg-paints-mockup/` |

Each build folder is **self-contained**: 5 HTML pages + `assets/` (optimized photos,
logos, re-themed `style.css`) + `gen_pages.py` (the content source of truth) +
`intake/` (harvest data, QA screenshots, NOTES.md) + its run skill.

---

## 3. Reference builds (what's already shipped)

| Build | Port / launch name | Brand | Facts locked in |
|---|---|---|---|
| `emery-lane-homes` (2026-08-19, **deployed to Vercel**) | 8094 · `emery-lane-mockup` | sage `#5C7A60` / ink `#1E221E`, Superclarendon serif headings | (602) 358-8554, info@emerylanehomes.com, luxury design-build, since 2019, Phoenix/Scottsdale/PV/Arcadia |
| `kind-home-painting` (2026-08-19) | 8098 · `kind-home-mockup` (autoPort) | navy `#0B217A` / teal `#0CB7A3` | (720) 637-4805, Denver, since 2017, 10,000+ customers, BBB Torch Award 2023 |
| `nevada-painting-company` (2026-08-24) | 8102 · `nevada-painting-mockup` | blue `#0E4699` / red `#D2232A` / gold `#FFD23F` | (702) 844-1700, sales@paintingco.com, since 2017, 5/7/10-yr warranties, foreman walkthrough, Paint It Forward, Customer Lobby reviews |

Lessons already paid for (don't re-learn):
- **Emery Lane:** their WordPress gallery mixed in four 2018 MLS listing photos —
  caught by `2018 ARMLS` / `©HighResMedia` corner watermarks. Zero "before" photos
  exist, so the before/after slider ships as a labeled demo (same photo desaturated,
  tagged "Before · placeholder"). White-only logo variant → also grab the dark one.
- **Kind Home:** port 8098 got squatted by a stray manual server → the launch.json
  entry now uses the autoPort pattern (§9).
- **Nevada:** harvester returned the parent brand name ("The Painting Company") —
  the real name was in the tagline; it's a sister brand of Arizona Painting Co /
  paintingco.com. Two stock photos rejected by filename alone
  (`AdobeStock_368115358`, `shutterstock_768245098`). Their live site has service
  labels mismatched with the images shown — a ready-made pitch talking point.

---

## 4. The pipeline (six stages)

**① Harvest** — `harvest.py <url> <site-dir>/intake` crawls their site: phone, email,
address, socials, services, cities, taglines, brand colors, logo, and every real
photo (largest srcset variant; de-thumbnails Webflow CDN URLs). Writes `brief.json`,
`report.md`, `photos/raw/`. Then the judgment layer the script can't do:
- **LOOK at every image** (Read tool, every single one — §12 hard rules).
- Sanity-check detected cities/services — detectors are heuristic and pick up junk
  ("Term", "Item", "Module", team-member names).
- Distrust harvested brand colors — WordPress/Bootstrap plugins pollute the
  frequency count (`#D9534F`/`#5CB85C`/`#0AD` are framework defaults, not brand).
  Sample the logo PNG pixels instead; the logo wins every conflict (it's on the trucks).
- Chase `gaps` via Google Business Profile / Facebook (WebSearch or Browser pane)
  before asking the user anything.
- If the harvester missed photos (0 downloaded), the gallery is probably lazy-loaded:
  `curl` the gallery/about pages with a browser UA and grep image URLs manually.

**② Enhance photos** — `enhance_photos.py` on keepers only: EXIF rotation fix,
auto-levels on dim job-site shots, web-tuned sharpen after resize (heroes 1920px,
sections ~1400–1600px), metadata stripped, optimized JPEG (2.7MB → ~390KB proven).
Transparent logos pass through as PNG. **Never upscale** — sub-900px photos get
flagged `TOO_SMALL` and stay out of hero/banner slots. Rename by ROLE
(`hero-home.jpg`, `kit-scottsdale.jpg`), never by source. Whole-site target ≲7MB.

**③ Brand** — map colors onto the stylesheet's semantic slots and sweep the
hardcoded hexes (§7 — the vars alone are NOT enough). Check logo alpha
(`sips -g hasAlpha`); a white-box logo on a dark nav looks broken. Grab both logo
variants when they exist (dark for the white nav, white for the dark footer chip).

**④ SEO targets** — source order: DataForSEO script (if env vars set) → Semrush MCP
(**costs units — always ask first**) → Semrush PDF/CSV (`pdf_extract.py`) → generic
local-service rules (§8). Head terms → title/H1/H2s; near-me terms → copy phrasing;
competitor-gap keywords → dedicated section + FAQ.

**⑤ Build — 5 pages** sharing one re-themed stylesheet (§6 anatomy):
home + 3 area pages + 1 flagship service page, generated by a per-client
`gen_pages.py` (copy the worked example, rewrite every content dict — the HTML files
are build artifacts, never hand-edited).

**⑥ QA + deliver** — `validate_site.py` must print `ALL PAGES OK`; serve via
launch.json (§9); verify visually with headless Chrome full-page captures (§11);
test the form and slider interactions; deliver the localhost URL table + report:
top competitor (if keyword data), SEO decisions made, photo slots still needing real
photos, and **everything fabricated that must be replaced before launch**.

---

## 5. Figma (mockup-first builds)

Claude reads Figma files directly — no exporting. From a file link it pulls exact
color tokens, section layout, per-frame screenshots, and exports the images/logos
inside (SVG/PNG originals).

- Use **individual file links** — a team `figma.com/files/team/...` URL is unreadable.
- Right-click the main frame → **Copy link to selection** so Claude lands on it.
- Pulled tokens live in `figma-projects.md` (e.g. Legacy Painting — red `#E61D2C`,
  title `#181E26`, body `#41434D`/`#525961`, bg `#F2F3F7`, home frame node `1:8`).
- **Starter-plan cap:** `use_figma` write calls hit a monthly limit mid-session.
  Workaround: generate SVG locally → Dillon drags it onto the canvas (imports as
  editable vectors + real text). Reads are budgeted too: grep saved tool-result
  dumps instead of re-calling; screenshot pages at maxDimension 8192, slice with PIL.

---

## 6. Page anatomy (the exact structure that sells)

**Home** (section order is deliberate — trust immediately, proof one scroll in):
1. Utility bar — Licensed/Bonded/Insured · 5.0 stars · one perk · specialist tagline
2. Sticky nav — logo left; `Services ▾ · Areas ▾ · Projects · Why Us · FAQ`
   (one-word labels); right: "Call or Text" phone + accent CTA button
3. Hero — real photo + dark scrim; 3 check pills, uppercase H1 with accent location
   line, tagline chip (their real slogan), sub, 3 ticked bullets, 2 CTAs, review
   badges row (Google 5.0 / BBB / family-owned); right: the quote form card
4. Trust strip — 6 icon cells from their actual claims
5. **Reviews — DIRECTLY below hero+trust (hard requirement).** 3 cards, 5 stars,
   fake-but-plausible in their real review voice, tagged "Service · City", subhead
   keeps the small "Sample reviews shown for layout" note
6. Intro/crew split + 4 differentiator mini-cards
7. Services grid (4 cards, tag chips, arrow links)
8. Stats band (4 numbers — only defensible ones: year founded, rating, communities,
   licensed; flag anything soft in the delivery report)
9. Transformations — before/after **drag slider** (`.baslider`) for a verified
   same-house pair; no real pair → labeled placeholder demo, never a fake pair
10. SEO money-question section (H2 targeting the trade's most-Googled question +
    4 substantive mini-cards)
11. Gallery — 6 project cards, city-tagged, chip labels, no duplicate images
12. Why-us grid (6 cards) · 13. Process steps (4, in their own language) ·
14. Financing band (only if real, labeled placeholder terms) · 15. FAQ (6+
    `<details>`, first open, real 100–200-word expert answers) · 16. Service-area
    columns ("{Trade} in {City}" link phrasing) · 17. CTA band · 18. Footer (logo
    chip, badges, link columns, real contact, copyright ending "— Design mockup.") ·
19. Mobile call bar (fixed Call Now / Free Quote under 920px)

**Area pages (3)** — each a genuinely different local angle (housing stock, HOA/design
review, climate, lot type). Breadcrumb → subhero (H1 "Trade In {City}", city
preselected in form) → trust → local-angle prose split → 8-neighborhood grid →
3 "what we do differently here" cards → 4 city-specific FAQs → related cards → CTA.
**Never city-swap one template** — thin duplicates are SEO-useless and clients notice.

**Service page (1)** — the flagship (highest volume / their specialty): subhero
(service preselected) → "why this fails / how we do it" split with included-scope
checklist → 6-variant grid → 3 scope tiers (`.pricing`, labeled illustrative,
**never dollar prices**) → 5 FAQs → related → CTA.

**Quote form (every page)** — "Get In Touch With Us / Enter your contact information
below"; First/Last, Phone, Email, Service select, City select, optional details
textarea; page's city/service preselected; JS swaps to a confirmation state on valid
submit and flags empty required fields; consent fine-print + Licensed·Bonded·Insured
footer strip.

---

## 7. Theming (semantic slots + the hexes the vars don't catch)

Set the slots in `assets/style.css`:

```css
--navy : the brand's DARK color   (nav text, dark sections, footers)
--red  : the brand's ACCENT color (CTAs, links, icons)
```

Then sweep these **hardcoded** values — every one bit us at least once:

| Find | What it is |
|---|---|
| `#B91C1C`, `rgba(185,28,28,…)` | accent in inline SVG strokes + button shadows |
| `#F87171` | accent-light on dark surfaces (hero `em`, dark eyebrows) |
| `#0F2444` and `%230F2444` | dark navy — including the **URL-encoded hex inside the ba-handle data-URI SVG** |
| `rgba(9,22,42,…)` | mobile hero/subhero scrims in the media queries |
| `#FEE9E9`, `#F6CFCF` | pink tints: form-sent circle, gallery chips, badges |
| `#091628`, `#C8D6E8`, `#C3D3E6`, `#A9BAD0`, `#9FB4CC`, `#BFD2EC`, `#8FA6BE` | footer bg + muted text on dark — swap to warm equivalents of the new brand |
| `.pr h3` | needs explicit `color:var(--ink)` — `.sec-navy h3{color:#fff}` bleeds white into the white pricing cards |

Verify with a grep that must return 0 hits for the old accent/navy on every page +
the stylesheet. Optional luxury move (Emery Lane): system serif stack for h1–h3
(`'Superclarendon','Clarendon Text',Rockwell,Georgia,serif`) — no webfont download.

---

## 8. SEO rules (no keyword data → these hold for every local trade)

1. Title/H1 carry {trade} + {company-type word} + {metro}: title formula
   `{Head Term} | {Secondary Term} | {Brand}`.
2. "Near me"/"local" phrased naturally in hero sub, intro, and areas H2.
3. Area pages target "{trade} {city} {st}" in title, H1, meta.
4. One substantive money-question section ("how much does X cost in {metro}") —
   answer with cost *drivers*, never invented dollar figures.
5. FAQ answers are mini content assets — real domain knowledge (climate, materials,
   local rules), 100+ words, never filler.
6. With keyword data: head terms into title/H1/H2s; any keyword where the client
   ranks but a competitor ranks higher = highest-priority dedicated section + FAQ
   whose `<summary>` is the literal query. Report the top competitor by the numbers.

---

## 9. Serving & ports

Serve via `~/Desktop/.claude/launch.json` + the Browser pane's preview system.
**Port registry so far:** 8743 scratchpad · 8094 emery-lane · 8098 kind-home ·
8102 nevada-painting · 8123 tpg (`~/Mockup`) · 8124 wireframe-template.
New builds take the next free port.

The battle-tested entry shape (survives port squatting):

```json
{
  "name": "<slug>-mockup",
  "runtimeExecutable": "sh",
  "runtimeArgs": ["-c", "python3 -m http.server \"${PORT:-<port>}\" --directory /Users/dillonjonker/Mockups/<slug>"],
  "port": <port>,
  "autoPort": true
}
```

Why: python's `http.server` takes the port **positionally** (it ignores `$PORT`), so
autoPort only works through the `sh -c` wrapper. A static mockup never needs a
specific port — if the configured one is taken, autoPort assigns a free one.

Driver-script rules (macOS):
- **Never pidfile `$!`** — the python3 shim execs the real interpreter as a child;
  the pidfile holds a dead stub while the server leaks. Kill by port instead
  (`lsof -tiTCP:<port> -sTCP:LISTEN`), guarded by a curl content-check so you never
  kill another project's server.
- Detach long-running servers with
  `python3 -c '...subprocess.Popen(..., start_new_session=True)'` — a plain
  `nohup ... &` keeps Claude's Bash tool waiting until timeout.

---

## 10. Go-live (Vercel)

CLI installed and authed as `dillonjonkerr` (scope `dillonjonkerrs-projects`).

1. **Stage a clean copy** — `*.html` + `assets/` only. Exclude `intake/` (~46MB of
   scrape data), `gen_pages.py`, and `.claude/`. Stage dir must be named
   `<company-slug>` (it becomes the project name).
2. `vercel deploy --prod --yes` from inside the stage dir — project auto-creates and
   aliases to `https://<slug>.vercel.app` (Emery Lane live since 2026-08-19).
3. Curl-check the alias: every page 200s, one asset 200s, `<title>` correct.
4. Before any *client-facing* launch: swap sample reviews for real ones, drop in
   real before/after pairs, remove "— Design mockup." from the footer.

---

## 11. QA & verification

**Structural:** `validate_site.py <site-dir>` → must print `ALL PAGES OK`
(nesting, links, assets, anchors).

**Smoke driver** (each build ships one in `.claude/skills/run-<slug>*/smoke.sh`):
reuse-or-start the server → curl every page asserting HTTP 200 **and** a
page-unique marker string → assert key assets exist → run the validator → headless
Chrome full-page screenshots into `intake/qa/smoke/` → `SMOKE OK` / exit code.
Cold-start mode kills its own server on exit. `PORT=` and `SCREENSHOT=0` overrides.

**Visual:** the Browser pane **returns solid-white screenshots whenever the page is
scrolled** (compositor artifact; scroll actions can wedge the pane — recover with a
force navigate). Top-of-page pane shots are fine; for everything below the fold:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new \
  --disable-gpu --hide-scrollbars --window-size=1280,9000 \
  --screenshot=out.png http://localhost:<port>/index.html
```

Slice tall PNGs into bands with PIL and **actually look at every band** — this is
how the white-on-white `.pr h3` bug was caught.

**Interactions (JS in the pane):** empty form submit flags required fields; valid
submit hides the form and shows the confirmation card; slider range input drives
`--pos` (test an off-center value). Mobile: 375px — no horizontal overflow, call
bar present, scrim is the brand dark (not leftover navy).

**Recurring content gotchas (check every build):** leftover placeholder reviews
("Jacob Jones"/"Devon Lane"), wrong city/state copy or map embeds carried from a
previous client, niche-mismatched images, harvester junk in city lists, parent-brand
names on sister-brand sites (Nevada).

---

## 12. Hard rules (non-negotiable)

1. **Never ship a watermarked or third-party image.** Read every photo before use.
   Corner watermarks (`ARMLS`, `©HighResMedia`, MLS year-stamps) = listing-broker
   copyright. Stock filenames (`AdobeStock_*`, `shutterstock_*`) = reject on sight.
   Delete and tell Dillon why.
2. **Before/after pairs must be the same building from the same angle** — verified
   visually. No real pair → labeled placeholder demo, never a fake pair.
3. **Never invent dollar prices.** Scope tiers only, labeled illustrative.
4. **Fabrications stay labeled** until replaced: sample-review note, illustrative
   tiers, placeholder financing terms, "— Design mockup." in the footer.
5. **Real contact info everywhere** — their phone in `tel:` links, their email,
   their cities. Overrides from Dillon beat harvested data.
6. **No stock photos, no other clients' photos, no fake upscaling.** Missing photo =
   honest `.noimg` placeholder panel with a visible label.
7. **Validate + smoke before delivering.** A broken link kills the pitch.

---

## 13. What to give Claude per client (and what never to download)

**Give (duplicated `_CLIENT-KIT-TEMPLATE` folder, or paste in chat):**
1. Website URL — the harvester does the rest
2. Figma mockup link, if one exists
3. Business info the site can't guess: phone, cities, license/ROC #, services,
   3–5 real Google reviews, where form submissions go
4. Logo source kit (SVG > transparent PNG)
5. Extra photos as a **folder path** — chat attachments are not on disk
6. Font files ONLY if the brand uses a paid font

**Never download:** icon packs (inline SVG or Figma exports), Google Fonts files
(load by name), HTML templates, CSS frameworks, stock photos.

---

## 14. The prompts

- **Quick:** `Build a mockup site for [Company] — https://theirsite.com`
  (the skill auto-triggers; everything above happens).
- **Full client build:** `BUILD-PROMPT.md` → Part A, fill the brackets.
- **Rebuild the whole system** (new machine, or lost skill): `BUILD-PROMPT.md` → Part B.
