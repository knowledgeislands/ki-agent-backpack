---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-08T22:51:44Z
ki-status: in force
---

# Knowledge Islands tool-repository standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Scope: container, not contents](#41-scope-container-not-contents)
  - [4.2 Repository layout](#42-repository-layout)
  - [4.3 The executable — `bin/<tool>`](#43-the-executable--bintool)
  - [4.4 Developer delivery guides](#44-developer-delivery-guides)
  - [4.5 Versioning & releases](#45-versioning--releases)
  - [4.6 Change readiness](#46-change-readiness)
  - [4.7 Release readiness](#47-release-readiness)
  - [4.8 The distribution contract](#48-the-distribution-contract)
  - [4.9 Input and output contracts](#49-input-and-output-contracts)
  - [4.10 Capability conditionals](#410-capability-conditionals)
    - [4.10.1 Commit gate](#4101-commit-gate)
    - [4.10.2 Fatal Bats assertions](#4102-fatal-bats-assertions)
  - [4.11 Shared CLI conventions](#411-shared-cli-conventions)
    - [4.11.1 Diagnostic baseline](#4111-diagnostic-baseline)
    - [4.11.2 Human-readable tables](#4112-human-readable-tables)
  - [4.12 Manual authoring](#412-manual-authoring)
  - [4.13 The qualified `ki-repo-tools` marker](#413-the-qualified-ki-repo-tools-marker)
  - [4.14 What other skills own](#414-what-other-skills-own)
- [5. Reference](#5-reference)
  - [5.1 Repository layouts](#51-repository-layouts)
  - [5.2 Capability signals and the requirements they turn on](#52-capability-signals-and-the-requirements-they-turn-on)
  - [5.3 The assembled-artefact declaration](#53-the-assembled-artefact-declaration)
  - [5.4 Manual roff macros](#54-manual-roff-macros)

## 1. Introduction

This is the full, quotable standard behind the `ki-repo-tools` skill. A `tools-*` repo holds **one** standalone command-line tool, distributed by a `curl | bash` installer and a companion Homebrew tap formula. This document governs the **container** and shared public interface conventions language-agnostically. The reference implementations are `tools-mgit` (Bash) and `tools-ki` (TypeScript/Bun). The line-by-line audit items are in [rubric.md](rubric.md); the tracked external specs and in-house references are in [sources.md](sources.md).

The aim is that anyone who has used one Knowledge Islands tool can predict how the next one is installed, upgraded, versioned and asked for help, and that a checker can tell when a repository has drifted from that shape. The model is deliberately narrow: the standard judges the container, meaning the repository's shape and the wiring that keeps it honest, and a small public interface the tools share. It does not judge what a tool's own commands do.

The rules fall into five groups:

- **Shape and delivery** (the first eight rules): what a tool repository contains, how it is versioned and released, how it is installed, and what readiness a change and a release need.
- **Contracts** (input and output): how configuration and generated output are versioned.
- **Capability conditionals**: which further checks the repository's language and files switch on, and the commit gate that goes with them.
- **Shared CLI conventions and the manual**: how every tool answers help, diagnostics and completion, how tables are drawn, and how the manual page is written.
- **The marker and ownership**: how a repository opts in, and what other skills own.

The exact layouts, the table of capability signals, an example declaration and the manual macros are in [section 5](#5-reference).

[Back to contents](#contents)

## 2. Scope

The container of a `tools-*` repository and the small public interface its tools share.

### 2.1 In scope

- Applicability, the repository layout, the executable and the developer delivery guides.
- Versioning, releases, change and release readiness, and the distribution contract.
- Input and output contracts, capability conditionals, the commit gate and Bats assertions.
- The shared CLI conventions, diagnostics, tables, manual authoring and the `.ki.toml` marker.

[Back to contents](#contents)

### 2.2 Out of scope

- Whether a tool's own operations are correct, well-factored or fast: its author's concern.
- What other skills own, listed in [4.14](#414-what-other-skills-own).

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Tool repository** | A `tools-*` repository holding one standalone command-line tool, or one tool family, distributed by a `curl \| bash` installer and a companion Homebrew formula. **Standard:** this one, [1](#1-introduction) |
| **Tool family** | Several tools behind one front command in one workspace repository, each tool keeping its own executable, tests, version marker, tags, changelog, release and formula. **Standard:** this one, [4.1](#41-scope-container-not-contents) |
| **Front command** | The tool in front of a family, such as `ki`: it exposes the family's common commands and runs another tool of the family for every other command. **Standard:** this one, [4.11](#411-shared-cli-conventions) |
| **Primary bin** | The `bin/` file whose name matches the repository's `<name>`, or in a tool family the front command's `packages/<name>/bin/<name>`; the capability checks read its shebang. **Standard:** this one, [4.2](#42-repository-layout) |
| **Capability conditional** | A check that a repository signal, such as a shell shebang, a `package.json` or a manual page, turns on. **Standard:** this one, [4.10](#410-capability-conditionals) |
| **Diagnostic baseline** | The common execution context that `diag` and `doctor` report before tool-specific facts. **Standard:** this one, [4.11.1](#4111-diagnostic-baseline) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part, from the container to what other skills own.

### 4.1 Scope: container, not contents

This standard judges the **container** (the repo's shape) and a small shared public interface — it does **not** judge the quality of tool-specific operations. A shell tool must be shellcheck-clean and carry a bats suite; this standard checks those are **wired into CI** and that the suite's assertions can fail, not what they report. Whether a tool's own operations are correct, well-factored, or fast is its author's concern.

Applicability is declaration or structure: `[skills.ki-repo-tools]` in `.ki.toml` or a root `bin/` directory activates the complete audit. With neither, `ki repo audit --skill ki-repo-tools` reports one `NA` and stops. A declared repository without `bin/` and an undeclared repository with `bin/` remain applicable; the former fails the executable-container requirement and the latter is audited for the missing declaration.

One tool per repo. A repo that would ship two distinct tools is two repos, with one exception: a **tool family**, several tools behind one front command, may share one workspace repository. Each tool in it keeps its own executable, tests, version marker, tags, changelog, release and formula, under [4.2](#42-repository-layout), [4.5](#45-versioning--releases) and [4.8](#48-the-distribution-contract), and a library the tools share has no executable. `tools-ki` is the first: the `ki` front command over separately shipped `ki-<name>` tools.

[Back to contents](#contents)

### 4.2 Repository layout

A tool repository has a small, fixed set of root entries. The tree is in [5.1](#51-repository-layouts); in words:

- `bin/<name>` is the executable: required, and `chmod +x`.
- `install.sh` is the curl installer, the `curl | bash` contract. Expected.
- `tests/` or `src/tests/` holds the executable test suite: a `*.bats` suite under `tests/` for a shell tool. Expected.
- `.github/workflows/*.yml` holds CI, lint and test, on push or on manual dispatch only. Expected.
- `man/<name>.1` is the optional manual source; when present, mandoc runs in CI.
- `CHANGELOG.md` is the pre-1.0 baseline or the dated 1.0+ release history. Expected.
- `docs/guides/developer/` holds `definition-of-done.md`, the required repository-defined delivery-readiness guide, and `releasing.md`, the required repository-defined release guide.
- `README.md` and `LICENSE` are [`ki-repo`](../../../keystone/ki-repo/SKILL.md)'s job.
- `.ki.toml` carries the qualified `ki-repo` and `ki-repo-tools` declarations.

The requirements on these entries:

- **`bin/` with ≥1 executable file and both developer delivery guides are hard requirements** — their absence is a FAIL. Everything else is expected-but-optional (WARN when absent): a repo can be mid-scaffold.
- **CI may run on manual dispatch only.** A tool repository may trigger its CI and release workflows by `workflow_dispatch` alone, with no push trigger, because its local commit gate is the per-change check.
- The **primary** bin file is the one whose name matches the repo's `<name>` (a `tools-mgit` repo → `bin/mgit`); the capability checks read its shebang.

A tool family under [4.1](#41-scope-container-not-contents)'s exception keeps the root files above, less `bin/` and `CHANGELOG.md`, and gives each tool a workspace package, as the second tree in [5.1](#51-repository-layouts) shows:

- `packages/<name>/` is the front command, with its `bin/<name>` (the front's executable and the primary bin: required, `chmod +x`), its `CHANGELOG.md` (expected) and its `tests/` (expected).
- `packages/<tool>/` is each other tool, the same shape: `bin/<tool>`, `CHANGELOG.md`, `tests/`.
- `packages/<library>/` is a library the tools share, with no `bin/`.
- `install.sh` is one installer for the family. Expected.
- The other root files above stay at the root.

The requirements on a family:

- **Each tool's `packages/<tool>/bin/<tool>` is a hard requirement,** as `bin/` is for a single tool; a shared library has none.
- The primary bin is the front command's, `packages/<name>/bin/<name>` (`tools-ki` → `packages/ki/bin/ki`).

[Back to contents](#contents)

### 4.3 The executable — `bin/<tool>`

- Lives at `bin/<tool>` and carries the **executable bit**. Git tracks the exec bit, so `chmod +x bin/<tool>` is committed once and travels with the repo — a bin file without it is a FAIL (the curl installer and Homebrew formula both rely on it).
- Answers `--version` (and `-V` where the CLI convention allows), printing the tool name and version. Hosted audit never executes the physical primary executable; a separately authorized isolated diagnostic supplies any runtime evidence.
- Follows the XDG Base Directory spec for any config/state/cache it writes (`$XDG_CONFIG_HOME`, `$XDG_STATE_HOME`, `$XDG_CACHE_HOME` with the documented `$HOME`-relative fallbacks) rather than scattering dotfiles in `$HOME`.

[Back to contents](#contents)

### 4.4 Developer delivery guides

Every tool repository carries physical regular files at `docs/guides/developer/definition-of-done.md` and `docs/guides/developer/releasing.md`. `ki-repo-tools` enforces their presence and safe file type; each guide names this skill's shared readiness checklist and supplies the tool-specific commands, delivery risks, and release mechanism needed to carry it out. Readers can execute the local procedure without guessing command names or destinations; shared policy does not need to be copied into each guide.

`definition-of-done.md` is the repository's local route for deciding that a change is complete. `releasing.md` is its local route for preparing and publishing a release. [`ki-guides`](../../../authoring/ki-guides/SKILL.md) governs their ordinary guide placement and form when selected; the shared readiness checklists supply cross-tool obligations without dictating the repository's exact procedure.

Keep repository `AGENTS.md` and developer guides as local deltas, so that shared policy has one owner and the repository says only what is its own.

- Promote recurring tool policy into `ki-repo-tools`, commit practice into [`ki-git`](../../ki-git/SKILL.md), document placement into its authoring skills, and language and toolchain conventions into [`ki-engineering`](../../ki-engineering/SKILL.md).
- The standing repository context names those owners and retains only product boundaries, unusual hazards, and local entrypoints.
- Keep one canonical local verification command list and link to it from other local documents.
- During a cross-tool review, remove duplicate policy only after its owning skill covers the rule; retain concrete examples and safeguards that depend on the tool's behaviour.

[Back to contents](#contents)

### 4.5 Versioning & releases

- The tool carries a **version marker** — for example `MGIT_VERSION=0.1.0` in a shell entrypoint or the package metadata of a TS/Bun tool — that `--version` prints. One source of truth; no second copy to drift.
- Releases are **`vX.Y.Z` git tags**, each with a **GitHub release**. The executable version marker and tag agree at every release. The changelog's shape depends on whether the tool has reached 1.0.
- Before `1.0.0`, `CHANGELOG.md` is one explicitly labelled **Pre-1.0 baseline**: a consolidated account of the current command surface and notable behaviours and changes. Update that baseline as the tool evolves; do not maintain chronological 0.x release sections or label pending work as `Unreleased` or an in-progress 1.0 release. Tags, releases, and commit history retain the exact 0.x snapshots. The mechanical audit does not compare a pre-1.0 version marker to a changelog release heading; judgment checks the baseline against the current CLI, manual, and README.
- From `1.0.0` onward, `CHANGELOG.md` uses [Keep a Changelog](https://keepachangelog.com/) style: an optional `Unreleased` section followed by dated semantic-version entries grouped by `Added`, `Changed`, `Fixed`, and `Removed` as applicable. The first dated entry identifies the latest shipped release and agrees with its version marker and tag. The pre-1.0 baseline may remain as historical orientation, but it is not a substitute for a dated 1.0+ entry.
- **A tool family** keeps these rules per tool: each tool's package carries its own version marker and `CHANGELOG.md`, and each tool has its own tags and GitHub releases, the front command's `vX.Y.Z` and every other tool's `<tool>-vX.Y.Z` (`ki-work-v0.1.0`).
- Tags and releases can't be seen from a checkout path — the checker hands this to the judgment pass (RELEASE, ADVISORY).

[Back to contents](#contents)

### 4.6 Change readiness

Use [the change-readiness checklist](standard-change-readiness.md) for the common documentation, verification, and review questions on every tool change. The local definition of done supplies the exact tool-specific gates; neither one replaces the other.

[Back to contents](#contents)

### 4.7 Release readiness

Use [the release-readiness checklist](standard-release-readiness.md) to turn these requirements into a release-specific review. It orders the candidate's version and compatibility decision, public-surface documentation, applicable validation, and publication handoffs without adding a second release policy or a new repository mode.

[Back to contents](#contents)

### 4.8 The distribution contract

Two delivery channels, both required for a shipped tool:

1. **`install.sh` at the repo root** — the `curl | bash` installer:
   - POSIX-ish shell, runnable as `curl -fsSL <raw-url>/install.sh | bash`.
   - **Honours env overrides**: a target directory (e.g. `MGIT_INSTALL_DIR`, falling back to `$HOME/.local/bin`) and a version/ref to install (e.g. `MGIT_VERSION`, defaulting to the latest release).
   - **Verifies the download** (the fetch succeeds and lands a non-empty executable) before installing.
   - **Idempotent**: re-running installs/upgrades cleanly without corrupting an existing install.
   - Executable itself (`chmod +x install.sh`).
   - When a physical `man/<tool>.1` exists, honours a matching manual-target override (for example `MGIT_MAN_INSTALL_DIR`), installs the manual with a release, and makes `--link` link the manual source with the local executable.
2. **A companion Homebrew formula** — `Formula/<name>.rb` in the tap repo (`homebrew-<x>`), installable via `brew tap` + `brew install`. The **tap** and its formula are governed by this skill's [Homebrew tap standard](standard-homebrew-tap.md), not here — this standard only requires that a tap formula exists as the second channel; it does not reproduce the formula rules.

A tool family has one root `install.sh` for the family, which installs by default the front command and the core set of tools the family names, and any other tool named in its tools override (`KI_TOOLS` for `tools-ki`), and one companion formula per tool, `Formula/<tool>.rb`.

[Back to contents](#contents)

### 4.9 Input and output contracts

Newly written user-authored configuration has one current, unversioned input shape. Do not emit a schema/version field, or introduce `latest`, `pre-release`, or `0` as a substitute. An absent field means the current shape; a legacy field is accepted only when the whole structure is recognised. Unknown values or ambiguous legacy structures fail clearly. A repair is explicit and previewable, never a side effect of reading or a silent non-interactive prompt.

Generated public output may carry a version identity for its own contract. Before 1.0, identify each such contract as v1 and let consumers tolerate additive fields; there is no estate-wide schema number. Private persisted state is different: retain migration markers needed to recover existing data, and change them only with a deliberate migration and tests. Matching version numbers never make different formats interchangeable.

[Back to contents](#contents)

### 4.10 Capability conditionals

What the repo _is_ decides which checks apply, so the same standard covers a bash tool and a TS tool without forking (it mirrors `ki-engineering`'s capability-conditional pattern). Each signal turns on its own requirement, and the table in [5.2](#52-capability-signals-and-the-requirements-they-turn-on) gives them exactly:

- **A primary bin with a `bash` or `sh` shebang** (a shell tool) needs two things in CI and one in the commit gate.
  - A CI workflow that references **shellcheck**, so the tool is shellcheck-clean.
  - A `tests/` folder holding a **`*.bats`** suite that CI runs (it references `bats`) and whose `[[ ]]` and `!` assertions end `|| false` (`SHELL-FATAL`, [below](#4102-fatal-bats-assertions)).
  - With or without a `package.json`, a committed `.githooks/pre-commit` that runs `shellcheck` and `bash -n` over the staged shell files and `mandoc -T lint` over the staged manual pages, check-only, and no `bats` suite or `ki repo audit`, which run in CI (`SHELL-HOOK`, [below](#4101-commit-gate)).
- **A `package.json`** (a TS/Bun tool) defers lint and test to **`ki-engineering`**, and the repo MUST also declare `[skills.ki-engineering]` in `.ki.toml`. The shell checks do not apply.
- **A physical `man/<tool>.1` page** needs CI to run `mandoc -T lint man/<tool>.1`, directly or through the repository's native task runner. The installer publishes the page and `--link` links it alongside the executable.
- **Another language** (Python, Go and so on) defers to that language's own toolchain. The container checks (bin, install.sh, versioning, changelog, CI, tests) still apply.

There is deliberately **no `ki-shell` skill**: shell is the reference language, and its two tool-specific gates (shellcheck, bats) live here as capability conditionals rather than a separate skill (YAGNI at n=1). If a second shell-specific concern emerges, revisit. `SHELL-HOOK` agrees with that decision rather than superseding it: it is the shell capability's commit-gate content criterion, described under [Commit gate](#4101-commit-gate).

[Back to contents](#contents)

#### 4.10.1 Commit gate

A tool repository's committed hooks are the `ki-repo` canonical pair for the `ki-repo-tools` shape, published as this skill's worked example under [`assets/githooks/`](../assets/githooks/), one pair with a `package.json` and one without ([ADR-KI-HARNESS-SKILLS-016](../../../../docs/decisions/ADR-KI-HARNESS-SKILLS-016-commit-gate-existence-and-content-are-owned-separately.md)).

- Without a package, `pre-commit` checks the staged Markdown under [`ki-authoring`](../../../keystone/ki-authoring/SKILL.md) `MD-hook`, then the shell block (`SHELL-HOOK`), all check-only:
  - `shellcheck` and `bash -n` over each staged shell file, found by a `.sh` or `.bash` name or a `sh` or `bash` shebang; and
  - `mandoc -T lint` over each staged `man/*.[1-9]` page.
- With a package, the `ki-engineering` content takes the place of the Markdown lines, followed by the same shell block. `SHELL-HOOK` applies in both variants.
- Neither calls `ki`: the `ki-repo-tools` audit runs in CI.
- `commit-msg` runs `ki git check-message "$1"` without a package and Commitlint with one.
- The `bats` suite, like any test suite, and any `ki repo audit`, conform, repair, `--fix` or `--write` belong to the manual gate and CI, never the commit gate, so `SHELL-HOOK` fails a hook that runs one.
- `ki-repo` owns whether the hook exists, is bound and matches its canonical text (`HOOK-1`, `HOOK-2`, `HOOK-4`).

A repository-specific check that is fast and check-only joins the gate as a line of this shape's block in the `ki-repo` composer rather than a local edit to a hook, so the canonical text stays exact; anything slower belongs to CI.

A tool that commits an artefact assembled from its sources declares it in its marker table, in the form shown in [5.3](#53-the-assembled-artefact-declaration), and `ASSEMBLE-1` runs the repository's own check from the repository root, without a shell, in the focused audit:

- The check's program must be a git-tracked executable regular file whose resolved path stays inside the repository, including through parent-directory symlinks.
- The audit freezes the current Git index and reads the declaration, checker, artefact and sources from a disposable checkout of its raw blobs, without working-tree attributes or checkout filters, then runs the check there without a shell under a 60-second timeout.
- The check must work from repository files alone, without untracked dependencies or Git metadata; its hook Git environment is cleared.
- Unstaged checker or input edits cannot conceal a staged mismatch. Declared inputs must also resolve inside that indexed checkout.
- A non-zero exit, timeout, unsafe path or unresolved index fails the criterion, and the disposable checkout is removed.
- Findings cover `.ki.toml`, the checker, the artefact and each listed source, so staging any of them exposes a mismatch to the focused audit.
- Without an indexed declaration `ASSEMBLE-1` is not applicable.

[Back to contents](#contents)

#### 4.10.2 Fatal Bats assertions

In a shell tool's Bats suite, every assertion line that starts with `[[` or `!` ends `|| false`:

```bash
[[ "$output" == *"Usage: mgit"* ]] || false
! grep -q error <<<"$output" || false
```

Under Bash 3.2, the Bash that macOS ships, a failing `[[ ]]` in the middle of a Bats test does not fail the test, and a command negated with `!` never triggers the test's exit-on-error, so the test runs on and passes. `|| false` turns either into a plain failing command. The rule holds for every assertion, including the last in a test, so that one form applies throughout and reordering a test cannot silently weaken it. The evidence is tools-mgit commit `00ef0de`, "test: make Bats assertions fatal under Bash 3.2": appending `|| false` to its 307 such assertions exposed five latent faults the suite had been passing over.

`SHELL-FATAL` warns, per `tests/*.bats` suite, on each `[[` or `!` assertion line without a trailing `|| false`. It joins backslash continuations, skips comments, and leaves alone a line that already uses `&&` or `||`, which is a condition rather than an assertion, such as `[[ -n "$SKIP" ]] && skip`. It is part of the Bats gate rather than a second shell-specific concern.

[Back to contents](#contents)

### 4.11 Shared CLI conventions

These are Knowledge Islands house style across the standalone tools; they do not prescribe a tool's domain commands. The [command-line conventions](standard-cli-conventions.md) give the Unix and Linux syntax, flag letters, streams, exit statuses, terminal behaviour and directories these rules sit beside; design a new option against them first.

- `--help` describes the currently available command surface and completes successfully. Successful commands exit 0; a normal operational error exits 1; invalid syntax the tool itself owns exits 2.
- Every tool exposes `help [command]`, `completion <shell>`, `diag`, and `doctor` at the root. `help` gives general or command-specific usage; `diag` gives factual, share-safe environment information (with an explicit fuller form when local identities are needed); `doctor` evaluates read-only health and uses an operational failure status for findings. Do not make a wrapper such as `manage` the only route to these common actions.
- In a tool family, the front command exposes `help`, `completion`, `diag` and `doctor` for the whole family, and each other tool answers `--help`, `--version` and a machine-readable `doctor` whose counts the front sums.
- `init` creates user configuration and `bootstrap` activates a configured environment only where those acts belong to the tool. `repair` exists only when there is a specific owned recovery operation: its default is a non-mutating preview, and writing requires an explicit option such as `--apply` or a reviewed proposal output. Do not add inert parity commands or preserve duplicate repair routes.
- The CLI exposes one documented root `completion <shell>` action; do not retain retired or plural aliases. It accepts `bash` and `zsh`, writes only the selected definition to standard output, and rejects an unsupported shell as owned invalid syntax.
- The Bash definition is sourceable and registers the executable with `complete`. The Zsh definition is an autoloadable `_<tool>` artifact: it declares `#compdef <tool>` and registers `compdef _<tool> <tool>` without invoking the completion function while it is loaded. Test both emitted forms and the Zsh registration under `compinit`.
- A tool never edits shell startup files or installs personal completion files itself. The user's shell configuration, package manager, or configuration manager owns persistence and activation; for Zsh, it writes the generated `_<tool>` artifact into an existing `fpath` directory before `compinit` runs.
- Syntax the tool itself owns reports `<tool>: error: …`, exits with status 2, and includes usage. Invalid owned syntax takes precedence over `--help`; arguments intentionally passed through to another program remain that program's concern.
- The active CLI help, a physical manual, and the README's command overview describe the same public surface. A tool may give each a different level of detail, but none may advertise a retired command or omit a shipped user-facing command. Before 1.0, the changelog's consolidated command surface stays aligned with them; from 1.0 onward, dated changelog entries record changes rather than serving as a second command inventory. Each repository keeps an automated inventory or equivalent focused tests comparing its command tree, generated Bash/Zsh completions, and documented routes; cross-tool meaning and reader clarity remain judgment checks.

[Back to contents](#contents)

#### 4.11.1 Diagnostic baseline

`diag` and `doctor` identify the same execution context before adding tool-specific facts or checks. Their human-readable common labels are `Tool`, `Version`, `Installation`, `Platform`, `Architecture`, `Runtime`, and `Configuration`; a tree and a concise line-oriented view may use different layout without changing these meanings. Machine-readable forms, where supported, carry equivalent facts within their own generated contract rather than sharing an estate-wide schema. Preserve existing useful fields when extending a contract.

- `Tool` and `Version` identify the executable actually running, not a configured release preference.
- `Installation` is `local`, `release`, or `unknown`. Local means an executable backed by an identified development checkout; release means positively established installed-release provenance. Resolve the invoked executable and relevant links safely. A version number, a non-symlink file, or a default runtime option alone does not prove provenance. Report `unknown` when evidence is unavailable or ambiguous rather than guessing; do not require a new runtime dependency just to classify an installation.
- `Platform` and `Architecture` describe the runtime host using documented values; distinguish the host from any configured remote target or selected provider platform. Normalise Darwin to `macos`, Windows to `windows`, and the AMD64/x64 architecture aliases to `x86_64`; use `linux` and `arm64` directly. Preserve other known host values rather than labelling them unavailable. Unavailable evidence is `unknown`.
- `Runtime` identifies the executing interpreter or embedded runtime and its version. Do not substitute the version of another executable found on `PATH`.
- `Configuration` reports factual presence or state. Retain additional domain-specific validity information where useful, and distinguish absent optional configuration from a failed prerequisite. A tool with no applicable configuration reports that explicitly rather than inventing a requirement.

Default `diag` output is factual and share-safe: no private paths, repository identities, account identifiers, configuration contents, credentials, or environment dump. An explicit fuller form may show relevant local paths and non-secret identities, but never secrets. Diagnostics do not repair, install, refresh package metadata, authenticate, or write configuration as a side effect.

`doctor` adds the scope of read-only checks, an overall verdict, and explicit `pass`, `warn`, `fail`, and `skipped` counts. Use the common human labels `Scope`, `Verdict: healthy|unhealthy`, and `Checks: pass=N warn=N fail=N skipped=N`; avoid repeating the same context facts just to preserve an old layout.

- Counts describe the documented check units, sum to the reported total where one is shown, and agree with the actual results; a successful observation is not automatically a healthy result.
- Failed findings identify the problem and a useful next action. Unavailable or skipped checks remain visible.
- Existing tool-specific health checks and ownership boundaries remain authoritative: a healthy verdict means those checks passed, not that every possible check was performed or every package is up to date. State exclusions such as package freshness where they could otherwise mislead.
- Findings that make the tool unhealthy return 1; successful factual diagnostics return 0, and owned invalid syntax returns 2.

Each repository proves this baseline through isolated native tests: default and fuller output, executing-runtime identity, positive and unknown installation provenance, missing and invalid configuration, failure actions, skipped checks and count/verdict consistency. Test private-data redaction with distinctive fixture values, not merely the absence of one developer's path. Hosted repository audit remains static and never executes the tool to claim runtime conformance.

[Back to contents](#contents)

#### 4.11.2 Human-readable tables

For commands that report a genuine comparison grid, fit columns to the actual terminal width rather than treating a fixed width as the terminal's size. Wrap descriptive prose and preserve complete actionable identifiers. When essential columns cannot fit, use a labelled stacked record instead of silently cutting an identity or losing detail. Keep headers, status vocabulary and spacing consistent across the tool's reports; support a safe text fallback where terminal or character-width evidence is unavailable.

Redirected output is plain and deterministic, without cursor controls or dependence on ambient terminal dimensions. Structured output remains lossless and receives no progress or table decoration. Table improvements do not add a required formatter process or runtime library to a dependency-free tool.

Use isolated native fixtures to prove wide and narrow terminals, long identifiers and prose, empty results, and redirected output. Assert retained values and width/layout invariants in addition to readable snapshots; a fixed-width snapshot alone cannot prove terminal adaptation.

[Back to contents](#contents)

### 4.12 Manual authoring

A physical `man/<tool>.1` is the installed command reference. It stays aligned with the CLI help surface and uses the same command-group vocabulary where the tool has grouped commands.

- Write portable, `mandoc`-compatible roff, using the macros for the page header, main sections, command groups, terms and ordinary paragraphs listed in [5.4](#54-manual-roff-macros). Use `.nf` / `.fi` only for literal preformatted examples.
- Put a literal `\&` line immediately after every `.SH` and `.SS`. Begin ordinary prose with `.PP` after that separator; a structural macro such as `.TP` or a nested `.SS` follows the separator directly. Never leave an empty `.PP` before another structural macro. This gives the rendered heading a clear visual separation without relying on renderer-specific blank-line behaviour while remaining clean under `mandoc -T lint`.
- Put each configuration format's schema, fields, and examples in the canonical `FILES` section. Command sections describe their commands' behaviour and may name a file, but do not repeat the file format.
- Keep SYNOPSIS short and executable: show the general forms first, then grouped commands as term/description pairs. Use the same names and ordering as help, and describe each command in a concise active sentence.
- Include the user-facing release and local-development installation paths that the tool supports, including where the manual is installed or linked. Identify the canonical completion action, but keep shell-startup ownership with the user's configuration layer rather than prescribing an installer-side mutation.
- Validate source with `mandoc -T lint man/<tool>.1`. For an authoring or layout change, also inspect the plain rendered form with `mandoc -Tutf8 man/<tool>.1 | col -b`; lint can validate roff syntax but cannot establish readable spacing.

[Back to contents](#contents)

### 4.13 The qualified `ki-repo-tools` marker

A `tools-*` repo opts in by declaring `[skills.ki-repo-tools]` in `.ki.toml`. A keyless table retains repository-owned installer files.

- The optional `profile`, `tool`, `repository`, `env_prefix`, `manual_path`, and profile-specific `public_key_path` keys select a managed projection defined by the [tool shared-code standard](standard-tool-shared-code.md).
- The optional `assembled` key declares the committed artefacts `ASSEMBLE-1` checks, described under [Commit gate](#4101-commit-gate), and needs no profile.
- The checker validates down and never reads another skill's table.
- `ki repo conform --skill ki-repo-tools` may add the keyless marker to an existing parseable configuration, but it never selects a profile.

A language conditional is declared as its **own** table, not a key here: a TS/Bun tool carries both `ki-repo-tools` and `ki-engineering` qualified declarations.

[Back to contents](#contents)

### 4.14 What other skills own

- **`ki-repo`** — the local standard files (README, LICENSE, `.gitignore`, `.editorconfig`), GitHub settings (merge policy, branch protection, topics, visibility), and the `.ki.toml` contract itself. `ki-repo`'s coverage cascade detects an undeclared tool (a `bin/<exe>` + `install.sh` with no qualified `ki-repo-tools` declaration) and WARNs, enforcing the one-structure-skill-per-repo invariant.
- **The [Homebrew tap standard](standard-homebrew-tap.md)**, this skill's own since the tap skill was folded in — the tap repo, the `Formula/*.rb` shape, and the tap's own test-bot/CI.
- **`ki-engineering`** — the TS/Bun build/lint/test toolchain, only if the tool grows a `package.json`.

[Back to contents](#contents)

## 5. Reference

Exact layouts, tables and examples the rules in section 4 point to. Each subsection names the rule that needs it.

[Back to contents](#contents)

### 5.1 Repository layouts

The layout of a single-tool repository, under [repository layout](#42-repository-layout):

```text
tools-<name>/
├── bin/<name>              # THE executable — required, chmod +x.
├── install.sh              # curl installer (the `curl | bash` contract). Expected.
├── tests/ or src/tests/    # executable test suite (a *.bats suite under tests/ for a shell tool). Expected.
├── .github/workflows/*.yml # CI: lint + test, on push or on manual dispatch only. Expected.
├── man/<name>.1            # Optional manual source; when present, mandoc runs in CI.
├── CHANGELOG.md            # Pre-1.0 baseline or dated 1.0+ release history. Expected.
├── docs/guides/developer/
│   ├── definition-of-done.md             # Required repository-defined delivery-readiness guide.
│   └── releasing.md        # Required repository-defined release guide.
├── README.md · LICENSE     # ki-repo's job.
└── .ki.toml                # qualified ki-repo + ki-repo-tools declarations.
```

The layout of a tool family, which the same rule describes:

```text
tools-<name>/
├── packages/<name>/        # The front command.
│   ├── bin/<name>          # The front's executable and the primary bin — required, chmod +x.
│   ├── CHANGELOG.md        # The front's changelog. Expected.
│   └── tests/              # The front's test suite. Expected.
├── packages/<tool>/        # Each other tool, the same shape: bin/<tool>, CHANGELOG.md, tests/.
├── packages/<library>/     # A library the tools share: no bin/.
├── install.sh              # One installer for the family. Expected.
└── …                       # The other root files above.
```

[Back to contents](#contents)

### 5.2 Capability signals and the requirements they turn on

The table behind [capability conditionals](#410-capability-conditionals):

| Capability signal | Requirement it turns on |
| --- | --- |
| Primary bin has a `bash`/`sh` shebang (SHELL) | A CI workflow references **shellcheck** (the tool is shellcheck-clean); `tests/` holds a **`*.bats`** suite CI runs (references `bats`), whose `[[ ]]` and `!` assertions end `|| false` (`SHELL-FATAL`, [below](#4102-fatal-bats-assertions)). With or without a `package.json`, a committed `.githooks/pre-commit` runs `shellcheck` and `bash -n` over the staged shell files, `mandoc -T lint` over the staged manual pages, check-only, and no `bats` suite or `ki repo audit`, which run in CI (`SHELL-HOOK`, [below](#4101-commit-gate)). |
| A `package.json` appears (TS/Bun tool) | The repo defers lint/test to **`ki-engineering`** and MUST also declare `[skills.ki-engineering]` in `.ki.toml`. Shell checks don't apply. |
| A physical `man/<tool>.1` page appears | CI runs `mandoc -T lint man/<tool>.1`, directly or through the repository's native task runner. The installer publishes it and `--link` links it alongside the executable. |
| Another language (Python, Go, …) | Defer to that language's own toolchain. The container checks (bin, install.sh, versioning, changelog, CI, tests) still apply. |

[Back to contents](#contents)

### 5.3 The assembled-artefact declaration

The form of the declaration under [the commit gate](#4101-commit-gate):

```toml
[skills.ki-repo-tools]

[[skills.ki-repo-tools.assembled]]
artifact = "bin/demo"
sources = [
  "src/demo.sh",
]
check = [
  "bin/assemble-demo",
  "--check",
]
```

[Back to contents](#contents)

### 5.4 Manual roff macros

The macros [manual authoring](#412-manual-authoring) names:

- `.TH` for the page header.
- `.SH` for main sections.
- `.SS` for command groups.
- `.TP` with `.B`, `.I`, `.BR`, or `.IR` for terms and their descriptions.
- `.PP` for ordinary paragraphs.

[Back to contents](#contents)
