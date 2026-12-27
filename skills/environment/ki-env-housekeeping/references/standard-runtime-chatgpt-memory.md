---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-27T09:30:00Z
ki-status: in force
---

# Runtime housekeeping standard: `chatgpt` native memory

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Runtime binding](#41-runtime-binding)
    - [4.1.1 Codex local memory](#411-codex-local-memory)
    - [4.1.2 Repository policy](#412-repository-policy)
    - [4.1.3 Runtime settings](#413-runtime-settings)
    - [4.1.4 Reconciliation](#414-reconciliation)

## 1. Introduction

The `codex` delta to the native-memory policy every agent host shares in `ki-env-housekeeping`: how a repository declares its `codex` local-memory policy, how readable `codex` settings are compared with it, and how retained memory files are reconciled.

`codex` keeps memory files in its home directory. That store is shared and cannot show which repository a file came from (4.1.1, 4.1.2), so it is reconciled, never taken as the repository's record. The checks are read-only: they count files and read settings, never memory contents. The sources behind it are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

`codex` local memory for one selected repository.

### 2.1 In scope

- The repository's declared `codex` memory policy.
- Readable user and project `codex` memory settings.
- Retained files in the selected `codex` home's `memories/` and `memories_v2/` directories.

[Back to contents](#contents)

### 2.2 Out of scope

- `chatgpt` web memory, an account or workspace feature.
- `codex` threads, their inventory and deletion: [the `codex` state standard](standard-runtime-chatgpt.md).
- The rules every agent host shares: `ki-env-housekeeping`.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **`codex` local memory** | Generated state `codex` keeps under its home's `memories/` or `memories_v2/` directory, not the durable Knowledge Islands record. **Standard:** this one, [4.1.1](#411-codex-local-memory) |
| **Memory policy** | The repository's `auto_memory` declaration in its `ki-env-housekeeping` table, shared or in the `chatgpt` override: `disabled`, `transition` or `enabled`. **Standard:** this one, [4.1.2](#412-repository-policy) |
| **Selected `codex` home** | `$CODEX_HOME`, or `.codex` in the user's home by default, the one store the checker reads. **Standard:** this one, [4.1.3](#413-runtime-settings) |

[Back to contents](#contents)

## 4. Rules

The family's delta sits under its Runtime binding heading, as `ki-skills`' [guilds standard](../../../keystone/ki-skills/references/standard-guilds.md#45-how-a-lead-discloses-its-guild) sets. Its mechanical criteria apply only where the repository's `supported_runtimes` names `chatgpt-codex`, and are otherwise not applicable.

### 4.1 Runtime binding

Codex local memory, the repository's policy for it, the readable settings compared with that policy, and reconciliation of retained memory.

#### 4.1.1 Codex local memory

Codex local memory is generated state, not the durable Knowledge Islands record. Keep standing guidance in reviewed repository files and route useful learning through existing repository or KB intake and approval rules. ChatGPT web memory is a separate account or workspace feature and is not represented by this filesystem check. [OpenAI's memory documentation](https://learn.chatgpt.com/docs/customization/memories) distinguishes these stores.

#### 4.1.2 Repository policy

These checks run where a repository declares `ki-env-housekeeping` and either `supported_runtimes` names `chatgpt-codex` or the skill table sets `chatgpt_auto_memory`; where `supported_runtimes` cannot be read they run too. Such a repository sets `auto_memory` in its skill table, the shared key or its `chatgpt_auto_memory` override on the same table, under the lead's [native-memory policy](standard-housekeeping.md#41-native-memory-policy). For Codex:

- An unset or invalid value is a **FAIL** even though local Codex memory is off by default.
- Under `disabled`, a selected store with files still warns for reconciliation, [4.1.4](#414-reconciliation); do not delete or rewrite them automatically.
- `enabled` needs a project-scoped Codex setting, [4.1.3](#413-runtime-settings).

The shared Codex home store cannot establish which repository owns a memory file. An enabled project setting controls behaviour for that trusted project but does not prove file isolation. Do not present global store contents as this repository's knowledge.

#### 4.1.3 Runtime settings

The check is a read-only audit of settings, and a static audit cannot prove what a live session does. Its rules:

- The checker reads the selected `$CODEX_HOME` or default `~/.codex` and the repository's `.codex/config.toml`, without reading memory contents. It does not change either file.
- It compares readable user and project `[features] memories` values, with project configuration taking precedence.
- A project-level enable is required for an `enabled` declaration; a user-wide enable alone is insufficient.
- The checked project file must actually load in a trusted project. An untrusted project skips its project configuration, and if trust or an override cannot be established from available evidence, do not claim a verified project opt-in.

[OpenAI's configuration precedence](https://learn.chatgpt.com/docs/config-file/config-basic) also includes command-line overrides, profiles, cloud-managed and system defaults; desktop and per-chat controls can change the live state. Therefore a static audit is not proof of effective session memory. Verify an approved opt-in or disablement in the active client before relying on it. Keep chezmoi-managed user settings under separate review rather than changing them as a checker repair.

#### 4.1.4 Reconciliation

Reconciliation reports which stores hold memory files and how many regular files each holds, with no inventory of file names; it does not itself change them. [OpenAI's memory documentation](https://learn.chatgpt.com/docs/customization/memories) says a fresh home uses `memories_v2/`, an existing `memories/` store stays in use, and during the migration a chat can write to both; for that reason both directories are inspected.

- Inspect only the selected Codex home's `memories/` and `memories_v2/` directories.
- The checker counts regular files in each without reading content or following symlinks, and reports each store that holds files.
- Files under an unset or disabled policy warn for review, and `transition` warns even if the store is empty.
- Do not create empty memory files, delete existing files, or copy unreviewed memory into Git.

The KB's tracked `Admin/MEMORY.md` is repository knowledge, not Codex local memory.

[Back to contents](#contents)
