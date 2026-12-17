---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-08T23:24:21Z
ki-status: in force
---

# Bootstrap standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Authoritative installed backpacks](#41-authoritative-installed-backpacks)
  - [4.2 Declarative repository selection](#42-declarative-repository-selection)
  - [4.3 Explicit activation scopes](#43-explicit-activation-scopes)
  - [4.4 Skill access in delegated work](#44-skill-access-in-delegated-work)
  - [4.5 Native repository operations](#45-native-repository-operations)
  - [4.6 First-time bootstrap](#46-first-time-bootstrap)
  - [4.7 Machine readiness for coordinating work](#47-machine-readiness-for-coordinating-work)
  - [4.8 Local backpack development](#48-local-backpack-development)
  - [4.9 Verified backpack selection](#49-verified-backpack-selection)
  - [4.10 Managed-state recovery](#410-managed-state-recovery)
  - [4.11 Unowned repository state](#411-unowned-repository-state)
  - [4.12 CI and direct automation](#412-ci-and-direct-automation)
  - [4.13 Scope and safety separation](#413-scope-and-safety-separation)

## 1. Introduction

This standard implements the architecture in [ADR-KI-HARNESS-012](../../../../docs/decisions/ADR-KI-HARNESS-012-compatible-harness-publication-and-governed-rubric-boundary.md). The sources behind its rules are in [the sources file](sources.md).

`ki-keystone bootstrap` is guidance for the delivered user setup and capability-activation model. It does not publish a rubric, register a native repository operation, or own public command grammar.

`tools-ki` owns the executable, backpack acquisition and inventory, activation, repository resolution, governed-rubric host, transactions, reporting, and diagnostics. Compatible backpacks own their published capability content and domain semantics.

Run `ki --help` for the installed command grammar. This standard explains the boundaries those commands preserve.

[Back to contents](#contents)

## 2. Scope

The user setup and capability-activation model, and the boundaries the `ki` commands preserve.

### 2.1 In scope

- The verified installed backpack set, and how backpacks are installed, replaced and uninstalled.
- Declarative repository selection through `.ki.toml`, and the user and repository activation scopes.
- Skill access when work is delegated into another repository.
- Native repository operations and what they never execute.
- First-time bootstrap, and the machine-readiness checklist for coordinating work.
- Local backpack development, verified backpack selection and its released-backpack mode, managed-state recovery, unowned repository state, and CI and direct automation.
- The separation of user and repository state.

[Back to contents](#contents)

### 2.2 Out of scope

- The installed command grammar: `ki --help`.
- The executable, backpack acquisition, activation, repository resolution, rubric host, transactions, reporting and diagnostics: `tools-ki`.
- The schema, creation and declared coverage of `.ki.toml`: `ki-repo`.
- What happens from the opener onwards in coordinating work: `ki-coordination`'s Bootstrap.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Canonical backpack** | `knowledgeislands/ki-agent-backpack`, always registered and installed by `ki bootstrap`, and never uninstalled. **Standard:** this one, [4.1](#41-authoritative-installed-backpacks) |
| **Released-backpack mode** | The verified backpack selection in which an installed backpack resolves from its verified release archive rather than a local checkout: the default, between a repository's ordinary current declaration and a vendored copy. **Standard:** this one, [4.9](#49-verified-backpack-selection) |
| **Activation** | Changing the managed discovery links and configuration that make a skill available, for the user's runtimes or for one repository; separate from installing a backpack. **Standard:** this one, [4.3](#43-explicit-activation-scopes) |
| **Ready to coordinate** | The result when every step of the machine-readiness checklist passes. **Standard:** this one, [4.7](#47-machine-readiness-for-coordinating-work) |
| **User state** | The XDG-owned backpack registry and data, configuration, cache, state, and user-runtime activation. **Standard:** this one, [4.13](#413-scope-and-safety-separation) |
| **Repository state** | `.ki.toml`, repository-scope activation links, and registered native-operation writes. **Standard:** this one, [4.13](#413-scope-and-safety-separation) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 Authoritative installed backpacks

One verified, XDG-managed backpack set exists per user. The canonical `knowledgeislands/ki-agent-backpack` is always registered and installed by `ki bootstrap`; each additional compatible backpack is installed explicitly.

The backpack payload, configuration, cache, and mutable state occupy separate XDG-owned locations. `ki diag --full` reports the effective paths.

`ki backpack install <backpack-id>` acquires the selected backpack from immutable release evidence verified by the installed `ki` release when it is not yet installed, and leaves an installed one as it is. `ki backpack reinstall <backpack-id>` atomically replaces an installed backpack from that evidence, once it has no active skills and is not development-linked. `ki backpack list` and `ki backpack info <backpack-id>` inspect the installed set.

Verified installed compatible backpacks are the sole source of registered capabilities and operations.

A local backpack checkout, a cached temporary acquisition, a repository `.ki/` directory, or a runtime-discovery link cannot supply a missing capability or substitute for integrity verification.

If a required backpack is unavailable, untrusted, or incompatible, the command must fail with recovery guidance before repository or runtime state changes.

The canonical backpack cannot be uninstalled. `ki backpack uninstall <backpack-id>` applies only to an installed non-canonical backpack and removes it only after ownership checks pass.

[Back to contents](#contents)

### 4.2 Declarative repository selection

`.ki.toml` declares the skills that govern one repository. `ki-repo` owns that declaration and its rules: the file's schema and creation, declared coverage, how a bare skill name resolves against the declared backpacks, the native configuration and activation flow, and the local registry of addressed repositories, in [the `.ki.toml` contract](../../ki-repo/references/standard-configuration.md)'s [4.3](../../ki-repo/references/standard-configuration.md#43-backpacks-and-the-skills-namespace), [4.12](../../ki-repo/references/standard-configuration.md#412-scaffolding--ownership) and [4.13](../../ki-repo/references/standard-configuration.md#413-local-registry).

What bootstrap adds is where the selected skills come from: the native resolver resolves only them, from verified installed compatible backpacks ([4.1](#41-authoritative-installed-backpacks)), and validates every explicit dependency. It never injects a baseline, infers an undeclared skill or silently renames a declaration, and a missing, incompatible, undeclared or untrusted skill is a fail-closed error before an operation writes.

[Back to contents](#contents)

### 4.3 Explicit activation scopes

Backpack installation and skill activation are separate. Installing a backpack does not activate all its skills.

`ki skill add <skill>` and `ki skill remove <skill>` change only the managed discovery links and configuration for the detected user runtimes.

`ki repo skill add <skill>` and `ki repo skill remove <skill>` change only the selected repository: its `.ki.toml` declaration and managed repository-runtime discovery links. They do not alter user activation or uninstall a backpack.

Activation resolves a bare skill name only when one installed backpack provides it. Ambiguous, missing, foreign, altered, or escaping targets fail closed. Existing KI-managed links are re-pointed only through the command's explicit replacement option.

[Back to contents](#contents)

### 4.4 Skill access in delegated work

A session can invoke only the user-scope skills (the process skills) and the skills projected into the repository it started in. It does not gain the target repository's declared skills by working there, so a recipient sent into another repository may lack a governance skill that repository declares. Observed for Claude Code (`.claude/skills/`) and Codex (`.agents/skills/`) on 2026-10-04; Cowork has not been verified.

A delegator sending work into another repository therefore names each governance skill the work needs with a readable source: the target's projection (`<target>/.agents/skills/<name>/SKILL.md` or `<target>/.claude/skills/<name>/SKILL.md`) or the canonical backpack source. The recipient reads that file when the skill is absent from its own list, rather than discovering the gap by a failed invocation. `ki repo audit --skill <name>` runs from the target repository without runtime invocation. A missing or dangling projection is reported as an activation repair, not repaired by the recipient.

[Back to contents](#contents)

### 4.5 Native repository operations

A governance skill may publish a compatible in-process rubric catalogue for its mechanical operations. `ki repo educate`, `ki repo audit`, and `ki repo conform` resolve the selected repository's declarations and execute the applicable catalogues in dependency order through one host-owned model.

Scoped execution may run only a compatible skill declared by that repository. A clean clone therefore needs the verified installed backpacks that provide its declarations before native maintenance can run.

AUDIT is read-only. CONFORM validates the complete proposed write set, preserves the physical repository boundary, honours dry-run, commits safe writes transactionally, and re-audits.

The host never executes `scripts/govern.ts`, `.ki/bin` wrappers, copied checkers, a nearby backpack checkout, or an ad hoc child process as a fallback.

[Back to contents](#contents)

### 4.6 First-time bootstrap

`ki bootstrap` establishes the minimum user environment:

- detect supported local agent runtimes;
- create the KI user configuration when absent;
- install or restore the verified canonical backpack; and
- activate the core user skills, `ki-keystone` and [`ki-work`](../../ki-work/SKILL.md), for each detected runtime; `ki-keystone` carries this bootstrap guidance and `ki-work` the work subcommands that were once skills of their own.

Repeated bootstrap is idempotent over correctly managed state. `ki bootstrap --refresh` redetects runtimes and rebuilds the recorded installed-backpack and managed user-skill inventory from current state.

Bootstrap does not declare governance in any repository and does not activate every skill in the canonical backpack. A host's shared store, a partial knowledge base under `ki-repo`'s [kind and stores](../../ki-repo/references/standard-repository.md#421-kind-and-stores), is given no `.ki.toml`, skill links or registry entry: its host declares it, and its links stay its only binding.

[Back to contents](#contents)

### 4.7 Machine readiness for coordinating work

This checklist is the one path from a fresh machine to a working coordinator. It lives in this skill so that a hook or an output style that fails silently has one accountable place; `ki-coordination`'s Bootstrap begins at the opener and cites this as its "Before the opener" step. How a hook is shipped, installed and registered is set once in the backpack hooks README's [How hooks are expected to work](../../../../hooks/_index.md#how-hooks-are-expected-to-work); steps 2 and 5 apply it. Run it on a fresh machine, after a chezmoi, backpack or runtime change, and whenever a coordinator looks right but drifts. Each step says what to check and who repairs a failure; no step copies or edits files across the source, installed and runtime-discovery surfaces.

1. **Tools and checkouts.** Workstation tooling has installed `ki`; the Capital and its repositories are cloned at the paths `ki registry` records; each checkout is fetched and level with its remote, because a work package behind its remote bootstraps on stale state. Repair: the workstation tooling for tools, `ki registry` for paths, a fast-forward pull for a checkout behind.

2. **User environment.** `chezmoi apply` has placed the runtime files for Claude Code and Codex, registered `hooks/coordinator-reminder/coordinator-reminder.sh` from the installed backpack at `~/.local/share/ki/backpacks/<org>/<backpack>/hooks/`, never from a checkout, at `SessionStart` and `UserPromptSubmit` for each runtime, and linked the Claude Code output style `~/.claude/output-styles/ki-coordinator.md` to the primary backpack checkout's `output-styles/ki-coordinator.md`; Codex has no output style, so its binding is the hook alone. Check: `readlink ~/.claude/output-styles/ki-coordinator.md` resolves into that checkout and `chezmoi diff` shows nothing pending for those targets. Repair: chezmoi, never a hand edit under `~/.claude` or `~/.codex`.

3. **Backpack and process skills.** `ki bootstrap` has installed the canonical backpack and activated the core skills, `ki-keystone` and `ki-work`, whose `design` subcommand runs the design loop. Check: `ki bootstrap --refresh` runs clean and `ki skill` lists `ki-work`. Repair: `ki`.

4. **Package-home declarations.** The package-home repository's `.ki.toml` declares `ki-work`, [`ki-work-roadmap`](../../../work/ki-work-roadmap/SKILL.md), `ki-work-package`, [`ki-delegation`](../../../agentic-ecosystems/ki-delegation/SKILL.md) and `ki-coordination`; `ki repo skill add` has projected them; and the package-home repository's tracked `.claude/settings.json` selects `"outputStyle": "ki-coordinator"`. Check: `ki repo audit --skill ki-coordination --repo <package-home>` and `ki repo audit --skill ki-work-package --repo <package-home>` pass. Repair: the package-home repository's own committed configuration.

5. **The hook works.** From the actual package-home checkout, feed the hook a synthetic owner message and read its line back:

   ```bash
   printf '{"hook_event_name":"UserPromptSubmit","cwd":"%s"}' "$PWD" | ~/.local/share/ki/backpacks/<org>/<backpack>/hooks/coordinator-reminder/coordinator-reminder.sh
   ```

   It prints one JSON object whose `additionalContext` opens "In coordinating work only". Silence from the package home means `jq` is missing, the checkout does not declare `ki-coordination`, or the script is not where chezmoi registered it; silence from a repository that does not declare `ki-coordination` is correct.

6. **The style works.** Open a session in the actual package-home repository and send a message: the hook's line is present and the reply takes the `ki-coordinator` shape, the reply forms in a conversational session and the heading and banner after a coordinating opener. In an open Claude Code session, `/output-style` shows `ki-coordinator` selected; a Codex session has no style and shows readiness by the hook's line alone. A reply without heading and banner after a coordinating opener means the style link or the settings selection is wrong: return to steps 2 and 4.

7. **The opener.** Each work's opener comes from `ki-coordination`'s [Opening work](../../../work/ki-coordination/references/standard-opening.md#43-opening-work) templates, filled from its `_index.md`. Its session is named by its thread line, in the agent host's own way (runtime-specific: `claude --name "<thread line>"` in Claude Code). The thread line takes one of these forms, the work id read from `_index.md`:

   - `<role glyph> 🔑 <work-id>`: the glyph of the role `_index.md` names under `ki-work-package`'s [role standard](../../../work/ki-work-package/references/standard-roles.md#46-thread-line).
   - `🧵 <work-id>` while the work has no role yet.
   - `<role glyph> <package>@<role>`, its seat's id, for a seat working in a package without its keys.

   Where the seat's actor is named in the Cairn store's roster, its name comes first and the form in brackets, as in `claude --name "Alder (🪨 🔑 cairn.apex)"`; an unnamed seat keeps the bare form.

   The opener names the same line in its `Session:` line and tells the session to rename itself to it as its first act. It also tells the session to delegate its work to its agent host's own subagents, stay responsive while they run and check what they return before posting it. Start the session in the actual package-home checkout under that name and paste the explicitly owner-approved opener, including regular/ad hoc work without changing its level; `ki-coordination`'s Bootstrap takes it from there.

A member home must be the existing deliberately approved regular/ad hoc exception, declared in Scope and discoverable through its parent's coverage/home reference; no Project-home exception or package move is implied. An explicitly opened regular coordinator needs the same capability checks, unless its specific owner-approved exception covers the opening, as Acquire intake already has. A package, regular level or successful checklist never opens a coordinator; conversational capture remains available. Missing or ambiguous reader/home evidence is surfaced rather than guessed.

**Ready to coordinate** is the result when every step passes; the first reply after the opener is then the full re-bootstrap report, heading and banner exact. Any failing step is not ready: name it, repair it with its owner's tool, and run the checklist again. A later `ki doctor` check in `tools-ki` may carry steps 1 to 5; readiness never depends on it before it exists.

[Back to contents](#contents)

### 4.8 Local backpack development

Installed verified payloads remain authoritative during ordinary use.

`ki dev local set <backpack-id> <local-backpack-path>` validates and remembers the local checkout without enabling it. `ki dev local on [backpack-id]` is the explicit development-only exception for one configured backpack; it switches that backpack's payload to the recorded source. `ki dev local off [backpack-id]` restores the verified archive.

A nearby checkout is never selected implicitly.

While `ki dev local on [backpack-id]` is active the selected checkout is live, so every `ki` invocation on the machine resolves governance through its **working tree**, uncommitted edits included. Governance is then no longer a fixed input: editing the backpack changes how `ki repo audit` and `ki repo conform` behave everywhere, immediately, including in sessions that did not make the edit. A rubric criterion can appear, change level, or acquire a new dependency underneath work already in progress, and a repository's audit result can move with no change to that repository at all.

The exposure is widest where backpack edits and backpack-dependent verification overlap in time, which is most likely when either is delegated: a worker editing the backpack and a worker auditing repositories against it are, in development mode, sharing one mutable input. Separating them in time removes the interaction, and `ki dev local off [backpack-id]` removes it entirely by resolving the run against the verified archive, which is what makes a result reproducible or comparable across sessions.

`ki diag --full` distinguishes the two cases after the fact. `Installation` and the local backpack `source` and `mode` lines say whether governance came from a mutable tree, so an audit or conform result that moved while the target repository did not is explained there rather than in the repository.

[Back to contents](#contents)

### 4.9 Verified backpack selection

Each installed backpack resolves from one source at a time, selected per backpack for the whole machine. Every skill linked from it, in user scope and in every repository on the machine, follows that selection. A repository can also hold a skill outside both sources, as a vendored copy under `ki-repo`.

| Source | A skill resolves from | It moves when | Selected by |
| --- | --- | --- | --- |
| **Released**, the default | The verified archive of the backpack's release: for the canonical backpack, the revision the installed `ki` release pins | A newer release is installed | `ki bootstrap`, `ki backpack install <backpack-id>`, `ki dev local off [backpack-id]`, `ki backpack reinstall <backpack-id>` |
| **Development** | The recorded checkout's working tree, uncommitted edits included | Any edit to the checkout | `ki dev local on [backpack-id]`, after `ki dev local set` |
| **Vendored**, one repository's own | The copy committed in that repository | Its owner refreshes the copy | `mode = "vendored"` in the skill's `.ki.toml` table, under `ki-repo`'s [vendored skills](../../ki-repo/references/standard-configuration.md#434-vendored-skills) |

The **released-backpack mode** is the first row. It sits between a repository's ordinary current declaration and a vendored copy: a skill linked from a released backpack stays fixed until the next verified release is installed, as a vendored copy does, yet nothing is committed into the repository, and the owner never refreshes a copy by hand. It is part of verified backpack selection, not a mode of its own: `.ki.toml`'s `mode` keeps its two values, and a repository's `"current"` declaration resolves through whichever source the machine has selected. There is therefore no released mode for one repository alone. A repository that must keep a skill fixed whatever the machine selects vendors it.

Released is the default and the state to return to. `ki bootstrap` installs the verified release, a backpack with no recorded checkout is always released, and development is only ever the explicit exception of [4.8](#48-local-backpack-development). `ki diag --full` shows the selection: each recorded checkout under `locals` reports `mode: on` for development and `mode: off` for released.

Use the released mode wherever a result must be reproducible or comparable across sessions and machines: CI and direct automation ([4.12](#412-ci-and-direct-automation)), and any audit whose figures are reported as a check. Use development only while the backpack itself is being edited, and expect governance to move under it as 4.8 describes.

A released backpack moves only with a release. Each tool is released through its own formula in the shared Homebrew tap, with its own release cycle, and the canonical backpack's released revision is the one pinned by the installed `ki` release. To move it, upgrade `ki`, then, with development off, run `ki backpack reinstall knowledgeislands/ki-agent-backpack`, which replaces the installed archive with the newly pinned release. A compatible backpack other than the canonical one moves the same way when its configured release changes. After switching the selection or installing a release, start a new agent session, as [4.10](#410-managed-state-recovery) says.

[Back to contents](#contents)

### 4.10 Managed-state recovery

Backpack source, installed payloads, runtime-discovery links, and repository declarations are separate owned surfaces. A command refuses unfamiliar, altered, escaping, or unsafe managed state before it overwrites or removes anything. Treat that refusal as a diagnostic: inspect it with `ki diag --full`, `ki doctor`, or the applicable `ki backpack`, `ki skill`, or `ki repo skill` command rather than copying or deleting files across surfaces.

After a command changes a managed skill link or switches the selected development source, start a new agent session so the runtime re-scans its discovery directories. An already-running session is not evidence that the new activation is loaded.

[Back to contents](#contents)

### 4.11 Unowned repository state

Native operations execute only the declared catalogues resolved from verified installed backpacks. A repository directory, executable, manifest, or runtime payload does not become an operation source merely by being present.

Normal repository operations leave unowned material unchanged. They never infer ownership, run it as a fallback, or turn repository maintenance into a broad cleanup operation.

[Back to contents](#contents)

### 4.12 CI and direct automation

CI and direct automation explicitly establish the verified installed backpacks, then invoke the native `ki repo` operation required by the repository declaration.

They must pin or otherwise verify immutable release evidence according to the installed CLI's trust contract.

If acquisition, verification, registry loading, or declared-skill resolution fails, automation fails rather than falling back to vendored files or a checkout-local executor.

Recovery guidance must identify the failed layer: CLI release, backpack acquisition, backpack integrity, repository declaration, compatibility, or operation availability.

[Back to contents](#contents)

### 4.13 Scope and safety separation

User state comprises the XDG-owned backpack registry and data, configuration, cache, state, and user-runtime activation.

Repository state comprises `.ki.toml`, repository-scope activation links, and registered native-operation writes.

No unscoped operation infers or crosses either boundary.

Every mutating operation resolves its selected scope first, calculates and validates its complete write or removal set, and refuses unsafe state before any partial change.

[Back to contents](#contents)
