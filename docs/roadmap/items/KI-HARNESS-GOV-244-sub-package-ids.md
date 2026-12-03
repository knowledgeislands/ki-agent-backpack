---
ki-id: KI-HARNESS-GOV-244
ki-area: GOV
title: Sub-package ids accepted
ki-kind: deliver
ki-purpose: corrective
ki-theme: foundations
ki-component: work
ki-priority: medium
ki-size: s
ki-assignee: work/ki.guilds
ki-horizon: now
ki-status: in-progress
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: 78d7ed9a8f949c36347db2fb92d006ebe48efec7
ki-created-at: 2026-12-02T08:11:00Z
ki-updated-at: 2026-12-03T07:13:30Z
---

# Sub-package ids accepted

## Goal

A roadmap's `work:` ledger line and a record's `assignee` accept a sub-package's id, such as `ki.tools+stoa`, so work a sub-package holds can be named as its own.

## Context

The work-package standard gives a sub-package an id of its parent's id, `+`, and its own name: ki.tools' Stoa sub-package is `ki.tools+stoa`. The roadmap standard's `_ISSUES.md` `work:` line requires a work id of lower-case kebab-case segments joined by dots (ROAD-7), and a record's `assignee` takes `work/<id>` from the same vocabulary, so neither accepts the `+`. Ferris raised the gap through Loreward on 26 November 2026, for the guild's standards review, and ki.guilds held it until its release on 2 December 2026 ([ki.guilds' Held](https://github.com/krisb/ki-cairn-store/blob/97b6748506411a3fb5f7dbbe481d3a93a52b733e/work/ki/ki.guilds/_index.md#held)).

## Boundary

The id pattern that `ki-work-roadmap`'s `work:` line and the `assignee` vocabulary accept, their checks and tests, and any matching wording in `ki-work-package`. It does not change how sub-packages are formed or named, or reassign any record.

## Pull

### Approach

Option a. The `work/` holder in `ASSIGNEE_RE` (`assignee-lock.ts`) takes `+`, as the package-holder pattern in `work-packages.ts` already does, and the ledger's `ki-work:` id (`LEDGER_WORK_ID`) takes the work-naming grammar, dotted kebab segments with at most one `+<slug>` strand. The roadmap and work-item format standards, ROAD-7's rubric wording and the checker's messages say the same, with tests for both patterns.

### Acceptance

A record whose `ki-assignee` is `work/ki.tools+stoa`, and a ledger whose `ki-work:` is `ki.tools+stoa`, pass ITEM-2 and ROAD-7; malformed ids still fail; every standard and rubric line stating either form agrees; `bun run test` and `ki repo audit` pass with no failures.

### Dependencies

None.

### Open questions

None.

### Repositories

`ki-agent-backpack`.

### Package

`work/ki.guilds`, its keeper ki.guilds.

## Discussion

### Adoption

Adopted overnight, 3 December 2026, under Kris's overnight grant (ki.guilds Overnight decisions (70) row 12).

### Options

- a) Widen both patterns to the work-package standard's full id grammar, parent and `+<name>` included, in one change with tests. Recommended, high confidence: the ids already exist in the store, and the fix only lets the roadmap name them.
- b) Leave the patterns and have sub-package work named by its parent package, losing which sub-package holds it.
