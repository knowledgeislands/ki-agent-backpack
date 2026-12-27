---
ki-id: KI-HARNESS-GOV-271
ki-area: GOV
title: Website content patterns
ki-theme: foundations
ki-component: repository
ki-priority: low
ki-size: l
ki-assignee: work/ki.guilds
ki-status: triage
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-02T09:26:00Z
ki-updated-at: 2026-12-26T20:20:00Z
---

# Website content patterns

## Goal

`ki-repo-website`'s content implementation carries three patterns two HNR site projects proved, a publication-boundary build gate, agent access for a static site, and image slots; keeps a site's 404 page working at nested addresses; and asks every site for its own complete icon set.

## Context

None of these is in `skills/repository/ki-repo-website/references/standard-eleventy-site.md`.

**Three patterns**, from harvest replies:

- **Publication-boundary build gate** (hnr.prj.5g-emerge-phase3): a private site's smoke suite fails on any email address or finance marker in its output.
- **Agent access for a static site** (hnr.prj.5g-emerge-phase3): `llms.txt`, a versioned data index and read-only WebMCP tools. No skill covers it.
- **Image slots** (hnr.prj.site-robots): every site image gets a fixed slot (path, pixel size, transparency) holding a plain placeholder until art exists, with a slot guide and a reusable image prompt, so files land under slot names with no code change; generated images carry no text.

**Two content-site asks:**

- **Nested 404 links.** The content-site pattern's `explicit-index-links` transform rewrites `404.html`'s links as relative, which breaks the 404 page at nested addresses under Cloudflare's `404-page` handling. apps-markhowarth.com fixed it locally in `1885142`; the exemplar transform has no 404 exception. Routed from Valle Armonia as harness feedback.
- **UNIQUE-FAVICON.** Kris asked that every website own a unique favicon: its own distinctive favicon and home-screen icon set, never a shared or default one: an SVG favicon, an `.ico` fallback, an opaque 180 px `apple-touch-icon`, `site.webmanifest` icons at 192 and 512 px plus a maskable 512, `theme-color` and the head tags, with an audit check that flags a missing set or one reused from another site. The standard says only "A webmanifest + favicons complete the head" (`standard-eleventy-site.md`). The worked example is the trip-icon run in apps-trip.midnight.ninja.

## Boundary

The three optional patterns, the `explicit-index-links` exemplar, and the head and icon rules in `ki-repo-website`'s [Eleventy site standard](../../../skills/repository/ki-repo-website/references/standard-eleventy-site.md), with its core standard where it owns the head, and a check only where one is mechanical. No site is changed from here; each site's own icons are owner work.

## Discussion

### SITE-PATTERNS: How should the three patterns land?

- a) Ask each source project for its working files, then add each as an optional pattern with its trigger (a private site, a site meant for agents, a site with generated art), checks only for the publication gate. Recommended, medium confidence: each is proven in one project only, so optional patterns fit better than rules.
- b) Make the publication gate a rule for every private site, and the other two optional.
- c) Leave them in the projects until a second site needs each.

### NESTED-404: How should the link transform treat the 404 page?

- a) The transform leaves `404.html` with root-absolute links, and the standard says why. Recommended, high confidence: the local fix that works, and Cloudflare serves the 404 page at any depth.
- b) Leave the transform as it is and document the local fix.

### UNIQUE-FAVICON: Should every site carry its own complete icon set, checked?

- a) Yes, the set as asked, with an audit check for a missing set and for icons identical to another site's in the same territory. Recommended, high confidence: Kris's request, with the set already proved in one site.
- b) Require the set but leave uniqueness to review.
