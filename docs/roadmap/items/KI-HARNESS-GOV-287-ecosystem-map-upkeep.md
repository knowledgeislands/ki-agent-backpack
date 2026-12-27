---
ki-id: KI-HARNESS-GOV-287
ki-area: GOV
title: Ecosystem map upkeep
ki-theme: foundations
ki-purpose: upkeep
ki-component: agentic-ecosystems
ki-priority: medium
ki-size: s
ki-assignee: work/ki.guilds
ki-status: cancelled
ki-resolution: rejected
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-04T08:46:00Z
ki-updated-at: 2026-12-27T11:55:00Z
---

# Ecosystem map upkeep

## Goal

The ecosystem map stays current as products change: each product card's state of play is refreshed with its date, stale cards are found, and the public site is resynced from the map, all under one standing record rather than a new record for each edit.

## Context

The rule, ECOSYSTEM-UPKEEP:

- one standing upkeep record covers dated state-of-play edits to existing cards and resyncs of the site;
- new cards and structural changes take their own record;
- a card is flagged stale 30 days after its `reviewed` date;
- sweeps run on demand.

This is that record. The skill's [`_graph.md`](../../../skills/keystone/ki-agentic-ecosystems/knowledge/_graph.md) and its [product cards standard](../../../skills/keystone/ki-agentic-ecosystems/references/standard-product-cards.md) called the upkeep open in the change, and are reworded to this record when it is captured, as the step sets.

## Boundary

Dated state-of-play edits to existing product cards, and resyncs of agenticecosystems.info from the map. New cards and structural changes to the map take their own record, as KI-HARNESS-GOV-289 does for the map's growth; the owner's review of the draft cards and the site's first publication without its draft marking are on the site's own roadmap.

## Cancelled

Cancelled on 27 December 2026 as rejected, on Kris's cancellation list in cairn.apex change 10, step 2. The ecosystem map keeps no standing upkeep record: a card is refreshed when a change needs it. Outstanding: `ki-agentic-ecosystems`' product cards standard, `skills/keystone/ki-agentic-ecosystems/references/standard-product-cards.md`, still names this record as the upkeep record and needs rewording in a skill change.

## Discussion

### Standing record

Upkeep never finishes, so this record stays open as the home for the map's upkeep, under the foundations theme with skills upkeep. Each sweep or resync is worked as a unit of this record and leaves it open.

### Stale flag

A card is stale 30 days after its `reviewed` date. The change sets the threshold but not how a card is flagged, by a mechanical warning in the skill's checks or by a sweep that reads the dates; the first sweep settles which.

### Questions

None: the change carried no open question for this step.
