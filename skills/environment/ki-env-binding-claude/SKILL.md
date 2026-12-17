---
name: ki-env-binding-claude
ki-document-type: skill@2026-11-17T00:55:00Z
ki-kind: governance
ki-applicability: declaration-only
ki-guild: environment
ki-depends-on: [ki-env-binding]
ki-runtime-binding: true
ki-supported-runtimes: [claude-code]
ki-shared-dependencies: [ki-env-binding:binding, ki-skills:rubric]
description: >
  Audit or safely conform Claude-native MCP configuration across Claude Code, Claude Desktop, and the claude.ai
  web convention. Use when Claude MCP surfaces drift; `ki-env-binding` owns portable source and `ki-env-binding-chatgpt`
  owns Codex.
argument-hint: 'audit [project] | conform [project] | help | educate [project] | refresh'
---

# Knowledge Islands Claude binding

This runtime adapter composes [`ki-env-binding`](../ki-env-binding/SKILL.md) and owns the Claude-specific delta: Claude Code and Desktop JSON definition comparison and the intentionally non-rendered claude.ai web convention. Source projection, registration, installation, activation, and runtime health are reported separately. Knowledge Islands maintains no Cowork plugin projection (`ADR-KI-HARNESS-015`).

The rules are in the [Claude binding standard](references/standard-claude-binding.md), with the order the surfaces are enabled in, and the levers that govern claude.ai connectors, manual or admin-side and report-only, in the [claude.ai connector control standard](references/standard-claude-ai-connectors.md).

## Operating modes

### Mode AUDIT

Run `ki repo audit --skill ki-env-binding-claude --repo <project>`. The host resolves and runs the declared `ki-env-binding` prerequisite first; the adapter then reports Code/Desktop evidence. Web has no local configuration and is a judgment-only convention.

### Mode CONFORM

Run AUDIT first. This skill claims no package script and writes no Claude-native file; registration, installation, activation, and runtime health require separate authorised evidence.

### Mode EDUCATE

Explain the Claude-only surface contract without creating a second MCP source.

### Mode REFRESH

Refresh only in `ki-agent-backpack` when Claude's JSON or web convention contracts change. From an installed copy, stop and redirect to the canonical backpack.

### Mode HELP

Explain this Claude adapter boundary and stop without changing anything.
