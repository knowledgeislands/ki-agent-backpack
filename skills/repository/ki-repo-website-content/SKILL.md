---
name: ki-repo-website-content
ki-document-type: skill@2026-11-17T00:55:00Z
ki-kind: governance
ki-applicability: detected
ki-guild: repository
ki-shared-dependencies: [ki-repo-website:site-selection, ki-skills:rubric]
ki-depends-on: [ki-repo-website]
ki-owns: [eleventy.config.ts, eleventy.config.js, eleventy.config.mjs, eleventy.config.cjs]
ki-contributes: ['.ki.toml', package.json]
description: >
  Govern KI content sites built with Eleventy 3, Markdown or data, Nunjucks, Tailwind 4 tokens, and portable
  `dist/`. Use for documentation, publication, or marketing pages; use `ki-repo-website-interactive` for a React/Vite
  SPA and choose hosting separately.
argument-hint: 'audit <repo> | conform <repo> | help | educate <repo> | refresh'
---

# Knowledge Islands content website standard

The keyless content table covers every core-selected site. A named multi-site repository may use only `sites = ["name"]` to select a non-empty subset; each selected site is audited independently.

Apply the **Knowledge Islands content website standard**, the shared way every static website here is built: **Eleventy 3, Nunjucks and Markdown; TypeScript run natively on Bun; Tailwind 4 config-less with design tokens**, compiling to a **portable `dist/`**. A new site is scaffolded to it; an existing one is audited and conformed against it. This is a base-agnostic governance skill: it applies to any repo carrying a `[skills.ki-repo-website-content]` table in its `.ki.toml`. [`ki-repo`](../../keystone/ki-repo/SKILL.md) owns that declaration; detected Eleventy files are coverage evidence only, and hosted conform never infers or adds the opt-in.

This skill owns the **content implementation delta**. The neutral lifecycle and `dist/` seam belong to [`ki-repo-website`](../ki-repo-website/SKILL.md); the generic toolchain to [`ki-engineering`](../ki-engineering/SKILL.md); Markdown/TOML style to [`ki-authoring`](../../keystone/ki-authoring/SKILL.md); serving `dist/` to the independently selected hosting adapter.

Read [the Eleventy site standard](references/standard-eleventy-site.md) for the rules and layout, [the audit rubric](references/rubric.md) for the pass/fail items, and [the source list](references/sources.md) for provenance. `ki repo audit --skill ki-repo-website-content` runs the mechanical checks. This file is the operating procedure.

## Four invariants

Most findings breach one of these:

1. **Config-less Tailwind 4.** No `tailwind.config.*`; `main.css` is `@import "tailwindcss"` then `tokens.css`, whose semantic CSS vars reach utilities via `@theme inline`.
2. **The build emits a portable `dist/`.** An `addTransform` rewrites absolute internal URLs to relative ones, so `dist/` serves from any root. [`ki-repo-website-cloudflare`](../ki-repo-website-cloudflare/SKILL.md) consumes this.
3. **The TypeScript runner is declared, not proven.** Package scripts select Bun or modern Node for TypeScript; `tsx` is not used. `.ts` and `.json5` data extensions are registered in the config. `tsc` only type-checks (engineering's layer); execution needs explicit runtime evidence.
4. **Tailwind compiles inside the Eleventy lifecycle.** An `eleventy.before` hook runs the Tailwind CLI in build mode; dev runs a parallel `--watch` and an `addWatchTarget` on the compiled CSS.

The selected site must be an application workspace under the core-selected `site-root` (conventionally `apps/site`, with its own `dist/`; a companion deployable such as a bot or ingress Worker is an addition beside it, out of scope here). Its local `build` and `clean` scripts and the `ki:site:dev`, `ki:site:dev:css` and `ki:site:dev:serve` family belong to this implementation and need no root `script_exclusions`; the repository root exposes only the public `ki:site:*` seam. The layout and the `dist/` contract are in the standard ([4.3](references/standard-eleventy-site.md#43-repo-layout--the-selected-site-application), [4.10](references/standard-eleventy-site.md#410-the-dist-contract)).

## Layering

A site repo is audited in layers, each owning its concern, and is clean only when every applicable layer passes; the unscoped audit runs every declared layer. The `.ki.toml` tables select the layers: `[skills.ki-repo-website]` the common seam, `[skills.ki-repo-website-content]` this implementation, `[skills.ki-repo-website-cloudflare]` optional Cloudflare hosting.

```text
ki repo audit --repo <repo> --skill ki-engineering                  → common toolchain
ki repo audit --repo <repo> --skill ki-repo-website-content         → site-build delta (THIS skill)
ki repo audit --repo <repo> --skill ki-repo-website-cloudflare      → serving dist/ (if on Cloudflare)
```

## Operating modes

The four modes are **AUDIT · CONFORM · EDUCATE · REFRESH**; EDUCATE scaffolds a new site. Invoked as `help` / `-h` / `?`, the skill explains itself (name, purpose, invocation, modes, off-ramps) and stops. With no mode it does the same, then, in an interactive session only, offers the mode choice via `AskUserQuestion`, prompting for any `argument-hint` target the chosen mode shows. The mode shape is defined in [`ki-skills`](../../keystone/ki-skills/SKILL.md). Each mode file is loaded only when that mode runs.

### Mode AUDIT

→ Read [references/mode-audit.md](references/mode-audit.md)

### Mode CONFORM

→ Read [references/mode-conform.md](references/mode-conform.md)

### Mode EDUCATE

→ Read [references/mode-educate.md](references/mode-educate.md)

### Mode REFRESH

→ Read [references/mode-refresh.md](references/mode-refresh.md)

REFRESH writes only in `ki-agent-backpack`; when invoked from an installed copy, stop and redirect the work to the backpack.

## Boundaries

Each off-ramp names this skill back for the site-build layer:

- **The Bun mandate, aggregate/scoped audit wiring, direct code-tool execution, `tsconfig`/`biome`, and type-check** → `ki-engineering`; this skill references it, never restates it.
- **Markdown / TOML formatting style**, including content prose → `ki-authoring`.
- **A single interactive React/Vite application** → [`ki-repo-website-interactive`](../ki-repo-website-interactive/SKILL.md); do not select both implementation skills.
- **Serving the built `dist/`** (`wrangler.jsonc`, Workers Static Assets, custom domains, deploy scripts) → `ki-repo-website-cloudflare`.
- **Any Worker that is not a static site** (bots, ingress receivers, APIs, Durable Objects), and general Cloudflare/Workers usage → the generic `cloudflare` / `wrangler` skills.
- **A repo's GitHub settings, security, and the universal local files** → `ki-repo`.
- **Design knowledge beyond `tokens.css`** (the design guide, design Decision Records and Specifications, the design checks, design work from brief to rule) → [`ki-design-system`](../../design/ki-design-system/SKILL.md); this skill's `tokens.css` is that skill's token source.

## Notes

- Hosted conform is narrow: only the contained, physical `.ki.toml` contribution is eligible for proposals. `ki-repo` composes the root `.gitignore`; application scaffolding, builds, deployment and external commands stay explicit.
- [The exemplars](references/exemplars.md) carry complete reusable `eleventy.config.ts`, Tailwind token, package-script and layout shapes. They illustrate the contract but do not define it.
