---
ki-id: KI-HARNESS-GOV-263
ki-area: GOV
title: Guarded hooks prepare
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

# Guarded hooks prepare

## Goal

SCR-5's canonical `prepare` script sets `core.hooksPath` only inside a Git checkout, so that an install from a `git archive` export no longer fails.

## Context

`ki-engineering`'s standard, at line 218 of `skills/repository/ki-engineering/references/standard-engineering.md`, makes `prepare` exactly `git config core.hooksPath .githooks`, followed by the isolated depcruise install where that root exists, and SCR-5 warns on any other form. On 22 October 2026 HNR > SoP reported, from HNR 5G Emerge Phase 2, that every repository copying that text fails `bun install` from a `git archive` export, as hand deploys and CI use, because there is no `.git` to configure. 5g-emerge-phase2 `0bdbf77` and 5g-emerge-phase3 fixed their copies locally, which SCR-5 now flags as drift. It reached the harness owner in KI > SoP's HARNESS-DEFECTS line of 25 October.

Harvested from ki.reg.guilds' legacy and carried into ki.guilds; on 26 November 2026 Loreward settled that one read-only run checks the legacy's harvest items, feedback lines and parked queries against the backpack, drops what has landed and files the rest as triage records, each keeping its parked recommendation (GUILD-HARVEST, in [Skills-refresh proposals (20), Steps 5.3](https://github.com/krisb/ki-cairn-store/blob/97b6748506411a3fb5f7dbbe481d3a93a52b733e/work/ki/ki.guilds/20-skills-refresh-proposals.change.md#53-legacy-harvest-guild-harvest-settled-by-loreward-26-november-2026)). Kris released ki.guilds on 2 December 2026, and that day's run found this still open on backpack `main` at `927c5cc0c`. The report is in the [baseline rollout's messages](https://github.com/krisb/ki-cairn-store/blob/52f61601eaa0cb3cadc635c31207050579c5ef65/work-legacy/batch-01-initial/ki/ki.sop.main/folded/ki.prj.baseline-rollout/messages.md).

## Boundary

The canonical `prepare` text, SCR-5's accepted forms and CONFORM's repair in `ki-engineering`, and any `ki-repo` hook text that repeats it. No change to the hooks themselves.

## Discussion

### SCR-5-GUARD: Should the canonical `prepare` guard its Git step?

- a) Adopt `if [ -e .git ]; then git config core.hooksPath .githooks; fi && …`, the form the two HNR repositories already use, accept it under SCR-5 and let CONFORM write it. Recommended, high confidence: the reporter's proposal, proved in two repositories, and `-e` also covers a linked worktree's `.git` file.
- b) Keep the unconditional form and document `git archive` installs as unsupported.
