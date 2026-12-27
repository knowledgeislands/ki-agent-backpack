---
ki-id: KI-HARNESS-GOV-269
ki-area: GOV
title: Website hosting gaps
ki-theme: foundations
ki-component: repository
ki-priority: medium
ki-size: l
ki-assignee: work/ki.guilds
ki-status: cancelled
ki-resolution: returned
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-02T09:26:00Z
ki-updated-at: 2026-12-27T20:00:07Z
---

# Website hosting gaps

## Goal

`ki-repo-website-cloudflare` covers four things its sites have needed: a wrangler configuration that names its account, Always Use HTTPS on every own-domain zone, a public path inside an Access-protected site, and branch previews set up through Cloudflare's documented Workers Builds API rather than through dashboard steps and the older trigger calls; `ki-repo-website`'s content-site pattern keeps a site's 404 page working at nested addresses; and the credentials ban and Kris's narrow exception for demo credentials behind Access agree in writing, so that no run infers permission from Access alone.

## Context

Four asks, each absent from [the hosting standard](../../../skills/repository/ki-repo-website-cloudflare/references/standard-cloudflare-hosting.md):

- **SITE-ACCOUNT-RUBRIC.** Kris asked that the wrangler configuration specify its account, as mandatory in the site skill's rubric. The standard's required wrangler fields (4.4) are `name`, `compatibility_date`, `assets.directory` and `observability`, with no `account_id`, and WCF-8 checks only name and date.
- **Always Use HTTPS.** Kris asked that the skill set Always Use HTTPS on by default on every Cloudflare-deployed site's own-domain zone. The standard has no zone setting of that kind.
- **Access public paths.** From 5G Emerge Phase 3: a public path inside an Access-protected site needs its own, more specific self-hosted Access application. Section 4.9 covers branch previews behind Access only.
- **Builds API preview setup.** This part waits on nothing. Previews are off by default and set up only where a site opts in (STD-PREVIEWS, `3f785d216`), so the hosting standard's [4.9](../../../skills/repository/ki-repo-website-cloudflare/references/standard-cloudflare-hosting.md#49-branch-previews-behind-access) is the procedure a site follows when it opts in. The branch-preview steps use Cloudflare's documented Workers Builds calls, proved on one site first, and the skill's setup then follows. The API connections made for `info-knowledgeislands` and `info-knowledgelandscapes`, repository connection first and then the build configuration, are the proof. A site's readiness for a first build is read from `GET /accounts/<id>/workers/domains` and an empty `/zones/<id>/workers/routes`. The skill's sources record that the Builds API reference documents one build configuration per Worker rather than triggers, so the setup is written against that. Its change row reads: before, "Branch-preview setup through dashboard steps and trigger calls"; after, "Branch-preview setup through the documented Workers Builds calls".

The rest of the WEBSITE-SKILL line has landed: `ki:site:preview`, Worker previews assessed, Workers Builds as the deploy path, and the house build and deploy pair over the new-Worker defaults.

## Boundary

The wrangler shape, WCF checks, the zone settings, the Access section and its branch-preview calls in `ki-repo-website-cloudflare`, with its exemplars, EDUCATE output and sources, and the nested 404 and demo-credentials topics as each below bounds them. Applying them to each site is owner work in that site. Each site's own Workers Builds connection is held by ki.summit, and checking the two sites' dashboard preview setups against the opt-in rule stays with ki.summit and goes onto the sites' roadmaps when this record is taken up.

## Cancelled

Returned to ideas on 27 December 2026 with Kris's agreement, in the Knowledge Islands roadmap cut: Kris's own two asks are undated. Its idea now waits in Knowledge Islands Principal's ideas, as `docs/ideas/website-hosting-gaps.md` in ki-principal, cut to those two asks: the account id in the wrangler configuration and Always Use HTTPS on every own-domain zone. The record's other parts, public paths inside an Access-protected site, the Builds API preview setup, nested 404 links and demo credentials behind Access, were not carried over; Git keeps them in this record's history. It leaves no outstanding change.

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

### Nested 404 page links

`ki-repo-website`'s content-site pattern keeps a site's 404 page working at nested addresses.

The content-site pattern's `explicit-index-links` transform rewrites `404.html`'s links as relative, which breaks the 404 page at nested addresses under Cloudflare's `404-page` handling. apps-markhowarth.com fixed it locally in `1885142`; the exemplar transform has no 404 exception, and `skills/repository/ki-repo-website/references/standard-eleventy-site.md` does not mention the case. Routed from Valle Armonia as harness feedback.

**Boundary.** The `explicit-index-links` exemplar transform and its tests, and the words on it in `ki-repo-website`'s [Eleventy site standard](../../../skills/repository/ki-repo-website/references/standard-eleventy-site.md). No site is changed from here.

#### NESTED-404: How should the link transform treat the 404 page?

- a) The transform leaves `404.html` with root-absolute links, and the standard says why. Recommended, high confidence: the local fix that works, and Cloudflare serves the 404 page at any depth.
- b) Leave the transform as it is and document the local fix.

### Demo credentials behind Access

The ban on credentials in tracked files and Kris's narrow exception for demo credentials on one Access-protected site agree in writing, so that no run infers permission from Access alone.

hnr.prj.5g-emerge-p2ms3 reported that Kris allowed demo credentials on its Access-protected site only, a narrow exception that the house ban on credentials in tracked files does not mention. Its learning: never infer permission from Access alone. No backpack standard names the exception or the rule that Access is not permission (`ki-repo-website-cloudflare`'s credential section, 4.7, covers Cloudflare's own credentials only).

**Boundary.** The wording of the credentials ban where it lives, in `ki-engineering` and `ki-repo-website-cloudflare`, and where a site-specific exception is recorded. No credential is moved or read from here.

#### DEMO-CREDS: Where does an exception like this live?

- a) The ban stays absolute in the standards, which add that Access never counts as permission; a site-specific exception is a Decision Record in that site's repository, citing Kris's words, and the checker honours only an exception so recorded. Recommended, medium confidence: it keeps the house rule simple and makes each exception visible where it applies.
- b) Add a demo-credentials allowance to the standard for any Access-protected site.

### Merged in

KI-HARNESS-GOV-271 and KI-HARNESS-GOV-279 were cancelled as merged into this record, as parts of one piece of work on how a Knowledge Islands site is hosted and protected on Cloudflare. Each topic above carries its goal, context, boundary and open questions.
