---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-27T09:50:00Z
ki-status: in force
---

# Knowledge Islands website core standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Selection](#41-selection)
  - [4.2 Site selection](#42-site-selection)
  - [4.3 Build seam](#43-build-seam)
  - [4.4 Ownership](#44-ownership)
  - [4.5 Static stack](#45-static-stack)
- [5. Reference](#5-reference)
  - [5.1 A multi-site registry](#51-a-multi-site-registry)
  - [5.2 The public aliases](#52-the-public-aliases)

## 1. Introduction

The generator- and provider-neutral contract every Knowledge Islands website shares: which purpose-specific implementation it selects, which site root it builds, and the `dist/` and `ki:site:*` seam between the implementation and any hosting adapter. The sources behind it are in [the sources file](sources.md).

A website picks exactly one purpose-specific implementation, a page collection or one interactive application ([4.1](#41-selection)), and says which directory is its site root ([4.2](#42-site-selection)). The implementation builds into `dist/` at that root, and three public aliases at the repository root build, develop and clean it ([4.3](#43-build-seam)); a hosting adapter consumes `dist/` and must not infer which generator made it. The core requires exactly one implementation and no particular adapter. [4.4](#44-ownership) says what the core owns and how a website takes its commit hooks; a multi-site registry is in [5.1](#51-a-multi-site-registry) and the aliases in [5.2](#52-the-public-aliases).

[Back to contents](#contents)

## 2. Scope

The website core: implementation selection, site selection and the build seam.

### 2.1 In scope

- Selecting exactly one purpose-specific implementation.
- Single-site `site-root` and the named multi-site registry.
- The generated `dist/` and the root `ki:site:build`, `ki:site:dev` and `ki:site:clean` aliases.
- What the core owns, and the hooks a website copies.

[Back to contents](#contents)

### 2.2 Out of scope

- What the selected package's commands run: [the Eleventy site standard](standard-eleventy-site.md) for the content implementation or [the interactive website standard](standard-app-site.md) for the interactive one.
- How `dist/` is published: a hosting adapter such as [`ki-repo-website-cloudflare`](../../ki-repo-website-cloudflare/SKILL.md).
- Turborepo adoption and the toolchain: [`ki-engineering`](../../ki-engineering/SKILL.md).

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Purpose-specific implementation** | `content` for a page collection or `interactive` for one interactive browser application, exactly one of which a website declares with its `implementation` key. **Standard:** this one, [4.1](#41-selection) |
| **Static stack** | A plain static site, declared by `stack = "static"`, that selects no purpose-specific implementation and uses neither Eleventy nor Tailwind. **Standard:** this one, [4.5](#45-static-stack) |
| **Site root** | The selected site's directory, `apps/site` by default, set by `site-root` or a named registry. **Standard:** this one, [4.2](#42-site-selection) |
| **Primary site** | The named site, in multi-site mode, that the unqualified `ki:site:*` aliases serve. **Standard:** this one, [4.2](#42-site-selection) |
| **Build seam** | The generated `dist/` at the site root and the three public root aliases that build, develop and clean it. **Standard:** this one, [4.3](#43-build-seam) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part: selection, site selection, the build seam, ownership and the static stack.

### 4.1 Selection

Every governed website declares `[skills.ki-repo-website]` and exactly one purpose-specific implementation, with its `implementation` key:

- `implementation = "content"` for a page collection generated from Markdown and data, under [the Eleventy site standard](standard-eleventy-site.md).
- `implementation = "interactive"` for one interactive browser application, under [the interactive website standard](standard-app-site.md).

```toml
[skills.ki-repo-website]
implementation = "content"
```

The two implementations are mutually exclusive. The items of the implementation a website does not select report not applicable. Hosting is independent and composes with either: a hosting adapter is its own skill, such as [`ki-repo-website-cloudflare`](../../ki-repo-website-cloudflare/SKILL.md), chosen apart from the site generator. A plain static site declares neither: see [4.5](#45-static-stack).

[Back to contents](#contents)

### 4.2 Site selection

A website builds one site by default, in single-site mode, whose root is set by `site-root`. A repository that builds several sites instead declares a named registry; the two modes are explicit and mutually exclusive.

**Single-site mode.** `[skills.ki-repo-website]` is the single owner of `site-root`, so the implementation selection and the hosting tables consume this selection rather than restating it.

- Omission selects `apps/site`, the canonical application workspace.
- An explicit `site-root = "."` selects the repository root.
- Any other override is a canonical safe relative path without empty, current-directory, parent-directory, backslash, drive, or absolute components.
- Configuration-producing modes MUST keep the `apps/site` default implicit: leave `site-root` out of `[skills.ki-repo-website]` and write it only for an override. Audit diagnoses an explicit `site-root = "apps/site"` as a redundant default and asks the owner to remove the key; omission preserves the same selected root.

**Multi-site mode.** Multi-site mode is explicit and mutually exclusive with `site-root`; it declares a `primary-site` and a `[skills.ki-repo-website.sites]` registry mapping each site name to its root, as in the example in [5.1](#51-a-multi-site-registry). The unqualified `ki:site:*` aliases serve the primary site ([4.3](#43-build-seam)).

- Site names use lower-kebab-case.
- Every root is unique, safe, repository-relative, and a physical directory; `primary-site` names exactly one declared site.
- The implementation and hosting overlays apply to every named site by default. The content implementation may select a non-empty, duplicate-free subset of known names with `implementation-sites = ["apex"]` under `[skills.ki-repo-website]`, and a hosting overlay with `sites = ["apex"]` in its own table; neither declares paths. The interactive implementation builds the one core-selected site and selects no subset.
- Every selected site receives its own attributed evidence.
- Conform never infers or creates a named registry.

**What the selected site root owns.** The selected site root owns the implementation package manifest, implementation configuration, source entry, ordinary lifecycle scripts, generated output, and hosting configuration. The repository root package manifest owns the public `ki:site:*` aliases. The selection never permits filesystem reads outside the repository.

[Back to contents](#contents)

### 4.3 Build seam

The public `ki:site:*` alias has three auditable terminal forms:

- the exact selected-package command;
- one exact `self:site:<primary>:<verb>` hop to that command; or
- exact `turbo run <task>` delegation when root `turbo.json` declares the matching task (`build`, `ki:site:dev`, or `clean`).

Turborepo adoption and task-graph quality remain owned by `ki-engineering`; this seam checks only that the named task exists and matches the public verb. Direct `--cwd` command chains, undeclared or mismatched tasks, additional shell commands, missing aliases, and cyclic forwarding remain invalid.

The selected implementation generates `dist/` at its site root: `apps/site/dist/` by default and `dist/` for an explicit flat repository. Generated output is ignored by Git and recreated by the build.

The repository root `package.json` exposes public aliases that delegate to the selected site package ([5.2](#52-the-public-aliases)):

- `ki:site:build` — delegate to the selected package's `build` script and generate production `dist/`.
- `ki:site:dev` — delegate to the selected package's same `ki:site:dev` key; a flat site root implements development directly, as root and package share one manifest.
- `ki:site:clean` — delegate to the selected package's `clean` script and remove generated output.

A root alias may begin with one or more `bun run self:<package>:verify &&` guards, each naming a vendored package that has a root `<package>-lock.json` and a root `self:<package>:verify` script, and which fail the run on a local edit to a vendored package ([`ki-repo-packages`](../../ki-repo-packages/SKILL.md)); the remainder must still be one of the accepted forms above.

Those three aliases are the complete root capability-owned lifecycle seam. The selected implementation's standard validates package-local `ki:site:dev`; content-specific `ki:site:dev:css` and `ki:site:dev:serve` remain inside that package and are not additional root claims.

The selected implementation's standard verifies the selected package's command semantics.

**In multi-site mode,** the unqualified root `ki:site:*` aliases remain the public seam for the primary site. A public alias may contain its exact terminal command or exactly `bun run self:site:<primary>:<verb>` when that repository-owned script contains the exact terminal command. Missing, mismatched, chained, or cyclic forwarding fails. Named `self:site:<site>:<verb>` scripts for secondary sites remain optional repository-owned operations and do not expand the public seam.

[Back to contents](#contents)

### 4.4 Ownership

This core owns implementation selection, `site-root`, and the build-output/lifecycle seam only. It adds no hook content, and it does not choose Eleventy, React, a CSS stack, a host, DNS provider, or server-side code.

A website's canonical hooks are the [`ki-repo`](../../../keystone/ki-repo/SKILL.md) frame with the `ki-engineering` package lines or the [`ki-authoring`](../../../keystone/ki-authoring/SKILL.md) staged-Markdown line, published as worked examples under [`assets/githooks/`](../assets/githooks/). Copy them exactly, since `ki-repo` HOOK-4 compares each hook byte for byte ([ADR-KI-HARNESS-SKILLS-016](../../../../docs/decisions/ADR-KI-HARNESS-SKILLS-016-commit-gate-existence-and-content-are-owned-separately.md)). The build stays out of the hook.

[Back to contents](#contents)

### 4.5 Static stack

A site of hand-written static files, built by any script and using neither Eleventy nor Tailwind, declares `stack = "static"` in `[skills.ki-repo-website]` and declares no purpose-specific implementation.

```toml
[skills.ki-repo-website]
stack = "static"
```

- `static` is the only value; the Eleventy and Tailwind stack is the default, so leave the key out for it.
- The declaration stands in for the implementation, so `ki-repo` STRUCT-4 accepts the core without one. Declaring an `implementation` as well contradicts it, and STRUCT-4 and SITE-2 warn.
- The content implementation's items report those that belong to the Eleventy and Tailwind stack not applicable, and still runs the shared output items (generated-output ignore and tracking, the package manifest, the clean script and the shared judgment items). It also reads the site's own HTML for titles and descriptions, document language and viewport, robots directives, image alternative text and insecure or unsafe references; with no HTML to read those items report information marked "Review required", never a pass. The core's `ki:site:*` seam, the Git-ignored `dist/` and the hosting adapter's checks apply as they do to any site, as do the shared rules for headers and security.
- A static declaration on a site that holds an Eleventy or Tailwind configuration file or dependency is wrong, and SITE-8 warns; remove the declaration or the use.

An Eleventy site that styles itself with plain CSS on vendored tokens stays on the default stack: its content items stand down when it has no Tailwind import ([the Eleventy site standard](standard-eleventy-site.md)).

[Back to contents](#contents)

## 5. Reference

Precise detail that the rules in section 4 point to. It adds no rule; each part is read with the rule that cites it.

### 5.1 A multi-site registry

A named registry of two sites, as [4.2](#42-site-selection) sets it.

```toml
[skills.ki-repo-website]
primary-site = "apex"

[skills.ki-repo-website.sites]
apex = "apps/site-apex"
tower = "apps/site-tower"
```

[Back to contents](#contents)

### 5.2 The public aliases

The three root aliases of [4.3](#43-build-seam), the script each delegates to in the selected package, and the root `turbo.json` task that matches each.

| Alias | Selected package script | Turborepo task |
| --- | --- | --- |
| `ki:site:build` | `build` | `build` |
| `ki:site:dev` | `ki:site:dev` | `ki:site:dev` |
| `ki:site:clean` | `clean` | `clean` |

[Back to contents](#contents)
