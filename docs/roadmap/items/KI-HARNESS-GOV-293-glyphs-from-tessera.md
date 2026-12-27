---
ki-id: KI-HARNESS-GOV-293
ki-area: GOV
title: Glyphs from Tessera
ki-theme: foundations
ki-component: authoring
ki-priority: low
ki-size: s
ki-assignee: work/ki.guilds
ki-status: cancelled
ki-resolution: returned
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-04T08:52:00Z
ki-updated-at: 2026-12-27T11:55:00Z
---

# Glyphs from Tessera

## Goal

Diagrams draw the same icons and symbols as the rest of the house's design, because `ki-diagrams` takes its glyphs from the design system's packages instead of drawing its own.

## Context

It lands once Tessera's icon and symbol packages are released. The rule: "`ki-diagrams`' glyphs are vendored from Tessera's icon and symbol packages." Its change row reads: before, "Glyphs drawn in the skill"; after, "Glyphs vendored from Tessera's icon and symbol packages". The skill draws them today in `skills/authoring/ki-diagrams/scripts/internal/ki-design-glyphs.ts`.

## Boundary

`ki-diagrams`' glyphs, vendored from the released packages with a drift check, and the skill's tests. It does not publish or change Tessera's packages, which packages-tessera owns.

## Cancelled

Cancelled on 27 December 2026 as returned to ideas, in cairn.apex change 10, step 2, which returns work not ready to build to ideas: it waits on packages-tessera releasing its icon and symbol packages. The idea now waits in Knowledge Islands Principal, at `+/_harbour/glyphs-from-tessera.md`, with its rule and change row. Nothing else is left outstanding.

## Discussion

### Release

packages-tessera must first release its icon and symbol packages: the skill cannot vendor them before they exist.

### Review

Lands under LAND-THEN-REVIEW; the owner's review of it rides on this record, as KI-HARNESS-GOV-290 sets out for these builds.

### Questions

None.
