---
ki-id: KI-HARNESS-GOV-263
ki-area: GOV
title: Guarded hooks prepare
ki-theme: foundations
ki-component: repository
ki-priority: low
ki-size: s
ki-assignee: work/ki.guilds
ki-status: cancelled
ki-resolution: merged
ki-resolution-target: KI-HARNESS-GOV-262
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-02T09:26:00Z
ki-updated-at: 2026-12-27T11:55:00Z
---

# Guarded hooks prepare

## Goal

SCR-5's canonical `prepare` script sets `core.hooksPath` only inside a Git checkout, so that an install from a `git archive` export no longer fails.

## Context

`ki-engineering`'s standard, at line 218 of `skills/repository/ki-engineering/references/standard-engineering.md`, makes `prepare` exactly `git config core.hooksPath .githooks`, followed by the isolated depcruise install where that root exists, and SCR-5 warns on any other form. On 22 October 2026 HNR > SoP reported, from HNR 5G Emerge Phase 2, that every repository copying that text fails `bun install` from a `git archive` export, as hand deploys and CI use, because there is no `.git` to configure. 5g-emerge-phase2 `0bdbf77` and 5g-emerge-phase3 fixed their copies locally, which SCR-5 now flags as drift. It reached the harness owner in KI > SoP's HARNESS-DEFECTS line of 25 October.

Harvested from ki.reg.guilds' legacy and carried into ki.guilds; on 26 November 2026 Loreward settled that one read-only run checks the legacy's harvest items, feedback lines and parked queries against the backpack, drops what has landed and files the rest as triage records, each keeping its parked recommendation (GUILD-HARVEST). Kris released ki.guilds on 2 December 2026, and that day's run found this still open on backpack `main` at `927c5cc0c`. The report is in the [baseline rollout's messages](https://github.com/krisb/ki-cairn-store/blob/52f61601eaa0cb3cadc635c31207050579c5ef65/work-legacy/batch-01-initial/ki/ki.sop.main/folded/ki.prj.baseline-rollout/messages.md).

## Boundary

The canonical `prepare` text, SCR-5's accepted forms and CONFORM's repair in `ki-engineering`, and any `ki-repo` hook text that repeats it. No change to the hooks themselves.

## Cancelled

Cancelled on 27 December 2026 as merged into KI-HARNESS-GOV-262, in the consolidation pass of cairn.apex change 10, step 2: each is a small checker defect an island reported through the same harvest, fixed and tested in one pass. Its goal, context, boundary and open questions are carried in that record's Discussion under "Guarded hooks prepare". Nothing else is left outstanding.

## Discussion

### SCR-5-GUARD: Should the canonical `prepare` guard its Git step?

- a) Adopt `if [ -e .git ]; then git config core.hooksPath .githooks; fi && …`, the form the two HNR repositories already use, accept it under SCR-5 and let CONFORM write it. Recommended, high confidence: the reporter's proposal, proved in two repositories, and `-e` also covers a linked worktree's `.git` file.
- b) Keep the unconditional form and document `git archive` installs as unsupported.
