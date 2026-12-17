---
name: ki-env-tokenomics-chatgpt
ki-document-type: skill@2026-11-17T00:55:00Z
ki-kind: governance
ki-applicability: declaration-only
ki-guild: environment
ki-depends-on: [ki-env-tokenomics]
ki-runtime-binding: true
ki-supported-runtimes: [chatgpt-codex]
ki-shared-dependencies: [ki-skills:rubric]
description: >
  Audit non-secret Codex repository evidence—configuration, AGENTS.md, skills, and custom agents—for portable
  tokenomics. Use `ki-env-tokenomics` for policy and `ki-env-tokenomics-claude` for Claude evidence; effective session
  state is outside this filesystem audit.
argument-hint: 'audit | conform | educate | refresh | help'
---

# Codex tokenomics

`ki-env-tokenomics-chatgpt` composes `ki-env-tokenomics` with direct Codex filesystem observations from the selected repository only. It does not inspect user-home state, Claude state, arbitrary local caches, or undocumented local state.

The audit reports paths and structural presence only. It parses the selected trusted project TOML only to verify its shape and never reports values, including environment variables, API keys, headers, or credential-bearing configuration. Effective model/profile, loaded instruction hierarchy, active MCP, trust, memory use, transcript, compaction, billing, and tool-schema metrics are unavailable.

Dated Codex model-tier evidence, the role resolver and the evaluation protocol live in `ki-radar`'s [model-tier standard](../../agentic-ecosystems/ki-radar/references/standard-model-tiers.md); this adapter selects no effective model, and repository bindings remain advisory.

CONFORM is report-only and emits no writes or commands.

## Session logs for a snapshot

A token snapshot under `ki-env-tokenomics`' [snapshot standard](../ki-env-tokenomics/references/standard-snapshot.md) is the one authorised path to Codex's session logs: the owner has asked for it, or set its cadence, which is the separately authorised session-evidence contract the [unavailable-state rule](references/standard-codex-tokenomics.md#42-unavailable-state) waits for. It reads, read-only and on the machine itself, the `token_count` events in `~/.codex/sessions/`, and keeps totals only. [Session logs for a snapshot](references/standard-codex-tokenomics.md#45-session-logs-for-a-snapshot) says which events and fields count. The filesystem audit still reads none of this, and session housekeeping stays with [`ki-env-housekeeping-chatgpt`](../ki-env-housekeeping-chatgpt/SKILL.md).

## Composition

Run `ki-env-tokenomics` for portable configuration, budget semantics, and model purpose. Route MCP-server design to [`ki-repo-mcp`](../../repository/ki-repo-mcp/SKILL.md) and skill-description quality to [`ki-skills`](../../keystone/ki-skills/SKILL.md).

## Operating modes

### Mode AUDIT

→ Read [mode-audit.md](references/mode-audit.md)

### Mode CONFORM

→ Read [mode-conform.md](references/mode-conform.md)

### Mode EDUCATE

Declare this adapter only for repositories that support Codex; it scaffolds no runtime state.

### Mode REFRESH

→ Read [mode-refresh.md](references/mode-refresh.md)

Refresh only in `ki-agent-backpack`; from an installed copy, stop and redirect to the canonical backpack.

### Mode HELP

Explain this Codex-only evidence boundary and stop without changing anything.
