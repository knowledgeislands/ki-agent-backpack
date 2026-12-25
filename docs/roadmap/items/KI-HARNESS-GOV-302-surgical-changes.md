---
ki-id: KI-HARNESS-GOV-302
ki-area: GOV
title: Surgical changes
ki-theme: foundations
ki-component: repository
ki-priority: medium
ki-size: s
ki-assignee: work/ki.guilds
ki-status: triage
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-25T20:56:17Z
ki-updated-at: 2026-12-25T20:56:17Z
---

# Surgical changes

## Goal

`ki-engineering` says how narrowly an agent edits existing code, line by line, so that every changed line traces to the agreed intent and nothing beside it is tidied on the way.

## Context

A public collection of coding guidelines for agents, marked for the guild in Harbour at `knowledge/intake/captured/ki/intake/2026-12-04-karpathy-skills-idea/`, names a common agent failure: editing code, comments or formatting next to the task, refactoring what is not broken, and deleting code the agent does not fully understand. Its remedy is a short discipline:

- leave adjacent code, comments and formatting as they are, and match the existing style;
- mention unrelated dead code rather than deleting it;
- remove only the imports, variables and functions the change itself left unused;
- test every changed line against the request it serves.

`ki-engineering` holds the intent side, "Build to agreed intent" in [4.2.1](../../../skills/repository/ki-engineering/references/standard-engineering.md#421-agreed-intent-and-explicit-data-handling), and reviews a change against its purpose in [4.3](../../../skills/repository/ki-engineering/references/standard-engineering.md#43-change-aware-consistency-review). `ki-git` keeps commits to the touched paths. Neither says how far an edit inside a file may reach, which is where the failure happens. `ki-engineering` should hold it, beside agreed intent, because it is a language-neutral engineering principle and the review in 4.3 can then check it.

## Boundary

- **In:** one short principle in `ki-engineering` 4.2.1 and, if it earns one, a review prompt in its rubric.
- **Out:** a mechanical diff-size check; file-level staging, which `ki-git` already owns.

## Discussion

### SURGICAL-EDITS: Where does the discipline land?

- a) A bullet in 4.2.1 after "Build to agreed intent", and a line in 4.3's review of the actual change asking whether any changed line falls outside the purpose. Recommended, medium confidence: it joins the rule it refines and gives review something to test.
- b) An exemplar only, with no rule. Lighter, but leaves agents without a rule to follow.
