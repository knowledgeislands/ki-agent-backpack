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
- [CONSUMER — Package consumer](#consumer--package-consumer)
- [RUBRIC — Generated rubric publication](#rubric--generated-rubric-publication)

## CONFIG — Package declaration

→ [standard](standard-package-repositories.md)

The overlay declaration that names the vendored packages.

- **CONFIG-1 [M] — the declaration names the vendored packages** — `packages` lists the folders under `packages/` that consumers vendor, one per layer; the legacy `package` names one. Exactly one of the two is set and each named folder is physical. (standard-package-repositories.md#413-declaration)
  - _Remediation:_ diagnostic — Set `packages` in `[skills.ki-repo-packages]` to the folders under `packages/` that consumers copy.
- **CONFIG-2 [M] — the declaration has no unknown keys** — Every key in `[skills.ki-repo-packages]` other than `package` and `packages` is unknown and surfaced. (standard-package-repositories.md#413-declaration)
  - _Remediation:_ diagnostic — Remove the unknown key; `package` or `packages` is the only setting.
- **CONFIG-3 [M] — the declaration uses the packages list** — The canonical declaration is `packages = [...]`, even for one package; the single `package` key is a legacy form that is still read. CONFORM rewrites the `package = "<name>"` line in `.ki.toml` as `packages = ["<name>"]`, keeping comments and every other line, where the file is plain enough to edit safely. (standard-package-repositories.md#413-declaration)
  - _Remediation:_ automatic
- **CONFIG-4 [M] — the declaration lists every vendored folder** — Every folder under `packages/` that ships its own lock tool is a vendored tree and appears in the declaration; repository-only workspaces carry no lock tool and are not listed. (standard-package-repositories.md#413-declaration)
  - _Remediation:_ diagnostic — Add each vendored folder to `packages` in `[skills.ki-repo-packages]`, or remove a lock tool from a folder that is not vendored.

## PKG — Package repository shape

→ [standard](standard-package-repositories.md)

The vendored packages, any Storybook, sync paragraphs, consumers, releases, manifests and code form.

- **PKG-1 [M] — each vendored package carries the release version** — Each vendored package's own `package.json` carries a semantic version, the version consumers lock, and where there are several they release together at one version. (standard-package-repositories.md#49-versions-and-releases)
  - _Remediation:_ diagnostic — Give each `packages/<package>/package.json` the current release version, the same in every package; the root stays unreleased.
- **PKG-2 [M] — the changelog records the current release** — `CHANGELOG.md` has a section headed with the vendored packages’ current version. (standard-package-repositories.md#49-versions-and-releases)
  - _Remediation:_ diagnostic — Add the release’s `CHANGELOG.md` section, marking breaking changes.
- **PKG-3 [M] — a Storybook, where kept, builds to static files** — A Storybook is optional; where `apps/storybook/` exists its `build` script writes static files, and the retired `apps/workbench/` is gone. (standard-package-repositories.md#42-layout)
  - _Remediation:_ diagnostic — Give `apps/storybook/`, where kept, a `build` script that writes static files, and retire `apps/workbench/`.
- **PKG-4 [M] — AGENTS.md publishes each sync paragraph** — For each vendored package, a block quotation in `AGENTS.md` names its path, or a glob such as `packages/<package>*/` that covers it, and the `verify`, `drift`, `sync` and `defer` tools, for every consumer of it to carry word for word. (standard-package-repositories.md#47-the-sync-paragraph)
  - _Remediation:_ diagnostic — Publish each package’s sync paragraph as a block quotation under its own heading in AGENTS.md.
- **PKG-5 [M] — each vendored tsconfig stands alone** — No vendored package’s `tsconfig.json` extends another configuration, which would resolve against each consumer’s root. (standard-package-repositories.md#412-code-form-and-the-engineering-standard)
  - _Remediation:_ diagnostic — Inline the compiler options the vendored tsconfig.json inherits and drop its `extends`.
- **PKG-6 [M] — no consumer register** — The repository keeps no list of its consumers; they are found by the lock file they hold. (standard-package-repositories.md#48-consumers)
  - _Remediation:_ diagnostic — Find consumers by scanning the local estate for the package’s lock file, then retire the register.
- **PKG-7 [M] — each web component package is named for its elements** — A vendored package that ships `custom-elements.json` is named `<name>-elements` after the thing it serves, or `<name>-<subset>-elements` for a subset of the atomic design levels, never plain `elements`. (standard-package-repositories.md#45-the-custom-elements-manifest)
  - _Remediation:_ diagnostic — Rename the package `<name>-elements`, or `<name>-<subset>-elements` for a subset, with its lock file, scripts and sync paragraph.
- **PKG-8 [M] — a toolkit repository keeps the canonical catalogue schema and each package ships its catalogue** — In a repository that holds `docs/design/catalogue.schema.json`: the copy is byte-identical to the canonical `catalogue.schema.json`; each workspace package under `packages/` ships `catalogue.json` at its root, listed in `package.json` `exports` and `files`; and that catalogue’s `catalogue` is 1 and its `package.name` and `package.version` match the package’s own `package.json`. Full schema validation stays with each package’s own drift test. A repository without the copy is not a toolkit repository and is not checked. CONFORM copies the canonical schema over a drifted copy. (standard-toolkit-catalogue.md#49-where-the-files-sit, standard-toolkit-catalogue.md#411-validation)
  - _Remediation:_ automatic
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
- **PKG-J3 [J] — unit changes carry tests and, where a Storybook is kept, a story** — Every unit change has its tests in the vendored tree; where the repository keeps `apps/storybook/`, every unit also has one story with editable inputs and logged events, and a changed unit is reviewed there. (standard-package-repositories.md#410-changing-the-package)
  - _Evidence scope:_ Recent unit changes against the unit manifest and, where `apps/storybook/` exists, its stories, inputs and event logging.
  - _Review prompt:_ Does each changed unit carry tests in the vendored tree and, where the repository keeps a Storybook, was the unit reviewed there, and does every unit in the manifest have exactly one story with editable inputs and logged events?
  - _Outcomes:_ conforming; test coverage required; story required
  - _Conforming guidance:_ Add the missing tests beside the unit and, where a Storybook is kept, the missing story, inputs and event logging.
- **PKG-J4 [J] — plain JavaScript meets the engineering intent** — Where the package is plain JavaScript, it is typed with JSDoc and checked by `tsc --checkJs`, uses `.js` modules, keeps fixed-name tool configurations in TypeScript and uses the house script names. (standard-package-repositories.md#412-code-form-and-the-engineering-standard)
  - _Evidence scope:_ Workspace tsconfig files, module extensions, tool configurations, the boundary proof and package scripts.
  - _Review prompt:_ Does each workspace type-check its JavaScript with `checkJs` under the house invariants, and do the scripts and boundary proof meet the engineering standard’s intent?
  - _Outcomes:_ conforming; toolchain revision required; engineering exception to record
  - _Conforming guidance:_ Enable `allowJs` and `checkJs`, rename `.mjs` to `.js`, keep fixed-name configurations in TypeScript and use the house script names; record any exception where it is raised.
- **PKG-J5 [J] — each web component package publishes its manifest** — A vendored package of custom elements ships `custom-elements.json`, generated by the Custom Elements Manifest analyser and named by its `package.json`; where the repository keeps a Storybook, it builds its controls and docs from the manifest. (standard-package-repositories.md#45-the-custom-elements-manifest)
  - _Evidence scope:_ Each vendored package that defines custom elements, its build of the manifest and, where `apps/storybook/` exists, the Storybook.
  - _Review prompt:_ Does each web component package ship a current `custom-elements.json` from the analyser, named by `customElements` in its `package.json` and, where the repository keeps a Storybook, does it read the manifest for controls and docs rather than describing the elements by hand?
  - _Outcomes:_ conforming; manifest required; not a web component package
  - _Conforming guidance:_ Generate the manifest with the analyser as part of the package’s checks, name it in `package.json` under `customElements` and, where a Storybook is kept, point it at the manifest.
- **PKG-J6 [J] — a rendering consumer renders from its locked copy and filters at render time** — A consuming site that takes a layer of a layered design package vendors each layer it uses whole, under a lock, and renders from that copy with its offline build intact; package assets reach it only through a locked layer; it excludes the copy from its own checks; it withholds proposed symbols only where it presents them, never by leaving them out of the copy or a snapshot of it. (standard-package-repositories.md#48-consumers)
  - _Evidence scope:_ Each consuming site found by its lock: the vendored layers and locks, the build step that renders from them, and how brand art and other package assets arrive, the exclusions in its lint, format, typecheck, unused-code, dependency and workspace configuration, and any filter on proposed symbols.
  - _Review prompt:_ Does the site vendor every layer it renders whole under a lock and render from that copy, with no fetch or sibling checkout in its build, do package assets arrive only through a locked layer, is the copy excluded from the site’s own checks, and are proposed symbols withheld only in its rendered data or templates rather than by trimming the copy or its snapshots?
  - _Outcomes:_ conforming; vendoring required; filter belongs at render time; not a rendering consumer
  - _Conforming guidance:_ Vendor each layer whole and lock it, take package assets only through a locked layer, exclude the copy from the site’s own checks, render from it at sync or build time with no network or outside checkout, and withhold proposed symbols only in rendered data or templates so the copy and its snapshots stay whole.

## CONSUMER — Package consumer

→ [standard](standard-package-repositories.md)

A repository that vendors a package: each root `<package>-lock.json` beside its `packages/<package>/` copy, read against the consumer standard. A lock that records no release of a `packages-*` repository, such as a graph vendored from another kind of repository, is read the same way, and its failures warn with that reason. A copy whose lock declares a verified source contract for a repository that is not a `packages-*` one (its `source`, the `path` inside it, the full 40-character `revision` and a hash for every file, with no `release`), such as a graph generated from a principal repository's folder, has no release tag or sync paragraph, so CONSUMER-1 and CONSUMER-6 do not apply to it; its lock may list `host` files, which CONSUMER-4 never counts as extra, and CONSUMER-4 never counts a file Git ignores.

- **CONSUMER-1 [M] — AGENTS.md carries each sync paragraph word for word** — For each package it consumes, matched by its root `<package>-lock.json`, `AGENTS.md` carries that package's sync paragraph word for word, one paragraph for each vendored package, read from the paragraph for that package in the package repository's `AGENTS.md` at the locked revision or, offline, from a block quotation in the vendored copy's README; layout and quotation markers aside. Where neither can be read, a paragraph naming the vendored path, or a glob covering it, and `verify`, `drift`, `sync` and `defer` passes. Not applicable to a copy whose lock declares a verified source contract for a repository that is not a `packages-*` one (its `source`, the `path` inside it, the full 40-character `revision` and a hash for every file, with no `release`). A paragraph belongs to the package whose `packages/<name>/` path it names first, so a paragraph that only mentions another package as a dependency is not that package's. CONFORM replaces an older paragraph for the package, and no other package's, with the canonical words, or adds them under `## Vendored packages`. (standard-package-repositories.md#414-the-consumer-standard, standard-package-repositories.md#47-the-sync-paragraph)
  - _Remediation:_ automatic
- **CONSUMER-2 [M] — the test script runs each package’s verify** — The `test` script runs `self:<package>:verify`, or the vendoring tool's `verify` directly, itself or through a script it runs, so a local edit to the vendored copy fails the tests. CONFORM adds `self:<package>:verify` from the vendored tool where it is missing and puts it at the head of `test`. (standard-package-repositories.md#414-the-consumer-standard, standard-package-repositories.md#46-the-vendoring-contract)
  - _Remediation:_ automatic
- **CONSUMER-3 [M] — Turborepo lists each lock as a dependency** — Where the repository has a root `turbo.json`, it lists each `<package>-lock.json` in `globalDependencies`, or in a task's `inputs`, by name or by a glob that covers it, because the vendored copy is not a workspace and its lock is the cache key. Not applicable without Turborepo. CONFORM adds the lock to `globalDependencies`. (standard-package-repositories.md#414-the-consumer-standard)
  - _Remediation:_ automatic
- **CONSUMER-4 [M] — each vendored copy matches its lock** — Every file under `packages/<package>/`, the names the lock tools skip aside (`node_modules`, `.DS_Store`, `dist`, `.cache`, `.turbo`), has the SHA-256 its lock records, and the lock records no file the copy lacks; the copy is never edited in place. A version 2 lock lists several package folders and groups its hashes by package, and each listed folder is read the same way; a `packages/<lock>*` folder it does not list is a failure. A file the lock lists under `host`, and a file Git ignores, is never extra. (standard-package-repositories.md#414-the-consumer-standard, standard-package-repositories.md#46-the-vendoring-contract)
  - _Remediation:_ diagnostic — Make the change upstream in the package repository, then re-vendor with `self:<package>:sync`; never edit the copy in place.
- **CONSUMER-5 [M] — no vendored file is copied outside its folder** — No tracked source or asset file outside every vendored folder (scripts, styles, markup templates, images and fonts of 128 bytes or more) has the SHA-256 of a file a lock records, in any of the package folders it lists; a site takes a package from its locked copy, not from a second copy beside it. (standard-package-repositories.md#414-the-consumer-standard)
  - _Remediation:_ diagnostic — Serve or import the file from `packages/<package>/`, or, where the site needs it elsewhere, raise that need upstream and remove the copy.
- **CONSUMER-6 [M] — each package is within the release window or deferred on record** — Read against the package's own checkout and its release tags, found at the lock's `source` from the repository, else where the local registry lists that repository, else by the checkout variable the vendored tool reads, such as `STOA_CHECKOUT`, each locked release is within the window — no more than 3 releases behind the newest tag, or the oldest release not taken no more than 14 days old — or the lock records a deferral, with a reason, of a release newer than the locked one. A deferral followed by more than 2 releases warns, as a query to the owner; where the checkout is absent, the release cannot be read and the item warns. The window is a working default, 3 releases or 14 days, set in one place. Not applicable to a copy whose lock declares a `source` that is not a `packages-*` repository. (standard-package-repositories.md#415-the-release-window-and-deferrals, standard-package-repositories.md#49-versions-and-releases)
  - _Remediation:_ diagnostic — Take the release with `self:<package>:sync`, or decline it with `self:<package>:defer <version> --reason "<why>"`; raise a deferral older than two releases with the owner.
- **CONSUMER-J1 [M-heuristic + J] — what two consumers share is folded back** — Local code or style that two or more consumers of a package carry belongs in a package: it goes upstream by a record on the package’s roadmap, and once released each consumer re-vendors and deletes its copy. The audit counts the code and style files this repository shares byte for byte with another consumer among the checkouts the local `ki` registry lists, and reports them; it never fails them. (standard-package-repositories.md#416-folding-back)
  - _Remediation:_ diagnostic — Raise each shared unit as a record on the package’s roadmap, naming every consumer that carries it.
  - _Evidence scope:_ The repository’s own code and style beside each vendored package, and the same in the other consumers of that package.
  - _Review prompt:_ Does this repository carry code or style, identical or a close variant, that another consumer of the package also carries, or a temporary copy of a capability the package should own, and is each such unit raised on the package’s roadmap?
  - _Outcomes:_ conforming; fold-back record required; site-specific
  - _Conforming guidance:_ Raise a record on the package’s roadmap for each unit two consumers carry, naming them; once released, re-vendor and delete the local copy. Keep a site’s brand and content in the site.
- **CONSUMER-J2 [M-heuristic + J] — a package is shaped through its extension points** — A site shapes a package only through the extension points its README lists, such as its namespaced custom properties, slots, render configuration and the site’s own bridge layer; a rule on the package’s own classes is a recorded tweak with a fold-back request, and one that sets what a token could is a token the package should offer. The audit counts the rules in the site’s own styles whose selectors name a class of the package’s family, such as `.stoa-header__brand`, beside its custom property declarations and `!important` flags, and reports them; it never fails them, and a rule where the package offers no extension point is a request, not a fault. (standard-package-repositories.md#414-the-consumer-standard)
  - _Remediation:_ diagnostic — Move each rule to a token or other extension point the package offers; where none exists, record the tweak and raise a fold-back request upstream.
  - _Evidence scope:_ The site’s own stylesheets and scripts beside each vendored package, read against the package README’s extension points.
  - _Review prompt:_ Does each rule on the package’s classes set something a listed extension point could, and is every rule that has no extension point recorded as a tweak with a fold-back request?
  - _Outcomes:_ conforming; use the extension point; fold-back request required
  - _Conforming guidance:_ Replace a rule with the token, slot or configuration that does the same; record the rest as tweaks and raise each upstream as a request for an extension point.
- **CONSUMER-J3 [M-heuristic + J] — a fold-back or roll-forward loses nothing** — No fold-back or roll-forward drops a feature a site needs or brings back a rendering problem that took effort to fix. Its run report keeps before and after screenshots of the affected pages, compared, and a record of the owner’s approval of every visible difference. The audit counts the changes of release in each lock’s history, the runs whose reports the review reads; it never fails them. (standard-package-repositories.md#417-parity)
  - _Remediation:_ diagnostic — Keep before and after screenshots of the affected pages with each run report, and the owner’s approval of each visible difference.
  - _Evidence scope:_ The run report of each fold-back and roll-forward of a vendored package: its before and after screenshots of the affected pages and its record of approved visible differences.
  - _Review prompt:_ Does each run report keep before and after screenshots of the affected pages, compared, show that no feature the site needs was dropped and no fixed rendering problem returned, and record the owner’s approval of every visible difference?
  - _Outcomes:_ conforming; screenshots required; owner approval required
  - _Conforming guidance:_ Take the missing screenshots of the affected pages before and after the run, compare them, and put any visible difference to the owner before it lands.

## RUBRIC — Generated rubric publication

→ [standard](../../../keystone/ki-skills/references/standard-rubric-authoring.md)

The tracked readable rubric is the exact publication of the structured catalogue.

- **RUBRIC-1 [M] — structured catalogue publication is exact** — A structured catalogue tracks `references/rubric.md` as its exact generated publication. The host supplies only validated publication evidence: a missing or differing file is a FAIL; during CONFORM this item requests the host-owned derived write without choosing its path or bytes. (../../../keystone/ki-skills/references/standard-rubric-authoring.md#414-generated-rubric-publication)
  - _Remediation:_ automatic
