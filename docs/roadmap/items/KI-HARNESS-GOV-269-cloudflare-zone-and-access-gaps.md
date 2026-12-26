---
ki-id: KI-HARNESS-GOV-269
ki-area: GOV
title: Cloudflare hosting gaps
ki-theme: foundations
ki-component: repository
ki-priority: medium
ki-size: l
ki-assignee: work/ki.guilds
ki-status: triage
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-02T09:26:00Z
ki-updated-at: 2026-12-26T20:20:00Z
---

# Cloudflare hosting gaps

## Goal

`ki-repo-website-cloudflare` covers four things its sites have needed: a wrangler configuration that names its account, Always Use HTTPS on every own-domain zone, a public path inside an Access-protected site, and branch previews set up through Cloudflare's documented Workers Builds API rather than through dashboard steps and the older trigger calls.

## Context

Four asks, each absent from [the hosting standard](../../../skills/repository/ki-repo-website-cloudflare/references/standard-cloudflare-hosting.md):

- **SITE-ACCOUNT-RUBRIC.** Kris asked that the wrangler configuration specify its account, as mandatory in the site skill's rubric. The standard's required wrangler fields (4.4) are `name`, `compatibility_date`, `assets.directory` and `observability`, with no `account_id`, and WCF-8 checks only name and date.
- **Always Use HTTPS.** Kris asked that the skill set Always Use HTTPS on by default on every Cloudflare-deployed site's own-domain zone. The standard has no zone setting of that kind.
- **Access public paths.** From 5G Emerge Phase 3: a public path inside an Access-protected site needs its own, more specific self-hosted Access application. Section 4.9 covers branch previews behind Access only.
- **Builds API preview setup.** This part waits on nothing. Previews are off by default and set up only where a site opts in (STD-PREVIEWS, `3f785d216`), so the hosting standard's [4.9](../../../skills/repository/ki-repo-website-cloudflare/references/standard-cloudflare-hosting.md#49-branch-previews-behind-access) is the procedure a site follows when it opts in. The branch-preview steps use Cloudflare's documented Workers Builds calls, proved on one site first, and the skill's setup then follows. The API connections made for `info-knowledgeislands` and `info-knowledgelandscapes`, repository connection first and then the build configuration, are the proof. A site's readiness for a first build is read from `GET /accounts/<id>/workers/domains` and an empty `/zones/<id>/workers/routes`. The skill's sources record that the Builds API reference documents one build configuration per Worker rather than triggers, so the setup is written against that. Its change row reads: before, "Branch-preview setup through dashboard steps and trigger calls"; after, "Branch-preview setup through the documented Workers Builds calls".

The rest of the WEBSITE-SKILL line has landed: `ki:site:preview`, Worker previews assessed, Workers Builds as the deploy path, and the house build and deploy pair over the new-Worker defaults.

## Boundary

The wrangler shape, WCF checks, the zone settings, the Access section and its branch-preview calls in `ki-repo-website-cloudflare`, with its exemplars, EDUCATE output and sources. Applying them to each site is owner work in that site. Each site's own Workers Builds connection is held by ki.summit, and checking the two sites' dashboard preview setups against the opt-in rule stays with ki.summit and goes onto the sites' roadmaps when this record is taken up.

## Discussion

### SITE-ACCOUNT: Should the wrangler configuration name its account?

- a) Make `account_id` a required wrangler field and check it under WCF-8. Recommended, high confidence: Kris asked for it as mandatory.
- b) Leave the account to the deploy environment.

### ZONE-HTTPS: Should Always Use HTTPS be a house zone setting?

- a) Yes: every own-domain zone a site deploys to has Always Use HTTPS on, in the dashboard contract the standard already keeps, with an audit check where the token can read it. Recommended, high confidence: Kris's request, which KI > SoP sent as a harness record to capture.
- b) Leave it to each site.

### ACCESS-PUBLIC: How does a public path inside a protected site stay public?

- a) Give each public path its own, more specific self-hosted Access application, as 5G Emerge Phase 3 found, and say so in the Access section. Recommended, medium confidence: one project's proven practice, not yet checked against Cloudflare's current documentation.
- b) Use a bypass policy on the site's one application.

### Preview setup and ki.summit

The Builds API part carries no open question and may be taken up on its own. When it is pulled, ki.summit is told, so that the dashboard check of the two sites' preview setups goes onto their roadmaps.
