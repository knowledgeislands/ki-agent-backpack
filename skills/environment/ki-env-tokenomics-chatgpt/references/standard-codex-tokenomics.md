---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-03T19:00:00Z
ki-status: in force
---

# Codex tokenomics evidence standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Documented sources](#41-documented-sources)
  - [4.2 Unavailable state](#42-unavailable-state)
  - [4.3 Model-tier evidence](#43-model-tier-evidence)
  - [4.4 Changes](#44-changes)
  - [4.5 Session logs for a snapshot](#45-session-logs-for-a-snapshot)

## 1. Introduction

The Codex delta to `ki-env-tokenomics`'s portable policy: which Codex evidence the adapter may observe in the selected repository, and what stays unavailable. The sources behind it are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

Codex tokenomics evidence bounded to the selected repository.

### 2.1 In scope

- The documented Codex project sources the adapter observes.
- The effective-session facts it reports as unavailable.
- How dated model-tier evidence relates to the portable purposes.
- How a token snapshot reads Codex's session logs.

[Back to contents](#contents)

### 2.2 Out of scope

- The portable policy, budgets and model purposes: `ki-env-tokenomics`.
- User-home Codex state, including `~/.codex/memories/`, except the session logs a token snapshot reads ([4.5](#45-session-logs-for-a-snapshot)).
- The snapshot's method: `ki-env-tokenomics`' [snapshot standard](../../ki-env-tokenomics/references/standard-snapshot.md).
- Codex memory and session housekeeping: `ki-env-housekeeping-chatgpt`.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Documented Codex source** | A trusted project `.codex/config.toml`, `AGENTS.md`, or a project `.codex/agents/` or `.agents/skills/` directory. **Standard:** this one, [4.1](#41-documented-sources) |
| **Session log** | A Codex rollout file in `~/.codex/sessions/`, one JSON event per line. **Standard:** this one, [4.5](#45-session-logs-for-a-snapshot) |
| **NOT_APPLICABLE** | The result for an effective-session fact the adapter has no authorised evidence for. **Standard:** this one, [4.2](#42-unavailable-state) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 Documented sources

Use only documented Codex sources bounded to the selected repository: trusted project `.codex/config.toml`, `AGENTS.md`, and project `.codex/agents/` and `.agents/skills/` directories. Report structural facts only; do not emit configuration values that may contain secrets. Documented `~/.codex/memories/` is a user surface and is outside this adapter's observation authority; memory use remains unavailable. Symbolic links are also outside the boundary.

[Back to contents](#contents)

### 4.2 Unavailable state

The standard does not infer effective model/profile, loaded instruction hierarchy, active MCP tools or server instructions, trust, memory use, billing, exact token counts, tool-schema weight, compaction, or transcript state. Each is explicitly NOT_APPLICABLE to the filesystem audit. The one separately authorised session-evidence contract is a token snapshot the owner has asked for, which reads the session logs for totals only ([4.5](#45-session-logs-for-a-snapshot)).

[Back to contents](#contents)

### 4.3 Model-tier evidence

Dated Codex model-tier evidence and the role resolver live in `ki-radar`'s [model-tier standard](../../../agentic-ecosystems/ki-radar/references/standard-model-tiers.md).

[Back to contents](#contents)

### 4.4 Changes

Configuration and artifact changes are report-only. No safe item-owned write is currently proven.

[Back to contents](#contents)

### 4.5 Session logs for a snapshot

A token snapshot, asked for by the owner or on a cadence the owner has set, reads Codex's session logs read-only on the machine that holds them, under `ki-env-tokenomics`' [snapshot standard](../../ki-env-tokenomics/references/standard-snapshot.md). It keeps totals only.

- **Files:** the rollout `.jsonl` files under `~/.codex/sessions/`, at any depth.
- **Model:** the latest `turn_context` event's `payload.model` names the model for the events after it.
- **Usage:** each `event_msg` event whose `payload.type` is `token_count` carries `payload.info.last_token_usage`: fresh input is `input_tokens` less `cached_input_tokens`, cache read is `cached_input_tokens`, and output is `output_tokens`. Codex records no cache write, so cache write is 0.
- **Deduplication:** skip an event whose `payload.info.total_token_usage` equals the one before it in the same file, since the same usage is reported again.
- **No wakes:** Codex logs are reported by machine, model and session, with no kinds of wake and no subagent split.

[Back to contents](#contents)
