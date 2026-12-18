---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-18T12:00:00Z
ki-status: in force
---

# Eleventy site standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Selection and applicability](#41-selection-and-applicability)
  - [4.2 Stack](#42-stack)
  - [4.3 Repo layout — the selected site application](#43-repo-layout--the-selected-site-application)
  - [4.4 The `src/` shape](#44-the-src-shape)
  - [4.5 `eleventy.config.ts` patterns](#45-eleventyconfigts-patterns)
  - [4.6 Tailwind 4, config-less](#46-tailwind-4-config-less)
  - [4.7 Content model](#47-content-model)
  - [4.8 SEO](#48-seo)
  - [4.9 Dev-workflow delta](#49-dev-workflow-delta)
  - [4.10 The `dist/` contract](#410-the-dist-contract)
- [5. Reference](#5-reference)
  - [5.1 The `src/` tree](#51-the-src-tree)
  - [5.2 The options `eleventy.config.ts` returns](#52-the-options-eleventyconfigts-returns)

## 1. Introduction

The normative, quotable reference for the Knowledge Islands content website standard — what a good site looks like, and why. The audit rubric ([rubric.md](rubric.md)) turns each section into checkable items; the procedure is in the [SKILL.md](../SKILL.md). See [the source list](sources.md) for provenance.

A content website here is a collection of pages that Eleventy generates from Markdown or structured data into a folder of static files, which a hosting adapter then serves. The rules follow that path. They say which sites the standard covers and when it applies ([4.1](#41-selection-and-applicability)), the stack ([4.2](#42-stack)), where the site lives in the repository and how its source is arranged ([4.3](#43-repo-layout--the-selected-site-application) and [4.4](#44-the-src-shape)), how Eleventy is configured ([4.5](#45-eleventyconfigts-patterns)) and how styling works without a Tailwind configuration file ([4.6](#46-tailwind-4-config-less)). They go on to how content and search-engine metadata are written ([4.7](#47-content-model) and [4.8](#48-seo)), the local development scripts ([4.9](#49-dev-workflow-delta)) and the `dist/` output that hosting consumes ([4.10](#410-the-dist-contract)). The directory tree of `src/` and the literal options the Eleventy configuration returns are in [section 5](#5-reference).

This skill owns the **site-build delta**. The toolchain it sits on (Bun mandate, aggregate/scoped audit wiring, direct code-tool execution, `tsconfig`/`biome`, and TypeScript checking) is [`ki-engineering`](../../ki-engineering/SKILL.md)'s and is referenced here, not restated.

[Back to contents](#contents)

## 2. Scope

The content implementation of the Knowledge Islands website: a collection of pages generated from Markdown or structured data by Eleventy.

### 2.1 In scope

- When the content implementation applies, and which sites it covers.
- The stack, the selected site application's layout and its `src/` shape.
- `eleventy.config.ts` patterns, config-less Tailwind 4, the content model and SEO.
- The development workflow and the `dist/` the build hands to hosting.

[Back to contents](#contents)

### 2.2 Out of scope

- The toolchain beneath the site: `ki-engineering`.
- Selecting the site root and the root `ki:site:*` aliases: `ki-repo-website`.
- A single interactive application: [`ki-repo-website-interactive`](../../ki-repo-website-interactive/SKILL.md).
- Serving `dist/`: a hosting adapter such as [`ki-repo-website-cloudflare`](../../ki-repo-website-cloudflare/SKILL.md).

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Content implementation** | The website implementation for a collection of pages generated from Markdown or structured data, currently Eleventy. **Standard:** this one, [4.1](#41-selection-and-applicability) |
| **Selected site application** | The application workspace at the core-selected site root, conventionally `apps/site/`, holding the site's own config, `src/`, manifest and output. **Standard:** this one, [4.3](#43-repo-layout--the-selected-site-application) |
| **Portable `dist/`** | Build output whose internal links are relative, so it serves from any root. **Standard:** this one, [4.10](#410-the-dist-contract) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part: selection, the stack, layout, configuration, styling, content, SEO, the development workflow and the output.

### 4.1 Selection and applicability

Which sites the content overlay covers:

- It applies to the single core-selected site or, with a named multi-site registry, every registered site by default.
- `[skills.ki-repo-website-content]` may use only `sites = ["name"]` to select a non-empty subset of known names; it never declares paths.
- Every selected site receives a separate content audit subject.
- The existing keyless form remains the complete single-site contract.

When to use this implementation, and when not:

- Use it when the website is a collection of pages generated from Markdown or structured data.
- A single interactive SPA is a legitimate non-adoption: select `ki-repo-website-interactive` instead.
- Eleventy does not bundle React application JavaScript, so combining both implementations would introduce two build systems and is outside the current standard.

How a repository opts in:

- The standard applies only when a repository declares a keyless `[skills.ki-repo-website-content]` table in `.ki.toml`.
- The content skill consumes the site root selected by `[skills.ki-repo-website].site-root`; it does not declare a second path key.
- An `eleventy.config.{ts,js,mjs,cjs}` file is coverage evidence for [`ki-repo`](../../../keystone/ki-repo/SKILL.md), not local selection authority; an undeclared site receives one `NOT_APPLICABLE` result here.
- A website that declares `stack = "static"` in `[skills.ki-repo-website]` is not an Eleventy site, and `ki-repo` STRUCT-4 warns if the content table is declared beside it ([the website core standard](../../ki-repo-website/references/standard-website.md#45-static-stack)). The items that belong to the Eleventy and Tailwind stack are `NOT_APPLICABLE`. The shared output items still run: `WEB-32`, `WEB-33`, `WEB-35` and `WEB-39`, and the judgment items (`WEB-29`, `WEB-34`, `WEB-36` to `WEB-38`). The page items read the site's own HTML, as real start tags only, by HTML recovery rules (text inside comments, `script`, `style`, `textarea` and bogus comments never count as an element; a `--!>`-closed comment ends there, `<![CDATA[` is always a bogus comment hiding only up to its first `>` and only when no `<` comes before it, even inside `svg` or `math`, so literal tag-like text in real svg CDATA may draw a false warning but a real element is never hidden, an unterminated comment hides nothing after it, and `noscript` content counts), source pages first and the built `dist/` otherwise, with no Eleventy: `WEB-26` (title and meta description), `WEB-27` (document language and viewport), `WEB-28` (valid robots directives), `WEB-43` (image alternative text) and `WEB-44` (no `http://` resources, safe new-tab links). With no HTML to read they report `INFO` marked "Review required", so a clean overall result never means those areas were covered. Response headers and content-security policy are not read from pages; the hosting adapter owns them.

[Back to contents](#contents)

### 4.2 Stack

- **Eleventy 3** (`@11ty/eleventy` `^3.x`) is the generator — a static-site generator, **not** a JS application framework. **Not** Astro, Next, React/Vite, or a SPA. The output is HTML + CSS + a little progressive-enhancement JS.
- **Nunjucks** (`.njk`) is the template engine for both HTML templates and Markdown (`htmlTemplateEngine: 'njk'`, `markdownTemplateEngine: 'njk'`). **Markdown** (`.md`) carries prose content; `.njk` carries logic/layout.
- **TypeScript runner is declared, not proven.** Package scripts select Bun or modern Node and reject `tsx`; actual config or data execution is explicit runtime evidence. `tsc` is used only for `--noEmit` type-checking, which is the `ki-engineering` layer.
- **Bun is mandated** as the package manager and runtime. The Bun-install / Node-run split, the `packageManager: bun@…` pin, `engines`, aggregate/scoped audit wiring, and internal code-tool checks are `ki-engineering`'s — this standard assumes them.
- **Lucide** provides icons, copied from `node_modules` as a passthrough and initialised client-side (no build-time icon framework).

[Back to contents](#contents)

### 4.3 Repo layout — the selected site application

Every house 11ty/Cloudflare site repo is a **monorepo** in the `ki-engineering` sense (§4.4 there): the root `package.json` declares a `workspaces` array, and the site is its own application workspace. The conventional site root is **`apps/site/`**, covered by `"workspaces": ["apps/*"]` from day one. A repository may explicitly select another safe repository-relative workspace through `[skills.ki-repo-website].site-root`; the website core can represent `site-root = "."`, but that flat-layout override does not conform when this content implementation is selected. Adding a companion deployable later (a bot or ingress Worker — **out of this skill's scope**, see [SKILL.md](../SKILL.md) boundaries) is then a pure addition rather than a migration of reusable packages.

- The site lives at `<site-root>/` (conventionally `apps/site/`) with its own `eleventy.config.ts`, `src/`, `package.json`, and `tsconfig.json`.
- The build emits **`./dist`** inside the selected site root (`<site-root>/dist/`; conventionally `apps/site/dist/`). Each application workspace owns its output directory, with no cross-workspace output coupling. A hosting adapter consumes that exact path.
- The selected site package owns exact package-local lifecycle scripts `build` and `clean`, plus capability-owned `ki:site:dev`, `ki:site:dev:css`, and `ki:site:dev:serve`. These are the content implementation contract, outside `ki-engineering`'s root claim aggregation, and require no `script_exclusions`.
- The repository root owns only the public `ki:site:build`, `ki:site:dev`, and `ki:site:clean` lifecycle aliases through `ki-repo-website`; its development alias delegates the selected package's same `ki:site:dev` key.

The site root is the directory selected by the website core and containing `eleventy.config.ts`. The `workspaces` declaration is governed by `ki-engineering`; this skill verifies its content-specific consequences.

[Back to contents](#contents)

### 4.4 The `src/` shape

Under the site root, `src/` is Eleventy's input directory and follows a fixed shape, drawn in full in [5.1](#51-the-src-tree):

- `_data/` holds global data available in every template: the typed, default-exported `site.ts` (the `SiteConfig`: title, description, url and so on) and further `*.ts` or `*.json5` files for structure, navigation and collections configuration, the single source of truth.
- `_includes/` holds `layouts/` and `partials/`:
  - `layouts/` has `base.njk`, the `<html>` shell (`<head>` meta, fonts, `main.css`, nav, footer, scripts), and page or section layouts that extend or wrap it;
  - `partials/` has `seo-meta.njk` (canonical, Open Graph and Twitter tags, included from base), `nav.njk`, `footer.njk` and other reusable fragments.
- `assets/` holds `css/` (`main.css`, `tokens.css` and page partials, see [Tailwind 4, config-less](#46-tailwind-4-config-less)), `js/` (progressive-enhancement scripts, kept small) and `images/` and `fonts/` (passthrough-copied verbatim).
- The content folders hold Markdown pages, grouped in folders, each with a `*.11tydata.json` cascade.
- **Structure lives in `_data/`, not in templates.** A single typed `_data/*.ts` object (e.g. a reading-order / nav definition) drives nav, ordering, and prev/next, so the shape has one source of truth.
- **`_includes/layouts/` vs `partials/`**: a layout is a whole-page frame (`base.njk` and its extensions); a partial is an `{% include %}`-d fragment.

[Back to contents](#contents)

### 4.5 `eleventy.config.ts` patterns

The behaviour below may live in the site's own configuration file or in a repository-local shared configuration module, and the audit (WEB-12 through WEB-16) looks in both. It inspects an ordered, path-qualified configuration source set:

- first, the selected site's physical `eleventy.config.{ts,js,mjs,cjs}`;
- then each unique physical TypeScript or JavaScript module it directly imports through a relative specifier or a root-workspace package export or entry point.

Resolution follows exactly one import edge, stays inside the physical repository, uses only workspaces declared by the root `package.json`, and never reads symlinks, installed `node_modules`, dynamic imports, external packages, or imports of an imported module. The required behaviour may therefore live inline or in a repository-local shared configuration module without weakening the same FAIL and WARN outcomes when it is absent. Checks for properties of the selected site config itself continue to inspect only that file.

The config is `export default function (eleventyConfig) { … return { dir, … } }`. These patterns are expected:

- **Portable-`dist/` transform.** An `addTransform` rewrites absolute internal `href`/`src` URLs to paths relative to the current output file, so `dist/` serves from any root.
  - It skips `http(s):`, `mailto:`, `tel:`, `data:` and `#` URLs.
  - The canonical shape is a `toRelativeOutputUrl` helper inside a transform named `explicit-index-links`.
  - **This is invariant 2** — the seam to hosting (see [the `dist/` contract](#410-the-dist-contract)).
- **`.ts` data extension** (WEB-13, applying where `src/_data` holds `.ts` files; a site whose data is plain `.js` has nothing to register). `addDataExtension('ts', { read: false, parser })` dynamically imports the file and, mirroring Eleventy's JS handling, **calls the default export if it is a function** (sync or async), else uses it directly.
- **`.json5` data extension** (WEB-14, applying only where `src/_data` holds `.json5` files). `addDataExtension('json5', { read: false, parser: JSON5.parse(readFileSync(...)) })` — JSON5 for human-edited data (comments, trailing commas).
- **Tailwind in the lifecycle.** WEB-15 also accepts Tailwind compiled by a script in the package `build` chain (for example `eleventy && bun run build:css`, run in either order, as long as Eleventy's passthrough copy cannot overwrite the compiled file); WEB-16 and WEB-30 still require the live watch and the `concurrently` development script, so a development script that compiles CSS once and then serves is a real gap, not a pattern difference. `eleventyConfig.on('eleventy.before', ({ runMode }) => …)` runs the Tailwind CLI with `--minify` when `runMode` is **not** `serve`/`watch` (i.e. a one-shot build), and `addWatchTarget('…/dist/assets/css/main.css')` reloads the dev server when the parallel `--watch` process rewrites the CSS. **This is invariant 4.**
- **Lucide passthrough** + an `external-link-icons` transform that appends an external-link glyph to `https?://` anchors.
- **Filters**, where used: `jsonDump` (debug), `unique`, `groupBy`. **Collections** sorted by front-matter order keys where a content section needs ordering.
- **Returned options.** The config returns `dir`, the two template engines and the template formats, literally as in [5.2](#52-the-options-eleventyconfigts-returns); output resolves to `dist/` inside the selected site root, per [the repo layout](#43-repo-layout--the-selected-site-application).

[Back to contents](#contents)

### 4.6 Tailwind 4, config-less

- **No `tailwind.config.*` file** anywhere. Tailwind 4 is configured in CSS. **This is invariant 1.**
- **`main.css` is the entry point** and an import chain: `@import "tailwindcss"` first, then `tokens.css`, then page/section partials (`base.css`, `home.css`, `nav.css`, …). A lean site imports only `tokens.css` + a couple of partials; a full site imports several.
- **`tokens.css` defines semantic design tokens** as CSS custom properties in `@layer base :root { … }` — a shadcn/ui-style palette (`--background`, `--foreground`, `--primary`, `--muted`, `--border`, `--ring`, `--radius`, …) plus brand and layout vars, **sampled from the site's brand/hero imagery**. `@font-face` for any self-hosted font sits here too (`font-display: swap`).
- **A site built on vendored package units** (a `packages/<name>/` tree recorded by a root `<tool>-lock.json`, either in its `packages` or as its single `package`, such as Stoa) may import the unit's shared `tokens.css` from `main.css` in place of `@import "tailwindcss"`; the Tailwind CLI then only inlines the imports, and `WEB-19` and `WEB-20` are not applicable. The exemption rests on verified tokens, not on a package being present: the imported file must be a `tokens.css` under `packages/<name>/` whose text hashes to the value the lock records for it, so an unlisted file, an edited copy, a lock that records no hash, or another stylesheet from the package does not qualify. The import may reach the file directly, or by a stylesheet the build serves beside `main.css` through an `addPassthroughCopy({ '<path to the vendored file>': 'assets/css/tokens.css' })` call in the selected configuration (quoted or `url(tokens.css)` import); a string pair outside such a call, or one in a comment, serves nothing. Such a plain stylesheet needs no Tailwind CLI and no CSS watcher, so `WEB-40` is not applicable, and `WEB-30` asks only for a `ki:site:dev` script rather than one using `concurrently`. Importing Tailwind brings the three items back.
- **`@theme inline { … }`** then exposes those vars to Tailwind utilities (`--color-background: var(--background)`, `--font-sans: …`, the `--radius-*` scale), so utilities and raw CSS share one palette. Templates use the tokens; they do **not** hard-code hex values.
- **A theme or mode axis varies colour only.** Where a site offers selectable themes or a light/dark mode:
  - Declare them as attribute selectors on `:root` (`:root[data-theme='x']`, `:root[data-theme='x'][data-mode='dark']`) carrying token _values_; `@theme inline` needs no change, because it aliases names.
  - No rule keyed on one of those attributes may set a layout-affecting property — padding, margin, width, height, border-width, font-size, font-weight, letter-spacing, line-height, gap, transform, display or position.
  - The reason: a property declared under only one mode makes the element change size when the user switches, shifting everything around it. Reserve the box unconditionally and vary only the paint: padding with a transparent background is invisible, and declaring it in both modes is what stops the jump.
- **Check that invariant against the built bundle, not by eye.** Scan the compiled CSS for layout declarations inside `data-theme` or `data-mode` selectors. A walk of every theme × mode combination can only show that the combinations sampled look right; the scan proves the whole class of shift is absent, and it costs one command. Beware matching token _names_ — `--border: #262d36` is a colour, not a width.
- **Declare `tailwindcss` directly, not just `@tailwindcss/cli`.** Tailwind 4 resolves `@import "tailwindcss"` from the CSS file's directory upward, needing a top-level `node_modules/tailwindcss`. In the monorepo shape (see [the repo layout](#43-repo-layout--the-selected-site-application)), bun's workspace hoisting does **not** give a _transitive_ dep (tailwindcss arrives via `@tailwindcss/cli`) a top-level symlink, so the import fails with `Can't resolve 'tailwindcss'` on a clean install. Listing `tailwindcss` as its own dependency (matching the CLI's major) restores the entry. A flat repo happens to hoist it top-level anyway, which is why this only bites after the monorepo migration.

[Back to contents](#contents)

### 4.7 Content model

- **Pages are Markdown** (`.md`) with YAML front matter (`title`, `description`, and page-specific keys), grouped into content folders.
- **Cascade data files** (`<folder>.11tydata.json` or `.js`) set shared front matter for a whole folder — typically `layout` and a section/tag — so individual pages stay prose-only.
- **Structured data lives in `_data/`** as typed `.ts` (or `.json5`) — the single source of truth for nav and ordering (see [the `src/` shape](#44-the-src-shape)).
- **Optional: build-time validation.** A site with structured JSON5 data may validate it with **Zod** at build time and abort on a bad record (the `5g-emerge` pattern) — promoted here as an _optional capability_, not a requirement.

[Back to contents](#contents)

### 4.8 SEO

- **`seo-meta.njk`** partial emits the canonical link, Open Graph, and Twitter-card tags from `site` data + page front matter, and is **included from `base.njk`** so every page carries it.
- **`noindex`** front matter (e.g. on `404.njk`) emits `<meta name="robots" content="noindex, nofollow">` and nothing else.
- **A public site ships `sitemap.xml` and `robots.txt`** (generated from a `.njk` template over the page collection; exclude any admin-only section). **A webmanifest + favicons** complete the head. (An internal/unlisted site may skip sitemap/robots — a judgment call, not a blocker.)

[Back to contents](#contents)

### 4.9 Dev-workflow delta

The selected site workspace owns the content-specific local scripts; these exact bare names are a package-local capability contract rather than root script exclusions. The root-owned public lifecycle aliases belong to `ki-repo-website`:

- **`ki:site:dev`** — `concurrently` runs Tailwind `--watch` through `ki:site:dev:css` and Eleventy `--serve --port 3000` through `ki:site:dev:serve`, named `css`,`11ty`.
- **`build`** — invokes `bun …/@11ty/eleventy/cmd.cjs --config=eleventy.config.ts`; the `eleventy.before` hook compiles Tailwind with `--minify`.
- **`clean`** — removes `dist/` and `.wrangler/` where present.

TypeScript checking runs inside the registered `ki-engineering` rubric; do not add parallel `types` or `verify` scripts. These exact local scripts execute within the selected site package and do not appear in root `script_exclusions`. Root `ki:site:build` and `ki:site:clean` delegate local lifecycle names, while root `ki:site:dev` delegates the package's same capability key; the public seam belongs to `ki-repo-website`.

[Back to contents](#contents)

### 4.10 The `dist/` contract

The build's output, and the **only** thing `ki-repo-website-cloudflare` needs:

- a tree of static files with **relative** internal links (the portable-`dist/` transform in [the configuration patterns](#45-eleventyconfigts-patterns)), so it serves from any root;
- `dist/assets/css/main.css` (Tailwind, minified in build mode), plus passthrough `assets/{js,images,fonts}/`;
- for a public site, `sitemap.xml` + `robots.txt`;
- `dist/` is **gitignored** and fully regenerated by the build — never hand-edited. When a source route is removed or renamed, run `ki:site:clean` immediately before the validation build and confirm its former output path is absent: Eleventy does not prune obsolete output itself.

`dist/` sits inside the selected site root (`<site-root>/dist/`; conventionally `apps/site/dist/`), per [the repo layout](#43-repo-layout--the-selected-site-application). A selected hosting adapter points at that exact output. **Building `dist/` is this skill; serving it belongs to the hosting adapter.**

[Back to contents](#contents)

## 5. Reference

The material below is for looking up: the `src/` tree and the options the Eleventy configuration returns. The rules in section 4 point here and carry the reasons.

### 5.1 The `src/` tree

The fixed shape [4.4](#44-the-src-shape) describes:

```text
src/
├── _data/                      # global data, available in every template
│   ├── site.ts                 # the SiteConfig (title, description, url, …) — typed, default-exported
│   └── *.ts | *.json5          # structure, nav, collections config — the single source of truth
├── _includes/
│   ├── layouts/
│   │   ├── base.njk            # the <html> shell: <head> meta, fonts, main.css, nav, footer, scripts
│   │   └── *.njk               # page/section layouts that extend or wrap base
│   └── partials/
│       ├── seo-meta.njk        # canonical + OG + Twitter tags, included from base
│       ├── nav.njk · footer.njk
│       └── *.njk               # reusable fragments
├── assets/
│   ├── css/                    # main.css + tokens.css + page partials (§4.6)
│   ├── js/                     # progressive-enhancement scripts, kept small
│   ├── images/ · fonts/        # passthrough-copied verbatim
└── <content>/                  # Markdown pages, grouped in folders, each with a *.11tydata.json cascade
```

[Back to contents](#contents)

### 5.2 The options `eleventy.config.ts` returns

The returned options [4.5](#45-eleventyconfigts-patterns) refers to:

```js
return { dir: { input: 'src', output: './dist', includes: '_includes', data: '_data' }, htmlTemplateEngine: 'njk', markdownTemplateEngine: 'njk', templateFormats: ['njk','md','html'] }
```

[Back to contents](#contents)
