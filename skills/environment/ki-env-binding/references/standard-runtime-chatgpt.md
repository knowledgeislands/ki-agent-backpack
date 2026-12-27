---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-27T09:47:42Z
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
    - [4.1.1 The native Codex surface](#411-the-native-codex-surface)
    - [4.1.2 Comparison](#412-comparison)
    - [4.1.3 Partial-update recovery](#413-partial-update-recovery)
- [5. Reference](#5-reference)
  - [5.1 The supported snapshot subset](#51-the-supported-snapshot-subset)

## 1. Introduction

The runtime reference of `ki-env-binding` for the `chatgpt` family: its native MCP surface, how that surface is compared and rendered, and how a replacement recovers from a partial update. Servers are defined once, in the canonical source the [cross-surface binding standard](standard-cross-surface-binding.md) sets; this reference adds only the family's delta, and loads only for that family. The sources behind it are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

The `chatgpt` family's native MCP configuration, after the canonical source.

### 2.1 In scope

- The family's native TOML target and its rendering through the family's own command-line merge writer.
- Comparing targeted definitions read-only.
- Recovering from a failed replacement.

[Back to contents](#contents)

### 2.2 Out of scope

- The canonical source, its schema and mcporter comparison: the [cross-surface binding standard](standard-cross-surface-binding.md).
- The `claude` family's native surfaces: its [runtime reference](standard-runtime-claude.md).
- Repository selection and hosted activation: the coordinator.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **KI-managed entry** | A `[mcp_servers.*]` entry rendered from a canonical entry targeting `chatgpt-codex`. **Standard:** this one, [4.1.1](#411-the-native-codex-surface) |
| **Snapshot** | The native `mcp get <name> --json` record read before replacing a KI-managed entry, accepted only when every configured field can be replayed. **Standard:** this one, [4.1.3](#413-partial-update-recovery) |

[Back to contents](#contents)

## 4. Rules

The family's delta sits under its Runtime binding heading, as `ki-skills`' [guilds standard](../../../keystone/ki-skills/references/standard-guilds.md#45-how-a-lead-discloses-its-guild) sets. Its mechanical criteria run where the repository's `supported_runtimes`, which [`ki-repo`](../../../keystone/ki-repo/SKILL.md) owns, names `chatgpt-codex`, where `[skills.ki-env-binding]` sets the family's own key, `chatgpt_binding = true`, or where `supported_runtimes` cannot be read, so an unreadable declaration fails closed. They are otherwise not applicable. `chatgpt_binding = false`, or leaving the key out, leaves the choice to `supported_runtimes`; any other value counts as set.

### 4.1 Runtime binding

The Codex target and its rendering, the comparison, and recovery from a partial update. The renderer is `scripts/render-codex.ts`: preview with `bun scripts/render-codex.ts --check [--source <path>]` from this skill's folder, then run it without `--check`. It adds only source servers targeting `chatgpt-codex` through the native CLI and leaves non-KI configuration untouched.

#### 4.1.1 The native Codex surface

The target is `~/.codex/config.toml` and its `[mcp_servers.*]` entries. This is application-owned TOML that can contain non-KI entries, including app-provided servers. Compare full non-secret targeted definitions read-only during audit. Render only canonical entries targeting `chatgpt-codex` on this rig, using `codex mcp add` so Codex owns its merge and formatting behavior. Do not template or rewrite the complete TOML file; do not remove unrecognised entries. Repository selection and hosted Codex activation are coordinator-owned; configuration parity never proves either activation or runtime health.

#### 4.1.2 Comparison

The comparison asks whether a native Codex definition says what the canonical source says, under the [native definition matching](standard-cross-surface-binding.md#45-native-definition-matching) rules.

#### 4.1.3 Partial-update recovery

`codex mcp` has no transaction for a replacement. Before replacing an existing KI-managed entry, the renderer reads `codex mcp get <name> --json` and accepts a snapshot only when it can replay every configured field with `codex mcp add`.

Because there is no transaction, a failed replacement can be undone only by replaying the old entry. A snapshot is therefore supported only within the subset set out in [5.1](#51-the-supported-snapshot-subset), and the renderer must stop before `remove` for any record outside it.

After a supported snapshot is captured, the renderer removes the old entry, adds the canonical entry, and reads it again to verify the expected supported shape. If the add or verification fails after a successful removal, it makes one native replay attempt from the captured snapshot. The result reports the primary and recovery outcome, never serialises native JSON or command failures into findings, and never calls a native command in `--check` mode.

[Back to contents](#contents)

## 5. Reference

### 5.1 The supported snapshot subset

The subset a snapshot may be taken from, as 4.1.3 requires:

- An enabled stdio server with only `command`, `args`, and literal `env`.
- An enabled streamable-HTTP server with only `url`.

Not replayable by this renderer: `cwd`, environment-variable indirection, headers, bearer-token references, timeouts, tool filters, disabled state, and unknown native fields.

[Back to contents](#contents)
