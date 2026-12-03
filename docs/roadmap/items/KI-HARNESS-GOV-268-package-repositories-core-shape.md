---
ki-id: KI-HARNESS-GOV-268
ki-area: GOV
title: Package repositories core shape
ki-theme: foundations
ki-component: keystone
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

# Package repositories core shape

## Goal

`ki-repo` settles whether a package repository is one of its core shapes, now that a second package repository exists.

## Context

`ki-repo` keeps a list of core shapes (`skills/keystone/ki-repo/references/standard-repository.md`, 4.2.2: `ki-repo-dotfiles-chezmoi`, `ki-repo-backpack`, `ki-repo-homebrew-tap`, `ki-repo-mcp`, `ki-repo-tools` and `ki-repo-website`). `ki-repo-packages` works as an add-on to the general Project shape. Kris said on 7 November 2026: "It seems like it's a new repo shape really, doesn't it?" The parked recommendation kept it an add-on until a second package repository appeared; the blind reviewer preferred a core shape, noting that `ki-repo`'s detection list leaves `ki-repo-packages` out. That trigger has now fired: `packages-stoa` and `packages-tessera` both declare `[skills.ki-repo-packages]` with `primary_shape = "ki-repo-project"`.

Harvested from ki.reg.guilds' legacy and carried into ki.guilds; on 26 November 2026 Loreward settled that one read-only run checks the legacy's harvest items, feedback lines and parked queries against the backpack, drops what has landed and files the rest as triage records, each keeping its parked recommendation (GUILD-HARVEST, in [Skills-refresh proposals (20), Steps 5.3](https://github.com/krisb/ki-cairn-store/blob/97b6748506411a3fb5f7dbbe481d3a93a52b733e/work/ki/ki.guilds/20-skills-refresh-proposals.change.md#53-legacy-harvest-guild-harvest-settled-by-loreward-26-november-2026)). Kris released ki.guilds on 2 December 2026, and that day's run found this still open on backpack `main` at `927c5cc0c`. The question's full text is in the [legacy discussions](https://github.com/krisb/ki-cairn-store/blob/52f61601eaa0cb3cadc635c31207050579c5ef65/work-legacy/batch-01-initial/ki/ki.reg.guilds/discussions.md).

## Boundary

`ki-repo`'s core shape list, its detection of declared skills and its per-shape commit hooks, and the two package repositories' `primary_shape`, changed as owner work in each.

## Discussion

### PKG-PRIMARY: Should package repositories stay an add-on to the general Project shape, or join `ki-repo`'s core shapes?

- a) Keep it as an add-on for now, and revisit when a second package repository appears. The parked recommendation, medium confidence: the add-on already does the whole job without touching `ki-repo`, and one repository was thin evidence for a new core kind. Its revisit condition is now met.
- b) Make it a core shape now: add it to `ki-repo`'s list, its detection and its commit hooks, then let `packages-stoa` and `packages-tessera` select it as their primary shape. Preferred by the blind review, and the case for it is stronger with two repositories.
