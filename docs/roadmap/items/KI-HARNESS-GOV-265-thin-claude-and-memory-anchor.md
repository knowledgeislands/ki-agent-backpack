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
ki-updated-at: 2026-12-04T08:52:00Z
---

# Thin CLAUDE.md memory anchor

## Goal

`ki-repo`'s RUNTIMES-J1 and `ki-repo-kb`'s MEM-2 can both pass in one knowledge base, so that a thin `CLAUDE.md` no longer breaks the memory anchor.

## Context

RUNTIMES-J1 (`skills/keystone/ki-repo/references/rubric.md` line 282) asks a multi-runtime repository for a shared `AGENTS.md` orientation with a thin Claude import. MEM-2 (`skills/repository/ki-repo-kb/references/rubric.md` line 150) asks that root `CLAUDE.md` or `AGENTS.md` anchor the memory cascade before substantive work. On 25 October 2026 Valle Armonia reported that reducing va-principal's `CLAUDE.md` to a bare `@AGENTS.md` import broke MEM-2, so it was restored, and RUNTIMES-J1 cannot pass there. MEM-2's wording now accepts `AGENTS.md` as the anchor, which may already settle it; whether MEM-2's checker reads the anchor through the import is the open point.

Harvested from ki.reg.guilds' legacy and carried into ki.guilds; on 26 November 2026 Loreward settled that one read-only run checks the legacy's harvest items, feedback lines and parked queries against the backpack, drops what has landed and files the rest as triage records, each keeping its parked recommendation (GUILD-HARVEST, in [Skills-refresh proposals (20), Steps 5.3](https://github.com/krisb/ki-cairn-store/blob/97b6748506411a3fb5f7dbbe481d3a93a52b733e/work/ki/ki.guilds/20-skills-refresh-proposals.change.md#53-legacy-harvest-guild-harvest-settled-by-loreward-26-november-2026)). Kris released ki.guilds on 2 December 2026, and that day's run found this still open on backpack `main` at `927c5cc0c`. The report is the HARNESS-FEEDBACK-2 line in the [baseline rollout's messages](https://github.com/krisb/ki-cairn-store/blob/52f61601eaa0cb3cadc635c31207050579c5ef65/work-legacy/batch-01-initial/ki/ki.sop.main/folded/ki.prj.baseline-rollout/messages.md).

## Boundary

The two rules' wording and checkers. Where the memory anchor text lives in each knowledge base is owner work in that repository.

MEM-2-IMPORT settles it, in ki.summit's change Skills learning (23), step 1, "Land the answered builds", handed down to ki.guilds by ki.summit's Regroup for delivery (35), step 2, on 3 December 2026, ready for a run beside FORMAT-SWEEP-CHECKED (KI-HARNESS-GOV-290). Its outline, section 4.1, sets it: "`ki-repo-kb`'s MEM-2 checker reads AGENTS.md when CLAUDE.md is only an `@AGENTS.md` import, so a repository that anchors the memory cascade in AGENTS.md passes; the rule is unchanged." Its change row reads: before, "Reads the first of CLAUDE.md or AGENTS.md"; after, "Follows a thin CLAUDE.md's `@AGENTS.md` import". This record carries that build rather than a second record.

## Discussion

### Review

Lands under LAND-THEN-REVIEW; the owner's review of it rides on this record, as KI-HARNESS-GOV-290 sets out for the change's builds.

### J1-MEM2: How do the thin import and the memory anchor fit together?

Answered as a) by MEM-2-IMPORT: the checker follows the import and the rule is unchanged, so RUNTIMES-J1's wording needs no exception.

- a) MEM-2 accepts the anchor in `AGENTS.md` reached through `CLAUDE.md`'s import, and both rules say so; first check whether today's checker already does, and close this if it does. Recommended, medium confidence: it keeps one orientation home, which is the point of RUNTIMES-J1, and the rule text already names `AGENTS.md`.
- b) Name a knowledge base's memory anchor as a justified RUNTIMES-J1 exception, so `CLAUDE.md` keeps it.
