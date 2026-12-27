---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-27T09:56:32Z
ki-status: in force
---

# Runtime binding standard: `claude`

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
    - [4.1.3 Supported fields](#413-supported-fields)
    - [4.1.4 Source discovery and host boundary](#414-source-discovery-and-host-boundary)
- [5. Reference](#5-reference)
  - [5.1 Supported fields](#51-supported-fields)

## 1. Introduction

The runtime reference of `ki-subagents` for the `claude-code` runtime. The [portable role standard](standard-portable-subagents.md) owns the role: identity, selection purpose, core instructions, lane, grounding, hand-offs, orchestration intent, and outcome evidence. This reference owns only the role's Markdown/YAML projection for that runtime and candidate source discovery, and loads only for that runtime. That projection is the designated primary: it carries the portable role record, whose record fields are `name`, `description`, and the instruction body; every other key here is a projection field (see [Record and projections](standard-portable-subagents.md#43-record-and-projections)). The sources behind it are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

The `claude-code` runtime binding of a portable subagent role, the designated primary projection.

### 2.1 In scope

- Where candidate Markdown/YAML sources live and how unsafe ones are refused.
- The required fields, the name rule and the supported field set.
- Name uniqueness in the candidate source tree, and what source conformance does not establish.

[Back to contents](#contents)

### 2.2 Out of scope

- The portable role's semantics: the [portable role standard](standard-portable-subagents.md).
- The `chatgpt-codex` projection: its [runtime reference](standard-runtime-chatgpt.md).
- Publication, installation, activation, effective settings and execution, which belong to the host and runtime.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Candidate source payload** | A Markdown file with YAML frontmatter under a physical repository `subagents/` directory. **Standard:** this one, [4.1.1](#411-source-format) |
| **Supported field** | A frontmatter key in the set the current `claude-code` runtime supports. **Standard:** this one, [4.1.3](#413-supported-fields) |

[Back to contents](#contents)

## 4. Rules

The runtime delta sits under its Runtime binding heading, as `ki-skills`' [guilds standard](../../../keystone/ki-skills/references/standard-guilds.md#45-how-a-lead-discloses-its-guild) sets. Its mechanical criteria apply where the repository's `supported_runtimes` names `claude-code`, or where a candidate source is found under `subagents/`, and, failing closed, wherever `supported_runtimes` cannot be read; otherwise they are not applicable.

### 4.1 Runtime binding

The `claude-code` projection, part by part.

#### 4.1.1 Source format

Candidate source payloads live under a physical repository `subagents/` directory for authoring. Each definition is a Markdown file with a YAML frontmatter mapping at its start and a non-empty instruction body. The checker refuses symbolic links, unreadable paths, non-mapping YAML, and malformed YAML; it never traverses them.

[Back to contents](#contents)

#### 4.1.2 Required fields

Claude Code requires string `name` and `description` fields. It skips a definition whose name starts with a hyphen, contains a colon (reserved for plugin-scoped identifiers), or is longer than 256 characters; digits are valid, as in `reviewer-v2`. A source name is lowercase words of letters and digits joined by single hyphens, which keeps within all three. The source filename is a useful human convention, not native identity authority.

[Back to contents](#contents)

#### 4.1.3 Supported fields

Current Claude Code supports the nineteen fields listed in [5.1](#51-supported-fields); one of them, `experimental`, is a map whose only documented key is `cacheTtl`.

This reference checks that a candidate source uses only this set. It does not infer effective model, permissions, scheduling, nesting, tool availability, or spawned-agent policy from source text.

[Back to contents](#contents)

#### 4.1.4 Source discovery and host boundary

Claude Code's own sense of a subagent is on Anthropic's [subagent card](../../../keystone/ki-agentic-ecosystems/knowledge/vendors/anthropic/anthropic.subagent.md).

Within the candidate source tree, declared names must be unique. This is source-payload evidence only, and the CLAUDE checks audit Claude source definitions only, never portable semantics, skills or effective runtime state. The `ki` host advertises Claude subagent path metadata but has no generic publisher that consumes it and does not publish sources to `.claude/agents`, so publication, installation, activation, effective settings, and execution are all unavailable. A future authorised host integration must supply those claims and evidence. Placing roles is the install run's work under the portable standard's [register and install](standard-portable-subagents.md#45-register-and-install) rule, from the backpack's register; its report, and the host listing the role, are the installation evidence.

[Back to contents](#contents)

## 5. Reference

### 5.1 Supported fields

The fields [4.1.3](#413-supported-fields) names:

- `name`
- `description`
- `tools`
- `disallowedTools`
- `model`
- `permissionMode`
- `maxTurns`
- `autoCompactWindow`
- `skills`
- `mcpServers`
- `hooks`
- `memory`
- `background`
- `omitClaudeMd`
- `effort`
- `isolation`
- `color`
- `initialPrompt`
- `experimental`, a map whose only documented key is `cacheTtl`.

[Back to contents](#contents)
