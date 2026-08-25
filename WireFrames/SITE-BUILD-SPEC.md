# Painting / Roofing Contractor Website — Full Build Spec

> **Design reference.** This remains the detailed full-site visual specification. `../CANONICAL-SYSTEM-SPEC.md` controls delivery modes, gate order, readiness and the canonical “15 core slots + roofing variant” terminology.

**Paint & Profits · v1 · August 2026**
Consolidated from the wireframe + image-map session (analysis of the Legacy Painting, Pro Vision Painting, and ACS Roofers Figma drafts). This file is self-contained — a developer or Claude can build the full site from it without reading the original chat.

**Companion assets**

| Asset | Location |
|---|---|
| Annotated wireframe (no login needed) | https://claude.ai/code/artifact/ff83bac0-4d71-4774-9840-03476c463678 |
| Image map + specs handoff page | https://claude.ai/code/artifact/aa1a75ee-b2be-4a32-9882-cbf5df8ac1c1 |
| Figma draft (editable — drag the SVG onto its canvas) | https://www.figma.com/design/Tpyj7WTuy0wruJi301MFTY |
| Wireframe SVG, PPTX/PDF deck, `photo_slots.json` | `~/Wesite Mockup/_IMAGE-MAP-HANDOFF/` |
| Per-client intake kit template | `~/Wesite Mockup/_CLIENT-KIT-TEMPLATE/` (logo / photos / reference / content + BRAND.md, BUSINESS-INFO.md) |
| Source Figma drafts | Legacy `zyttDFTewYOvMzhbzItqzt` · Pro Vision `MYH23DqAN7b5vZfvVsIa37` · ACS `pOV3XNTWRFKf8Kjuuz90fW` · Superior `IYW1F9Y4XoQpQaFA6OdYPj` |

---

## 1. Placeholders

Every `[BRACKETED]` value below is filled per client from the client kit (`BUSINESS-INFO.md`, `BRAND.md`):

`[COMPANY]` `[CITY]` `[ST]` `[STATE]` `[PHONE]` `[EMAIL]` `[ADDRESS]`
`[SERVICE_CITIES]` (list of 8–16 towns) `[GOOGLE_REVIEW_URL]` `[FACEBOOK_URL]`
`[WARRANTY]` (e.g. "3–5 Year Warranty") `[YEARS]` `[PROJECT_COUNT]` `[FORM_ENDPOINT]`
`[OFFER]` (optional top-bar/offer-banner promo, e.g. "$500 off your roof replacement" / "0% APR financing")

## 2. Site map (full version — mirrors the Legacy Painting flagship)

| # | Page | Notes |
|---|---|---|
| 1 | Home | 18-section structure in §3 |
| 2 | Residential Painting | service hub |
| 3 | Commercial Painting | service hub |
| 4 | Interior Painting | flagship service page (same section rhythm as Home: hero w/ form → intro → room types → why-trust → gallery → process → FAQ → areas → footer) |
| 5–6+ | Service pages per offering | Exterior, Cabinets, Deck & Fence, Garage & Shed (roofing: Residential, Commercial, Flat, Repairs, Gutters) |
| 7 | Service Area hub | intro + city grid + map |
| 8+ | City pages (one per `[SERVICE_CITIES]` entry) | localized H1s, city-specific copy, same layout as Home minus duplicate sections (Legacy pattern: "Chesapeake, VA", "Seaford") |
| 9 | About | team, story, values, stats, credentials |
| 10 | Projects / Past Work | gallery grid → project detail pages |
| 11 | Project detail | title, category, photo set, description, CTA |
| 12 | Contact | form + phone + map + hours |
| 13 | Blog index + posts | 3-card grid pattern |
| 14 | Financing | if the client offers it |
| 15 | Hiring | simple application page |
| 16 | Thank-you | post-form conversion page (fires analytics event) |
| 17 | 404 | branded, links home |

Nav (desktop): Home · Residential ▾ · Commercial ▾ · Past Work · About ▾ · Blog · Contact + phone button. Top utility bar carries `[OFFER]` + phone. Mobile: hamburger, same order, phone CTA always visible.

## 3. Homepage structure — 18 sections in order

Tags (IMG-XX) reference the image map in §4.

| # | Section | Content | Image |
|---|---|---|---|
| 01 | Top bar | `[OFFER]` · satisfaction line · phone | — |
| 02 | Nav | logo left, links center, phone button right; sticky | logo file |
| 03 | Hero | kicker chip, H1 "Trusted House Painters in [CITY, ST] You Can Trust" (roofing: "Top Roofers in [CITY]…"), 3 trust chips, Google + Facebook 5.0 badges, CTA button; right: 5-field estimate form with `[OFFER]` header; photo background under ≈55% navy overlay | **IMG-01** |
| 04 | Credibility strip | 5–6 badge logos (BBB, Google, PCA/NRCA, licensed+insured, OSHA, HomeAdvisor — only ones the client actually holds) | badge assets |
| 05 | Reviews | H2 + live Google reviews carousel (real names/avatars/dates), link to `[GOOGLE_REVIEW_URL]` | avatars auto |
| 06 | About / team | photo left (optional story-video play overlay), kicker + H2 "Get to Know [COMPANY]" + 2 paragraphs + 2 CTAs | **IMG-02** |
| 07 | Stats bar | 100% satisfaction · `[YEARS]`+ years · `[PROJECT_COUNT]`+ projects · 5-star rated (dark navy band) | — |
| 08 | Services intro + capture | H2 + intro copy; left "Ready To Get Started?" form card; right action photo; trust-badge row beneath | **IMG-03** |
| 09 | Service cards | 6 cards, 3×2: Interior, Exterior, Cabinets/Trim & Doors, Commercial, Fence & Deck, Garage & Shed — each: photo, title, 2-line blurb, "Learn more →" to its page | **IMG-04…09** |
| 10 | Why homeowners trust us | card container: H2, crew candid photo left, 2×2 feature cards right (`[WARRANTY]`, Licensed & Insured, Premium Materials, Meticulous Prep) | **IMG-10** |
| 11 | Mid-page CTA banner | dark navy, red diagonal paint-stroke divider, H2 "Transform Your [CITY] Property", consult + phone buttons; photo shows through right half | **IMG-11** |
| 12 | Projects / See our work | H2 + 3 wide project cards (title + category caption on dark gradient) + "Explore gallery"; alternative: before/after pairs (Pro Vision pattern) | **IMG-12 a-c** |
| 13 | Process | dark band, 4–5 numbered steps with icons connected by dashed line (consult → quote → prep → apply → walkthrough) | icons only |
| 14 | Why choose us | H2 + center interior-action photo + 4 differentiator cards | **IMG-13** |
| 15 | FAQ | 8 questions, two-column accordion — every answer names the client's real city/state | — |
| 16 | Blog | H2 + 3 article cards (date, title, snippet, Read more) | **IMG-14 a-c** |
| 17 | Service areas | dark band with H2 + city chips (`[SERVICE_CITIES]`), live Google Maps embed, floating quick-quote bar over the map | **IMG-15** |
| 18 | Footer | logo + blurb, Company / Residential / Commercial link columns, contact row, offer bar, copyright + "Designed & Managed with ♥ by Paint & Profits" | logo |

Mobile: sections stack in the same order; hero form moves below hero copy; service cards go single-column; rail annotations are desktop-only artifacts of the wireframe, not site UI.

## 4. Image map — 15 slots

File naming: `img-01-hero.jpg`, `img-04-interior.jpg`, … dropped in the client kit `/photos` folder. Machine-readable version: `photo_slots.json` (same content).

### IMG-01 · Hero background
- **Shot:** 2–4 painters in branded shirts by the company-wrapped truck in front of a freshly painted two-story home; golden hour or bright overcast; chest height, wide. Fallback: best local exterior "after."
- **Specs:** 16:9, ≥2400×1350. Right two-thirds visually calm (headline + form sit on top). Site adds 40–60% navy overlay — start bright.
- **Avoid:** stock houses that don't match local housing stock; busy skies; harsh noon shadows; cropped faces.
- **Source:** client jobsite photo required. Stock is last resort.

### IMG-02 · About / team photo
- **Shot:** whole crew lined up at the branded truck, matching shirts, natural smiles (Pro Vision style). Solo operator: chest-up owner portrait, branded polo, soft background (ACS style). Doubles as story-video thumbnail.
- **Specs:** 4:3 or 3:2, ≥1200×900; faces sharp; headroom for play button.
- **Avoid:** sunglasses, cluttered backgrounds, far-away group shots.
- **Source:** client photo required — never stock.

### IMG-03 · Services action shot
- **Shot:** one painter high on an extension ladder cutting in siding/trim, a second working lower — real work happening (sits beside the lead form; it's the proof that earns the phone number).
- **Specs:** 4:3 landscape, ≥1600×1200; subject slightly right of center.
- **Avoid:** posed "pretend painting" stock; unsafe ladder positions.
- **Source:** client preferred; stock fallback "professional painter extension ladder house siding."

### IMG-04…09 · Service cards (all: 4:3 landscape, ≥900×675)
- **IMG-04 Interior:** bright staged living room, natural light, warm neutral walls — walls are the hero. No dark/moody rooms.
- **IMG-05 Exterior:** whole house "after," front-corner angle, blue sky, mowed lawn, local house style. No cars/bins; no seasonal mismatch.
- **IMG-06 Cabinets/Trim:** tight detail — white shaker cabinets or crisp crown/trim paint line; razor-sharp edge. No visible brush texture or caulk gaps.
- **IMG-07 Commercial:** small office/storefront/apartment exterior, believable for the local market. No big-city skylines.
- **IMG-08 Fence & Deck:** freshly stained deck, rich even color, railing/stairs visible, PM light. Never a peeling "before" here.
- **IMG-09 Garage & Shed:** painted shed/garage, crisp uniform color, clean yard.

### IMG-10 · Crew candid ("why homeowners trust us")
- **Shot:** un-posed — two crew members in branded hoodies/shirts working together at a home's entry (taping/prepping). Legacy's strongest photo: backs to camera, logos readable.
- **Specs:** 4:3 or 3:4, ≥1200 long edge; branding legible.
- **Avoid:** staged handshakes, hard-hat clichés. Faces optional — logos are the point.
- **Source:** client photo required; stock cannot fake branded clothing.

### IMG-11 · CTA banner photo
- **Shot:** the capability shot — painter(s) on a boom lift or staging on a tall exterior wall.
- **Specs:** landscape ≥1600×900; key subject in the RIGHT half (left is covered by headline/buttons + red diagonal crop); must survive darkened edges.
- **Avoid:** tiny distant figures; warm/orange casts that fight navy+red.
- **Source:** client preferred; stock fallback "painters boom lift building exterior."

### IMG-12 · Project gallery (3 cards)
- **Shot:** three real, named projects — (a) residential exterior repaint, (b) deck revival or interior transformation, (c) commercial/apartment job. Title + category caption on dark bottom gradient. Alternative: before/after pairs — same angle, same height, same daylight.
- **Specs:** ~21:9 crop, ≥2000×900 each — shoot loose so the wide crop doesn't decapitate roofs. Pairs: ≥1000px each, identical framing.
- **Avoid:** mixing portrait/landscape in the row; before/afters with different angles or lighting (reads as fake).
- **Source:** client project photos ONLY — this is the proof section.

### IMG-13 · Interior action ("we respect your home")
- **Shot:** painter cutting in a ceiling line or rolling a wall inside, drop cloths down, tidy site.
- **Specs:** 3:4 or 4:3, ≥1200 long edge.
- **Avoid:** paint mess on floors; ladders on finished walls.

### IMG-14 · Blog thumbnails (3)
- **Rule:** each thumbnail literally matches its article topic AND the niche — color guide → painted room; prep article → taping; painting articles get painting images, roofing articles get roofs.
- **Specs:** 4:3, ≥900×675. Stock is fine here — keyword the article title.

### IMG-15 · Service-area map
- **Rule:** live Google Maps **embed** (not a screenshot) centered on the client's actual city, branded pin, light/desaturated style, full-width ~500–650px tall. City chips above = the client's real towns.

### IMG-16 · Roofing swaps (ACS / Superior clients)
Same slots, different subjects: hero = branded truck + crew; action = crew installing shingles shot from roof level; gallery = drone/elevated "afters" of finished roofs; about = founder portrait. No interior-design photos anywhere on a roofing site. Roofs are regional — client jobsite + drone photos strongly preferred over stock.

## 5. Global image rules

1. Real client photos beat stock; stock only where a slot explicitly allows it.
2. Full-bleed originals ≥2400px wide; card images ≥900px; never upscale.
3. Landscape unless a slot says portrait.
4. Consistent daylight white balance per page; no heavy filters/HDR.
5. Export WebP (or JPG ~q80), ≤300 KB per file after compression; lazy-load below the fold; explicit width/height to prevent CLS.
6. No watermarks, timestamps, or competitor branding in frame.
7. License all stock — no Google Images grabs.
8. `alt` text on every image: descriptive + city/service where natural (not keyword-stuffed).

## 6. Design tokens (Legacy Painting reference system)

- **Red (primary CTA/accent):** `#E61D2C` · darker CTA variant `#B91C1C`
- **Title/navy ink:** `#181E26` · dark section bg `#1F2937` / `#273244`
- **Body text:** `#41434D` / secondary `#525961`
- **Stroke:** `#E1E1E5` · **Page bg:** `#F2F3F7` / white sections
- Type: match each client's Figma draft (Legacy uses a rounded display face for headings + clean sans body). Buttons: red filled = primary, navy filled = secondary, white outline = tertiary. Rounded corners ~6–14px. Per-client overrides come from `BRAND.md`.

## 7. Functional requirements

- **Lead forms** (hero, services, map bar, contact): First name, Last name, Phone, Email, Service dropdown → POST `[FORM_ENDPOINT]` → redirect Thank-you page. Client + server validation; spam honeypot; phone links `tel:`, email `mailto:`.
- **Reviews:** live Google reviews (widget or cached API) — real names, avatars, dates. Never hardcode placeholder reviews.
- **Before/after slider** on Projects (and home if pairs pattern used); FAQ accordion; review carousel; gallery lightbox.
- **Map:** Google Maps embed per IMG-15.
- **SEO:** per-page unique `<title>`/meta description templated with `[COMPANY]`/`[CITY]`/service; H1 once per page; LocalBusiness (+ Service, FAQPage) schema; OG image = IMG-01; XML sitemap; city pages interlinked from the Service Area hub.
- **Performance:** static-first, WebP, preload hero image, font-display swap; target Lighthouse ≥90 mobile.
- **Accessibility:** visible focus states, 4.5:1 contrast on text over photos (the navy overlay exists for this), labeled form fields.
- **Analytics:** GA4 + call/form conversion events on Thank-you page.
- **Footer credit:** "Designed & Managed with ♥ by Paint & Profits."

## 8. Pre-launch QA checklist (every client — these exact bugs shipped in drafts)

- [ ] No lorem ipsum or placeholder reviewers ("Jacob Jones", "Devon Lane", 2014 dates) anywhere.
- [ ] Find-and-replace pass: every city/state mention matches THIS client (a Jacksonville FL draft shipped asking "What areas do you serve in Indiana?").
- [ ] Map embed centered on THIS client's city (a Florida site shipped with a Mt Clemens, Michigan map).
- [ ] Blog thumbnails match article topic and niche (roofing draft shipped with interior-design thumbnails).
- [ ] Every IMG slot filled with a correctly named file, or logged as an explicit TODO with its tag.
- [ ] Badges shown = credentials the client actually holds.
- [ ] Forms submit → Thank-you page → conversion event fires; phone number correct in all 5+ locations.

## 9. Client photo intake — the 8-shot list

1. Crew + wrapped truck in front of a finished job → IMG-01
2. Team group photo in branded shirts → IMG-02
3. Working shots (ladders/lift on an exterior) → IMG-03 + IMG-11
4. 3–5 best "after" exteriors, shot loose and wide → IMG-05 + IMG-12
5. Interior afters: living room, cabinets, trim close-up → IMG-04/06/13
6. A "before" from the same angle as every after → IMG-12 pairs
7. Owner portrait, branded polo, soft background → IMG-02 alt
8. Roofing: drone "afters" + crew on the roof → IMG-03/12 swaps

One hour with a phone camera on a sunny jobsite covers everything. Questions → dillon@paintandprofits.com
