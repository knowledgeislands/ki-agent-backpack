---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-27T09:56:32Z
ki-status: in force
---

# Runtime binding standard: `chatgpt`

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Runtime binding](#41-runtime-binding)
    - [4.1.1 Source format](#411-source-format)
    - [4.1.2 Required fields](#412-required-fields)
    - [4.1.3 Supported keys](#413-supported-keys)
    - [4.1.4 Host boundary](#414-host-boundary)

## 1. Introduction

The runtime reference of `ki-subagents` for the `chatgpt-codex` runtime: the role's standalone TOML projection, loaded only for that runtime. That file is a corresponding projection, never the role record. The Markdown file of the [`claude-code` runtime reference](standard-runtime-claude.md) is the designated primary; a `chatgpt-codex` file's `name`, `description`, and `developer_instructions` must agree with its record fields, and every other key is a projection field (see [Record and projections](standard-portable-subagents.md#43-record-and-projections)). The sources behind it are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

The `chatgpt-codex` runtime binding of a portable subagent role.

### 2.1 In scope

- Where candidate custom-agent TOML sources live and how unsafe ones fail closed.
- The required fields and the supported custom-agent projection keys.
- What source conformance does not establish.

[Back to contents](#contents)

### 2.2 Out of scope

- The portable role and its record fields: the [portable role standard](standard-portable-subagents.md).
- The `claude-code` projection: its [runtime reference](standard-runtime-claude.md).
- Global `[agents]` settings, discovery, publication, installation, activation and execution, which belong to the host and runtime.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Candidate source** | An authorised physical `.codex/agents/` TOML file, read as source only. **Standard:** this one, [4.1.1](#411-source-format) |
| **Projection key** | A supported custom-agent key in the file's root table. **Standard:** this one, [4.1.3](#413-supported-keys) |

[Back to contents](#contents)

## 4. Rules

The runtime delta sits under its Runtime binding heading, as `ki-skills`' [guilds standard](../../../keystone/ki-skills/references/standard-guilds.md#45-how-a-lead-discloses-its-guild) sets. Its mechanical criteria apply where the repository's `supported_runtimes` names `chatgpt-codex`, or where a candidate source is found under `.codex/agents/`, and, failing closed, wherever `supported_runtimes` cannot be read; otherwise they are not applicable.

### 4.1 Runtime binding

The `chatgpt-codex` projection, part by part.

#### 4.1.1 Source format

Codex custom agents are standalone TOML files in `.codex/agents/` (repository) or `~/.codex/agents/` (user). This reference treats an authorised physical `.codex/agents/` directory as candidate source only. Symbolic links, unreadable paths, malformed TOML, and non-table roots fail closed.

[Back to contents](#contents)

#### 4.1.2 Required fields

Every custom Codex agent file defines non-empty string `name`, `description`, and `developer_instructions`. The documented simple convention is to make the filename match `name`; the declared name remains source identity.

[Back to contents](#contents)

#### 4.1.3 Supported keys

The supported custom-agent projection keys are `name`, `description`, `developer_instructions`, `model`, `model_reasoning_effort`, `model_reasoning_summary`, `model_verbosity`, `features`, and `skills`. Two of them are narrowed further:

- Within `features`, only these switches are supported: `shell_tool`, `apps`, `plugins`, `memories`, and `request_permissions_tool`.
- Within `skills`, only `config`, `bundled` (for `skills.bundled.enabled`), and `include_instructions` are supported.

Other session settings, such as `sandbox_mode`, `approval_policy`, `model_provider`, and `mcp_servers`, have no effect in a custom agent file: they do not override the parent configuration, so they are not supported keys. MCP servers are configured in the parent session. Global `[agents]` settings are not custom-agent source fields and are not inferred from the file.

[Back to contents](#contents)

#### 4.1.4 Host boundary

Codex's own sense of a subagent is on OpenAI's [subagent card](../../../keystone/ki-agentic-ecosystems/knowledge/vendors/openai/openai.subagent.md).

Candidate source conformance does not establish discovery, publication, installation, activation, effective model/profile/MCP configuration, permissions, or execution. The current `ki` host publishes Codex skills only and has neither a Codex subagent capability/path nor a generic publisher. Route activation evidence to a future authorised host/runtime owner. No such capability is to be added: a Codex projection, once authored, is placed by the install run under the portable standard's [register and install](standard-portable-subagents.md#45-register-and-install) rule, and nothing else writes `.codex/agents/`, user-home configuration or host payload paths.

[Back to contents](#contents)
