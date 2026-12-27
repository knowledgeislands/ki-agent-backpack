---
ki-id: KI-HARNESS-GOV-302
ki-area: GOV
title: Surgical, check-first changes
ki-theme: foundations
ki-component: repository
ki-priority: medium
ki-size: m
ki-assignee: work/ki.guilds
ki-status: cancelled
ki-resolution: merged
ki-resolution-target: KI-HARNESS-GOV-278
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-25T20:56:17Z
ki-updated-at: 2026-12-27T13:10:00Z
---

# Surgical, check-first changes

## Goal

`ki-engineering` says how narrowly an agent edits existing code, so that every changed line traces to the agreed intent and nothing beside it is tidied on the way, and asks the agent to turn a code task into a check it can run before it starts, so it can loop to a pass on its own rather than stop to ask whether it is done.

## Context

A public collection of coding guidelines for agents, marked for the guild in Harbour at `knowledge/intake/captured/ki/intake/2026-12-04-karpathy-skills-idea/`, names two linked disciplines.

**Surgical edits.** A common agent failure is editing code, comments or formatting next to the task, refactoring what is not broken, and deleting code the agent does not fully understand. The remedy:

- leave adjacent code, comments and formatting as they are, and match the existing style;
- mention unrelated dead code rather than deleting it;
- remove only the imports, variables and functions the change itself left unused;
- test every changed line against the request it serves.

**Check first.** Agents are good at looping until a stated goal is met and poor at judging "make it work", so imperative tasks are rewritten as verifiable ones:

- fix a bug: first write a test that reproduces it, then make it pass;
- add validation: write tests for the invalid inputs, then make them pass;
- refactor: show the tests pass before and after.

For several steps, it states a short plan with the check that proves each one.

`ki-engineering` holds the intent side, "Build to agreed intent" in [4.2.1](../../../skills/repository/ki-engineering/references/standard-engineering.md#421-agreed-intent-and-explicit-data-handling), reviews a change against its purpose in [4.3](../../../skills/repository/ki-engineering/references/standard-engineering.md#43-change-aware-consistency-review), and sets how much verification a change gets in [4.2.5](../../../skills/repository/ki-engineering/references/standard-engineering.md#425-small-increments-and-proportionate-verification), with test design in 4.10. `ki-git` keeps commits to the touched paths. None of these says how far an edit inside a file may reach, or asks for the check to exist before the change, and a fix with no reproducing test cannot show the failure was the one fixed. Both are language-neutral engineering principles, so `ki-engineering` holds them, where the review in 4.3 can check them.

## Boundary

- **In:** one short principle in `ki-engineering` 4.2.1 on how far an edit reaches and, if it earns one, a review prompt in its rubric; one principle in 4.2.5: state or write the check first, and for a bug, reproduce it in a failing test before fixing it, where a test can reach it.
- **Out:** a mechanical diff-size check; file-level staging, which `ki-git` owns; a test-first mandate for every change; the planning lifecycle, which `ki-work plan` owns.

## Cancelled

Cancelled as merged into KI-HARNESS-GOV-278, on Kris's agreed roadmap list: both set standing working disciplines for agents' runs, taken in one pass. Its goal, context, boundary and open questions are carried in that record's Discussion under "Surgical, check-first changes". Nothing else is left outstanding.

## Discussion

### SURGICAL-EDITS: Where does the edit discipline land?

- a) A bullet in 4.2.1 after "Build to agreed intent", and a line in 4.3's review of the actual change asking whether any changed line falls outside the purpose. Recommended, medium confidence: it joins the rule it refines and gives review something to test.
- b) An exemplar only, with no rule. Lighter, but leaves agents without a rule to follow.

### CHECK-FIRST: How strong is the check-first rule?

- a) SHOULD: a bug fix starts from a reproducing test where the boundary allows one, and other changes name their check before starting. Recommended, medium confidence: it keeps 4.2.5's proportionality and still closes the unproved-fix gap.
- b) MUST for bug fixes only. Firmer, but some bugs sit where no test can reach them yet.
