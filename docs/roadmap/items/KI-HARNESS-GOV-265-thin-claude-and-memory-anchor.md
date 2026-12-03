---
ki-id: KI-HARNESS-GOV-265
ki-area: GOV
title: Thin CLAUDE.md memory anchor
ki-theme: foundations
ki-component: keystone
ki-priority: medium
ki-size: s
ki-assignee: work/ki.guilds
ki-status: triage
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-02T09:26:00Z
ki-updated-at: 2026-12-03T02:58:24Z
---

# Thin CLAUDE.md memory anchor

## Goal

`ki-repo`'s RUNTIMES-J1 and `ki-repo-kb`'s MEM-2 can both pass in one knowledge base, so that a thin `CLAUDE.md` no longer breaks the memory anchor.

## Context

RUNTIMES-J1 (`skills/keystone/ki-repo/references/rubric.md` line 282) asks a multi-runtime repository for a shared `AGENTS.md` orientation with a thin Claude import. MEM-2 (`skills/repository/ki-repo-kb/references/rubric.md` line 150) asks that root `CLAUDE.md` or `AGENTS.md` anchor the memory cascade before substantive work. On 25 October 2026 Valle Armonia reported that reducing va-principal's `CLAUDE.md` to a bare `@AGENTS.md` import broke MEM-2, so it was restored, and RUNTIMES-J1 cannot pass there. MEM-2's wording now accepts `AGENTS.md` as the anchor, which may already settle it; whether MEM-2's checker reads the anchor through the import is the open point.

Harvested from ki.reg.guilds' legacy and carried into ki.guilds; on 26 November 2026 Loreward settled that one read-only run checks the legacy's harvest items, feedback lines and parked queries against the backpack, drops what has landed and files the rest as triage records, each keeping its parked recommendation (GUILD-HARVEST, in [Skills-refresh proposals (20), Steps 5.3](https://github.com/krisb/ki-cairn-store/blob/97b6748506411a3fb5f7dbbe481d3a93a52b733e/work/ki/ki.guilds/20-skills-refresh-proposals.change.md#53-legacy-harvest-guild-harvest-settled-by-loreward-26-november-2026)). Kris released ki.guilds on 2 December 2026, and that day's run found this still open on backpack `main` at `927c5cc0c`. The report is the HARNESS-FEEDBACK-2 line in the [baseline rollout's messages](https://github.com/krisb/ki-cairn-store/blob/52f61601eaa0cb3cadc635c31207050579c5ef65/work-legacy/batch-01-initial/ki/ki.sop.main/folded/ki.prj.baseline-rollout/messages.md).

## Boundary

The two rules' wording and checkers. Where the memory anchor text lives in each knowledge base is owner work in that repository.

## Discussion

### J1-MEM2: How do the thin import and the memory anchor fit together?

- a) MEM-2 accepts the anchor in `AGENTS.md` reached through `CLAUDE.md`'s import, and both rules say so; first check whether today's checker already does, and close this if it does. Recommended, medium confidence: it keeps one orientation home, which is the point of RUNTIMES-J1, and the rule text already names `AGENTS.md`.
- b) Name a knowledge base's memory anchor as a justified RUNTIMES-J1 exception, so `CLAUDE.md` keeps it.
