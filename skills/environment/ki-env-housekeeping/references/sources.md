---
ki-document-type: sources@2026-11-24T04:52:17Z
ki-revised: 2026-12-27T09:30:00Z
ki-refresh: external-spec · quarterly
---

# Sources — where the housekeeping standards come from

## Contents

- [1. Introduction](#1-introduction)
- [2. Outside sources](#2-outside-sources)
  - [2.1 Authoritative](#21-authoritative)
    - [2.1.1 The `claude` family](#211-the-claude-family)
    - [2.1.2 The `chatgpt` family](#212-the-chatgpt-family)
  - [2.2 Advisory](#22-advisory)
    - [2.2.1 Headroom](#221-headroom)
    - [2.2.2 In-house tool repositories](#222-in-house-tool-repositories)
- [3. Last review](#3-last-review)
  - [3.1 The shared rules](#31-the-shared-rules)
  - [3.2 The `claude` family](#32-the-claude-family)
  - [3.3 The `chatgpt` family](#33-the-chatgpt-family)

## 1. Introduction

The sources behind [the housekeeping standard](standard-housekeeping.md), the runtime references for the `claude` family, [its state](standard-runtime-claude.md) and [its native memory](standard-runtime-claude-memory.md), and for the `chatgpt` family, [its state](standard-runtime-chatgpt.md) and [its native memory](standard-runtime-chatgpt-memory.md), and their [rubric](rubric.md). The shared rules follow no outside source of their own; each agent host's documentation is a source of its runtime reference. Recorded sources cover independent evidence surfaces (see [the server pairing](standard-runtime-claude.md#414-the-skill-and-server-pairing)): native Claude memory selection and loading, Headroom-rendered output and optional database operations, the `mcp-housekeeping-claude` source payload, and OpenAI's Codex documentation for the stable and experimental interfaces the adapter uses. A source record never proves a current server registration, access exposure, or executed audit. Mode REFRESH reads this file, compares the shared rules with both runtime references, and records what it checked in the [Last review](#3-last-review) block; update `last reviewed` on every REFRESH, whether or not anything changed.

[Back to contents](#contents)

## 2. Outside sources

Claude Code's own documentation governs native memory selection, and OpenAI's own Codex documentation the Codex interfaces; Headroom and the paired server inform the rest.

### 2.1 Authoritative

#### 2.1.1 The `claude` family

| Source | Governs | Last reviewed |
| --- | --- | --- |
| [Claude Code memory][claude-memory] | Native auto-memory, its location and loading | 2026-12-02 |
| [Claude Code settings][claude-settings] | `autoMemoryEnabled`, `autoMemoryDirectory` and settings precedence | 2026-11-23 |
| [Claude Code environment variables][claude-env] | The `CLAUDE_CODE_DISABLE_AUTO_MEMORY` override | 2026-11-23 |

[Back to contents](#contents)

#### 2.1.2 The `chatgpt` family

| Source | Governs | Last reviewed |
| --- | --- | --- |
| [Codex CLI command reference](https://learn.chatgpt.com/docs/developer-commands?surface=cli#cli-codex-delete) | Stable one-session `codex delete` fallback. | 2026-11-23 |
| [Codex app-server reference](https://learn.chatgpt.com/docs/app-server) | Initialization, experimental capability, paginated inventory, exact `cwd`, descendant filtering, and permanent deletion. | 2026-12-02 |
| [Codex local memory](https://learn.chatgpt.com/docs/customization/memories) | Codex local memory as generated state apart from ChatGPT web memory; its store location and controls. | 2026-12-02 |
| [Codex configuration basics](https://learn.chatgpt.com/docs/config-file/config-basic) | Configuration precedence, trusted-project loading and the `[features] memories` flag. | 2026-11-23 |

[Back to contents](#contents)

### 2.2 Advisory

Headroom publishes no versioned schema for its rendered output, and the paired server is a source payload, so both inform rather than govern.

#### 2.2.1 Headroom

| Source | Informs | Last reviewed |
| --- | --- | --- |
| [Headroom failure learning][headroom-learn] | The rendered `headroom:learn` block and its learn sweep | 2026-11-23 |
| Recorded Headroom CLI evidence: tracked 0.31.0; installed 0.45.0 | Database selection and the `memory` and `learn` commands | 2026-11-23 |

[Back to contents](#contents)

#### 2.2.2 In-house tool repositories

| Source | Informs | Last reviewed |
| --- | --- | --- |
| `@knowledgeislands/mcp-housekeeping-claude` source README + tool surface | The server's tools for the areas the skill does not check itself | 2026-11-23 |

[Back to contents](#contents)

## 3. Last review

The latest reviews, family by family, with what each watches.

### 3.1 The shared rules

The latest review, on 19 November 2026, confirmed that the standard's four rules still match those both runtime references hold, and that the native-memory policy is stated once, in [4.1](standard-housekeeping.md#41-native-memory-policy).

[Back to contents](#contents)

### 3.2 The `claude` family

The latest review, on 2 December 2026, re-fetched the Claude Code memory page and read the installed Claude Code 2.1.330 read-only. The page says the `<project>` path comes from the Git repository, so worktrees and subdirectories share one memory directory, and that `CLAUDE_CODE_PROJECT_DIR_NAME` beside `CLAUDE_CONFIG_DIR` names it outright from v2.1.234. No memory directory exists on this machine to confirm it on disk, as auto memory is off here, but the installed program keys memory by the Git top level, or the main checkout for a linked worktree, and builds the slug by replacing every character other than an ASCII letter or digit with `-`, which the existing transcript directories show. [The auto-memory standard](standard-runtime-claude-memory.md#411-layout) and its checker now follow both and name the two overrides. The page still says the kind is recorded as a `type` field and that a `modified` timestamp is recorded; no memory file Claude Code wrote exists here to show where they sit, and the installed program's memory template and writer put `type`, `modified`, `originSessionId` and `node_type` under `metadata`, which the checker already accepts, so the frontmatter rule is unchanged.

The review before, on 23 November 2026, re-fetched the three Claude Code pages and re-read Headroom and the paired server's README and tool surface. Claude Code still enables auto-memory by default, with `autoMemoryEnabled`, the absolute-or-`~/` `autoMemoryDirectory`, `CLAUDE_CODE_DISABLE_AUTO_MEMORY` and settings precedence as recorded, and `MEMORY.md` now loads up to its first 200 lines or 25KB. Installed Headroom 0.45.0 still writes the recorded markers, heading and dated line into `MEMORY.md`, and its `memory` and `learn` help match [the auto-memory standard](standard-runtime-claude-memory.md#414-repairing-a-regenerated-cross-repo-learned-pattern).

**Watching:**

- The recorded Headroom version drift (tracked 0.31.0 versus installed 0.45.0) means the local format and database-operation wording are not a claim about the installed runtime. REFRESH rechecks the exact version and documented command behavior before changing those claims.
- Headroom's failure-learning page shows the learned-patterns block without the dated line that 0.45.0 still writes; the standard follows the installed writer until the two agree.
- Whether the frontmatter kind is `type`, as the memory page names it, or `metadata.type`, as the checker requires; to check against a file Claude Code writes now. Claude Code 2.1.330 writes `metadata.type` and records `modified` under `metadata`.
- A project path whose slug exceeds 200 characters: Claude Code shortens it and adds a hash the checker does not reproduce.
- The server README and tool surface establish a source payload only. REFRESH must record registration, access exposure, and executed-audit evidence independently if a runtime claim is needed.
- If Headroom ships a documented, versioned schema for `MEMORY.md` / frontmatter, replace its row with that URL and re-derive [the auto-memory standard](standard-runtime-claude-memory.md) and the checker from it directly.

[headroom-learn]: https://docs.headroomlabs.ai/docs/failure-learning
[claude-memory]: https://code.claude.com/docs/en/memory
[claude-settings]: https://code.claude.com/docs/en/settings
[claude-env]: https://code.claude.com/docs/en/env-vars

[Back to contents](#contents)

### 3.3 The `chatgpt` family

The latest review, on 2 December 2026, re-fetched the memory page and the app-server reference. The memory page says a fresh Codex home writes `memories_v2/`, an existing `memories/` stays in use and a migrating chat can write both, so [the Codex memory standard](standard-runtime-chatgpt-memory.md#414-reconciliation) and its checker now count both stores. The app-server reference says an omitted `sourceKinds` lists only `cli` and `vscode` threads and an omitted `modelProviders` only the configured provider; the schema that codex-cli 0.173.0 generates (`codex app-server generate-json-schema`) gives the ten `ThreadSourceKind` values the adapter now passes for root listings, with an empty `modelProviders`, recorded in its protocol fingerprint, and Codex's own source at that release shows a relationship filter already includes every source and provider. [The Codex state standard](standard-runtime-chatgpt.md#415-inventory) says so. The reference still marks `ancestorThreadId` experimental and documents `thread/delete` as permanent with spawned descendants.

The review before, on 23 November 2026, re-fetched the four OpenAI pages. The app-server reference still documents the `experimentalApi` opt-in, exact-match `cwd`, cursor pagination, the experimental `ancestorThreadId` filter and permanent `thread/delete` with spawned descendants, so [the Codex state standard](standard-runtime-chatgpt.md) holds, and `codex delete` stays stable, its `--force` now needing a UUID. The memory pages confirm that local memory is off by default and that project configuration loads only when trusted and outranks profiles.

**Watching:**

- App-server and its `ancestorThreadId` filter are still experimental.
- The `ThreadSourceKind` list: a Codex release that adds a source kind needs it added to the adapter's root filters.

[Back to contents](#contents)
