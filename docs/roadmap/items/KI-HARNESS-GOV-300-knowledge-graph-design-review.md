---
ki-id: KI-HARNESS-GOV-300
ki-area: GOV
title: Knowledge graph design review
ki-theme: foundations
ki-component: keystone
ki-priority: medium
ki-size: l
ki-assignee: work/ki.guilds
ki-status: cancelled
ki-resolution: returned
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-09T23:30:19Z
ki-updated-at: 2026-12-27T13:10:00Z
---

# Knowledge graph design review

## Goal

Kris and Gilder have looked at what the knowledge graph should be, covering attachment points, shadow nodes and layers, and what changes in `ki-knowledge-graph` follows from it is a plan.

## Context

A dated roadmap checkpoint, set at Kris's word on 9 December 2026 while closing the question of how a card is declared an attachment point: the knowledge graph needs much more work, after the legal push. The date is real, because the legal work has first call on everyone until then. It was first set for 12 December 2026 and moved on 25 December, since the look needs Kris and he had not yet had time for it. As a trial, a card with `attachment: true` in its front matter is an attachment point between layers, a graph and its subgraphs or any two layers wherever the ground is solid, alongside shadow nodes ([standard-layered-graphs.md](../../../skills/keystone/ki-knowledge-graph/references/standard-layered-graphs.md#45-layers-kept-by-different-graphs)). Whether that stands is part of this look.

## Boundary

- **In:** attachment points, shadow nodes, layers and what the graph is for, including the exact form a shadow node records and how a graph declares an attachment point, so both can be checked mechanically.
- **Out:** any of this design work before 15 January 2027.

## Cancelled

Cancelled as returned to ideas, on Kris's agreed roadmap list: the design look waits on Kris having time for it rather than on work ready to build. The idea now waits in Knowledge Islands Principal, at `+/_harbour/knowledge-graph-design-review.md`, with its scope and the open attachment and shadow form question. Nothing else is left outstanding.

## Discussion

### Order

On 15 January 2027 ki.guilds puts the roadmap items on for Kris and starts with what the graph is for, then what attachment points, shadow nodes and layers must do for it.

### Attachment and shadow form

The standard leaves two forms open, so no mechanical check of shadows or attachment points can be written until they are settled: exactly what a shadow node records, and how a graph declares an attachment point. It says only that a shadow records the card it shadows, where that card lives and when it was last checked. The Inbox's 22 shadows use one form: front-matter `shadow-of` with a path and an address, plus a `checked` date. The `attachment: true` flag is the trial form for attachment points. The question's full text is in the [legacy discussions](https://github.com/krisb/ki-cairn-store/blob/52f61601eaa0cb3cadc635c31207050579c5ef65/work-legacy/batch-01-initial/ki/ki.reg.guilds/discussions.md), as ATTACH-FORM.

- a) Adopt the `shadow-of` path and address with a `checked` date for shadows, and a front-matter flag on each card for attachment points. Recommended, medium confidence: the blind reviewer chose the same course, since both forms are in use and a flag in the card moves with it, where a register would drift.
- b) Adopt the shadow form, and declare attachment points in a register in each graph's index note.
- c) Leave both open until more graphs are layered.

Existing graphs are migrated only as far as the chosen form needs.
