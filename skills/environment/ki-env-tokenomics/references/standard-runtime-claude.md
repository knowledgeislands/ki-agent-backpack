---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-27T09:26:13Z
ki-status: in force
---

# Runtime tokenomics standard: `claude`

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Runtime binding](#41-runtime-binding)
    - [4.1.1 Repository evidence](#411-repository-evidence)
    - [4.1.2 The resolver](#412-the-resolver)
    - [4.1.3 Unavailable state](#413-unavailable-state)
    - [4.1.4 Session logs for a snapshot](#414-session-logs-for-a-snapshot)
- [5. Reference](#5-reference)
  - [5.1 Runtime binding: session-log locations and fields](#51-runtime-binding-session-log-locations-and-fields)

## 1. Introduction

The runtime reference of `ki-env-tokenomics` for the `claude` family's `claude-code` runtime: the delta to the [portable policy](standard-tokenomics.md), which evidence the filesystem audit may observe in the selected repository, and what stays unavailable. It loads only for that runtime.

The audit reads files in the selected repository. Those files show which configuration and instruction text is present, but not what a live session loaded, approved or spent, so those facts are not inferred (4.1.3). The one exception is a token snapshot the owner has asked for, which reads the runtime's session logs for totals only (4.1.4). The sources behind it are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

The `claude-code` runtime's tokenomics evidence, bounded to the selected repository.

### 2.1 In scope

- The physical repository surfaces the audit reads.
- How the resolver counts instruction text and follows `@` imports.
- The effective-session facts it reports as unavailable.
- How a token snapshot reads the runtime's session logs.

[Back to contents](#contents)

### 2.2 Out of scope

- The portable policy, budgets and model purposes: the [tokenomics standard](standard-tokenomics.md).
- Dated model-tier evidence for the family: `ki-radar`'s [model-tier standard](../../../agentic-ecosystems/ki-radar/references/standard-model-tiers.md).
- User-home state, another repository and live session data, except the session logs a token snapshot reads ([4.1.4](#414-session-logs-for-a-snapshot)).
- The snapshot's method: the [snapshot standard](standard-snapshot.md).
- The `chatgpt` family's evidence: its [runtime reference](standard-runtime-chatgpt.md).

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Repository `claude-code` evidence** | Physical repository `CLAUDE.md`, `.claude/CLAUDE.md`, `.claude/rules/`, `.claude/settings.json` and `.mcp.json` surfaces. **Standard:** this one, [4.1.1](#411-repository-evidence) |
| **Session log** | A `claude-code` transcript, one JSON entry per line, for a main chat or a subagent. **Standard:** this one, [4.1.4](#414-session-logs-for-a-snapshot) |
| **Resolver** | The audit's counter of directly observed instruction source text, following `@` imports within bounds. **Standard:** this one, [4.1.2](#412-the-resolver) |

[Back to contents](#contents)

## 4. Rules

The family's delta sits under its Runtime binding heading, as `ki-skills`' [guilds standard](../../../keystone/ki-skills/references/standard-guilds.md#45-how-a-lead-discloses-its-guild) sets. Its mechanical criteria run where the repository's `supported_runtimes` names `claude-code` or `[skills.ki-env-tokenomics]` sets `claude_evidence = true`, and where `supported_runtimes` cannot be read, under [the ownership rule](standard-tokenomics.md#46-ownership); otherwise they are not applicable.

### 4.1 Runtime binding

What the Claude Code filesystem audit observes, what it leaves unavailable, and how a snapshot reads Claude Code's session logs.

#### 4.1.1 Repository evidence

The selected repository's Claude evidence consists only of physical repository `CLAUDE.md`, `CLAUDE.local.md`, `AGENTS.md`, `.claude/CLAUDE.md`, `.claude/rules/`, `.claude/settings.json`, and `.mcp.json` surfaces. The audit does not read user-home state, another repository, live session data, or symbolic links.

[Back to contents](#contents)

#### 4.1.2 The resolver

The resolver counts only directly observed instruction source text and resolves `@` imports relative to their importing file, following imports at most four hops, Claude Code's documented cap, and rejecting cycles, deeper imports, out-of-repository targets, and symbolic links. It ignores code fences. It reports only parseable settings and MCP-source presence, never their values.

[Back to contents](#contents)

#### 4.1.3 Unavailable state

Effective model, loaded context hierarchy, active MCP tools, approvals, trust, memory use, Headroom execution, billing, tool-schema weights, transcript, and compaction totals are not inferred from filesystem evidence. They remain unavailable to the filesystem audit. The one separately authorised session evidence is a token snapshot the owner has asked for, which reads the session logs for totals only ([4.1.4](#414-session-logs-for-a-snapshot)).

[Back to contents](#contents)

#### 4.1.4 Session logs for a snapshot

A token snapshot, asked for by the owner or on a cadence the owner has set, reads Claude Code's session logs read-only on the machine that holds them, under `ki-env-tokenomics`' [snapshot standard](standard-snapshot.md). It keeps totals only.

- **Files:** main chats and the subagent and run transcripts under each session; [5.1](#51-runtime-binding-session-log-locations-and-fields) gives the paths.
- **Usage:** each assistant entry's token usage, model and timestamp, read from the fields in [5.1](#51-runtime-binding-session-log-locations-and-fields). One-hour and five-minute cache writes are weighted alike, which understates the one-hour ones.
- **Deduplication:** streaming repeats a call's message id across entries, so take the largest value of each field per id (the entry's `message.id`) within a file, and count each id once across all of a machine's files. Drop `<synthetic>` model entries and entries with no usage.
- **Wakes:** a user entry that is not only tool results starts or joins a wake; compaction summaries and the reminders that follow them are not wakes. A wake's kind is read from the opening of its prompt, and its NO_REPLY from its last assistant text; neither text is kept.
- **Compactions:** the compaction-boundary entries inside the window, named in [5.1](#51-runtime-binding-session-log-locations-and-fields).
- **Not used:** the cumulative cost totals some entries carry, since they run per session rather than per call.

[Back to contents](#contents)

## 5. Reference

### 5.1 Runtime binding: session-log locations and fields

The literal paths and field names the rules in 4.1.4 read.

- **Main chats:** `~/.claude/projects/<project>/<session>.jsonl`.
- **Subagents and runs:** the `.jsonl` files under `<project>/<session>/subagents/`.
- **Project folder:** it encodes the session's working directory; the host's own convention for it names the agent.
- **Usage fields:** `message.usage` gives `input_tokens` as fresh input, `cache_creation_input_tokens` as cache write, `cache_read_input_tokens` as cache read and `output_tokens` as output; `message.model` and the entry's `timestamp` accompany it.
- **Compaction boundary:** `system` entries with subtype `compact_boundary`.

[Back to contents](#contents)
