---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-27T19:45:00Z
ki-status: in force
---

# The Knowledge Islands engineering standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Scope and layers](#41-scope-and-layers)
  - [4.2 Engineering principles and code design (language-neutral)](#42-engineering-principles-and-code-design-language-neutral)
    - [4.2.1 Agreed intent and explicit data handling](#421-agreed-intent-and-explicit-data-handling)
    - [4.2.2 Code structure](#422-code-structure)
    - [4.2.3 Shared components and library boundaries](#423-shared-components-and-library-boundaries)
    - [4.2.4 A useful product, basics first](#424-a-useful-product-basics-first)
    - [4.2.5 Small increments and proportionate verification](#425-small-increments-and-proportionate-verification)
    - [4.2.6 The user's working environment](#426-the-users-working-environment)
    - [4.2.7 Domain views render from data](#427-domain-views-render-from-data)
    - [4.2.8 Portable shell commands](#428-portable-shell-commands)
    - [4.2.9 Delivery on landing](#429-delivery-on-landing)
    - [4.2.10 Browser admin on agreed sites](#4210-browser-admin-on-agreed-sites)
  - [4.3 Change-aware consistency review](#43-change-aware-consistency-review)
  - [4.4 Repo shapes — flat vs monorepo (core)](#44-repo-shapes--flat-vs-monorepo-core)
    - [4.4.1 Mechanical boundary evidence](#441-mechanical-boundary-evidence)
  - [4.5 package.json & toolchain pinning (core)](#45-packagejson--toolchain-pinning-core)
    - [4.5.1 The coverage manifest — every key is driven by an owning skill (core)](#451-the-coverage-manifest--every-key-is-driven-by-an-owning-skill-core)
    - [4.5.2 Common local Git hooks](#452-common-local-git-hooks)
    - [4.5.3 CI workflow](#453-ci-workflow)
    - [4.5.4 Clean-end-state cutovers](#454-clean-end-state-cutovers)
    - [4.5.5 Connection-critical rollouts](#455-connection-critical-rollouts)
    - [4.5.6 Dependency freshness — leading edge (core)](#456-dependency-freshness--leading-edge-core)
  - [4.6 The governed script surface (core)](#46-the-governed-script-surface-core)
    - [4.6.1 Script ownership namespaces (core)](#461-script-ownership-namespaces-core)
    - [4.6.2 Native governance commands](#462-native-governance-commands)
    - [4.6.3 Code tools run inside the registered `ki-engineering` rubric](#463-code-tools-run-inside-the-registered-ki-engineering-rubric)
  - [4.7 Bun vs Node (core)](#47-bun-vs-node-core)
  - [4.8 tsconfig.json (core + profiled)](#48-tsconfigjson-core--profiled)
  - [4.9 biome.json & rumdl config (core)](#49-biomejson--rumdl-config-core)
  - [4.10 Testing (capability: the repo ships tests)](#410-testing-capability-the-repo-ships-tests)
  - [4.11 Compiled build & CLI (capability: the repo compiles to `dist/`)](#411-compiled-build--cli-capability-the-repo-compiles-to-dist)
  - [4.12 .env discipline (capability: the repo reads env config)](#412-env-discipline-capability-the-repo-reads-env-config)
    - [4.12.1 XDG Base Directory paths (capability: the repo resolves a config/data/cache/state directory on the host)](#4121-xdg-base-directory-paths-capability-the-repo-resolves-a-configdatacachestate-directory-on-the-host)
  - [4.13 `.ki.toml` — `[skills.ki-engineering]` (core)](#413-kitoml--skillski-engineering-core)
- [5. Reference](#5-reference)
  - [5.1 The boundary checker's resolution settings](#51-the-boundary-checkers-resolution-settings)
  - [5.2 The boundary checker's install root](#52-the-boundary-checkers-install-root)
  - [5.3 What each workspace declares for Turborepo](#53-what-each-workspace-declares-for-turborepo)
  - [5.4 The Turborepo checks](#54-the-turborepo-checks)
  - [5.5 How DESIGN-2 proves a boundary checker](#55-how-design-2-proves-a-boundary-checker)
  - [5.6 The declared toolchain and the lint-staged block](#56-the-declared-toolchain-and-the-lint-staged-block)
  - [5.7 The hook frame and lines](#57-the-hook-frame-and-lines)
  - [5.8 The released `ki` pin](#58-the-released-ki-pin)
  - [5.9 The compiled-TypeScript base](#59-the-compiled-typescript-base)
  - [5.10 The Biome and Knip values](#510-the-biome-and-knip-values)

## 1. Introduction

This standard says how Knowledge Islands builds software, in two parts. The first is a set of **engineering principles** (§4.2 and §4.3). They are independent of language, framework, product, repository and deployment environment, and they guide how any software is shaped, reviewed and verified. The second is the **TypeScript/Bun toolchain profile** (§4.4 to §4.13), the shared toolchain every Knowledge Islands TypeScript/Bun repository conforms to. It is the common layer the artifact-type skills ([`ki-repo-mcp`](../../ki-repo-mcp/SKILL.md), and future ones) build on rather than restate. Accepting the principles never imposes the profile. The standard is the build and test twin of [`ki-authoring`](../../../keystone/ki-authoring/SKILL.md): that skill owns how we write, and this one owns how we build, lint, and test.

This file is the **normative, quotable** standard. The checkable items and their native mechanical execution live in [the canonical catalogue](../scripts/rubric/items/index.ts); [the rubric](rubric.md) is its readable generated publication. The model for turning this (or any) standard into an executable rubric is `ki-skills`' [rubric-authoring standard](../../../keystone/ki-skills/references/standard-rubric-authoring.md).

Sections 1 to 4 say what each rule requires and why. The precise material that tools read and people only look up, the boundary checker's settings and its mechanical proof, the Turborepo checks, the declared toolchain, the hook frame, the released `ki` pin, and the shared configuration values, is in [section 5](#5-reference), and the rules point to it where they need it.

ADR: [ADR-KI-HARNESS-008](../../../../docs/decisions/ADR-KI-HARNESS-008-engineering-principles.md)

The sources behind it are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

The language-neutral engineering principles, and the common engineering layer of every Knowledge Islands TypeScript/Bun repository that carries a `[skills.ki-engineering]` table in its `.ki.toml`.

### 2.1 In scope

- The language-neutral engineering principles: agreed intent and explicit data handling, code structure, shared components and library boundaries, a useful product with the basics first, small increments, proportionate verification, the user's working environment, and the change-aware consistency review.
- The core every governed repository meets: repository shape, `package.json` and toolchain pinning, the governed script surface, Bun and Node, `tsconfig.json`, and the Biome, rumdl and Knip configuration.
- The capability conditionals: testing, the compiled build and CLI, and `.env` and XDG path discipline.
- The `[skills.ki-engineering]` table in `.ki.toml`.

[Back to contents](#contents)

### 2.2 Out of scope

- Rules meaningful only for one artifact type, which live in that artifact's skill, such as `ki-repo-mcp`.
- The choices made for a particular piece of work: performance budgets, supported devices and dimensions, delivery channels, verification cadence and rollout. They are recorded with that work, not in this reusable text.
- How we write, and the Markdown configuration's content: `ki-authoring`, which owns `.rumdl.toml` and `.editorconfig` wholly (scaffold, drift check and overwrite on drift); this skill neither scaffolds nor content-checks either.
- Whether the commit hooks exist and match their canonical text, and the `.ki.toml` table-per-skill contract: [`ki-repo`](../../../keystone/ki-repo/SKILL.md); the commit-message vocabulary: [`ki-git`](../../ki-git/SKILL.md).

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Engineering principles** | The language-neutral judgement guidance on how software is built, reviewed and verified, binding on no particular language or toolchain. **Standard:** this one, [4.2](#42-engineering-principles-and-code-design-language-neutral) |
| **Toolchain profile** | The TypeScript/Bun core and capability conditionals, applying only to a repository that declares `[skills.ki-engineering]`. **Standard:** this one, [4.1](#41-scope-and-layers) |
| **Core** | The baseline every governed repository meets unconditionally. **Standard:** this one, [4.1](#41-scope-and-layers) |
| **Capability conditional** | A common rule that fires only when a repository opts into a capability, detected by a marker in the repository. **Standard:** this one, [4.1](#41-scope-and-layers) |
| **Flat shape** | A repository with no `workspaces` key in its `package.json`: one package rooted at the repository. **Standard:** this one, [4.4](#44-repo-shapes--flat-vs-monorepo-core) |
| **Monorepo shape** | A repository whose `package.json` carries a `workspaces` array, its workspaces grouped by ownership. **Standard:** this one, [4.4](#44-repo-shapes--flat-vs-monorepo-core) |
| **Boundary checker** | The dependency-cruiser ruleset and cruise that reject an import crossing a stated dependency direction. **Standard:** this one, [4.4](#44-repo-shapes--flat-vs-monorepo-core) |
| **Release age** | The 7 days a dependency release must be old before Bun installs it, set as `minimumReleaseAge` in `bunfig.toml`. **Standard:** this one, [4.5.6](#456-dependency-freshness--leading-edge-core) |
| **Adoption window** | The 28 days a repository has to adopt a newer dependency release, counted from the first release it has not adopted. **Standard:** this one, [4.5.6](#456-dependency-freshness--leading-edge-core) |
| **Governed script surface** | The root `package.json` scripts, each a bare lifecycle idiom, a capability-owned `ki:` name or a repository-owned `self:` name. **Standard:** this one, [4.6](#46-the-governed-script-surface-core) |

[Back to contents](#contents)

## 4. Rules

The rules: scope and layers, then the language-neutral engineering principles and consistency review, then the TypeScript/Bun toolchain profile's core and capability conditionals.

### 4.1 Scope and layers

The engineering principles in §4.2 and §4.3 are language-neutral guidance for any software, whatever its language or toolchain. The toolchain profile applies to any repo carrying a `[skills.ki-engineering]` table in its `.ki.toml` (§4.13); a repository built with another language or toolchain follows the principles without taking on the profile. The active repository set is discovered from the current configured collection during REFRESH; it is supporting evidence rather than a normative count. The standard is split into:

- **Engineering principles** — language-neutral, judgement-led standards for intent, data handling, code structure, shared components, product usefulness, delivery, verification and review that preserve comprehension (§4.2, §4.3 and the test-design paragraphs of §4.10).
- **Core** — the toolchain profile's baseline every such repo MUST meet, unconditionally (§4.5–§4.9).
- **Capability conditionals** — the toolchain profile's common rules that fire only when the repo opts into a capability, detected by a marker in the repo (§4.10–§4.12). A repo with no tests is not required to have a test script; a repo that ships tests exposes them through the bare `test` idiom. Vitest is recommended, not mandated; when a repo selects it by carrying `vitest.config.*`, the canonical Vitest scripts and 100% coverage rules apply in full.

**Artifact-specific rules are NOT here.** Anything meaningful only for one artifact type — the MCP coverage-exclude list, `bin → dist/mcp-server/index.js`, `ki:server:mcp:*` scripts, `exports` per `main/<concern>` — lives in that artifact's skill (e.g. `ki-repo-mcp`). A repository is fully audited when `ki repo audit` resolves every declared compatible operation from the verified active installed collection. Coverage selects this standard alongside each applicable artifact standard; a declared `ki-depends-on` edge instead makes one capability an executable prerequisite of another.

The capability markers, and what each unlocks:

| Capability | Marker in the repo | Adds (this standard) |
| --- | --- | --- |
| Tests | `vitest.config.*` present, or a `test` script | §4.10 — bare entrypoint; strict Vitest profile when configured |
| Compiled build | `tsconfig.build.json` present, or `build` is a `tsc` invocation | §4.11 — `build`/`files`/`tsconfig.build.json` |
| Env config | `.env*.example` present, or `process.loadEnvFile` used | §4.12 — `.env` discipline + `NODE_ENV`-in-dev |
| CLI binary | `src/cli/` present | §4.11 — `build` chmods `dist/cli/cli.js` |

[Back to contents](#contents)

### 4.2 Engineering principles and code design (language-neutral)

Software is built to agreed intent and maintained for correct change, not merely compact implementation. These principles are independent of language, framework, product, repository and deployment environment. They are judgement standards: they guide shaping and review rather than prescribing a directory layout, a mechanical threshold or a toolchain. `DESIGN-1`, `DESIGN-3` and `REVIEW-1` carry them into the rubric as review prompts.

Performance budgets, supported devices and dimensions, delivery channels and verification cadence are chosen for each piece of work and recorded with it, not here. Only an accepted, exact contract becomes a mechanical check, with its applicability declared; everything else stays an explicit review prompt. Adopting these principles schedules no check, adds no release gate and approves no other proposed standard, and conform never rewrites architecture, adds policy behaviour or schedules tests to satisfy them.

[Back to contents](#contents)

#### 4.2.1 Agreed intent and explicit data handling

- **Build to agreed intent.** Trace each requirement to the agreed brief and record its source. Distinguish requirements, implementation decisions and proposals. Engineering judgement chooses a proportionate implementation within that intent; an additional guarantee or a material change of scope needs agreement, and a review finding does not create a requirement by itself. When direction changes, withdraw the rules it supersedes.
- **Read why a setting exists before judging it.** Before treating a flag, option or configured value as deliberate, or as drift to remove, read the comments beside it and its history (`git blame`, or `git log -L` for a moved line): the introducing commit usually says why, and an unexplained setting is a question for its owner, not a rule to preserve or a mistake to undo.
- **Make data handling explicit.** Read the sources the task needs and preserve their meaning. Filtering, exclusion, access restriction and other policy behaviour follow explicit requirements; they are never introduced incidentally through implementation or review. A filter the user selects expresses the user's current task, not a standing policy.

[Back to contents](#contents)

#### 4.2.2 Code structure

- **Keep modules cohesive.** Organise a module around one domain concern and split it when unrelated responsibilities, callers, or reasons to change accumulate. Prefer a small explicit seam between domains over a catch-all utility or coordinator. Do not split a coherent flow merely to meet a file-length target.
- **Optimise for comprehension.** Names, module boundaries, data flow, and control flow SHOULD let a maintainer locate the responsible concern and follow the ordinary case without reconstructing hidden abstractions. Make important policies explicit at their boundary; use types and narrow interfaces to reveal, rather than conceal, the contract.
- **Prefer clarity to maximal DRY.** Extract shared code only when it represents a stable concept with the same meaning, lifecycle, and error semantics for every caller. Local, well-named duplication is preferable when an abstraction would hide domain vocabulary, couple unrelated flows, or force conditional behaviour into a generic helper.
- **Extract a format reader at its second caller.** A parser's input space is defined by its format, not by its callers, so a second caller is the first independent test of whether it implements the format or only the subset the first caller produced. A copy keeps the untested subset, and a fix reaches only one copy. This is a correctness reason specific to readers of a shared format, not a lower threshold for abstraction in general; see [a format reader extracted at its second caller](exemplars.md#a-format-reader-extracted-at-its-second-caller-code-design).
- **Verify names before recording them.** Before writing a runtime flag, environment variable or option name into a durable artefact, confirm that it exists in the installed binary or its source, and say whether its effect is verified or only inferred from the name.
- **Generate deterministically.** A generator whose output is committed SHOULD be deterministic over unchanged input, carrying no clock, random seed, unsorted iteration or absolute path into its bytes, and SHOULD prove it by comparing digests of two runs over the same input. This is review guidance, not a rubric criterion.

Tests remain part of this design discipline: they enter at the architecturally significant boundaries, and coverage is evidence only when it begins at a supported API, CLI, or other observable contract boundary (§4.10). Exporting an internal helper only for a test is an implementation-only seam. A test seam MAY model a documented interface failure that cannot be reproduced deterministically through that boundary, but it MUST NOT become an implementation-only substitute for it.

[Back to contents](#contents)

#### 4.2.3 Shared components and library boundaries

- **Common code owns shared structure and interaction.** A shared component or library owns the layout, geometry, states and behaviour its consumers have in common. Product content, vocabulary and identity enter through documented models, callbacks, tokens and slots.
- **Configuration is part of the design.** Consumers meant to match select the same agreed variants; importing the same component is not enough. Keep themes reskinnable, and raise a missing extension point upstream rather than working around it in one consumer.
- **Shared data has one validator.** Data that several consumers read has one versioned, executable validator with fixture cases, kept in the repository that owns the data and run by every consumer. A consumer never checks shared data its own way; a check it needs is added to the shared validator.
- **Judge a library at its consumer boundary.** Where a library has several consumers, inspect their actual integrations. Each integration should be mostly modest configuration, supplied data and small subcomponents that enrich the shared capability, not code that duplicates what the library does. Core layout, state or behaviour repeated across consumers is evidence of a missing shared boundary or extension point in the library. Product-specific composition stays with the product. This is a qualitative judgement: no duplication count or line threshold decides it, a wrapper is not a fault in itself, and no extra consumer is manufactured to prove a boundary.

[Back to contents](#contents)

#### 4.2.4 A useful product, basics first

- **Make the product useful quickly.** Load what the current view needs and reuse unchanged work. Measure representative cold load, content readiness and navigation before proposing a performance budget; no universal latency threshold applies. Loading, empty and failed are different states: each explains what is happening and offers the appropriate next action. Unrelated controls stay stable and usable while content arrives.
- **Get the basics right before adding features.** Establish clear navigation, working controls, legibility, coherent layout and acceptable performance first, working from the surrounding frame inward. Supported devices and dimensions come from the product's brief, never from a universal assumption.

These apply where the software has a user-facing surface, and are judged against representative flows and stated measurements, with any unverified limit said plainly.

[Back to contents](#contents)

#### 4.2.5 Small increments and proportionate verification

- **Deliver small, useful increments.** Build early and ship often through the agreed delivery channel. Keep each change coherent and independently useful. Reuse unchanged build artefacts where practical rather than rebuilding the same candidate for each activity. Report what is usable and what remains.
- **Keep verification proportionate.** Match checks to the phase of work, the change and its consequences: a short feedback loop while iterating, and broader checks at an agreed cadence or for a clearly identified need. Do not automatically repeat a full suite for every small change. State what was and was not checked; a focused check is not a full pass.
- **Run the changed layer's checks.** At the per-change tier only the checks of the layer a change touches run; the baseline and release tiers call for the broader set, which `ki-delegation`'s [check tiers](../../../agentic-ecosystems/ki-delegation/references/standard-background-runs.md#45-prompt-shape) name. The checks that guard legal text or figures, privacy and the installer always run when their code changes. A check report names only failures and skipped checks, never a passing one.
- **Prove existing local tooling first.** Link an isolated checkout to the primary checkout's installed dependencies rather than installing, call a verified binary rather than a launcher that can fetch packages, and prove setup on one target before broad verification.
- **Derive literals before asserting preservation.** Derive exact literals from the current file, and check a diff range's direction, before asserting that something is preserved.
- **Push only a green suite**. This sets what "its gates passed" means in the estate push rule of `ki-git` §4.3.1 for a code repository. Nobody, person or agent, pushes to the main branch with a red suite. Before every push they run, uncached and against the merged result, the repository's local gate: its type-check where it has one (each affected workspace in a monorepo) and the suites whose inputs the pushed commits touch, or the whole suite where that cannot be shown; a repository with neither runs its audit. A failure the pushed commits did not cause, shown by the same failure on the main branch before them, is reported and does not block the push, but it is never accepted as normal: whoever finds it fixes it or hands it to its owner, and the owner clears it promptly. An intermittent test is fixed or quarantined with its reason beside it, never retried until green. A failure that cannot be fixed is reported to the owner with its output, and the commits stay local and are named in the pending handoff. A pre-push hook running the same gate meets this rule, and CI on the main branch stays the authority.

The testing capability (§4.10) governs how a suite is exposed and what its evidence must prove, not how often it runs.

[Back to contents](#contents)

#### 4.2.6 The user's working environment

Evidence gathering and automation leave the user's active session undisturbed. Use unobtrusive capture methods; do not steal focus, open extra visible applications, restart software or interrupt work merely to collect evidence. Installation and restart follow the policy agreed for the work. No screenshot or process-monitoring framework is required by this principle.

**No run disturbs the owner's screen.** On every machine the owner uses, except within a driver-machine session the owner starts himself under the rules below, no run launches, activates, raises, focuses, switches to or restarts a native app, a development or build instance, an overlay or a visible browser window, and none takes a native screen capture, for any reason, a request for a screenshot included. The owner's own installed apps are never closed or restarted by a run, apart from the machine housekeeper's restart of an app that the installation policy agreed for the work names; any other app that is open is never quit or restarted except on the owner's word, and a closed one is upgraded so that its next start is the latest. Screenshots come only from a detached or headless method, on fictional fixtures, that has first been verified never to show or focus a window. Until such a method is verified, a run uses the existing evidence and the source and keeps building, and a missing screenshot never blocks the next change. A run that finds it has opened a window stops it at once, by the process id it recorded, and reports it. Every brief for a run that builds, checks or captures a screen carries this rule in its own words, so that no fresh or delegated run reads a screenshot request as an exception.

The exception is a specific bug or issue, recorded in the work record, that headless tests have been tried on and cannot see, such as the Electron drag-region flicker, in a session the owner starts at the driver machine himself. It is never a bot's: no bot ever touches the owner's screen, and a bot takes its screenshots and does its page work through the shared headless browser set out below. In such a session an agent may run the real app, drive it with a real pointer and take screenshots or a screen recording, on the designated driver machine only, with the driver running there: never on any other machine, the owner's workstation above all, even while the user is away from it. Before a session the machine housekeeper installs the build under test there, normally the latest build, under the installation policy agreed for the work and only while the driver machine passes the idle check below, and the agent confirms the installed version before starting. A session lasts at most five minutes, counted from the driver's first input. The idle guard and the five-minute limit apply to every session, and no instruction waives either. Terra runs macOS, so the guard runs as follows; if that changes, use an equivalent, and where none exists the exception does not apply.

- **Before a session.** Read the driver machine's input idle time (`HIDIdleTime` from `ioreg -c IOHIDSystem`, in nanoseconds) and start only once it is over five minutes. A statement that the user is away does not shorten that wait. The driver's own input resets the idle time, so consecutive sessions are at least five minutes apart. A locked, asleep or logged-out screen is not unlocked: stop and report.
- **During a session.** The guard lives in the driving process, which stops itself on any detected input and when five minutes have passed since its first input; the agent's own turn is not the guard. The agent's own input resets the idle time, so the driver notes when it last sent input and reads the idle time at least once a second, including during waits, drags and recordings. An idle time shorter than the time since the driver's own last input means a person may be at the machine.
- **On interruption or the time limit.** Release any mouse button and modifier key held, stop the driver, send no further input and clean up only by process and file, never through the screen. Report the session as interrupted or timed out.
- **Before reporting done.** Note the process of everything the agent starts (the driver, the app, any recorder or keep-awake hold) and confirm by that process that each has exited. A session still going is not finished.
- **Afterwards.** The agent quits only what it started, changes no setting, permission or account without approval, restores the app's own data and moves its captures off the machine once they are filed as evidence.
- **Proof.** Before the first session on the driver machine, and after any change to the driver or the machine's operating system, show that the guard ignores the driver's own input and stops on a real touch, and record that in the work record.

**No headless browser is left running.** This holds for any test, script or tool that starts a headless browser (Chrome, Chromium, Firefox, Playwright, Puppeteer or a DevTools Protocol client), and 4.10 applies it to tests. The launcher (1) uses a throwaway profile directory, made for that launch; (2) records the browser's process id when it starts; (3) closes the browser in a `finally`, or in `afterAll` for a suite, and also on process exit and on `SIGINT` and `SIGTERM`, so that a failed or interrupted run leaves nothing behind; (4) arranges for the browser to die with its parent, by launching it in the parent's process group or over a pipe the parent holds, never detached; and (5) deletes the profile. Before reporting a run done, check that none of your own is left. As a safety net only, and not a reason to skip the above, the machine housekeepers end headless browsers orphaned to launchd for more than 30 minutes at each housekeeping pass (each housekeeper's reaper script lives in its own bot setup) and tell the owner by profile prefix. Why: 96 orphaned headless Chromes from one app's tests, about 55 GB, ran a workstation out of memory, because the profile was made at launch and closed only by a `close()` that a failed or interrupted test never reached.

**Throwaway app copies are few and closed cleanly.** A run that starts a throwaway copy of an app on a shared workstation, such as an Electron build, a headless browser or a fixture server, starts at most 10 such copies in any one night across all bots, one at a time, and closes each through its own quit or close call, then waits for it to exit. A force-kill (`SIGKILL` or `SIGSTOP`) is used only when a copy has not exited within 30 seconds, and only on the exact process id the run recorded when it started the copy; no kill, `pkill` or `killall` by name, profile or other pattern. A run that cannot close a copy cleanly stops and reports rather than starting another. A repository's own test suite or land gate is not counted: the headless browsers it starts and closes in its own teardown, run serially under the shared browser lock, are its own business, and the clean-up of what a run made, under `ki-delegation`'s [tidy rule](../../../agentic-ecosystems/ki-delegation/references/standard-background-runs.md#418-tidy-what-the-run-made), keeps their folders in check. Why: copies force-closed in bulk left a workstation's Dock and desktop background undrawn.

**Browsers on a shared workstation run one at a time, and screenshots use the shared browser.** Screenshots for checks go only through the one shared headless browser, the Obscura MCP (`browser_*` tools): one page at a time, closed when done. A browser test suite or gallery render may run on a shared workstation only headless, one run at a time across all bots, serial (Playwright `--workers=1` or the runner's equivalent), wrapped in the shared lock so runs queue instead of overlapping, as `/usr/bin/lockf -k /tmp/<machine>-browser.lock <test command>`, with every browser closed when the run ends. A long or heavy browser suite, or a large screenshot run, goes to the machine set aside for heavy work. No bot launches a browser of its own for a screenshot. The rule above on closing headless browsers governs how each is closed. Why: around twenty bot-launched Chromes for screenshots took the workstation's load to about 220 and kept the Dock redrawing; the harm was many at once.

[Back to contents](#contents)

#### 4.2.7 Domain views render from data

Where an application shows domain entities and their relationships, such as territories and the bots that work in them, each view renders that content from data. Adding, moving or removing an entity shows in every view once the documented refresh boundary passes, such as a reload, a poll or a pushed update, without anyone editing view code or a drawing, preparing an entity layout or regenerating a view by hand.

- **Trace each view to its source.** For each domain view, follow the chain from the producer, through the canonical stored data or service and the application state, to the component and its layout. Components receive application state rather than collecting their own sources.
- **Prove it with a change.** An add, a move and a removal, after the documented refresh boundary, change the entities and relationships the view shows, with no view-code edit, prepared entity layout or manual view regeneration.
- **Draw from data, not for it.** Layout algorithms and SVG produced at run time are valid. A fixed list of entities, or a stale snapshot standing in for the data, fails.
- **Decide by judgement and evidence.** Compliance is a review judgement resting on the trace and the change. A search for SVG or for literal entity names finds candidates, but cannot decide compliance.

`DESIGN-3` carries this principle into the rubric as a review prompt.

[Back to contents](#contents)

#### 4.2.8 Portable shell commands

A command that may run on both macOS and Linux uses the form both accept, since BSD and GNU tools differ in small ways that fail quietly. The common case is in-place editing: macOS's BSD `sed -i` takes the next argument as a backup suffix, so it needs an explicit empty one, `sed -i '' 's/a/b/' <file>`, where GNU `sed -i` takes none; a command meant for both attaches a suffix, `sed -i.bak`, and removes the backup, or uses `perl -pi -e`.

A command run on another machine uses a login shell, `ssh <host> zsh -lc '…'`, so that the right tools are on the path.

[Back to contents](#contents)

#### 4.2.9 Delivery on landing

The one that builds an app owns its delivery: when it lands a change, it installs it. There is no install window and no later batch.

- **Landing is complete only when the installer has delivered the change** to the owner's working machine; the owner's other machines follow through their housekeeper.
- **The builder hands the machine housekeepers one versioned target per landed change.**
- **The installer, not the builder, writes one delivery receipt per delivery.** It records the source head, the built head, the staged head, the installed head, the head the running app reports from its own build stamp, the channel and lane, whether the delivery completed, and any failure with its step and message.
- **The receipt is the check.** The installer takes it from real state, including the running app's own stamp, so it proves the change is running without a manual check, which a bare commit or install line does not; the accountability check on each delivered build, under `ki-delegation`'s [accountability rule](../../../agentic-ecosystems/ki-delegation/references/standard-background-runs.md#416-accountability-for-delegated-work), is made with it. A hand read-back is made only on a mismatch or failure, for legal text, figures or private data, after a change to the receipt code, and at random; an app's batch of deliveries is read back once per batch.
- **A bootstrap or repository instruction binds the installer,** its receipt file and its machines.

[Back to contents](#contents)

#### 4.2.10 Browser admin on agreed sites

Where no command-line tool or API does the job, an agent may drive a browser to do admin on a site on the agreed list. A bot does so only in the shared headless browser (§4.2.6), never in a window on the owner's screen.

- **The owner signs in.** An agent never types a password, a code or a payment.
- **The list grants no more.** Anything destructive or outward-facing still needs the owner's express word, as it does everywhere else.
- **The agreed list** names each site and what may be changed there, and a site joins it only on the owner's word. It is kept in one place, which the owner's instructions name, and never copied.
- **How to drive a site** belongs to that site's own guide, which the list points to where one exists.

[Back to contents](#contents)

### 4.3 Change-aware consistency review

A repository MAY record a completed, focused consistency review when a maintainer judges that accumulated code change warrants one. This standard imposes no calendar cadence, numeric threshold, CI gate, or automatic finding: the reviewer decides whether review is worthwhile after inspecting the actual change. A repository may independently adopt a time- or change-triggered review template through [`ki-work`'s recurring-work standard](../../../keystone/ki-work/references/standard-recurring-work.md); that schedules a review, not an engineering verdict or automatic remediation.

When completed, the outcome commit carries one final contiguous trailer block in this exact order. Its commit is the reviewed result; `Base` is the exclusive lower boundary of the inspected range.

```text
KI-Consistency-Review-Base: <full-40-character lowercase commit>
KI-Consistency-Review-Scope: repository | <pathspec>, <pathspec>, ...
KI-Consistency-Review-Outcome: consistent | follow-up:<canonical-work-item-id>
```

`Scope` is either `repository` or a non-empty comma-separated pathspec list that states what was examined. `Outcome` is `consistent` or `follow-up:<canonical-work-item-id>`; the follow-up remains an ordinary work item in the repository's selected change-management adapter. A review that is not warranted records nothing.

The rubric selects the newest reachable outcome commit whose block is well formed, whose `Base` resolves to a commit, and whose Base is an earlier ancestor of that outcome commit. Absent, malformed, foreign, or unresolved trailers are unavailable evidence, not a proxy for freshness. The reviewer may inspect ordinary Git history when evidence is unavailable, but must not infer a prior review from commit time, prose, or changed-path heuristics.

Review the explicit range and scope for coherent module structure, naming, ownership, duplication, and treatment of public surfaces and their contract tests. A public API change, cross-cutting rewrite, or repeated local change can justify review; a small isolated change may not. These are examples for judgment, not automatic triggers.

**Review the actual change against its purpose.** Examine the actual changed range, not a description of it. Check that it stays within the agreed intent and that any data filtering or access behaviour follows an explicit requirement (§4.2.1). Compare structure and behaviour with the agreed reference where one exists; a difference in appearance may be intentional. For each finding, state the requested outcome, the observed difference, the evidence and the smallest correction, and separate direct observation from source reasoning and unverified assumption. Conclusions stay within their evidence: a screenshot establishes no performance claim, a local finding establishes no system-wide guarantee, and a focused check is not a full pass (§4.2.5).

[Back to contents](#contents)

### 4.4 Repo shapes — flat vs monorepo (core)

Every KI TS/Bun repo is one of exactly **two shapes**, distinguished by the standard Bun `workspaces` array in the root `package.json`:

| Shape | Marker | Canonical examples |
| --- | --- | --- |
| **Flat** | no `workspaces` key in `package.json` | one package rooted at the repository |
| **Monorepo** | `workspaces` array in `package.json` | related libraries, deployables, and authored examples |

- **Flat** is the default: all source under one root TS project, one root `tsconfig.json`, scripts unprefixed. A single root `tsc --noEmit` type-checks the whole repo (§4.6).

- **Monorepo** groups workspaces by ownership rather than hiding every role under a generic `workspaces/` directory. The standard roots are `packages/*` for independently consumable libraries, `apps/*` for deployable applications (including the canonical website at `apps/site`), and `examples/*` for independently authored examples. A repository declares only the globs it actually uses, for example `"workspaces": ["packages/*", "apps/*", "examples/*"]`; Bun accepts a set of workspace globs, not one prescribed parent directory. An additional root is valid when its ownership meaning is clear and a repository-specific role justifies it.

  Each resolved workspace carries its own `package.json` and `tsconfig.json`. Because two workspaces can carry mutually incompatible `types`/`lib` (e.g. `apps/site` on browser types and `apps/ingress` on `@cloudflare/workers-types`), one root `tsc --noEmit` cannot span them — so the registered `ki-engineering` rubric type-checks each workspace separately (§4.6), while repo-specific scripts use the owning role's namespace (`ki:site:build`, `ki:ingress:dev`).

- **Per-workspace artifacts and test scope.** In a monorepo every build/test artifact and the config globs that produce it are **scoped to the workspace directory that owns them**, never the repo root: each workspace's compiled `dist/` (§4.11), its generated reports under `<workspace>/reports/`, and its test files with their `include`/`exclude` globs all sit under `<workspace>/…`.

  Coverage therefore writes to `<workspace>/reports/coverage`; browser or integration test artifacts write to `<workspace>/reports/tests`. The repo root carries only shared, workspace-spanning config (root `package.json`, Biome/rumdl configuration, root `.gitignore`).

  In the **flat** shape the root is the single package, so the equivalent locations are `dist/`, `reports/coverage`, and `reports/tests`. This is the one rule behind a site's output at `apps/site/dist` and its reports at `apps/site/reports/`; when it is violated the artifact escapes its workspace and the root fills with per-package output. Cross-refs: §4.10 (tests), §4.11 (build).

- **Websites use the `apps/site` application workspace by default**, selected through [`ki-repo-website`](../../ki-repo-website/SKILL.md). The neutral website core and hosting adapters may support an explicit alternative or flat `dist/` consumer; they do not make one repository topology universal.

- **A stated dependency direction is enforced mechanically, and the enforcement is itself tested.** A boundary holds only while something rejects the import that crosses it; in prose it is a preference, and a preference decays. The tool for this is **dependency-cruiser**: state each boundary as a forbidden rule in `.dependency-cruiser.ts` (preferred when present) or otherwise `.dependency-cruiser.mjs`, with the selected file contained in the repository and loadable under native Node, carry `dependency-cruiser` in `devDependencies`, and run the cruise over every root the rules mention — either from the suite itself, which keeps the check where its failure is read, or from a `ki:`-prefixed script a capability claims (§4.6) — a root left out of the cruise is a boundary nothing checks.

  A monorepo's ownership direction between workspaces is the obvious case, but it is not the only one, and a flat repository is not exempt. Three rules earn their place in any repository whose layers mean something: a **layer rule**, so a domain or schema module cannot import the provider, transport, or store that depends on it; an **artifact-shape rule**, so the thin shells an artifact standard declares logic-free — an MCP's `tools/**/index.ts`, a CLI's command modules — cannot import anything beyond their own entrypoint's `main/` surface; and a **test-seam rule**, so a suite that is supposed to exercise a public contract cannot quietly reach past it into implementation internals (§4.10). State only the boundaries that carry meaning: a rule nobody would violate is noise, and a rule that half the tree already violates is a finding to route, not a rule to add.

  A boundary checker's characteristic failure is **silence rather than error**: it reports a clean graph when its imports stopped resolving, and dependency-cruiser's programmatic `cruise()` builds the graph but evaluates no rule at all unless `validate: true` accompanies `ruleSet`, returning `rules: null` on every dependency and an empty violation list that reads exactly like a pass.

  Every such checker therefore carries a **minimal test that proves it can still fail**: assert that a known import across the boundary resolves to the real module (no `couldNotResolve`), then introduce a deliberate violation in a temporary file and assert the expected rule name appears in the reported violations. A temporary fixture that reuses the repository `tsconfig.json` extends it by absolute path with its own `include`, because a copied root config whose patterns match nothing in the fixture fails with TS18003 before any rule runs. Without it, a checker that has quietly stopped seeing the graph is indistinguishable from a repository with no violations, and the boundaries decay unobserved.

- **Resolution is part of the ruleset, because a cruise that resolves nothing passes everything.** Every forbidden rule matches on resolved paths, so an import dependency-cruiser cannot resolve is an import no rule can see. The resolution settings the ruleset must carry, and the two baseline rules every ruleset starts from, are in [the boundary checker's resolution settings](#51-the-boundary-checkers-resolution-settings).

- **The boundary checker's own toolchain is the part most likely to lie.** dependency-cruiser declares support for `typescript@>=2 <7` and, from `18.8.0`, `>=7.1 <8`, so TypeScript 7.0 stays unsupported; against an unsupported compiler it reports the TypeScript transpiler unavailable, cruises **zero modules and reports zero violations**, and exits clean — a repository on the leading edge (§4.5) therefore gets a gate that passes precisely because it read nothing. The rule that follows is that the checker is kept in its own install root, driven from that root, and held honest from the suite. The isolated root is retired once dependency-cruiser supports the repository's compiler; the exact steps are in [the boundary checker's install root](#52-the-boundary-checkers-install-root).

- **Every repository with an import graph of its own carries a boundary checker; configuration alone is not a graph.** The checker applies to every `ki-engineering` repository whose TypeScript or JavaScript implementation modules import one another, wherever they sit: in the compiler's roots, a workspace member, or tracked `scripts/`. Tool configuration files such as `commitlint.config.ts` or `knip.ts` do not make a repository applicable, because they import packages, not each other, and there is no graph to protect. Any other exemption is a per-repository record: `DESIGN-2 = false` in the repository's `[skills.ki-engineering.checks]` table with its reason beside it, never an omitted file. Tracked `scripts/` code is a source root like any other: a cruise over `src/` alone misses an operational script that reaches into implementation internals, so cover `scripts/` or exclude it in the ruleset with a stated reason. A workspace member's roots follow its `tsconfig.json`, so flat package-root sources are cruised wherever the member's compiler reads them.

- **Turborepo owns the task graph in any repository with a `workspaces` array.** Bun workspaces resolve dependencies; they supply no task graph, no input hashing, and no notion of a target being up to date, so a root script chaining `bun run --cwd <workspace> build` is a fixed sequence that rebuilds the workspaces nobody touched on every gate run, every `dev` start, and every CI job. Turborepo is package-manager agnostic, reads the text `bun.lock` and the declared `packageManager`, and sits over Bun workspaces without replacing them. The threshold is the repository having workspaces at all, not a package or step count: a `turbo.json` for two packages is the same file as one for twenty, and a repository that grows past a threshold has to be migrated at the least convenient moment. Remote caching is a separate decision with an external service attached — set `remoteCache.enabled` explicitly rather than by omission, so turning it on is a visible change.

- **Turborepo's cache unit is a task in a package, so every stage has to be declared per workspace to be cached at all.** A single root `test`, a single root `typecheck`, and a root build chain are one cache entry each for the whole repository, which means one edit anywhere invalidates all of it. Give every workspace its own `build`, `typecheck`, and `test` scripts and generate their configurations from one shared factory rather than hand-maintaining a dozen near-identical files. The one exception is a workspace consumed directly as TypeScript source that emits nothing a consumer reads: it need not invent an empty `build`, though `typecheck` and `test` still apply. The exact manifest signals, what the package-local lifecycle surface is, and the files that belong in `globalDependencies` are in [what each workspace declares for Turborepo](#53-what-each-workspace-declares-for-turborepo).

- **`inputs` are load-bearing: a task whose `inputs` miss a file it reads reports a green it never earned.** This is the stale-build failure reintroduced through a configuration file instead of a forgotten build, and it is silent. Declare every file the task actually reads — several repository-level checks read `docs/` and site content, not just source — and add the file to `inputs` in the same change that makes the task read it. Prove the miss rather than assuming it: edit each declared input with **random** content and confirm the task reruns. A probe that appends fixed text and repeats will hit on the second run because it recreated byte-identical state the first run already cached, which reads as the tool ignoring the file. Fold the lockfile in (Turborepo does this by default) — a different compiler emits different declarations from identical sources, so an upgrade must invalidate work nobody edited.

- **A cached pass is not a fresh one.** Before trusting a green that decides anything, such as a fix said to work or a check before landing, run the tests uncached, `turbo run test --force` or the runner's own no-cache flag, since a cached copy can replay a pass the current code would fail. After resolving a merge conflict, run the typecheck again before the tests.

- **Cache the intermediate builds; hash a deployable's whole workspace rather than a list of globs.** A website or deployable's bundle is the thing the gate exists to prove, and its input set is large and implicit (content, public assets, routes, every dependency's `dist`, the bundler configuration and its plugins). An explicit `inputs` list there is how a stale site gets published: give the deployable's build `inputs: ["$TURBO_DEFAULT$"]` so everything the workspace owns is hashed. Keep workspace packages out of the **root** manifest's dependencies — Turborepo attributes those to the root package, so a single entry makes the root appear to depend on that package and editing any package invalidates every root task, at which point the graph says nothing. Have repository scripts import workspace packages from source instead, and assert it in a test, because the failure mode is that everything still passes and nothing is ever replayed. Measure before caching anything else: generators and codegen checks are often already in the tens of milliseconds, where there is nothing to detect.

- **Generated Turborepo state stays local.** Turborepo writes its local cache below `.turbo/`; the `ki-engineering` contribution to the root managed `.gitignore` owns `.turbo/`. Vite's default cache remains below `node_modules/`, so the existing dependency-tree rule covers it without a duplicate `.vite/` pattern.

- **The mechanical audit proves only the task graph it can see.** The checks `TURBO-1` to `TURBO-3` are listed in [the Turborepo checks](#54-the-turborepo-checks). Whether every task input covers every file the command reads remains a mutation test: change each declared input with random content and prove the task reruns. An inspection must not report that semantic property as mechanically verified.

[Back to contents](#contents)

#### 4.4.1 Mechanical boundary evidence

`DESIGN-2` is hybrid: a mechanical audit checks the ruleset and the tooling around it and runs a native proof that the checker can still fail, while judgement decides whether the chosen boundaries are meaningful, as the last paragraph of this section sets out. The checks, the way the proof runs under either test runner that the testing section allows, and its limits are in [how DESIGN-2 proves a boundary checker](#55-how-design-2-proves-a-boundary-checker).

A product source tree, or a workspace member holding JavaScript or TypeScript implementation anywhere in its tree, without a ruleset is a diagnostic failure. A scripts-only repository without those markers, or one whose members hold only another language's code beside declaration files, is explicitly not applicable to this adapter, not mechanically architecture-approved. A different test runner, source layout or workspace graph needs a bounded native proof adapter; unavailable execution is a diagnostic gap, never a vacuous pass. CONFORM does not select architectural rules, modify product source or install dependencies for this criterion. Judgment still decides whether the selected boundaries are meaningful, every relied-on root and boundary is covered, and each negative case actually models the intended resolved crossing; one mutation-sensitive assertion does not prove all semantic rules.

The shape signal is `workspaces` in `package.json` — a standard tooling convention, read directly by the checker. It is **not** a `.ki.toml` key; `.ki.toml`'s `[skills.ki-engineering]` table is a conformance marker only (§4.13).

[Back to contents](#contents)

### 4.5 package.json & toolchain pinning (core)

In package.json:

- `"type": "module"`.
- `"packageManager": "bun@1.5.x"` (pinned patch; it moves with its `mise.toml` pair, below, when DEPS-1 grades the runtime stale). CONFORM keeps an existing Bun pin, and writes a missing half of the pair from the other half — `packageManager` from `mise.toml`, or a scaffolded `mise.toml` from `packageManager` — falling back to the house pin only where neither names one.
- `"engines": { "node": ">=22.0.0" }` — `dist/` runs under Node ≥ 22 even though install/dev use Bun.

Repos that publish a compiled library/server add `"main"`, `"files": ["dist"]`, `"bin"`, and `"exports"` — but the _shape_ of those is artifact-specific (§4.11 covers only the build mechanics).

[Back to contents](#contents)

#### 4.5.1 The coverage manifest — every key is driven by an owning skill (core)

`package.json` is **closed**: every top-level key must appear in the manifest below, mapped to the skill whose standard drives it. The checker enforces this exhaustively — a top-level key not in the manifest is **drift** (a `FAIL`), so a new key can never slip in ungoverned. This is what makes "every element is specified" a property the toolchain holds, not a hope.

- **Identity & metadata** → `ki-repo`: `name`, `version`, `description`, `author`, `license`, `private`, `repository`, `homepage`, `bugs`, `keywords`.

- **Toolchain & structure** → `ki-engineering`: `type`, `packageManager`, `engines`, `scripts`, `devDependencies`, `dependencies`, `workspaces`, `overrides`, `lint-staged`.

  `overrides` is for resolution pinning a repository genuinely needs (a vendored `file:` mapping, a transitive-dependency fix) — not a home for version policy that belongs in `dependencies`.

- **Published-artifact surface** → the artifact skill (e.g. `ki-repo-mcp`): `main`, `bin`, `exports`, `files`.

The manifest is the **engineering** standard's because engineering owns the closed set; the per-key _content_ rules live in the owning skill (repo's metadata checks, the artifact skill's `bin`/`exports` shape). Adding a genuinely new key means adding it here **and** assigning an owner — never just dropping it into a `package.json`.

**`lint-staged` and the toolchain `devDependencies`.** The engineering and authoring audit and conform modes invoke a fixed toolchain directly, so that toolchain is **declared**, not merely implied. The `lint-staged` block, the pre-commit fan-out, is a governed key present in every repo, and it checks staged files and never rewrites them. The declared packages, what the block runs, how `PKG-6` reads it and how Knip relates to the toolchain are in [the declared toolchain and the lint-staged block](#56-the-declared-toolchain-and-the-lint-staged-block).

[Back to contents](#contents)

#### 4.5.2 Common local Git hooks

Every package-backed repository commits one common local baseline in `.githooks/`, bound by a relative `core.hooksPath`, while retaining CI as the authoritative gate. The exact frame, and the lines this skill's package block supplies after it, are in [the hook frame and lines](#57-the-hook-frame-and-lines).

`.githooks/commit-msg` runs `commitlint --edit "$1" || exit 1`, while a repository without a package runs `ki-git`'s `ki git check-message "$1" || exit 1`.

The wholly governed `commitlint.config.ts` extends `@commitlint/config-conventional` and restricts types to `chore`, `docs`, `feat`, `fix`, `refactor`, and `test`, with lowercase kebab-case scopes and non-empty subjects without a terminal full stop.

`ki-git` owns that vocabulary and the judgment that a message accurately describes one completed unit; engineering owns only the package-backed binding and deterministic shape.

`prepare` is `git config core.hooksPath .githooks`, followed by `&& bun install --frozen-lockfile --cwd tooling/depcruise` where that isolated install root exists; `SCR-5` warns on any other form, including the retired Husky ones. Until both committed hooks exist, CONFORM keeps a Husky `prepare` rather than unbinding the only hooks a repository has.

CONFORM repairs the content after the frame and the canonical Commitlint configuration while preserving the commands after each prefix; `ki-repo` `HOOK-4` then compares the whole hook with its canonical text. A write cannot carry the executable mode Git needs, so CONFORM never creates a hook: it leaves a missing hook, a hook without the frame and a hook still delegating to `.husky/` for hook composition to write. A symlink or other unsafe hook/configuration file fails closed rather than being replaced. Content still in `.husky/` is reported as a `SCR-11` warning until the hooks rollout completes, then as failure. A committed hook is an immediate-feedback layer, not an unbypassable authority: `git commit --no-verify` can skip it, so the repository audit and CI remain required.

These hooks are this skill's contribution to the repository commit gate. `ki-repo` owns whether the hooks exist, are bound and match their canonical text (`HOOK-1` to `HOOK-5`); this skill declares the package block every package-backed canonical hook carries, and `SCR-11` is that content expectation.

Binding these hooks for the first time leaves work the write pass does not do, and the re-audit that follows it reports that work as failure: the Commitlint devDependencies CONFORM adds are appended rather than sorted, so Syncpack fails on manifest order, and they are not installed, so the Knip gate fails on a dependency it cannot resolve. CONFORM repairs declarations only and never installs, confirmed or otherwise: `PKG-5` and `SCR-11` passing means the files are conformed, not that the bound tools can load. `PKG-7` reports each declared toolchain package that does not resolve under the root `node_modules` and carries the pending activation step, `bun install`, so the first failing commit is not where that gap surfaces.

Finish the sequence — `bunx syncpack format`, then `bun install`, then re-audit — before reading the result.

The same commit usually carries one more consequence, because a hook invoking a tool is a use of it, but Knip sees that use only through its Husky plugin, which reads `.husky/` and switches off with the `husky` dependency. The KNIP-1 creation scaffold supplies these committed-hook settings immediately, before any later conformance pass. The same scaffold derives `entry` and `project` from the source roots that exist (`src`, `scripts`, `tests`, per declared workspace), never from a path the repository lacks, and ignores the managed discovery trees (`.claude/skills/**`, `.claude/agents/**`, `.agents/skills/**`) so GEN-1 passes on creation. CONFORM also writes `package.json` in the order `syncpack format` leaves it (`name`, `description`, `version` and `author` first, other keys and the dependency maps A to Z), so SYNC-1 passes straight after it. Configure the plugin explicitly, with `"husky": { "config": [".githooks/pre-commit", ".githooks/commit-msg"] }` in `knip.json` or its equivalent in `knip.ts`, so Knip reads the committed hooks and counts `@commitlint/cli`, `lint-staged` and `syncpack` as used; an `ignoreDependencies` entry for any of them is then redundant and comes out. `ki repo conform` with `ki-repo` selected writes that configuration and removes those entries.

**Toolchain pin (`mise.toml`).** Every repo carries a root `mise.toml` with a `[tools]` table pinning both the **node** and **bun** versions — the actual runtimes [mise](https://mise.jdx.dev/) puts on `PATH` when you `cd` in, and that CI installs via `jdx/mise-action`, so the dev shell and CI resolve byte-identically. Two rules:

- The pinned **`bun` MUST equal the `packageManager` Bun version** above. Bun is named in both files, so they are the standing drift pair — the checker compares them. (`node` is pinned _exactly_ here even though `engines.node` only states a `>= 22` floor.)
- `mise.toml` is the **single** toolchain pin. No legacy single-tool file — `.node-version`, `.nvmrc`, `.bun-version` — may linger beside it; each is redundant and can silently diverge, so the checker warns on any it finds.

[Back to contents](#contents)

#### 4.5.3 CI workflow

Where the repo has CI (`.github/workflows/ci.yml`), it is a single `build` job on `push` to `main` and `pull_request`, running the common gate **in order**:

1. `jdx/mise-action`, which installs the toolchain from `mise.toml` and pins **no** version itself: no `bun-version:` or `node-version:`, which would bypass `mise.toml` and is drift.
2. `bun install --frozen-lockfile`.
3. Install and verify one released `ki` and its active KI skill collection.
4. **`ki repo audit --repo .`**, the main gate.

Native audit resolves registered rubrics from that verified collection; it does not bootstrap a checkout-local executor or invoke a vendored runner.

A `ki:test:smoke` step that follows in an MCP repo is that artifact's **delta**, owned by `ki-repo-mcp` — not part of this common shape.

**Minimal CI.** CI does not repeat a check the audit already executes. The audit itself runs Biome, TypeScript, Syncpack and Knip, and — when a root `vitest.config.*` and a `test:coverage` script exist — **`bun run test:coverage`** against the 100% thresholds (TEST-5). Such a repository needs no separate test step, and the checker warns when one repeats it. **`bun run test`** follows the audit only when the repo ships self-tests the audit does not run, such as a bare `bun test` suite. CI uploads no coverage reports or other coverage artefacts: the thresholds are the gate. The job runs on `ubuntu-latest`; use a macOS runner only when the repository needs native macOS behaviour, such as a Keychain, launchd or platform-binary path.

**Verified KI acquisition.** CI installs exactly one immutable, verified `ki` release through the released installer, rather than using a source checkout, a linked or `install.sh --link` runner, a package alias, a vendored executor, or an unpinned download. Before the repository gate it proves that exact executable with `command -v`, `ki --version`, and `ki diag`; bootstraps the canonical backpack into isolated KI/XDG state; and shows the resulting canonical backpack inventory. The release must embed the canonical backpack revision whose contract the workflow is verifying. When audit runs in a later step, CI persists the isolated executable, man, data, configuration, cache, and state paths through the runner's environment mechanism so that audit consumes the same bootstrapped collection. This is a trust boundary, not setup ceremony: a later default-path CLI or empty state invalidates the proof. The checker warns when CI clones `tools-ki` or links a source checkout with `install.sh --link`; only the CLI's own source repository, which verifies the executable it builds, links its checkout.

**Released `ki` pin.** CI reads the release tag it installs from `.github/ki-version`, one exact `vX.Y.Z` line, rather than an inline `KI_VERSION` in a workflow: an inline pin would need a workflow edit for every release. The organisation owner moves the pin across the estate with the post-release script in `tools-ki`, acting as themselves through `gh`; no workflow or GitHub App proposes it (XDR-KI-HARNESS-001, [the released `ki` pin](#58-the-released-ki-pin)).

[Back to contents](#contents)

#### 4.5.4 Clean-end-state cutovers

A repository-footprint replacement prefers the correct clean end state over transitional operability. Replace the old contract directly, remove the superseded implementation in the same bounded change, and run the complete verification appropriate to the repository. Do not retain compatibility shims, dual paths, legacy aliases, or fallback runners merely to preserve an intermediate state. Git history is the recovery mechanism.

[Back to contents](#contents)

#### 4.5.5 Connection-critical rollouts

Git history recovers a repository, not a connection: a Headroom proxy rollout that removed the proxy's launchd service once cost every session its connection for forty minutes. A connection-critical change is any change to a firewall or to the configuration of a service the working connection depends on: the Headroom proxy, SSH, Tailscale, the network or authentication. Its rollout plan, in the work record or the task brief, carries a tested restore path that reconnects first and only then evaluates why the change failed. "Tested" means the restore path has been run once, before the change, on the same machine, so that it is known to reconnect rather than assumed to. A clean-end-state cutover of such a service keeps the restore path until the new state has carried a session. [`ki-delegation`](../../../agentic-ecosystems/ki-delegation/SKILL.md) carries the same rule for background agents, so a task without a tested restore path stops before it changes anything.

[Back to contents](#contents)

#### 4.5.6 Dependency freshness — leading edge (core)

KI repositories run at the leading edge: when a dependency publishes a newer release, the default is to adopt it, not to defer. Two clocks govern a release. It may be installed once it is 7 days old, the **release age**; and it opens a **28-day adoption window**, whose clock is set by the **first release the repository has not adopted**, the earliest-published release newer than the one installed — never by the latest, so a fast-shipping upstream cannot reset it by publishing again, nor a backport published later on an older line. Within the window an available update is informational, never a warning; once the next version is more than 28 days old the repository is behind the standard and the audit fails. The target DEPS-1 names is the newest release at least 7 days old, never simply the very latest: a younger release is not installable under `minimumReleaseAge`, and a held package keeps its hold (below). Updates are applied deliberately — reviewed through `ki repo conform`, or `ki:deps:update` for the blanket hold-aware `bun update --latest --recursive` — and proven by the usual gates rather than assumed safe.

The release age is Bun's own. Each repository's `bunfig.toml` sets `minimumReleaseAge = 604800` (7 days, in seconds) under `[install]`: Bun waits 7 days before taking a new release, so a plain install or update takes the newest release at least 7 days old that the range allows, never one published since. A release therefore becomes installable three weeks before DEPS-1 counts it late, and the target DEPS-1 names is the release `ki:deps:update` then takes. BUN-3 holds the value: the audit warns when `bunfig.toml` is missing or sets another release age, except the stricter `1209600` (14 days), which it accepts and reports as information, and `ki repo conform` writes the file, or sets the value in the file already there and keeps its other settings.

The Bun runtime is a dependency too. The exact release `packageManager` pins is dated against the registry's `bun` package, the same source as every other release date, and graded under the same release age, window and clock, so a repository whose runtime lags is behind the standard in exactly the way a lagging package is. Adopting it means moving `packageManager` and the `mise.toml` `bun` pin together, which `MISE-2` already holds equal.

That move is made by hand: `ki:deps:update` runs under the pinned Bun, and `bun update` never touches `packageManager`, so no package script can move the pair safely. A stale runtime's DEPS-1 finding names the target and both places: set `packageManager` to `bun@<target>` and `mise.toml` `[tools]` `bun = "<target>"` in the same change, then run `mise install`.

Prerelease canary builds never open the window. The runtime is graded even when `bun outdated` cannot run, and its full release history is fetched only when the registry's `latest` tag is newer than the pin.

A deliberate hold is recorded, never silent: `dependency_holds` under `[skills.ki-engineering]` (§4.13) lists each held package as `"<name> — <reason>"`, with the runtime held as `bun`. A held package reports as informational for as long as the hold stands, and a hold whose package has no available update is stale and flagged for removal. When the registry cannot be reached to date a release, freshness is reported as unknown rather than guessed.

Freshness covers every package the repository's own install resolves: the root `package.json` and every declared workspace package (§4.4). DEPS-1 reads `bun outdated --recursive`, and `ki:deps:update` runs `bun update --latest --recursive`, because `bun update --latest` alone rewrites only the root `package.json` and leaves workspace packages behind; outside a workspace `--recursive` changes nothing, so one form serves both shapes. A bare `bun update` carries a held package past its hold, so the canonical command is one byte-identical `bun -e` program (`DEPS_UPDATE_SCRIPT`, in the skill's `deps-update.ts`) that records every `dependency_holds` package's range (the runtime `bun` is not a dependency and is skipped) in the root and each declared workspace `package.json`, runs `bun update --latest --recursive`, writes the held ranges back and runs `bun install` so the lockfile agrees. It reads only `.ki.toml` and `package.json`, so a repository with no holds behaves as a plain update. SCR-3 warns on any other form, the bare and root-only ones included, and `ki repo conform` writes the standard one. A nested `package.json` outside the declared workspaces, with its own lockfile, is a separate install root and outside both. The boundary checker's `tooling/depcruise` root (§4.4) is held to a TypeScript that dependency-cruiser supports on purpose, so a blanket update would break it. A nested project that should stay current becomes a declared workspace.

[Back to contents](#contents)

### 4.6 The governed script surface (core)

Who owns each root script, the native governance commands, and where the code tools run.

[Back to contents](#contents)

#### 4.6.1 Script ownership namespaces (core)

This section governs the repository root `package.json`: the public repository command surface where capability claims compose. A selected application workspace keeps package-local implementation scripts under its owning artifact skill. The per-workspace lifecycle surface Turborepo's cache unit requires — `build`, `typecheck`, `test`, plus `clean`, `deploy` and `preview` where the workspace owns them (§4.4) — is part of that package-local set and is never measured against the root namespace shapes below. An artifact skill may require the same capability-owned `ki:` key in that selected package without creating a duplicate root claim; the artifact rubric validates the local occurrence and command shape. Exact artifact-owned local names need no root `script_exclusions`; other repository-specific workspace scripts should still use `self:` so ownership remains visible.

Every entry in `scripts` has one of three ownership shapes: one of the six universal bare lifecycle idioms — `build`, `prepare`, `test`, `test:coverage`, `test:watch`, and `clean`; a capability-owned `ki:` name; or a repository-owned `self:` name. A `self:` key MUST include a non-empty suffix and needs neither a capability claim nor a `script_exclusions` entry.

Every `ki:` key is supported only when exactly one resolved capability publishes that exact key in its rubric catalogue's `packageScripts` metadata; the owning rubric mandates the command's required shape. `ki-engineering` claims `ki:deps:update`. The host aggregates claims from resolved skills only: namespace readability never implies a claim, and duplicate, absent, patterned, aliased, or repository-configured claims fail.

An externally constrained bare non-idiom MAY instead use one exact, non-overlapping `script_exclusions` entry under `[skills.ki-engineering]`. A script name that a hosted system stores outside the repository counts as externally constrained: the build command or deploy command in a Cloudflare Workers Builds dashboard (§4.10 of the Cloudflare hosting standard records it), a CI provider's settings, or a deploy hook. Renaming it would break the deployment until someone edits the dashboard, so keep that one name, exclude it exactly, and give every other bare script a `ki:` or `self:` name. The six bare names remain exempt because every Node toolchain, CI runner, and contributor recognises those package-lifecycle verbs.

Package scripts MUST NOT invoke a dependency through a hand-written relative path into `node_modules`, such as `../../node_modules/@scope/tool/bin.js`. That path assumes an installer hoisting layout and can pass locally while failing in a hosted build. Root and safely resolved workspace package scripts are checked mechanically. Invoke a package binary with `bunx --bun <package-or-bin>`, or resolve a file API from its owning module with `createRequire(import.meta.url).resolve(...)`. A bare `node_modules` cleanup target remains valid; this rule does not scan arbitrary configuration source.

[Back to contents](#contents)

#### 4.6.2 Native governance commands

`package.json` must contain no script that invokes `ki repo audit`, `ki repo conform`, or `ki repo educate` — neither for the whole repository nor with `--skill <name>`. This prohibition is command-based, not name-based: `ki:audit`, `ki:engineering:audit`, and an otherwise innocuous `ki:quality` key are all drift when their command delegates to native governance. Repositories invoke the collection-backed native surface directly:

```text
ki repo audit
ki repo conform
```

- **`ki repo audit`** is the read-only gate; **`ki repo conform`** is the write pass. Both resolve the selected repo's declared skills to registered native operations from the verified active installed collection. Missing, incompatible, undeclared, or untrusted skills fail before an operation runs or writes.
- Native rubric registration and focused reporting replace derived package scripts. No `.ki/bin`, generated manifest, standalone `govern.ts`, or child-process fallback participates in the execution path.
- `clean` and `prepare` remain bare lifecycle idioms. A repo with tests exposes the complete suite through bare `test`; a compiled repo exposes bare `build`.
- A repo MAY add a capability-owned `ki:` script only when one resolved capability claims that exact key and audits its shape. The optional repository-local `ki-self` skill may supply such exact claims when a local capability genuinely needs the governed `ki:` surface; ordinary repository operations use `self:` instead, never an inferred `ki:self:*` family.

[Back to contents](#contents)

#### 4.6.3 Code tools run inside the registered `ki-engineering` rubric

The code toolchain is implementation detail inside the registered native `ki-engineering` rubric, not a public family of package scripts:

- Audit runs Biome check, TypeScript checking, syncpack check, and knip directly. The authoring sibling runs rumdl for Markdown.
- Conform performs the corresponding dependency refresh and safe fixes directly. Building and testing remain explicit bare lifecycle commands, run after conformance when needed.
- For a flat repo, engineering invokes `tsc --noEmit` at the root. For a monorepo, it derives one `tsc --noEmit -p <workspace>/tsconfig.json` invocation for every declared workspace.
- A root `knip.json` (§4.9) supplies entry points and intentional ignores; knip covers both dependency and dead-code hygiene.

There are no per-tool script families and no unified verify key. `ki:deps:update` is the one exception: it performs the explicit dependency-maintenance action `bun update --latest --recursive`, honouring `dependency_holds`. Any other `ki:lint:*`, `ki:deps:*`, `ki:knip`, `ki:verify`, `ki:audit`, `ki:conform`, or derived scoped key is drift: those operations belong in native rubrics resolved by `ki repo audit`/`conform`.

**Monorepo type-checking (shape-driven).** A monorepo (§4.4) — e.g. a website with `apps/site` plus a Cloudflare Worker at `apps/ingress`, and reusable libraries under `packages/*` — has per-workspace `tsconfig.json`s whose `types`/`lib` may be mutually incompatible, so one root `tsc --noEmit` cannot type-check them all. Such a repo declares its packages with the applicable ownership globs in the standard Bun `workspaces` array:

```jsonc
{ "workspaces": ["packages/*", "apps/*"] }
```

When `workspaces` is present, the checker expands any `/*` glob entry to the directories that carry a `package.json`, validates that every resulting workspace has a `tsconfig.json`, and type-checks each directly. Biome, syncpack, and the authoring tools continue to run from their root configurations, which already span every package. The signal is `workspaces` in `package.json` (standard tooling), not a `.ki.toml` key (§4.13).

[Back to contents](#contents)

### 4.7 Bun vs Node (core)

Install and dev use **Bun (≥ 1.3)**; the compiled `dist/` runs under **Node (≥ 22)** — that is what a consumer launches. Two standing traps:

Repository-authored executable scripts and tool configuration use TypeScript when the consuming tool supports it, and Bun runs source scripts directly (`bun path/to/script.ts`). Do not add tracked `.mjs` files: they create a second authored JavaScript format without adding a capability TypeScript and Bun do not already provide. A third-party command or consumer may still launch compiled JavaScript from `dist/` under Node; that runtime boundary does not justify authoring source or configuration as `.mjs`. Where an external tool genuinely cannot consume TypeScript, use its required format and record the constraint in the owning capability standard rather than treating `.mjs` as the repository default. A vendored copy is not repository-authored: `BUN-2` passes over a copy declared under [`ki-repo-packages`](../../ki-repo-packages/SKILL.md)' vendoring contract, `packages/<package>/` locked by a tracked `<package>-lock.json` at the repository root, because its files change only upstream, and the `.mjs` rule falls on its source repository instead.

Author application and repository configuration as TypeScript `as const satisfies` literals rather than Python or JSON, with identifiers typed against unions derived from the owning model. Keep runtime validation only for what the types cannot express. A published artefact, such as an OpenAPI pack, stays in its published format.

- **No test-entrypoint bypass.** `bun run test` invokes the repo's governed `test` script; a non-`test` script that calls bare `bun test` silently bypasses it and invokes Bun's own runner. The bare `test` script may deliberately select `bun test` (for example, to glob a scripts-only suite); every other script must use `bun run test`. A Vitest-configured repo uses `vitest run`; another runner remains valid behind the same bare `test` idiom (§4.10).

- **`.env` parity.** Bun auto-loads `.env*`; Node does not, so a repo that loads `.env` files calls `process.loadEnvFile()` (wrapped in try/catch — Bun has no such API and throws `TypeError`).

  Resolve the path from the module's own location (`import.meta.url`), **not** `process.cwd()` — the compiled server is launched as `node /abs/path/dist/…` from an arbitrary cwd, so a `./`-relative path silently misses. Load `.env.local`, then `.env.${NODE_ENV}` (when set), then `.env`; `loadEnvFile` never overwrites an already-set var, so the launcher's environment wins.

  `NODE_ENV=development` is set **only** by dev/inspect scripts, so production ignores `.env.*` and config must come from the launcher's environment (§4.12).

[Back to contents](#contents)

### 4.8 tsconfig.json (core + profiled)

`tsconfig.json` is present in every repo. Two tiers, because a web/JS repo legitimately differs from a Node/TS-server repo:

- **Universal invariants (core, all 10 repos):** `strict: true`; `module` & `moduleResolution` `nodenext`; `noEmit: true`; `isolatedModules: true`; `esModuleInterop: true`; `skipLibCheck: true`; `forceConsistentCasingInFileNames: true`. These hold even for the 11ty web repo.
- **The shared Node/TS base (compiled-TS profile, §4.11):** repos that compile TS to `dist/` (they carry `tsconfig.build.json`) additionally match the shared base the `mcp-*` repos use, whose values are in [the compiled-TypeScript base](#59-the-compiled-typescript-base). A repo that selects Vitest by carrying `vitest.config.*` adds `vitest/globals` to `types`; a web repo (esnext, `allowJs`, JSX) is exempt from this base.

[Back to contents](#contents)

### 4.9 biome.json & rumdl config (core)

**Operator note for `GEN-1`.** Knip can report managed-surface `ignore` entries as unused configuration hints because its own project globs never reach those discovery trees. That hint is expected and must not override the cross-tool `GEN-1` contract below; preserve the entries and align all three tool surfaces. The audit remains diagnostic because safe repair must preserve supported JSON/JSONC comments, ordering, and unrelated configuration.

**`biome.json`** is present and matches the shared config. Its `$schema` pins the Biome version, which is bumped on the house Biome upgrade. The formatter, JavaScript formatter, linter and assist values are in [the Biome and Knip values](#510-the-biome-and-knip-values).

**Generated and managed discovery surfaces stay out of every mechanical tool.** `src/generated/`, `.claude/skills/`, `.claude/agents/`, and `.agents/skills/` are copied or generated artifacts, not local source. Each must be excluded from Biome's `files.includes`, knip's `ignore`, and the Markdown gate's ignores. A parent exclusion such as `.claude/**` is valid for its generated children, but do not exclude the whole directory from Biome when it contains authored material such as `.claude/workflows/`. The Markdown configuration remains wholly owned and automatically conformed by `ki-authoring`; this standard owns the cross-tool agreement and reports a diagnostic rather than rewriting the sibling-owned file or partially repairing one cross-tool criterion. Biome and Knip correction remains deliberate because preserving supported JSON/JSONC comments and unrelated bytes needs a proportionate owned editor capability that the rubric does not currently have.

**Generated output and its normaliser.** Classify each committed generated path before choosing its treatment, because a producer and a formatter that disagree about bytes churn on every regeneration. (1) When the repository owns both the producer and the output shape, and the governing normaliser represents the file faithfully, the producer emits the normaliser's fixed point; fix churn in the producer, for example by formatting its output as part of generation, never by excluding the path. (2) When byte identity with an external canonical source is the contract, as for the projections and vendored copies above, that source remains sole byte authority: exclude the path from local formatting and prove producer drift separately. (3) When the normaliser cannot represent the format faithfully, such as append-only JSONL, use the narrowest explicit exclusion and record why. Convenience is not a reason. `GEN-2` reviews this classification.

**`.rumdl.toml`** present and byte-identical across repos. Biome formats code; rumdl governs **only** Markdown (inside `ki-authoring` audit/conform), formatting and linting it in one pass:

```json
{
  "printWidth": 160,
  "tabWidth": 2,
  "useTabs": false,
  "semi": false,
  "singleQuote": true,
  "proseWrap": "never",
  "trailingComma": "none",
  "overrides": [{ "files": "*.md", "options": { "parser": "markdown" } }]
}
```

`MD013` with `reflow-mode = "normalize"` at an unbounded width is the house choice — rumdl joins each Markdown paragraph back to a single line rather than hard-wrapping (one paragraph per line; the linter enforces no mid-sentence breaks). The Markdown _content_ conventions (tables → footnotes, link style) live in `ki-authoring`; this section owns only the formatter config that governs wrapping.

**`knip.json`** present, backing the knip pass inside the registered `ki-engineering` operation (§4.6). It is **per-repo** — its `entry` array names the repo's real entry points so the public surface isn't misread as dead code: the build's `bin`/`exports` source files, plus test/script/eval entries the relevant knip plugin doesn't auto-detect. The house defaults and what may be ignored, and why, are in [the Biome and Knip values](#510-the-biome-and-knip-values).

**Knip entrypoint provenance (core).** Knip treats a declared `entry` as live even when nothing invokes it. Each authored entry or entry pattern needs a supported caller: a package command, published executable or export, configured test runner, documented skill operation, native catalogue loader, or equivalent external contract. Prefer named paths for a finite command list; use a broad glob only when every match is independently discoverable and reviewable. Include authored repository `scripts/`, evaluation code, and canonical skill scripts in Knip's `project` scope, and declare dynamic roots that Knip cannot infer. Continue excluding generated or linked skill projections; when a repository-local canonical skill lives under `.agents/skills/`, make a narrow exception for its owned scripts while preserving the managed-tree exclusion. Audit each entry against its actual caller or documented operation, and review broad patterns for files they could silently bless. A passing Knip run does not prove entrypoint use. A script with no caller in the repository, such as a designer's drawing script left in a site's `docs/design/`, belongs in its author's own home rather than under an entry pattern: Knip rightly reports it unused (`apps-agenticecosystems.info`, November 2026). Operational scripts remain outside the product-source Vitest coverage threshold.

**Every published export is an entry point.** The `entry` list must reach the source behind every target in the `exports` map — map the built path back (`./dist/X.js` and `./dist/X.d.ts` become `src/X.ts`); `./package.json` is exempt. This is not bookkeeping: the conform repair runs `knip --fix`, which _deletes_ exports it reads as unused, so an entrypoint that is published but unreachable from `entry` loses genuine public API silently.

A glob that looks close enough is not enough — `src/main/*/index.ts` does not match `src/main/email/parse.ts`, and `src/cli/cli.ts` does not cover `src/cli/index.ts`. The audit reports the gap; adding the right glob is a judgment call left to the author, because the fix may instead be to correct the `exports` target.

[Back to contents](#contents)

### 4.10 Testing (capability: the repo ships tests)

When a repo ships tests, it exposes the whole suite through the bare `test` script. **Test at the architecturally significant boundaries, not at implementation units.** A significant boundary is a contract that others rely on: a supported API, CLI command, package export, service interface, or a documented module boundary that a dependency-cruiser rule names (§4.4). Tests enter there and assert what an outside caller can observe. A test of an internal unit is neither required nor the default: unit-level tests entrench the current decomposition, so a sound refactor breaks them without changing behaviour. Exporting an internal helper, or adding a seam, only so a test can reach it is an implementation-only seam and does not count as a boundary or as evidence.

The runner behind that idiom is repo-appropriate: Vitest is the recommended default for a repo with source to test, while a scripts-only governance repo may chain standalone `bun path/to/*.test.ts` programs or deliberately use `bun test` to glob them. Other scripts must invoke the governed entrypoint with `bun run test` (§4.7). The capability governs how the suite is exposed and what its evidence proves, not when it runs: which checks run at each phase of work follows the proportionate verification principle (§4.2.5).

When a repo selects Vitest by carrying `vitest.config.*`, all of the following apply:

- `"test": "vitest run"`, `"test:coverage": "vitest run --coverage"`, `"test:watch": "vitest"`. The one other form `test` may take is the vendored packages' verify steps and then `vitest run`, so that the suite also proves each vendored copy unedited, as [`ki-repo-packages`](../../ki-repo-packages/SKILL.md)' [consumer standard](../../ki-repo-packages/references/standard-package-repositories.md#414-the-consumer-standard) requires: one or more `bun run self:<package>:verify` steps joined by `&&`, such as `bun run self:stoa:verify && bun run self:kg:verify && vitest run`. Each step counts only where its `self:<package>:verify` script is exactly a vendoring tool's `verify`: `bun`, `node` or `tsx` on an existing tool file, with `verify` as its one argument, inside a vendored copy's folder, `packages/<name>/` or `packages/<name>-<part>/`, whose `<name>-lock.json` is at the repository root. The runner comes last and alone; a runner placed first, any other command, another separator such as `;` or `||`, or a changed runner fails `TEST-1`. `test:coverage` and `test:watch` stay exactly as above.
- `vitest.config.ts`: `globals: true`, `environment: 'node'`, `include: ['src/**/*.test.ts']`, `fileParallelism: false`, v8 coverage with `reportsDirectory: 'reports/coverage'` and **100% thresholds on all four metrics** (lines / functions / branches / statements), read against code reachable from the supported interfaces and measured by tests that enter there. `src/**/*.test.ts` is where test files live, beside the source tree; it says nothing about what they test.
- The coverage `exclude` list always drops `src/**/*.test.ts`; **which other modules are excluded is artifact-specific** (e.g. an MCP excludes `mcp-server/index.ts`, `tools/**`, `utils/annotations.ts`) and is owned by that artifact's skill, not here.
- **Executable helper scripts are operational tooling, not shipped `src/`, and remain outside Vitest's coverage profile.** A repo's `scripts/` (repo tooling, eval harnesses) and a skill's bundled checkers may carry standalone self-tests behind the bare `test` idiom without adding `vitest.config.*`; the 100% source-coverage rules do not apply to that runner-neutral profile. Their absence of self-tests is not automatically a coverage gap.
- **Monorepo variant (§4.4).** The `src/**` globs above are the **flat-shape** form. In a monorepo each workspace scopes them to its own source root: `include`/`exclude` match that workspace's test files (e.g. `include: ['apps/site/scripts/**/*.test.ts']`), and Vitest writes coverage to that workspace's `reports/coverage` — for example `apps/site/reports/coverage` — never the repository root. The 100%-threshold rule and the `*.test.ts` exclude are unchanged; only the paths become workspace-relative.

`reports/` is the reserved disposable-report namespace supplied by `ki-repo` and ignored at every workspace depth. Test and analysis tools must be configured to write generated reports there rather than relying on a growing list of tool-default ignore rules. Build artifacts remain in their semantic seams such as `dist/`; source fixtures, snapshots intentionally reviewed in Git, and durable evaluation definitions are not reports and remain committed.

Coverage is evidence of supported behaviour, not a reason to introduce an implementation-only test seam, and the 100% thresholds are met through the supported interfaces, never by testing internals directly or by annotating paths no supported input reaches. Start a coverage-gap investigation at the nearest supported API, CLI, or other public boundary and prove every reachable path through an externally observable result. Remove a path that no supported input can reach instead of preserving it solely to satisfy a coverage threshold. Where that seam is worth more than a habit, state it as a dependency-cruiser forbidden rule (§4.4): a suite that _may not_ import past the boundary is checkable, while a suite that _should not_ is an intention the next contributor will not read.

**Assert the referent, not the reference.** A test that checks output carries a pointer — a `marker-end="url(#arrow)"`, a registry key, an import specifier — proves only that the pointer was written, never that its target exists, resolves, or is the right kind of thing. The gap is silent by construction: the suite stays green while the referenced definition is absent or of the wrong element type entirely, and only inspecting the rendered or executed result reveals it. Where a reference has a resolvable target, assert that target's identity and shape in the same test.

**Take the instruments in order, and annotate last.** An unreached line has four remedies: cover it from the supported boundary, refactor so the arm that cannot be taken stops existing, delete it as dead code, or annotate it with `/* v8 ignore */`. Work down that list, never up it. A refactor is usually available where a branch is an artefact of how the code was written rather than of what it does — a ternary whose second arm an earlier assignment forbids, a wrapper loop whose exit condition is checked twice — and it leaves the file shorter and the intent clearer than an annotation over the same lines. An annotation is legitimate only where no supported input can reach the line and the line still earns its place: a filesystem race between a check and the operation it guards, a cross-check subsumed by a hash no caller can forge, an optional-chain arm the coverage provider counts but the schema forbids. Each one carries a comment **at the line** naming the specific reason, because an ignore whose reason has stopped being true reads as settled and nobody re-derives it. An ignore standing in for a fixture nobody wrote is the same dishonesty as a lowered threshold, and an excluded module must contain no decision about the repository's subject matter. Density is the signal to watch: when one module holds most of a repository's annotations, read that module before trusting the number.

**Coverage mechanics that mislead.** A failed run writes no coverage report at all — the reports directory is absent rather than stale — so residue can only be measured from a passing run, and a measurement taken while a second writer shares the checkout is not evidence either (concurrent runs share `reportsDirectory` and delete each other's temporary files). Read the residue from `reports/coverage/lcov.info` rather than the terminal summary: its `BRDA:<line>,<block>,<branch>,<taken>` records name exactly which arm went untaken, which is what separates a provider artefact from an untested path, and `FN:`/`FNDA:0,` pairs name the uncovered function. v8's ignore directives bind to statement boundaries; one placed on an expression-continuation line silently does nothing, which looks identical to an annotation the provider disagreed with.

**A test that starts a headless browser proves it left none.** It follows the headless-browser rule in [4.2.6](#426-the-users-working-environment) (throwaway profile, pid recorded, closed in `afterAll` and on exit and signals, dying with its parent, profile deleted), and the suite carries a test, or a final step, that lists the processes it started and fails if any is still running or any profile directory remains, including after a failing test. A leak found in a suite is fixed in the suite, not left to the housekeepers' reaper.

**Tests never touch the real home or runtime state.** A test runs against a temporary home and fixtures it creates and passes in, never the user's real home folder, agent state such as `~/.claude`, `~/.codex` or editor storage, or any other live store; and a suite clears the runtime environment variables it inherits, such as `CLAUDECODE`, `CLAUDE_CONFIG_DIR`, `CLAUDE_CODE_DISABLE_AUTO_MEMORY` and `CODEX_HOME`, before each test and restores them after, so a run inside an agent session behaves as it does in CI.

**A gate that reports machine load as failure is not a gate.** A suite that drives a real transport, process, or filesystem needs a timeout allowance above the runner's default, set once in the runner configuration rather than scattered per test. Keep it bounded — generous enough that a loaded machine passes, short enough that a genuine hang still fails — and state the reason beside it.

Interface-level fault injection is the narrow exception: it may model a documented boundary failure that the ordinary public entrypoint cannot exercise deterministically. Keep the injection outside implementation internals and record why the supported boundary cannot produce that failure. Do not use fault injection merely to make an internal branch covered.

[Back to contents](#contents)

### 4.11 Compiled build & CLI (capability: the repo compiles to `dist/`)

When a repo ships a compiled `dist/` (it has `tsconfig.build.json`, or `build` is a `tsc` call):

- `"build": "tsc -p tsconfig.build.json"`. `"files": ["dist"]`.
- `tsconfig.build.json` extends `tsconfig.json`: `noEmit: false`, `declaration` + `declarationMap`, `outDir: ./dist`, `rootDir: ./src`, `allowImportingTsExtensions: false`, `noUncheckedIndexedAccess: true`, `exclude: [..., "**/*.test.ts"]`.
- **CLI chmod rule.** `build` appends `&& chmod +x dist/cli/cli.js` **iff** `src/cli/` exists, and chmods **nothing else** — in particular **not** a server/`mcp-server` bin. (Package managers set `+x` on `bin` targets at install, and launchers invoke via `node`, so the entry bin needs no chmod; the executable CLI does.) A `build` that chmods a path with no matching `src/` dir, or omits the chmod while `src/cli/` exists, is drift.
- **Monorepo variant (§4.4).** In a monorepo the compiled output lands under the owning workspace (`packages/domain-core/dist`, `apps/ingress/dist`), and the workspace's `files`/`clean` entries and the root `.gitignore` reference that workspace-scoped path, not a root `dist/`. A website's `apps/site/dist/` seam is owned by `ki-repo-website`, its command semantics by the selected content/app implementation, and Cloudflare serving by [`ki-repo-website-cloudflare`](../../ki-repo-website-cloudflare/SKILL.md); this section governs the `tsc`-compiled case.

A non-`tsc` build (for example Eleventy or Vite) is outside this section — the repository compiles by another toolchain; only the governed script surface in §4.6 and the core (§4.5–§4.9) apply.

[Back to contents](#contents)

### 4.12 .env discipline (capability: the repo reads env config)

When a repo reads environment config (it has `.env*.example`, or calls `process.loadEnvFile`):

- A committed `.env*.example` template; real `.env.*` files are gitignored, the root `.gitignore` covering at least `.env` and `.env.local`.
- `NODE_ENV=development` appears **only** in dev/inspect scripts (never in `start`/`build`/`test`).
- The config loader calls `process.loadEnvFile()` inside a try/catch for Node/Bun parity (§4.7).

Whatever the capability, Git tracks no real `.env` or `.env.<name>` file at any depth; only `.example` and `.sample` templates are committed. A file holding only public build settings is no exception: the audit fails it, and the remedy is the owner's.

The variable **names/prefix** and which vars exist are artifact-specific (e.g. an MCP uses `MCP_<APP>_*` with the shared access-level + audit-log block) and live in that artifact's skill.

[Back to contents](#contents)

#### 4.12.1 XDG Base Directory paths (capability: the repo resolves a config/data/cache/state directory on the host)

When a script computes a filesystem path for its own or another tool's config, data, cache, or state directory, it honours the corresponding [XDG Base Directory](https://specifications.freedesktop.org/basedir/latest/) env var (published by [freedesktop.org](https://www.freedesktop.org/), the cross-desktop-standards project the spec lives under), falling back to the spec's own default only when the var is unset:

| Directory | Env var | Spec default |
| --- | --- | --- |
| config | `$XDG_CONFIG_HOME` | `~/.config` |
| data | `$XDG_DATA_HOME` | `~/.local/share` |
| cache | `$XDG_CACHE_HOME` | `~/.cache` |
| state | `$XDG_STATE_HOME` | `~/.local/state` |

A bare `join(homedir(), '.config', ...)` with no env-var check is the anti-pattern: it silently diverges from a machine that has repointed the var (e.g. a chezmoi-managed dotfiles setup exporting `$XDG_DATA_HOME` for a non-default `chezmoi` source dir).

[`ki-env-binding`](../../../environment/ki-env-binding/SKILL.md) and [`ki-repo-dotfiles-chezmoi`](../../ki-repo-dotfiles-chezmoi/SKILL.md)'s render path are the reference implementations (see their `references/standards.md`).

This does not license inventing a path a tool doesn't already use — mcporter's `~/.mcporter/mcporter.json`, for instance, is that tool's own fixed convention, not one this standard overrides; the rule applies only where the repo itself is choosing the config/data/cache/state location.

[Back to contents](#contents)

### 4.13 `.ki.toml` — `[skills.ki-engineering]` (core)

`script_exclusions` applies only to externally constrained bare names in the repository root manifest. It does not enumerate artifact-owned scripts inside a selected workspace package.

A governed repo declares a `[skills.ki-engineering]` table. Presence marks "the engineering standard applies here" (the selector for the common layer). Following the `.ki.toml` table-per-skill contract (owned by `ki-repo`), the table is minimal — capabilities are auto-detected from markers (above), so no profile field is needed. A repo that deliberately diverges declares it explicitly:

```toml
[skills.ki-engineering]
# This repo fully conforms, so it declares no checks. A named check may be recorded
# below with a boolean when a local review needs an explicit exception note.
```

The table accepts two optional direct keys, besides its two sub-tables. `script_exclusions` is an array of exact externally constrained bare script names (§4.6). Every entry MUST be a non-empty unique string, name an existing package script exactly, contain no pattern syntax, remain outside every declared skill's script claims, and use neither the `ki:` nor `self:` namespace. A valid exclusion satisfies the complete-set check and permits that external bare script to remain outside the normal ownership namespaces; malformed, duplicate, stale, patterned, namespace-overlapping, or owner-overlapping entries fail the script contract rather than suppressing it. `dependency_holds` is an array of `"<name> — <reason>"` strings recording deliberate dependency holds (§4.5): every entry MUST be unique, name the held package exactly (the pinned Bun runtime as `bun`), and carry a reason after the ` — ` separator; a hold whose package has no available update is stale and flagged for removal.

Its optional `[skills.ki-engineering.served_urls]` table declares the served URLs a browser script may import that are not files, the one exemption `no-unresolvable` allows (§5.1). Each key is a root-anchored directory prefix such as `"/assets/"` (a leading and a trailing `/`, no `..`) and each value a non-empty reason, as in `"/assets/" = "Eleventy copies the vendored engine to this path in the built site"`. A malformed key or an empty reason is a TOML-2 warning and the entry does not count.

Its optional `[skills.ki-engineering.checks]` table accepts only exact mechanical rubric IDs as boolean values. The checker validates both the key set and value type, but a `false` value is an explicit local diagnostic record — it does **not** suppress a finding or turn a judgment criterion into a pass, with one exception: `DESIGN-2 = false` is the recorded exemption of the boundary checker (§4.4) and reports that mechanical check as not applicable. A reviewer records the reason next to the entry and resolves it through the owning repository's change process.

Repo shape (flat vs monorepo, §4.4) — which drives engineering's workspace-aware type-checking — is read from the standard Bun `workspaces` array in `package.json`, not from here. Keeping the shape signal in `package.json` means standard tooling (Bun, syncpack) sees it too, rather than hiding it behind a bespoke `.ki.toml` extension.

The checker **validates down**: any key under `[skills.ki-engineering]` is drift (the table is a conformance marker; the only allowed sub-structures are the `[skills.ki-engineering.checks]` and `[skills.ki-engineering.served_urls]` tables), so a typo or a stale override surfaces rather than silently doing nothing.

[Back to contents](#contents)

## 5. Reference

The material below is what a tool reads and a person only looks up. Each rule in section 4 that needs it names the part it points to.

### 5.1 The boundary checker's resolution settings

The settings [4.4](#44-repo-shapes--flat-vs-monorepo-core) requires of a boundary checker's ruleset:

Configure it explicitly rather than by default: `enhancedResolveOptions` with `exportsFields: ['exports']`, the `conditionNames` the repository's imports actually take, and an `extensions` list covering both source and declaration files, because a dependency published through subpath exports — `@modelcontextprotocol/sdk/server/mcp.js`, a workspace package's `./view-model` — does not resolve without them and the rules that name it then pass over an absent edge. `tsConfig: { fileName: 'tsconfig.json' }` so path aliases resolve the way the compiler resolves them; `doNotFollow: { path: 'node_modules' }` so third-party packages stay leaves the rules can still match on; `tsPreCompilationDeps: true` so type-only imports are visible, because a type-only import crosses a boundary exactly as a value import does and the compiler's emit is not the module's own import list. A runtime-provided module scheme the resolver cannot see on disk, such as a Worker's `cloudflare:workers`, is declared in `builtInModules.add` so it resolves as a built-in instead of being exempted from `no-unresolvable`. Two rules are the baseline every ruleset starts from — `no-circular`, because a cycle is two owners disagreeing about which is on top, and `no-unresolvable`, which is what converts the silent failure above into a reported violation. The `to` of both holds exactly the one key that names its failure (`circular`, `couldNotResolve`), with a single declared exception: an import of a served URL, such as `/assets/engine.js` in a browser script, is a path the browser fetches from the built site and not a file, so `no-unresolvable`'s `to` may add a `pathNot` made only of `^<prefix>` patterns (a string, an array, or `|`-joined) for prefixes declared under `[skills.ki-engineering.served_urls]` with a reason (§4.13). Any other extra key, a pattern that is not exactly a declared prefix, or an undeclared prefix fails DESIGN-2, so an unresolvable import elsewhere is still a violation. Anchor each rule on a package or area root, through small named helpers (`owners('view-model')`, `areas('domain', 'providers')`, `workspace`, `testFile`) rather than regexes spelled out at each use, so that a resolved import landing in a package's built `dist` and a relative import landing in its `src` are matched as the one owner they are. Give each rule a `comment` stating what the boundary means rather than restating the pattern: the comment is what a violation prints, and it is the only explanation the contributor who trips it will read.

[Back to contents](#contents)

### 5.2 The boundary checker's install root

How [4.4](#44-repo-shapes--flat-vs-monorepo-core) keeps the boundary checker's own toolchain from passing vacuously:

Keep the checker in its own install root — `tooling/depcruise/package.json`, private, depending only on `dependency-cruiser` and a supported TypeScript, resolved by nothing else in the repository — and have the gate drive that root's binary rather than a bare `depcruise` against the repository's own install. A separate root is invisible to an ordinary `bun install`, so a fresh clone, or a pull that first introduces it, has no checker until someone installs it by hand: the root `prepare` script runs `bun install --frozen-lockfile --cwd tooling/depcruise` after its other steps. Use `prepare` rather than `postinstall`, which would also run when a consumer installs the published package, where the root does not exist. The suite must not reinstall that root on every run: an install rewrites `node_modules/.bin/depcruise`, replacing the proxy through which the audit observes native cruises, so install from the suite only when the checker is missing. Retire the separate root, with its `prepare` step and any CI install of it, once a `dependency-cruiser` release supports the repository's TypeScript. Then hold the tooling honest from the suite: assert that `getAvailableTranspilers()` reports typescript `available: true`, and assert on the shape of the graph rather than only on the violation count — a **module floor** near the real module count and a non-zero **cross-boundary type-only count**, so a parser that has stopped reading this repository fails instead of agreeing with it. A violation count of zero means nothing on its own; it means something only alongside evidence that the graph it was counted over exists.

[Back to contents](#contents)

### 5.3 What each workspace declares for Turborepo

The rest of the per-workspace rule in [4.4](#44-repo-shapes--flat-vs-monorepo-core):

The one exception is a workspace with nothing to build: a package consumed as source, whose entry points are the `.ts` files Bun runs natively, has no output to cache, and an empty `build` declared to satisfy a checker caches nothing — so `build` is expected only where the workspace emits something a consumer reads (a deployable's bundle, or an entry point published out of a build directory that nothing else fills), while `typecheck` and `test` are expected of every workspace. Those three are a **package-local lifecycle surface, not root namespace entries**: the ownership contract in §4.6 governs the repository root `package.json` only, so a workspace's bare `typecheck` — like the `deploy` and `preview` a deployable workspace owns — is governed by its artifact skill and is not an ungoverned script name. The root still exposes the repository's command surface in its own namespace, delegating to the graph (`turbo run build`, `turbo run test`). `dependsOn: ["^typecheck"]` is there for **correctness, not ordering**: once type-checks and suites read siblings' source through `paths` and aliases (§4.8), a change upstream must move the downstream hash, and only a dependency edge does that. Files that govern every workspace while living outside all of them — the shared config factory, the workspace-resolution helper, the base `tsconfig`s — belong in `globalDependencies`.

[Back to contents](#contents)

### 5.4 The Turborepo checks

What the mechanical audit checks of a workspace repository's task graph, as [4.4](#44-repo-shapes--flat-vs-monorepo-core) describes:

`TURBO-1` warns when a workspace repository has no readable, non-empty `turbo.json`; `TURBO-2` checks the workspace lifecycle scripts each workspace is expected to declare — reading its manifest entry points and deployable role to decide whether `build` is among them, an entry point under `dist/` or a sibling build directory being the signal — and their configured tasks in both directions, accepting a transit task with no script, one whose only key is a non-empty `dependsOn` that relays dependency hashes to the tasks that depend on it; `TURBO-3` checks explicit remote-cache intent, the local-cache ignore, root dependency boundaries, and `$TURBO_DEFAULT$` on mechanically identifiable deployables.

[Back to contents](#contents)

### 5.5 How DESIGN-2 proves a boundary checker

The mechanical audit of [4.4.1](#441-mechanical-boundary-evidence), in full:

`DESIGN-2` is hybrid. Its mechanical audit checks the contained ruleset, development-only isolated tooling, unrestricted global baseline and semantic error rules, explicit resolution, available TypeScript transpiler, complete product-source graph, resolved type-only edges wherever the source has relative type-only imports, and native failure proof. The proof runs under either test runner §4.10 allows behind the bare `test` entrypoint: Vitest, as `test: "vitest run"`, or Bun's own runner, as `test: "bun test"` optionally narrowed by path filters and no other options. At the root either runner may follow the vendored packages' verify steps, held to the same verify steps §4.10 sets for `TEST-1`; the runner is then the last command, after them, and anything looser is not a runner. Vitest still runs through the whole entrypoint, verify steps included. The proof is identified by what it runs, not by its file name: it is a test file (`*.test.*` or `*.spec.*`) beneath a source root that invokes dependency-cruiser (`depcruise` or the `dependency-cruiser` package) against the `.dependency-cruiser` ruleset. A test named for boundaries that does not do so, such as an import-purity test beside the proof, is ordinary suite content and not counted. The flat adapter discovers such a proof beneath `src/` and runs it under the root entrypoint. The workspace adapter expands literal and single-level `dir/*` workspace patterns, cruises root `src/` with each member's source roots: its `src/` and `scripts/`, and every directory its `tsconfig.json` `include` entries (their fixed prefix, so `**/*.ts` is the package folder itself) and `rootDir` name inside the member, so a package that keeps its sources flat in its own folder is cruised there, and runs the boundary tests under the owning member's entrypoint, or the root's when the member has neither; every proof must share one entrypoint, and that entrypoint's own suite must contain it. A proof held by a member is run by the root `test` script only if that script delegates to it: through `turbo run test` (with any other steps beside it), `bun run --cwd <member> test`, a Bun `--workspaces` or `--filter` run, a path naming the member such as `bun test <member>`, or a bare runner at the root that discovers it; otherwise the proof does not run in the test script and the check fails. Vitest runs through the entrypoint and reports in JSON; Bun's runner takes the boundary tests directly, from the directory owning the entrypoint, and reports through its JUnit reporter, and both reports are held to the same executed-assertion checks. Other workspace patterns, runners or options, and tests split across entrypoints, remain diagnostic failures. Source files that Git ignores, such as a built `dist/` or a bundled Storybook, and files inside a vendored copy, are not counted as source. A vendored copy is recognised only by a root `<package>-lock.json` that is a well-formed lock of the vendoring contract (version 1 with one flat map of SHA-256 digests, or version 2 listing folders that are the lock's own name or `<name>-*` with digests grouped by exactly those folders) whose recorded files all exist in the copy with their SHA-256, and whose `verify` the root `test` script runs as a command: `bun`, `node` or `tsx` on an existing tool file inside `packages/<package>/` with `verify` as an argument, directly or through a script (such as `self:<package>:verify`) reached by `bun run`, `npm run` or `pnpm run`; it covers `packages/<package>/`, each folder a version 2 lock lists, and a unit entry's own `path` only inside one of those folders. A file name alone, a malformed or unrelated lock (another tool's lock, missing or non-digest hashes), a lock with a missing or changed file, a verify token inside `echo`, a quotation, a comment or an argument, a verify script that runs no existing tool file, and a path outside `packages/<name>/` exclude nothing. Vendored and ignored files are and are excluded from the cruised graph wherever a member folder holds them beside authored source, matching the ruleset's own exclusion of build output. Discovery is not proof: actual passing assertions must be reported, and a private proxy must observe a native checker cruise that resolves a deliberate crossing and reports a semantic rule. The audit removes semantic forbidden rules, preserving `no-circular` and `no-unresolvable`, only in a fresh private source snapshot; a previously passing assertion must then fail and name an observed removed rule. A configuration-presence assertion alone cannot supply that evidence. Missing, skipped, disconnected, malformed, timed-out or loader-failing tests cannot establish enforcement. The snapshot excludes machine configuration, managed projections and source symlinks; only installed dependency trees, at the root and in each member, are shared, and cleanup runs after either outcome. Each tree is linked entry by entry: an installed package stays linked to the real install, while a workspace link, such as Bun's `node_modules/@scope/member`, lands on the snapshot's own member, so an import between members stays inside the snapshot. A workspace package still resolves to an absolute path, so a boundary test asserts on the tail of a resolved workspace path, never its exact repository-relative form. This executes trusted repository test code, as the existing native test audit does; it is source-mutation containment, not a security sandbox for untrusted tests.

[Back to contents](#contents)

### 5.6 The declared toolchain and the lint-staged block

The detail behind [4.5.1](#451-the-coverage-manifest--every-key-is-driven-by-an-owning-skill-core)'s toolchain paragraph:

**`lint-staged` + toolchain `devDependencies`.** The engineering and authoring audit/conform modes invoke a fixed toolchain directly, so that toolchain is **declared**, not merely implied: every repo carries `@biomejs/biome`, `@commitlint/cli`, `@commitlint/config-conventional`, `knip`, `rumdl`, `lint-staged`, `syncpack`, and `typescript` in `devDependencies`; Husky is retired, and `ki-repo` `HOOK-5` reports a `husky` still declared. The `lint-staged` block (the pre-commit fan-out) is a governed key — present in every repo, running `biome check --no-errors-on-unmatched` over staged code and `rumdl check` over staged authored Markdown, check-only and each called directly: the hook frame puts `node_modules/.bin` on `PATH`, so `PKG-6` warns on `bunx`, `npx` or `pnpm dlx` in the block, and fails a `--write` or `--fix` in it, because commit time checks and never rewrites. Formatting is CONFORM's work, or the formatter run by hand before staging. rumdl resolves its own scope from the authoring-owned `.rumdl.toml`, so a staged invocation needs no flag to suppress a repository-wide glob and no `--ignore-path`; the full authoring AUDIT still intentionally scans the repository. A root `knip.json` (§4.9) configures Knip — entry points + intentional ignores. **Knip replaced `depcheck`** (which false-flagged config-referenced toolchain deps — it would have `bun remove`d Biome — and found no dead code); `depcheck` / `node-jq` are no longer dependencies.

[Back to contents](#contents)

### 5.7 The hook frame and lines

The common local hooks of [4.5.2](#452-common-local-git-hooks), beyond their first sentence:

`ki-repo` composes the canonical hook for each primary shape and owns its frame: `#!/bin/sh`, the repository root, in `pre-commit` the empty-index exit `git diff --cached --quiet && exit 0`, a refusal naming any missing tool and its install step, then `PATH="$root/node_modules/.bin:$PATH"` and `export PATH`. This skill's package block supplies the refusal's package tools, `lint-staged`, `syncpack`, `biome` and `rumdl` in `pre-commit` and `commitlint` in `commit-msg`, and the content straight after the `PATH` step, each tool called without `bunx`. `.githooks/pre-commit` runs `lint-staged --quiet --no-stash || exit 1`, silent on success and printing only failures, and with `--no-stash` taking no automatic backup stash, so a failed or interrupted hook leaves no stash behind and the working files are never reset, then `syncpack format --check || exit 1`; the shape's own check-only lint lines, if any, follow that prefix, and nothing else: no hook calls `ki`. Every line checks and none rewrites, so a staged file that needs formatting fails the commit and is formatted by hand or by CONFORM before being staged again. Type checking, tests and the full `ki repo audit` are not hook content: they belong to the manual gate and CI, where `ki repo repair` stays as setup.

[Back to contents](#contents)

### 5.8 The released `ki` pin

What [4.5.3](#453-ci-workflow) describes, in full:

CI reads the release tag it installs from `.github/ki-version`, one exact `vX.Y.Z` line, and installs that release through its signed checksum manifest. No workflow, GitHub App or pull request proposes a bump: under XDR-KI-HARNESS-001 the organisation owner cuts each immutable `knowledgeislands/tools-ki` release, which builds on GitHub Actions with `GITHUB_TOKEN`, and then runs the post-release script in `tools-ki`, which moves `.github/ki-version` across the estate locally, acting as themselves through `gh`. A repository carries no `update-ki-pin.yml` and no `ki_pin` declaration; the legacy `ki_pin` key under `[skills.ki-engineering]` is retired and reported as a TOML-2 warning until removed. The checker warns on an inline pin, a malformed or unread pin file.

[Back to contents](#contents)

### 5.9 The compiled-TypeScript base

What [4.8](#48-tsconfigjson-core--profiled)'s compiled-TS profile adds to the universal invariants. Repos that compile TS to `dist/` (they carry `tsconfig.build.json`) additionally match the shared base the `mcp-*` repos use: `target`/`lib` `es2024`, `moduleDetection: force`, `types: ["node"]`, `allowImportingTsExtensions`, `verbatimModuleSyntax`, full `noUnusedLocals` / `noUnusedParameters` / `noImplicitReturns` / `noImplicitOverride` / `noFallthroughCasesInSwitch`, `include: ["**/*.ts"]`, `exclude: ["node_modules", "dist"]`.

[Back to contents](#contents)

### 5.10 The Biome and Knip values

The values [4.9](#49-biomejson--rumdl-config-core) refers to.

**`biome.json`** present and matching the shared config: git VCS + `useIgnoreFile`; formatter `indentStyle: space`, `indentWidth: 2`, `lineWidth: 120`; JS formatter `quoteStyle: single`, `semicolons: asNeeded`, `trailingCommas: none`; linter `preset: recommended` with `suspicious.noExplicitAny: off`; `assist.source.organizeImports: on`. The `$schema` pins the Biome version — bump it on the house Biome upgrade.

House defaults: `ignoreExportsUsedInFile: true` (an export referenced within its own file is not dead); `ignore` any active generated or managed discovery tree named above — **never** hand-edited, regenerated by codegen or activation; `ignoreDependencies` only for packages legitimately provided transitively by a meta-package (e.g. `googleapis` vending `google-auth-library`), with the reason recorded. A tool the committed hooks call is never an `ignoreDependencies` entry: the `husky` entry whose `config` names `.githooks/pre-commit` and `.githooks/commit-msg` makes it visible to Knip. `ignoreBinaries` covers a binary a test or script legitimately shells out to. Knip reports the managed-surface `ignore` entries as unused _configuration hints_, because nothing in `project` matches them; those entries are required by GEN-1 and the hint must not be acted on — removing them turns a passing check into a failing one. When native delivery lands, a stale `knip.json` (missing a new entry point) surfaces immediately through `ki repo audit`, not silent rot.

[Back to contents](#contents)
