---
ki-id: KI-HARNESS-GOV-306
ki-area: GOV
title: Runtime ruled out first
ki-theme: foundations
ki-component: agentic-ecosystems
ki-priority: low
ki-size: s
ki-assignee: work/ki.guilds
ki-status: cancelled
ki-resolution: rejected
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-25T20:56:17Z
ki-updated-at: 2026-12-27T13:10:00Z
---

# Runtime ruled out first

## Goal

Before a failed evaluation run counts against a model, the runtime around it has been ruled out as the cause, so a tier decision rests on the model's behaviour and not on a harness fault.

## Context

A field report on keeping an agent harness running for a year, in Harbour at `knowledge/intake/captured/ki/intake/2026-10-02-software-factory-papers/`, gives three lessons about evidence:

- a spell of failed runs that several root-cause analyses blamed on a model regression was the runtime;
- one feature's evaluation was found wrong in seven ways before its numbers could be trusted;
- runtime faults look like model behaviour: a host that dropped one tool argument made a model fall back to slower tools and double its tokens, and a protocol field drifting between client and server produced errors at scale.

`ki-radar`'s [tier-movement rule](../../../skills/agentic-ecosystems/ki-radar/references/standard-model-tiers.md#45-before-a-tier-default-moves) runs each baseline case twice, records pass or fail per assertion with latency, tokens and corrections, forbids a composite score and turns mixed evidence into no change. It does not ask why a run failed. A failure caused by the agent host, a tool server or the evaluation itself then counts against the model, and could hold back a cheaper model that would pass. `ki-radar` should hold the check because it owns the rule the evidence feeds.

## Boundary

- **In:** one requirement in 4.5: each failed run records whether the cause was the model, the runtime or the evaluation, and only a model cause counts against the candidate; a runtime or evaluation cause is fixed and the run repeated.
- **Out:** a general debugging guide; harness engineering on any agent host.

## Cancelled

Cancelled as rejected, on Kris's agreed roadmap list: no rule is added that the runtime be ruled out before a failed evaluation counts against a model. Nothing is left outstanding.

## Discussion

### FAILURE-CAUSE: How is a cause shown?

- a) The run's record names the evidence for its cause, such as a tool call's arguments as sent and received, or the same case passing on another model through the same runtime. Recommended, medium confidence: cheap to record and enough to tell a runtime fault from a model one in most cases.
- b) Every failure is rerun on a second agent host before it counts. Stronger, but doubles the cost of every failed case.
