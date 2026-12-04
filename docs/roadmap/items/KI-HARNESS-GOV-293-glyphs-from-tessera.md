---
ki-id: KI-HARNESS-GOV-293
ki-area: GOV
title: Glyphs from Tessera
ki-theme: foundations
ki-component: authoring
ki-priority: low
ki-size: s
ki-assignee: work/ki.guilds
ki-status: triage
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-04T08:52:00Z
ki-updated-at: 2026-12-04T08:52:00Z
---

# Glyphs from Tessera

## Goal

Diagrams draw the same icons and symbols as the rest of the house's design, because `ki-diagrams` takes its glyphs from the design system's packages instead of drawing its own.

## Context

ki.summit's change Skills learning (23), step 1, "Land the answered builds", handed down to ki.guilds by ki.summit's Regroup for delivery (35), step 2, on 3 December 2026. GLYPHS-TESSERA a lands once Tessera's icon and symbol packages are released. Its outline, section 4.1, sets it: "`ki-diagrams`' glyphs are vendored from Tessera's icon and symbol packages." Its change row reads: before, "Glyphs drawn in the skill"; after, "Glyphs vendored from Tessera's icon and symbol packages". The skill draws them today in `skills/authoring/ki-diagrams/scripts/internal/ki-design-glyphs.ts`.

## Boundary

`ki-diagrams`' glyphs, vendored from the released packages with a drift check, and the skill's tests. It does not publish or change Tessera's packages, which packages-tessera owns.

## Discussion

### Release

The packages must exist before the skill can vendor them. **Blocked:** Gilder · since 2026-12-04 · on the release of Tessera's icon and symbol packages

### Review

Lands under LAND-THEN-REVIEW; the owner's review of it rides on this record, as KI-HARNESS-GOV-290 sets out for the change's builds.

### Questions

None: the change's questions were decided on 3 December 2026.
