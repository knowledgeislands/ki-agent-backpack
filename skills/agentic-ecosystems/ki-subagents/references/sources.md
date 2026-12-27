---
ki-document-type: sources@2026-11-24T04:52:17Z
ki-revised: 2026-12-27T09:56:32Z
ki-refresh: external-spec · monthly
---

# Sources — where the subagent roles standards come from

## Contents

- [1. Introduction](#1-introduction)
- [2. Outside sources](#2-outside-sources)
  - [2.1 Authoritative](#21-authoritative)
    - [2.1.1 Local decisions](#211-local-decisions)
    - [2.1.2 The `claude` runtime](#212-the-claude-runtime)
    - [2.1.3 The `chatgpt` runtime](#213-the-chatgpt-runtime)
  - [2.2 Advisory](#22-advisory)
- [3. Last review](#3-last-review)

## 1. Introduction

The sources behind [the portable subagent roles standard](standard-portable-subagents.md), the runtime references for the [`claude`](standard-runtime-claude.md) and [`chatgpt`](standard-runtime-chatgpt.md) runtimes, and the [rubric](rubric.md).

[Back to contents](#contents)

## 2. Outside sources

No external runtime document is normative for the portable role standard. Each runtime reference follows its runtime's own documentation only for native source claims, and the host inspection governs what the KI harness can publish. Candidate source shape does not establish publication or runtime behaviour.

### 2.1 Authoritative

The house's own decision records behind the portable contract, each runtime's documentation, and the local host boundary.

#### 2.1.1 Local decisions

| Source | Governs | Last reviewed |
| --- | --- | --- |
| [SDR-KI-HARNESS-002](../../../../docs/decisions/SDR-KI-HARNESS-002-runtime-portable-contracts-and-executor-positioning.md) | The runtime-neutral semantic contract and runtime boundary, [4.1](standard-portable-subagents.md#41-purpose) and [4.4](standard-portable-subagents.md#44-boundary) | 2026-11-24 |
| [ADR-KI-HARNESS-AGENTS-002](../../../../docs/decisions/ADR-KI-HARNESS-AGENTS-002-portable-subagent-contract-and-runtime-adapters.md) | The [`claude` runtime reference](standard-runtime-claude.md)'s file as the primary projection carrying the role record, [4.3](standard-portable-subagents.md#43-record-and-projections) | 2026-11-24 |

[Back to contents](#contents)

#### 2.1.2 The `claude` runtime

| Source | Governs | Last reviewed |
| --- | --- | --- |
| CC — [Claude Code subagents](https://code.claude.com/docs/en/sub-agents) | Markdown/YAML source shape, required/supported fields, discovery, and runtime-only limits | 2026-12-02 |
| HOST-CLAUDE — Current repository and KI host capability inspection | No generic subagent publisher consumes the advertised Claude path | 2026-11-23 |

[Back to contents](#contents)

#### 2.1.3 The `chatgpt` runtime

| Source | Governs | Last reviewed |
| --- | --- | --- |
| CODEX — [OpenAI Codex Subagents documentation](https://learn.chatgpt.com/docs/agent-configuration/subagents) | TOML locations, required fields, supported source keys, and runtime boundaries | 2026-12-02 |
| HOST-CODEX — Current repository and KI host capability inspection | KI harness has no Codex subagent publication path or generic subagent publisher | 2026-11-23 |

The refreshed official OpenAI documentation confirms source paths, native fields, and default runtime availability. Repository evidence still cannot prove effective installation, activation, or execution.

[Back to contents](#contents)

### 2.2 Advisory

None.

[Back to contents](#contents)

## 3. Last review

The portable standard's latest review, on 18 November 2026, confirmed that it still follows its two in-house decision records and that no external runtime document governs the portable role, runtime sources staying with the runtime references. No rule changed.

The `claude` runtime's latest review, on 2 December 2026, re-read the Claude Code subagents page. Its frontmatter table now lists `autoCompactWindow` (from v2.1.296), `omitClaudeMd` (from v2.1.271) and `experimental`, a map whose `cacheTtl` key sets the prompt cache lifetime (from v2.1.248), so the supported set and CLAUDE-3 now include all three. The page skips a file whose name starts with a hyphen, contains a colon, or is longer than 256 characters, and gives `reviewer-v2` as an example, so the house name rule and CLAUDE-2 now accept digits: lowercase letters, digits and hyphens, at most 256 characters, which keeps within all three. It still requires only `name` and `description`, still makes `name` the identity, and still ignores unrecognised fields silently, now traceable through `claude --debug`. The host check from 23 November is unchanged: `tools-ki` acquires the `subagents/` payload but nothing publishes it to `.claude/agents`, so placement stays with the install run.

The `chatgpt` runtime's latest review, on 2 December 2026, re-read the Codex Subagents page's custom agent file schema. It still requires `name`, `description` and `developer_instructions`, and it documents `model`, `model_reasoning_effort`, `model_reasoning_summary` and `model_verbosity`, the `features` switches `shell_tool`, `apps`, `plugins`, `memories` and `request_permissions_tool`, and the `skills.config`, `skills.bundled.enabled` and `skills.include_instructions` settings. It says that `sandbox_mode`, `approval_policy`, `model_provider` and `mcp_servers` do not override the parent configuration in a custom agent file. The supported keys and CODEX-3 now follow that list, and CODEX-3 reports `sandbox_mode` and `mcp_servers` as unsupported. The host boundary from 23 November is unchanged: `tools-ki` gives the Codex agent the skills capability only, and its subagents path serves Claude Code alone.

[Back to contents](#contents)
