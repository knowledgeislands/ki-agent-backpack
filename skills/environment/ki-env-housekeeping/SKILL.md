---
name: ki-env-housekeeping
ki-document-type: skill@2026-11-17T00:55:00Z
ki-kind: governance
ki-applicability: declaration-only
ki-guild: environment
ki-depends-on: []
ki-shared-dependencies: [ki-skills:rubric]
description: >
  Govern agent-host housekeeping: an explicit native-memory policy, durable learning routed into reviewed guidance,
  read-only session sources, bounded evidence and separately authorised deletion. Covers Claude Desktop, Cowork,
  Claude Code and VSCode state (memory, storage hygiene, plugins, caches, backups), and Codex local memory,
  repository-scoped Codex sessions and the ChatGPT local store. Use for local agent-host housekeeping,
  reviewed Codex thread deletion or ChatGPT store change detection; `ki-acquire` owns session capture
  and readable conversations, `ki-repo-kb` KB structure and `ki-env-tokenomics` context budgets.
argument-hint: 'audit <repo> | conform <repo> | educate <repo> | help | refresh'
---

# Housekeeping

Agent hosts leave state on a machine: native memory, sessions, caches, plugins and storage. This skill leads the housekeeping family. [The housekeeping standard](references/standard-housekeeping.md) holds the rules every agent host shares; each runtime family's surfaces and controls are in a runtime reference in this skill, its text under a Runtime binding heading, as `ki-skills`' [guilds standard](../../keystone/ki-skills/references/standard-guilds.md#45-how-a-lead-discloses-its-guild) sets, loaded only for that family. The criteria are in [the rubric](references/rubric.md) and the sources in [sources](references/sources.md).

The state lives outside the repository's tree, so every check reads only the exact location its rules select. A repository sets `auto_memory = "disabled" | "transition" | "enabled"` once in `[skills.ki-env-housekeeping]` for every runtime it supports, and may override it for one runtime family with that family's own key on the same table, `claude_auto_memory` or `chatgpt_auto_memory`, as [the native-memory policy](references/standard-housekeeping.md#41-native-memory-policy) sets. A runtime family's mechanical checks run where the repository's `supported_runtimes`, which [`ki-repo`](../../keystone/ki-repo/SKILL.md) owns, names one of its runtimes, where the table sets the family's own key, or where `supported_runtimes` cannot be read, and are otherwise not applicable.

## Runtime bindings

- **`claude`, for `claude-code`:** [the state reference](references/standard-runtime-claude.md) for Claude Desktop and Cowork sessions, Claude Code and VSCode chat sessions, their areas and the split with the paired `mcp-housekeeping-claude` server; [the native-memory reference](references/standard-runtime-claude-memory.md) for Claude auto-memory, its selection and repair boundary, and Headroom output. Override with `claude_auto_memory`.
- **`chatgpt`, for `chatgpt-codex`:** [the state reference](references/standard-runtime-chatgpt.md) for the opaque ChatGPT local store and exact, content-minimised Codex session inventory with reviewed deletion through the experimental app-server adapter, `scripts/app-server.ts`; [the native-memory reference](references/standard-runtime-chatgpt-memory.md) for Codex local memory. Override with `chatgpt_auto_memory`.

Run `ki repo educate --skill ki-env-housekeeping` to declare the repository's bounded user-home evidence; add it with `ki skill add ki-env-housekeeping` when it should also be installed for every supported agent. User activation installs a skill only; it does not audit or conform it.

## Boundaries

- **[`ki-acquire`](../../keystone/ki-acquire/SKILL.md)** owns capturing a session's knowledge; full-session import is an owner-selected exception there, never routine housekeeping. Its [`chatgpt` provider reference](../../keystone/ki-acquire/references/standard-provider-chatgpt.md) owns readable `chatgpt` conversation acquisition.
- **[`ki-env-tokenomics`](../ki-env-tokenomics/SKILL.md)** owns context budgets; **[`ki-env-binding`](../ki-env-binding/SKILL.md)** owns MCP configuration; **[`ki-repo-kb`](../../repository/ki-repo-kb/SKILL.md)** owns a knowledge base's own structure, and **[`ki-repo-mcp`](../../repository/ki-repo-mcp/SKILL.md)** a housekeeping server's code.
- **[`ki-env`](../../keystone/ki-env/SKILL.md)** leads the Environment guild this family belongs to.

## Operating modes

For `help`, `-h`, `?` or no recognised mode, explain the shared rules, the runtime references and the off-ramps, without reading or changing any state or source session; offer a mode choice only in an interactive session, prompting for any `argument-hint` target the chosen mode shows.

| Mode | What it does |
| --- | --- |
| AUDIT | Run `ki repo audit --skill ki-env-housekeeping`, then review the evidence against the shared rules and each declared runtime's reference; machine-level server state is unavailable unless separately evidenced. Procedure in [mode-audit.md](references/mode-audit.md). |
| CONFORM | No shared conform action: each runtime proposes only the safe repairs its host allows, and deletion always needs separate, explicit authority. Procedure in [mode-conform.md](references/mode-conform.md). |
| EDUCATE | Explain the native-memory policy values, where durable learning goes, and why session sources stay read-only, then each declared runtime's surfaces. Explain the opaque ChatGPT store, shared Codex memory store, four comparable provider operations, exact Codex session identity and deletion boundary, default exclusion of opaque payload bytes from Git, and the separation of provider reads from KI staging and harvest. |
| REFRESH | Writes only in the canonical `ki-agent-backpack` repository; from an installed copy, stop and redirect there. Procedure in [mode-refresh.md](references/mode-refresh.md). |
