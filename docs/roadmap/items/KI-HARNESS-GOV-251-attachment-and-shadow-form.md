---
ki-id: KI-HARNESS-GOV-251
ki-area: GOV
title: Attachment and shadow form
ki-theme: model
ki-component: keystone
ki-priority: low
ki-size: s
ki-assignee: work/ki.guilds
ki-status: triage
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-02T08:11:00Z
ki-updated-at: 2026-12-03T02:58:24Z
---

# Attachment and shadow form

## Goal

`ki-knowledge-graph`'s standard says how a graph declares an attachment point and exactly what a shadow node records, so both can be checked mechanically.

## Context

The layered-graphs rules leave two things open: how a graph declares an attachment point (a front-matter flag, a register, or its index note), and exactly what a shadow node records. The standard says only that a graph declares its attachment points, and that a shadow records the card it shadows, where that card lives and when it was last checked. The Inbox's 22 shadows already used one form: front-matter `shadow-of` with a path and an address, plus a `checked` date. Until this is settled no mechanical check of shadows or attachment points can be written. It is one of the acquire seven, parked under ACQUIRE-ROUTE (Kris, 7 November 2026: "We can come back to that later") for the Acquire guild's turn in the skills review.

Parked in ki.reg.guilds' legacy and carried into ki.guilds; on 26 November 2026 Loreward settled that all fourteen parked legacy questions come to this roadmap as triage records with their parked recommendations, dropping none, once ki.guilds was released (PARKED-TURNS, in [Skills-refresh proposals (20), Steps 5.3](https://github.com/krisb/ki-cairn-store/blob/97b6748506411a3fb5f7dbbe481d3a93a52b733e/work/ki/ki.guilds/20-skills-refresh-proposals.change.md#53-legacy-harvest-guild-harvest-settled-by-loreward-26-november-2026)). Kris released ki.guilds on 2 December 2026. The question's full text is in the [legacy discussions](https://github.com/krisb/ki-cairn-store/blob/52f61601eaa0cb3cadc635c31207050579c5ef65/work-legacy/batch-01-initial/ki/ki.reg.guilds/discussions.md).

## Boundary

The two forms in `ki-knowledge-graph`'s standard and any check that follows. It does not migrate existing graphs beyond what the chosen form needs.

## Discussion

### ATTACH-FORM: How a graph declares an attachment point and what a shadow node records

- a) Adopt the `shadow-of` path and address with a `checked` date for shadows, and a front-matter flag on each card for attachment points. Recommended, medium confidence (reviewed: the blind reviewer chose the same course, since both forms are in use and a flag in the card moves with it, where a register would drift; Kris has not discussed either form).
- b) Adopt the shadow form, and declare attachment points in a register in each graph's index note.
- c) Leave both open until more graphs are layered.
