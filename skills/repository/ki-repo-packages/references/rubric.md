---
ki-document-type: rubric@2026-11-17T00:55:00Z
---

<!-- GENERATED FILE: produced by `ki dev skill rubric`. Do not hand-edit; edit scripts/rubric/items/, then rerun `ki dev skill rubric <skill> --write`. -->

# Generated rubric — Knowledge Islands package repository shape

> **Generated publication.** The TypeScript rubric items under `scripts/rubric/items/` are canonical. Edit those definitions, then rerun `ki dev skill rubric ki-repo-packages --write`.

Line-by-line criteria for auditing ki-repo-packages. Classifications are derived from item aspects: **[M]** mechanical, **[J]** judgment, **[M + J]** hybrid, and **[M-heuristic + J]** hybrid with heuristic mechanical evidence. Sources are cited as declared by each canonical item.

## Contents

- [CONFIG — Package declaration](#config--package-declaration)
- [PKG — Package repository shape](#pkg--package-repository-shape)
- [RUBRIC — Generated rubric publication](#rubric--generated-rubric-publication)

## CONFIG — Package declaration

→ [standard](standard-package-repositories.md)

The overlay declaration that names the vendored packages.

- **CONFIG-1 [M] — the declaration names the vendored packages** — `packages` lists the folders under `packages/` that consumers vendor, one per layer; the legacy `package` names one. Exactly one of the two is set and each named folder is physical. (standard-package-repositories.md#413-declaration)
  - _Remediation:_ diagnostic — Set `packages` in `[skills.ki-repo-packages]` to the folders under `packages/` that consumers copy.
- **CONFIG-2 [M] — the declaration has no unknown keys** — Every key in `[skills.ki-repo-packages]` other than `package` and `packages` is unknown and surfaced. (standard-package-repositories.md#413-declaration)
  - _Remediation:_ diagnostic — Remove the unknown key; `package` or `packages` is the only setting.
- **CONFIG-3 [M] — the declaration uses the packages list** — The canonical declaration is `packages = [...]`, even for one package; the single `package` key is a legacy form that is still read. (standard-package-repositories.md#413-declaration)
  - _Remediation:_ diagnostic — Replace `package = "<name>"` with `packages = ["<name>"]` in `[skills.ki-repo-packages]`.
- **CONFIG-4 [M] — the declaration lists every vendored folder** — Every folder under `packages/` that ships its own lock tool is a vendored tree and appears in the declaration; repository-only workspaces carry no lock tool and are not listed. (standard-package-repositories.md#413-declaration)
  - _Remediation:_ diagnostic — Add each vendored folder to `packages` in `[skills.ki-repo-packages]`, or remove a lock tool from a folder that is not vendored.

## PKG — Package repository shape

→ [standard](standard-package-repositories.md)

The vendored packages, Storybook, sync paragraphs, consumers, releases, manifests and code form.

- **PKG-1 [M] — each vendored package carries the release version** — Each vendored package's own `package.json` carries a semantic version, the version consumers lock, and where there are several they release together at one version. (standard-package-repositories.md#49-versions-and-releases)
  - _Remediation:_ diagnostic — Give each `packages/<package>/package.json` the current release version, the same in every package; the root stays unreleased.
- **PKG-2 [M] — the changelog records the current release** — `CHANGELOG.md` has a section headed with the vendored packages’ current version. (standard-package-repositories.md#49-versions-and-releases)
  - _Remediation:_ diagnostic — Add the release’s `CHANGELOG.md` section, marking breaking changes.
- **PKG-3 [M] — a Storybook shows the units and builds to static files** — `apps/storybook/` exists to show every unit alone before a release, its `build` script writes it as static files, and the retired `apps/workbench/` is gone. (standard-package-repositories.md#42-layout)
  - _Remediation:_ diagnostic — Add the Storybook app at `apps/storybook/` with one story per unit and a `build` script that writes static files, then retire `apps/workbench/`.
- **PKG-4 [M] — AGENTS.md publishes each sync paragraph** — For each vendored package, a block quotation in `AGENTS.md` names its path, or a glob such as `packages/<package>*/` that covers it, and the `verify`, `drift`, `sync` and `defer` tools, for every consumer of it to carry word for word. (standard-package-repositories.md#47-the-sync-paragraph)
  - _Remediation:_ diagnostic — Publish each package’s sync paragraph as a block quotation under its own heading in AGENTS.md.
- **PKG-5 [M] — each vendored tsconfig stands alone** — No vendored package’s `tsconfig.json` extends another configuration, which would resolve against each consumer’s root. (standard-package-repositories.md#412-code-form-and-the-engineering-standard)
  - _Remediation:_ diagnostic — Inline the compiler options the vendored tsconfig.json inherits and drop its `extends`.
- **PKG-6 [M] — no consumer register** — The repository keeps no list of its consumers; they are found by the lock file they hold. (standard-package-repositories.md#48-consumers)
  - _Remediation:_ diagnostic — Find consumers by scanning the local estate for the package’s lock file, then retire the register.
- **PKG-7 [M] — each web component package is named for its elements** — A vendored package that ships `custom-elements.json` is named `<name>-elements` after the thing it serves, or `<name>-<subset>-elements` for a subset of the atomic design levels, never plain `elements`. (standard-package-repositories.md#45-the-custom-elements-manifest)
  - _Remediation:_ diagnostic — Rename the package `<name>-elements`, or `<name>-<subset>-elements` for a subset, with its lock file, scripts and sync paragraph.
- **PKG-J1 [J] — units stay generic** — Consumer or organisation detail reaches a unit only through configuration, a slot, a namespaced custom property or the consumer’s adapter, and no consumer’s name or brand appears in the vendored tree, the package’s own brand in its assets layer aside. (standard-package-repositories.md#411-generic-units)
  - _Evidence scope:_ Every unit, style and vendoring tool in the vendored tree.
  - _Review prompt:_ Does any unit hold a constant, name or branch that serves one consumer or organisation rather than a configurable, generic behaviour?
  - _Outcomes:_ conforming; generalisation required; owner decision required
  - _Conforming guidance:_ Move the consumer-specific detail behind configuration, a slot, a custom property or the consumer’s adapter, and remove any consumer name from the vendored tree.
- **PKG-J2 [J] — releases follow the release and re-vendor rule** — Each release bumps the agreeing version locations, adds its changelog section, is tagged `v<version>` and sends no notice, each consumer finding it with its own `drift`; a deferral older than two releases is raised with the owner. (standard-package-repositories.md#49-versions-and-releases)
  - _Evidence scope:_ The latest releases: version locations, changelog sections, tags, and the deferrals in consumers’ locks.
  - _Review prompt:_ Do the version locations agree with the tag and changelog, does the release send no notice, and is any deferral older than two releases still unraised?
  - _Outcomes:_ conforming; release correction required; owner query required
  - _Conforming guidance:_ Bring the version locations, changelog and tag into agreement; drop any notice step or consumer list; raise stale deferrals with the owner.
- **PKG-J3 [J] — unit changes carry tests and a Storybook story** — Every unit change has its tests in the vendored tree, and every unit has one Storybook story. (standard-package-repositories.md#410-changing-the-package)
  - _Evidence scope:_ Recent unit changes and the Storybook stories against the unit manifest.
  - _Review prompt:_ Does each changed unit carry tests, and does every unit in the manifest have exactly one Storybook story?
  - _Outcomes:_ conforming; test coverage required; story required
  - _Conforming guidance:_ Add the missing tests beside the unit and the missing story to the Storybook.
- **PKG-J4 [J] — plain JavaScript meets the engineering intent** — Where the package is plain JavaScript, it is typed with JSDoc and checked by `tsc --checkJs`, uses `.js` modules, keeps fixed-name tool configurations in TypeScript and uses the house script names. (standard-package-repositories.md#412-code-form-and-the-engineering-standard)
  - _Evidence scope:_ Workspace tsconfig files, module extensions, tool configurations, the boundary proof and package scripts.
  - _Review prompt:_ Does each workspace type-check its JavaScript with `checkJs` under the house invariants, and do the scripts and boundary proof meet the engineering standard’s intent?
  - _Outcomes:_ conforming; toolchain revision required; engineering exception to record
  - _Conforming guidance:_ Enable `allowJs` and `checkJs`, rename `.mjs` to `.js`, keep fixed-name configurations in TypeScript and use the house script names; record any exception where it is raised.
- **PKG-J5 [J] — each web component package publishes its manifest** — A vendored package of custom elements ships `custom-elements.json`, generated by the Custom Elements Manifest analyser and named by its `package.json`, and the Storybook builds its controls and docs from it. (standard-package-repositories.md#45-the-custom-elements-manifest)
  - _Evidence scope:_ Each vendored package that defines custom elements, its build of the manifest, and the Storybook.
  - _Review prompt:_ Does each web component package ship a current `custom-elements.json` from the analyser, named by `customElements` in its `package.json`, and does the Storybook read it rather than describing the elements by hand?
  - _Outcomes:_ conforming; manifest required; not a web component package
  - _Conforming guidance:_ Generate the manifest with the analyser as part of the package’s checks, name it in `package.json` under `customElements`, and point the Storybook at it.
- **PKG-J6 [J] — a rendering consumer renders from its locked copy and filters at render time** — A consuming site that takes a layer of a layered design package vendors each layer it uses whole, under a lock, and renders from that copy with its offline build intact; package assets reach it only through a locked layer; it excludes the copy from its own checks; it withholds proposed symbols only where it presents them, never by leaving them out of the copy or a snapshot of it. (standard-package-repositories.md#48-consumers)
  - _Evidence scope:_ Each consuming site found by its lock: the vendored layers and locks, the build step that renders from them, and how brand art and other package assets arrive, the exclusions in its lint, format, typecheck, unused-code, dependency and workspace configuration, and any filter on proposed symbols.
  - _Review prompt:_ Does the site vendor every layer it renders whole under a lock and render from that copy, with no fetch or sibling checkout in its build, do package assets arrive only through a locked layer, is the copy excluded from the site’s own checks, and are proposed symbols withheld only in its rendered data or templates rather than by trimming the copy or its snapshots?
  - _Outcomes:_ conforming; vendoring required; filter belongs at render time; not a rendering consumer
  - _Conforming guidance:_ Vendor each layer whole and lock it, take package assets only through a locked layer, exclude the copy from the site’s own checks, render from it at sync or build time with no network or outside checkout, and withhold proposed symbols only in rendered data or templates so the copy and its snapshots stay whole.

## RUBRIC — Generated rubric publication

→ [standard](../../../keystone/ki-skills/references/standard-rubric-authoring.md)

The tracked readable rubric is the exact publication of the structured catalogue.

- **RUBRIC-1 [M] — structured catalogue publication is exact** — A structured catalogue tracks `references/rubric.md` as its exact generated publication. The host supplies only validated publication evidence: a missing or differing file is a FAIL; during CONFORM this item requests the host-owned derived write without choosing its path or bytes. (../../../keystone/ki-skills/references/standard-rubric-authoring.md#414-generated-rubric-publication)
  - _Remediation:_ automatic
