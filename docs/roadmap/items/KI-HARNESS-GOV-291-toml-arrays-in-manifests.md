---
ki-id: KI-HARNESS-GOV-291
ki-area: GOV
title: TOML arrays in manifests
ki-theme: foundations
ki-component: authoring
ki-priority: low
ki-size: s
ki-assignee: work/ki.guilds
ki-status: cancelled
ki-resolution: merged
ki-resolution-target: KI-HARNESS-GOV-290
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-04T08:52:00Z
ki-updated-at: 2026-12-27T11:55:00Z
---

# TOML arrays in manifests

## Goal

Diagrams manifests and the shared lint configuration follow the house TOML rule like every other TOML file: a multiline array holds one element per line with a trailing comma.

## Context

TOML-ARRAYS was to go with FORMAT-SWEEP-CHECKED, ready for a run. The rule: "`ki-authoring`'s TOML rule of multiline arrays, one element per line with a trailing comma, holds for diagrams manifests too: `ki-diagrams`' exemplar and tests change, the shared `.rumdl.toml` exclude array gains its trailing comma, and other repositories' manifests follow at their next conform." Its change row reads: before, "Inline arrays in manifests"; after, "Multiline arrays, as `ki-authoring`'s TOML rule sets".

## Boundary

`ki-diagrams`' exemplar manifest and its tests, and the shared `.rumdl.toml` exclude array. Other repositories' manifests follow at their next conform, in those repositories.

## Cancelled

Cancelled on 27 December 2026 as merged into KI-HARNESS-GOV-290, in the consolidation pass of cairn.apex change 10, step 2: the change paired the two as one ready run. Its goal, context, boundary and open questions are carried in that record's Discussion under "TOML arrays in manifests". Nothing else is left outstanding.

## Discussion

### Review

Lands under LAND-THEN-REVIEW; the owner's review of it rides on this record, as KI-HARNESS-GOV-290 sets out for these builds.

### Questions

None.
