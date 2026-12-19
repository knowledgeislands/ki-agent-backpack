---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-19T08:42:00Z
ki-status: in force
---

# Package repository standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 How it differs from a tool repository](#41-how-it-differs-from-a-tool-repository)
  - [4.2 Layout](#42-layout)
  - [4.3 Several packages](#43-several-packages)
  - [4.4 The optional Storybook](#44-the-optional-storybook)
  - [4.5 The custom elements manifest](#45-the-custom-elements-manifest)
  - [4.6 The vendoring contract](#46-the-vendoring-contract)
  - [4.7 The sync paragraph](#47-the-sync-paragraph)
  - [4.8 Consumers](#48-consumers)
  - [4.9 Versions and releases](#49-versions-and-releases)
  - [4.10 Changing the package](#410-changing-the-package)
  - [4.11 Generic units](#411-generic-units)
  - [4.12 Code form and the engineering standard](#412-code-form-and-the-engineering-standard)
  - [4.13 Declaration](#413-declaration)
  - [4.14 The consumer standard](#414-the-consumer-standard)
  - [4.15 The release window and deferrals](#415-the-release-window-and-deferrals)
  - [4.16 Folding back](#416-folding-back)
  - [4.17 Parity](#417-parity)
  - [4.18 The toolkit catalogue](#418-the-toolkit-catalogue)
- [5. Reference](#5-reference)
  - [5.1 Repository layout](#51-repository-layout)
  - [5.2 Lock file forms](#52-lock-file-forms)

## 1. Introduction

A **package repository** is the canonical source of one or more source trees that other repositories copy whole into themselves and build from: they **vendor** them. It ships no binary, installer, formula or registry package, and no consumer's build ever fetches it. [`packages-stoa`](https://github.com/knowledgeislands/packages-stoa), the source of the Stoa units the Knowledge Islands sites share, is the reference repository. A package of custom elements that any page uses by its tag, as Stoa's `<stoa-header>` and `<stoa-command-bar>` are, is a **web component library**: [`ki-design-system`](../../../design/ki-design-system/SKILL.md) owns how a component library is designed, and this standard how it is packaged and shared. The [generated rubric](rubric.md) holds the checkable criteria and [the sources](sources.md) the evidence. While [the migration overlay](migration-package-repositories.md) exists, it lists the temporary adjustments to this final-state standard.

The model is a two-way contract. The package repository owns the code and publishes releases; each consumer owns a whole copy of each package it selects at a release, pinned by a lock file, so that no consumer's build fetches it. A change is made upstream first and comes back to a consumer only by re-vendoring, so a vendored copy is never edited in place. The rules follow that shape. [4.1](#41-how-it-differs-from-a-tool-repository) sets a package repository beside a tool repository. [4.2](#42-layout) to [4.5](#45-the-custom-elements-manifest) say how the repository is laid out and what it publishes: its packages, any Storybook and its manifest. [4.6](#46-the-vendoring-contract) to [4.8](#48-consumers) say how a consumer copies, locks and renders from a package. [4.9](#49-versions-and-releases) to [4.11](#411-generic-units) cover releases, changes and keeping units generic, and [4.12](#412-code-form-and-the-engineering-standard) and [4.13](#413-declaration) the code form and the declaration. [4.14](#414-the-consumer-standard) to [4.17](#417-parity) are the consumer standard, what every consumer must keep, and [4.18](#418-the-toolkit-catalogue) covers the toolkit catalogue. The directory layout and the lock file forms are in [5.1](#51-repository-layout) and [5.2](#52-lock-file-forms).

[Back to contents](#contents)

## 2. Scope

`packages-*` repositories, the canonical source of source trees that other repositories vendor, and the repositories that consume them.

### 2.1 In scope

- How a package repository differs from a tool repository, its layout, and several packages in one repository.
- The optional Storybook, the custom elements manifest, the vendoring contract and the sync paragraph.
- Consumers, versions and releases, changing the package, generic units and code form.
- The `[skills.ki-repo-packages]` declaration.
- The consumer standard: how a repository takes a vendored package, keeps within its releases and folds back what consumers share.

[Back to contents](#contents)

### 2.2 Out of scope

- How a component library is designed: `ki-design-system`.
- When to release: the release-on-demand policy [`ki-repo-tools`](../../ki-repo-tools/SKILL.md) owns.
- The toolchain, scripts and tests: [`ki-engineering`](../../ki-engineering/SKILL.md).
- The general Project baseline and commit gate: [`ki-repo`](../../../keystone/ki-repo/SKILL.md)'s general Project shape and `HOOK-6`; the universal files: `ki-repo`.
- Temporary adjustments while repositories migrate: [the migration overlay](migration-package-repositories.md).

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Package repository** | The canonical source of one or more source trees that other repositories copy whole into themselves and build from. **Standard:** this one, [1](#1-introduction) |
| **Vendor** | To copy a package whole into a consumer and pin it with a lock file, so that no consumer's build fetches it. **Standard:** this one, [4.6](#46-the-vendoring-contract) |
| **Web component library** | A package of custom elements that any page uses by its tag, named `<name>-elements`. **Standard:** this one, [1](#1-introduction), [4.5](#45-the-custom-elements-manifest) |
| **Consumer** | Any repository on a Rig host's local estate that holds the package's lock file. **Standard:** this one, [4.8](#48-consumers) |
| **Extension point** | A way a package says a consumer may shape it, such as its namespaced custom properties, slots, render configuration or the consumer's own bridge layer, listed in the package's README. **Standard:** this one, [4.14](#414-the-consumer-standard) |
| **Tweak** | Anything a consumer does around a package instead of through it: a rule on the package's own classes, a re-implementation of a unit the package provides, a copy of its files outside the vendored folder, or a deferral kept open. **Standard:** this one, [4.14](#414-the-consumer-standard) |
| **Fold-back** | Moving local work that consumers share into the package that should own it: a record on the package's roadmap, a release, then each consumer re-vendoring and deleting its copy. **Standard:** this one, [4.16](#416-folding-back) |
| **Sync paragraph** | The paragraph for each vendored package that every consumer carries word for word in its `AGENTS.md`. **Standard:** this one, [4.7](#47-the-sync-paragraph) |

[Back to contents](#contents)

## 4. Rules

How the shape differs from a tool repository, its layout and parts, the vendoring contract, releases and changes, and the declaration.

### 4.1 How it differs from a tool repository

A `tools-*` repository under `ki-repo-tools` ships one command that users install. A package repository ships a tree that other repositories own a copy of, so its contract runs both ways: what the package must offer its consumers, and what each consumer must keep. The table sets the two side by side.

| Aspect | Tool repository | Package repository |
| --- | --- | --- |
| What ships | One command under `bin/`, an installer, a Homebrew formula | One or more source trees, `packages/<package>/`, each copied whole into the consumers that take it and pinned by a lock file |
| Layout | One tool at the root | Workspaces: the vendored packages, any repository-only checks, and optionally a Storybook app |
| Version | The tool's own version | The vendored packages' version locations, one version for all; the root is never released |
| Release | Tag, build artefacts, update the formula | Bump the version locations, add a changelog section, tag; no notice is sent, and each consumer finds the release with its own `drift` |
| Consumers | Installed by users | Repositories that keep a locked copy, found by scanning the local estate |

[Back to contents](#contents)

### 4.2 Layout

A package repository holds its vendored packages under `packages/`, and a private workspace root, with a Storybook under `apps/storybook/` if it keeps one; the tree is in [5.1](#51-repository-layout). Besides the vendored packages, a repository may hold repository-only workspaces, such as a boundary proof, which are never vendored. Its `CHANGELOG.md` has one section per release, with breaking changes marked, and its `AGENTS.md` holds the change and release rules and each package's sync paragraph.

The root `package.json` sets `"private": true` even when the repository is public, because the root is never released, and `ki-repo`'s PKG-1 exempts it.

Each vendored folder holds exactly what a consumer copies: nothing outside it reaches a consumer, and nothing inside it may depend on a path outside it. Its own `package.json` carries the release version. A unit manifest beside it, such as Stoa's `units.json5`, lists the units and carries the same version where the package keeps one.

[Back to contents](#contents)

### 4.3 Several packages

A package repository may hold several vendored packages, one per layer, where consumers need different layers: a public site may take only the tokens, the glyph sprite and the symbols, while an application takes the components too. Each is copied and locked on its own, with its own `<package>-lock.json` and the same `verify`, `drift`, `sync` and `defer`, so a consumer takes only the layers it uses. A package may rely on another layer only where its consumers also vendor that layer, never by a path outside its own folder.

The packages release together, at one version, from one changelog and one tag, so a consumer that takes several layers can always lock them at the same release.

[Back to contents](#contents)

### 4.4 The optional Storybook

A Storybook is not part of the contract: a package repository may carry none, and one without is audited as conforming. A repository that does keep one places it at `apps/storybook/`. It shows each unit alone with inputs anyone can edit, and logs its events and state; every unit has one story there. [Storybook](https://storybook.js.org/) renders web components directly. Its `build` script writes the static site, so that it can be published or opened without a server, and the repository's `self:storybook` may run it while a unit is being changed. A catalogue of the units, if wanted, may be published elsewhere and is outside this standard.

A repository that still has the earlier `apps/workbench/`, a hand-made page with no build, retires it.

[Back to contents](#contents)

### 4.5 The custom elements manifest

A repository's whole set of custom elements is one package named `<name>-elements`, where `<name>` is the thing's own name, as in `stoa-elements` or `tower-elements`, so the name says that it covers every element. A package that holds only a subset of the atomic design levels is named `<name>-<subset>-elements`. The prefix is always there: a package is never named plain `elements`.

Each package of web components publishes its manifest: `custom-elements.json` inside the vendored folder, generated from the source by the [Custom Elements Manifest analyser](https://custom-elements-manifest.open-wc.org/analyzer/getting-started/) and named by `customElements` in the package's `package.json`, as Spectrum Web Components and Shoelace do. The manifest lists each element's tag, attributes, properties, events, slots and custom properties. A Storybook, where the repository keeps one, builds its controls and documentation from it, and any site or catalogue may read it, as Shoelace's and Red Hat's Eleventy sites do, so no element is described twice by hand. The manifest is regenerated whenever an element's interface changes, and a check fails when the committed manifest differs from a fresh one.

[Back to contents](#contents)

### 4.6 The vendoring contract

A consumer copies each package it takes, `packages/<package>/`, whole and records the release in a lock file at its root, `<package>-lock.json`, with a SHA-256 hash of the copied tree. The lock lets the consumer verify the copied tree against the recorded release manifest. The lock has two forms, set out in [5.2](#52-lock-file-forms): version 1 for one vendored folder, and version 2 for a package family vendored as several folders at one release. Under a version 2 lock, a folder under `packages/` named for the lock or `<lock>-*` that the lock does not list is an error.

The vendoring tools ship inside the vendored tree, so every consumer runs the same version of them, and each consumer exposes them as package scripts named `self:<package>:<verb>`:

- `verify` fails the consumer's build on any local edit to the vendored copy.
- `drift` shows what upstream has changed since the locked release.
- `sync` re-vendors a release and rewrites the lock.
- `defer` declines a release, recording the release, a reason and, where the consumer's main line is the subject, its commit, in the lock.

A change the consumer needs is made upstream first and then re-vendored; the vendored copy is never edited in place.

[Back to contents](#contents)

### 4.7 The sync paragraph

The sync paragraph is how every consumer of a package learns, in the place an agent reads first, that the copy is vendored and how to treat it. The package repository's `AGENTS.md` publishes one paragraph for each vendored package, as a block quotation under its own heading, that every consumer of that package carries word for word in its `AGENTS.md`. The paragraph names the vendored path and the lock, forbids local edits, routes changes upstream, and names `verify`, `drift`, `sync` and `defer`. Changing it is a release: consumers take the new wording when they next re-vendor.

Which paragraph belongs to which package, and which a consumer carries:

- Packages that share a paragraph may publish one, whose path glob, such as `packages/tessera*/`, covers every package it serves.
- A paragraph belongs to the package whose `packages/<name>/` path, or glob, it names first; a later path, such as a package it needs beside it, does not make it that package's.
- A consumer matches each root `<package>-lock.json` to that package's paragraph. One that vendors several packages, each under its own lock, carries one paragraph for each.
- One lock listing several package folders needs only the one paragraph, since the lock is the unit, and the audit and conform read and place each by its own package.

[Back to contents](#contents)

### 4.8 Consumers

The package repository keeps no list of its consumers and makes no reference out of Knowledge Islands to other territories. Where the package needs to know its consumers, it looks for patterns it knows that identify its use, never a finite list. A consumer is any repository on a Rig host's local estate that holds the package's lock file; the lock gives its release and any deferral. What a consumer must keep is the consumer standard, [4.14](#414-the-consumer-standard) to [4.17](#417-parity).

A consumer that renders from a layered design package is held to the same contract as one that builds from it. A consuming site vendors each layer of a layered design package that it uses whole, under a lock, and renders from that copy; it never renders from a sibling checkout or a fetch, so its offline build stays. The copy stays whole so its hash stays honest, and a symbol that is proposed rather than agreed is withheld by filtering it at render time, never by leaving it out of the copy. A site that renders from a sibling checkout, or trims the copy to hide proposed symbols, has no lock for the scan to find and falls outside the contract until it vendors the layers (`PKG-J6`).

Four points settle the detail of that contract: where assets come from, how tooling treats the copy, when rendering happens and where filtering happens.

- **Assets no layer carries.** Brand art and other assets of the brand the package itself exists to express, such as its own painting or hero image, or the mark, logo or favicon of the organisation whose design language it is, reach a site only through a layer under a lock. No consumer organisation's name or brand enters a layer, under 4.11: a site's own mark is the site's. A package without an art or assets layer grows one, locked and carrying the vendoring tools like any other layer under 4.3; a copy pinned separately outside a layer is not allowed. Material a site draws from its own data, such as a chart of its own figures, is the site's own and sits outside this section.
- **Tooling.** A vendored layer copy is checked in the package repository, under 4.10 and 4.12, and in the consumer only verified against its lock, under 4.6. The consumer excludes it from its own lint, format, typecheck, unused-code and dependency checks, beyond what its own imports pull in, and from its workspace globs where they would pick it up.
- **When rendering happens.** Rendering from the copy may happen at sync time or at build time. At sync time, the site's own render step runs after `sync`, never inside the vendored tools, reads only the locked copy, never a sibling checkout, and commits its output with its provenance, the release and lock hash it rendered from. Either way the build needs no network and no checkout outside the repository.
- **Filtering.** The copy, and any snapshot taken from it, a stored copy of its data such as a symbol list, hold every symbol, proposed ones included. A proposed symbol is withheld only where the site presents it: in its rendered data or templates, the output it serves and what makes that output.

[Back to contents](#contents)

### 4.9 Versions and releases

When to release is decided by the release-on-demand policy `ki-repo-tools` owns: hold by default, release when something needs it, and never as a side effect of delivering work. A change to a vendored package that a consumer would notice is a release; a change outside them, to any Storybook, the checks or the repository's own files, is not, and a behaviour-neutral change to the vendored tree still changes every consumer's lock hash at the next re-vendor, so it waits for a release that needs it.

A release:

1. bumps the version in each `packages/<package>/package.json` and in each unit manifest that carries one, all of them always agreeing; the root `package.json` keeps its own unreleased version;
2. adds a `CHANGELOG.md` section for the version, marking breaking changes;
3. tags `v<version>`.

A release sends no notice. Each consumer finds a new release with its own `drift`, then takes it with `sync` or sets it aside with `defer` and a reason; its changelog says what a consumer must change, and each consumer judges that for itself, as `packages-stoa`'s ADR-STOA-057 and `packages-tessera`'s `AGENTS.md` set. A consumer whose deferral is older than two releases, found in its lock when the estate is scanned, becomes a query to the owner. The release is published by the push of its tag; nothing is built or uploaded.

**Breaking deliberately.** When a shared contract is wrong, the release puts it right outright. A removed field, option or type is removed, so each consumer's type check or tests fail until it migrates; it is not kept as an optional compatibility field, and the migration is not drawn out over several releases. The `CHANGELOG.md` section marks the break and gives a migration line saying what each consumer changes. A break never excuses a delivered app that stops working, or one that loses a person's drafts, notes or answers: an intermediate build may break, but a consumer migrates before it delivers and keeps the data people made and the behaviour they rely on. When a contract was agreed for several consumers, their owners roll the release through all of them together rather than deferring it.

[Back to contents](#contents)

### 4.10 Changing the package

Every change to a unit comes with its tests in the vendored tree; where the repository keeps a Storybook, a change to a unit is also looked at there and a new unit gets a story. A change to a web component's interface regenerates its manifest. The repository's `AGENTS.md` states this change rule and the release rule above, so an agent working in the repository meets both before it changes anything.

[Back to contents](#contents)

### 4.11 Generic units

The units stay generic. Anything that one consumer or one organisation needs reaches a unit only through configuration, a slot, a namespaced custom property or the consumer's own adapter, never as a constant inside the unit. No consumer's or site's name or brand appears anywhere in a vendored tree. The one organisation that may appear is the one whose design language the package expresses: its name and mark may stand in the package's assets layer, under 4.8, and nowhere in a unit.

[Back to contents](#contents)

### 4.12 Code form and the engineering standard

A package repository has a `package.json` and declares `ki-engineering`, which governs its toolchain, scripts and tests. Where the package is plain JavaScript, `ki-engineering`'s intent applies rather than its TypeScript letter:

- Units, tests and the vendoring tools may stay plain ES modules typed with JSDoc and checked by `tsc --checkJs`. Each workspace `tsconfig.json` sets `allowJs` and `checkJs` and keeps the house compiler invariants. Tool configurations whose names the convention fixes, such as `commitlint.config.ts` and `.dependency-cruiser.ts`, are TypeScript, and the root `tsconfig.json` checks them.
- The package declares `"type": "module"`, so modules use `.js`, never `.mjs`.
- Each vendored `tsconfig.json` stands alone and never `extends` another configuration: a consumer vendors that folder, and an `extends` would resolve against the consumer's root.
- The module-boundary proof is a test run by the workspace test runner, its rules drawn from the repository's own boundaries, such as "no runtime dependency".
- Repository scripts follow the house script names: `test`, `self:typecheck` and `self:lint`, and `self:storybook` where a Storybook is kept. `self:<package>:*` belongs to consumers' vendoring tools.
- A Storybook workspace, where kept, has its own `build`, which writes the static site; `ki-engineering`'s workspace lifecycle covers it.

[Back to contents](#contents)

### 4.13 Declaration

A package repository declares `repo_type = "project"`, `primary_shape = "ki-repo-project"`, and this skill as an overlay:

```toml
[skills.ki-repo-packages]
packages = ["stoa"]
```

`packages` lists the folders under `packages/` that consumers vendor, one per layer and even when there is only one, such as `packages = ["tessera", "tessera-tokens"]`. A folder is vendored when it ships its own lock tool, so the list names every such folder and leaves out repository-only workspaces, which carry none. The earlier single `package = "stoa"` is the legacy form: it is still read, with a warning, and never together with `packages`, and CONFORM rewrites it as `packages = ["stoa"]`. Every other key is unknown and warned.

Who declares, and how the overlay is found:

- `ki-repo` detects the overlay from a `packages/<name>/` folder with its lock tool and no `<name>-lock.json` at the root, or from a root `<name>-lock.json` beside a `packages/<name>/` folder, and requires this declaration once it does. A family lock, `<family>-lock.json` (version 2, [5.2](#52-lock-file-forms)), covers `packages/<family>/` and each `packages/<family>-*/` folder, so a consumer of one family folder, such as `stoa-base-elements` under `stoa-lock.json`, is a consumer and not a package repository.
- A repository that only consumes packages declares the table without keys, since its locks name what it takes, and the package repository's criteria do not apply to it.
- The overlay adds the package delta to the general Project baseline; it neither selects nor replaces the primary shape, so the general Project commit gate and `ki-repo`'s universal files still apply.

[Back to contents](#contents)

### 4.14 The consumer standard

A **consumer** of a package, here Stoa, Tessera or Atrium alike, holds a root `<package>-lock.json` beside its `packages/<package>/` copy, and keeps five rules:

1. **Never edit the vendored copy.** Every file in it keeps the SHA-256 its lock records, and no file of it is copied elsewhere in the repository; a change goes upstream first and is re-vendored (`CONSUMER-4`, `CONSUMER-5`).
2. **Shape a package only through its extension points**, the ones its README lists. A rule on the package's own classes is a tweak: it is recorded, with a fold-back request for the extension point it lacks (`CONSUMER-J2`).
3. **Keep within the release window, or defer on record**, under [4.15](#415-the-release-window-and-deferrals) (`CONSUMER-6`).
4. **Carry the sync paragraph, run `verify` in `test` and list the lock as a Turborepo dependency.** `AGENTS.md` carries the package's sync paragraph word for word, as the package's `AGENTS.md` publishes it at the locked release; the `test` script runs `self:<package>:verify`; and where the repository uses Turborepo, the root `turbo.json` lists the lock in `globalDependencies`, because the copy is not a workspace and its lock is the cache key (`CONSUMER-1`, `CONSUMER-2`, `CONSUMER-3`).
5. **Fold back what two consumers share**, under [4.16](#416-folding-back) (`CONSUMER-J1`).

The audit fails only what is exact: a missing or reworded paragraph, a missing `verify`, a missing Turborepo entry, a copy that does not match its lock, a copied file, and a release outside the window with no deferral. These rules bind a lock that records a release of a package repository; another locked copy beside `packages/<name>/`, such as a graph vendored from a repository of another kind, is read the same way, and what would fail only warns, with that reason. A copy whose lock declares a verified source contract for a repository that is not a `packages-*` one (its `source`, the `path` inside it, the full 40-character `revision` and a hash for every file, with no `release`), such as a graph generated from a principal repository's folder, has no release tag and no package-repository paragraph, so `CONSUMER-1` and `CONSUMER-6` do not apply to it. Its lock may list `host` files, the ones the host adds beside the copy, and `CONSUMER-4` never counts those or a file Git ignores as extra. Conform fixes the paragraph, the script and the Turborepo entry and nothing else. A rule on a package's classes, a unit two consumers share and a run's screenshots are judgments: the audit counts and reports them and never fails them.

[Back to contents](#contents)

### 4.15 The release window and deferrals

The window is read from the package's own checkout, its release tags and their dates. The audit finds the checkout without searching the disk, in this order: at the lock's `source`, read as a path from the consumer; else where the local `ki` registry lists the repository of that name; else at the path in the checkout variable the vendored tool reads, such as `STOA_CHECKOUT`. A consumer is **within the window** while its locked release is no more than three releases behind the newest, or the oldest release it has not taken is no more than 14 days old. Those two numbers are a working default, taken from the owner's example when the window was agreed; the audit reads them from one place, and a change to them changes this section with it.

Outside the window, the consumer takes the release with `sync`, or declines it with `defer`, which records in the lock's `deferred` list the release, a reason, who decided and when, and, where the deferral covers only one snapshot of the package, its revision.

A **deferral on record** is an entry in the lock's `deferred` list for a release newer than the locked one, with a reason. It keeps the consumer in order until more than two releases follow the deferred one; then it becomes a query to the owner, under [4.9](#49-versions-and-releases). Where the package's checkout is absent, the release cannot be read, and the audit warns rather than fails.

[Back to contents](#contents)

### 4.16 Folding back

A capability that more than one consumer would use, such as a component, a slot or a checker for Atrium's apps, is built once, in the package layer that owns it, and never as a temporary copy in one consumer. A consumer that needs it before the package has it gets the change made upstream first, where its brief allows, under [4.10](#410-changing-the-package), or names the gap as a record on the package's roadmap and waits for the release; it never forks the unit meanwhile.

Local code or style that two or more consumers of a package carry belongs in a package. It goes upstream as a record on the package's roadmap, naming the consumers that carry it; the package's owner shapes it as a generic unit, under [4.11](#411-generic-units), so no consumer's brand enters the package; the owner decides the release; and each consumer then re-vendors and deletes its copy. A consumer's brand and content stay in the consumer. The audit counts the code and style files a consumer shares byte for byte with another consumer among the checkouts the local `ki` registry lists, as evidence for the review.

[Back to contents](#contents)

### 4.17 Parity

No fold-back or roll-forward may drop a feature a consumer needs or bring back a rendering problem that took effort to fix. Before and after screenshots of the affected pages, in light mode at the width each page is for unless the run touches colours, theme or layout, as the [review standard](../../../keystone/ki-authoring/references/standard-review.md#44-a-findings-shape) sets, are taken, compared and kept with the run report, and any visible difference needs the owner's approval, recorded there, before it lands (`CONSUMER-J3`).

[Back to contents](#contents)

### 4.18 The toolkit catalogue

A package that a catalogue reader shows, a toolkit package, ships `catalogue.json` at its root, listed in `package.json` `exports` and `files`, so that its lock hashes it. Each toolkit repository vendors the canonical schema, `catalogue.schema.json` in this skill's `references/`, at `docs/design/catalogue.schema.json`, kept byte-identical under a drift check. The shape, the reasons for it, versioning and validation are in [the toolkit catalogue standard](standard-toolkit-catalogue.md), and [PKG-8](rubric.md) checks the placement.

[Back to contents](#contents)

## 5. Reference

Precise detail that the rules in section 4 point to. It adds no rule; each part is read with the rule that cites it.

### 5.1 Repository layout

The layout of a package repository, as [4.2](#42-layout) sets it.

```text
packages-<name>/
├── packages/
│   ├── <package>/          # a vendored tree: the units, their styles, tests, the vendoring tools and the unit manifest
│   ├── <package>-<layer>/  # optional further vendored trees, one per layer, such as the tokens alone
│   └── <check>/            # optional repository-only workspaces, such as a boundary proof; never vendored
├── apps/
│   └── storybook/          # optional: a Storybook, built to static files
├── CHANGELOG.md            # one section per release, breaking changes marked
├── AGENTS.md               # the change and release rules and each package's sync paragraph
├── package.json            # private workspace root, never released
└── .ki.toml                # [skills.ki-repo-packages] packages = ["<package>", ...]
```

[Back to contents](#contents)

### 5.2 Lock file forms

The two forms of a consumer's `<package>-lock.json`, as [4.6](#46-the-vendoring-contract) sets them.

| Version | Used for | Holds |
| --- | --- | --- |
| 1 | One vendored folder, `packages/<package>/` | One flat `files` map |
| 2 | A package family vendored as several folders at one release | `packages`, the folders vendored, and `files` grouped by package |

[Back to contents](#contents)
