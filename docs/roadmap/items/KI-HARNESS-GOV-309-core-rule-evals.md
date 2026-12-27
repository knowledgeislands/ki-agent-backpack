---
ki-id: KI-HARNESS-GOV-309
ki-area: GOV
title: Core rule evals
ki-theme: foundations
ki-component: keystone
ki-priority: medium
ki-size: m
ki-assignee: work/ki.guilds
ki-status: cancelled
ki-resolution: merged
ki-resolution-target: KI-HARNESS-GOV-308
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-26T19:49:40Z
ki-updated-at: 2026-12-27T11:55:00Z
---

# Core rule evals

## Goal

The backpack's evals test the core rules every bot works under, such as the always-ask list, the territory boundary and the no-history rule, strongly enough that a skill change weakening one of them fails an eval.

## Context

The admin-area audit asked for the evals for core rules to be strengthened alongside moving local rules into skills, so that a rule a skill absorbs stays tested once it leaves the Capital.

## Boundary

- **In:** evals in the backpack for rules its skills hold.
- **Out:** rules that live only in the Cairn store's bindings, which the store keeps.

## Pull

Taken up after the held skill merges land, beside [Admin-area absorptions (`KI-HARNESS-GOV-308`)](KI-HARNESS-GOV-308-admin-area-absorptions.md).

## Cancelled

Cancelled on 27 December 2026 as merged into KI-HARNESS-GOV-308, in the consolidation pass of cairn.apex change 10, step 2: the admin-area audit asked for the evals alongside the absorptions, so a rule a skill absorbs stays tested once it leaves the Capital. Its goal, context, boundary and open questions are carried in that record's Discussion under "Core rule evals". Nothing else is left outstanding.

## Discussion

Which core rules each eval covers is settled when the record is taken up.
