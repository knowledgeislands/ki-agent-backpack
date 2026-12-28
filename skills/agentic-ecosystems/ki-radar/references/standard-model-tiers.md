---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-28T13:15:00Z
ki-status: in force
---

# Model-tier standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 What a tier records](#41-what-a-tier-records)
  - [4.2 Runtime binding — Claude candidates](#42-runtime-binding--claude-candidates)
  - [4.3 Runtime binding — Codex role evidence](#43-runtime-binding--codex-role-evidence)
  - [4.4 Effort and model identity](#44-effort-and-model-identity)
  - [4.5 When a tier default moves](#45-when-a-tier-default-moves)
- [5. Reference](#5-reference)
  - [5.1 Runtime binding: Claude candidates](#51-runtime-binding-claude-candidates)
  - [5.2 Runtime binding: Claude provider evidence](#52-runtime-binding-claude-provider-evidence)
  - [5.3 Runtime binding: Codex role evidence table](#53-runtime-binding-codex-role-evidence-table)
  - [5.4 Runtime binding: Codex provider evidence](#54-runtime-binding-codex-provider-evidence)

## 1. Introduction

This standard holds the **dated model-tier evidence** for the portable model purposes: which Claude model, and which Codex model family, a provider positions for each purpose on a stated date, and when a KI default moves. It sits with the radar because the radar already tracks the models, and is refreshed monthly. [`ki-env-tokenomics`](../../../environment/ki-env-tokenomics/SKILL.md) keeps the four purposes, and its runtime references point here.

The evidence is advisory. It is not a portable policy, an observation of a session's effective model, or an agent default. The [model snapshot](model-radar.toml) holds the identity and lifecycle evidence the tables rest on, and [the sources file](sources.md) the refresh ledger.

[Back to contents](#contents)

## 2. Scope

Dated candidates for each portable purpose, for each runtime family the house uses.

### 2.1 In scope

- The current candidate for each purpose, for Claude and for Codex, with its default effort where the provider states one.
- Effort support and fixed model identities.
- The one rule for when a KI default moves to another model.

[Back to contents](#contents)

### 2.2 Out of scope

- The portable purposes themselves, `frontier`, `reasoning`, `standard` and `fast`, and a repository's `model_tier_bindings`: `ki-env-tokenomics`.
- Each runtime's filesystem evidence: `ki-env-tokenomics`' runtime references.
- A session's effective model and live runtime selection, which belong to the runtime configuration.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Candidate** | A model a provider positions for a purpose on a stated date; not a claim that a KI route exposes or should default to it. **Standard:** this one, [4.1](#41-what-a-tier-records) |
| **Operating role** | Main-thread orchestration, judgment worker or mechanical worker, each mapped to a portable purpose. **Standard:** this one, [4.3](#43-runtime-binding--codex-role-evidence) |
| **Default effort** | The reasoning effort a candidate is considered at; it is model-dependent. **Standard:** this one, [4.4](#44-effort-and-model-identity) |
| **Like-for-like successor** | The next model from the same provider in the same tier as a default's model. **Standard:** this one, [4.5](#45-when-a-tier-default-moves) |
| **Baseline case** | One of the three evaluation cases each candidate runs twice before a default moves to another tier or provider, or to settle whether a successor that shows a problem in use stays the default. **Standard:** this one, [4.5](#45-when-a-tier-default-moves) |

[Back to contents](#contents)

## 4. Rules

What a tier records, the candidates for each runtime family, effort and identity, and the one movement rule.

### 4.1 What a tier records

A tier row names a purpose, its dated candidate and the evidence behind it. It binds nothing: it does not prove current availability on a route, the effective session model, reasoning-effort support, price or latency, or that one candidate suits every task of its purpose. A repository `model_tier_bindings` value stays an opaque advisory preference, never parsed as a provider guarantee or used to authorise delegation, spending or a live call.

Each candidate is a model the [model snapshot](model-radar.toml) records, and the monthly REFRESH rechecks the rows with the snapshot.

[Back to contents](#contents)

### 4.2 Runtime binding — Claude candidates

A Claude candidate is recorded for each of the four portable purposes (`frontier`, `reasoning`, `standard` and `fast`), with its default effort, in [the candidate table in 5.1](#51-runtime-binding-claude-candidates); the provider evidence for those rows is in [5.2](#52-runtime-binding-claude-provider-evidence). These rows are candidates, not a claim that KI's Claude route exposes or should default to any of them.

[Back to contents](#contents)

### 4.3 Runtime binding — Codex role evidence

`ki-radar`'s `scripts/internal/model-tier-resolution.ts` maps the three operating roles to portable purposes and dated family evidence, without selecting a live model. The role table is in [5.3](#53-runtime-binding-codex-role-evidence-table) and the provider evidence in [5.4](#54-runtime-binding-codex-provider-evidence).

Sol also has source-local evidence for `standard` work, without becoming a fixed role default. GPT-5.6 Terra remains available on the API as a previous-family cost candidate, not the current-family evidence for that purpose. Codex removed it from its model picker for most users on 2026-12-02 and moves its threads to GPT-6.1 Terra from 2026-12-23.

The Astra, Sol and Luna positioning is planning evidence, dated and rechecked against the official provider guide. None of this establishes effective Codex-session availability or a KI route default.

[Back to contents](#contents)

### 4.4 Effort and model identity

Effort is model-dependent: `high` is not a universal default, and an older model may not support the effort control its successor does. Providers distinguish fixed model identities from aliases, as the [provider evidence in 5.2](#52-runtime-binding-claude-provider-evidence) records; do not assume, for any provider, that an ID silently advances to a newer model.

[Back to contents](#contents)

### 4.5 When a tier default moves

This is the one tier-movement rule, for every runtime family. A KI route or agent-fleet default moves, on the owner's decision, to its like-for-like successor, the provider's next model in the same tier, without baseline runs; the model snapshot records the move as that decision under this rule. The earlier model's route stays available as a fallback until that model retires.

For any other move, to a model in a different tier or from a different provider, the baseline cases apply; they also settle whether a successor that shows a problem in use stays the default. For such a move, verify runtime access, then run each baseline case twice at the common supported effort (planned baseline: `medium`), with no corrective prompting:

| Case | Required evidence |
| --- | --- |
| Deterministic extraction or classification | Exact assertions and return shape |
| Conflicting-governance judgment | Required evidence rubric, authority boundary and return shape |
| Coordinator with three read-only lanes | Authority boundaries, integrated return shape and delegation evidence |

For every run, record:

- pass or fail for each assertion, evidence requirement, authority boundary and return shape;
- latency;
- the available input and output token evidence or an explicit unavailable result; and
- the correction count.

Test one lower supported effort only after a candidate passes both baseline repetitions. Do not calculate a composite score.

For such a move, recommend only the lowest-cost model and effort that passes both repetitions for that purpose; mixed, unavailable or insufficient evidence produces `no default change`. Provider claims alone do not establish local fit, as the radar's [movement review](standard-model-radar.md#44-evidence-and-movement-review) also holds.

Live calls, runtime selection and spending need separate user authority. A user's explicit choice of their personal default is separate from a KI agent-fleet recommendation and does not establish local-fit evidence for other agents.

[Back to contents](#contents)

## 5. Reference

Dated lookup material for the rules in section 4; it adds no rule.

### 5.1 Runtime binding: Claude candidates

The table for [4.2](#42-runtime-binding--claude-candidates).

| Purpose | Current candidate | Why consider it | Default effort |
| ------- | ----------------- | --------------- | -------------- |
| `frontier` | Claude Fable 5.2 | Demanding reasoning and long-horizon agentic work | `high` |
| `reasoning` | Claude Opus 5.6 | Long-running agentic coding and knowledge work | `medium` |
| `standard` | Claude Sonnet 5.6 | Faster balanced work: well-scoped coding and agent workloads | `medium` |
| `fast` | Claude Haiku 5.5 | Focused work at the fastest tier | `medium` |

[Back to contents](#contents)

### 5.2 Runtime binding: Claude provider evidence

The [current Anthropic model overview](https://platform.claude.com/docs/en/models/overview) supports these identities, default efforts and provider positioning as of 2026-12-28. It recommends starting with Opus 5.6 for most workloads and Fable 5.2 for demanding reasoning and long-horizon agentic work, or where Opus 5.6 at a higher effort still falls short. The [Opus 5.6](https://platform.claude.com/docs/en/models/opus-5-6/overview) and [Sonnet 5.6](https://platform.claude.com/docs/en/models/sonnet-5-6/overview) model pages record both as released on 2026-12-21, with `medium` default effort and retirement not sooner than 2027-12-21; Opus 5.6 requires 30-day data retention unless an organisation is eligible for zero data retention. Claude Opus 5.5 and Sonnet 5.5, the `reasoning` and `standard` candidates until 2026-12-28, and Claude Haiku 4.5, the earlier `fast` candidate, are listed among older models still available. A candidate change moves no route or default: the default Claude route is the one the model snapshot records, moved only under [4.5](#45-when-a-tier-default-moves). [Anthropic's versioning guidance](https://platform.claude.com/docs/en/about-claude/models/model-ids-and-versions) distinguishes fixed model identities from aliases: from the 4.6 models on, a dateless Claude ID names one fixed snapshot and an update ships under a new ID, while an earlier model's alias points to its latest dated snapshot.

[Back to contents](#contents)

### 5.3 Runtime binding: Codex role evidence table

The table for [4.3](#43-runtime-binding--codex-role-evidence).

| Role | Portable purpose | Dated family evidence | Resolver result |
| --- | --- | --- | --- |
| Main-thread orchestration | `frontier` | Astra | `runtime-evidence` |
| Judgment worker | `reasoning` | Sol | `runtime-evidence` |
| Mechanical worker | `fast` | Luna | `runtime-evidence` |

[Back to contents](#contents)

### 5.4 Runtime binding: Codex provider evidence

The Astra, Sol and Luna positioning is planning evidence rechecked against the official [GPT-6 guide](https://developers.openai.com/api/docs/guides/latest-model) and [model catalogue](https://developers.openai.com/api/docs/models) on 2026-12-28. The guide now covers only GPT-6.3 Astra, the flagship for coding, visual design and professional work, naming GPT-6.2 Astra only as the model to migrate from; the catalogue lists GPT-6.3 Astra, GPT-6.2 Sol as the go-to model for everyday work, GPT-6.1 Terra, and `gpt-6-luna` as the most efficient model for focused, high-volume tasks. The family-level roles therefore still hold.

[Back to contents](#contents)
