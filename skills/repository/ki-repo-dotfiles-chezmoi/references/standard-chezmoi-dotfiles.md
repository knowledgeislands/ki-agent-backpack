---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-08T23:13:45Z
ki-status: in force
---

# Chezmoi dotfiles-management standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Repo layout & naming](#41-repo-layout--naming)
  - [4.2 Edit discipline](#42-edit-discipline)
  - [4.3 Shell configuration: loader, not rc](#43-shell-configuration-loader-not-rc)
    - [4.3.1 Paths and completions](#431-paths-and-completions)
  - [4.4 Script headers](#44-script-headers)
  - [4.5 bin/ dispatcher pattern](#45-bin-dispatcher-pattern)
  - [4.6 App-mutated config handling](#46-app-mutated-config-handling)
    - [4.6.1 Native fragment-binding contract](#461-native-fragment-binding-contract)
    - [4.6.2 Selecting a surgical config editor](#462-selecting-a-surgical-config-editor)
  - [4.7 Single-source, multi-target config templating](#47-single-source-multi-target-config-templating)
  - [4.8 Agent-instruction layering](#48-agent-instruction-layering)
  - [4.9 OS/tooling gotchas](#49-ostooling-gotchas)
  - [4.10 Git boundary](#410-git-boundary)
  - [4.11 Repo-shape expectations](#411-repo-shape-expectations-additive-to-generic-repo-standard-checks)
- [5. Reference](#5-reference)
  - [5.1 Source prefix order](#51-source-prefix-order)
  - [5.2 The script header's file coverage](#52-the-script-headers-file-coverage)

## 1. Introduction

The rationale behind [the generated rubric](rubric.md) and its structured catalogue. Grounded in chezmoi's own documented behavior plus one anonymized real-repo case study — see [sources](sources.md) for provenance and the honesty note on what's tool behavior versus house convention.

The rules follow a dotfiles source repository from its layout to its upkeep. They say how source names map to files in `$HOME` and how to keep the source and the rendered targets from drifting apart ([4.1](#41-repo-layout--naming) and [4.2](#42-edit-discipline)), how shell configuration is loaded ([4.3](#43-shell-configuration-loader-not-rc)), and how scripts are introduced and dispatched ([4.4](#44-script-headers) and [4.5](#45-bin-dispatcher-pattern)). They then cover files an application rewrites for itself ([4.6](#46-app-mutated-config-handling)), configuration rendered once for several targets ([4.7](#47-single-source-multi-target-config-templating)), where agent instructions live ([4.8](#48-agent-instruction-layering)), platform gotchas ([4.9](#49-ostooling-gotchas)), the boundary with Git policy ([4.10](#410-git-boundary)) and the files a source repository is expected to have ([4.11](#411-repo-shape-expectations-additive-to-generic-repo-standard-checks)). The order in which source prefixes combine, and the script header's file coverage, are in [section 5](#5-reference).

[Back to contents](#contents)

## 2. Scope

House conventions for structuring and operating a chezmoi source-state repository, on top of what chezmoi itself already enforces.

### 2.1 In scope

- Source layout and naming, edit discipline, and the shell loader with its paths and completions.
- Script headers and the `bin/` dispatcher pattern.
- App-mutated configuration: the three patterns, native fragment binding, and surgical editor selection.
- Single-source, multi-target templating and agent-instruction layering.
- OS and tooling gotchas, the Git boundary, and the repo-shape expectations.

[Back to contents](#contents)

### 2.2 Out of scope

- Portable Git and commit policy, including safe lock recovery: [`ki-git`](../../ki-git/SKILL.md).
- Generic repository file-presence checks and the commit-gate hooks: [`ki-repo`](../../../keystone/ki-repo/SKILL.md).
- Where reusable doctrine and personal guidance belong: [`ki-authoring`](../../../keystone/ki-authoring/SKILL.md)'s knowledge-promotion standard.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Source prefix** | A chezmoi source-attribute prefix, such as `dot_`, `executable_` or `private_`, that maps a source name to its `$HOME` target. **Standard:** this one, [4.1](#41-repo-layout--naming) |
| **Shell loader** | A thin shell rc loop that sources every file under shared config directories. **Standard:** this one, [4.3](#43-shell-configuration-loader-not-rc) |
| **Script header** | The five-part comment that opens every script in the source. **Standard:** this one, [4.4](#44-script-headers) |
| **App-mutated config** | A config file partly hand-authored and partly rewritten by the application at runtime. **Standard:** this one, [4.6](#46-app-mutated-config-handling) |
| **Pattern A, B, C** | The surgical patch, the full template with reverse-merge, and the native fragment binding for app-mutated config. **Standard:** this one, [4.6](#46-app-mutated-config-handling) |
| **Surgical editor** | A format-preserving editor that changes the intended values while preserving unrelated concrete syntax. **Standard:** this one, [4.6.2](#462-selecting-a-surgical-config-editor) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 Repo layout & naming

chezmoi maps source-tree names to `$HOME` targets through prefixes that combine:

| Source prefix       | Target effect                                          |
| ------------------- | ------------------------------------------------------ |
| `dot_<name>`        | `~/.<name>` (file or directory)                        |
| `executable_<name>` | executable bit set on the rendered target (files only) |
| `private_<name>`    | group and world permissions removed from the target    |
| `<name>.tmpl`       | rendered as a Go template before being written         |

Prefixes combine in the fixed order chezmoi's source state attributes page sets for each kind of entry, not in any order, and a regular file and a directory have different orders; a directory takes no `executable_`. The two orders and a worked example are in [5.1](#51-source-prefix-order). A leading double-underscore (`executable__foo`) is a legitimate trick to force early lexical sort order among sibling scripts — not a typo.

`bin/` **executable convention**: scripts named `executable_<name>` under a `bin/` source directory land on `$PATH` as `~/bin/<name>`. Other chezmoi source-attribute prefixes (`symlink_`, `private_`, `dot_`, etc.) are equally legitimate for a file living under `bin/` — the convention is "every file carries _a_ recognized chezmoi attribute prefix," not "every file is specifically `executable_`."

**`chezmoi doctor/status/managed/unmanaged`** is the standard health-check workflow: `doctor` runs chezmoi's own built-in diagnostics, `status` shows pending apply drift, `managed`/`unmanaged` diff the source tree against `$HOME` to catch files that should (or shouldn't) be tracked — run this periodically, not just once at repo setup.

**`.chezmoiignore` negation-through-ignored-parents**: unlike strict `.gitignore` semantics, a `!`-negation line in `.chezmoiignore` matches through a broadly ignored parent directory without needing an intermediate un-ignore of that parent — `dir/*/*` then `!dir/*/specific-file` un-ignores `specific-file` under any immediate child of `dir/`, with no `!dir/*/` line needed in between.

[Back to contents](#contents)

### 4.2 Edit discipline

**Edit the source, never the rendered target.** A hand-edit to a file under `$HOME` is silently clobbered by the next `chezmoi apply` — there is no warning, the source of truth always wins. Resolve between the two with `chezmoi source-path <target>` (find the source file behind a `$HOME` path) and `chezmoi target-path <source>` (find where a source file renders to).

**Managed target retirement.** When a managed source is renamed or deleted, append its old home-relative target path to `.chezmoiremove` so every managed machine receives the removal on its next apply. Treat this file as an append-only migration ledger: append a dated, concise reason at the end, retain the block until every managed machine has applied it, and prune only through a deliberate housekeeping pass. Do not treat a successful apply on one machine as evidence that a shared removal record is safe to discard.

**Review a change scoped, and know which command recurses.** `chezmoi diff` over a whole source tree renders every managed target and can take minutes on a large one, so review a change by passing the target paths it touches. Two commands answer different questions and disagree on directory arguments: `chezmoi status <dir>` recurses by default and lists every changed target beneath it, while `chezmoi diff <dir>` prints _nothing at all_ without `-r`/`--recursive` — it reports on the directory entry itself, which is usually unchanged, and exits 0. An empty scoped `diff` is therefore not evidence that a directory is clean. Measured on chezmoi v2.72.2 and again on v2.74.1. Use `chezmoi status <dir>` for the inventory of what will change and `chezmoi diff -r <dir>` for the content, and note that a shell glob is not a substitute: chezmoi resolves arguments against managed targets, so an unexpanded `'~/dir/*'` fails with `not managed`.

**A successful apply is not a loaded config.** `chezmoi apply` writes a target by replacing it, not by editing it in place — the target's inode changes, measured directly on chezmoi v2.72.0 and again on v2.74.1. An application that watches its config file for changes may be watching the old inode, so it can keep running on the pre-apply configuration indefinitely with no error anywhere: chezmoi reports success, `chezmoi diff` is empty, and the file on disk is correct. This is most visible in long-running GUI applications that hot-reload their own config. When an apply appears to have had no effect, check the target's content before re-diagnosing the source, then force the application to re-read it — open its config file in the application and save it (a real write on the current inode, which the watcher will see), or restart the application. Note also that settings which govern the state a UI element is _created_ in will not retroactively change elements already on screen.

[Back to contents](#contents)

### 4.3 Shell configuration: loader, not rc

Shell rc files (`.zshrc`, `.bashrc`, etc.) should be thin loops that `source` every file under one or more shared config directories, rather than accumulating configuration inline:

```sh
for f in ~/.allsh/* ~/.shellname/*; do source "$f"; done
```

New configuration becomes a new file dropped into the right directory — never an append to the rc itself. A numeric load-order prefix on each file's name (e.g. `00_` earliest — PATH/completion setup, `50_` mid — tool activation, `90_` late — per-tool completions/aliases, `99_` last — prompt) makes load order explicit and greppable; pick a prefix matching when the snippet needs to run, and name the rest of the filename after what it does.

[Back to contents](#contents)

#### 4.3.1 Paths and completions

Treat `PATH`, `MANPATH`, and shell completion search paths as ordered, user-visible interfaces rather than incidental environment variables. Make every contribution idempotent, document the repository's intended precedence, and guard optional tools and package managers so a fresh machine or an uninstalled integration still starts a shell successfully. Keep manual-page precedence compatible with executable precedence wherever a tool supplies its own manuals.

Generate a tracked CLI completion from that CLI's supported completion command, such as `<tool> completion <shell>`, instead of maintaining a hand-written copy. Keep the generator in the source tree, make regeneration repeatable, and condition both generation and shell loading on the required tool or completion file being available. Exact tool choices and precedence belong in the consuming repository's local guidance, not in this standard.

[Back to contents](#contents)

### 4.4 Script headers

Every script in the source opens with a header comment that tells a reader what the script is for, why it matters, how it is called, what runs it and when it was made, so that anyone can learn all about it from the file alone. The descriptions are non-technical and in plain English, and explain the script's goal and why it is important.

The header sits directly after the shebang line, or at the top of a file with none, in the file's own comment syntax: `#` for shell and Python, `//` for JavaScript and TypeScript. It has five parts:

```bash
#!/usr/bin/env bash
# tidy_leftovers - find and remove what retired tooling left in workspace checkouts.
#
# Old tools leave stray folders and stale settings behind in project checkouts.
# The costly one is a stale hook setting: Git then skips every commit check
# without saying so. This finds them and, only when asked, removes them.
#
# Usage:   tidy_leftovers [-f|--apply] [--check-hooks]   (see -h)
# Runs:    by hand; --check-hooks daily from the workstation health check
# Created: 2026-10-30, 02b01eb (TIDY-AND-RESET)
```

- **First line:** `<target name> - <what it is for>`, one plain sentence. The name is the installed target's name, without chezmoi's source prefixes.
- **Description:** a short paragraph in plain English that a non-technical reader can follow: the goal, why it matters and what would go wrong without it, and what it touches or changes. Technical detail appears only where someone needs it to use the script safely.
- **Usage:** the call synopsis, pointing to `-h` where the script has one. A script that takes no arguments leaves this line out.
- **Runs:** what runs it: by hand, a named LaunchAgent or scheduled job and when, a `chezmoi apply` hook, or another script. `by hand` is written only when nothing else in the repository calls it.
- **Created:** `YYYY-MM-DD, <short commit>` of the commit that first added the file, from `git log --diff-filter=A --follow --format='%h %as' -- <path> | tail -1`, followed by `(<work or decision>)` only where that commit or its linked record names one. Where history starts with a bulk import, write `before <date of that commit> (imported)`.

A good existing explanation is kept, never shortened: where it opens technically, the plain-English first line and description go first and the existing explanation follows as notes. In a `.tmpl` source the header must survive rendering, so it sits after the shebang and outside every template directive.

The rule covers every executable file and script in the source, and excludes tests and the shell start-up fragments a loader sources. The exact list of what is covered and what is excluded is in [5.2](#52-the-script-headers-file-coverage). The repository's always-loaded guidance states the rule, and its own script audit checks it.

[Back to contents](#contents)

### 4.5 bin/ dispatcher pattern

A single bootstrap entrypoint accepts an action (`install | update | cleanup | backup`) plus an optional list of subsystem names, loops over the requested (or default) subsystems, and calls each subsystem's own script with that action. Each subsystem script is a **no-op for actions that don't apply to it** — the dispatcher never needs to know which subsystems care about which actions. This is a registry-of-independent-installers shape: adding a new subsystem means adding one new script and one line in the dispatcher's subsystem list, never touching the dispatch logic itself.

[Back to contents](#contents)

### 4.6 App-mutated config handling

Some config files are partly hand-authored, partly rewritten by the application itself at runtime (a JSON preferences file an app resaves on every launch, for example). Three named patterns handle this, chosen by an ownership decision rather than by tool convenience.

**Decision rule** — use **Pattern B** when source-owned template expressions must govern part of an otherwise application-mutated file. Otherwise, use **Pattern C** when the durable desired state is a narrow set of records that must participate in native chezmoi `status`, `diff`, and `apply`. Use **Pattern A** when the application file is predominantly app-owned and a post-apply reconciliation trigger is sufficient. The rough ≥90%-app-owned threshold is a useful warning that whole-file ownership is probably wrong; it does not decide between the two narrow patterns.

- **Pattern A — surgical patch.** Leave the live file _out_ of chezmoi's managed set entirely (list it in `.chezmoiignore`). Instead, patch only the specific user-owned keys after the app has written its own state, via a `run_onchange_after_<name>.sh.tmpl` script — chezmoi re-runs a `run_onchange_` script only when its own rendered content (including any resolved secrets) changes, giving a natural "re-patch when the desired state changes" trigger. Select a format-preserving editor as described below; a value-model query tool that rewrites the whole document is not a surgical editor. Confirm separately that the application retains the patched keys after later writes, or add an appropriate reconciliation trigger.
- **Pattern B — full template + reverse-merge.** Manage the entire file as a `.tmpl` end-to-end. Because the app still mutates parts of it at runtime, a companion merge script pulls the live file's current (app-mutated) state back into the source template _before_ `chezmoi diff`/`chezmoi apply` runs — the template's `{{ }}`-interpolated subtrees are the source of truth ("tainted", never overwritten by the merge), while everything else flows live → source on each merge. The workflow is **merge → diff → apply**, in that order, every time.
- **Pattern C — native fragment binding.** Manage a narrow transformation as a chezmoi `modify_` source. It reads the live target from standard input and returns the desired target state, so chezmoi itself exposes pending changes through `status`, `diff`, and `apply`. The binding owns only declared fragments; it does not turn the application file into a whole-file template or import the live file as source.

**Discovering an undocumented config surface.** Choosing a pattern needs the file's real key set, and an application that mutates its own config often documents only a fraction of it. When the vendor documentation is thin, read the surface out of the shipped executable rather than guessing from the live file, which only shows keys the user or app happens to have set: `rg -a` over the binary recovers embedded setting names, their help text, and the defaults block, and `nm -a` recovers enough module and type structure to judge which code paths consume a setting. Treat what this yields as evidence about one build — record the version alongside any claim, and prefer a key confirmed by both a default value and a doc string over one seen only as a bare string. This locates the surface; it does not establish ownership, so the decision rule above still applies.

Switching a file between patterns requires an explicit source and target migration. Do not leave a whole-file template, reverse merge, post-apply patch, and `modify_` binding competing for the same target.

[Back to contents](#contents)

#### 4.6.1 Native fragment-binding contract

A Pattern C binding declares its canonical source, target, format-aware selector, applicability filter when multiple clients share the data, ownership policy, removal behaviour, and whether live state may be adopted.

`merge` is the default ownership policy: add or update declared records and preserve undeclared application-owned state. Removing a canonical record does not silently revoke a live record under `merge`; revocation must be an explicit declared replacement policy or a deliberate live edit. Use replacement only for an identified authoritative collection and state its boundary exactly.

Adoption is separate from `chezmoi re-add`: it selects one declared binding, previews a source diff by default, and writes only after explicit confirmation. Bindings containing credentials, secret references, or template expressions are not adoptable from a live target. Keep binding metadata and canonical data internal unless a rendered copy is itself useful user-facing configuration.

The transformer defines absent-file, malformed-input, and unsupported-syntax behaviour before it writes. It parses before and after editing, fails without truncating the input, and preserves undeclared content and concrete syntax to the degree the selected editor supports. A source script may itself be templated to receive canonical data; that does not make the application target a `.tmpl` file.

[Back to contents](#contents)

#### 4.6.2 Selecting a surgical config editor

A Pattern A or Pattern C write is surgical only when it changes the intended values while preserving unrelated concrete syntax as far as the format and editor support: comments, key order, quoting, indentation, line endings, and final-newline state should not churn merely because the file was parsed and written. Minimal textual churn, not semantic equivalence alone, is the selection criterion.

Separate inspection from mutation. Value-model tools are useful for querying or validating data, and they may be used to write when whole-document canonicalization is an explicit requirement. Do not use one for a surgical write unless its documented edit API and representative fixtures demonstrate the required preservation.

Use these house defaults as starting points:

- **TOML** — `tomlkit`, which exposes a style-preserving document model for Python.
- **YAML** — `ruamel.yaml`'s round-trip API. Exercise the actual constructs present, especially anchors, tags, block scalars, and comments; round-trip support is not a promise that every input is byte-identical.
- **JSON / JSONC** — `jsonc-parser`'s edit API, which computes localized edits while retaining comments and existing formatting around untouched content. Plain JSON is a valid subset of this workflow.
- **JSONL** — parse and replace only the intended records; copy every unchanged line verbatim rather than serializing the complete file.
- **JSON5 and other unsupported formats** — there is no house default. Stop and prove a narrow editor against representative fixtures, or choose a pattern that explicitly owns the whole document; never silently fall back to whole-file reserialization.

Python editors may run in an on-demand isolated environment via `uv run --with <package> python <script>`; add `--no-project` when the patch must not inherit the current project's dependencies. That is dependency execution, not a preservation guarantee: pin a compatible version when reproducibility matters, and account for dependency availability when the patch must work offline.

Every Pattern A or Pattern C writer defines what happens when the file, parent object, or target key is absent; parses before and after the edit; fails without truncating the original on invalid input; and has representative fixtures proving that the intended value changes, unrelated syntax remains stable, and a second identical run produces no diff. Pattern C evidence also proves that its declared fragments are the only changed ownership boundary. Include the format features actually present in the live file rather than relying on a toy fixture. Filesystem replacement, symlink, permissions, ownership, secret-redaction, and concurrent-app-write policy remain part of the implementation's safety review even when the editor itself is format-preserving.

[Back to contents](#contents)

### 4.7 Single-source, multi-target config templating

When several distinct targets (client apps, environments, hosts) each need their own rendering of essentially the same list of items, keep **one** structured data file (e.g. a `.chezmoidata/*.yaml`) as the single source of truth, and a **shared** Go-template partial (under `.chezmoitemplates/`) that renders each item into its per-target fragment, filtered by which item applies to which target (e.g. a `targets:` field on each entry). This is a general "N-item source → M rendered targets via one shared partial" shape — invoke the same partial from every place a target's config gets assembled, including a Pattern A script, Pattern B template, or Pattern C `modify_` source, so the rendering logic never forks between call sites.

[Back to contents](#contents)

### 4.8 Agent-instruction layering

First route reusable rules and procedures to their owning skill, as `ki-authoring`'s knowledge-promotion standard requires. Neither a chezmoi source file nor a rendered personal instruction file is the authority for portable skill doctrine. Then choose the appropriate agent-instruction layer:

- **Layer 1 — repository-local.** Root `AGENTS.md` carries shared guidance; a runtime's root orientation file carries only its specific additions. Keep either index thin and put lengthy on-demand detail in an appropriate tracked guide or skill.
- **Layer 2 — user-level.** A `private_`-prefixed, `dot_`-targeted file that chezmoi renders to the selected runtime's global agent-config location, applying across every repository and session on that machine, and syncing via the normal `chezmoi update`/`apply` flow. It carries personal preferences and runtime-specific bindings, not rules required for another contributor to use a skill.

**Decision rule**: reusable doctrine → owning skill; repository-specific guidance → Layer 1; cross-project personal preference or machine binding → Layer 2. Runtime memory is only an explicitly opted-in personal retrieval aid, never the canonical home for repository or skill rules. Remove a duplicate from its old layer after promotion.

To review managed personal instructions section by section and verify affected skills without them, use the classification method in `ki-authoring`'s knowledge-promotion standard. If user-level evidence is unavailable, report that limit rather than claiming portability was proven. This placement check complements [`ki-skills`](../../../keystone/ki-skills/SKILL.md)' KI-SHAPE-10; it does not replace the skill-quality audit.

[Back to contents](#contents)

### 4.9 OS/tooling gotchas

- **macOS case-insensitive filesystems.** APFS and HFS+ are case-insensitive by default: two paths differing only in letter case resolve to the _same inode_. Before treating two differently-cased "files" (often left behind by a rename that only changed case) as distinct, verify with `stat -f "%i" path1 path2` — matching inode numbers mean it's one file under two names, and deleting one deletes both.
- **macOS `sed` and non-ASCII characters.** Set `export LC_ALL=C` before running `sed` on text that may contain box-drawing or other non-ASCII characters (`├`, `└`, `│`) — macOS's `sed` raises `illegal byte sequence` without it.

[Back to contents](#contents)

### 4.10 Git boundary

`ki-git` owns portable Git and commit policy, including safe lock recovery.

Chezmoi's registration of backpack hooks in runtime settings belongs to `ki-env-binding-chezmoi`'s [hook registration standard](../../../environment/ki-env-binding-chezmoi/references/standard-chezmoi-hook-registration.md); this standard does not define Git hygiene or remove locks.

Its existing local physical-lock observation is scoped evidence for a chezmoi repository, not an independent portable Git policy.

The chezmoi source declares no commit gate (`GIT-2`): it commits no `.githooks/` path and binds no `core.hooksPath`, so `ki-repo` `HOOK-1` to `HOOK-4` are not applicable to it. The dotfiles repository must have no hook. Its gate is the manual one its `AGENTS.md` names, the source's tests and focused audit, which a session runs before it commits ([ADR-KI-HARNESS-SKILLS-016](../../../../docs/decisions/ADR-KI-HARNESS-SKILLS-016-commit-gate-existence-and-content-are-owned-separately.md)).

[Back to contents](#contents)

### 4.11 Repo-shape expectations (additive to generic repo-standard checks)

This is _additive_ to a generic repo standard's file-presence checks (README/LICENSE/.gitignore etc.), not a restatement of them:

- `.chezmoiignore` is expected to exist as a physical regular file in any chezmoi source repository. CONFORM may create it only when the path is absent; it never replaces an existing file or unsafe path.
- `.chezmoidata/` and/or `.chezmoitemplates/` are expected to exist as physical directories whenever the tree contains any physical `.tmpl` files.

[Back to contents](#contents)

## 5. Reference

Precise detail that the rules in section 4 point to. It adds no rule; each part is read with the rule that cites it.

### 5.1 Source prefix order

[4.1](#41-repo-layout--naming) requires prefixes to combine in chezmoi's own fixed order. The order is, for a regular file, `encrypted_`, `private_`, `readonly_`, `empty_`, `executable_`, then `dot_`; and for a directory, `remove_`, `external_`, `exact_`, `private_`, `readonly_`, then `dot_`, with no `executable_`.

So `dot_bash/private_executable_secrets.tmpl` renders to an executable, templated file under `~/.bash/` with group and world permissions removed (mode `0700` under the usual umask).

[Back to contents](#contents)

### 5.2 The script header's file coverage

[4.4](#44-script-headers) requires the header on:

- every file chezmoi installs as executable (an `executable_` source name, `.tmpl` sources included);
- every `run_` script;
- every `modify_` script, which chezmoi runs on each apply to change an existing target and whose `Runs:` line says so;
- every other script file (`.sh`, `.zsh`, `.bash`, `.mjs`, `.js`, `.ts`, `.py`).

It excludes tests and shell start-up fragments sourced by a loader (under `.zprofile.d/` and `.zsh/`), which the loader's own comments describe.

[Back to contents](#contents)
