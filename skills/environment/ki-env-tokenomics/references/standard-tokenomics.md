---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-27T09:51:20Z
ki-status: in force
---

# Tokenomics standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Standing surfaces](#41-standing-surfaces)
  - [4.2 Budget policy](#42-budget-policy)
  - [4.3 Selected-repository configuration](#43-selected-repository-configuration)
  - [4.4 Model purpose](#44-model-purpose)
  - [4.5 Retrieval](#45-retrieval)
  - [4.6 Ownership](#46-ownership)
  - [4.7 Observed usage](#47-observed-usage)

## 1. Introduction

This portable standard governs declared context-cost policy shared by supported agent runtimes. Each runtime reference, for the [`claude`](standard-runtime-claude.md) or [`chatgpt`](standard-runtime-chatgpt.md) family, adds only the evidence its host documents. The sources behind it are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

The declared, portable policy for what an agent's context costs.

### 2.1 In scope

- Standing surfaces and what a runtime reference may report of them.
- Budget guide-rails and their defaults.
- The selected repository's `[skills.ki-env-tokenomics]` configuration.
- Model purposes, including coordination.
- Retrieval and the ownership of findings.
- Observed usage, measured by the token snapshot.

[Back to contents](#contents)

### 2.2 Out of scope

- Each runtime's observed evidence and effective state: the runtime references; dated model-tier evidence: `ki-radar`'s [model-tier standard](../../../agentic-ecosystems/ki-radar/references/standard-model-tiers.md).
- MCP-server and search-surface design: [`ki-repo-mcp`](../../../repository/ki-repo-mcp/SKILL.md) and [`ki-repo-kb`](../../../repository/ki-repo-kb/SKILL.md).
- Installed-skill description quality: [`ki-skills`](../../../keystone/ki-skills/SKILL.md).

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Standing surface** | The selected repository's instructions, durable memory, installed-skill descriptions, MCP definitions, and settings or output configuration that a runtime may load before or during work. **Standard:** this one, [4.1](#41-standing-surfaces) |
| **Budget** | A declared guide-rail for a component or the total; an overage warns and never fails. **Standard:** this one, [4.2](#42-budget-policy) |
| **Model purpose** | One of `frontier`, `reasoning`, `standard` and `fast`: a purpose, not a provider name. **Standard:** this one, [4.4](#44-model-purpose) |
| **Token snapshot** | One dated, read-only measurement of an estate's observed token use over a week. **Standard:** [the snapshot standard](standard-snapshot.md) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 Standing surfaces

A standing surface is the selected repository's instructions, durable memory, installed-skill descriptions, MCP definitions, and settings or output configuration that a runtime may load before or during work. Runtime references may report only documented, directly observed surfaces and their bounded layer. Attribution, measurement, and effective runtime state require separately authorised runtime-reference evidence; a token snapshot the owner has asked for is that authorisation for observed usage ([4.7](#47-observed-usage)).

[Back to contents](#contents)

### 4.2 Budget policy

Budgets are declared guide-rails. Any observed component or total overage is WARN, never FAIL. A portable policy check cannot observe an overage, usage, attribution, or billing. A FAIL is reserved for a malformed selected-repository configuration or a runtime reference's explicit required integration that is absent. Token estimates, where a runtime reference is authorised to produce them, are labelled `~` and are not billing figures.

The default component budgets are `instructions = 2500`, `memory_index = 1000`, `skills_surface = 4000`, `mcp_servers = 5`, and `total = 30000`. A runtime reference reports only categories it can document and measure.

[Back to contents](#contents)

### 4.3 Selected-repository configuration

Only `[skills.ki-env-tokenomics]` is read, validate-down. Recognised scalar keys are:

- `headroom` (`required`, `recommended`, or `off`);
- positive integer `context_window_tokens`;
- `preferred_model_type` (`frontier`, `reasoning`, `standard`, or `fast`);
- boolean `claude_evidence` and `chatgpt_evidence`, each of which, when `true`, runs its family's runtime-reference checks although `supported_runtimes` does not name the family's runtime.

A leftover `[skills.ki-env-tokenomics-claude]` or `[skills.ki-env-tokenomics-chatgpt]` table from the retired runtime adapters is removed, and where `supported_runtimes` does not declare its runtime it becomes `claude_evidence = true` or `chatgpt_evidence = true` on this table.

`budgets` and `model_tier_bindings`, when present, must be tables. `budgets` may contain only positive numeric values for the default budget categories. `model_tier_bindings` may contain only portable model-type keys with non-empty strings. Unknown keys WARN; malformed recognised values, including non-table nested values, FAIL.

When context runs low, an agent says what is done and what remains, and never lets a context limit pass as normal completion. A slow-changing input is cached only when its runs outnumber its changes several times over. Where a cache sits over an LLM's interpretation of a document, write the rule as code instead.

[Back to contents](#contents)

### 4.4 Model purpose

`fast` is for mechanical or bulk work, `standard` for well-scoped default work, `reasoning` for hard judgement, and `frontier` for long-horizon autonomous work. These are purposes, not provider names. A runtime's concrete effective or default model is evidence owned by its runtime reference and cannot revise the repository's declared purpose. The dated candidates for each purpose, and the rule for moving a default, live in `ki-radar`'s [model-tier standard](../../../agentic-ecosystems/ki-radar/references/standard-model-tiers.md).

Coordination is a purpose of its own. A coordinating thread, as defined in [the `ki-coordination` coordinating-thread standard](../../../work/ki-coordination/references/standard-coordination.md#43-coordinator-responsiveness), dispatches, decides with the owner and reports under its counted turn budget, so it should run on `fast`, or `standard` where `fast` is too weak to follow that contract reliably, at low reasoning effort. When the budget cannot be kept on the chosen model, escalate the model one step rather than letting the thread do the work itself. Background agents default to `standard`, at the model the `ki-delegation` [run-model rule](../../../agentic-ecosystems/ki-delegation/references/standard-background-runs.md#45-prompt-shape) names, and a brief takes `reasoning` or `frontier` only for design, judgement or hard code work. This is a recommendation for choosing a session's model; it adds no `preferred_model_type` value.

[Back to contents](#contents)

### 4.5 Retrieval

Prefer bounded snippets and targeted line-range reads before whole-file reads, widening only when the question requires more evidence. Exact identifiers use literal retrieval. Explicitly unavailable or insufficient search falls back to grep and targeted reads. Measure returned context with its actual unit: characters and UTF-8 bytes are not tokenizer counts; token estimates remain labelled `~` and never billing figures. Retrieval performance and quality need measured evidence rather than assumed savings. Route search-surface design to `ki-repo-mcp` and `ki-repo-kb`.

[Back to contents](#contents)

### 4.6 Ownership

The tokenomics report names cost and attribution; it does not silently edit another owner’s artifact. Route MCP-server design to `ki-repo-mcp`, installed-skill description quality to `ki-skills`, and runtime instruction, settings, memory, compaction, or tool evidence to the matching runtime reference. Runtime references sit in this lead, each under a Runtime binding heading, and are not compatibility fallbacks. A runtime reference's checks run where the repository's `supported_runtimes`, declared under [`ki-repo`](../../../keystone/ki-repo/SKILL.md), names its runtime or its family's key in 4.3 is `true`, and run as well where `supported_runtimes` cannot be read, so that an unreadable declaration never hides them; elsewhere they are not applicable.

[Back to contents](#contents)

### 4.7 Observed usage

What an estate actually spends is measured by the token snapshot, under [the snapshot standard](standard-snapshot.md): a week's model calls read from each runtime's session logs as totals only, taken only when the owner asks or on a cadence the owner has set. A snapshot reports observed use; it does not revise a declared budget or model purpose, and its findings go to their owners under that standard's [findings rule](standard-snapshot.md#49-findings-and-their-owners).

[Back to contents](#contents)
