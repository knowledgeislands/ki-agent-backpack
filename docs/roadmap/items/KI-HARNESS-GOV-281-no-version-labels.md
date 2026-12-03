---
ki-id: KI-HARNESS-GOV-281
ki-area: GOV
title: No version labels
ki-theme: foundations
ki-component: repository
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

# No version labels

## Goal

`ki-engineering` says whether version labels such as V1 and V2 may appear in code, names, routes and copy.

## Context

From hnr.prj.site-robots in November 2026: V1, V2 and the like never appear in code, file names, routes, alt text, copy or record titles; source-store file names are exempt. `ki-engineering`'s standard has no such rule today.

Harvested from ki.reg.guilds' legacy and carried into ki.guilds; on 26 November 2026 Loreward settled that one read-only run checks the legacy's harvest items, feedback lines and parked queries against the backpack, drops what has landed and files the rest as triage records, each keeping its parked recommendation (GUILD-HARVEST, in [Skills-refresh proposals (20), Steps 5.3](https://github.com/krisb/ki-cairn-store/blob/97b6748506411a3fb5f7dbbe481d3a93a52b733e/work/ki/ki.guilds/20-skills-refresh-proposals.change.md#53-legacy-harvest-guild-harvest-settled-by-loreward-26-november-2026)). Kris released ki.guilds on 2 December 2026, and that day's run found this still open on backpack `main` at `927c5cc0c`. The item is in the [legacy harvest list](https://github.com/krisb/ki-cairn-store/blob/52f61601eaa0cb3cadc635c31207050579c5ef65/work-legacy/batch-01-initial/ki/ki.reg.guilds/skills/harvest.md), naming `ki-engineering` as its owner.

## Boundary

One naming rule in `ki-engineering`, and a mechanical check only if it can avoid false positives such as API versions.

## Discussion

### VERSION-LABELS: Should the rule be a house rule?

- a) Yes, as a judgement rule: name a thing for what it is, never its version, with source-store file names and external API versions exempt. Recommended, medium confidence: one project's rule, but it matches how the backpack already names things.
- b) Leave it with the project.
