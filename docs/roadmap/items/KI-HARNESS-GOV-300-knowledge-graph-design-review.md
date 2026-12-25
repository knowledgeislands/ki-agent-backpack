---
ki-id: KI-HARNESS-GOV-300
ki-area: GOV
title: Knowledge graph design review
ki-horizon: hold
ki-hold:
  reason: waiting-for
  condition: 15 January 2027, after the legal push and the estate simplification, when Kris wants the knowledge graph looked at properly
  review: 2027-01-15
ki-theme: foundations
ki-component: keystone
ki-priority: medium
ki-size: l
ki-assignee: work/ki.guilds
ki-status: triage
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-09T23:30:19Z
ki-updated-at: 2026-12-25T21:01:00Z
---

# Knowledge graph design review

## Goal

Kris and Gilder have looked at what the knowledge graph should be, covering attachment points, shadow nodes and layers, and what changes in `ki-knowledge-graph` follows from it is a plan.

## Context

A dated roadmap checkpoint, set at Kris's word on 9 December 2026 while closing the question of how a card is declared an attachment point in ki.guilds' Rule changes (50): the knowledge graph needs much more work, after the legal push. The date is real, because the legal work has first call on everyone until then. It was first set for 12 December 2026 and moved on 25 December, since the look needs Kris and he had not yet had time for it. As a trial, a card with `attachment: true` in its front matter is an attachment point between layers, a graph and its subgraphs or any two layers wherever the ground is solid, alongside shadow nodes ([standard-layered-graphs.md](../../skills/keystone/ki-knowledge-graph/references/standard-layered-graphs.md#45-layers-kept-by-different-graphs)). Whether that stands is part of this look.

## Boundary

- **In:** attachment points, shadow nodes, layers and what the graph is for.
- **Out:** any of this design work before 15 January 2027.

## Discussion

On 15 January 2027 ki.guilds puts the roadmap items on for Kris and starts with what the graph is for, then what attachment points, shadow nodes and layers must do for it.
