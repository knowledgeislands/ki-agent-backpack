---
ki-id: KI-HARNESS-GOV-269
ki-area: GOV
title: Cloudflare zone, Access gaps
ki-theme: foundations
ki-component: repository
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

# Cloudflare zone, Access gaps

## Goal

`ki-repo-website-cloudflare` covers three things its sites have needed: a wrangler configuration that names its account, Always Use HTTPS on every own-domain zone, and a public path inside an Access-protected site.

## Context

Three asks, each still absent from `skills/repository/ki-repo-website-cloudflare/references/standard-cloudflare-hosting.md`:

- **SITE-ACCOUNT-RUBRIC.** Kris, 21 October 2026: "inside Wrangler you can specify account config related to. So I think need make sure kind thing in rubric site skill do this specifies that's mandatory". The standard's required wrangler fields (4.4) are `name`, `compatibility_date`, `assets.directory` and `observability`, with no `account_id`, and WCF-8 checks only name and date.
- **Always Use HTTPS.** Kris, 23 October: "I want skill updating default cloudflare deployed sites own domains", meaning Always Use HTTPS on by default on every Cloudflare-deployed site's own-domain zone. The standard has no zone setting of that kind.
- **Access public paths.** From 5G Emerge Phase 3: a public path inside an Access-protected site needs its own, more specific self-hosted Access application. Section 4.9 covers branch previews behind Access only.

The rest of the WEBSITE-SKILL line has landed: `ki:site:preview`, Worker previews assessed, Workers Builds as the deploy path, and the house build and deploy pair over the new-Worker defaults.

Harvested from ki.reg.guilds' legacy and carried into ki.guilds; on 26 November 2026 Loreward settled that one read-only run checks the legacy's harvest items, feedback lines and parked queries against the backpack, drops what has landed and files the rest as triage records, each keeping its parked recommendation (GUILD-HARVEST, in [Skills-refresh proposals (20), Steps 5.3](https://github.com/krisb/ki-cairn-store/blob/97b6748506411a3fb5f7dbbe481d3a93a52b733e/work/ki/ki.guilds/20-skills-refresh-proposals.change.md#53-legacy-harvest-guild-harvest-settled-by-loreward-26-november-2026)). Kris released ki.guilds on 2 December 2026, and that day's run found this still open on backpack `main` at `927c5cc0c`. The asks are the WEBSITE-SKILL and PRODUCT-RECORDS lines in the [baseline rollout's messages](https://github.com/krisb/ki-cairn-store/blob/52f61601eaa0cb3cadc635c31207050579c5ef65/work-legacy/batch-01-initial/ki/ki.sop.main/folded/ki.prj.baseline-rollout/messages.md), and the Access item in the [legacy harvest list](https://github.com/krisb/ki-cairn-store/blob/52f61601eaa0cb3cadc635c31207050579c5ef65/work-legacy/batch-01-initial/ki/ki.reg.guilds/skills/harvest.md).

## Boundary

The wrangler shape, WCF checks, the zone settings and the Access section of `ki-repo-website-cloudflare`. Applying them to each site is owner work in that site.

## Discussion

### SITE-ACCOUNT: Should the wrangler configuration name its account?

- a) Make `account_id` a required wrangler field and check it under WCF-8. Recommended, high confidence: Kris asked for it as mandatory.
- b) Leave the account to the deploy environment.

### ZONE-HTTPS: Should Always Use HTTPS be a house zone setting?

- a) Yes: every own-domain zone a site deploys to has Always Use HTTPS on, in the dashboard contract the standard already keeps, with an audit check where the token can read it. Recommended, high confidence: Kris's request, and KI > SoP sent it on 25 October as a harness record to capture.
- b) Leave it to each site.

### ACCESS-PUBLIC: How does a public path inside a protected site stay public?

- a) Give each public path its own, more specific self-hosted Access application, as 5G Emerge Phase 3 found, and say so in the Access section. Recommended, medium confidence: one project's proven practice, not yet checked against Cloudflare's current documentation.
- b) Use a bypass policy on the site's one application.
