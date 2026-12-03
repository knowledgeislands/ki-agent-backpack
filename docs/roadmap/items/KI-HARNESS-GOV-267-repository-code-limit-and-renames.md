---
ki-id: KI-HARNESS-GOV-267
ki-area: GOV
title: Repository code limit, renames
ki-theme: foundations
ki-component: work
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

# Repository code limit, renames

## Goal

`ki-work-roadmap`'s standard says in words that a `repo_code` is at most 24 characters including any issuing area, and how a `repo_code` is renamed.

## Context

Two small gaps around `repo_code`:

- **REPO-CODE-CAP.** Personal's prefix survey found the 24-character limit only in the shared grammar. It is now in the roadmap standard as the pattern `[A-Z0-9][A-Z0-9-]{1,23}` (`skills/work/ki-work-roadmap/references/standard-repository-roadmaps.md` line 127), but only `work-identifiers.ts` says the limit includes an appended issuing area, and `ki-repo`'s standard still calls `repo_code` only "stable uppercase". Personal shortened its two site codes, so nothing waits on it.
- **LEGACY-PREFIX.** Whether a `repo_code` rename stays a one-sweep change. Renames are rare and Personal's ran as one sweep, while an allowance for old prefixes would cost two checkers and tools-ki. Parked under the 27 October 2026 bulk reading, to come back at the next rename.

Harvested from ki.reg.guilds' legacy and carried into ki.guilds; on 26 November 2026 Loreward settled that one read-only run checks the legacy's harvest items, feedback lines and parked queries against the backpack, drops what has landed and files the rest as triage records, each keeping its parked recommendation (GUILD-HARVEST, in [Skills-refresh proposals (20), Steps 5.3](https://github.com/krisb/ki-cairn-store/blob/97b6748506411a3fb5f7dbbe481d3a93a52b733e/work/ki/ki.guilds/20-skills-refresh-proposals.change.md#53-legacy-harvest-guild-harvest-settled-by-loreward-26-november-2026)). Kris released ki.guilds on 2 December 2026, and that day's run found this still open on backpack `main` at `927c5cc0c`. The REPO-CODE-CAP line is in the [baseline rollout's messages](https://github.com/krisb/ki-cairn-store/blob/52f61601eaa0cb3cadc635c31207050579c5ef65/work-legacy/batch-01-initial/ki/ki.sop.main/folded/ki.prj.baseline-rollout/messages.md), and LEGACY-PREFIX in the [legacy discussions](https://github.com/krisb/ki-cairn-store/blob/52f61601eaa0cb3cadc635c31207050579c5ef65/work-legacy/batch-01-initial/ki/ki.reg.guilds/discussions.md).

## Boundary

The `repo_code` wording in `ki-work-roadmap`'s standard and the pointer to it from `ki-repo`'s. The grammar itself does not change.

## Discussion

### REPO-CODE-CAP: Should the standard state the limit in words?

- a) State in `ki-work-roadmap`'s standard that a `repo_code` is at most 24 characters including any issuing area appended to it, and point `ki-repo`'s `repo_code` sentence at it. Recommended, high confidence: the reporter's ask, and the grammar already enforces it.
- b) Leave the pattern as the only statement.

### LEGACY-PREFIX: Does a `repo_code` rename stay a one-sweep change?

- a) Write the one-sweep rename into `ki-work-roadmap`: every record, link and reference is renamed in one change, with no allowance for the old prefix. Recommended, the parked recommendation: renames are rare and an allowance costs two checkers and tools-ki.
- b) Add an allowance so old-prefix identifiers stay valid after a rename.
