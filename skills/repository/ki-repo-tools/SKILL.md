---
name: ki-repo-tools
ki-document-type: skill@2026-11-17T00:55:00Z
ki-kind: governance
ki-applicability: detected
ki-guild: repository
ki-depends-on: []
ki-shared-dependencies: [ki-skills:rubric]
ki-contributes: ['.githooks/pre-commit']
description: >
  Audit or scaffold a KI `tools-*` repository containing one CLI, installer, releases, changelog, CI, help,
  completion, and optional manual, and the Homebrew tap whose `Formula/*.rb` distributes the tools. Use
  `ki-engineering` for TypeScript/Bun, and `ki-repo` for universal files.
argument-hint: 'audit <repo> | conform <repo> | help | educate <repo> | refresh'
---

# Knowledge Islands tool-repo standard

You are helping audit, conform, or scaffold a **`tools-*` repo**: a repo holding exactly **one** standalone command-line tool, distributed by a `curl | bash` installer at the repo root and a companion Homebrew formula in the tap. [`tools-mgit`](https://github.com/knowledgeislands/tools-mgit) (Bash) and [`tools-ki`](https://github.com/knowledgeislands/tools-ki) (TypeScript/Bun) are the reference implementations. The standard governs shared shape and public interface conventions, not a language or the tools' individual behaviour.

This skill rides on [`ki-repo`](../../keystone/ki-repo/SKILL.md) (local files, GitHub settings) but **not** [`ki-engineering`](../ki-engineering/SKILL.md): a bash tool has no TypeScript/Bun toolchain to govern, as with [`ki-repo-kb`](../ki-repo-kb/SKILL.md). A tool that grows a `package.json` also declares `[skills.ki-engineering]` and defers its lint and test there (capability rule below).

The full, quotable standard is [the tool-repository standard](references/standard-tool-repositories.md): layout, the root `help`, `completion`, `diag` and `doctor` contract, conditional recovery commands, and the split between shared policy and repository-local guidance. [Command-line conventions](references/standard-cli-conventions.md) are design guidance for a tool's own options. [Tool shared code](references/standard-tool-shared-code.md) owns the optional installer and release-packaging profiles. The pass/fail items are in [the generated rubric](references/rubric.md). `ki repo audit` and `ki repo conform` inspect the structured mechanical contract through the host and never execute a target binary, installer, package manager, CI workflow, or network validator; runtime and release evidence are separate diagnostics.

## Container, not contents

This skill judges the **container** and a small shared public interface, not the quality of the tool's own implementation:

- **In scope:** the `bin/<tool>` layout and exec bit, the required developer delivery-guide paths, `install.sh`, the local release-marker shape, `CHANGELOG.md`, CI source shape, test-suite presence, completion, manual authoring and distribution, and the capability conditionals below.
- **Out of scope:** whether tool-specific operations are correct, well-factored, or fast. For a shell tool, shellcheck and bats are checked to be _wired_, not for what they _find_. The repo's README, LICENSE, and GitHub settings are `ki-repo`'s.

The canonical layout is [5.1 of the standard](references/standard-tool-repositories.md#51-repository-layouts). `bin/` with at least one executable file and both developer delivery guides (`docs/guides/developer/definition-of-done.md`, `releasing.md`) are hard requirements (**FAIL** if missing); every other expected surface is **WARN**. The guides' contents are repository-defined.

## The capability-conditional rule

What the repo _is_ decides which checks apply, so one standard covers a bash tool and a TS tool without forking ([4.10](references/standard-tool-repositories.md#410-capability-conditionals)):

- **Shell entrypoint** (the primary `bin/` file has a `bash`/`sh` shebang): it MUST be shellcheck-clean in CI and ship a `bats` suite that CI runs. Every `[[ ]]` or `!` assertion in that suite ends `|| false` ([`SHELL-FATAL`](references/standard-tool-repositories.md#4102-fatal-bats-assertions), WARN).
- **A `package.json`** (a TS/Bun tool): the repo defers lint/test to `ki-engineering` and MUST also declare `[skills.ki-engineering]` in its `.ki.toml`. The shell checks don't apply.
- **A physical `man/<tool>.1` page**: CI MUST run `mandoc -T lint man/<tool>.1`, directly or through the repository's native task runner. The release installer and its `--link` mode publish or link the manual alongside the executable.
- **Another language** (Python, Go, …): defer to that language's own toolchain; the container checks still apply.

## The qualified `ki-repo-tools` marker

A `tools-*` repo opts in by declaring `[skills.ki-repo-tools]` in `.ki.toml` ([4.13](references/standard-tool-repositories.md#413-the-qualified-ki-repo-tools-marker)). A keyless table leaves installer and packaging files repository-owned. The optional `profile` plus its validated parameters selects one managed delivery projection; every other key is rejected. `ki-repo` owns selecting the declaration, and conformance never selects a profile or overwrites modified managed files.

## The Homebrew tap

The tools' second channel is the tap, `homebrew-tap`, whose `Formula/*.rb` makes `brew install knowledgeislands/tap/<tool>` resolve. Its shape is this skill's [Homebrew tap standard](references/standard-homebrew-tap.md). A tap declares `primary_shape = "ki-repo-homebrew-tap"` with a keyless `[skills.ki-repo-tools]` table; the audit then runs only the `TAP` and `CONFIG` families. Each rule is labelled _(spec)_ or _(shape)_ so a house preference is never presented as a Homebrew "MUST". Three rules carry most findings:

1. **The tap is `Formula/*.rb`, one formula per tool**, the filename being the formula name; no `Formula/` is a FAIL.
2. **A formula sources a versioned release, never HEAD**: a tagged tarball with its `sha256`.
3. **A formula has its required parts**, with a `test do` that runs the installed binary's basic job, not only `--version` or `--help`.

`TAP-7` never runs Homebrew; `brew style`, `brew audit --strict` and `brew test-bot` are separately authorised diagnostics. `TAP-HOOK` checks that the committed gate runs `ruby -wc` over staged Ruby and stays check-only. Each mode file carries a Homebrew tap section.

## Change and release readiness

Before presenting any tool change for review, read [the change-readiness checklist](references/standard-change-readiness.md). Before preparing or reviewing a release, read [the release-readiness checklist](references/standard-release-readiness.md); its [release-on-demand policy](references/standard-release-readiness.md#41-release-on-demand) is the one rule for when any KI tooling project releases: hold by default, release only when something needs it, and never release as part of delivering work. Each repository's developer guide keeps its own executable gates and recovery detail.

## Operating modes

The universal four are **AUDIT · CONFORM · EDUCATE · REFRESH**; EDUCATE here scaffolds a new tool repo. Each mode file loads only for its mode, because each coordinates work outside the hosted catalogue: AUDIT and CONFORM sequence `ki-repo`, the conditional `ki-engineering` layer, and explicit release checks; EDUCATE scaffolds a repository; REFRESH reconciles moving external specifications.

### Mode AUDIT

→ Read [references/mode-audit.md](references/mode-audit.md)

### Mode CONFORM

→ Read [references/mode-conform.md](references/mode-conform.md)

### Mode EDUCATE

→ Read [references/mode-educate.md](references/mode-educate.md)

### Mode REFRESH

→ Read [references/mode-refresh.md](references/mode-refresh.md)

### Mode HELP

Invoked as `help`, `-h` or `?`, explain the skill, invocation, modes, capability conditionals and off-ramps (the generated HELP block), take no action, and stop. With no recognisable mode, do the same, then, in an interactive session only, offer the mode choice via `AskUserQuestion`, prompting for any `argument-hint` target the chosen mode shows.

## Notes

- The standard is anchored to `tools-mgit` and `tools-ki`, plus external specs (shellcheck, bats, keep-a-changelog, semver, XDG, POSIX utility conventions, GNU coding standards, clig.dev, `NO_COLOR`); the [source list](references/sources.md) records them and Mode REFRESH re-fetches on the declared cadence.
- Refer to another skill by its `name` (`ki-repo`, `ki-engineering`), never a file path; skills are relocatable.
- Hosted execution carries no private checker, reporter, or compatibility wrapper. The skill has no top-level public script; its executable governance surface is `scripts/rubric/items/index.ts`, loaded directly by `ki`.
