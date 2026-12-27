---
ki-id: KI-HARNESS-GOV-250
ki-area: GOV
title: Acquire split
ki-theme: model
ki-component: keystone
ki-priority: low
ki-size: s
ki-assignee: work/ki.guilds
ki-status: cancelled
ki-resolution: obsolete
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-02T08:11:00Z
ki-updated-at: 2026-12-27T11:55:00Z
---

# Acquire split

## Goal

Curation and dispatch have one owner, and `ki-acquire` keeps capture only.

## Context

The `ki-acquire` standard had "Staging and curation" and "Dispatch and authority" sections while the graph skill covered the same ground, so two copies would drift. It is one of the acquire seven, parked for the Acquire guild's turn in the skills review.

Parked in ki.reg.guilds' legacy and carried into ki.guilds; on 26 November 2026 Loreward settled that all fourteen parked legacy questions come to this roadmap as triage records with their parked recommendations, dropping none, once ki.guilds was released (PARKED-TURNS). Kris released ki.guilds on 2 December 2026. The question's full text is in the [legacy discussions](https://github.com/krisb/ki-cairn-store/blob/52f61601eaa0cb3cadc635c31207050579c5ef65/work-legacy/batch-01-initial/ki/ki.reg.guilds/discussions.md). Since then `ki-acquire`'s description says Harbour owns curation and dispatch, though its standard still has a section 4.6, Staging and curation; the check is whether anything is left to move.

## Boundary

Which skill owns curation and dispatch text, and its removal from the other. It does not change the rules themselves.

## Cancelled

Cancelled on 27 December 2026 as obsolete, on Kris's cancellation list in cairn.apex change 10, step 2. `ki-acquire`'s description already gives curation and dispatch to Harbour, and no separate split is pursued. Nothing is left outstanding.

## Discussion

### ACQUIRE-SPLIT: Move curation and dispatch out of `ki-acquire`

- a) `ki-acquire` keeps capture and hands off at curation. Recommended, high confidence: one owner per rule is the house contract.
- b) `ki-acquire` keeps them, and the graph skill covers only the card format and tending.
