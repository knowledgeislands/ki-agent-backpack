---
ki-id: KI-HARNESS-GOV-271
ki-area: GOV
title: Website content patterns from the 5G Emerge and robots sites
ki-component: repository
ki-priority: low
ki-size: m
ki-assignee: work/ki.guilds
ki-status: triage
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-02T09:26:00Z
ki-updated-at: 2026-12-02T09:26:00Z
---

# Website content patterns from the 5G Emerge and robots sites

## Goal

`ki-repo-website-content` carries three patterns two HNR site projects proved: a publication-boundary build gate, agent access for a static site, and image slots.

## Context

Harvest replies of November 2026, none yet in `skills/repository/ki-repo-website-content/`:

- **Publication-boundary build gate** (hnr.prj.5g-emerge-phase3): a private site's smoke suite fails on any email address or finance marker in its output.
- **Agent access for a static site** (hnr.prj.5g-emerge-phase3): `llms.txt`, a versioned data index and read-only WebMCP tools. No skill covers it.
- **Image slots** (hnr.prj.site-robots): every site image gets a fixed slot (path, pixel size, transparency) holding a plain placeholder until art exists, with a slot guide and a reusable image prompt, so files land under slot names with no code change; generated images carry no text.

Harvested from ki.reg.guilds' legacy and carried into ki.guilds; on 26 November 2026 Loreward settled that one read-only run checks the legacy's harvest items, feedback lines and parked queries against the backpack, drops what has landed and files the rest as triage records, each keeping its parked recommendation (GUILD-HARVEST, in [Skills-refresh proposals (20), Steps 5.3](https://github.com/krisb/ki-cairn-store/blob/97b6748506411a3fb5f7dbbe481d3a93a52b733e/work/ki/ki.guilds/20-skills-refresh-proposals.change.md#53-legacy-harvest-guild-harvest-settled-by-loreward-26-november-2026)). Kris released ki.guilds on 2 December 2026, and that day's run found this still open on backpack `main` at `927c5cc0c`. The items are in the [legacy harvest list](https://github.com/krisb/ki-cairn-store/blob/52f61601eaa0cb3cadc635c31207050579c5ef65/work-legacy/batch-01-initial/ki/ki.reg.guilds/skills/harvest.md), each naming `ki-repo-website-content` as its owner.

## Boundary

Three optional patterns in `ki-repo-website-content`'s standard, and a check only where one is mechanical. No site is changed from here.

## Discussion

### SITE-PATTERNS: How should the three patterns land?

- a) Ask each source project for its working files, then add each as an optional pattern with its trigger (a private site, a site meant for agents, a site with generated art), checks only for the publication gate. Recommended, medium confidence: each is proven in one project only, so optional patterns fit better than rules.
- b) Make the publication gate a rule for every private site now, and the other two optional.
- c) Leave them in the projects until a second site needs each.
