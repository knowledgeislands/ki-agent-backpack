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
ki-status: done
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: 78d7ed9a8f949c36347db2fb92d006ebe48efec7
ki-created-at: 2026-12-02T08:11:00Z
ki-updated-at: 2026-12-03T09:16:00Z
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

## Review

### Delivered

The approved boundary, option a: the `work/` assignee and the ledger's `ki-work:` id accept a sub-package's `<parent id>+<slug>`, with their tests and the standards that state either form. Excluded, as the Boundary sets: how sub-packages are formed or named, and any reassignment. Baseline `78d7ed9a8f949c36347db2fb92d006ebe48efec7`; result `d882f7655`.

### Change Summary

- `skills/work/ki-work-roadmap/scripts/rubric/contexts/assignee-lock.ts`: `ASSIGNEE_RE`'s `work/` holder takes `+`, as the package-holder pattern `HOLDER` in `work-packages.ts` does; `run/`, `person/` and `repo/` are unchanged.
- `scripts/rubric/contexts/roadmap-evidence.ts`: `LEDGER_WORK_ID` takes dotted kebab segments with at most one `+<slug>`, the work-naming grammar, since a sub-package has no sub-package.
- Tests: ITEM-2 accepts `work/ki.tools+stoa` and still fails `run/a+b` and `work/+stoa`; ROAD-7 passes a ledger naming `ki.tools+stoa` and fails `ki.tools+`, `+stoa`, `ki.tools+stoa+web` and `ki.tools+stoa.web`.
- `references/standard-repository-roadmaps.md` (the ledger's `ki-work:` line) and `references/standard-work-item-format.md` (4.4) name the sub-package form, with `ki-revised` bumped. No rubric item states the grammar, so no rubric page was regenerated; `ki-work-package`'s wording already agrees.

### Verification

In a clean detached worktree of `d882f7655`: `bun run test` passed 1754, failed 4; `ki repo audit` PASS=30 WARN=4 FAIL=1, findings FAIL=3. All four test failures and the three findings are `ki-repo-backpack` CAP-4's generated skill diagrams and `ki-skills`' remediation inventory, and the same four tests fail at `b71f25282`, before this record's commits: they come from other runs' SKILL.md edits, not this change. `ki-work-roadmap` audits FAIL=0.

### Outstanding concerns

- The pre-existing diagram and remediation-inventory failures need regenerating by the runs that changed those SKILL.md descriptions before the tree is clean.
- The package's change document was not written for this overnight run; the plan lived in this record's Pull section.

### Post-change review

The goal holds: a sub-package can hold a record and name a roadmap's work. Scope stayed within the two patterns, their tests and two standard lines. Regression risk is low: both patterns only widen, and malformed ids still fail.

### Mini recap

Sub-package ids such as `ki.tools+stoa` are now valid `work/` assignees and ledger work ids. Learning route: none beyond the standards changed.

## Done

Accepted 3 December 2026 by Kris, 09:15 GMT (ACCEPT-244 a, voice room sitting H), on the review packet above.

## Discussion

### Adoption

Adopted overnight, 3 December 2026, under Kris's overnight grant (ki.guilds Overnight decisions (70) row 12).

### Options

- a) Widen both patterns to the work-package standard's full id grammar, parent and `+<name>` included, in one change with tests. Recommended, high confidence: the ids already exist in the store, and the fix only lets the roadmap name them.
- b) Leave the patterns and have sub-package work named by its parent package, losing which sub-package holds it.
