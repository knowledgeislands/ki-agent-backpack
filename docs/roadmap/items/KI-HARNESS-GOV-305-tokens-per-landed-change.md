---
ki-id: KI-HARNESS-GOV-305
ki-area: GOV
title: Tokens per landed change
ki-theme: foundations
ki-component: environment
ki-priority: low
ki-size: m
ki-assignee: work/ki.guilds
ki-status: cancelled
ki-resolution: rejected
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-25T20:56:17Z
ki-updated-at: 2026-12-27T13:10:00Z
---

# Tokens per landed change

## Goal

The token snapshot pairs what the estate spends with what it lands, so a week's weighted tokens can be read against the changes that reached `main` in the same window.

## Context

The white paper in Harbour at `knowledge/intake/captured/ki/intake/2026-10-02-software-factory-papers/` pairs its readiness score, a leading indicator, with lagging outcome measures: cycle time, the share of work done with little human intervention, and cost per change. Its line on spend is that it should map to merged work, not to tokens consumed.

`ki-env-tokenomics`' [snapshot measures](../../../skills/environment/ki-env-tokenomics/references/standard-snapshot.md#44-measures) count model calls, wakes, the fixed reload, cold wakes, background runs by job and compactions: all on the spending side. Nothing relates the spend to output, so a week that costs more because more landed reads the same as a week that costs more for nothing. A count of commits pushed to the main branch in the window, per repository and per bot where attribution allows, would let the snapshot report weighted tokens per landed change beside its existing figures. `ki-env-tokenomics` should hold it because it owns the snapshot and its findings.

## Boundary

- **In:** one outcome measure in the snapshot standard, its source and its field in the data file.
- **Out:** judging any one change's worth; a target or budget per change.

## Cancelled

Cancelled as rejected, on Kris's agreed roadmap list: the token snapshot does not pair spend with changes landed on `main`. Nothing is left outstanding.

## Discussion

### LANDED-UNIT: What counts as a landed change?

- a) A non-merge commit reaching a main branch within the window, from the estate's repositories. Recommended, medium confidence: Git already records it and Conventional Commits let fixes be told from features.
- b) A roadmap record closed `done`. Closer to finished work, but far rarer and uneven in size.
