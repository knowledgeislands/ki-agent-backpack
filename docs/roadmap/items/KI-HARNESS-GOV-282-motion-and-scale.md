---
ki-id: KI-HARNESS-GOV-282
ki-area: GOV
title: Motion and scale
ki-theme: foundations
ki-component: design
ki-priority: low
ki-size: s
ki-assignee: work/ki.guilds
ki-status: triage
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-02T09:26:00Z
ki-updated-at: 2026-12-03T02:58:24Z
---

# Motion and scale

## Goal

`ki-design-system` carries the motion and scale rules the robots site found.

## Context

From hnr.prj.site-robots in November 2026: pointer parallax moves only the far and middle layers, keeps the foreground and standing figures fixed together, and respects reduced motion; characters keep a consistent scale. `ki-design-system`'s standard has no motion or parallax rule today.

Harvested from ki.reg.guilds' legacy and carried into ki.guilds; on 26 November 2026 Loreward settled that one read-only run checks the legacy's harvest items, feedback lines and parked queries against the backpack, drops what has landed and files the rest as triage records, each keeping its parked recommendation (GUILD-HARVEST, in [Skills-refresh proposals (20), Steps 5.3](https://github.com/krisb/ki-cairn-store/blob/97b6748506411a3fb5f7dbbe481d3a93a52b733e/work/ki/ki.guilds/20-skills-refresh-proposals.change.md#53-legacy-harvest-guild-harvest-settled-by-loreward-26-november-2026)). Kris released ki.guilds on 2 December 2026, and that day's run found this still open on backpack `main` at `927c5cc0c`. The item is in the [legacy harvest list](https://github.com/krisb/ki-cairn-store/blob/52f61601eaa0cb3cadc635c31207050579c5ef65/work-legacy/batch-01-initial/ki/ki.reg.guilds/skills/harvest.md), naming `ki-design-system` as its owner.

## Boundary

A motion and scale section in `ki-design-system`'s standard, as guidance for any repository that declares it.

## Discussion

### MOTION-SCALE: How do the rules land?

- a) As a short guidance section, with reduced motion as the one rule every design keeps and the parallax layering as a worked pattern. Recommended, medium confidence: reduced motion is general, the layering one site's practice.
- b) Leave them with the site.
