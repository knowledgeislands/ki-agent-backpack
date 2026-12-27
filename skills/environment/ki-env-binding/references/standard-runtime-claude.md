---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-27T09:47:42Z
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
    - [4.1.1 What this reference owns](#411-what-this-reference-owns)
    - [4.1.2 Claude Code and Claude Desktop](#412-claude-code-and-claude-desktop)
    - [4.1.3 claude.ai web](#413-claudeai-web)
    - [4.1.4 Claude Cowork](#414-claude-cowork)
    - [4.1.5 Order of enablement](#415-order-of-enablement)

## 1. Introduction

The runtime reference of `ki-env-binding` for the `claude` family: how its two file-editable MCP surfaces are compared with the canonical source, how its web surface and its sandboxed collaborative surface stand, and the order the surfaces are enabled in. Servers are defined once, in the canonical source the [cross-surface binding standard](standard-cross-surface-binding.md) sets; this reference adds only the family's delta, and loads only for that family. The sources behind it are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

The `claude` family's native MCP surfaces, after the canonical source.

### 2.1 In scope

- Comparing the family's two JSON surfaces, for the `claude-code` and `claude-desktop` clients, with the canonical source.
- The family's web surface, claude.ai, as an explicit convention, with its connector levers in the [connector control standard](standard-runtime-claude-connectors.md).
- The family's sandboxed collaborative surface, outside comparison.
- The order the family's surfaces are enabled in.

[Back to contents](#contents)

### 2.2 Out of scope

- The canonical source, its schema, mcporter comparison and host surface selection: the [cross-surface binding standard](standard-cross-surface-binding.md).
- The `chatgpt` family's native surface: its [runtime reference](standard-runtime-chatgpt.md).
- The family's generic local state: [`ki-env-housekeeping`](../../ki-env-housekeeping/SKILL.md).

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Native JSON surface** | The MCP configuration of the `claude-code` or `claude-desktop` client, compared with the canonical source when its physical file is readable. **Standard:** this one, [4.1.2](#412-claude-code-and-claude-desktop) |
| **Web convention** | The family's web use of MCP, through claude.ai, documented as a convention rather than claimed as a render target. **Standard:** this one, [4.1.3](#413-claudeai-web) |

[Back to contents](#contents)

## 4. Rules

The family's delta sits under its Runtime binding heading, as `ki-skills`' [guilds standard](../../../keystone/ki-skills/references/standard-guilds.md#45-how-a-lead-discloses-its-guild) sets. Its mechanical criteria run where the repository's `supported_runtimes`, which [`ki-repo`](../../../keystone/ki-repo/SKILL.md) owns, names `claude-code` or `claude-desktop`, where `[skills.ki-env-binding]` sets the family's own key, `claude_binding = true`, or where `supported_runtimes` cannot be read, so an unreadable declaration fails closed. They are otherwise not applicable. `claude_binding = false`, or leaving the key out, leaves the choice to `supported_runtimes`; any other value counts as set.

### 4.1 Runtime binding

The Claude surfaces, each in turn, then the order they are enabled in.

#### 4.1.1 What this reference owns

This reference owns only Claude-native surfaces, after the canonical source.

#### 4.1.2 Claude Code and Claude Desktop

- Claude Code and Claude Desktop are JSON MCP surfaces. The comparison asks whether the file says what the canonical source says; full non-secret definitions are compared only when their physical files are readable, under the [native definition matching](standard-cross-surface-binding.md#45-native-definition-matching) rules. Claude's JSON surface represents a portable URL definition with the targeted client's declared transport as `type` and an exact URL, and permits a stdio definition to omit its default `type`. The portable source requires an explicit supported transport for each targeted Claude client.
- Claude Code reaches KI MCP servers through mcporter and may also take a project `.mcp.json`, which allows a server to be enabled per project; Claude Desktop's configuration is rendered from the same canonical source. Both are file-editable, so edits go through the source and its renderer.

#### 4.1.3 claude.ai web

- claude.ai web has no local file contract. Treat it as an explicit convention, never a claimed render target. claude.ai connectors belong to that cloud surface: a host-bound Claude session reaches KI MCP servers through its host's mcporter bridge, as [host surface selection](standard-cross-surface-binding.md#44-host-surface-selection) requires, and does not report an unauthorised connector as a local gap.
- Connector installation and organisation policy stay explicit and manual in the account or organisation controls, never automated from a local file; the levers, and how claude.ai connectors land in Claude Code, are in the [connector control standard](standard-runtime-claude-connectors.md).

#### 4.1.4 Claude Cowork

- Knowledge Islands maintains no Claude Cowork plugin projection (`ADR-KI-HARNESS-015`). Cowork settings are outside this reference's comparison scope; generic Cowork state belongs to `ki-env-housekeeping`.
- No KI skill, agent or server targets Cowork. Cowork runs plugin stdio servers inside a gVisor sandbox, where host-local servers, paths, secret providers and loopback mcporter bridges are not assumed reachable; reinstating Cowork needs a new decision and a separate sandbox-portability or authenticated-remote design.

#### 4.1.5 Order of enablement

Enable and verify the most controllable surface first:

1. Claude Code, through mcporter or a project `.mcp.json`.
2. Claude Desktop, from the same canonical source.
3. claude.ai, through the account or organisation connector controls in the [connector control standard](standard-runtime-claude-connectors.md).

External UI changes, organisation policy, remote deployment and sandbox-portability work stay report-only: no conform action changes them.

[Back to contents](#contents)
