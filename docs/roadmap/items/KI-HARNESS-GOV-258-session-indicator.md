---
ki-id: KI-HARNESS-GOV-258
ki-area: GOV
title: Session freshness indicator
ki-theme: foundations
ki-component: work
ki-priority: low
ki-size: s
ki-assignee: work/ki.guilds
ki-status: cancelled
ki-resolution: returned
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-02T08:11:00Z
ki-updated-at: 2026-12-03T07:43:20Z
---

# Session freshness indicator

## Goal

A session's closing line can show its evidenced age and volume, with explicit unknowns, without a new telemetry store.

## Context

No reviewed source proves universal telemetry, and package timestamps cannot supply session age; useful partial evidence can sit beside explicitly unknown signals. It is one of the four on session freshness in the coordination set; the legacy's own recommendation was to drop the four, but PARKED-TURNS files them all.

Parked in ki.reg.guilds' legacy and carried into ki.guilds; on 26 November 2026 Loreward settled that all fourteen parked legacy questions come to this roadmap as triage records with their parked recommendations, dropping none, once ki.guilds was released (PARKED-TURNS, in [Skills-refresh proposals (20), Steps 5.3](https://github.com/krisb/ki-cairn-store/blob/97b6748506411a3fb5f7dbbe481d3a93a52b733e/work/ki/ki.guilds/20-skills-refresh-proposals.change.md#53-legacy-harvest-guild-harvest-settled-by-loreward-26-november-2026)). Kris released ki.guilds on 2 December 2026. The question's full text is in the [legacy discussions](https://github.com/krisb/ki-cairn-store/blob/52f61601eaa0cb3cadc635c31207050579c5ef65/work-legacy/batch-01-initial/ki/ki.reg.guilds/discussions.md).

## Boundary

The thread line's optional freshness display. It adds no persistent telemetry store and keeps the current footer until adoption and reader migration.

## Cancelled

Cancelled on 3 December 2026 as returned to ideas. Approved by Kris, 3 December 2026 (ROADMAP-CANCELS a, ki.summit change 35), on ki.guilds' Overnight decisions (70), §4 row 2. It does not pass the graduation test and waits on the restart-rule reconciliation in KI-HARNESS-GOV-256. Its idea now waits in Knowledge Islands' Harbour area, ki-principal's `+/_HARBOUR/session-freshness-indicator.md`, naming the foundations theme. Nothing else is left outstanding.

## Discussion

### SIGNAL: Truthful session indicator

- a) Append evidenced elapsed wall-clock age and user and assistant message volume after `🧵 <id>` on the final thread line, with coverage, provenance and observation time, keeping identity, reset rules and unknown or stale labels. Recommended, high confidence: useful without fabricating counters or adding package state.
- b) Show only a qualitative resumability reminder until one client can evidence both full-session age and volume.
