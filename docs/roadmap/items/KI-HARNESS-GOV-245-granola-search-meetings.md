---
ki-id: KI-HARNESS-GOV-245
ki-area: GOV
title: Granola onto search_meetings
ki-kind: deliver
ki-purpose: corrective
ki-theme: model
ki-component: acquire
ki-priority: high
ki-size: m
ki-assignee: work/ki.guilds
ki-status: done
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: 33c55bf1fd276762f6e097ff3275e378ec35fa08
ki-created-at: 2026-12-02T08:11:00Z
ki-updated-at: 2026-12-03T09:13:00Z
---

# Granola onto search_meetings

## Goal

`ki-acquire-granola` enumerates a principal's meetings completely through Granola's `search_meetings`, as Granola withdraws `list_meetings`, and names folders by their `fol_` IDs beside the legacy UUIDs.

## Context

The standard's [complete identity enumeration](../../../skills/acquire/ki-acquire-granola/references/standard-granola-acquisition.md#42-complete-identity-enumeration) lists the population over date windows with `list_meetings`, and its [source list](../../../skills/acquire/ki-acquire-granola/references/sources.md) already watches whether `list_meetings`, hidden from named clients in the documentation since November 2026, stays available. Granola is now withdrawing it. Wicket, Harbour's `ki-muninn`, raised it through Loreward on 27 November 2026, and ki.guilds held it until its release on 2 December 2026 ([ki.guilds' Held](https://github.com/krisb/ki-cairn-store/blob/97b6748506411a3fb5f7dbbe481d3a93a52b733e/work/ki/ki.guilds/_index.md#held)).

## Boundary

The skill's standard, its section 4.2 above all, and `references/sources.md`, rewritten for `search_meetings`, with folder routing (4.3) naming `fol_` folder IDs beside legacy UUIDs. The executor side is `ki-muninn`'s, coordinated with Wicket; this record changes only the backpack's skill.

## Pull

### Approach

Rewrite the standard's source boundary (4.1) and complete identity enumeration (4.2) for `search_meetings` browsing without a query: owned notes only, explicit date windows bounded at today, cursor paging to the end, and an incomplete completion status treated as saturation that splits the window and fails closed on a single date. Folder routing (4.3) names folders by their `fol_` IDs beside legacy UUIDs. The rubric items, `references/sources.md` and the skill's description follow.

### Acceptance

No backpack skill, reference, script, test or rubric tells an agent to call `list_meetings`; the standard, rubric and sources describe equivalent complete enumeration through `search_meetings`; `bun run test` and `ki repo audit` pass with no failures.

### Dependencies

None. The executor side, `ki-muninn`, follows separately with Wicket.

### Open questions

None blocks the first step; the completeness question under Discussion is answered from the live tool schema.

### Repositories

`ki-agent-backpack`.

### Package

`work/ki.guilds`, its keeper ki.guilds.

## Review

### Delivered

The approved boundary: `ki-acquire-granola`'s standard (4.1, 4.2 and 4.3), its rubric and `references/sources.md`, moved from `list_meetings` onto `search_meetings`, with folders named by `fol_` IDs beside legacy UUIDs. Excluded, as the Boundary sets: the executor, Harbour's `ki-muninn`, and the Wicket handoff. Baseline `33c55bf1fd276762f6e097ff3275e378ec35fa08`; result `aa91c0b2a`.

### Change Summary

- `skills/acquire/ki-acquire-granola/references/standard-granola-acquisition.md`: 4.1 allowlists `search_meetings` browsing without `query` or `keywords` and retires `list_meetings`; 4.2 browses explicit windows with `captured_by_me_only` and `limit` 100, follows `next_cursor` to the end, treats `completion_status: incomplete` as saturation that splits the window and fails closed on a single date, re-runs a leaf whose cursor expires, excludes `upcoming_meetings`, admits a grouped duplicate only once owned, and keeps to two concurrent calls; 4.3 notes that `folder_id` takes in nested folders and names folders by `fol_` ID beside any legacy UUID, failing closed on one that resolves to no live folder. `ki-revised` bumped.
- `references/sources.md`: the 3 December review and a new watch on the `search_meetings` browse shape and legacy UUIDs.
- `scripts/rubric/items/acquisition.ts` and `routing.ts` (ACQUIRE-1, ROUTING-1), with `references/rubric.md` regenerated. The skill has no generated surfaces.

Decision: the count of exactly 100 that marked saturation becomes the provider's `completion_status`, since `search_meetings` pages may be short or empty.

### Verification

In a clean detached worktree of `aa91c0b2a`: `bun run test` passed 1748, failed 0; `ki repo audit` PASS=31 WARN=4 FAIL=0, findings FAIL=0, its one warning on this record the tolerated Project-rollout ITEM-2. `grep -rn list_meetings` finds the name only in this record and in text saying acquisition no longer uses it. The `search_meetings` schema was read from the live bridge; no Granola tool was called.

### Outstanding concerns

- `ki-muninn` in `krisb/ki-cairn-harbour` still calls `list_meetings` (`packages/ki-muninn/granola/source.ts` and its tests); the executor side, coordinated with Wicket, is outside this record.
- Whether a legacy folder UUID is still accepted as `folder_id`, and the exact `fol_` form, were not observed live; 4.3 is written to fail closed either way.
- The package's change document was not written for this overnight run; the plan lived in this record's Pull section.

### Post-change review

The goal holds: the standard describes complete enumeration through `search_meetings` with the fail-closed rule carried over, which answers the open question. Scope stayed within the skill. Regression risk is low, prose and rubric wording only. Ready for acceptance once the executor follows.

### Mini recap

Granola acquisition now enumerates through `search_meetings`, saturation read from `completion_status`, folders named by `fol_` ID. Tests and audit pass. Learning route: the REFRESH watch in `sources.md` covers the browse shape; Wicket should be told the skill is ready to vendor.

## Done

Accepted 3 December 2026 by Kris, 09:10 GMT (ACCEPT-245 a, voice room sitting H), on the review packet above.

## Discussion

### Adoption

Adopted overnight, 3 December 2026, under Kris's overnight grant.

### Dependencies

The executor side is coordinated with Wicket (Harbour's `ki-muninn`), who is told when the skill is ready to vendor.

### Open questions

- Whether `search_meetings` can give the same completeness guarantee as date-window listing: how it saturates and pages, and whether the fail-closed rule in 4.2 carries over unchanged.

### Completeness through search_meetings

Answered on 3 December 2026 from the live schema: browsing without a query pages to the end by cursor, and `completion_status: incomplete` replaces the count of 100 as the saturation signal, so the fail-closed rule in 4.2 carries over unchanged.
