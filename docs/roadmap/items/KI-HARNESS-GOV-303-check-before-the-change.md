---
ki-id: KI-HARNESS-GOV-303
ki-area: GOV
title: Check before the change
ki-theme: foundations
ki-component: repository
ki-priority: medium
ki-size: s
ki-assignee: work/ki.guilds
ki-status: cancelled
ki-resolution: merged
ki-resolution-target: KI-HARNESS-GOV-302
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-25T20:56:17Z
ki-updated-at: 2026-12-26T20:20:00Z
---

# Check before the change

## Goal

`ki-engineering` asks an agent to turn a code task into a check it can run before it starts the change, so the agent can loop to a pass on its own rather than stop to ask whether it is done.

## Context

The same public collection of agent coding guidelines, in Harbour at `knowledge/intake/captured/ki/intake/2026-12-04-karpathy-skills-idea/`, rests on the observation that agents are good at looping until a stated goal is met and poor at judging "make it work". It rewrites imperative tasks as verifiable ones:

- fix a bug: first write a test that reproduces it, then make it pass;
- add validation: write tests for the invalid inputs, then make them pass;
- refactor: show the tests pass before and after.

For several steps, it states a short plan with the check that proves each one.

`ki-engineering` [4.2.5](../../../skills/repository/ki-engineering/references/standard-engineering.md#425-small-increments-and-proportionate-verification) sets how much verification a change gets and what a pass means before a push, and its test-design paragraphs in 4.10 say how tests are shaped. Neither asks for the check to exist before the change, and a fix with no reproducing test cannot show the failure was the one fixed. Roadmap records already carry an observable Goal at the work level; this is the same idea at the level of one code change, so it belongs in `ki-engineering` beside proportionate verification.

## Boundary

- **In:** one principle in `ki-engineering` 4.2.5: state or write the check first, and for a bug, reproduce it in a failing test before fixing it, where a test can reach it.
- **Out:** a test-first mandate for every change; the planning lifecycle, which `ki-work plan` owns.

## Cancelled

Merged into [Surgical, check-first changes (`KI-HARNESS-GOV-302`)](KI-HARNESS-GOV-302-surgical-changes.md), which carries this record's goal, context and open questions. No outstanding changes are left here.

## Discussion

### CHECK-FIRST: How strong is the rule?

- a) SHOULD: a bug fix starts from a reproducing test where the boundary allows one, and other changes name their check before starting. Recommended, medium confidence: it keeps 4.2.5's proportionality and still closes the unproved-fix gap.
- b) MUST for bug fixes only. Firmer, but some bugs sit where no test can reach them yet.
