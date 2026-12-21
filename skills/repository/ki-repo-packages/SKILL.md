---
name: ki-repo-packages
ki-document-type: skill@2026-11-17T00:55:00Z
ki-kind: governance
ki-applicability: detected
ki-guild: repository
ki-depends-on: []
ki-shared-dependencies: [ki-skills:rubric]
description: >
  Audit or conform a KI `packages-*` repository whose source trees consumers vendor whole, and each consumer of one:
  locks, vendoring tools, custom elements manifest, sync paragraphs, release and re-vendor rule, and the
  consumer standard. Use `ki-repo-tools` for installed CLIs and `ki-design-system` for component design.
argument-hint: 'audit <repo> | conform <repo> | educate <repo> | help | refresh'
---

# Knowledge Islands package repository

Audit, conform or explain a **`packages-*` repository**: the canonical source of one or more source trees that other repositories vendor, copying them whole and pinning them with a lock file, so that no consumer's build ever fetches them. [`packages-stoa`](https://github.com/knowledgeislands/packages-stoa) is the reference. Read [the package repository standard](references/standard-package-repositories.md) before acting, [the toolkit catalogue standard](references/standard-toolkit-catalogue.md) where a package ships a catalogue, [the generated rubric](references/rubric.md) for the checkable criteria and [the sources](references/sources.md) for the evidence. While [the migration overlay](references/migration-package-repositories.md) exists, read it last; the standard wins wherever the two differ.

## The shape at a glance

- **Vendored trees.** `packages/<package>/` is exactly what a consumer copies: units, styles, tests, the vendoring tools and a unit manifest. Nothing in it depends on a path outside it, and its `tsconfig.json` stands alone. Several may sit in one repository, one per layer, released together at one version.
- **Optional Storybook.** Where `apps/storybook/` exists, every unit has a story with editable inputs, its events are logged, and its `build` writes static files; a repository without one conforms, and a leftover `apps/workbench/` is retired.
- **Name and manifest.** A web component package is named `<name>-elements`, or `<name>-<subset>-elements` for a subset of the atomic design levels, never plain `elements`, and ships a generated `custom-elements.json`.
- **Vendoring contract.** Each consumer pins a release of each package in `<package>-lock.json` and runs `self:<package>:verify`, `drift`, `sync` and `defer`; the repository's `AGENTS.md` publishes each package's sync paragraph, which every consumer carries word for word.
- **Consumers found, not listed.** The repository keeps no consumer register; consumers are the repositories on the local estate that hold its lock.
- **Consumer standard.** A repository holding a root `<package>-lock.json` beside `packages/<package>/` never edits the copy, shapes the package only through its extension points, keeps within the release window or defers on record, carries the sync paragraph, runs `verify` in `test`, lists the lock as a Turborepo dependency, and folds back what two consumers share; fold-backs and roll-forwards keep before and after screenshots.
- **Toolkit catalogue.** A package a catalogue reader shows ships a `catalogue.json` at its root, valid against the canonical schema `references/catalogue.schema.json`, with a byte-identical copy at `docs/design/catalogue.schema.json` in each toolkit repository.
- **Release and re-vendor.** A change a consumer would notice is a release: bump the version locations, add a `CHANGELOG.md` section, tag `v<version>`. No notice is sent; each consumer finds the release with `drift` and takes it with `sync` or sets it aside with `defer`. A deferral older than two releases becomes a query to the owner.

The repository stays a general Project: it declares `primary_shape = "ki-repo-project"` and adds `[skills.ki-repo-packages]` with `packages`, the list of vendored folders. The skill is an overlay because [`ki-repo`](../../keystone/ki-repo/SKILL.md) owns the primary-shape list; whether it becomes a core shape is the owner's decision. The name pairs the `packages-*` prefix with its shape skill, as `tools-*` pairs with [`ki-repo-tools`](../ki-repo-tools/SKILL.md) and `mcp-*` with [`ki-repo-mcp`](../ki-repo-mcp/SKILL.md).

## Operating modes

Every governance skill carries the universal four **AUDIT · CONFORM · EDUCATE · REFRESH**.

### Mode HELP

Invoked as `help`, `-h` or `?`, explain the package shape, the overlay declaration, the modes and the off-ramps, then stop. With no recognisable mode, do the same, and offer a mode choice only in an interactive session.

### Mode AUDIT

Run `ki repo audit --skill ki-repo --repo <repo>` and `ki repo audit --skill ki-engineering --repo <repo>` first, then `ki repo audit --skill ki-repo-packages --repo <repo>` for the package delta. Apply the judgment criteria in [the rubric](references/rubric.md): generic units, the release rule as practised, change coverage in tests and in any Storybook, each web component package's manifest, and the plain-JavaScript composition with [`ki-engineering`](../ki-engineering/SKILL.md); in a consumer, the counts of shared files, rules on the package's classes and roll-forwards. Report by location, criterion and fix, failures first.

### Mode CONFORM

Run AUDIT, then `ki repo conform --skill ki-repo-packages --repo <repo> --dry-run`. The host may regenerate the rubric publication, and in a consumer conform places the sync paragraph, runs `verify` in `test` and adds the lock to Turborepo's `globalDependencies`. Every other criterion is report-only, because moving units, rewriting a package repository's sync paragraph, changing a version or cutting a release needs the owner's intent. CONFORM never tags, releases, messages a consumer or edits a consumer's vendored copy.

### Mode EDUCATE

Explain the vendoring contract, the declaration and the release rule using `packages-stoa` as the worked case, then help a new package repository lay out its packages and its `AGENTS.md` rules. Repository activation remains the `ki` command line's.

### Mode REFRESH

**Precondition:** REFRESH writes only this skill's canonical files in `ki-agent-backpack`. From an installed copy, stop and name the backpack as where to run it.

Re-read the reference repository and [the sources](references/sources.md), propose a diff to the standard and rubric, and confirm before writing. When a second package repository appears, test each rule against it and narrow any that proves Stoa-specific.

## Off-ramps

- `ki-repo` owns the repository kind, primary shape, universal files, GitHub settings and commit gate; this overlay changes none of them.
- `ki-engineering` owns the toolchain, script names and tests; the standard records only where a plain-JavaScript package meets its intent rather than its TypeScript letter.
- `ki-repo-tools` owns installed command-line tools and the release-on-demand policy that also decides when a package releases.
- [`ki-design-system`](../../design/ki-design-system/SKILL.md) owns how a component library is designed; this skill owns how it is packaged, shown and shared.
- [`ki-decision-records`](../../authoring/ki-decision-records/SKILL.md) owns decision-record identity, including records kept from a repository's earlier names.
