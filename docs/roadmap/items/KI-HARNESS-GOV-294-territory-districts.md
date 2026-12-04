---
ki-id: KI-HARNESS-GOV-294
ki-area: GOV
title: Territory districts
ki-theme: model
ki-component: keystone
ki-priority: low
ki-size: s
ki-assignee: work/ki.guilds
ki-status: triage
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-04T08:52:00Z
ki-updated-at: 2026-12-04T08:52:00Z
---

# Territory districts

## Goal

A territory that wants to group its repositories into districts can declare them in one place, and the map of its lands shows them.

## Context

ki.summit's change Skills learning (23), step 1, "Land the answered builds", handed down to ki.guilds by ki.summit's Regroup for delivery (35), step 2, on 3 December 2026. HEX-DISTRICTS a lands when a territory first wants a district. Its outline, section 4.1, sets it: "when a territory first wants a district, it is declared in a `[lands]` table in the territory principal's `.ki.toml`, naming each district and its repositories, and specified in `ki-repo`; the Wayfinder keeps the Common district until then." Its change row reads: before, "No way to declare a district"; after, "A `[lands]` table in the principal's `.ki.toml`, when a territory first wants one".

## Boundary

The `[lands]` table specified in `ki-repo`'s configuration standard, with its check. Reading it in the Cairn Wayfinder is that app's own work, in its repository.

## Discussion

### Release

Nothing is built until a territory asks for a district. **Defer:** Gilder · after a territory first wants a district

### Review

Lands under LAND-THEN-REVIEW; the owner's review of it rides on this record, as KI-HARNESS-GOV-290 sets out for the change's builds.

### Questions

None: the change's questions were decided on 3 December 2026.
