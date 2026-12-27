---
ki-id: KI-HARNESS-GOV-283
ki-area: GOV
title: Archify showcase layout
ki-theme: foundations
ki-component: authoring
ki-priority: low
ki-size: s
ki-assignee: work/ki.guilds
ki-status: cancelled
ki-resolution: merged
ki-resolution-target: KI-HARNESS-GOV-279
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-02T09:26:00Z
ki-updated-at: 2026-12-27T11:55:00Z
---

# Archify showcase layout

## Goal

`ki-diagrams` carries the Archify layout lessons 5G Emerge Phase 3 found for a showcase diagram.

## Context

From hnr.prj.5g-emerge-phase3 in November 2026: route through one hub node, fit within 1440 by 900, look at it in light and dark, and set `ARCHIFY_UPDATE_CHECK_DISABLED=1` for unattended runs. `ki-diagrams`' standard already covers dual light and dark export and Archify's own layout facts (corrected on backpack `main` `927c5cc0c`), but not the hub routing, the viewport fit or the update-check switch.

Harvested from ki.reg.guilds' legacy and carried into ki.guilds; on 26 November 2026 Loreward settled that one read-only run checks the legacy's harvest items, feedback lines and parked queries against the backpack, drops what has landed and files the rest as triage records, each keeping its parked recommendation (GUILD-HARVEST). Kris released ki.guilds on 2 December 2026, and that day's run found this still open on backpack `main` at `927c5cc0c`. The item is in the [legacy harvest list](https://github.com/krisb/ki-cairn-store/blob/52f61601eaa0cb3cadc635c31207050579c5ef65/work-legacy/batch-01-initial/ki/ki.reg.guilds/skills/harvest.md), naming `ki-diagrams` as its owner.

## Boundary

Layout guidance and the unattended-run switch in `ki-diagrams`. No diagram is redrawn from here.

## Cancelled

Cancelled on 27 December 2026 as merged into KI-HARNESS-GOV-279, in the consolidation pass of cairn.apex change 10, step 2: each is one learning from the same harvest of HNR project work, to be placed in its owner skill or let go, in one pass. Its goal, context, boundary and open questions are carried in that record's Discussion under "Archify showcase layout". Nothing else is left outstanding.

## Discussion

### ARCHIFY-SHOWCASE: How do the lessons land?

- a) The update-check switch as a rule for unattended runs, checked against Archify's current release first; the hub routing and the 1440 by 900 fit as layout guidance for showcase diagrams. Recommended, medium confidence: the switch is mechanical and general, the layout one project's taste.
- b) Leave them with the project.
