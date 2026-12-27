---
ki-id: KI-HARNESS-GOV-271
ki-area: GOV
title: Nested 404 page links
ki-theme: foundations
ki-component: repository
ki-priority: low
ki-size: s
ki-assignee: work/ki.guilds
ki-status: cancelled
ki-resolution: merged
ki-resolution-target: KI-HARNESS-GOV-269
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-02T09:26:00Z
ki-updated-at: 2026-12-27T13:50:00Z
---

# Nested 404 page links

## Goal

`ki-repo-website`'s content-site pattern keeps a site's 404 page working at nested addresses.

## Context

The content-site pattern's `explicit-index-links` transform rewrites `404.html`'s links as relative, which breaks the 404 page at nested addresses under Cloudflare's `404-page` handling. apps-markhowarth.com fixed it locally in `1885142`; the exemplar transform has no 404 exception, and `skills/repository/ki-repo-website/references/standard-eleventy-site.md` does not mention the case. Routed from Valle Armonia as harness feedback.

## Boundary

The `explicit-index-links` exemplar transform and its tests, and the words on it in `ki-repo-website`'s [Eleventy site standard](../../../skills/repository/ki-repo-website/references/standard-eleventy-site.md). No site is changed from here.

## Cancelled

Cancelled as merged into KI-HARNESS-GOV-269, in the consolidation of the agreed roadmap: both are gaps in how a Knowledge Islands site is hosted on Cloudflare, taken in one pass. Its goal, context, boundary and open questions are carried in that record's Discussion under "Nested 404 page links". Nothing else is left outstanding.

## Discussion

### NESTED-404: How should the link transform treat the 404 page?

- a) The transform leaves `404.html` with root-absolute links, and the standard says why. Recommended, high confidence: the local fix that works, and Cloudflare serves the 404 page at any depth.
- b) Leave the transform as it is and document the local fix.
