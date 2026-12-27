---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-27T09:49:03Z
ki-status: in force
---

# Environment standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 What the guild covers](#41-what-the-guild-covers)
  - [4.2 Families](#42-families)
  - [4.3 Names](#43-names)

## 1. Introduction

What the Environment guild keeps, and how each family lead divides its work between portable rules and runtime references. The sources behind it are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

What Knowledge Islands sets up and keeps where agents run.

### 2.1 In scope

- The guild's three concerns: tools and access, limits, and the state agent hosts leave.
- Families: a portable lead and its runtime references.
- The guild's names.

[Back to contents](#contents)

### 2.2 Out of scope

- What an environment, a machine and an agent host are: `ki-agentic-ecosystems`.
- Each family's own rules: its lead.
- Capturing a session's knowledge: [`ki-acquire`](../../ki-acquire/SKILL.md).

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Environment** | Where an agent's work runs: the files, tools, access and limits it works with; `ki-agentic-ecosystems`' [environment card](../../ki-agentic-ecosystems/knowledge/industry/industry.environment.md) says what it is. **Standard:** this one, [4.1](#41-what-the-guild-covers) |
| **Family lead** | The portable skill that holds the rules a family's runtimes share, with each runtime's delta as a runtime reference inside it. **Standard:** `ki-skills`' [guilds standard](../../ki-skills/references/standard-guilds.md#45-how-a-lead-discloses-its-guild) |
| **Runtime reference** | A reference inside a family lead bound to one agent host, adding only that host's delta to the lead's rules, its runtime text under a Runtime binding heading. **Standard:** this one, [4.2](#42-families) |
| **Runtime skill** | A separate skill bound to one agent host beside its family lead; it folds into the lead as a runtime reference. **Standard:** this one, [4.2](#42-families) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 What the guild covers

The Environment guild keeps what Knowledge Islands sets up where agents run, in three concerns, each a family:

| Concern | Family lead | What it keeps |
| --- | --- | --- |
| Tools and access | [`ki-env-binding`](../../../environment/ki-env-binding/SKILL.md) | The portable MCP inventory and each surface it is rendered to |
| Limits | [`ki-env-tokenomics`](../../../environment/ki-env-tokenomics/SKILL.md) | Context budgets, standing-surface attribution and model-purpose policy |
| State agent hosts leave | [`ki-env-housekeeping`](../../../environment/ki-env-housekeeping/SKILL.md) | Native memory, sessions, caches and storage on a machine |

Rubric **ENV-1** reviews it.

[Back to contents](#contents)

### 4.2 Families

Each concern is a family. Its portable lead holds the rules every runtime shares, and each agent host's delta is a runtime reference inside the lead, loaded only for that host, with its runtime text under a Runtime binding heading as `ki-skills`' [guilds standard](../../ki-skills/references/standard-guilds.md#45-how-a-lead-discloses-its-guild) sets. A rule that holds for every runtime sits in the lead's portable text; a rule that holds for one sits in its runtime reference. A new agent host gains a runtime reference in each family that needs one, never a separate skill or a fork of the lead, and a runtime skill beside its lead folds into it as a runtime reference. A renderer, such as the chezmoi render path in [`ki-repo-dotfiles-chezmoi`](../../../repository/ki-repo-dotfiles-chezmoi/SKILL.md), renders for a tool rather than binding an agent host, so it falls outside the runtime-reference rule. Rubric **ENV-2** reviews it.

[Back to contents](#contents)

### 4.3 Names

The guild's prefix is `ki-env-`, and each family lead extends it, as `ki-env-binding`. A runtime reference names the runtime family it serves, `claude` or `chatgpt`, as `ki-env-binding`'s [`standard-runtime-claude.md`](../../../environment/ki-env-binding/references/standard-runtime-claude.md); should a runtime ever need a skill of its own beside its lead, that skill carries the family's name with the same suffix, as `ki-env-<concern>-claude`.

[Back to contents](#contents)
