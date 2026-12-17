---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-09T00:44:54Z
ki-status: in force
---

# Codex binding standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 The native Codex surface](#41-the-native-codex-surface)
  - [4.2 Comparison](#42-comparison)
  - [4.3 Partial-update recovery](#43-partial-update-recovery)
- [5. Reference](#5-reference)
  - [5.1 The supported snapshot subset](#51-the-supported-snapshot-subset)

## 1. Introduction

The native Codex MCP surface: its target, how it is compared and rendered, and how a replacement recovers from a partial update. The sources behind it are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

The native Codex MCP configuration, after the canonical source.

### 2.1 In scope

- The `~/.codex/config.toml` target and rendering through `codex mcp add`.
- Comparing targeted definitions read-only.
- Recovering from a failed replacement.

[Back to contents](#contents)

### 2.2 Out of scope

- The canonical source, its schema and mcporter comparison: [`ki-env-binding`](../../ki-env-binding/SKILL.md).
- Repository selection and hosted Codex activation: the coordinator.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **KI-managed entry** | A `[mcp_servers.*]` entry rendered from a canonical entry targeting `chatgpt-codex`. **Standard:** this one, [4.1](#41-the-native-codex-surface) |
| **Snapshot** | The `codex mcp get <name> --json` record read before replacing a KI-managed entry, accepted only when every configured field can be replayed. **Standard:** this one, [4.3](#43-partial-update-recovery) |

[Back to contents](#contents)

## 4. Rules

The target and its rendering, the comparison, and recovery from a partial update.

### 4.1 The native Codex surface

`ki-env-binding-chatgpt` owns the native Codex surface after `ki-env-binding` establishes the canonical source.

The target is `~/.codex/config.toml` and its `[mcp_servers.*]` entries. This is application-owned TOML that can contain non-KI entries, including app-provided servers. Compare full non-secret targeted definitions read-only during audit. Render only canonical entries targeting `chatgpt-codex`, using `codex mcp add` so Codex owns its merge and formatting behavior. Do not template or rewrite the complete TOML file; do not remove unrecognised entries. Repository selection and hosted Codex activation are coordinator-owned; configuration parity never proves either activation or runtime health.

[Back to contents](#contents)

### 4.2 Comparison

The comparison asks whether a native Codex definition says what the canonical source says. It is read-only: it never executes a configured command and never reads or compares a secret value. The matching rules are:

- A command containing `/` matches only the exact source value.
- A bare command matches its exact source token or current `Bun.which` result; bare `node` also matches the deterministic `<home>/.local/share/mise/shims/node` projection. The comparison never accepts basename equivalence.
- Each argument matches its exact source value or, for `~` and `~/`, its deterministic selected-home expansion.
- Environment keys are exact and literal values are exact. An `{ op: ... }` source requires the same key with a non-empty rendered string, without reading or comparing its secret value.
- URLs remain exact.
- Unrelated native servers are outside comparison scope.

[Back to contents](#contents)

### 4.3 Partial-update recovery

`codex mcp` has no transaction for a replacement. Before replacing an existing KI-managed entry, the renderer reads `codex mcp get <name> --json` and accepts a snapshot only when it can replay every configured field with `codex mcp add`.

Because there is no transaction, a failed replacement can be undone only by replaying the old entry. A snapshot is therefore supported only within the subset set out in [5.1](#51-the-supported-snapshot-subset), and the renderer must stop before `remove` for any record outside it.

After a supported snapshot is captured, the renderer removes the old entry, adds the canonical entry, and reads it again to verify the expected supported shape. If the add or verification fails after a successful removal, it makes one native replay attempt from the captured snapshot. The result reports the primary and recovery outcome, never serialises native JSON or command failures into findings, and never calls a native command in `--check` mode.

[Back to contents](#contents)

## 5. Reference

### 5.1 The supported snapshot subset

The subset a snapshot may be taken from, as 4.3 requires:

- An enabled stdio server with only `command`, `args`, and literal `env`.
- An enabled streamable-HTTP server with only `url`.

Not replayable by this renderer: `cwd`, environment-variable indirection, headers, bearer-token references, timeouts, tool filters, disabled state, and unknown native fields.

[Back to contents](#contents)
