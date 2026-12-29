---
ki-document-type: rubric@2026-11-17T00:55:00Z
---

<!-- GENERATED FILE: produced by `ki dev skill rubric`. Do not hand-edit; edit scripts/rubric/items/, then rerun `ki dev skill rubric <skill> --write`. -->

# Generated rubric — Knowledge Islands engineering standards

> **Generated publication.** The TypeScript rubric items under `scripts/rubric/items/` are canonical. Edit those definitions, then rerun `ki dev skill rubric ki-engineering --write`.

Line-by-line criteria for auditing ki-engineering. Classifications are derived from item aspects: **[M]** mechanical, **[J]** judgment, **[M + J]** hybrid, and **[M-heuristic + J]** hybrid with heuristic mechanical evidence. Sources are cited as declared by each canonical item.

## Contents

- [RUBRIC — Generated rubric publication](#rubric--generated-rubric-publication)
- [PKG — Package metadata](#pkg--package-metadata)
- [MISE — Toolchain pins](#mise--toolchain-pins)
- [CI — Continuous integration](#ci--continuous-integration)
- [SCR — Package scripts](#scr--package-scripts)
- [BUN — Bun and Node runtime boundary](#bun--bun-and-node-runtime-boundary)
- [TSC — TypeScript](#tsc--typescript)
- [BIO — Biome](#bio--biome)
- [KNIP — Knip](#knip--knip)
- [SYNC — Dependency synchronisation](#sync--dependency-synchronisation)
- [DEPS — Dependency freshness](#deps--dependency-freshness)
- [GEN — Generated surfaces](#gen--generated-surfaces)
- [TURBO — Workspace task graph](#turbo--workspace-task-graph)
- [DESIGN — Code design](#design--code-design)
- [REVIEW — Change-aware consistency review](#review--change-aware-consistency-review)
- [TEST — Tests](#test--tests)
- [BUILD — Compiled builds](#build--compiled-builds)
- [ENV — Environment configuration](#env--environment-configuration)
- [TOML — Engineering configuration](#toml--engineering-configuration)

## RUBRIC — Generated rubric publication

→ [standard](../../../keystone/ki-skills/references/standard-rubric-authoring.md)

The tracked readable rubric is the exact publication of the structured catalogue.

- **RUBRIC-1 [M] — structured catalogue publication is exact** — A structured catalogue tracks `references/rubric.md` as its exact generated publication. The host supplies only validated publication evidence: a missing or differing file is a FAIL; during CONFORM this item requests the host-owned derived write without choosing its path or bytes. (../../../keystone/ki-skills/references/standard-rubric-authoring.md#414-generated-rubric-publication)
  - _Remediation:_ automatic

## PKG — Package metadata

→ [standard](standard-engineering.md)

The shared package metadata and toolchain dependency surface.

- **PKG-1 [M] — Module package type** — `"type": "module"`. (standard-engineering.md)
  - _Remediation:_ automatic
- **PKG-2 [M] — Bun package-manager pin** — `"packageManager"` starts with `bun@` (pinned patch). (standard-engineering.md)
  - _Remediation:_ automatic
- **PKG-3 [M] — Node engine floor** — `"engines.node"` floor is `>= 22`. (standard-engineering.md)
  - _Remediation:_ automatic
- **PKG-4 [M] — Closed package coverage manifest** — Every top-level `package.json` key is in the engineering coverage manifest; an unknown key is drift. This is also the criterion for an unparseable `package.json`. (standard-engineering.md)
  - _Remediation:_ diagnostic — Correct the package manifest structure or declare the missing ownership before rerunning the audit.
- **PKG-5 [M] — Toolchain dependencies declared** — The toolchain devDependencies `@biomejs/biome`, Commitlint, `knip`, `rumdl`, `lint-staged`, `syncpack`, and `typescript` are declared rather than implied; `ki-repo` HOOK-5 reports a retired `husky`. (standard-engineering.md)
  - _Remediation:_ automatic
- **PKG-6 [M] — Lint-staged fan-out** — `lint-staged` is present and fans out to `biome check` on staged code and `rumdl check` on staged authored Markdown, check-only with no `--write` or `--fix`, calling each tool directly rather than through `bunx`, `npx` or `pnpm dlx`. (standard-engineering.md)
  - _Remediation:_ automatic
- **PKG-7 [M] — Declared toolchain installed** — Every declared `PKG-5` toolchain package resolves under the root `node_modules`, so a hook or script bound to it can load. CONFORM declares packages but never installs them; this criterion carries the pending activation step. (standard-engineering.md)
  - _Remediation:_ diagnostic — Run `bun install` at the repository root, then re-run `ki repo audit --skill ki-engineering`. CONFORM never installs packages.

## MISE — Toolchain pins

→ [standard](standard-engineering.md)

The single root Node and Bun toolchain declaration.

- **MISE-1 [M] — Root toolchain pin** — A root `mise.toml` pins both `node` and `bun` under `[tools]`. (standard-engineering.md)
  - _Remediation:_ automatic
- **MISE-2 [M] — Bun pin drift pair** — The `mise.toml` Bun version equals the `packageManager` Bun version. (standard-engineering.md)
  - _Remediation:_ diagnostic — Align the declared toolchain pins and remove obsolete pin files, then rerun the audit.
- **MISE-3 [M] — No legacy tool pins** — No legacy `.node-version`, `.nvmrc`, or `.bun-version` file lingers beside `mise.toml`. (standard-engineering.md)
  - _Remediation:_ diagnostic — Align the declared toolchain pins and remove obsolete pin files, then rerun the audit.

## CI — Continuous integration

→ [standard](standard-engineering.md)

CI installs the declared toolchain and runs canonical repository gates.

- **CI-1 [M] — CI installs the declared toolchain** — Where `.github/workflows/ci.yml` exists, it uses `jdx/mise-action`, hardcodes no Bun or Node version, and installs a released `ki` rather than cloning or linking a KI source checkout, reading its release tag from `.github/ki-version`, which the post-release script in tools-ki moves locally (warning only). (standard-engineering.md)
  - _Remediation:_ diagnostic — Align the CI workflow with the declared toolchain and canonical repository gates, then rerun the audit.
- **CI-2 [M] — CI runs the canonical gates** — `ci.yml` runs `ki repo audit --repo .`; it adds `bun run test` after the audit only for tests the audit does not run itself (the audit runs `bun run test:coverage` under a root `vitest.config.*`), and does not route governance through package scripts. (standard-engineering.md)
  - _Remediation:_ diagnostic — Align the CI workflow with the declared toolchain and canonical repository gates, then rerun the audit.

## SCR — Package scripts

→ [standard](standard-engineering.md)

The direct CLI boundary, lifecycle idioms, and clean cutover discipline.

- **SCR-1 [M] — KI script naming law** — Every script is a permitted bare lifecycle idiom, a capability-owned `ki:` name, a repository-owned `self:` name with a non-empty suffix, or an exactly excluded external bare name. (standard-engineering.md)
  - _Remediation:_ diagnostic — Revise the package scripts to meet the governed script surface, then rerun the audit.
- **SCR-2 [M] — Repository maintenance stays CLI-owned** — Package scripts do not invoke `ki repo audit`, `ki repo conform`, or `ki repo educate`, whether for the whole repository or a focused skill; repositories invoke the installed CLI directly. (standard-engineering.md)
  - _Remediation:_ automatic
- **SCR-3 [M] — Exact script claims cover the governed surface** — Every `ki:` script is claimed by exactly one resolved capability, every `self:` script names repository ownership directly, and exact exclusions cover only externally constrained bare names; `ki:deps:update` is present as `bun update --latest --recursive`; retired tool families and aggregate governance aliases are absent. Any other `ki:deps:update` command, including the root-only `bun update --latest`, warns. (standard-engineering.md)
  - _Remediation:_ automatic
- **SCR-4 [M] — Per-skill wrapper aliases absent** — Package scripts contain no derived `ki:<skill>:<mode>` aliases and no command that invokes `.ki`, `govern.ts`, `educate.ts`, an adapter, or a vendored runtime. (standard-engineering.md)
  - _Remediation:_ automatic
- **SCR-5 [M] — Lifecycle clean and prepare scripts** — `clean` removes `node_modules` (and `dist` where built), and `prepare` is `git config core.hooksPath .githooks`, followed by `&& bun install --frozen-lockfile --cwd tooling/depcruise` where that isolated install root exists; a retired Husky form warns. (standard-engineering.md)
  - _Remediation:_ automatic
- **SCR-6 [M] — No test-entrypoint bypass** — Only the bare `test` script may use `bun test`; every other script uses `bun run test` to invoke the governed entrypoint. (standard-engineering.md)
  - _Remediation:_ diagnostic — Revise the package scripts to meet the governed script surface, then rerun the audit.
- **SCR-7 [M] — Runner-neutral test and build entrypoints** — Test-capable repos expose bare `test`; compiled repos expose bare `build`; repository governance remains outside package scripts. (standard-engineering.md)
  - _Remediation:_ diagnostic — Revise the package scripts to meet the governed script surface, then rerun the audit.
- **SCR-8 [J] — Repo-specific scripts retain clear ownership** — Repo-specific scripts beyond the governance surface are valid only when an owning skill publishes their exact claim or they are exactly excluded as user-owned external tooling; they do not shadow a governed entrypoint. (standard-engineering.md)
  - _Evidence scope:_ Every repo-specific script outside the governed lifecycle and `ki:` surface.
  - _Review prompt:_ Do repo-specific scripts have a clear owner and avoid divergent shadows of governed entrypoints?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Assign the script to an owning capability, remove a divergent shadow, record a named Gap, or record an explicit exclusion.
- **SCR-9 [J] — Clean-end-state cutovers** — Repository-footprint replacements cut directly to the intended contract, remove the superseded implementation, and verify the result without compatibility code that exists only for an intermediate state. (standard-engineering.md)
  - _Evidence scope:_ Every current or recently completed repository-footprint replacement.
  - _Review prompt:_ Did the cutover reach and verify the correct clean end state without retaining transitional compatibility code?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Complete the clean cutover, record a named Gap with its owner, or record an explicit exclusion.
- **SCR-10 [M] — Dependency execution is independent of node_modules layout** — Root and safely resolved workspace package scripts contain no hand-written relative path into `node_modules/`; invoke package binaries through `bunx --bun` or resolve module files from the owning module. (standard-engineering.md)
  - _Remediation:_ diagnostic — Revise the package scripts to meet the governed script surface, then rerun the audit.
- **SCR-11 [M] — Common Git hooks are bound** — After its refusal frame, `.githooks/pre-commit` runs lint-staged with `--no-stash` then check-only Syncpack and never `ki repo audit`, conform, repair, `--fix` or `--write`, and `.githooks/commit-msg` validates proposed messages against the `ki-git` Conventional Commit policy; content still in `.husky/` warns until the hooks rollout completes. (standard-engineering.md)
  - _Remediation:_ automatic

## BUN — Bun and Node runtime boundary

→ [standard](standard-engineering.md)

Environment loading remains equivalent when built output runs under Node, authored code is TypeScript, and Bun holds the release age.

- **BUN-1 [J] — Node environment-loading parity** — Where the repo loads `.env`, `loadConfig` (or equivalent) calls `process.loadEnvFile()` in a try/catch for Node parity. (standard-engineering.md)
  - _Evidence scope:_ Every repository configuration loader that reads `.env` files.
  - _Review prompt:_ Where `.env` is loaded, does the loader call `process.loadEnvFile()` safely?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Add the guarded Node parity call, record a named Gap, or record an explicit capability exclusion.
- **BUN-2 [M] — Authored scripts and configuration are TypeScript-first** — Tracked repository scripts and tool configuration avoid `.mjs`, outside a vendored copy a verified, well-formed root `<package>-lock.json` declares; Bun executes authored TypeScript directly while Node remains the compiled consumer runtime. (standard-engineering.md)
  - _Remediation:_ diagnostic — Rename each tracked `.mjs` source or configuration file to `.ts`, update its callers to use Bun, and verify the consuming tool supports TypeScript.
- **BUN-3 [M] — Bun release age is 7 days** — The root `bunfig.toml` sets `minimumReleaseAge = 604800` (7 days, in seconds) under `[install]`, so Bun takes no release younger than 7 days; the stricter 1209600 (14 days) is accepted and reported as information for `ki repo conform` to update. (standard-engineering.md)
  - _Remediation:_ automatic

## TSC — TypeScript

→ [standard](standard-engineering.md)

The TypeScript gate and universal strict compiler invariants.

- **TSC-1 [M] — Type-check passes** — `tsc --noEmit` exits clean at the root, or each declared workspace has a clean `tsc --noEmit -p <workspace>/tsconfig.json`. (standard-engineering.md)
  - _Remediation:_ diagnostic — Resolve the reported TypeScript errors in the affected project, then rerun the type-check.
- **TSC-2 [M] — Universal TypeScript invariants** — `tsconfig.json` exists with strict, NodeNext, noEmit, isolatedModules, esModuleInterop, and skipLibCheck invariants. (standard-engineering.md)
  - _Remediation:_ automatic
- **TSC-3 [M + J] — Strictness is not weakened** — No repo loosens `strict` or the `noUnused*` and `noImplicit*` flags: no tracked `tsconfig*.json` sets `strict`, a `strict*` member, or a `noUnused*` or `noImplicit*` flag to a literal `false`. (standard-engineering.md)
  - _Remediation:_ diagnostic — Remove the `false` setting or restore it to `true`, then fix the type errors it was hiding; record a named Gap if the repository cannot yet hold the flag.
  - _Evidence scope:_ The effective root and workspace TypeScript configurations.
  - _Review prompt:_ Does the effective TypeScript configuration preserve the required strictness flags?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Restore the required strictness flags, record a named Gap, or record an explicit capability exclusion.

## BIO — Biome

→ [standard](standard-engineering.md)

The read-only code-quality gate and shared formatter/linter configuration.

- **BIO-1 [M + J] — Biome read-only gate passes** — `bunx @biomejs/biome check` exits clean. (standard-engineering.md)
  - _Remediation:_ guarded — Review the reported Biome findings and apply the appropriate source changes, then rerun the gate.
  - _Evidence scope:_ Every reported Biome finding and its proposed source change.
  - _Review prompt:_ Would the proposed formatting, lint, or unsafe correction preserve the intended behaviour and public surface?
  - _Outcomes:_ apply; manual-fix; exclusion
  - _Conforming guidance:_ Apply only a reviewed safe correction, make the intended manual fix, or record an explicit exclusion.
- **BIO-2 [M] — Biome shared configuration** — `biome.json` exists and matches the shared formatter, JavaScript formatter, linter, and import-organisation field set. (standard-engineering.md)
  - _Remediation:_ automatic

## KNIP — Knip

→ [standard](standard-engineering.md)

The unused-code configuration and gate.

- **KNIP-1 [M] — Knip configuration exists** — `knip.json` exists with per-repo entry points and ignores; a newly scaffolded configuration names only source roots that exist, ignores the managed discovery trees GEN-1 requires, and immediately reads both committed hooks through the Husky plugin. (standard-engineering.md)
  - _Remediation:_ automatic
- **KNIP-2 [M + J] — Knip gate passes** — `bunx knip` exits clean. (standard-engineering.md)
  - _Remediation:_ guarded — Review each reported unused symbol or dependency and make the intended source or configuration change, then rerun Knip.
  - _Evidence scope:_ Every unused-code or dependency finding reported by Knip.
  - _Review prompt:_ Is each finding genuinely unused, or does it represent a runtime, generated, or public surface that needs configuration rather than deletion?
  - _Outcomes:_ remove; configure; exclusion
  - _Conforming guidance:_ Remove genuinely unused code, protect a valid surface in configuration, or record an explicit exclusion.
- **KNIP-3 [M] — Knip entry points cover every package export** — Every target in the `exports` map of `package.json` is reachable from at least one glob in the `entry` list of `knip.json`, mapping the built path back to its source (`./dist/X.js` and `./dist/X.d.ts` map to `src/X.ts`); `./package.json` is exempt. An unreachable published entrypoint is invisible to knip as a public surface, so the KNIP-2 repair deletes genuine public API. Audit only — which entry glob to add is a judgment call, so there is no conform action. (standard-engineering.md)
  - _Remediation:_ diagnostic — Add the intended source entry glob to `knip.json` so the published export is protected, then rerun the audit.
- **KNIP-4 [J] — Knip entry points have real callers** — Authored repository commands and canonical skill scripts remain in Knip scope, and declared entry points are justified by supported invocations rather than their presence in the entry list. (standard-engineering.md)
  - _Evidence scope:_ `knip.json` entry, project and ignore patterns; package commands, published executables, test-runner configuration, documented skill operations, and native catalogue loaders.
  - _Review prompt:_ Does every declared entry or broad pattern correspond to a real supported caller, can Knip see authored scripts and canonical skill code that might be unused, and do exclusions stop at generated or linked projections?
  - _Outcomes:_ conforming; gap; exception
  - _Conforming guidance:_ Name finite command entries, include authored script trees, verify dynamic skill and catalogue callers, and remove obsolete entries or code after checking supported external use. Keep managed projections excluded.

## SYNC — Dependency synchronisation

→ [standard](standard-engineering.md)

Declared dependency ranges are canonically ordered and aligned.

- **SYNC-1 [M] — Dependency synchronisation passes** — `bunx syncpack format --check` exits clean. (standard-engineering.md)
  - _Remediation:_ automatic

## DEPS — Dependency freshness

→ [standard](standard-engineering.md)

Available dependency updates are surfaced and deliberately applied.

- **DEPS-1 [M + J] — Dependencies are current** — `bun outdated --recursive` reports no available updates in the root or any workspace package and the `packageManager` Bun runtime is the newest release at least 7 days old; a release may be installed once it is 7 days old, the release age `bunfig.toml` sets as `install.minimumReleaseAge`, and a newer release opens a 42-day adoption window — informational while open, failing once the next unadopted release is more than 42 days old and naming the newest release at least 7 days old as the target to adopt, not the very latest — with deliberate holds recorded as `dependency_holds` in `.ki.toml` (the runtime as `bun`). The finding for a stale runtime names the target and the hand move: `packageManager` and the `mise.toml` `bun` pin together, which `ki:deps:update` does not do. (standard-engineering.md)
  - _Remediation:_ guarded — Review each available dependency or Bun runtime update and apply the selected versions deliberately, then rerun the audit.
  - _Evidence scope:_ Every available dependency or Bun runtime update and its release notes, compatibility impact, and lockfile change.
  - _Review prompt:_ Should each available update be adopted now without violating repository compatibility or release commitments?
  - _Outcomes:_ adopt; defer; exclusion
  - _Conforming guidance:_ Apply the approved update (for the runtime, bump `packageManager` and the `mise.toml` `bun` pin together), or record a deliberate hold as a `dependency_holds` entry (`"<name> — <reason>"`) under `[skills.ki-engineering]` — a hold is visible for as long as it stands and flagged as stale once the package is current.

## GEN — Generated surfaces

→ [standard](standard-engineering.md)

Managed discovery surfaces carry consistent tool exclusions, and generated output agrees with its normaliser.

- **GEN-1 [M] — Managed discovery surfaces share exclusions** — Known generated or managed discovery surfaces have matching Biome, Knip, and Markdown exclusions, and no legacy `.ki` runtime exclusion remains. (standard-engineering.md)
  - _Remediation:_ diagnostic — Align the Engineering-owned Biome and Knip exclusions deliberately, use ki-authoring for its wholly owned `.rumdl.toml`, remove legacy runtime exclusions, then rerun the audit. Knip may call managed-surface ignore entries unused configuration hints; that expected hint does not override the cross-tool GEN-1 contract.
- **GEN-2 [J] — Generated output matches its normaliser** — Each committed generated path is classified by byte ownership: a repository-owned producer emits its normaliser's fixed point, an externally byte-authoritative copy is excluded with separate drift proof, and an unrepresentable format carries the narrowest recorded exclusion. (standard-engineering.md#49-biomejson--rumdl-config-core)
  - _Evidence scope:_ Committed generated paths, their producers, and the formatter or linter configuration that includes or excludes them.
  - _Review prompt:_ Is each committed generated path classified as repository-owned, externally byte-authoritative, or unrepresentable by its normaliser; does each repository-owned producer emit its normaliser's fixed point so that regenerating and formatting yields no diff; and does each exclusion name external byte authority or genuine representational incompatibility as its reason?
  - _Outcomes:_ conforming; producer emits non-normal form; exclusion unjustified; classification decision required
  - _Conforming guidance:_ Fix a repository-owned producer so it emits the normal form, for example by formatting its output during generation, rather than excluding the path or changing formatter configuration; narrow or justify an exclusion; or record the classification decision the owner must make.

## TURBO — Workspace task graph

→ [standard](standard-engineering.md)

Turborepo adoption, task correspondence, and cache boundaries for Bun workspaces.

- **TURBO-1 [M] — Task-graph adoption** — A repository declaring workspaces has a readable turbo.json with a non-empty task graph. (standard-engineering.md)
  - _Remediation:_ diagnostic — Adopt or repair the Turborepo task graph described by the engineering standard, then rerun the audit.
- **TURBO-2 [M] — Task correspondence** — Every workspace declares the lifecycle scripts it has, build included where it emits output, and configured Turborepo tasks correspond in both directions. (standard-engineering.md)
  - _Remediation:_ diagnostic — Adopt or repair the Turborepo task graph described by the engineering standard, then rerun the audit.
- **TURBO-3 [M] — Cache boundaries** — Remote caching is explicit, local state is ignored, workspace packages stay out of root dependencies, and deployable builds hash their whole workspace. (standard-engineering.md)
  - _Remediation:_ diagnostic — Adopt or repair the Turborepo task graph described by the engineering standard, then rerun the audit.

## DESIGN — Code design

→ [standard](standard-engineering.md)

Comprehension-first modularity and deliberately restrained abstraction.

- **DESIGN-1 [J] — Comprehension-first design** — Code keeps modules cohesive, makes important policies and ordinary control flow clear, and extracts reuse only for a stable shared concept; a shared component or library owns the layout, state and behaviour its consumers have in common, its consumers integrate it through modest configuration and enriching subcomponents, and an interactive product loads what the current view needs and keeps loading, empty and failed states distinct. (standard-engineering.md#42-engineering-principles-and-code-design-language-neutral)
  - _Evidence scope:_ Source modules, their imports and callers, public boundaries, and the corresponding contract tests; for a shared component or library, its public contract and its consumers' actual integrations; for a user-facing surface, a representative flow and any stated measurements.
  - _Review prompt:_ Do module boundaries match domain concerns and reasons to change; can a maintainer follow ordinary control flow and policy from clear names and interfaces; and does each shared abstraction retain the same meaning, lifecycle, and error semantics for every caller? Where a library is used in several places, is each integration mostly minor configuration, supplied data or subcomponents that enrich it, rather than code that duplicates what the library does; does core layout, state or behaviour repeated across those consumers point to a missing shared boundary or extension point in the library, while product-specific composition stays with the product; and do consumers meant to match select the same agreed variants? Where the software has a user-facing surface, does it load what the current view needs, reuse unchanged work, keep unrelated controls usable while content arrives, and treat loading, empty and failed as distinct states that each offer a next action, judged against a representative flow with any unverified limit stated rather than a universal threshold?
  - _Outcomes:_ conforming; gap; exception
  - _Conforming guidance:_ Split a mixed-responsibility module at a domain seam, simplify or name an obscuring abstraction, or retain documented local duplication where it makes the domain clearer. Where consumers repeat core layout, state or behaviour, raise the missing shared boundary or extension point upstream; no duplication count or line threshold decides this, a wrapper is not a fault in itself, and no extra consumer is manufactured to prove a boundary. Measure a representative flow before proposing a performance budget, and give each distinct state its own explanation and next action.
- **DESIGN-2 [M + J] — Module boundaries are stated and enforced** — Boundaries the repository relies on — layer direction, logic-free artifact shells, and the seam its tests exercise — are declared as dependency-cruiser rules, cruised over a graph proved to resolve, and covered by a test, run under Vitest or `bun test`, that proves the checker can still fail; `no-unresolvable` may exempt only served-URL prefixes declared in `[skills.ki-engineering.served_urls]`. (standard-engineering.md#44-repo-shapes--flat-vs-monorepo-core)
  - _Remediation:_ diagnostic — Restore the contained ruleset and isolated checker, fix graph resolution, or wire a native deliberate-crossing proof through the bare `vitest run` or `bun test` entrypoint. Unsupported runner or workspace execution needs a bounded proof adapter; choosing or rewriting architecture is not an automatic repair.
  - _Evidence scope:_ Declared module boundaries, selected `.dependency-cruiser.ts` or `.dependency-cruiser.mjs` rules and the roots they cruise, its resolution and transpiler configuration, the script that runs them, and the test that proves the checker still reports violations.
  - _Review prompt:_ Does every boundary the design depends on have a forbidden rule that a violating import would actually trip, does the cruise cover each root those rules name and resolve the imports they match on, and does a test prove the checker fails on a deliberate violation rather than reporting a clean graph it never read?
  - _Outcomes:_ conforming; gap; exception
  - _Conforming guidance:_ State the missing boundary as a forbidden rule, widen the cruise to the roots its rules name, configure resolution and the transpiler so the graph is real, add the failure-proving test with its module floor, or record why a boundary is a convention this repository deliberately leaves unchecked.
- **DESIGN-3 [J] — Domain views render from data** — Every view of domain entities and their relationships renders them from data, so an add, a move or a removal shows once the documented refresh boundary passes, with no view-code edit, prepared entity layout or manual view regeneration; components receive application state rather than collecting their own sources. (standard-engineering.md#427-domain-views-render-from-data)
  - _Evidence scope:_ Each domain view and its chain: the producer, the canonical stored data or service, the application state, and the component with its layout; the product's documented refresh boundary; and evidence of an add, a move and a removal passing through that chain.
  - _Review prompt:_ For each domain view, can the chain be traced from producer to canonical stored data or service, to application state, to component and layout, with each component receiving application state rather than collecting its own sources? After the documented refresh boundary, do an add, a move and a removal change the entities and relationships the view shows, with no view-code edit, prepared entity layout or manual view regeneration? Does any fixed entity list, or stale snapshot standing in for the data, remain?
  - _Outcomes:_ conforming; gap; not applicable
  - _Conforming guidance:_ Layout algorithms and SVG produced at run time are valid; a fixed entity list or a stale snapshot fails. Record the trace and the add, move and removal evidence for each view: a search for SVG or literal entity names finds candidates but cannot decide compliance. Use not applicable only where the software shows no domain entities or relationships.

## REVIEW — Change-aware consistency review

→ [standard](standard-engineering.md)

Advisory evidence for a focused review of accumulated code changes.

- **REVIEW-1 [M + J] — Change-aware consistency review** — Git trailers may identify the newest usable review boundary, but a reviewer decides whether the change since that boundary warrants a focused consistency review, which judges the actual change against its agreed purpose and keeps its conclusions within the evidence. (standard-engineering.md#43-change-aware-consistency-review)
  - _Remediation:_ diagnostic — Treat unavailable trailer evidence as unavailable, not as a freshness signal; inspect the explicit Git range before deciding whether to record a new review.
  - _Evidence scope:_ The newest usable KI-Consistency-Review trailer block, its exclusive-base-to-result Git range, the stated scope, and the affected source, public surfaces, and contract tests; the agreed brief and accepted changes the range implements, the reference where one exists, and the checks actually run.
  - _Review prompt:_ Does the accumulated change since the explicit boundary warrant a focused review; if it does, do module structure, naming, ownership, duplication, and public-surface treatment remain coherent in the examined range and scope? Does the change stay within the agreed intent, with any extra guarantee or scope change agreed rather than assumed, and with filtering, exclusion or access behaviour following an explicit requirement rather than introduced incidentally? Does each finding compare the actual change with the agreed reference where one exists, state the requested outcome, observed difference, evidence and smallest correction, and separate direct observation from source reasoning and unverified assumption? Were the checks proportionate to the phase and the change, is what was and was not checked stated without a focused check standing for a full pass, and was the evidence gathered without disturbing the user's working environment?
  - _Outcomes:_ not warranted; consistent; follow-up:<canonical-work-item-id>
  - _Conforming guidance:_ Do not record a review when it is not warranted. Bound each conclusion by its evidence: a screenshot establishes no performance claim, and a local finding establishes no system-wide guarantee. When a review completes, put one final Base, Scope, Outcome trailer block on its outcome commit: use consistent, or follow-up:<canonical-work-item-id> and create that ordinary work item.

## TEST — Tests

→ [standard](standard-engineering.md)

Runner-neutral tests and the conditional Vitest coverage profile.

- **TEST-1 [M] — Test capability and Vitest profile** — Test-capable repos expose bare `test`; a recognised root Vitest config requires the canonical test, coverage, and watch scripts, where `test` may only be `vitest run` or the vendored packages’ verify steps and then `vitest run`, while no capability is not applicable. (standard-engineering.md)
  - _Remediation:_ diagnostic — Align the test runner or Vitest coverage configuration with the declared test capability, then rerun the audit.
- **TEST-2 [M] — Vitest coverage thresholds** — Under the Vitest profile, coverage thresholds are exactly 100% for lines, functions, branches, and statements. (standard-engineering.md)
  - _Remediation:_ diagnostic — Align the test runner or Vitest coverage configuration with the declared test capability, then rerun the audit.
- **TEST-3 [M] — Vitest test-source exclusion** — Under the Vitest profile, coverage excludes `src/**/*.test.ts`. (standard-engineering.md)
  - _Remediation:_ diagnostic — Align the test runner or Vitest coverage configuration with the declared test capability, then rerun the audit.
- **TEST-4 [M] — Vitest report output and workspace scoping** — Under the Vitest profile, coverage writes to reports/coverage and monorepos keep reports and test globs inside the owning workspace. (standard-engineering.md)
  - _Remediation:_ diagnostic — Align the test runner or Vitest coverage configuration with the declared test capability, then rerun the audit.
- **TEST-5 [M] — Vitest coverage command passes** — Under the Vitest profile, `bun run test:coverage` exits clean when the companion script exists. (standard-engineering.md)
  - _Remediation:_ diagnostic — Align the test runner or Vitest coverage configuration with the declared test capability, then rerun the audit.
- **TEST-6 [J] — Tests are placed as the profile sets and genuinely complete** — Under the Vitest profile, test files sit in the profile-set `src/**/*.test.ts` layout and the coverage evidence genuinely reaches the 100% bar through supported interfaces. (standard-engineering.md)
  - _Evidence scope:_ The Vitest test files, covered source files, and coverage evidence.
  - _Review prompt:_ Are test files where the profile puts them, and does coverage reached through supported interfaces substantiate the 100% claim?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Move or strengthen the tests, record a named Gap, or record an explicit capability exclusion.
- **TEST-7 [J] — Tests enter at significant boundaries** — Tests enter at architecturally significant boundaries (a supported API, CLI, package export, service interface, or documented module boundary), no export or seam exists only for a test, and coverage evidence starts from supported observable behaviour: reachable paths are proven through their public boundary, unreachable paths are removed or refactored away, any remaining annotation names its reason at the line, and fault injection stays at a documented interface boundary. (standard-engineering.md#410-testing-capability-the-repo-ships-tests)
  - _Evidence scope:_ The supported public contract, covered implementation paths, tests, exports and seams the tests use, and any documented interface-level fault injection.
  - _Review prompt:_ Do the tests enter at significant boundaries rather than internal units; does any export or seam exist only so a test can reach it; are the thresholds met through supported interfaces rather than by testing internals; does each reachable path have evidence through the nearest supported public boundary, with unsupported paths removed or refactored away rather than preserved for coverage; does every `/* v8 ignore */` name a reason no fixture could defeat rather than standing in for a test nobody wrote; and is any fault injection a documented interface failure that cannot be exercised deterministically through that boundary?
  - _Outcomes:_ conforming; gap; exception
  - _Conforming guidance:_ Move an internal-unit test up to the nearest supported boundary, remove an export or seam that exists only for a test, add or strengthen an observable-contract case, remove or refactor away unsupported unreachable code, replace an unexplained annotation with one that names its reason, or document why a necessary interface-level fault injection cannot be exercised through the ordinary public entrypoint.
- **TEST-8 [J] — Browser-launching code cleans up its headless browser** — Any test, script or tool that starts a headless browser uses a throwaway profile, records its pid, closes it in finally or afterAll and on exit and signals, ties it to its parent and deletes the profile, and a test proves no process or profile is left after the suite. (standard-engineering.md#426-the-users-working-environment, standard-engineering.md#410-testing-capability-the-repo-ships-tests)
  - _Evidence scope:_ Code that launches a browser: search for `--headless`, `puppeteer`, `playwright`, `chrome-launcher`, `remote-debugging` and spawns of Chrome, Chromium or Firefox, with each launcher, its cleanup paths and the suite’s no-leftover test.
  - _Review prompt:_ Does each launcher use a throwaway profile, record the pid, close in a finally or afterAll and on exit, SIGINT and SIGTERM, die with its parent rather than run detached, and delete its profile? Does a test or final step prove no browser process or profile is left after the suite, including after a failing test? On a shared workstation, does the suite run serial and headless under the shared lock (`lockf /tmp/<machine>-browser.lock`), with screenshots taken only through the shared Obscura browser?
  - _Outcomes:_ conforming; missing cleanup path; detached or no pid; no leftover test; not serial or not under the lock
  - _Conforming guidance:_ Add the missing cleanup path, launch the browser tied to its parent, record the pid, and add a test that fails when a process or profile remains. Run the suite serially under the shared lock. The housekeepers’ 30-minute reaper is a safety net, not the fix.
- **TEST-9 [J] — Tests are isolated from the real home and runtime state** — Tests run against a temporary home and fixtures they create and pass in, never the real home folder, agent state such as `~/.claude` or `~/.codex`, editor storage or any other live store, and the suite clears inherited runtime environment variables such as `CLAUDECODE`, `CLAUDE_CONFIG_DIR` and `CODEX_HOME` before each test and restores them after. (standard-engineering.md#410-testing-capability-the-repo-ships-tests)
  - _Evidence scope:_ Tests and their helpers that read or write a home, agent state or editor storage (search for `homedir`, `HOME`, `~/.claude`, `~/.codex` and `workspaceStorage`), and the test preload or setup that handles inherited environment variables.
  - _Review prompt:_ Does every test that touches a home or agent store use a temporary home and fixtures it creates and passes in, never the real home or a live store? Does the suite, ideally in one preload, clear the runtime environment variables it inherits, such as `CLAUDECODE`, `CLAUDE_CONFIG_DIR`, `CLAUDE_CODE_DISABLE_AUTO_MEMORY` and `CODEX_HOME`, before each test and restore them after, so a run inside an agent session behaves as it does in CI?
  - _Outcomes:_ conforming; touches the real home; inherits runtime variables
  - _Conforming guidance:_ Point the test at a temporary home it creates and passes in, and clear and restore the inherited runtime variables once in the suite’s preload or setup rather than in each test file.

## BUILD — Compiled builds

→ [standard](standard-engineering.md)

The conditional compiled-TypeScript profile and CLI executable bit.

- **BUILD-1 [M] — Compiled-build shape** — `build` is `tsc -p tsconfig.build.json` (optionally with CLI chmod), `files` includes the scoped `dist`, and repos without compiled build are not applicable. (standard-engineering.md)
  - _Remediation:_ diagnostic — Align the compiled-build configuration and package surface with the declared build capability, then rerun the audit.
- **BUILD-2 [M] — Build TypeScript configuration** — `tsconfig.build.json` extends the base with the required emit, declaration, output, import, index-access, and test-exclusion settings. (standard-engineering.md)
  - _Remediation:_ diagnostic — Align the compiled-build configuration and package surface with the declared build capability, then rerun the audit.
- **BUILD-3 [M] — Compiled shared TypeScript base** — Compiled repos set the richer shared TypeScript base: es2024 target, verbatimModuleSyntax, and noUnusedLocals. (standard-engineering.md)
  - _Remediation:_ diagnostic — Align the compiled-build configuration and package surface with the declared build capability, then rerun the audit.
- **BUILD-4 [M] — CLI chmod iff rule** — `build` chmods `dist/cli/cli.js` iff `src/cli/` exists and chmods no other path. (standard-engineering.md)
  - _Remediation:_ diagnostic — Align the compiled-build configuration and package surface with the declared build capability, then rerun the audit.

## ENV — Environment configuration

→ [standard](standard-engineering.md)

Environment templates, development-mode confinement, and portable paths.

- **ENV-1 [M] — Environment example template** — Environment-capable repos commit an `.env*.example` template; no environment capability is not applicable. (standard-engineering.md)
  - _Remediation:_ diagnostic — Add an appropriately redacted environment example template for the declared capability, then rerun the audit.
- **ENV-2 [M] — Development NODE_ENV confinement** — `NODE_ENV=development` appears only in dev or inspect scripts, never start, build, or test. (standard-engineering.md)
  - _Remediation:_ diagnostic — Confine `NODE_ENV=development` to development or inspection scripts, then rerun the audit.
- **ENV-3 [J] — Real environment files are protected** — Real non-example `.env.*` files are protected by the root `.gitignore` and the loader has the Node parity call. (standard-engineering.md)
  - _Evidence scope:_ Real environment files and every loader that reads them.
  - _Review prompt:_ Are real environment files ignored and is the loader Node-parity-safe?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Protect the files and loader, record a named Gap, or record an explicit capability exclusion.
- **ENV-4 [J] — XDG paths are honoured** — Config, data, cache, and state paths honour the matching `$XDG_*` variable before falling back to the specification default. (standard-engineering.md)
  - _Evidence scope:_ All repository-owned config, data, cache, and state path resolution.
  - _Review prompt:_ Do config, data, cache, and state paths honour the appropriate XDG environment variable?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Use the matching XDG variable before its specification default, record a named Gap, or record an explicit exclusion.
- **ENV-5 [M] — Real environment files are never tracked** — Git tracks no real `.env` or `.env.<name>` file at any depth, examples and samples excepted, whatever the capability; where the repository reads environment config, by a tracked `.env*.example` at any depth or `process.loadEnvFile`, the root `.gitignore` covers `.env` and `.env.local`, warning when it does not. (standard-engineering.md)
  - _Remediation:_ diagnostic — Untrack each real environment file with `git rm --cached`, rotating any secret it held, keep a redacted `.env*.example` template in its place, and cover real files in the root `.gitignore`; then rerun the audit.

## TOML — Engineering configuration

→ [standard](standard-engineering.md)

The repository selector and validate-down configuration boundary.

- **TOML-1 [M] — Engineering selector table** — A `[skills.ki-engineering]` table is present. (standard-engineering.md)
  - _Remediation:_ automatic
- **TOML-2 [M] — Engineering configuration validates down** — Every key under `[skills.ki-engineering]` is known to the checker, and each `[skills.ki-engineering.served_urls]` entry is a root-anchored URL prefix with a reason; an unknown key or malformed entry is drift. (standard-engineering.md)
  - _Remediation:_ diagnostic — Remove or correct the unknown engineering configuration key, then rerun the audit.
- **TOML-3 [M] — Engineering check records validate** — Every optional `[skills.ki-engineering.checks]` entry names a known mechanical rubric ID and has a boolean value; entries remain diagnostic records, not audit waivers, except `DESIGN-2 = false`, which exempts the boundary checker. (standard-engineering.md)
  - _Remediation:_ diagnostic — Remove or correct the check-record key or value; retain any exception rationale in the repository change record, then rerun the audit.
