---
ki-id: KI-HARNESS-GOV-266
ki-area: GOV
title: Managed topics and keywords
ki-theme: foundations
ki-component: keystone
ki-priority: low
ki-size: m
ki-assignee: work/ki.guilds
ki-status: cancelled
ki-resolution: rejected
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-02T09:26:00Z
ki-updated-at: 2026-12-27T13:10:00Z
---

# Managed topics and keywords

## Goal

`ki-repo` carries the managed topic taxonomy Kris settled, so that every Knowledge Islands repository, public or private, says on GitHub which ecosystem, territory, shape and role it belongs to, and the order of a repository's keywords follows one house rule that the syncpack check and HNR's site taxonomy agree on.

## Context

The repository-metadata proposal, pioneered in Valle Armonia, made `.ki.toml` the master for a repository's description, homepage, keywords and topics. Its homepage and keywords halves have landed (`skills/keystone/ki-repo/references/standard-repository.md`, **Homepage** and **Keywords**).

**Managed topics.** TOPICS-1 applies only to public repositories and checks discovery topics against `package.json`, and no `ki-territory`, `ki-shape` or `ki-role` topic appears in `ki-repo`. The proposal mandates `knowledge-islands`, exactly one `ki-territory-<prefix>`, exactly one `ki-shape-<shape>`, and `ki-role-capital` on the Capital alone, each matching `^ki-(territory|shape|role)-[a-z0-9]+(-[a-z0-9]+)*$`, with `ki-` reserved for managed topics, and lets a Capital declare territory types. Kris settled TAG-FORM (hyphens only), HOMEPAGE-SOURCE and KI-CODE, and held the standard and checker changes until Sol; adoption comes before any repository is tagged. The "No checker compares the two lists yet" note on keywords is the same gap's discovery half.

**Keyword order.** hnr.sop.sites, for hnr.sop.5ge, reported that apps-io.5g-emerge, the testbed and the demos exposed syncpack's A-to-Z keyword sorting against HNR's site keyword and topic taxonomy, which orders keywords by meaning. The committed hooks run `syncpack format --check` (`skills/repository/ki-repo-website/assets/githooks/package/pre-commit`), and no backpack configuration changes syncpack's default `sortAz`, which includes `keywords`. As `.ki.toml` is the master for keywords, the order starts there. The same report's other half, shared `.rumdl.toml` drift under OWN-1, is each site's own conform work.

## Boundary

The managed topic facets, their derivation from `.ki.toml`, the territory-type declaration and their checks and CONFORM in `ki-repo`, the keywords comparison, and the keyword-order rule across `ki-repo`, `ki-engineering`'s syncpack configuration and the site standards. Tagging each repository is owner work after adoption, and HNR's taxonomy is HNR's.

## Cancelled

Cancelled as rejected, on Kris's agreed roadmap list: `ki-repo` carries no managed topic taxonomy or keyword-order rule. Nothing is left outstanding.

## Discussion

### TOPICS-MANAGED: Should `ki-repo` adopt the managed topic taxonomy?

- a) Adopt it as proposed, private repositories included, with the `ki-` prefix reserved and CONFORM setting the derived topics; roll out by each territory's summit. Recommended, medium confidence: Kris settled its form and source, the halves around it have landed, and only the taxonomy is left; the proposal itself was never blind reviewed.
- b) Adopt the facets for public repositories only, matching TOPICS-1's scope.
- c) Leave topics to each repository's judgement under TOPICS-2.

### KEYWORD-ORDER: Which order wins for keywords?

- a) A-to-Z wins: keywords are discovery terms GitHub shows as an unordered set, so HNR's taxonomy keeps its order in its own document and the sites follow syncpack. Recommended, medium confidence: no ordering survives into GitHub topics anyway, and it keeps one house rule.
- b) Exempt `keywords` from syncpack's sorting in the house configuration, so `.ki.toml`'s order carries through.
