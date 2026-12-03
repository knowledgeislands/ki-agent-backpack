---
ki-id: KI-HARNESS-GOV-249
ki-area: GOV
title: Checksums settled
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
ki-updated-at: 2026-12-03T07:43:20Z
---

# Checksums settled

## Goal

The capture model records that CAPTURE-LEAN settled the CHECKSUMS choice for intake captures, so nobody treats it as open.

## Context

CAPTURE-LEAN was read back in Acquire as "there is no `original.txt` and no checksum file". That covers the capture-model brief's CHECKSUMS choice, whose recommended option was to stop writing `SHA256SUMS` for intake captures; the `capture-settled` run settled only LEAN-CAPTURE, so CHECKSUMS was still shown as open. The acquisition standard keeps checksums for required original files. It is one of the acquire seven, parked under ACQUIRE-ROUTE (Kris, 7 November 2026: "We can come back to that later") for the Acquire guild's turn in the skills review.

Parked in ki.reg.guilds' legacy and carried into ki.guilds; on 26 November 2026 Loreward settled that all fourteen parked legacy questions come to this roadmap as triage records with their parked recommendations, dropping none, once ki.guilds was released (PARKED-TURNS, in [Skills-refresh proposals (20), Steps 5.3](https://github.com/krisb/ki-cairn-store/blob/97b6748506411a3fb5f7dbbe481d3a93a52b733e/work/ki/ki.guilds/20-skills-refresh-proposals.change.md#53-legacy-harvest-guild-harvest-settled-by-loreward-26-november-2026)). Kris released ki.guilds on 2 December 2026. The question's full text is in the [legacy discussions](https://github.com/krisb/ki-cairn-store/blob/52f61601eaa0cb3cadc635c31207050579c5ef65/work-legacy/batch-01-initial/ki/ki.reg.guilds/discussions.md). Today's `ki-acquire` standard calls preservation lean; the check is whether it already says this, in which case the record closes as done.

## Boundary

CHECKSUMS for intake captures only; checksums for required original files and every other route stay as they are.

## Cancelled

Cancelled on 3 December 2026 as obsolete. Approved by Kris, 3 December 2026 (ROADMAP-CANCELS a, ki.summit change 35), on ki.guilds' Overnight decisions (70), §4 row 6. `ki-acquire`'s acquisition standard now settles checksums itself: a capture is kept lean, one that travels outside Git carries a `SHA256SUMS` file, and material committed straight to Git needs none. Nothing is left outstanding.

## Discussion

### CHECKSUMS-SETTLED: CAPTURE-LEAN also answers the checksum choice

- a) A one-line follow-up marks CHECKSUMS settled for intake captures only, quoting CAPTURE-LEAN. Recommended, high confidence (reviewed): the read-back says it in so many words.
- b) Leave CHECKSUMS open.
