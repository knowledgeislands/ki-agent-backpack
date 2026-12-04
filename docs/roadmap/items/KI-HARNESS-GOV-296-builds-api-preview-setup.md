---
ki-id: KI-HARNESS-GOV-296
ki-area: GOV
title: Builds API preview setup
ki-theme: foundations
ki-component: repository
ki-priority: medium
ki-size: m
ki-assignee: work/ki.guilds
ki-status: triage
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-04T08:58:00Z
ki-updated-at: 2026-12-04T08:58:00Z
---

# Builds API preview setup

## Goal

A site that opts into branch previews sets them up through Cloudflare's documented Workers Builds API, as the hosting standard describes, rather than through dashboard steps and the older trigger calls.

## Context

ki.summit's change Cloudflare previews (26), step 1, "Move the setup to the Builds API in the hosting standard, its exemplars and EDUCATE, from the two sites' calls", handed down to ki.guilds by ki.summit's Regroup for delivery (35), step 2, on 3 December 2026. The step waits on nothing.

The change's outline, CLOUDFLARE-BUILDS-API a: the branch-preview steps use Cloudflare's documented Workers Builds calls, proved on one site first, and `ki-repo-website-cloudflare`'s setup then follows. The API connections made for `info-knowledgeislands` and `info-knowledgelandscapes`, repository connection first and then the build configuration, are the proof. A site's readiness for a first build is read from `GET /accounts/<id>/workers/domains` and an empty `/zones/<id>/workers/routes`. The skill's sources record that the Builds API reference now documents one build configuration per Worker rather than triggers, so the setup is written against that.

The opt-in rule itself has landed: previews are off by default and set up only where a site opts in (STD-PREVIEWS, `3f785d216`, 29 November 2026), so the hosting standard's [4.9](../../../skills/repository/ki-repo-website-cloudflare/references/standard-cloudflare-hosting.md#49-branch-previews-behind-access) is the procedure a site follows when it opts in. Its change row reads: before, "Branch-preview setup through dashboard steps and trigger calls"; after, "Branch-preview setup through the documented Workers Builds calls".

## Boundary

`ki-repo-website-cloudflare`'s hosting standard 4.9 and the calls it makes, its exemplars and its EDUCATE output, with the skill's sources. Each site's own Workers Builds connection is held by ki.summit; the change's step 4, checking the two sites' dashboard preview setups against the opt-in rule, stays with ki.summit and goes onto the sites' roadmaps when this record is taken up.

## Discussion

### Step 4

When this record is pulled, ki.summit is told, so that the dashboard check of the two sites' preview setups goes onto their roadmaps.

### Questions

None: the change carried no open question.
