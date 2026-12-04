---
ki-id: KI-HARNESS-GOV-291
ki-area: GOV
title: TOML arrays in manifests
ki-theme: foundations
ki-component: authoring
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

# TOML arrays in manifests

## Goal

Diagrams manifests and the shared lint configuration follow the house TOML rule like every other TOML file: a multiline array holds one element per line with a trailing comma.

## Context

ki.summit's change Skills learning (23), step 1, "Land the answered builds", handed down to ki.guilds by ki.summit's Regroup for delivery (35), step 2, on 3 December 2026. TOML-ARRAYS was to go with FORMAT-SWEEP-CHECKED, ready for a run. Its outline, section 4.1, sets it: "`ki-authoring`'s TOML rule of multiline arrays, one element per line with a trailing comma, holds for diagrams manifests too: `ki-diagrams`' exemplar and tests change, the shared `.rumdl.toml` exclude array gains its trailing comma, and other manifests, such as ki-specifications' `docs/diagrams/diagrams.toml`, follow at their next conform." Its change row reads: before, "Inline arrays in manifests"; after, "Multiline arrays, as `ki-authoring`'s TOML rule sets".

## Boundary

`ki-diagrams`' exemplar manifest and its tests, and the shared `.rumdl.toml` exclude array. Other repositories' manifests follow at their next conform, in those repositories.

## Discussion

### Review

Lands under LAND-THEN-REVIEW; the owner's review of it rides on this record, as KI-HARNESS-GOV-290 sets out for the change's builds.

### Questions

None: the change's questions were decided on 3 December 2026.
