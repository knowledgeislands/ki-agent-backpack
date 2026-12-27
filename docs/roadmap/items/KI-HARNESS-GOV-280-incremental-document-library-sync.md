---
ki-id: KI-HARNESS-GOV-280
ki-area: GOV
title: Incremental document-library sync
ki-theme: model
ki-component: acquire
ki-priority: low
ki-size: m
ki-assignee: work/ki.guilds
ki-status: cancelled
ki-resolution: merged
ki-resolution-target: KI-HARNESS-GOV-279
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-02T09:26:00Z
ki-updated-at: 2026-12-27T11:55:00Z
---

# Incremental document-library sync

## Goal

`ki-acquire` describes incremental sync from a document library, as 5G Emerge Phase 3 proved it.

## Context

From hnr.prj.5g-emerge-phase3 in November 2026: an incremental document-library sync makes a manifest-first check, fetches changed files only, keeps one previous copy and takes allowlisted columns only. No acquire skill covers a document library today; the manifest in `ki-acquire`'s [Granola provider reference](../../../skills/keystone/ki-acquire/references/standard-provider-granola.md#419-source-retirement) is a different, manual-release manifest.

Harvested from ki.reg.guilds' legacy and carried into ki.guilds; on 26 November 2026 Loreward settled that one read-only run checks the legacy's harvest items, feedback lines and parked queries against the backpack, drops what has landed and files the rest as triage records, each keeping its parked recommendation (GUILD-HARVEST). Kris released ki.guilds on 2 December 2026, and that day's run found this still open on backpack `main` at `927c5cc0c`. The item is in the [legacy harvest list](https://github.com/krisb/ki-cairn-store/blob/52f61601eaa0cb3cadc635c31207050579c5ef65/work-legacy/batch-01-initial/ki/ki.reg.guilds/skills/harvest.md), naming `ki-acquire` as its owner.

## Boundary

A pattern in `ki-acquire`'s standard for syncing from a document library. No new acquirer skill, and no change to the project's sync.

## Cancelled

Cancelled on 27 December 2026 as merged into KI-HARNESS-GOV-279, in the consolidation pass of cairn.apex change 10, step 2: each is one learning from the same harvest of HNR project work, to be placed in its owner skill or let go, in one pass. Its goal, context, boundary and open questions are carried in that record's Discussion under "Incremental document-library sync". Nothing else is left outstanding.

## Discussion

### DOCLIB-SYNC: Where does the pattern land?

- a) A short incremental-sync pattern in `ki-acquire`'s standard, read from the project's working sync first, general enough for any document library. Recommended, medium confidence: one proven case, and the four rules are source-neutral.
- b) Wait for a second document-library source before writing it down.
