---
ki-id: KI-HARNESS-GOV-304
ki-area: GOV
title: Estate audit floor
ki-theme: foundations
ki-component: keystone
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

# Estate audit floor

## Goal

`ki-repo` defines one estate-level reading from audit health, the share of active repositories whose latest full audit is clean, so a territory can see whether its floor is rising rather than reading repositories one by one.

## Context

A published white paper on autonomous software delivery, in Harbour at `knowledge/intake/captured/ki/intake/2026-10-02-software-factory-papers/`, scores repositories for agent readiness from signals that are binary, automatable and quick to measure, and reports one headline: the share of active repositories at or above a production floor, not an average score. Its point is that "most repositories are ready" is actionable where "the average is 73%" is not, and that the aim is to raise the floor, not to perfect every repository.

`ki-repo` [4.10](../../../skills/keystone/ki-repo/references/standard-repository.md#410-island-maturity) already reads decline and ruin per island from its latest full audit, and keeps declared maturity free of any score. What it lacks is the estate view: across a territory's active repositories, how many are neither in decline nor in ruin. That view reuses the audit-health reading exactly, adds no score to maturity, and gives the Wayfinder and a territory's lead one number with the repositories behind it. `ki-repo` should hold it because it owns audit health.

## Boundary

- **In:** the definition of the reading in `ki-repo`: which repositories count as active, the share whose latest full audit is clean, and the list of those below the floor.
- **Out:** any score or percentage on declared maturity; weighted levels; how a reader displays it.

## Cancelled

Cancelled as rejected, on Kris's agreed roadmap list: `ki-repo` defines no estate-level audit floor. Nothing is left outstanding.

## Discussion

### AUDIT-FLOOR: What counts as active?

- a) Repositories not archived with a commit in the last ninety days, the window configurable per territory. Recommended, low confidence: simple to compute, but the window is a guess until tried on real estates.
- b) Every unarchived repository. Simpler, but long-settled islands that rarely change would weigh on the floor.
