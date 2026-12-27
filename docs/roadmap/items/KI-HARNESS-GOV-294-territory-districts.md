---
ki-id: KI-HARNESS-GOV-294
ki-area: GOV
title: Territory districts
ki-theme: model
ki-component: keystone
ki-priority: low
ki-size: s
ki-assignee: work/ki.guilds
ki-status: cancelled
ki-resolution: returned
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-04T08:52:00Z
ki-updated-at: 2026-12-27T11:55:00Z
---

# Territory districts

## Goal

A territory that wants to group its repositories into districts can declare them in one place, and the map of its lands shows them.

## Context

It lands when a territory first wants a district. The rule: "when a territory first wants a district, it is declared in a `[lands]` table in the territory principal's `.ki.toml`, naming each district and its repositories, and specified in `ki-repo`; the Wayfinder keeps the Common district until then." Its change row reads: before, "No way to declare a district"; after, "A `[lands]` table in the principal's `.ki.toml`, when a territory first wants one".

## Boundary

The `[lands]` table specified in `ki-repo`'s configuration standard, with its check. Reading it in the Cairn Wayfinder is that app's own work, in its repository.

## Cancelled

Cancelled on 27 December 2026 as returned to ideas, in cairn.apex change 10, step 2, which returns work not ready to build to ideas: nothing is built until a territory first asks for a district. The idea now waits in Knowledge Islands Principal, at `+/_harbour/territory-districts.md`, with its rule and change row. Nothing else is left outstanding.

## Discussion

### Release

Nothing is built until a territory first asks for a district.

### Review

Lands under LAND-THEN-REVIEW; the owner's review of it rides on this record, as KI-HARNESS-GOV-290 sets out for these builds.

### Questions

None.
