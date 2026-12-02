---
ki-document-type: sources@2026-11-24T04:52:17Z
ki-revised: 2026-12-02T08:37:53Z
ki-refresh: external-spec · monthly
---

# Sources — where the Codex adapter standard comes from

## Contents

- [1. Introduction](#1-introduction)
- [2. Outside sources](#2-outside-sources)
  - [2.1 Authoritative](#21-authoritative)
    - [2.1.1 Codex documentation](#211-codex-documentation)
    - [2.1.2 Local boundary](#212-local-boundary)
  - [2.2 Advisory](#22-advisory)
- [3. Last review](#3-last-review)

## 1. Introduction

The sources behind [the Codex standalone subagent source projections standard](standard-codex-subagents.md) and its [rubric](rubric.md).

[Back to contents](#contents)

## 2. Outside sources

OpenAI's Codex documentation governs the TOML source; the host inspection governs what the KI harness can publish.

### 2.1 Authoritative

The Codex documentation and the local host boundary.

#### 2.1.1 Codex documentation

| Source | Governs | Last reviewed |
| --- | --- | --- |
| CODEX — [OpenAI Codex Subagents documentation](https://learn.chatgpt.com/docs/agent-configuration/subagents) | TOML locations, required fields, supported source keys, and runtime boundaries | 2026-12-02 |

The refreshed official OpenAI documentation confirms source paths, native fields, and default runtime availability. Repository evidence still cannot prove effective installation, activation, or execution.

[Back to contents](#contents)

#### 2.1.2 Local boundary

| Source | Governs | Last reviewed |
| --- | --- | --- |
| HOST — Current repository and KI host capability inspection | KI harness has no Codex subagent publication path or generic subagent publisher | 2026-11-23 |

[Back to contents](#contents)

### 2.2 Advisory

None.

[Back to contents](#contents)

## 3. Last review

The latest review, on 2 December 2026, re-read the Codex Subagents page's custom agent file schema. It still requires `name`, `description` and `developer_instructions`, and it documents `model`, `model_reasoning_effort`, `model_reasoning_summary` and `model_verbosity`, the `features` switches `shell_tool`, `apps`, `plugins`, `memories` and `request_permissions_tool`, and the `skills.config`, `skills.bundled.enabled` and `skills.include_instructions` settings. It says that `sandbox_mode`, `approval_policy`, `model_provider` and `mcp_servers` do not override the parent configuration in a custom agent file. The supported keys and CODEX-3 now follow that list, and CODEX-3 reports `sandbox_mode` and `mcp_servers` as unsupported. The host boundary from 23 November is unchanged: `tools-ki` gives the Codex agent the skills capability only, and its subagents path serves Claude Code alone.

[Back to contents](#contents)
