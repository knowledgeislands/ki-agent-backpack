---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-27T12:40:00Z
ki-status: in force
---

# Runtime housekeeping standard: `claude` native memory

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Runtime binding](#41-runtime-binding)
    - [4.1.1 Layout](#411-layout)
    - [4.1.2 Repair boundary](#412-repair-boundary)
    - [4.1.3 `MEMORY.md`](#413-memorymd)
    - [4.1.4 Repairing a regenerated cross-repo learned pattern](#414-repairing-a-regenerated-cross-repo-learned-pattern)
    - [4.1.5 `memory/*.md` frontmatter](#415-memorymd-frontmatter)
    - [4.1.6 What does not belong in a memory](#416-what-does-not-belong-in-a-memory)
- [5. Reference](#5-reference)
  - [5.1 Runtime binding](#51-runtime-binding)
    - [5.1.1 Directory layout and slug](#511-directory-layout-and-slug)
    - [5.1.2 The Headroom-managed block](#512-the-headroom-managed-block)
    - [5.1.3 Memory file frontmatter](#513-memory-file-frontmatter)
    - [5.1.4 Headroom commands](#514-headroom-commands)

## 1. Introduction

The `claude` delta to the native-memory policy every agent host shares in `ki-env-housekeeping`: a bounded local-format standard, loaded only for the `claude` family. Native `claude` settings establish the memory location; Headroom-rendered output is separate evidence and does not establish native selection or loading. The sources behind it are in [the sources file](sources.md).

`claude-code`'s native auto-memory is a directory of Markdown memory files that `claude` keeps for one repository, with an index, `MEMORY.md`, that is always loaded into context. Headroom is a separate tool whose `headroom learn` sweep can render a generated block into that index. The layout tree, index block, frontmatter template and Headroom commands are in [5.1.1](#511-directory-layout-and-slug) to [5.1.4](#514-headroom-commands).

[Back to contents](#contents)

## 2. Scope

`claude-code`'s native auto-memory for one selected repository.

### 2.1 In scope

- The memory directory's layout and its selection.
- The repair boundary and the effective memory setting.
- The `MEMORY.md` index and its Headroom-managed block.
- `memory/*.md` frontmatter and what belongs in a memory.

[Back to contents](#contents)

### 2.2 Out of scope

- `claude` state other than auto-memory: [the `claude`-state standard](standard-runtime-claude.md).
- A Knowledge Islands base's own `admin/MEMORY.md`: [`ki-repo-kb`](../../../repository/ki-repo-kb/SKILL.md).
- The rules every agent host shares: `ki-env-housekeeping`.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Selected memory directory** | `claude`'s default `.claude/projects/<selected-repository-slug>/memory`, or a contained `autoMemoryDirectory` override. **Standard:** this one, [4.1.2](#412-repair-boundary) |
| **Memory index** | `MEMORY.md`, an index of one line per memory file, not a memory. **Standard:** this one, [4.1.3](#413-memorymd) |
| **Headroom-managed block** | The `headroom:learn` block a Headroom learn sweep renders into `MEMORY.md`. **Standard:** this one, [4.1.3](#413-memorymd) |

[Back to contents](#contents)

## 4. Rules

The family's delta sits under its Runtime binding heading, as `ki-skills`' [guilds standard](../../../keystone/ki-skills/references/standard-guilds.md#45-how-a-lead-discloses-its-guild) sets. Its mechanical criteria apply only where the repository's `supported_runtimes` names `claude-code`, and are otherwise not applicable.

### 4.1 Runtime binding

The memory directory's layout and selection, the repair boundary, the index and its generated block, memory frontmatter, and what stays out of a memory.

#### 4.1.1 Layout

Memory for a repository lives in one directory under Claude's configuration directory, holding the `MEMORY.md` index and one file for each topic; the tree is in [5.1.1](#511-directory-layout-and-slug). `<slug>` comes from the Git repository: its top level, or the main checkout for a linked worktree, so all worktrees and subdirectories of one repository share a memory directory; outside Git it comes from the project root ([Claude Code memory](https://code.claude.com/docs/en/memory)). The path becomes the slug by Claude Code's convention for its project transcript directories, set out in [5.1.1](#511-directory-layout-and-slug). The checker derives `<slug>` the same way from the repository it is given.

Two environment variables override this: `CLAUDE_CONFIG_DIR` moves the whole Claude configuration directory, and `CLAUDE_CODE_PROJECT_DIR_NAME`, set beside it, names the `<project>` directory outright (Claude Code v2.1.234 or later). The checker treats either one, in its own environment or a settings `env`, as making selection unavailable. It cannot see one set only in the environment Claude Code was launched with; check `/memory` in the running session when either may apply.

#### 4.1.2 Repair boundary

The policy is the lead's [native-memory policy](standard-housekeeping.md#41-native-memory-policy); this section is how Claude applies it.

**Whether memory is on.**

- Set `autoMemoryEnabled: false` in reviewed user settings; chezmoi is one optional way to manage that runtime setting, not a prerequisite for this skill. The reviewed user setting is `{"autoMemoryEnabled": false}`.
- For a deliberate one-project opt-in, set `autoMemoryEnabled: true` in that repository's `.claude/settings.local.json`; a reviewed shared `.claude/settings.json` also scopes the opt-in to that project. The opt-in also sets `auto_memory = "enabled"` in that repository's `.ki.toml`, and `{"autoMemoryEnabled": true}` goes in the local file (or the reviewed shared one). Keep the local file untracked and verify the effective state with `/memory` or `/status` before relying on it.

**Which setting wins.**

- Project-local settings outrank shared project settings, which outrank user settings.
- Managed settings and session `--settings` can outrank all three; confirm the effective setting with Claude Code `/status` when either applies.
- `CLAUDE_CODE_DISABLE_AUTO_MEMORY=1` disables memory even for an opted-in project, while `=0` forces it on despite `autoMemoryEnabled: false`. A shell environment override takes precedence over a settings `env` value. Do not use `=0` as a global opt-in.

**What the checker reads and decides.** The checker resolves the readable user, shared project, and project-local settings and the visible `CLAUDE_CODE_DISABLE_AUTO_MEMORY` override. The KI value `auto_memory` is separate from Claude's boolean `autoMemoryEnabled`.

- These checks run where the repository declares `[skills.ki-env-housekeeping]` and either `supported_runtimes` names `claude-code` or the table sets `claude_auto_memory`; where `supported_runtimes` cannot be read they run too.
- Such a repository sets `auto_memory` under that policy, the shared key or its `claude_auto_memory` override on the same table; absence is a FAIL even though the checker treats it as disabled for bounded inspection.
- Transition temporarily permits legacy enabled memory without a project opt-in, but always warns (SELECT-2) until the transition is closed.
- Disabled KI policy makes index/file criteria not applicable even when effective Claude memory remains enabled; that runtime mismatch fails (SELECT-1).
- An existing selected memory directory under omitted or disabled KI policy warns (SELECT-2) even when it contains no Markdown files.
- Enabled memory passes (SELECT-1) only with policy enabled and a project-scoped Claude opt-in, or during transition.

**The selected directory.** The selected directory is Claude's documented default `.claude/projects/<selected-repository-slug>/memory` unless a contained `autoMemoryDirectory` override selects another; Claude requires that override to be absolute or start with `~/`.

- Malformed settings, unsupported values, and out-of-bounds overrides fail selection.
- The checker cannot prove a managed or `--settings` override from repository files; verify those in the running Claude session.
- Once selected, it never enumerates or reports foreign project memories and never follows a symlinked Claude root, selected directory, memory file, or `MEMORY.md`.

**Repairs.** Two repairs are safe enough to propose through one operation-scoped draft: align a frontmatter `name` to an already-safe kebab-case physical filename, and append a contained unindexed memory file to an existing physical `MEMORY.md`. The host validates and publishes the coalesced proposal. Creating a missing index, renaming memory files, removing dangling entries, deduplicating names, changing content doctrine, editing generated Headroom data, promoting content, and deleting files or database records remain manual.

**Turning memory off or into transition.** Neither disabling memory nor CONFORM creates an empty `MEMORY.md` or deletes existing memories.

- In transition, inspect existing notes and route durable value through reviewed repository guidance or KB intake and approval. Keep the source files until that reconciliation is approved and safely completed; only then change `auto_memory` to `"disabled"`.
- For omitted policy with no memory directory, explicitly declare `"disabled"` after checking the selected location.
- Under omitted or disabled policy, an existing selected directory warrants review even if empty: decide whether to opt in explicitly or reconcile and retire it through a separate approved action.
- The KB's tracked `admin/MEMORY.md` is a repository index, not Claude auto-memory, and remains in place.

#### 4.1.3 `MEMORY.md`

An index, not a memory: one line per memory file, in this exact shape, `- [Title](filename.md) — one-line hook`.

- The checker reports the aggregate UTF-8 bytes in the index but does not infer a native effective loading limit from an individual line or local file size.
- Organized **semantically by topic**, not chronologically.
- May carry a trailing Headroom-managed block, verbatim as in [5.1.2](#512-the-headroom-managed-block). If present, both markers must appear, in order, with the generated date line between them. The renderer may use either Markdown emphasis marker (`_` or `*`) for that line.

#### 4.1.4 Repairing a regenerated cross-repo learned pattern

The rendered block proves only that text exists in `MEMORY.md`; it does not prove a Headroom installation, version, database, configured sweep, or executed command. When separately authorized runtime evidence identifies a stale source record, edit or clear neither the rendered block nor an unverified database blindly: the next learn sweep can render it again. Use the recorded Headroom procedure only after independently confirming the selected database and runtime authority:

1. Choose the database explicitly. Headroom defaults to `./.headroom/memory.db` when that project store exists and otherwise falls back to `~/.headroom/memory.db`, so a command run from the wrong directory can inspect or mutate the wrong store. Check the plausible project and global paths, then use `--db-path` on every command.

2. Locate the USER-scope memory using distinctive text, then inspect the full record before deletion (the `list` and `show` commands are in [5.1.4](#514-headroom-commands)).

3. Only after the ID, content, scope, and database are confirmed, delete that record (the `delete` command is in [5.1.4](#514-headroom-commands)).

Use `--force` only after the preceding `show`; omitting it keeps Headroom's interactive confirmation. Repeat `memory show` and the scoped `memory list` query against the same explicit database to confirm the ID is absent, then use `ki-env-housekeeping` CONFORM to clear the already-rendered stale line. After the next configured learn sweep writes its output, rerun `ki-env-housekeeping` AUDIT and require that the stale cross-repository learned entry does not reappear (IDX-6), which warns of a foreign absolute repository-rooted entry in this repository's selected memory; relative sibling references remain valid. If that sweep is invoked manually with `headroom learn`, include `--project <repo> --apply` and confirm its target first — `headroom learn` without `--apply` is a dry run. Re-learning in the correct repository may be appropriate when the pattern itself is useful there, but it does not substitute for deleting a globally scoped stale source that keeps leaking elsewhere.

#### 4.1.5 `memory/*.md` frontmatter

Each memory file begins with frontmatter of the form in [5.1.3](#513-memory-file-frontmatter), with these requirements:

- `name` must match the filename (minus `.md`), kebab-case.
- `description` is a one-line summary used to judge relevance in a future conversation — must be specific, not generic.
- `metadata.type` is exactly one of the four documented types:
  - **user** — role, goals, responsibilities, knowledge.
  - **feedback** — corrections and confirmations about how to approach work; body structured as the rule, then **Why:** and **How to apply:** lines.
  - **project** — ongoing work, goals, decisions, incidents; body structured the same way, with relative dates converted to absolute ones at save time.
  - **reference** — pointers to where information lives in external systems.
- Body may link to other memories with `[[name]]`, where `name` is the target's `name:` slug. A `[[name]]` with no matching file is a valid forward reference, not an error — the doctrine explicitly allows marking something worth writing later. Claude Code memory files follow Claude's own memory format, so they sit outside `ki-authoring`'s [Markdown standard](../../../keystone/ki-authoring/references/standard-markdown.md#42-markdown-flavour): `[[name]]` is that format's link, not a legacy wikilink to migrate.

The checker parses this frontmatter as YAML and fails malformed mappings instead of silently skipping them.

#### 4.1.6 What does not belong in a memory

Per the auto-memory doctrine: code patterns/conventions/architecture/file paths (derivable from the repo), git history, debugging recipes, anything already in a `CLAUDE.md`, and ephemeral in-progress task state. Content that turns out to belong in a `CLAUDE.md` should be **promoted there and the memory deleted** — not left to duplicate it indefinitely.

[Back to contents](#contents)

## 5. Reference

Precise detail that the rules in section 4 point to. It adds no rule; each part is read with the rule that cites it.

### 5.1 Runtime binding

The family's precise layout, block, frontmatter and command detail.

#### 5.1.1 Directory layout and slug

The layout of a repository's memory directory, as [4.1.1](#411-layout) sets it.

```text
~/.claude/projects/<slug>/memory/
├── MEMORY.md          # index — always loaded into context
├── <topic-a>.md        # one memory file per topic
└── <topic-b>.md
```

The slug is the repository's path with every character other than an ASCII letter or digit, `/` and `.` included, replaced by `-`.

#### 5.1.2 The Headroom-managed block

The trailing block a Headroom learn sweep may render into `MEMORY.md`, as [4.1.3](#413-memorymd) allows.

```markdown
<!-- headroom:learn:start -->

## Headroom Learned Patterns

_Auto-generated by `headroom learn` on YYYY-MM-DD — do not edit manually_

<!-- headroom:learn:end -->
```

#### 5.1.3 Memory file frontmatter

The frontmatter every memory file carries, as [4.1.5](#415-memorymd-frontmatter) sets it.

```yaml
---
name: short-kebab-case-slug
description: one-line summary
metadata:
  type: user # or feedback, project, reference
---
```

#### 5.1.4 Headroom commands

The commands of the repair in [4.1.4](#414-repairing-a-regenerated-cross-repo-learned-pattern), run against an explicit database.

Locate and inspect the record:

```bash
headroom memory list --db-path /absolute/path/to/memory.db --scope USER --search 'distinctive text'
headroom memory show --db-path /absolute/path/to/memory.db <id>
```

Delete it only after the confirmation step in [4.1.4](#414-repairing-a-regenerated-cross-repo-learned-pattern):

```bash
headroom memory delete --db-path /absolute/path/to/memory.db <id> --force
```

[Back to contents](#contents)
