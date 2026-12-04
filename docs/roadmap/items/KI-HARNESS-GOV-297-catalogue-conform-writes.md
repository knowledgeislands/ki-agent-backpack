---
ki-id: KI-HARNESS-GOV-297
ki-area: GOV
title: Catalogue conform writes
ki-theme: foundations
ki-component: repository
ki-priority: low
ki-size: s
ki-assignee: work/ki.guilds
ki-status: triage
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-04T08:58:00Z
ki-updated-at: 2026-12-04T08:58:00Z
---

# Catalogue conform writes

## Goal

It is settled whether `ki repo conform` writes a backpack's generated skill catalogue and counts, so that CAP-2's and CAP-3's repairs are either released or withheld on purpose.

## Context

This is the conform half of ki-principal's KI-PRINCIPAL-GOV-038, "Backpack catalogue home", accepted on 3 December 2026 with its other half done, as ki.summit's Regroup for delivery (35) records under GOV-038: "The conform half goes to Gilder as a new backpack record." The accepted record is in ki-principal at [`d0111fb5`](https://github.com/knowledgeislands/ki-principal/blob/d0111fb50c22b6d93e55d2dcb3cd06ce04d29a53/docs/roadmap/items/KI-PRINCIPAL-GOV-038-backpack-catalogue-home.md).

Its Goal had two halves: the Keystone guild decides where the backpack's skill catalogue lives, and whether conform may write `skills/README.md`, while CAP-2's and CAP-3's writes stay withheld until then. The home is settled: a backpack's `skills/` opens on `_index.md`, which holds its generated capability catalogue, landed at [`c8dc541e3`](https://github.com/knowledgeislands/ki-agent-backpack/commit/c8dc541e3). What it left open, in its words: "Section 4.4 calls the catalogue generated but does not say whether conform writes it, so the second half of the Goal, whether conform may write the catalogue and release CAP-2's and CAP-3's withheld writes, stays open. CAP-2 at `c8dc541e3` already reads 'read and written' on `skills/_index.md`".

`ki-repo-backpack`'s [capability publication](../../../skills/repository/ki-repo-backpack/references/standard-compatible-backpack.md#42-capability-publication) already says CONFORM may add a missing generated section or replace one exact marker-bounded section, and the rubric's CAP-2 and CAP-3 carry conform repairs in `skills/repository/ki-repo-backpack/scripts/rubric/items/capabilities.ts`.

## Boundary

Whether conform writes `skills/_index.md`'s catalogue and the root `README.md` counts, and, if so, releasing CAP-2's and CAP-3's withheld writes wherever they are withheld. The catalogue's home and its contents are not reopened.

## Discussion

### Where the writes are withheld

The standard and the rubric already describe conform's repairs, so the first step is to find what still withholds them, in the backpack or in `ki`, and whether the record closes on confirming the standard as it stands.

### CONFORM-WRITES: Does conform write the catalogue?

- a) Yes: conform writes the marker-bounded catalogue and the counts, as `ki-repo-backpack` 4.2 already reads, and any withholding left is removed. Recommended, medium confidence: the catalogue is generated and the standard and rubric already say conform repairs it; the open point is only what still withholds it.
- b) No: the catalogue stays audit-only, and an author regenerates it by hand.
