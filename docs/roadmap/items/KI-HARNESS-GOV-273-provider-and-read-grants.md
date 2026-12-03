---
ki-id: KI-HARNESS-GOV-273
ki-area: GOV
title: Provider and read-only grants
ki-theme: foundations
ki-component: agentic-ecosystems
ki-priority: medium
ki-size: m
ki-assignee: work/ki.guilds
ki-status: triage
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-02T09:26:00Z
ki-updated-at: 2026-12-03T02:58:24Z
---

# Provider and read-only grants

## Goal

`ki-delegation` has a way to authorise two kinds of remote call its footers ban today: a Kris-approved provider change, and read-only checks a run needs to confirm its own work.

## Context

Every authority footer bans any "GitHub API, cloud, network or messaging call" beyond its tier (`skills/agentic-ecosystems/ki-delegation/assets/rules-*.md`); the fetch grant lifts Git fetch only, and the machine grant local changes only (`standard-background-runs.md` 4.6.3). The provider-token rule (4.6.4) lets a run change a token's permission once Kris approves it, but grants no provider call itself. Three harvest items meet that wall:

- **PROVIDER-GO** (hnr.sop.main): no footer covers an attended, Kris-approved provider change, such as GitHub settings or Cloudflare Workers, DNS or Access. Proposed: a provider footer, like the release footer, naming each call.
- **Scoped read and sign-in grants** (hnr.prj.5g-emerge-p2ms3): live-page and Grafana or Cognito checks hit the network ban.
- **Confirm the deploy** (hnr.prj.site-robots): a site agent confirms its Workers Build succeeded after pushing `main`, through read-only GitHub check-run and status calls named in its brief; owner `ki-repo-website-cloudflare`, grant wording in `ki-delegation`.

Harvested from ki.reg.guilds' legacy and carried into ki.guilds; on 26 November 2026 Loreward settled that one read-only run checks the legacy's harvest items, feedback lines and parked queries against the backpack, drops what has landed and files the rest as triage records, each keeping its parked recommendation (GUILD-HARVEST, in [Skills-refresh proposals (20), Steps 5.3](https://github.com/krisb/ki-cairn-store/blob/97b6748506411a3fb5f7dbbe481d3a93a52b733e/work/ki/ki.guilds/20-skills-refresh-proposals.change.md#53-legacy-harvest-guild-harvest-settled-by-loreward-26-november-2026)). Kris released ki.guilds on 2 December 2026, and that day's run found this still open on backpack `main` at `927c5cc0c`. The items are in the [legacy harvest list](https://github.com/krisb/ki-cairn-store/blob/52f61601eaa0cb3cadc635c31207050579c5ef65/work-legacy/batch-01-initial/ki/ki.reg.guilds/skills/harvest.md).

## Boundary

`ki-delegation`'s tiers, grants and footer assets, and the deploy-confirmation step in `ki-repo-website-cloudflare`. The confidential and posting rules stay above every footer and grant.

## Discussion

### PROVIDER-GO: How is a Kris-approved provider change authorised?

- a) A provider footer, like the release footer: only the provider calls the task names, one by one, under a cited decision, with the token rule unchanged. Recommended, medium confidence: the parked proposal, and it mirrors a tier that already works.
- b) A provider grant appended to the push footer.

### READ-GRANT: How does a run make read-only checks?

- a) A read grant that lifts the network ban for the read-only calls the task names (HTTP GETs to named hosts, named GitHub check-run and status reads), and nothing else; deploy confirmation uses it. Recommended, medium confidence: it keeps the rule that every remote call is named, and covers all three reports.
- b) Keep read checks with the coordinator in the foreground.
