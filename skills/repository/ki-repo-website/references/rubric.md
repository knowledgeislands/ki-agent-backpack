---
ki-document-type: rubric@2026-11-17T00:55:00Z
---

<!-- GENERATED FILE: produced by `ki dev skill rubric`. Do not hand-edit; edit scripts/rubric/items/, then rerun `ki dev skill rubric <skill> --write`. -->

# Generated rubric — KI website: neutral seam, content and interactive implementations

> **Generated publication.** The TypeScript rubric items under `scripts/rubric/items/` are canonical. Edit those definitions, then rerun `ki dev skill rubric ki-repo-website --write`.

Line-by-line criteria for auditing ki-repo-website. Classifications are derived from item aspects: **[M]** mechanical, **[J]** judgment, **[M + J]** hybrid, and **[M-heuristic + J]** hybrid with heuristic mechanical evidence. Sources are cited as declared by each canonical item.

## Contents

- [RUBRIC — Generated rubric publication](#rubric--generated-rubric-publication)
- [SITE — Website core](#site--website-core)
- [WEB — Eleventy website standard](#web--eleventy-website-standard)
- [APP — Interactive website](#app--interactive-website)

## RUBRIC — Generated rubric publication

→ [standard](../../../keystone/ki-skills/references/standard-rubric-authoring.md)

The tracked readable rubric is the exact publication of the structured catalogue.

- **RUBRIC-1 [M] — structured catalogue publication is exact** — A structured catalogue tracks `references/rubric.md` as its exact generated publication. The host supplies only validated publication evidence: a missing or differing file is a FAIL; during CONFORM this item requests the host-owned derived write without choosing its path or bytes. (../../../keystone/ki-skills/references/standard-rubric-authoring.md#414-generated-rubric-publication)
  - _Remediation:_ automatic

## SITE — Website core

→ [standard](standard-website.md)

Generator-neutral selection, lifecycle, and dist seam.

- **SITE-1 [M] — Website opt-in** — A generator-neutral website table is present. (standard-website.md)
  - _Remediation:_ diagnostic — Align the shared website declaration and lifecycle seam, then rerun the audit.
- **SITE-2 [M] — Website configuration** — The website table declares one valid single-site selection or one valid named multi-site registry. (standard-website.md)
  - _Remediation:_ diagnostic — Align the shared website declaration and lifecycle seam, then rerun the audit.
- **SITE-3 [M] — Package manifests** — The root and each selected site package manifest are safely parseable. (standard-website.md)
  - _Remediation:_ diagnostic — Align the shared website declaration and lifecycle seam, then rerun the audit.
- **SITE-4 [M] — ki:site:build** — Each site owns its local build command and the primary site owns the public seam. (standard-website.md)
  - _Remediation:_ diagnostic — Align the shared website declaration and lifecycle seam, then rerun the audit.
- **SITE-5 [M] — ki:site:dev** — Each site owns its local dev command and the primary site owns the public seam. (standard-website.md)
  - _Remediation:_ diagnostic — Align the shared website declaration and lifecycle seam, then rerun the audit.
- **SITE-6 [M] — ki:site:clean** — Each site owns its local clean command and the primary site owns the public seam. (standard-website.md)
  - _Remediation:_ diagnostic — Align the shared website declaration and lifecycle seam, then rerun the audit.
- **SITE-7 [M] — Generated output ignored** — Every selected site dist output is ignored by Git. (standard-website.md)
  - _Remediation:_ diagnostic — Align the shared website declaration and lifecycle seam, then rerun the audit.
- **SITE-8 [M] — Declared stack matches the site** — A declared `stack = "static"` holds no Eleventy or Tailwind files or dependencies. (standard-website.md)
  - _Remediation:_ diagnostic — Align the shared website declaration and lifecycle seam, then rerun the audit.

## WEB — Eleventy website standard

→ [standard](standard-eleventy-site.md)

The static-site stack, workspace layout, generated output, and sustainable operating boundary.

- **WEB-1 [M] — Eleventy dependency** — `@11ty/eleventy` `^3.x` is a dependency. (standard-eleventy-site.md)
  - _Remediation:_ diagnostic — Inspect the affected website surface and apply the standard through a reviewable, site-owned change.
- **WEB-2 [M] — Eleventy rather than SPA stack** — Application-framework and React/Vite dependencies are absent. (standard-eleventy-site.md)
  - _Remediation:_ diagnostic — Inspect the affected website surface and apply the standard through a reviewable, site-owned change.
- **WEB-3 [M] — Native TypeScript runner** — TypeScript runner is declared in package scripts as modern Node or Bun; the legacy `tsx` runner is absent. Runtime execution remains separate evidence. (standard-eleventy-site.md)
  - _Remediation:_ diagnostic — Inspect the affected website surface and apply the standard through a reviewable, site-owned change.
- **WEB-4 [J] — Nunjucks template engine** — Nunjucks is the HTML and Markdown template engine; content is Markdown and template logic is Nunjucks. (standard-eleventy-site.md)
  - _Evidence scope:_ Nunjucks is the HTML and Markdown template engine; content is Markdown and template logic is Nunjucks.
  - _Review prompt:_ Does the configuration use Nunjucks and keep content and template logic in their intended forms?
  - _Outcomes:_ conforming; revision required; design decision required
  - _Conforming guidance:_ Revise the affected website surface to meet the standard, or record the owning design decision before accepting a deliberate exception.
- **WEB-5 [J] — Lucide icon source** — Lucide is delivered by passthrough and initialized client-side. (standard-eleventy-site.md)
  - _Evidence scope:_ Lucide is delivered by passthrough and initialized client-side.
  - _Review prompt:_ Is Lucide the icon source and is it wired through the intended passthrough/client pattern?
  - _Outcomes:_ conforming; revision required; design decision required
  - _Conforming guidance:_ Revise the affected website surface to meet the standard, or record the owning design decision before accepting a deliberate exception.
- **WEB-6 [M] — Site-root configuration** — One Eleventy configuration lives at the site root selected by `[skills.ki-repo-website].site-root`. (standard-eleventy-site.md)
  - _Remediation:_ diagnostic — Inspect the affected website surface and apply the standard through a reviewable, site-owned change.
- **WEB-8 [M] — Workspace declaration** — The root package manifest declares a workspace covering the selected site root. (standard-eleventy-site.md)
  - _Remediation:_ diagnostic — Inspect the affected website surface and apply the standard through a reviewable, site-owned change.
- **WEB-9 [M] — Source layout** — `src/` has `_data/`, `_includes/layouts/`, `_includes/partials/`, and `assets/css/`. (standard-eleventy-site.md)
  - _Remediation:_ diagnostic — Inspect the affected website surface and apply the standard through a reviewable, site-owned change.
- **WEB-10 [J] — Local script ownership** — The selected site workspace uses the content skill local script names without root `script_exclusions`, while the repository root owns public `ki:site:*` aliases. (standard-eleventy-site.md)
  - _Evidence scope:_ The selected site workspace uses the content skill local script names without root `script_exclusions`, while the repository root owns public `ki:site:*` aliases.
  - _Review prompt:_ Does the selected site package keep the exact local script contract while the root exposes only the public `ki:site:*` seam?
  - _Outcomes:_ conforming; revision required; design decision required
  - _Conforming guidance:_ Revise the affected website surface to meet the standard, or record the owning design decision before accepting a deliberate exception.
- **WEB-11 [J] — Typed structure data** — Navigation and ordering live in a typed `_data/*.ts` source. (standard-eleventy-site.md)
  - _Evidence scope:_ Navigation and ordering live in a typed `_data/*.ts` source.
  - _Review prompt:_ Does typed `_data` own navigation and ordering rather than repeated template literals?
  - _Outcomes:_ conforming; revision required; design decision required
  - _Conforming guidance:_ Revise the affected website surface to meet the standard, or record the owning design decision before accepting a deliberate exception.
- **WEB-12 [M] — Portable URL transform** — Selected configuration sources include a transform that rewrites absolute internal URLs to relative URLs. (standard-eleventy-site.md)
  - _Remediation:_ diagnostic — Inspect the affected website surface and apply the standard through a reviewable, site-owned change.
- **WEB-13 [M] — TypeScript data extension** — Where `src/_data` holds `.ts` files, selected configuration sources register `addDataExtension('ts', …)`. (standard-eleventy-site.md)
  - _Remediation:_ diagnostic — Inspect the affected website surface and apply the standard through a reviewable, site-owned change.
- **WEB-14 [M] — JSON5 data extension** — Where `src/_data` holds `.json5` files, selected configuration sources register `addDataExtension('json5', …)`. (standard-eleventy-site.md)
  - _Remediation:_ diagnostic — Inspect the affected website surface and apply the standard through a reviewable, site-owned change.
- **WEB-15 [M] — Tailwind lifecycle hook** — Tailwind is compiled in build mode, through `eleventy.before` in the selected configuration sources or through a script in the package `build` chain. (standard-eleventy-site.md)
  - _Remediation:_ diagnostic — Inspect the affected website surface and apply the standard through a reviewable, site-owned change.
- **WEB-16 [M] — CSS watch target** — Selected configuration sources use `addWatchTarget` to observe the compiled CSS. (standard-eleventy-site.md)
  - _Remediation:_ diagnostic — Inspect the affected website surface and apply the standard through a reviewable, site-owned change.
- **WEB-17 [J] — Configuration helpers** — Filters and ordered collections use the documented patterns where needed. (standard-eleventy-site.md)
  - _Evidence scope:_ Filters and ordered collections use the documented patterns where needed.
  - _Review prompt:_ Where the content needs them, do filters and ordered collections use the documented patterns?
  - _Outcomes:_ conforming; revision required; design decision required
  - _Conforming guidance:_ Revise the affected website surface to meet the standard, or record the owning design decision before accepting a deliberate exception.
- **WEB-18 [M] — Config-less Tailwind** — No `tailwind.config.*` exists. (standard-eleventy-site.md)
  - _Remediation:_ diagnostic — Inspect the affected website surface and apply the standard through a reviewable, site-owned change.
- **WEB-19 [M] — Tailwind import pair** — `main.css` imports `tailwindcss`, then `tokens.css`, unless it imports a vendored `tokens.css` that its lock verifies. (standard-eleventy-site.md)
  - _Remediation:_ diagnostic — Inspect the affected website surface and apply the standard through a reviewable, site-owned change.
- **WEB-20 [M] — Token utility exposure** — `tokens.css` exposes variables through `@theme inline`, unless `main.css` imports a vendored `tokens.css` that its lock verifies. (standard-eleventy-site.md)
  - _Remediation:_ diagnostic — Inspect the affected website surface and apply the standard through a reviewable, site-owned change.
- **WEB-21 [J] — Semantic design tokens** — Semantic palette and self-hosted fonts follow the standard. (standard-eleventy-site.md)
  - _Evidence scope:_ Semantic palette and self-hosted fonts follow the standard.
  - _Review prompt:_ Do semantic tokens and self-hosted fonts follow the standard rather than embedding arbitrary presentation values?
  - _Outcomes:_ conforming; revision required; design decision required
  - _Conforming guidance:_ Revise the affected website surface to meet the standard, or record the owning design decision before accepting a deliberate exception.
- **WEB-22 [J] — Template token use** — Templates consume semantic tokens without hard-coded hex values. (standard-eleventy-site.md)
  - _Evidence scope:_ Templates consume semantic tokens without hard-coded hex values.
  - _Review prompt:_ Do templates consume semantic tokens without hard-coded hex colours?
  - _Outcomes:_ conforming; revision required; design decision required
  - _Conforming guidance:_ Revise the affected website surface to meet the standard, or record the owning design decision before accepting a deliberate exception.
- **WEB-23 [J] — Markdown content** — Pages are Markdown with YAML front matter and sensible content folders. (standard-eleventy-site.md)
  - _Evidence scope:_ Pages are Markdown with YAML front matter and sensible content folders.
  - _Review prompt:_ Are pages Markdown with YAML front matter and grouped into sensible content folders?
  - _Outcomes:_ conforming; revision required; design decision required
  - _Conforming guidance:_ Revise the affected website surface to meet the standard, or record the owning design decision before accepting a deliberate exception.
- **WEB-24 [J] — Folder data cascade** — Cascade files own repeated folder-level front matter. (standard-eleventy-site.md)
  - _Evidence scope:_ Cascade files own repeated folder-level front matter.
  - _Review prompt:_ Do cascade data files own repeated folder-level front matter?
  - _Outcomes:_ conforming; revision required; design decision required
  - _Conforming guidance:_ Revise the affected website surface to meet the standard, or record the owning design decision before accepting a deliberate exception.
- **WEB-25 [J] — JSON5 validation** — Structured JSON5 is validated during the build. (standard-eleventy-site.md)
  - _Evidence scope:_ Structured JSON5 is validated during the build.
  - _Review prompt:_ Where structured JSON5 exists, is it validated during the build and does invalid data stop the build?
  - _Outcomes:_ conforming; revision required; design decision required
  - _Conforming guidance:_ Revise the affected website surface to meet the standard, or record the owning design decision before accepting a deliberate exception.
- **WEB-26 [M] — SEO metadata partial** — A `seo-meta` partial exists under `_includes/partials/`; a static stack instead needs every HTML page to carry a title and a meta description. (standard-eleventy-site.md)
  - _Remediation:_ diagnostic — Inspect the affected website surface and apply the standard through a reviewable, site-owned change.
- **WEB-27 [M] — Site-wide SEO metadata** — `base.njk` includes the SEO partial; a static stack instead needs every HTML page to declare a document language and a viewport. (standard-eleventy-site.md)
  - _Remediation:_ diagnostic — Add `{% include "partials/seo-meta.njk" %}` to the `<head>` of `base.njk`.
- **WEB-28 [M-heuristic] — Noindex metadata** — `noindex` front matter emits robots metadata; a static stack instead needs every robots meta tag to hold valid directives. (standard-eleventy-site.md)
  - _Remediation:_ diagnostic — Emit `<meta name="robots" content="noindex, nofollow">` from the seo-meta partial under `{% if noindex %}`, or drop the noindex front matter.
- **WEB-29 [J] — Public site discovery assets** — Public sites ship scoped discovery and application assets. (standard-eleventy-site.md)
  - _Evidence scope:_ Public sites ship scoped discovery and application assets.
  - _Review prompt:_ Where the site is public, does it ship and scope the required discovery and application assets?
  - _Outcomes:_ conforming; revision required; design decision required
  - _Conforming guidance:_ Revise the affected website surface to meet the standard, or record the owning design decision before accepting a deliberate exception.
- **WEB-30 [M] — Local build and development scripts** — The selected site package has a local `build` script invoking Eleventy and a local `ki:site:dev` script using `concurrently`, which a plain stylesheet on a lock-verified vendored `tokens.css`, with no CSS watcher, does not need. (standard-eleventy-site.md)
  - _Remediation:_ diagnostic — Inspect the affected website surface and apply the standard through a reviewable, site-owned change.
- **WEB-31 [M] — Local development script fan-out** — The local `ki:site:dev` script fans out to local `ki:site:dev:css` and `ki:site:dev:serve` scripts. (standard-eleventy-site.md)
  - _Remediation:_ diagnostic — Inspect the affected website surface and apply the standard through a reviewable, site-owned change.
- **WEB-32 [M] — Local cleanup script** — A local `clean` script is present in the selected site package. (standard-eleventy-site.md)
  - _Remediation:_ diagnostic — Inspect the affected website surface and apply the standard through a reviewable, site-owned change.
- **WEB-33 [M] — Dist ignore** — Generated site output is gitignored at the selected site-root path. (standard-eleventy-site.md)
  - _Remediation:_ diagnostic — Inspect the affected website surface and apply the standard through a reviewable, site-owned change.
- **WEB-34 [J] — Portable generated links** — Built HTML contains portable relative internal links. (standard-eleventy-site.md)
  - _Evidence scope:_ Built HTML contains portable relative internal links.
  - _Review prompt:_ Does the built HTML actually contain portable relative internal links?
  - _Outcomes:_ conforming; revision required; design decision required
  - _Conforming guidance:_ Revise the affected website surface to meet the standard, or record the owning design decision before accepting a deliberate exception.
- **WEB-35 [M] — Generated dist boundary** — `dist/` is fully generated and never hand-edited: Git tracks no file under `<site-root>/dist`. (standard-eleventy-site.md)
  - _Remediation:_ diagnostic — Untrack the generated output with `git rm -r --cached <site-root>/dist`, keep it gitignored (WEB-33), and move any hand edits into the site source.
- **WEB-36 [J] — Hosting seam handoff** — The exact `<site-root>/dist` output is consumed by the separately selected hosting projection without claiming deployment or runtime success. (standard-eleventy-site.md)
  - _Evidence scope:_ The exact `<site-root>/dist` output is consumed by the separately selected hosting projection without claiming deployment or runtime success.
  - _Review prompt:_ Does the selected hosting projection consume `<site-root>/dist`, with parsed configuration and runtime/deployment evidence kept separate?
  - _Outcomes:_ conforming; revision required; design decision required
  - _Conforming guidance:_ Revise the affected website surface to meet the standard, or record the owning design decision before accepting a deliberate exception.
- **WEB-37 [J] — Volatile facts have one home** — Volatile versions and idioms have one canonical home. (standard-eleventy-site.md)
  - _Evidence scope:_ Volatile versions and idioms have one canonical home.
  - _Review prompt:_ Do volatile facts live in package metadata or the standard rather than being scattered through implementation?
  - _Outcomes:_ conforming; revision required; design decision required
  - _Conforming guidance:_ Revise the affected website surface to meet the standard, or record the owning design decision before accepting a deliberate exception.
- **WEB-38 [J] — Current standard** — Mode REFRESH has recently confirmed the cited sources. (standard-eleventy-site.md)
  - _Evidence scope:_ Mode REFRESH has recently confirmed the cited sources.
  - _Review prompt:_ Has Mode REFRESH confirmed the cited sources and updated the review record recently enough?
  - _Outcomes:_ conforming; revision required; design decision required
  - _Conforming guidance:_ Revise the affected website surface to meet the standard, or record the owning design decision before accepting a deliberate exception.
- **WEB-39 [M] — Parseable package manifest** — The selected site package manifest is physical and parseable. (standard-eleventy-site.md)
  - _Remediation:_ diagnostic — Inspect the affected website surface and apply the standard through a reviewable, site-owned change.
- **WEB-40 [M] — Tailwind CLI dependency** — `@tailwindcss/cli` is a dependency, unless `main.css` is plain CSS on a lock-verified vendored `tokens.css`. (standard-eleventy-site.md)
  - _Remediation:_ diagnostic — Inspect the affected website surface and apply the standard through a reviewable, site-owned change.
- **WEB-41 [M] — Website opt-in** — Applicable sites select the content implementation with `implementation = "content"` under `[skills.ki-repo-website]`. (standard-eleventy-site.md)
  - _Remediation:_ diagnostic — Inspect the affected website surface and apply the standard through a reviewable, site-owned change.
- **WEB-42 [M] — Website opt-in validation** — The content selection is valid: any `implementation-sites` subset names known sites, without repeats. (standard-eleventy-site.md)
  - _Remediation:_ diagnostic — Inspect the affected website surface and apply the standard through a reviewable, site-owned change.
- **WEB-43 [M] — Image alternative text** — Every `<img>` in the site pages carries an `alt` attribute, empty only for decoration. The pages are the static stack's source HTML, or the built `dist/` of either stack. (standard-eleventy-site.md)
  - _Remediation:_ diagnostic — Inspect the affected website surface and apply the standard through a reviewable, site-owned change.
- **WEB-44 [M] — Safe external references** — Site pages load no `http://` script, stylesheet or frame, and a link opening a new tab carries `rel="noopener"` or `rel="noreferrer"`. The pages are read as for WEB-43. (standard-eleventy-site.md)
  - _Remediation:_ diagnostic — Inspect the affected website surface and apply the standard through a reviewable, site-owned change.

## APP — Interactive website

→ [standard](standard-app-site.md)

React/Vite client application implementation.

- **APP-1 [M] — React runtime** — React and React DOM are declared dependencies. (standard-app-site.md)
  - _Remediation:_ diagnostic — Align the interactive app with the React/Vite implementation or select the content implementation instead.
- **APP-2 [M] — Vite toolchain** — Vite and its official React plugin are declared. (standard-app-site.md)
  - _Remediation:_ diagnostic — Align the interactive app with the React/Vite implementation or select the content implementation instead.
- **APP-3 [M] — Single build system** — The app implementation does not also carry Eleventy. (standard-app-site.md)
  - _Remediation:_ diagnostic — Align the interactive app with the React/Vite implementation or select the content implementation instead.
- **APP-4 [M] — Vite configuration** — A Vite config is present at the site root. (standard-app-site.md)
  - _Remediation:_ diagnostic — Align the interactive app with the React/Vite implementation or select the content implementation instead.
- **APP-5 [M] — Application entry** — index.html and a React main module are present. (standard-app-site.md)
  - _Remediation:_ diagnostic — Align the interactive app with the React/Vite implementation or select the content implementation instead.
- **APP-6 [M] — App build command** — The selected site package build script runs vite build. (standard-app-site.md)
  - _Remediation:_ diagnostic — Align the interactive app with the React/Vite implementation or select the content implementation instead.
- **APP-7 [M] — App development command** — The selected site package ki:site:dev script runs Vite. (standard-app-site.md)
  - _Remediation:_ diagnostic — Align the interactive app with the React/Vite implementation or select the content implementation instead.
- **APP-8 [M] — Dist output** — Vite emits the shared dist seam. (standard-app-site.md)
  - _Remediation:_ diagnostic — Align the interactive app with the React/Vite implementation or select the content implementation instead.
- **APP-9 [M] — App opt-in** — The website core selects `implementation = "interactive"`. (standard-app-site.md)
  - _Remediation:_ diagnostic — Align the interactive app with the React/Vite implementation or select the content implementation instead.
- **APP-10 [M] — App opt-in validation** — The interactive selection builds the one core-selected site, so it names no `implementation-sites` subset. (standard-app-site.md)
  - _Remediation:_ diagnostic — Align the interactive app with the React/Vite implementation or select the content implementation instead.
- **APP-11 [M] — Test pattern reaches component files** — A declared test include covers the component extension as well as the module one. (standard-app-site.md)
  - _Remediation:_ diagnostic — Align the interactive app with the React/Vite implementation or select the content implementation instead.
