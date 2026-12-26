---
name: ki-env-tokenomics
ki-document-type: skill@2026-11-17T00:55:00Z
ki-revised: 2026-12-04T21:10:00Z
ki-kind: governance
ki-applicability: declaration-only
ki-guild: environment
ki-depends-on: []
ki-shared-dependencies: [ki-skills:rubric]
description: >
  Govern portable agent-context budgets, standing-surface attribution, model-purpose policy and the token snapshot:
  a week's observed token use, where the tokens go, each wake's fixed reload, and findings routed to their owners. Use
  runtime adapters for Claude or Codex evidence and `ki-skills` for description quality.
argument-hint: 'audit | conform | educate | snapshot | refresh | help'
---

# Knowledge Islands tokenomics

`ki-env-tokenomics` owns the portable policy for the context a runtime carries on every turn. The portable policy names no vendor's files; each runtime's evidence belongs in a runtime reference in this skill, its text under a Runtime binding heading, as `ki-skills`' [guilds standard](../../keystone/ki-skills/references/standard-guilds.md#45-how-a-lead-discloses-its-guild) sets. The current runtime members, [`ki-env-tokenomics-claude`](../ki-env-tokenomics-claude/SKILL.md) and [`ki-env-tokenomics-chatgpt`](../ki-env-tokenomics-chatgpt/SKILL.md), compose this skill and supply their documented, bounded runtime evidence.

The [standard](references/standard-tokenomics.md) holds the standing surfaces, the budget guide-rails (an overage is a **WARN**, never a FAIL; FAIL is reserved for a malformed `[skills.ki-env-tokenomics]` table or a missing, explicitly required runtime integration; estimates are labelled `~` and are never billing counts) and where each finding is routed: [`ki-repo-mcp`](../../repository/ki-repo-mcp/SKILL.md) for an MCP server, [`ki-skills`](../../keystone/ki-skills/SKILL.md) for a skill description, the runtime adapter for runtime configuration.

A token snapshot measures what the estate actually spent over one week, read from each runtime's session logs as totals only, and only when the owner asks or on a cadence the owner has set. Read [the snapshot standard](references/standard-snapshot.md) for its window, cost weights, measures, breakdowns, folder layout and data format, what makes one good, and where each finding goes. `ki tokens` (ki 0.19.0 or later) collects, merges and reports it under that standard.

## Portable configuration

The selected repository may declare only this skill's table. It is read validate-down: unknown keys WARN, recognised keys must have the documented shape, and no other skill table is inspected.

```toml
[skills.ki-env-tokenomics]
headroom = "recommended" # "required" | "recommended" | "off"
context_window_tokens = 200000
preferred_model_type = "standard" # frontier | reasoning | standard | fast

[skills.ki-env-tokenomics.model_tier_bindings]
frontier = "runtime-specific preference"

[skills.ki-env-tokenomics.budgets]
instructions = 2500
memory_index = 1000
skills_surface = 4000
mcp_servers = 5
total = 30000
```

Model types express purpose, not a provider product; [the standard](references/standard-tokenomics.md#44-model-purpose) defines them and the coordinating-thread rule. A runtime adapter may report an effective model only where its documented configuration exposes one; it never changes this taxonomy.

## Operating modes

Modes: **AUDIT · CONFORM · EDUCATE · REFRESH** and **SNAPSHOT**. `help`, `-h` or `?` explains the skill (name, purpose, invocation, modes, off-ramps) and stops, taking no action; with no mode it does the same, then, in an interactive session only, offers the mode choice via `AskUserQuestion`, prompting for any `argument-hint` target the chosen mode shows.

### Mode AUDIT

→ Read [references/mode-audit.md](references/mode-audit.md)

### Mode CONFORM

→ Read [references/mode-conform.md](references/mode-conform.md)

### Mode EDUCATE

→ Read [references/mode-educate.md](references/mode-educate.md)

### Mode SNAPSHOT

→ Read [references/mode-snapshot.md](references/mode-snapshot.md)

### Mode REFRESH

→ Read [references/mode-refresh.md](references/mode-refresh.md)

Refresh only in `ki-agent-backpack`; from an installed copy, stop and redirect to the canonical backpack.

## Composition

- `ki-env-tokenomics-claude` and `ki-env-tokenomics-chatgpt` compose this policy with their own documented runtime evidence, and each says how a snapshot reads its own session logs. They do not share fallback paths or inspect the other runtime.
- [`ki-agentic-bots`](../../agentic-ecosystems/ki-agentic-bots/SKILL.md) owns the kinds of wake a snapshot counts; [`ki-delegation`](../../agentic-ecosystems/ki-delegation/SKILL.md) and [`ki-radar`](../../agentic-ecosystems/ki-radar/SKILL.md) own model choice; the snapshot only measures and routes.
- `ki-repo-mcp` owns MCP-server design; `ki-skills` owns skill descriptions; a runtime adapter owns its instruction, memory, and settings evidence.

## Notes

- CONFORM is report-only. This skill and its runtime adapters publish no configuration writes or commands; SNAPSHOT writes only its own two files to the store's working tree, uncommitted.
