# Instant Websites V2 - Canonical System Spec

**Paint & Profits - canonical debug revision - August 25, 2026**

This file resolves conflicts across the older prompts, recaps and design documents. It defines the operating logic required to produce contractor websites safely at a target of **three websites per day**.

## 1. Product boundary

The product supports two explicitly different delivery modes. They must never be mixed silently.

| Mode | Standard scope | Purpose | Completion point |
|---|---|---|---|
| **5-page sales mockup** | Home + 3 genuinely localized area pages + 1 flagship service page | Fast, pitch-ready redesign preview | QA-passed preview URL plus pitch evidence and an honest swap-list |
| **Full client website** | An approved page manifest: all required services, areas, About, Projects, Contact, Blog, Thank-you, 404 and conditional pages | Paid production website | Approved production URL, real form/review integrations and launch verification |

A project records its mode at intake. Changing modes creates a scope change; it is not a hidden expansion of the original job.

## 2. Canonical website-production order

The dashboard and automation must use this order:

| Gate | Owner | Required input | Required output | Hard stop examples |
|---|---|---|---|---|
| 0. **Intake** | Operator | Business name, source URL, main market, contractor category, template and mode | Project ID, daily slot or queued date | Invalid/duplicate identity; no source URL or manual brief |
| 1. **Harvest** | Scout | Validated basics and manual overrides | `brief.json`, source report, raw-photo manifest, current-site screenshots and explicit gaps | Conflicting NAP; blocked source; no trustworthy business identity |
| 2. **Brand & Photos** | Curator | Scout brief, raw assets, template photo contract and permission status | `brand.json`, approved `photo-map.json`, claims register and exact client shot list | Unconfirmed photo use; watermarks; competitor assets; fake before/after pair; inaccessible palette |
| 3. **SEO** | Samurai | Canonical market/services plus allowed data source | `gap-brief.md`, `seo-targets.csv`, source/time/cost record | Invented data; ambiguous local competitor; unresolved market; unapproved paid pull |
| 4. **Build** | Draftsman | **Build-ready template version**, brief, brand/photo package, SEO map and page manifest | Generated site, build manifest, fabrication swap-list and missing-content register | Template package incomplete; upstream contract missing; rejected image requested |
| 5. **QA** | Inspector | Immutable build and all upstream contracts | Structural report, desktop/mobile screenshots, interaction results and revision evidence | Any P0/P1 defect; wrong city/phone/map; failed form; unverified image; mobile overflow |
| 6. **Preview** | Shipwright | Inspector PASS and immutable artifact | Verified preview URL and deploy manifest | Dirty/unversioned artifact; failed preview smoke test |
| 7. **Approval** | Human owner/client | Preview URL, evidence and swap-list | Approved or Not approved with a required written note | No decision owner; rejection without a specific note |
| 8. **Production** | Shipwright | Approval record and completed real-launch swap-list | Production URL, domain/DNS result, artifact hash and rollback target | No approval; mockup labels/fake reviews remain; form destination missing; permission unresolved |

**Herald is post-launch work.** GBP content is useful for retained clients, but it is not on the critical path for producing a website.

## 3. Approval and deployment logic

The previous files contradicted each other. The correct order is:

```text
Inspector PASS -> Preview deploy -> Pending review -> Approve -> Production publish
                                           |
                                           -> Not approved + required note -> Build cycle N+1
```

- A preview URL must exist so the approver has something real to review.
- Approval authorizes production. It does not authorize the earlier preview.
- Rejection retains the preview and written note as history.
- The project returns to Draftsman at cycle `N+1`.
- Inspector must quote each revision note and the evidence that proves it is fixed.
- A new verified preview returns to Pending review.

## 4. What every agent record must show

Clicking an agent must expose these details; an SOP alone is insufficient:

1. Mission and current stage
2. Required input artifacts
3. Exact output artifacts
4. Objective pass gate
5. Escalation conditions - facts the agent may never guess
6. Upstream dependencies and downstream handoff owner
7. Model, primary data source and allowed fallbacks
8. API **environment-variable references**, never secret values
9. Knowledge-file references and whether each file actually exists
10. Script references and whether the executable is present
11. Version, average runtime, cost, maximum parallel runs and current load
12. Recent run history, result and project

Edits use draft semantics: **Save** commits; **Cancel** discards. File removals, API toggles and script edits may not mutate live agent state before Save.

## 5. Contractor intake contract

Intake stays progressively revealed so kickoff is fast, but downstream gates receive all necessary contractor facts.

### Step 1 - minimum kickoff

- Business name
- Current website URL or a manual source brief
- Main city/metro and state
- Contractor category
- Selected template and delivery mode

These fields are enough to create a project and start Harvest.

### Step 2 - business and conversion facts

- Real phone and email
- Priority services
- At least three target cities for the standard 5-page mockup
- Owner/founder when relevant
- Years in business
- License/registration status, including “not required” when verified
- Insurance, certifications and badges that may be shown
- Approved warranty and differentiators
- Approved offer/financing language, or explicit “none”
- Google Business Profile and real review links
- Hours, address/service-area model and social profiles

### Step 3 - assets and delivery

- Logo source and light/dark variants when available
- Client photo folder and confirmed permission to use it
- Figma/reference link when applicable
- Real lead destination: GHL/webhook/inbox
- Approval owner/contact
- Internal due date and priority
- Manual notes; these override harvested guesses

Missing optional data may not prevent Harvest. The project must stop at the gate that needs the missing fact.

## 6. Template contract

A card in the Templates screen is not automatically a usable website template. Every template needs:

- Stable template ID and immutable version
- Supported niche(s) and delivery mode(s)
- Exact page manifest and locked homepage structure
- Required client inputs and photo-slot contract
- Reusable HTML/components/styles/assets
- One deterministic generator or build command
- Structural validator and smoke test
- Desktop and 375px responsive verification
- Accessibility, performance and SEO budgets
- A regression fixture with expected output
- Changelog, known limitations and rollback version

A template is **Production ready** only when all of these exist and pass. “Specification only” and “Reference only” templates can be selected for planning, but Draftsman must stop before Build.

### Current ZIP truth

The ZIP contains specifications and references for:

- Contractor Core - 18 Section
- Emery Lane - Luxury Builder
- Roofing Core - Regional

It does **not** contain the executable template packages, generators or validators referenced by the historical documents. Therefore the repaired dashboard truthfully reports **0 build-ready templates**.

Any seed record shown past Build is labeled as an imported demo fixture with an external artifact source. It must not be counted as output from this ZIP.

## 7. Three-websites-per-day operating model

Three sites per day is a capacity system, not a request to run more prompts at once.

### Protected daily slots

- Exactly three projects receive numbered production slots for the day.
- Additional projects go to the next queue; they do not silently increase work in progress.
- Every critical-path agent supports up to three parallel runs, but quality gates remain independent.
- A blocked project keeps its slot visible until an operator resolves or reschedules it.

### Required controls

| Control | Reason |
|---|---|
| Template version lock | Prevents one project changing while another is being built |
| Input completeness score | Shows whether downstream work will stall |
| Gate-specific blockers | Stops agents guessing contractor facts |
| Per-agent WIP/capacity | Exposes bottlenecks before deadlines slip |
| Project priority and due date | Prevents “rush” work hiding inside the normal queue |
| Immutable handoff artifacts | Lets each agent work without rereading an entire chat |
| First-pass QA rate | Measures quality, not only output count |
| Cycle time and revision count | Shows where production actually slows down |
| Token and data cost per site | Keeps the three-site target economically sensible |

### Success metrics

- Three QA-passed preview builds per planned day
- At least 90% first-pass QA after the templates stabilize
- Zero hard-rule violations
- Zero projects entering Build without a build-ready template and complete upstream contracts
- Every rejection linked to a specific revision cycle and verified fix
- Cost recorded as tokens + data APIs; data pulls retain their actual provider cost

## 8. SEO and presentation data

Canonical source order:

1. DataForSEO when `DATAFORSEO_LOGIN` and `DATAFORSEO_PASSWORD` are configured
2. SEOData API for presentation/keyword evidence when `SEODATA_API_KEY` is configured and selected
3. Supplied Semrush PDF/CSV or an explicitly approved paid Semrush pull
4. Generic local-service rules, clearly labeled as the fallback

Every pull records provider, timestamp, location, request scope and actual cost. APIs provide data; the build still applies local-market judgment. Never fabricate rankings, volume, traffic, review counts or schema facts.

## 9. Canonical contractor website rules

1. One keyword H1 per page.
2. Real city/state, phone, email and map are consistent everywhere.
3. Reviews sit directly below the hero/trust area.
4. A mockup may use clearly labeled sample reviews; a production site uses real reviews or a live/cached approved source only.
5. Never show a badge, license, award, warranty, financing claim or price that was not approved.
6. Never use watermarked, competitor, MLS/ARMLS/Zillow or unlicensed images.
7. Never fake a before/after pair. It must be the same property, angle and credible lighting.
8. Missing client-required photography becomes a visible honest placeholder plus an intake request.
9. Dropdown navigation lists only pages that exist.
10. Every form uses First name, Last name, Phone, Email, Service, City, optional details and consent; production also requires real validation, spam protection, a lead destination and conversion event.
11. Every keyword-gap or money-question answer is a substantive 200+ word content asset. General FAQs remain client-specific and useful; they are not padded solely to reach a number.
12. QA includes desktop, 375px mobile, forms, call links, maps, accordions/sliders, metadata, links/assets, accessibility and performance.

## 10. Photo-slot terminology

The apparent “15 versus 16” conflict is resolved as:

- **IMG-01 through IMG-15:** the 15 core cross-trade slots
- **IMG-16:** the roofing-specific subject swap contract applied to relevant core slots

The dashboard and future machine-readable photo schema should use “15 core slots + roofing variant,” not alternate between 15 and 16 without explanation.

## 11. Storage and security boundary

The current dashboard is a local prototype. Browser storage is suitable only for demonstrating state persistence.

The production app requires:

- Authenticated user/team access and role permissions
- Server-side project database with audit history
- Protected object storage for logos, photos, briefs, screenshots and build artifacts
- Durable job queue with retries, idempotency, timeouts and concurrency limits
- Worker logs and event history per run
- Secret manager / Vercel environment variables
- Provider usage/cost records
- Versioned templates and immutable build artifacts
- Backup, rollback and retention rules

Never store an API key in HTML, seed data, local storage or GitHub. Agent connections store environment-variable names only.

## 12. Resolved contradictions

| Older disagreement | Canonical decision |
|---|---|
| 5-page build vs full site | Two explicit delivery modes with separate page manifests |
| 15 vs 16 photo slots | 15 core slots + IMG-16 roofing variant |
| Approval before deployment vs approval of a deployed site | QA -> preview deploy -> approval -> production publish |
| 5-field vs 6-field forms | First, Last, Phone, Email, Service, City + optional details + consent |
| Every FAQ at 100, 100-200 or 200+ words | Keyword-gap/money-question assets are 200+; other FAQs are concise, specific and genuinely useful |
| “Dashboard built” vs demo-only controls | Dashboard is a functional local prototype; production backend remains a separate build |
| “Templates exist” vs no templates in ZIP | Template records exist; executable template packages are missing and Build remains gated |

This canonical spec stays authoritative until a newer version is deliberately approved and versioned.
