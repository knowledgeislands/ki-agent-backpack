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
ki-horizon: now
ki-status: in-progress
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: 33c55bf1fd276762f6e097ff3275e378ec35fa08
ki-created-at: 2026-12-02T08:11:00Z
ki-updated-at: 2026-12-03T03:25:10Z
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

## Discussion

### Adoption

Adopted overnight, 3 December 2026, under Kris's overnight grant.

### Dependencies

The executor side is coordinated with Wicket (Harbour's `ki-muninn`), who is told when the skill is ready to vendor.

### Open questions

- Whether `search_meetings` can give the same completeness guarantee as date-window listing: how it saturates and pages, and whether the fail-closed rule in 4.2 carries over unchanged.
