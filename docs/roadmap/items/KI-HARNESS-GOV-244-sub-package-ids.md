---
ki-id: KI-HARNESS-GOV-244
ki-area: GOV
title: Sub-package ids accepted
ki-theme: foundations
ki-component: work
ki-priority: medium
ki-size: s
ki-assignee: work/ki.guilds
ki-status: triage
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-02T08:11:00Z
ki-updated-at: 2026-12-03T02:58:24Z
---

# Sub-package ids accepted

## Goal

A roadmap's `work:` ledger line and a record's `assignee` accept a sub-package's id, such as `ki.tools+stoa`, so work a sub-package holds can be named as its own.

## Context

The work-package standard gives a sub-package an id of its parent's id, `+`, and its own name: ki.tools' Stoa sub-package is `ki.tools+stoa`. The roadmap standard's `_ISSUES.md` `work:` line requires a work id of lower-case kebab-case segments joined by dots (ROAD-7), and a record's `assignee` takes `work/<id>` from the same vocabulary, so neither accepts the `+`. Ferris raised the gap through Loreward on 26 November 2026, for the guild's standards review, and ki.guilds held it until its release on 2 December 2026 ([ki.guilds' Held](https://github.com/krisb/ki-cairn-store/blob/97b6748506411a3fb5f7dbbe481d3a93a52b733e/work/ki/ki.guilds/_index.md#held)).

## Boundary

The id pattern that `ki-work-roadmap`'s `work:` line and the `assignee` vocabulary accept, their checks and tests, and any matching wording in `ki-work-package`. It does not change how sub-packages are formed or named, or reassign any record.

## Discussion

### Options

- a) Widen both patterns to the work-package standard's full id grammar, parent and `+<name>` included, in one change with tests. Recommended, high confidence: the ids already exist in the store, and the fix only lets the roadmap name them.
- b) Leave the patterns and have sub-package work named by its parent package, losing which sub-package holds it.
