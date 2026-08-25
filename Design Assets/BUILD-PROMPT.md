# Master Prompts — Instant Websites

> **Historical prompt set.** Preserve this for design intent; use `../CANONICAL-SYSTEM-SPEC.md` when scope, form fields, photo-slot terminology or production order differs.

Two prompts. **Part A** builds one client mockup (daily use). **Part B** rebuilds the
entire system from nothing (new machine, lost skill, or standing up the productized
"Instant Website Builder"). Both lean on
`Instant Websites/INSTANT-WEBSITES-PLAYBOOK.md` as the spec.

> Client already sold and needs the full 15–17 page production site? Use
> `FULL-SITE-BUILD-PROMPT.md` + `SITE-BUILD-SPEC.md` in this folder instead.

---

## Part A — Client build prompt (fill brackets, delete lines that don't apply)

The quick version also works: **"Build a mockup site for [Company] — [URL]"** —
the `/mockup-site` skill auto-triggers and runs the whole pipeline.

```
Build the complete, ready-to-pitch website for this client using my Instant Websites
system (/mockup-site skill — full playbook in "Instant Websites/INSTANT-WEBSITES-PLAYBOOK.md").

CLIENT
- Business name: [Company Name]
- Niche: [painting / roofing / builder / other]
- Website: [https://theirsite.com — or "none, harvest from GBP/Facebook instead"]
- Figma mockup: [file link from "Wesite Mockup/figma-projects.md" — or "none, use the wireframe template"]
- Client kit folder: [path to duplicated _CLIENT-KIT-TEMPLATE — or "none"]
- Cities / service areas: [City 1, City 2, City 3 — first = primary]
- Phone / email overrides: [only if different from their site]
- Keyword data: [Semrush CSV/PDF path / "pull DataForSEO" / "ask before spending Semrush units" / "none — use local-service rules"]
- Must-haves from the client: [financing banner, specific tagline, etc. — or "none"]

INSTRUCTIONS
1. Harvest first: run the harvester on their URL. Anything I wrote above overrides
   what you scrape. Distrust harvested brand colors (framework junk pollutes the
   frequency count) — sample the logo pixels; the logo wins. Sanity-check the
   city/service lists for junk entries. Chase gaps via their Google Business
   Profile and Facebook before asking me anything. If photos come back empty, the
   gallery is lazy-loaded — curl it with a browser UA and grep the image URLs.
2. If a Figma mockup is given: pull its exact color tokens, section layout, and
   export its images/icons directly from the file. The Figma design wins over the
   generic wireframe for look and feel. (Starter-plan cap: if use_figma writes get
   blocked, generate SVG locally for me to drag onto the canvas.)
3. Photos: visually READ every harvested image — reject corner watermarks
   (ARMLS / ©HighResMedia / MLS stamps) and stock filenames (AdobeStock_*,
   shutterstock_*), catch duplicates, verify before/after pairs are the same
   building and angle. Run scripts/enhance_photos.py on keepers; rename by role.
   TOO_SMALL photos never go in hero/banner slots — hunt bigger originals on
   GBP/FB, else use them small or use the honest .noimg placeholder. Never stock,
   never another client's photos, never fake-upscale. No real before/after pair →
   labeled placeholder demo in the slider, never a fake pair.
4. Build all 5 pages via a per-client gen_pages.py (home with photos cast into the
   IMG slots, 3 area pages each with a genuinely different researched local angle,
   1 flagship service page). Reviews directly under the hero in their real review
   voice, labeled as samples. Scope tiers labeled illustrative — no dollar prices.
   Re-theme style.css per playbook §7 — sweep ALL the hardcoded hexes in that
   table (every one has bitten us), then grep-verify zero leftovers.
5. QA before showing me anything: validate_site.py prints ALL PAGES OK; smoke-test
   with curl markers; headless-Chrome full-page screenshots (the Browser pane
   blanks when scrolled — playbook §11) and LOOK at every band; test form submit
   (empty → flagged, valid → confirmation) and the slider; check 375px mobile.
   Known content gotchas: leftover "Jacob Jones"/"Devon Lane" reviews, wrong
   city/map embeds from another client, niche-mismatched images, parent-brand
   names on sister-brand sites.
6. Serve + persist: add a launch.json entry using the sh -c "${PORT:-<next free
   port>}" autoPort pattern (port registry in playbook §9), and write the
   per-build run skill (.claude/skills/run-<slug>/ with smoke.sh) so any future
   session can run and verify this site in one command.
7. Deliver: localhost URL table, full-page home screenshot, the 5 HTML files, and
   a report: top competitor (if keyword data), SEO decisions made, photo slots
   still needing real photos, watermark/stock rejections with reasons, and every
   fabricated item that must be replaced before real launch. Do NOT deploy to
   Vercel unless I say the client bought.
```

### Follow-ups that work after a build
- "Swap the hero photo for [path/description]"
- "Retheme it to match this Figma file: [link]"
- "Add a financing banner" / "Rebuild the area pages for [new cities]"
- "Client bought — take [company] live on Vercel" (staging rules: playbook §10)

---

## Part B — System rebuild prompt (the full Instant Website Builder)

Paste this into a fresh Claude Code session to reconstruct the entire system —
or to stand it up on a new machine. It rebuilds the skill, the templates, the
serving/QA/deploy machinery, and proves the whole thing end-to-end.

```
Build my full "Instant Website Builder" system in ~/Instant Websites, using
"Instant Websites/INSTANT-WEBSITES-PLAYBOOK.md" as the spec. It's a pipeline that
turns a local contractor's URL into a pitch-ready 5-page mockup site (their real
logo, photos, colors, taglines), validated and served on localhost, deployable to
Vercel when the client buys.

INVENTORY FIRST
1. Check what already exists before creating anything:
   ~/.claude/skills/mockup-site/ (harvest.py, enhance_photos.py,
   example_gen_pages.py, validate_site.py, keyword_gap_dataforseo.py,
   pdf_extract.py, assets/style.css, templates/home-wireframe.html,
   references/*.md + photo_slots.json), ~/Mockups/<slug>/ finished builds with
   their .claude/skills/run-* smoke drivers, and ~/Desktop/.claude/launch.json.
   Refine what exists; only rebuild what's missing. The Emery Lane build
   (~/Mockups/emery-lane-homes) is the worked example — its gen_pages.py,
   run skill, and intake/NOTES.md show the quality bar.

DELIVERABLES (all verified by running them, not by reading docs)
2. The /mockup-site skill installed and loadable, with every script above working:
   run the harvester against a real site and confirm brief.json + photos land.
3. The shared stylesheet + wireframe template present, with the re-theming
   contract from playbook §7 documented in the skill (semantic vars + the full
   hardcoded-hex sweep list + the .pr h3 / mobile-scrim / data-URI traps).
4. A per-build scaffold every new client gets: site folder layout
   (5 HTML + assets/ + gen_pages.py + intake/), a run skill with smoke.sh
   (reuse-or-start server, curl marker checks, validator, headless-Chrome
   screenshots, SMOKE OK exit codes, kill-by-port with a curl content guard —
   never pidfile $! on macOS), and a launch.json entry using the
   sh -c "${PORT:-<port>}" autoPort pattern.
5. A deploy path implementing playbook §10: stage *.html + assets/ only into a
   dir named <slug> (exclude intake/, gen_pages.py, .claude/), then
   vercel deploy --prod --yes, then curl-check the alias (pages, one asset,
   <title>).
6. Keep the judgment stages as judgment — do not automate them away: reading
   every photo for watermarks (ARMLS / ©HighResMedia / stock filenames),
   verifying before/after pairs, writing genuinely local area-page angles, and
   the hard rules in playbook §12 (no invented prices, labeled fabrications,
   real contact info everywhere, no stock photos).

PROVE IT (definition of done)
7. Run one complete build end-to-end on a real URL I give you (or re-run the
   Emery Lane pipeline if I don't): harvest → photo triage with rejects logged →
   themed 5 pages → ALL PAGES OK → SMOKE OK → full-page screenshots on disk that
   you have actually looked at → localhost URL table delivered.
8. Update the playbook with anything that changed, and save durable lessons to
   memory. Every command you document must be one you ran in this session.
```
