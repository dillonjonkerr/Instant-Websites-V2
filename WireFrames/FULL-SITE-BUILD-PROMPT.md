# Full-Version Build Prompt — Production Site

> **Historical full-site prompt.** Confirm intake, approval and launch requirements against `../CANONICAL-SYSTEM-SPEC.md` before using it. The executable site builder it assumes is not included in this ZIP.

Use this when a client is **sold** and you're building the complete site (15–17 pages),
not the 5-page pitch mockup (`BUILD-PROMPT.md` + `/mockup-site` handle that).
Fill the brackets, paste the whole block into Claude.

The spec it builds from: `Instant Websites/SITE-BUILD-SPEC.md` — the full architecture,
homepage section order, image map (IMG-01…IMG-16), design tokens, and QA gates distilled
from the Legacy Painting / Pro Vision / ACS Roofers designs.

---

```
Build the COMPLETE production website for this client. The master spec is
"/Users/dillonjonker/Instant Websites/SITE-BUILD-SPEC.md" — read it first and follow
it exactly: site map (§2), homepage section order (§3), image slots (§4–5), design
tokens (§6), functionality (§7), QA gates (§8). Machine-readable image specs:
"~/Wesite Mockup/_IMAGE-MAP-HANDOFF/photo_slots.json".

CLIENT
- Business name: [COMPANY]
- Niche: [painting / roofing]  (roofing → apply the IMG-16 swaps and roofing nav/services from the spec)
- Primary city/state: [CITY, ST]
- Service cities: [City 1, City 2, ... — one city page each]
- Phone / email / address: [PHONE] / [EMAIL] / [ADDRESS]
- Client kit folder: [path to their duplicated _CLIENT-KIT-TEMPLATE]
  (BRAND.md + BUSINESS-INFO.md override spec defaults; /photos holds tag-named images)
- Figma mockup: [link from "Wesite Mockup/figma-projects.md" — or "none, use the spec's wireframe"]
- Form endpoint: [FORM_ENDPOINT or "stub it and flag"]
- Offer / financing line: [OFFER or "none"]
- Existing mockup build: [path if a /mockup-site 5-pager exists — EXTEND it, don't restart]

BUILD RULES
1. Every page in spec §2, every homepage section in §3, in order. No section skipped
   without flagging it. Placeholder copy is forbidden — write real, city-specific copy
   in the voice of the drafts (plain-spoken, warranty-and-craftsmanship forward).
2. Images: use files from the client kit /photos named by tag (img-01-hero.jpg …).
   For any missing slot, render the spec's hatched placeholder WITH its IMG tag and
   one-line shot description baked in, and list it in a PHOTOS-NEEDED.md — never
   substitute unlicensed or niche-mismatched stock.
3. Brand: client's Figma tokens win; else BRAND.md; else spec §6 defaults.
4. Wire everything in §7: forms → endpoint → thank-you page + conversion event,
   tel: links, live Google reviews (no hardcoded placeholder reviews), FAQ accordion,
   before/after slider, Maps embed centered on [CITY, ST], LocalBusiness + FAQPage
   schema, unique titles/metas, sitemap, lazy-loaded WebP ≤300KB, alt text everywhere.
5. Run the §8 QA checklist yourself before showing me anything. The four historical
   bugs (placeholder reviews, wrong-state copy, wrong-city map, mismatched blog
   thumbnails) are automatic failures. Also verify the phone number in all locations,
   badges limited to credentials the client holds, and Lighthouse mobile ≥90.
6. Deliver: serve on localhost for review, then summarize — pages built, slots
   filled vs PHOTOS-NEEDED, QA results, and anything you flagged.

Work autonomously; only stop for decisions genuinely mine (missing endpoint, ambiguous
brand direction with no kit). Log assumptions in the final summary.
```

---

**Companion links** (same as spec header): wireframe viewer
https://claude.ai/code/artifact/ff83bac0-4d71-4774-9840-03476c463678 · image-map handoff
https://claude.ai/code/artifact/aa1a75ee-b2be-4a32-9882-cbf5df8ac1c1 · photo deck
`~/Wesite Mockup/_IMAGE-MAP-HANDOFF/Photo-Direction-Image-Map.pptx` (send that one to devs/clients).
