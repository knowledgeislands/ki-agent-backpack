---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-27T19:45:00Z
ki-status: in force
---

# Runtime housekeeping standard: `claude`

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Runtime binding](#41-runtime-binding)
    - [4.1.1 What this reference owns](#411-what-this-reference-owns)
    - [4.1.2 The domain](#412-the-domain)
    - [4.1.3 The areas](#413-the-areas)
    - [4.1.4 What each area holds](#414-what-each-area-holds)
    - [4.1.5 How each area is checked](#415-how-each-area-is-checked)
    - [4.1.6 Native memory and Headroom evidence](#416-native-memory-and-headroom-evidence)

## 1. Introduction

The `claude` housekeeping standard, on the hygiene of accumulated `claude` state: what this skill governs, why, and how each area is checked. The line-by-line checkable criteria are in [rubric.md](rubric.md); the memory area's file format is in [the auto-memory standard](standard-runtime-claude-memory.md). It is the `claude` delta to the rules every agent host shares in [the housekeeping standard](standard-housekeeping.md). The sources behind it are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

The state `claude` surfaces leave on a machine, outside any repository's tree.

### 2.1 In scope

- Claude Desktop and Cowork sessions, Claude Code, and VSCode chat sessions.
- Their sessions, artifacts and outputs, backups, plugins, project cache, native auto-memory and Headroom output.
- How each area is checked: the structured rubric, or judgment over read-only file reads.

[Back to contents](#contents)

### 2.2 Out of scope

- **Not** a Knowledge Islands base's own memory cascade — a KB's root `admin/MEMORY.md` indexing its Pillars is KB content read at session start ([`ki-repo-kb`](../../../repository/ki-repo-kb/SKILL.md)'s MEM-2), not machine state.
- **Not** the token cost of the standing-context surface — that is [`ki-env-tokenomics`](../../ki-env-tokenomics/SKILL.md), which measures what the loaded surface costs per turn rather than the hygiene of what accumulates on disk.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Accumulated state** | What a `claude` surface leaves on the machine and lets build up: sessions, artifacts, backups, plugins, caches and auto-memory. **Standard:** this one, [4.1.2](#412-the-domain) |
| **Mechanical arm** | What checks an area: the skill's structured rubric, or judgment over read-only file reads. **Standard:** this one, [4.1.3](#413-the-areas) |

[Back to contents](#contents)

## 4. Rules

The family's delta sits under its Runtime binding heading, as `ki-skills`' [guilds standard](../../../keystone/ki-skills/references/standard-guilds.md#45-how-a-lead-discloses-its-guild) sets. Its mechanical criteria apply only where the repository's `supported_runtimes` names `claude-code`, and are otherwise not applicable.

### 4.1 Runtime binding

What this reference owns, the state the family's surfaces leave and its areas, what each area holds, how each area is checked, and how native memory and Headroom evidence are read.

#### 4.1.1 What this reference owns

This reference adds, to the rules every agent host shares in [the housekeeping standard](standard-housekeeping.md), Claude's own surfaces and controls: Claude Desktop / Cowork sessions, Claude Code (`~/.claude/`) and VSCode chat sessions, across **sessions**, **artifacts / outputs**, **backups**, **plugins**, **project cache** and **auto-memory**. The areas, what each holds and how each is checked are in [4.1.3](#413-the-areas), [4.1.4](#414-what-each-area-holds) and [4.1.5](#415-how-each-area-is-checked), the memory format in [the auto-memory standard](standard-runtime-claude-memory.md), the criteria in [the rubric](rubric.md) and the sources in [sources](sources.md). The standards embed the two canonical shapes (directory/index and frontmatter), so no separate exemplars file exists.

The state lives outside the repo tree, in the folders [4.1.2](#412-the-domain) names. Repository audit covers only the selected repository's Claude project memory; the session, artifact and storage areas are machine-level and reviewed by judgment over read-only file reads.

#### 4.1.2 The domain

Every Claude surface leaves state on the machine, and it accumulates: sessions pile up, artifacts and uploads are never garbage-collected, backups multiply, plugins and project caches go stale, and per-project auto-memory drifts from the code it describes. None of this is the repo's concern — it lives outside any repo tree — so no repo-structure skill governs it. This skill does: it owns the **standard** for what healthy accumulated state looks like, and the **judgment** to decide when state is obsolete, orphaned, or oversized.

The state spans three surfaces on macOS:

- **Claude Desktop / Cowork sessions** — `~/Library/Application Support/Claude/local-agent-mode-sessions/<account>/<workspace>/`.
- **Claude Code** — `~/.claude/projects/` (sessions and project memory), `~/.claude/backups/`, `~/.claude/plugins/`, `~/.claude/cache/` and `~/.claude/debug/`.
- **VSCode chat sessions** — `~/Library/Application Support/Code/User/workspaceStorage/<id>/chatSessions/`. Other editors are out of scope.

These folders are the skill's declared user-home evidence. Nothing else is read, with one exception: the Cowork virtual-machine image in `~/Library/Application Support/Claude/vm_bundles/` sits outside the declared evidence, so it is never written, and a judgment step only lists it for its total size, opening none of its files. Never read `claude_desktop_config.json` or other configuration, and never search the wider home folder. A named folder that is absent is reported unavailable.

#### 4.1.3 The areas

| Area                    | Coverage                                                        | Mechanical arm                |
| ----------------------- | --------------------------------------------------------------- | ----------------------------- |
| **Sessions**            | Stored session transcripts; obsolete or superseded sessions     | Judgment over read-only reads |
| **Artifacts / outputs** | Generated artifacts, uploads, and orphaned or oversized outputs | Judgment over read-only reads |
| **Backups**             | Automatic backups that multiply without bound                   | Judgment over read-only reads |
| **Plugins**             | Installed-plugin inventory and staleness                        | Judgment over read-only reads |
| **Project cache**       | Per-project caches and debug info                               | Judgment over read-only reads |
| **Cowork VM image**     | Total size of `vm_bundles/`, outside the declared evidence      | Judgment over a size listing  |
| **Native auto-memory**  | Selected local `memory/*.md` and `MEMORY.md` evidence           | Structured KI rubric          |
| **Headroom output**     | Rendered `headroom:learn` block, when present                   | Structured KI rubric          |

#### 4.1.4 What each area holds

What a folder holds sets what deleting it loses. A Claude Code session's shape is [`ki-acquire`'s](../../../keystone/ki-acquire/references/standard-agent-session-acquisition.md#43-runtime-binding-claude-session-reads), and the folder listings behind these lines are in [sources](sources.md#222-local-folder-listings).

- A Claude Code session's transcript and sidecar folder are together its faithful record.
- A project folder holds every session for one path plus any memory; its name decodes lossily, so it counts as orphaned only when its sessions' recorded working directory is proved missing.
- `~/.claude/backups` holds the application's own copies of `~/.claude.json`.
- Plugins and cache cost a reinstall or refetch; debug logs are lost for good but carry no knowledge.
- In VS Code only `chatSessions/` is session state; deleting a whole workspace entry loses its editor state too.
- A Cowork workspace under `local-agent-mode-sessions/<account>/<workspace>/` holds one `local_*` folder per session, each with its own backups, beside `artifacts/`, `spaces/` and sometimes `.project-cache/`; the virtual-machine image in `vm_bundles/` is reported by the size a judgment-step listing gives, its deletion cost unconfirmed, and the folder is never written.
- A deletion made outside the Finder, for example from a terminal or a script, bypasses the Bin.

#### 4.1.5 How each area is checked

The mechanical arm is split by area: the structured rubric checks native memory and Headroom output, and judgment covers the rest from read-only file reads.

- **Native memory** is checked by the skill's own structured rubric, under these conditions:
  - KI defaults agent-local auto-memory off and declares a per-repository transition while existing notes are reconciled.
  - The skill treats effective disabled memory as not applicable for index/file checks but warns while memory files remain; an open transition also warns.
  - Enabled memory requires a project-scoped opt-in or transition and is inspected only in the selected contained directory.
  - Malformed settings and unsupported or out-of-bounds directory evidence fail closed: a malformed or unprovable selection fails, and no unvalidated or out-of-bounds memory directory is inspected.
  - Symlinks and foreign project memory are never followed or enumerated.
- **Headroom output** is a separate rendered-file concern. Its markers and generation date can be checked locally, but they do not establish a Headroom version, installation, database, or executed learn operation.
- For **every other area**, the state lives in the macOS paths [4.1.2](#412-the-domain) names. The skill has no mechanical check there: an agent reads those paths directly and read-only, for counts, sizes and ages, and applies judgment. A path that is missing, unreadable or outside those locations is reported unavailable; the one exception is the virtual-machine image folder, which 4.1.2 lets a judgment step list for its total size only. Reading never moves, rewrites or deletes anything.

#### 4.1.6 Native memory and Headroom evidence

1. **Native memory** — a repository declares `auto_memory = "disabled"`, separate from Claude's boolean `autoMemoryEnabled`; the checker resolves user, project and project-local settings plus the auto-memory environment override. Under that policy the index and file criteria are **NA** and SELECT-1 and SELECT-2 carry the selection findings; a selected memory directory that still exists warns, Claude memory still switched on fails selection, and omitting the value fails. The transition and enabled cases are in [the auto-memory standard](standard-runtime-claude-memory.md).
2. **Headroom output** — a `headroom:learn` block is rendered-file evidence only; it proves no Headroom database, version, installation or executed learn action.

Readable session capture belongs to [`ki-acquire`](../../../keystone/ki-acquire/SKILL.md); the lead's [session-source rule](standard-housekeeping.md#43-session-sources) applies. This skill keeps content-minimised inventory and local memory, and only reports session and storage state; deleting that state is a separate, explicitly authorised task outside this skill. Markdown formatting goes to [`ki-authoring`](../../../keystone/ki-authoring/SKILL.md). The local [`ki-skills`](../../../keystone/ki-skills/SKILL.md) `rubric` shared module is compile-time packaging, not a governance dependency. Checked doctrines are the systems' own universal instructions, never one user's private `~/.claude/CLAUDE.md`.

[Back to contents](#contents)
