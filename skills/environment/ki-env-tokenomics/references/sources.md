---
ki-document-type: sources@2026-11-24T04:52:17Z
ki-revised: 2026-12-27T09:26:13Z
ki-refresh: external-spec · quarterly
---

# Sources — where the tokenomics standard comes from

## Contents

- [1. Introduction](#1-introduction)
- [2. Outside sources](#2-outside-sources)
  - [2.1 Authoritative](#21-authoritative)
    - [2.1.1 Portable](#211-portable)
    - [2.1.2 Snapshot cost weights](#212-snapshot-cost-weights)
    - [2.1.3 The `claude` family](#213-the-claude-family)
    - [2.1.4 The `chatgpt` family](#214-the-chatgpt-family)
  - [2.2 Advisory](#22-advisory)
- [3. Last review](#3-last-review)

## 1. Introduction

The sources behind [the tokenomics standard](standard-tokenomics.md), the portable policy, [the snapshot standard](standard-snapshot.md), the runtime references for the [`claude`](standard-runtime-claude.md) and [`chatgpt`](standard-runtime-chatgpt.md) families, and their [rubric](rubric.md). Each runtime reference is refreshed only from its own family's documentation below. The model pages that backed the Claude model-tier evidence went with it to [`ki-radar`](../../../agentic-ecosystems/ki-radar/SKILL.md).

[Back to contents](#contents)

## 2. Outside sources

Two sources set the principles the portable policy follows, and a third the snapshot's cost weights. Each runtime's own documentation governs its runtime reference's filesystem audit.

### 2.1 Authoritative

The portable principles and cost weights, then each family's documentation.

#### 2.1.1 Portable

| Source | Governs | Last reviewed |
| --- | --- | --- |
| [Effective context engineering for AI agents][context] | finite-context and attribution principles | 2026-11-23 |
| [Agent Skills specification][skills] | skill descriptions as a standing selection surface | 2026-11-23 |

[Back to contents](#contents)

#### 2.1.2 Snapshot cost weights

| Source | Governs | Last reviewed |
| --- | --- | --- |
| [Claude prompt caching][caching] | the snapshot's relative cost weights for cache writes, cache reads and output | 2026-12-03 |

[Back to contents](#contents)

#### 2.1.3 The `claude` family

| Source | Governs | Last reviewed |
| --- | --- | --- |
| [Claude Code memory][cc-memory] | repository instruction hierarchy and memory boundary | 2026-11-22 |
| [Claude Code settings][cc-settings] | project source settings and effective-state boundary | 2026-11-22 |
| [Claude Code MCP][cc-mcp] | project MCP source configuration and active-state boundary | 2026-11-22 |

[Back to contents](#contents)

#### 2.1.4 The `chatgpt` family

| Source | Governs | Last reviewed |
| --- | --- | --- |
| [Codex configuration][codex-config] | trusted project configuration and effective-state boundary | 2026-11-22 |
| [Codex AGENTS.md instructions][codex-instructions] | repository instruction source and loaded-hierarchy boundary | 2026-11-22 |
| [Codex MCP][codex-mcp] | declared MCP source and active-state boundary | 2026-11-22 |
| [Codex skills][codex-skills] | repository skill source directory | 2026-11-22 |

[Back to contents](#contents)

### 2.2 Advisory

None.

[Back to contents](#contents)

## 3. Last review

The latest review, on 23 November 2026, re-read both sources and found them unchanged. The context-engineering article still treats context as a finite attention budget, and the Agent Skills specification still loads about 100 tokens of name and description per skill at startup, caps a description at 1,024 characters and recommends a body under 5,000 tokens and 500 lines, so nothing touches the budget defaults or the model-purpose set.

The prompt-caching page, read on 3 December 2026, gives a five-minute cache write at 1.25 times base input, a one-hour write at 2 times and a cache read at 0.1 times, with some current models reading at 0.05 or 0.025 times, and its pricing table prices output at five times input for every model. The snapshot's weights keep the standard multipliers as a fixed convention and say where they differ.

The `claude` family's sources were last rechecked on 22 November 2026: the repository instruction files, `.claude/settings.json` and `.mcp.json` [the `claude` runtime reference](standard-runtime-claude.md#411-repository-evidence) names are unchanged, and no rule changed.

The `chatgpt` family's sources were last rechecked on 22 November 2026, at their home on learn.chatgpt.com. A project `.codex/config.toml` is still read only when the project is trusted, and `AGENTS.md`, `.agents/skills/` and `.codex/agents/` are unchanged, so no rule changed.

**Watching:**

- The context-engineering article puts no token figures on tool definitions, so the MCP server budget remains a count of servers, not a token estimate.
- The memory page now has Claude Code read `AGENTS.md` where no `CLAUDE.md`, `.claude/CLAUDE.md` or `CLAUDE.local.md` is found, from v2.1.277, and caps `@` imports at four hops; the audit now observes `AGENTS.md` and `CLAUDE.local.md` and its resolver caps imports at four hops.
- Codex now reads `AGENTS.override.md` before `AGENTS.md` in each directory, and stops adding instruction files at `project_doc_max_bytes`, 32 KiB by default; the audit now observes `AGENTS.override.md` and `AGENTS.md` and applies the 32 KiB cap.

[Back to contents](#contents)

[context]: https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents
[skills]: https://agentskills.io/specification

[caching]: https://platform.claude.com/docs/en/build-with-claude/prompt-caching
[cc-memory]: https://code.claude.com/docs/en/memory
[cc-settings]: https://code.claude.com/docs/en/settings
[cc-mcp]: https://code.claude.com/docs/en/mcp
[codex-config]: https://learn.chatgpt.com/docs/config-file/config-reference
[codex-instructions]: https://learn.chatgpt.com/docs/agent-configuration/agents-md
[codex-mcp]: https://learn.chatgpt.com/docs/extend/mcp?surface=cli
[codex-skills]: https://learn.chatgpt.com/docs/build-skills
