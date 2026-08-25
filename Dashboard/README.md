# Agent HQ Dashboard

The dashboard is a no-build local prototype of the Paint & Profits production control plane.

## Files

```text
Dashboard/
├── pp-agent-hq.html          # entry page
├── assets/
│   ├── dashboard.css        # visual system and responsive layout
│   └── dashboard.js         # rendering, interactions, local persistence and workflow logic
├── data/
│   ├── seed.js              # versioned demo data and full agent contracts
│   └── logic.js             # tested blockers, approval gates and dated capacity rules
└── tests/
    └── static-check.mjs     # Node-only contract and package validation
```

`Agent-HQ-Recap.md` describes the earlier single-file mockup and remains historical context.

## What works locally

- Dashboard navigation, drag-to-swap sidebar order, pin-as-home and dynamic counts
- Three protected daily production slots and automatic future date/slot assignment
- Drafts kept outside production WIP until intake is ready
- Projects with priority, due date, readiness, blockers and template version
- Templates library and project preselection
- Progressive contractor intake that retains every entered field
- Agent contract drawer with Save/Cancel draft semantics
- Knowledge-file metadata selection, script references and environment-variable connection references
- Pipeline editing and canonical Preview -> Approval -> Production flow
- Approve, reject with required note, revision cycle and production publish states
- Versioned browser persistence

## Prototype boundary

The page does not run website agents or upload file bytes. It does not call Vercel, DataForSEO, SEOData, Semrush, Figma, Google, Cloudflare or an AI model. These require the production backend described in `../CANONICAL-SYSTEM-SPEC.md`.

## Validate

From the package root:

```bash
node Dashboard/tests/static-check.mjs
node QA/package-check.mjs
```

API keys must never be added to `data/seed.js`. Use only environment-variable names in the dashboard; store real secrets in the eventual server/Vercel environment.
