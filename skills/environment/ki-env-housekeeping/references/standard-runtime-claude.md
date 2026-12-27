---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-27T09:30:00Z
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
    - [4.1.4 The skill and server pairing](#414-the-skill-and-server-pairing)
    - [4.1.5 Native memory and server evidence](#415-native-memory-and-server-evidence)

## 1. Introduction

The `claude` housekeeping standard, on the hygiene of accumulated `claude` state: what this skill governs, why, and how it splits work with the `mcp-housekeeping-claude` MCP server. The line-by-line checkable criteria are in [rubric.md](rubric.md); the memory area's file format is in [the auto-memory standard](standard-runtime-claude-memory.md). It is the `claude` delta to the rules every agent host shares in [the housekeeping standard](standard-housekeeping.md). The sources behind it are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

The state `claude` surfaces leave on a machine, outside any repository's tree.

### 2.1 In scope

- Claude Desktop and Cowork sessions, Claude Code, and VSCode chat sessions.
- Their sessions, artifacts and outputs, backups, plugins, project cache, native auto-memory and Headroom output.
- The split between this skill and the `mcp-housekeeping-claude` server.

[Back to contents](#contents)

### 2.2 Out of scope

- **Not** a Knowledge Islands base's own memory cascade — a KB's root `admin/MEMORY.md` indexing its Pillars is KB content read at session start ([`ki-repo-kb`](../../../repository/ki-repo-kb/SKILL.md)'s MEM-2), not machine state.
- **Not** the token cost of the standing-context surface — that is [`ki-env-tokenomics`](../../ki-env-tokenomics/SKILL.md), which measures what the loaded surface costs per turn rather than the hygiene of what accumulates on disk.
- **Not** the MCP server's own code quality — that is [`ki-repo-mcp`](../../../repository/ki-repo-mcp/SKILL.md), which audits `mcp-housekeeping-claude` as server code.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Accumulated state** | What a `claude` surface leaves on the machine and lets build up: sessions, artifacts, backups, plugins, caches and auto-memory. **Standard:** this one, [4.1.2](#412-the-domain) |
| **Mechanical arm** | What checks an area: the paired server's tools, or the skill's structured rubric. **Standard:** this one, [4.1.3](#413-the-areas) |
| **Source payload** | The `mcp-housekeeping-claude` source checkout and its declared tools, which prove neither registration, access nor an executed audit. **Standard:** this one, [4.1.4](#414-the-skill-and-server-pairing) |

[Back to contents](#contents)

## 4. Rules

The family's delta sits under its Runtime binding heading, as `ki-skills`' [guilds standard](../../../keystone/ki-skills/references/standard-guilds.md#45-how-a-lead-discloses-its-guild) sets. Its mechanical criteria apply only where the repository's `supported_runtimes` names `claude-code`, and are otherwise not applicable.

### 4.1 Runtime binding

What this reference owns, the state the family's surfaces leave and its areas, the split with the paired server, and how native memory and server evidence are read.

#### 4.1.1 What this reference owns

This reference adds, to the rules every agent host shares in [the housekeeping standard](standard-housekeeping.md), Claude's own surfaces and controls: Claude Desktop / Cowork sessions, Claude Code (`~/.claude/`) and VSCode chat sessions, across **sessions**, **artifacts / outputs**, **backups**, **plugins**, **project cache** and **auto-memory**. The areas and the skill↔server pairing are in [4.1.3](#413-the-areas) and [4.1.4](#414-the-skill-and-server-pairing), the memory format in [the auto-memory standard](standard-runtime-claude-memory.md), the criteria in [the rubric](rubric.md) and the sources in [sources](sources.md). The standards embed the two canonical shapes (directory/index and frontmatter), so no separate exemplars file exists.

The state lives outside the repo tree: under `~/.claude/`, `~/Library/Application Support/Claude/` and VSCode's `workspaceStorage/`. Repository audit covers only the selected repository's Claude project memory; the session, artifact and storage areas are machine-level and audited through the server.

#### 4.1.2 The domain

Every Claude surface leaves state on the machine, and it accumulates: sessions pile up, artifacts and uploads are never garbage-collected, backups multiply, plugins and project caches go stale, and per-project auto-memory drifts from the code it describes. None of this is the repo's concern — it lives outside any repo tree — so no repo-structure skill governs it. This skill does: it owns the **standard** for what healthy accumulated state looks like, and the **judgment** to decide when state is obsolete, orphaned, or oversized.

The state spans three surfaces on macOS:

- **Claude Desktop / Cowork sessions** — `~/Library/Application Support/Claude/`, including `local-agent-mode-sessions/<account>/<workspace>/`.
- **Claude Code** — `~/.claude/` (projects, memory, plugins, cache, debug).
- **VSCode chat sessions** — `workspaceStorage/<id>/chatSessions/`.

#### 4.1.3 The areas

| Area                    | Coverage                                                        | Mechanical arm       |
| ----------------------- | --------------------------------------------------------------- | -------------------- |
| **Sessions**            | Stored session transcripts; obsolete or superseded sessions     | Server               |
| **Artifacts / outputs** | Generated artifacts, uploads, and orphaned or oversized outputs | Server               |
| **Backups**             | Automatic backups that multiply without bound                   | Server               |
| **Plugins**             | Installed-plugin inventory and staleness                        | Server               |
| **Project cache**       | Per-project caches and debug info                               | Server               |
| **Native auto-memory**  | Selected local `memory/*.md` and `MEMORY.md` evidence           | Structured KI rubric |
| **Headroom output**     | Rendered `headroom:learn` block, when present                   | Structured KI rubric |

#### 4.1.4 The skill and server pairing

The mechanical arm is split by area, on one principle: **the skill is the standard and the judgment; the server is the tools.**

- **Native memory** is checked by the skill's own structured rubric, under these conditions:
  - KI defaults agent-local auto-memory off and declares a per-repository transition while existing notes are reconciled.
  - The skill treats effective disabled memory as not applicable for index/file checks but warns while memory files remain; an open transition also warns.
  - Enabled memory requires a project-scoped opt-in or transition and is inspected only in the selected contained directory.
  - Malformed settings and unsupported or out-of-bounds directory evidence fail closed: a malformed or unprovable selection fails, and no unvalidated or out-of-bounds memory directory is inspected.
  - Symlinks and foreign project memory are never followed or enumerated.
- **Headroom output** is a separate rendered-file concern. Its markers and generation date can be checked locally, but they do not establish a Headroom version, installation, database, or executed learn operation.
- For **every other area**, the state lives in macOS application-support paths that may need dedicated, access-gated filesystem tools. The paired **`mcp-housekeeping-claude`** server is a source payload, not a claimed current runtime: source checkout, inventory declaration, client registration, access exposure, and executed audit are separate evidence. The skill reads a separately obtained audit report and applies judgment; it never re-implements the tools.

The server is governed as an MCP server by `ki-repo-mcp`; this skill is its standard-and-judgment counterpart. Neither owns the other: the server ships tools with no opinion on when to use them; the skill holds the opinion and no tools beyond the memory checker.

#### 4.1.5 Native memory and server evidence

1. **Native memory** — a repository declares `auto_memory = "disabled"`, separate from Claude's boolean `autoMemoryEnabled`; the checker resolves user, project and project-local settings plus the auto-memory environment override. Under that policy the index and file criteria are **NA** and SELECT-1 and SELECT-2 carry the selection findings; a selected memory directory that still exists warns, Claude memory still switched on fails selection, and omitting the value fails. The transition and enabled cases are in [the auto-memory standard](standard-runtime-claude-memory.md).
2. **Headroom output and every other area** — a `headroom:learn` block is rendered-file evidence only; it proves no Headroom database, version, installation or executed learn action. The paired **`mcp-housekeeping-claude`** server is a separate tool source: a source checkout or inventory declaration proves no registration, access exposure or executed audit. Apply judgment only to independently obtained server audit evidence; never re-implement those tools.

Readable session capture belongs to [`ki-acquire`](../../../keystone/ki-acquire/SKILL.md); the lead's [session-source rule](standard-housekeeping.md#43-session-sources) applies. This skill keeps content-minimised inventory, local memory and separately authorised storage cleanup. Markdown formatting goes to [`ki-authoring`](../../../keystone/ki-authoring/SKILL.md). The local [`ki-skills`](../../../keystone/ki-skills/SKILL.md) `rubric` shared module is compile-time packaging, not a governance dependency. Checked doctrines are the systems' own universal instructions, never one user's private `~/.claude/CLAUDE.md`.

[Back to contents](#contents)
