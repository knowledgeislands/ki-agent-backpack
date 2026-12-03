---
ki-id: KI-HARNESS-GOV-262
ki-area: GOV
title: Bun boundary proof
ki-theme: foundations
ki-component: repository
ki-priority: medium
ki-size: m
ki-assignee: work/ki.guilds
ki-status: triage
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-02T09:26:00Z
ki-updated-at: 2026-12-03T02:58:24Z
---

# Bun boundary proof

## Goal

`ki-engineering`'s DESIGN-2 accepts a boundary failure proof run under Bun's test runner as well as under Vitest, so that a Bun-tested site can pass it.

## Context

DESIGN-2 proves the boundary checker still works by disabling a rule and confirming that a test then fails. Its proof finder, in `skills/repository/ki-engineering/scripts/rubric/contexts/boundaries.ts` from line 379, selects only a root or workspace member whose `test` script is exactly `vitest run`, and otherwise asks for "a runner-appropriate proof adapter". The engineering standard calls Vitest recommended, not mandated, and allows `bun test`. On 21 October 2026 hnr.site-eit and hnr.portal-framework reported that apps-eit and apps-home prove both halves of the boundary with `bun:test` and fail DESIGN-2 for that reason alone, and the HNR conform run of 1 November found three sites blocked. It travelled to the harness owner in KI > SoP's HARNESS-DEFECTS line of 25 October and was parked as HNR-PROOF. HNR's own HNR-PRINCIPAL-ENG-026 settles HNR's other harness asks but not this one.

Harvested from ki.reg.guilds' legacy and carried into ki.guilds; on 26 November 2026 Loreward settled that one read-only run checks the legacy's harvest items, feedback lines and parked queries against the backpack, drops what has landed and files the rest as triage records, each keeping its parked recommendation (GUILD-HARVEST, in [Skills-refresh proposals (20), Steps 5.3](https://github.com/krisb/ki-cairn-store/blob/97b6748506411a3fb5f7dbbe481d3a93a52b733e/work/ki/ki.guilds/20-skills-refresh-proposals.change.md#53-legacy-harvest-guild-harvest-settled-by-loreward-26-november-2026)). Kris released ki.guilds on 2 December 2026, and that day's run found this still open on backpack `main` at `927c5cc0c`. The question's full text is in the [legacy discussions](https://github.com/krisb/ki-cairn-store/blob/52f61601eaa0cb3cadc635c31207050579c5ef65/work-legacy/batch-01-initial/ki/ki.reg.guilds/discussions.md), and the report in the [baseline rollout's messages](https://github.com/krisb/ki-cairn-store/blob/52f61601eaa0cb3cadc635c31207050579c5ef65/work-legacy/batch-01-initial/ki/ki.sop.main/folded/ki.prj.baseline-rollout/messages.md).

## Boundary

DESIGN-2's proof runner selection, its message and its tests in `ki-engineering`. Which boundaries a repository must declare does not change.

## Discussion

### HNR-PROOF: Should the harness add a Bun proof adapter rather than HNR moving its sites to Vitest?

- a) The harness gives way: DESIGN-2 gains a Bun test proof adapter, selected the same way as the Vitest one and held to the same executed-assertion checks. Recommended, high confidence: the standard lets a repository choose Bun's test runner, and the checker already names an adapter as the remedy.
- b) HNR moves its site tests to Vitest to satisfy the current proof.
