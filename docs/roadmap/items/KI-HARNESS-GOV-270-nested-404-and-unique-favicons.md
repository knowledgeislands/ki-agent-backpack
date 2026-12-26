---
ki-id: KI-HARNESS-GOV-270
ki-area: GOV
title: Nested 404s, unique favicons
ki-theme: foundations
ki-component: repository
ki-priority: low
ki-size: s
ki-assignee: work/ki.guilds
ki-status: cancelled
ki-resolution: merged
ki-resolution-target: KI-HARNESS-GOV-271
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-02T09:26:00Z
ki-updated-at: 2026-12-26T20:20:00Z
---

# Nested 404s, unique favicons

## Goal

`ki-repo-website-content` keeps a site's 404 page working at nested addresses and asks every site for its own complete icon set.

## Context

Two content-site asks, neither yet in `skills/repository/ki-repo-website-content/`:

- **Nested 404 links.** The content-site pattern's `explicit-index-links` transform rewrites `404.html`'s links as relative, which breaks the 404 page at nested addresses under Cloudflare's `404-page` handling. apps-markhowarth.com fixed it locally in `1885142`; the exemplar transform still has no 404 exception. Routed from Valle Armonia as harness feedback on 25 October 2026.
- **UNIQUE-FAVICON.** Kris, 24 October: "make website should own unique favicon". The ask: every website ships its own distinctive favicon and home-screen icon set, never a shared or default one: an SVG favicon, an `.ico` fallback, an opaque 180 px `apple-touch-icon`, `site.webmanifest` icons at 192 and 512 px plus a maskable 512, `theme-color` and the head tags, with an audit check that flags a missing set or one reused from another site. The standard says only "A webmanifest + favicons complete the head" (`standard-eleventy-site.md` line 174). The worked example was the trip-icon run in apps-trip.midnight.ninja.

Harvested from ki.reg.guilds' legacy and carried into ki.guilds; on 26 November 2026 Loreward settled that one read-only run checks the legacy's harvest items, feedback lines and parked queries against the backpack, drops what has landed and files the rest as triage records, each keeping its parked recommendation (GUILD-HARVEST). Kris released ki.guilds on 2 December 2026, and that day's run found this still open on backpack `main` at `927c5cc0c`. The asks are the HARNESS-FEEDBACK and WEBSITE-SKILL lines in the [baseline rollout's messages](https://github.com/krisb/ki-cairn-store/blob/52f61601eaa0cb3cadc635c31207050579c5ef65/work-legacy/batch-01-initial/ki/ki.sop.main/folded/ki.prj.baseline-rollout/messages.md).

## Boundary

The `explicit-index-links` exemplar, the head and icon rules and their checks in `ki-repo-website-content`, with `ki-repo-website` where it owns the head. Each site's own icons are owner work.

## Cancelled

Merged into [Website content patterns (`KI-HARNESS-GOV-271`)](KI-HARNESS-GOV-271-website-content-patterns.md), which carries this record's goal, context and open questions. No outstanding changes are left here.

## Discussion

### NESTED-404: How should the link transform treat the 404 page?

- a) The transform leaves `404.html` with root-absolute links, and the standard says why. Recommended, high confidence: the local fix that works, and Cloudflare serves the 404 page at any depth.
- b) Leave the transform as it is and document the local fix.

### UNIQUE-FAVICON: Should every site carry its own complete icon set, checked?

- a) Yes, the set as asked, with an audit check for a missing set and for icons identical to another site's in the same territory. Recommended, high confidence: Kris's request, with the set already proved in one site.
- b) Require the set but leave uniqueness to review.
