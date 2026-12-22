---
name: ki-env-housekeeping-claude
ki-document-type: skill@2026-11-17T00:55:00Z
ki-kind: governance
ki-applicability: declaration-only
ki-guild: environment
ki-depends-on: [ki-env-housekeeping]
ki-runtime-binding: true
ki-supported-runtimes: [claude-code]
ki-shared-dependencies: [ki-skills:rubric]
description: >
  Audit Claude Desktop, Cowork, Claude Code and VSCode state: memory, storage hygiene, plugins, caches
  and backups. Use for local Claude housekeeping; `ki-acquire` owns exception-based agent-session
  capture, `ki-repo-kb` KB structure and `ki-env-tokenomics` context budgets.
argument-hint: 'audit | conform | help | educate | refresh'
---

# ki-env-housekeeping-claude

This skill composes [`ki-env-housekeeping`](../ki-env-housekeeping/SKILL.md), the family's lead, which holds the rules every agent host shares, and adds Claude's own surfaces and controls: Claude Desktop / Cowork sessions, Claude Code (`~/.claude/`) and VSCode chat sessions, across **sessions**, **artifacts / outputs**, **backups**, **plugins**, **project cache** and **auto-memory**. The areas and the skill↔server pairing are in [the Claude-state standard](references/standard-claude-state.md), the memory format in [the auto-memory standard](references/standard-auto-memory.md), the criteria in [the rubric](references/rubric.md) and the sources in [sources](references/sources.md). The standards embed the two canonical shapes (directory/index and frontmatter), so no separate exemplars file exists.

The state lives outside the repo tree: under `~/.claude/`, `~/Library/Application Support/Claude/` and VSCode's `workspaceStorage/`. Repository audit covers only the selected repository's Claude project memory; the session, artifact and storage areas are machine-level and audited through the server.

## Native memory and server evidence

1. **Native memory** — a repository declares `auto_memory = "disabled"`, separate from Claude's boolean `autoMemoryEnabled`; the checker resolves user, project and project-local settings plus the auto-memory environment override. Under that policy the index and file criteria are **NA** and SELECT-1 and SELECT-2 carry the selection findings; a selected memory directory that still exists warns, Claude memory still switched on fails selection, and omitting the value fails. The transition and enabled cases are in [the auto-memory standard](references/standard-auto-memory.md).
2. **Headroom output and every other area** — a `headroom:learn` block is rendered-file evidence only; it proves no Headroom database, version, installation or executed learn action. The paired **`mcp-housekeeping-claude`** server is a separate tool source: a source checkout or inventory declaration proves no registration, access exposure or executed audit. Apply judgment only to independently obtained server audit evidence; never re-implement those tools.

Readable session capture belongs to [`ki-acquire`](../../keystone/ki-acquire/SKILL.md); the lead's [session-source rule](../ki-env-housekeeping/references/standard-housekeeping.md#43-session-sources) applies. This skill keeps content-minimised inventory, local memory and separately authorised storage cleanup. Markdown formatting goes to [`ki-authoring`](../../keystone/ki-authoring/SKILL.md). The local [`ki-skills`](../../keystone/ki-skills/SKILL.md) `rubric` shared module is compile-time packaging, not a governance dependency. Checked doctrines are the systems' own universal instructions, never one user's private `~/.claude/CLAUDE.md`.

## Operating modes

`help`, `-h`, `?` or no mode explains the skill (name, purpose, invocation, modes, off-ramps) and stops, taking no action; in an interactive session only, it then offers the mode choice via `AskUserQuestion`, prompting for any `argument-hint` target the chosen mode shows.

| Mode | What it does |
| --- | --- |
| AUDIT | Composes `ki-env-housekeeping` first. Run `ki repo audit --skill ki-env-housekeeping-claude` for selected native-memory evidence and its bounded store. Report non-memory server state unavailable unless registration, access exposure and an executed server audit are separately evidenced; then apply the judgment criteria in [rubric.md](references/rubric.md). Procedure in [mode-audit.md](references/mode-audit.md). |
| CONFORM | Run `ki repo conform --skill ki-env-housekeeping-claude`; it proposes only safe transactional repairs in an already selected bounded memory directory. Any non-memory cleanup requires independently established server access and authority. Re-AUDIT until the local evidence is clean. Procedure in [mode-conform.md](references/mode-conform.md). |
| EDUCATE | Run `ki repo educate --skill ki-env-housekeeping-claude` to declare the repository's bounded user-home evidence; add it with `ki skill add ki-env-housekeeping-claude` when it should also be installed for every supported Claude Code agent. User activation installs a skill only; it does not audit or conform it. |
| REFRESH | Re-check the standard against its sources: Headroom's memory-feature behaviour for the memory format, and the `mcp-housekeeping-claude` server's tool surface for the other areas, per [mode-refresh.md](references/mode-refresh.md). |
