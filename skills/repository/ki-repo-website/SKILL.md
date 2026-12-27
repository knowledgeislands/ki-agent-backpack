---
name: ki-repo-website
ki-document-type: skill@2026-11-17T00:55:00Z
ki-kind: governance
ki-applicability: detected
ki-guild: repository
ki-shared-modules: [site-selection]
ki-shared-dependencies: [ki-skills:rubric]
ki-depends-on: []
ki-owns:
  [
    eleventy.config.ts,
    eleventy.config.js,
    eleventy.config.mjs,
    eleventy.config.cjs,
    vite.config.ts,
    vite.config.js,
    vite.config.mjs,
    vite.config.mts
  ]
ki-contributes: ['.ki.toml', '.gitignore', package.json]
ki-requires: []
description: >
  Govern KI websites: the generator-neutral seam (site root, portable `dist/`, `ki:site:*` aliases) and its one
  implementation, an Eleventy 3 content site (Markdown or data, Nunjucks, Tailwind 4 tokens) for documentation,
  publication or marketing pages, or a React/Vite interactive app for a dashboard or SPA. Use to scaffold, audit or
  conform a site; choose hosting separately with `ki-repo-website-cloudflare`.
argument-hint: 'audit <repo> | conform <repo> | help | educate <repo> | refresh'
---

# Knowledge Islands website

Apply the Knowledge Islands website contract: a generator- and provider-neutral core and exactly one purpose-specific implementation. A website declares `[skills.ki-repo-website]`, selects its implementation there with `implementation = "content"` or `implementation = "interactive"`, and may independently select a hosting adapter such as [`ki-repo-website-cloudflare`](../ki-repo-website-cloudflare/SKILL.md).

The shared seam is a generated `dist/` beside the selected site root and three public aliases in the repository root `package.json`: `ki:site:build`, `ki:site:dev` and `ki:site:clean`. The site root is single-site `site-root` (default `apps/site`; `"."` keeps a flat repository) or a named registry of `primary-site` and `[skills.ki-repo-website.sites]`; the core alone owns that path. The implementation owns the local commands those aliases run. The hosting adapter owns how `dist/` is published.

Read [the website core standard](references/standard-website.md) for the core contract, [the Eleventy site standard](references/standard-eleventy-site.md) for the content implementation, [the interactive website standard](references/standard-app-site.md) for the interactive one, [the generated rubric](references/rubric.md) for the exact checks, and [the source list](references/sources.md) in REFRESH mode. `ki repo audit --skill ki-repo-website` runs one session over the core and both implementations; the items of the implementation a repository does not select report not applicable.

## Select by purpose

- Declare `implementation = "content"` when the primary artifact is a collection of pages generated from Markdown or structured data.
- Declare `implementation = "interactive"` when the primary artifact is one interactive browser application.
- Declare `stack = "static"` under `[skills.ki-repo-website]`, and no implementation, for a site of hand-written static files built by any script, with no Eleventy and no Tailwind.
- Do not select both. A hybrid architecture needs an explicit future standard rather than silently running two build systems.

```toml
[skills.ki-repo-website]
implementation = "content"
```

## The content implementation

The content implementation covers every core-selected site. A named multi-site repository may use only `implementation-sites = ["name"]` under `[skills.ki-repo-website]` to select a non-empty subset; each selected site is audited independently.

It is the shared way a static website here is built: **Eleventy 3, Nunjucks and Markdown; TypeScript run natively on Bun; Tailwind 4 config-less with design tokens**, compiling to a **portable `dist/`**. A new site is scaffolded to it; an existing one is audited and conformed against it. [`ki-repo`](../../keystone/ki-repo/SKILL.md) owns the declaration; detected Eleventy files are coverage evidence only, and hosted conform never infers or adds the opt-in. Most findings breach one of four invariants:

1. **Config-less Tailwind 4.** No `tailwind.config.*`; `main.css` is `@import "tailwindcss"` then `tokens.css`, whose semantic CSS vars reach utilities via `@theme inline`.
2. **The build emits a portable `dist/`.** An `addTransform` rewrites absolute internal URLs to relative ones, so `dist/` serves from any root. [`ki-repo-website-cloudflare`](../ki-repo-website-cloudflare/SKILL.md) consumes this.
3. **The TypeScript runner is declared, not proven.** Package scripts select Bun or modern Node for TypeScript; `tsx` is not used. `.ts` and `.json5` data extensions are registered in the config. `tsc` only type-checks (engineering's layer); execution needs explicit runtime evidence.
4. **Tailwind compiles inside the Eleventy lifecycle.** An `eleventy.before` hook runs the Tailwind CLI in build mode; dev runs a parallel `--watch` and an `addWatchTarget` on the compiled CSS.

The selected site must be an application workspace under the core-selected `site-root` (conventionally `apps/site`, with its own `dist/`; a companion deployable such as a bot or ingress Worker is an addition beside it, out of scope here). Its local `build` and `clean` scripts and the `ki:site:dev`, `ki:site:dev:css` and `ki:site:dev:serve` family belong to this implementation and need no root `script_exclusions`; the repository root exposes only the public `ki:site:*` seam. The layout and the `dist/` contract are in the standard ([4.3](references/standard-eleventy-site.md#43-repo-layout--the-selected-site-application), [4.10](references/standard-eleventy-site.md#410-the-dist-contract)). [The exemplars](references/exemplars.md) carry complete reusable `eleventy.config.ts`, Tailwind token, package-script and layout shapes; they illustrate the contract but do not define it.

## The interactive implementation

The interactive implementation is one interactive browser application: React with Vite, producing static `dist/` output through the core's lifecycle seam. Resolve the app, `package.json`, Vite configuration, source entry, `build`, package-local `ki:site:dev` and output from the core-selected `site-root`; the interactive selection names no site subset.

Do not add Eleventy around a React SPA merely to satisfy the website standard: Eleventy does not bundle application JavaScript, so the pairing makes two build systems without a content-collection need. Select the content implementation instead only when Markdown/data page generation is the primary architecture.

## Layering

A site repo is audited in layers, each owning its concern, and is clean only when every applicable layer passes; the unscoped audit runs every declared layer. The `.ki.toml` tables select the layers: `[skills.ki-repo-website]` the common seam and its implementation, `[skills.ki-repo-website-cloudflare]` optional Cloudflare hosting.

```text
ki repo audit --repo <repo> --skill ki-engineering                  → common toolchain
ki repo audit --repo <repo> --skill ki-repo-website                 → seam and site-build delta (THIS skill)
ki repo audit --repo <repo> --skill ki-repo-website-cloudflare      → serving dist/ (if on Cloudflare)
```

## Operating modes

The four modes are **AUDIT · CONFORM · EDUCATE · REFRESH**; EDUCATE scaffolds a new site. Each mode file is loaded only when that mode runs.

### Mode AUDIT

Read [references/mode-audit.md](references/mode-audit.md).

### Mode CONFORM

Read [references/mode-conform.md](references/mode-conform.md).

### Mode EDUCATE

Read [references/mode-educate.md](references/mode-educate.md).

### Mode REFRESH

Read [references/mode-refresh.md](references/mode-refresh.md).

REFRESH writes only in `ki-agent-backpack`; invoked from an installed copy, stop and redirect the work to the backpack.

### Mode HELP

Invoked as `help`, `-h` or `?`, explain the purpose, the implementation choice, the modes and the off-ramps, then stop without inspecting or changing the repository. With no mode, do the same, then, in an interactive session only, offer the mode choice through the host's question tool, prompting for any `argument-hint` target the chosen mode shows.

## Boundaries

Configuration writers leave `site-root` out of `[skills.ki-repo-website]` for the implicit `apps/site` default and add it only as an explicit override. Audit diagnoses `site-root = "apps/site"` as redundant configuration whose removal preserves the selected root. Hosted conform is narrow: only the contained, physical `.ki.toml` contribution is eligible for proposals. `ki-repo` composes the root `.gitignore`; application scaffolding, builds, deployment and external commands stay explicit.

- **Serving the built `dist/`** (`wrangler.jsonc`, Workers Static Assets, custom domains, deploy scripts) → `ki-repo-website-cloudflare`, or another hosting adapter; static-assets hosting and the SPA fallback belong to the selected adapter.
- **Any Worker that is not the static site** (bots, ingress receivers, APIs, Durable Objects), and general Cloudflare/Workers usage → the generic `cloudflare` / `wrangler` skills.
- **Server APIs or full-stack runtime code** → a separate future app/runtime capability, not the client-only interactive standard.
- **The Bun mandate, aggregate/scoped audit wiring, direct code-tool execution, `tsconfig`/`biome`, and type-check** → [`ki-engineering`](../ki-engineering/SKILL.md); this skill references it, never restates it.
- **Markdown / TOML formatting style**, including content prose → [`ki-authoring`](../../keystone/ki-authoring/SKILL.md).
- **A repo's GitHub settings, security, and universal local files** → `ki-repo`.
- **Design knowledge beyond `tokens.css`** (the design guide, design Decision Records and Specifications, design checks, the design work brief rule) → [`ki-design-system`](../../design/ki-design-system/SKILL.md); the content site's `tokens.css` is that skill's token source.
