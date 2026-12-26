---
ki-id: KI-HARNESS-GOV-272
ki-area: GOV
title: Site keyword order
ki-theme: foundations
ki-component: repository
ki-priority: low
ki-size: s
ki-assignee: work/ki.guilds
ki-status: cancelled
ki-resolution: merged
ki-resolution-target: KI-HARNESS-GOV-266
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-02T09:26:00Z
ki-updated-at: 2026-12-26T20:20:00Z
---

# Site keyword order

## Goal

A site's `package.json` keywords can follow HNR's site taxonomy order without the syncpack check re-sorting them, or the taxonomy accepts A-to-Z order.

## Context

On 27 October 2026 hnr.sop.sites, for hnr.sop.5ge, reported that apps-io.5g-emerge, the testbed and the demos exposed syncpack's A-to-Z keyword sorting against HNR's site keyword and topic taxonomy, which orders keywords by meaning. The committed hooks run `syncpack format --check` (`skills/repository/ki-repo-website/assets/githooks/package/pre-commit`), and no backpack configuration changes syncpack's default `sortAz`, which includes `keywords`. `.ki.toml` is now the master for keywords (`skills/keystone/ki-repo/references/standard-repository.md` line 343), so the order would start there. The same line's other half, shared `.rumdl.toml` drift under OWN-1, is each site's own conform work.

Harvested from ki.reg.guilds' legacy and carried into ki.guilds; on 26 November 2026 Loreward settled that one read-only run checks the legacy's harvest items, feedback lines and parked queries against the backpack, drops what has landed and files the rest as triage records, each keeping its parked recommendation (GUILD-HARVEST). Kris released ki.guilds on 2 December 2026, and that day's run found this still open on backpack `main` at `927c5cc0c`. The report is the SITE-STD-GAPS line in the [baseline rollout's messages](https://github.com/krisb/ki-cairn-store/blob/52f61601eaa0cb3cadc635c31207050579c5ef65/work-legacy/batch-01-initial/ki/ki.sop.main/folded/ki.prj.baseline-rollout/messages.md).

## Boundary

The keyword-order rule across `ki-repo`, `ki-engineering`'s syncpack configuration and the site standards. HNR's taxonomy is HNR's.

## Cancelled

Merged into [Managed topics and keywords (`KI-HARNESS-GOV-266`)](KI-HARNESS-GOV-266-managed-repository-topics.md), which carries this record's goal, context and open questions. No outstanding changes are left here.

## Discussion

### KEYWORD-ORDER: Which order wins for keywords?

- a) A-to-Z wins: keywords are discovery terms GitHub shows as an unordered set, so HNR's taxonomy keeps its order in its own document and the sites follow syncpack. Recommended, medium confidence: no ordering survives into GitHub topics anyway, and it keeps one house rule.
- b) Exempt `keywords` from syncpack's sorting in the house configuration, so `.ki.toml`'s order carries through.
