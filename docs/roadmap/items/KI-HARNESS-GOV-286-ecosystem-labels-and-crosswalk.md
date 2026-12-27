---
ki-id: KI-HARNESS-GOV-286
ki-area: GOV
title: Ecosystem labels and crosswalk
ki-theme: foundations
ki-component: agentic-ecosystems
ki-priority: medium
ki-size: m
ki-assignee: work/ki.guilds
ki-status: cancelled
ki-resolution: rejected
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-04T08:46:00Z
ki-updated-at: 2026-12-27T13:10:00Z
---

# Ecosystem labels and crosswalk

## Goal

The ecosystem map's vocabulary reads the way the house speaks about agentic products: the harness and session terms carry their full labels, the crosswalk can say who acts in a session and what part a product plays, and each platform's own words for those things sit on its vendor card.

## Context

The step was ready for a run, as one backpack unit under LAND-THEN-REVIEW. The parts:

- **Complete labels (TERM-LABELS):** the harness and session cards, `industry.agent-harness` and `industry.session`, are retitled "Agentic harness" and "Agentic session", keeping their ids and the old words, "Agent harness" and "Session", as alternative labels.
- **Crosswalk terms:** new cards for session actor and product role. "Product role" keeps the owner's five roles, models, harnesses, applications, hosts and bots, one product playing several. Orchestration is a dimension compared across hosts, not a role, so Paperclip and Gas City are not lost from the map.
- **Vendor cards** for each platform's own words, such as Paperclip's "hire". Industry and system cards wait for the owner's word; vendor cards land and are reviewed afterwards.

The cards live in `ki-agentic-ecosystems`' knowledge map, under its [product cards standard](../../../skills/keystone/ki-agentic-ecosystems/references/standard-product-cards.md) and the graph's [root definition](../../../skills/keystone/ki-agentic-ecosystems/knowledge/_graph.md); the crosswalk and the product map by role are generated from that map.

## Boundary

The two retitles, the session actor and product role cards, and the vendor cards for platforms' own words, with the crosswalk regenerated from them. It does not write new industry or system cards beyond those two, which wait for the owner; it does not take up card upkeep, for which the map keeps no standing record; and it does not resync or republish agenticecosystems.info, which that site's own roadmap carries.

## Cancelled

Cancelled as rejected, on Kris's agreed roadmap list: the ecosystem map's labels and crosswalk stay as they are. Nothing is left outstanding.

## Discussion

### Review

Lands under LAND-THEN-REVIEW: the cards go onto `main` and the owner reviews them afterwards.

### Questions

None: the change carried no open question for this step.
