# Changelog

## Dashboard layout - August 25, 2026

- Added drag-to-swap reordering of the six main Agent HQ dashboards in the sidebar.
- Added a star pin so any dashboard can open first on load.
- Added keyboard Alt+Up/Alt+Down reordering and a Reset layout control.
- Persisted dashboard order and home view with the existing local prototype state.

## Debug revision - August 25, 2026

- Rebuilt Agent HQ as a valid, maintainable HTML/CSS/JavaScript prototype.
- Added Templates navigation, template readiness and template selection at intake.
- Added a progressive contractor intake that retains business, asset and delivery facts.
- Added full input/output/pass/escalation contracts for seven agents, including the missing brand/photo gate.
- Added three protected daily production slots, automatic dated overflow slots, WIP/capacity and blocker visibility.
- Corrected the lifecycle to QA -> Preview -> Approval -> Production with written rejection cycles.
- Added versioned local persistence and transactional Save/Cancel agent editing.
- Removed client-side API-key entry; connections retain environment-variable names only.
- Added the canonical system spec, production-readiness audit and no-dependency checks.
- Extracted and fixture-tested the blocker, approval and dated-slot logic.
- Clarified which documents are canonical, specialist references or historical/bootstrap material.
- Repaired the wireframe viewer document shell and photo-slot terminology.
- Removed macOS metadata and an empty WebP placeholder from the cleaned package.
