# Instant Websites V2 - Production Readiness Audit

**Audit date:** August 25, 2026  
**Goal tested:** safely coordinate approximately three contractor website builds per day

## Executive finding

The original ZIP was **a collection of specifications and visual prototypes, not a production website builder**. The main dashboard was one large HTML file with hard-coded demo data. It looked interactive, but it had no backend, worker queue, real uploads, real agents, authentication, provider integrations, executable website templates or durable production records.

The debug pass repairs the local prototype and makes the missing production boundary explicit. It does not falsely label the ZIP “production ready.”

## What was in the original ZIP

| Item | Actual state |
|---|---|
| Agent HQ dashboard | Single-file browser mockup with hard-coded arrays |
| Agent controls | Mostly demo behavior; several buttons only showed a toast |
| Project intake | Name was kept; URL and target cities were discarded |
| Templates | No Templates navigation, template records or project selection |
| Pipeline | Visual editor, but deployment and approval order contradicted the Websites board |
| Persistence | None; refresh discarded all changes |
| Website engine | Referenced in documents but absent from the ZIP |
| Harvester / photo enhancer / SEO puller / validator | Referenced by path but absent from the ZIP |
| Backend / database / queue / auth | Absent |
| TPG presentation | Working self-contained HTML example |
| Wireframe viewer | Working visual reference, but invalid/incomplete HTML document structure |
| Photo-direction PDF and Agent HQ PPTX | Readable visual references |
| Brand assets | Valid logo exports plus one empty `website-screenshot.webp` file |

## Defects found and repaired in the local prototype

| Severity | Defect | Repair |
|---|---|---|
| P0 | Project URL and target cities were collected, then discarded | Three-step intake now retains all entered contractor, asset and delivery fields and accepts a manual source brief when no website exists |
| P0 | Approval gate came before Shipwright, while Websites claimed an already-deployed preview was awaiting approval | Canonical flow is now QA -> Preview -> Approval -> Production |
| P0 | No Templates area or template selection at project kickoff | Added Templates navigation, readiness contracts and preselection in New project |
| P0 | No executable template truth; mockup implied templates were ready | All three current records are honestly marked Specification only / Reference only and Build is gated |
| P0 | Agent drawer lacked input/output contracts | Added Required inputs, Deliverables, Pass gate, Escalation, dependencies, handoffs, capacity, runtime and run history |
| P0 | API keys could be typed into a client-side field | Removed secret-value entry; the UI stores environment-variable references only |
| P1 | Agent edits, file removals and API toggles mutated state even when Cancel was used | Drawer now edits an isolated draft; only Save commits |
| P1 | “Add file” added a random demo filename | Uses a real file picker and clearly labels that only metadata is stored locally |
| P1 | “Add script,” “Add API” and “New agent” were non-functional/toast-only | Implemented editable references and disabled-by-default agent creation |
| P1 | Nothing survived refresh | Added versioned local persistence with safe fallback when storage is unavailable |
| P1 | No daily production capacity or overflow control | Added three protected daily slots, automatic future date/slot assignment and per-agent WIP/capacity |
| P1 | Project progress hid template version, readiness and blockers | Project cards now expose template/version, due date, priority, readiness, gate and human blocker |
| P1 | Revision note could be detached from the project lifecycle | Rejection becomes a project gate; cycle N+1 returns to Build and retains the note |
| P1 | Approved preview and production publish were treated as one state | Added separate Approved for production and Production states |
| P1 | Local buttons implied they performed a real production deployment | The prototype now labels this as recording an externally verified publish; deployment integration remains a backend blocker |
| P1 | Main dashboard was an unmaintainable 81 KB single file | Split valid HTML, CSS, seed data, application logic and tests into separate folders |
| P1 | HTML injection controls were inconsistent across dynamic fields | Dynamic project, template, file, agent and note values are escaped; external URLs are protocol-checked |
| P2 | Dashboard document had no doctype, language, charset or viewport | Added a valid HTML document shell and semantic dialog/navigation attributes |
| P2 | Wireframe viewer had no document shell and unclear 15/16 photo wording | Added valid HTML structure and “15 core slots + roofing variant” wording |
| P2 | Multiple old documents claimed to be the source of truth | Added one canonical spec and a clear decision order in `README.md` |
| P2 | macOS metadata and an empty WebP polluted the deliverable | Removed from the cleaned package |

## Logic corrections for contractor websites

The new canonical contract explicitly requires:

- NAP and business identity with source/confidence
- Main market, service cities and priority services
- License/registration state, insurance/credentials, warranty and approved offer
- GBP/review links and real proof
- Logo variants, photo source, photo-use permission and exact photo-slot mapping
- Real form/lead destination and approval owner
- Versioned template and page manifest
- Data provider, timestamp and actual SEO API cost
- Honest placeholders instead of guessed facts
- Desktop, 375px mobile, interaction, content, image and launch QA

Curator was added because the original roster jumped from Harvest straight to SEO/Build. For contractors, brand, photo permission, watermark rejection, proof selection and claims approval are a separate hard gate. Herald remains outside the website-production critical path.

## What still blocks real three-sites-per-day production

These are implementation blockers, not cosmetic improvements:

1. **Executable template packages** - HTML/components, styles, assets, generator, validator and regression fixture for each template
2. **Actual engine scripts** - harvester, image enhancer, SEO data puller, page generator, site validator, smoke test and deploy runner
3. **Backend control plane** - authenticated database, audit history, object storage and provider configuration
4. **Durable worker queue** - retries, timeouts, idempotency, per-agent concurrency and dead-letter handling
5. **Real file uploads** - the local prototype stores filename metadata only
6. **Real agent execution and events** - no agent currently runs from this ZIP
7. **Preview/production deployment integration** - no Vercel or Cloudflare calls are made by this prototype
8. **Approval links and permissions** - no external client approval identity exists yet
9. **Operational observability** - run logs, alerting, cost ingestion and failure recovery
10. **Browser-level regression suite** - required once the real runtime and templates are present

Until item 1 exists, the correct dashboard behavior is to block Draftsman. A specification is not a build template.

## Verification completed

- ZIP integrity passed before changes.
- Dashboard seed and application JavaScript pass `node --check`.
- `Dashboard/tests/static-check.mjs` passes with:
  - 99 unique HTML IDs
  - 7 complete agent contracts
  - 3 template records
  - 7 project records
  - 9 pipeline nodes and 9 valid edges
  - unique daily production slots
  - valid project/template/site references
  - Preview -> Approval -> Production order
  - dated three-per-day overflow scheduling fixture
  - Build, Approval and Production blocker fixtures
  - no secret-like seeded credential values
- Dashboard HTML, CSS, seed and application assets resolve locally.
- Dashboard, wireframe and presentation entry points plus their local assets return HTTP 200 from a local server.
- The 11-slide Agent HQ deck rendered successfully for visual inspection.
- The 16-page photo-direction PDF and 6-page brand-logo PDF rendered successfully for visual inspection.
- TPG presentation and wireframe inline JavaScript were syntax-checked.
- `QA/package-check.mjs` passed across all HTML documents, inline scripts and local asset references.

Later-stage seed records are explicitly labeled **imported demo fixtures** because their source builds live outside this ZIP. They are not evidence that the absent templates can currently generate a site.

## Recommended next build order

1. Turn **Contractor Core - 18 Section** into the first executable, validated template package.
2. Add one complete regression fixture with known inputs and expected five-page output.
3. Build the database/job/event foundation around the canonical contracts.
4. Connect Scout -> Curator -> Samurai -> Draftsman -> Inspector locally for one end-to-end fixture.
5. Add Preview -> approval link -> production publish.
6. Run three fixtures concurrently, measure first-pass QA and fix the bottleneck.
7. Only then promote the second template to Production ready.

This order proves one reliable production lane before multiplying template complexity.
