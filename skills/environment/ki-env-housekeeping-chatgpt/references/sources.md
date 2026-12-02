---
ki-document-type: sources@2026-11-24T04:52:17Z
ki-revised: 2026-12-02T08:37:50Z
ki-refresh: external-spec · quarterly
---

# Sources — where the Codex housekeeping standards come from

## Contents

- [1. Introduction](#1-introduction)
- [2. Outside sources](#2-outside-sources)
  - [2.1 Authoritative](#21-authoritative)
  - [2.2 Advisory](#22-advisory)
- [3. Last review](#3-last-review)

## 1. Introduction

The sources behind [the Codex local-memory standard](standard-codex-memory.md), [the Codex state standard](standard-codex-state.md) and their [rubric](rubric.md). Mode REFRESH reads this file and records what it checked in the [Last review](#3-last-review) block.

[Back to contents](#contents)

## 2. Outside sources

OpenAI's own Codex documentation is the evidence for the stable and experimental interfaces the adapter uses.

### 2.1 Authoritative

| Source | Governs | Last reviewed |
| --- | --- | --- |
| [Codex CLI command reference](https://learn.chatgpt.com/docs/developer-commands?surface=cli#cli-codex-delete) | Stable one-session `codex delete` fallback. | 2026-11-23 |
| [Codex app-server reference](https://learn.chatgpt.com/docs/app-server) | Initialization, experimental capability, paginated inventory, exact `cwd`, descendant filtering, and permanent deletion. | 2026-12-02 |
| [Codex local memory](https://learn.chatgpt.com/docs/customization/memories) | Codex local memory as generated state apart from ChatGPT web memory; its store location and controls. | 2026-12-02 |
| [Codex configuration basics](https://learn.chatgpt.com/docs/config-file/config-basic) | Configuration precedence, trusted-project loading and the `[features] memories` flag. | 2026-11-23 |

[Back to contents](#contents)

### 2.2 Advisory

None.

[Back to contents](#contents)

## 3. Last review

The latest review, on 2 December 2026, re-fetched the memory page and the app-server reference. The memory page says a fresh Codex home writes `memories_v2/`, an existing `memories/` stays in use and a migrating chat can write both, so [the Codex memory standard](standard-codex-memory.md#44-reconciliation) and its checker now count both stores. The app-server reference says an omitted `sourceKinds` lists only `cli` and `vscode` threads and an omitted `modelProviders` only the configured provider; the schema that codex-cli 0.173.0 generates (`codex app-server generate-json-schema`) gives the ten `ThreadSourceKind` values the adapter now passes for root listings, with an empty `modelProviders`, recorded in its protocol fingerprint, and Codex's own source at that release shows a relationship filter already includes every source and provider. [The Codex state standard](standard-codex-state.md#42-inventory) says so. The reference still marks `ancestorThreadId` experimental and documents `thread/delete` as permanent with spawned descendants.

The review before, on 23 November 2026, re-fetched the four OpenAI pages. The app-server reference still documents the `experimentalApi` opt-in, exact-match `cwd`, cursor pagination, the experimental `ancestorThreadId` filter and permanent `thread/delete` with spawned descendants, so [the Codex state standard](standard-codex-state.md) holds, and `codex delete` stays stable, its `--force` now needing a UUID. The memory pages confirm that local memory is off by default and that project configuration loads only when trusted and outranks profiles.

**Watching:**

- App-server and its `ancestorThreadId` filter are still experimental.
- The `ThreadSourceKind` list: a Codex release that adds a source kind needs it added to the adapter's root filters.

[Back to contents](#contents)
