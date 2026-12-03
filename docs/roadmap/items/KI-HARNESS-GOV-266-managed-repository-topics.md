---
ki-id: KI-HARNESS-GOV-266
ki-area: GOV
title: Managed repository topics
ki-theme: foundations
ki-component: keystone
ki-priority: low
ki-size: m
ki-assignee: work/ki.guilds
ki-status: triage
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-02T09:26:00Z
ki-updated-at: 2026-12-03T02:58:24Z
---

# Managed repository topics

## Goal

`ki-repo` carries the managed topic taxonomy Kris settled on 24 October 2026, so that every Knowledge Islands repository, public or private, says on GitHub which ecosystem, territory, shape and role it belongs to.

## Context

The repository-metadata proposal, pioneered in Valle Armonia, made `.ki.toml` the master for a repository's description, homepage, keywords and topics. Its homepage and keywords halves have landed (`skills/keystone/ki-repo/references/standard-repository.md`, **Homepage** and **Keywords**, lines 341 and 343). Its managed topics have not: TOPICS-1 still applies only to public repositories and checks discovery topics against `package.json`, and no `ki-territory`, `ki-shape` or `ki-role` topic appears in `ki-repo`. The proposal mandates `knowledge-islands`, exactly one `ki-territory-<prefix>`, exactly one `ki-shape-<shape>`, and `ki-role-capital` on the Capital alone, each matching `^ki-(territory|shape|role)-[a-z0-9]+(-[a-z0-9]+)*$`, with `ki-` reserved for managed topics, and lets a Capital declare territory types. Kris settled TAG-FORM (hyphens only), HOMEPAGE-SOURCE and KI-CODE on 24 October and held the standard and checker changes until Sol; adoption comes before any repository is tagged. The "No checker compares the two lists yet" note on keywords is the same gap's discovery half.

Harvested from ki.reg.guilds' legacy and carried into ki.guilds; on 26 November 2026 Loreward settled that one read-only run checks the legacy's harvest items, feedback lines and parked queries against the backpack, drops what has landed and files the rest as triage records, each keeping its parked recommendation (GUILD-HARVEST, in [Skills-refresh proposals (20), Steps 5.3](https://github.com/krisb/ki-cairn-store/blob/97b6748506411a3fb5f7dbbe481d3a93a52b733e/work/ki/ki.guilds/20-skills-refresh-proposals.change.md#53-legacy-harvest-guild-harvest-settled-by-loreward-26-november-2026)). Kris released ki.guilds on 2 December 2026, and that day's run found this still open on backpack `main` at `927c5cc0c`. The proposal is `+/_WORK/ki.prj.ways-of-working/_emerging/repository-metadata.md` at ki-principal `d8ab8112`; the ask is the REPO-METADATA line in the [baseline rollout's messages](https://github.com/krisb/ki-cairn-store/blob/52f61601eaa0cb3cadc635c31207050579c5ef65/work-legacy/batch-01-initial/ki/ki.sop.main/folded/ki.prj.baseline-rollout/messages.md), and the harvest entry the "Repository metadata practice" item in the [legacy harvest list](https://github.com/krisb/ki-cairn-store/blob/52f61601eaa0cb3cadc635c31207050579c5ef65/work-legacy/batch-01-initial/ki/ki.reg.guilds/skills/harvest.md).

## Boundary

The managed topic facets, their derivation from `.ki.toml`, the territory-type declaration and their checks and CONFORM in `ki-repo`, and the keywords comparison. Tagging each repository is owner work after adoption.

## Discussion

### TOPICS-MANAGED: Should `ki-repo` adopt the managed topic taxonomy now?

- a) Adopt it as proposed, private repositories included, with the `ki-` prefix reserved and CONFORM setting the derived topics; roll out by each territory's summit. Recommended, medium confidence: Kris settled its form and source, the halves around it have landed, and only the taxonomy is left; the proposal itself was never blind reviewed.
- b) Adopt the facets for public repositories only, matching TOPICS-1's scope today.
- c) Leave topics to each repository's judgement under TOPICS-2.
