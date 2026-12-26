---
name: ki-env
ki-document-type: skill@2026-11-17T00:55:00Z
ki-kind: governance
ki-applicability: declaration-only
ki-guild: keystone
ki-leads: environment
ki-depends-on: []
ki-shared-dependencies: [ki-skills:rubric]
description: >
  Lead the Environment guild: where agents run, the tools and access bound to them, the limits on their context,
  and the state agent hosts leave on a machine. Use to find the environment skill for MCP binding, context
  budgets or local housekeeping; each family's lead owns its portable rules and, in runtime references, each
  agent host's delta.
argument-hint: 'audit <repo> | conform <repo> | educate <repo> | help | refresh'
---

# Environment

The Environment guild keeps what Knowledge Islands sets up where an agent's work runs, as [`ki-agentic-ecosystems`](../ki-agentic-ecosystems/SKILL.md)' environment card defines it. Each concern is a family: a portable lead holds the rules every runtime shares, and each agent host's delta is a runtime reference inside the lead, its text under a Runtime binding heading; a runtime skill beside its lead folds into it as such a reference. [The environment standard](references/standard-environment.md) holds the rules.

## Members

Start from a family's lead; it names its runtime references and the runtime skills beside it.

- **[`ki-env-binding`](../../environment/ki-env-binding/SKILL.md)** for tools and access: the portable MCP inventory and its drift, with [`ki-env-binding-claude`](../../environment/ki-env-binding-claude/SKILL.md), [`ki-env-binding-chatgpt`](../../environment/ki-env-binding-chatgpt/SKILL.md) and [`ki-env-binding-chezmoi`](../../environment/ki-env-binding-chezmoi/SKILL.md) for each surface.
- **[`ki-env-tokenomics`](../../environment/ki-env-tokenomics/SKILL.md)** for limits: context budgets, standing-surface attribution and model-purpose policy, with [`ki-env-tokenomics-claude`](../../environment/ki-env-tokenomics-claude/SKILL.md) and [`ki-env-tokenomics-chatgpt`](../../environment/ki-env-tokenomics-chatgpt/SKILL.md).
- **[`ki-env-housekeeping`](../../environment/ki-env-housekeeping/SKILL.md)** for the state agent hosts leave: native memory, sessions, caches and storage, with [`ki-env-housekeeping-claude`](../../environment/ki-env-housekeeping-claude/SKILL.md) and [`ki-env-housekeeping-chatgpt`](../../environment/ki-env-housekeeping-chatgpt/SKILL.md).

## Boundaries

- **`ki-agentic-ecosystems`** says what an environment, a machine and an agent host are.
- **[`ki-acquire`](../ki-acquire/SKILL.md)** owns capturing a session's knowledge; housekeeping only inventories and cleans up.
- **[`ki-repo-dotfiles-chezmoi`](../../repository/ki-repo-dotfiles-chezmoi/SKILL.md)** owns the dotfiles repository the chezmoi binding renders into.

## Operating modes

For `help`, `-h`, `?` or no recognised mode, explain the guild, its families and where each concern starts, without changing anything; offer a mode choice only in an interactive session.

### Mode AUDIT

Run `ki repo audit --skill ki-env --repo <repo>`; the host checks the rubric publication. Then review the repository's environment declarations against [the standard](references/standard-environment.md): each concern reaches its family's lead, and each runtime reference adds only its runtime's delta.

### Mode CONFORM

Run AUDIT, then `ki repo conform --skill ki-env --repo <repo> --dry-run`. The host may regenerate the rubric publication; each family's own skills conform their own surfaces.

### Mode EDUCATE

Name the family for the concern in hand and its runtime reference or runtime skill for the agent host in use, and route anything outside the environment to its owner.

### Mode REFRESH

REFRESH writes only in the canonical `ki-agent-backpack` repository; from an installed copy, stop and redirect there. Read [the sources](references/sources.md), compare the families and their boundaries with the sources they rest on, then make and verify the smallest correction.
