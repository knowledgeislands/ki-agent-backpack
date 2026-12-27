---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-27T09:30:00Z
ki-status: in force
---

# Housekeeping standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Native memory policy](#41-native-memory-policy)
  - [4.2 Durable learning](#42-durable-learning)
  - [4.3 Session sources](#43-session-sources)
  - [4.4 Bounded evidence and authority](#44-bounded-evidence-and-authority)

## 1. Introduction

The housekeeping rules every agent host shares, held by the family's lead, with each host's surfaces and controls in a runtime reference in the lead. The sources behind them are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

The state an agent host leaves on a machine, wherever the rule is the same for every host.

### 2.1 In scope

- The repository's native-memory policy.
- Where durable learning goes.
- Session sources and their authority.
- Bounded evidence, repairs and deletion.

[Back to contents](#contents)

### 2.2 Out of scope

- Each host's surfaces, stores, settings and procedures: its runtime reference, loaded only for that host: [`claude`](standard-runtime-claude.md) with its [native memory](standard-runtime-claude-memory.md), and [`chatgpt`](standard-runtime-chatgpt.md) with its [native memory](standard-runtime-chatgpt-memory.md).
- Capturing a session's knowledge: [`ki-acquire`](../../../keystone/ki-acquire/SKILL.md).
- Context budgets: [`ki-env-tokenomics`](../../ki-env-tokenomics/SKILL.md).

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Native memory** | Notes an agent host keeps and loads on its own, outside the repository's reviewed guidance. **Standard:** this one, [4.1](#41-native-memory-policy) |
| **Session source** | An agent host's own record of its sessions, read through a housekeeping server or the host's files. **Standard:** this one, [4.3](#43-session-sources) |
| **Bounded evidence** | Evidence read only from the exact, selected location a rule names, never from a guessed or fallback path. **Standard:** this one, [4.4](#44-bounded-evidence-and-authority) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 Native memory policy

Every repository that declares this skill sets its native-memory policy explicitly, `auto_memory = "disabled" | "transition" | "enabled"`, in the skill's table, for each runtime it supports that has a runtime reference here, recording a reviewed decision rather than relying on a host's default. One `auto_memory` key covers every such runtime; a runtime family's own key on the same table, `claude_auto_memory` or `chatgpt_auto_memory`, sets the policy for that family alone and overrides the shared key there. A runtime whose policy is unset or invalid fails. A runtime reference's checks run where the repository's `supported_runtimes`, which [`ki-repo`](../../../keystone/ki-repo/SKILL.md) owns, names one of its family's runtimes or the table sets its family's own key; where `supported_runtimes` cannot be read they run for every family, so a missing policy still fails. `disabled` is the ordinary state; `transition` is temporary and warns until the repository's existing notes are reviewed and routed, then becomes `disabled`; and `enabled` is an exception, never a remediation inferred from existing notes, and needs the owner's express approval and a project-scoped opt-in in the host. The policy is Knowledge Islands' own value, separate from any setting the host keeps. Each runtime reference states only its host's delta: where the host keeps memory, how the policy is applied there and what it checks. Rubric **HOUSE-1** reviews it.

[Back to contents](#contents)

### 4.2 Durable learning

Durable learning goes to the home that `ki-authoring`'s [placement ladder](../../../keystone/ki-authoring/references/standard-knowledge-promotion.md#41-placement-ladder) gives it, which is never native memory. A housekeeping repair never creates empty memory files and never deletes a memory as a checker repair. Rubric **HOUSE-2** reviews it.

[Back to contents](#contents)

### 4.3 Session sources

A session source stays read-only to housekeeping. Housekeeping keeps a content-minimised inventory of sessions; reading a session's knowledge belongs to `ki-acquire`, where a full-session import is an owner-selected exception. Discovery or checkpoint evidence grants no capture, harvest or retirement authority. Rubric **HOUSE-3** reviews it.

[Back to contents](#contents)

### 4.4 Bounded evidence and authority

The state housekeeping governs lives outside the repository's tree. A runtime reference's checks read it only from the exact location that reference's rules select; missing, unreadable or unsafe evidence is reported as unavailable, never replaced by another path. A server's source or inventory declaration proves neither registration nor access. Repairs change only what an already selected, bounded location holds; settings managed elsewhere, such as by chezmoi, are never changed as a repair; and deleting a session or other state needs separate, explicit authority each time. Rubric **HOUSE-4** reviews it.

[Back to contents](#contents)
