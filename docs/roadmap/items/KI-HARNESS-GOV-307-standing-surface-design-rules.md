---
ki-id: KI-HARNESS-GOV-307
ki-area: GOV
title: Standing-surface design rules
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
ki-created-at: 2026-12-25T21:05:30Z
ki-updated-at: 2026-12-27T13:10:00Z
---

# Standing-surface design rules

## Goal

`ki-env-tokenomics` tells a repository owner how to keep the standing surface small, not only how large it may be, and its [`claude` runtime reference](../../../skills/environment/ki-env-tokenomics/references/standard-runtime-claude.md) says which Claude context layers load every time and which load only on demand.

## Context

`ki-env-tokenomics` defines the [standing surface](../../../skills/environment/ki-env-tokenomics/references/standard-tokenomics.md#41-standing-surfaces) and sets [default budgets](../../../skills/environment/ki-env-tokenomics/references/standard-tokenomics.md#42-budget-policy), `instructions = 2500` among them. An overage is reported as a warning, but nothing says how to design instructions so they stay within budget. An idea note in ki-principal's harbour, kept on 14 October 2026 in place of a cancelled harness record, proposes four rules and one adapter note:

1. **One routing authority per repository.** A skill defers to the root instructions rather than restating them.
2. **Resolved lessons live in repository guidance.** That means root `AGENTS.md`, the owning skill or the knowledge base, not a runtime's path memory or a load-time note. Kris asked for this on 12 October 2026: move path memory into the knowledge bases, projects and `AGENTS.md`, and stop relying on path memory.
3. **Review before the budget is reached.** The instructions file is reviewed as it nears the `instructions` budget.
4. **Ask before adding to every load.** A new permanent always-loaded section is asked for first.
5. **Claude runtime note.** `ki-env-tokenomics`' `claude` runtime reference names which Claude context layers load every session and which load on demand, confirmed against current Claude Code behaviour, so a rule meant to hold every time lands in an always-on layer.

Rule 2 overlaps `ki-env-housekeeping`'s rule that durable learning goes to reviewed guidance, and `ki-authoring`'s knowledge placement. The record should point to those rather than restate them.

## Boundary

- **In:** design guidance in `ki-env-tokenomics`, as a standard rule, a judgement criterion or educate-mode guidance; the layer note in `ki-env-tokenomics`' [`claude` runtime reference](../../../skills/environment/ki-env-tokenomics/references/standard-runtime-claude.md).
- **Out:** changing the budgets themselves; editing any repository's instructions; where learning belongs, which stays with `ki-authoring` and `ki-env-housekeeping`.

## Cancelled

Cancelled as rejected, on Kris's agreed roadmap list: `ki-env-tokenomics` gains no standing-surface design rules. Nothing is left outstanding.

## Discussion

### SURFACE-HOME: Where do the four rules go?

- a) Rules 1 and 2 go in the standard as a judgement criterion, and rules 3 and 4 go in educate-mode guidance. Recommended, medium confidence: this is the note's own split, it keeps the audit to what can be judged, and it leaves habits to education.
- b) All four go in educate-mode guidance only. This is lighter, but the audit could not flag a repository that restates its routing.
