---
name: ki-env-tokenomics-claude
ki-document-type: skill@2026-11-17T00:55:00Z
ki-kind: governance
ki-applicability: declaration-only
ki-guild: environment
ki-depends-on: [ki-env-tokenomics]
ki-runtime-binding: true
ki-supported-runtimes: [claude-code]
ki-shared-dependencies: [ki-skills:rubric]
description: >
  Audit non-secret Claude Code repository evidence—instructions, rules, settings, imports, and MCP
  declarations—for portable tokenomics. Use `ki-env-tokenomics` for policy and `ki-env-tokenomics-chatgpt` for Codex
  evidence; effective session state is outside this filesystem audit.
argument-hint: 'audit | conform | educate | refresh | help'
---

# Claude Code tokenomics

`ki-env-tokenomics-claude` composes `ki-env-tokenomics` with direct Claude Code filesystem observations from the selected repository only. It does not read user-home state, another repository's state, live session state, or symlinked evidence roots.

The audit inventories project instruction files (`CLAUDE.md`, `CLAUDE.local.md`, `AGENTS.md`) and contained imports to four hops, `.claude/CLAUDE.md`, project rules, parseable project settings, and parseable project MCP declarations. It reports structural presence only and never emits configuration values. Effective model, loaded context, active MCP tools, trust, approvals, memory use, transcript, compaction, billing, and token measurements remain unavailable.

Dated, advisory Claude model-tier evidence lives in `ki-radar`'s [model-tier standard](../../agentic-ecosystems/ki-radar/references/standard-model-tiers.md); this adapter does not infer the effective model or change an agent's configuration.

CONFORM is report-only unless a future item proves an existing safe, item-owned write. It currently emits no writes or commands.

## Session logs for a snapshot

A token snapshot under `ki-env-tokenomics`' [snapshot standard](../ki-env-tokenomics/references/standard-snapshot.md) is the one authorised path to Claude Code's session logs: the owner has asked for it, or set its cadence, which is the separately authorised session evidence the [unavailable-state rule](references/standard-claude-tokenomics.md#43-unavailable-state) requires. It reads, read-only and on the machine itself, the main-chat transcripts in `~/.claude/projects/<project>/<session>.jsonl` and the subagent transcripts under `<project>/<session>/subagents/`, and keeps totals only. [Session logs for a snapshot](references/standard-claude-tokenomics.md#44-session-logs-for-a-snapshot) says which entries and fields count and how calls are deduplicated. The filesystem audit still reads none of this.

## Composition

Run `ki-env-tokenomics` for portable configuration, budgets, and model purpose. Route MCP-server design to [`ki-repo-mcp`](../../repository/ki-repo-mcp/SKILL.md) and skill-description quality to [`ki-skills`](../../keystone/ki-skills/SKILL.md).

## Operating modes

### Mode AUDIT

→ Read [mode-audit.md](references/mode-audit.md)

### Mode CONFORM

→ Read [mode-conform.md](references/mode-conform.md)

### Mode EDUCATE

Declare this adapter only for repositories that support Claude Code; it scaffolds no runtime state.

### Mode REFRESH

→ Read [mode-refresh.md](references/mode-refresh.md)

Refresh only in `ki-agent-backpack`; from an installed copy, stop and redirect to the canonical backpack.

### Mode HELP

Explain this Claude-only evidence boundary and stop without changing anything.
