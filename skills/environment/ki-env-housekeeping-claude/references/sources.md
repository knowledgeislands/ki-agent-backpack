---
ki-document-type: sources@2026-11-24T04:52:17Z
ki-revised: 2026-12-02T08:37:51Z
ki-refresh: external-spec · 180d
---

# Sources — where the Claude housekeeping standards come from

## Contents

- [1. Introduction](#1-introduction)
- [2. Outside sources](#2-outside-sources)
  - [2.1 Authoritative](#21-authoritative)
  - [2.2 Advisory](#22-advisory)
    - [2.2.1 Headroom](#221-headroom)
    - [2.2.2 In-house tool repositories](#222-in-house-tool-repositories)
- [3. Last review](#3-last-review)

## 1. Introduction

The sources behind [the Claude-state standard](standard-claude-state.md), [the auto-memory standard](standard-auto-memory.md) and their [rubric](rubric.md). Recorded sources cover independent evidence surfaces (see [the Claude-state standard](standard-claude-state.md#43-the-skill-and-server-pairing)): native Claude memory selection and loading, Headroom-rendered output and optional database operations, and the `mcp-housekeeping-claude` source payload. A source record never proves a current server registration, access exposure, or executed audit. Update `last reviewed` on every REFRESH, whether or not anything changed.

[Back to contents](#contents)

## 2. Outside sources

Claude Code's own documentation governs native memory selection; Headroom and the paired server inform the rest.

### 2.1 Authoritative

| Source | Governs | Last reviewed |
| --- | --- | --- |
| [Claude Code memory][claude-memory] | Native auto-memory, its location and loading | 2026-12-02 |
| [Claude Code settings][claude-settings] | `autoMemoryEnabled`, `autoMemoryDirectory` and settings precedence | 2026-11-23 |
| [Claude Code environment variables][claude-env] | The `CLAUDE_CODE_DISABLE_AUTO_MEMORY` override | 2026-11-23 |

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

The latest review, on 2 December 2026, re-fetched the Claude Code memory page and read the installed Claude Code 2.1.330 read-only. The page says the `<project>` path comes from the Git repository, so worktrees and subdirectories share one memory directory, and that `CLAUDE_CODE_PROJECT_DIR_NAME` beside `CLAUDE_CONFIG_DIR` names it outright from v2.1.234. No memory directory exists on this machine to confirm it on disk, as auto memory is off here, but the installed program keys memory by the Git top level, or the main checkout for a linked worktree, and builds the slug by replacing every character other than an ASCII letter or digit with `-`, which the existing transcript directories show. [The auto-memory standard](standard-auto-memory.md#41-layout) and its checker now follow both and name the two overrides. The page still says the kind is recorded as a `type` field and that a `modified` timestamp is recorded; no memory file Claude Code wrote exists here to show where they sit, and the installed program's memory template and writer put `type`, `modified`, `originSessionId` and `node_type` under `metadata`, which the checker already accepts, so the frontmatter rule is unchanged.

The review before, on 23 November 2026, re-fetched the three Claude Code pages and re-read Headroom and the paired server's README and tool surface. Claude Code still enables auto-memory by default, with `autoMemoryEnabled`, the absolute-or-`~/` `autoMemoryDirectory`, `CLAUDE_CODE_DISABLE_AUTO_MEMORY` and settings precedence as recorded, and `MEMORY.md` now loads up to its first 200 lines or 25KB. Installed Headroom 0.45.0 still writes the recorded markers, heading and dated line into `MEMORY.md`, and its `memory` and `learn` help match [the auto-memory standard](standard-auto-memory.md#44-repairing-a-regenerated-cross-repo-learned-pattern).

**Watching:**

- The recorded Headroom version drift (tracked 0.31.0 versus installed 0.45.0) means the local format and database-operation wording are not a claim about the installed runtime. REFRESH rechecks the exact version and documented command behavior before changing those claims.
- Headroom's failure-learning page shows the learned-patterns block without the dated line that 0.45.0 still writes; the standard follows the installed writer until the two agree.
- Whether the frontmatter kind is `type`, as the memory page names it, or `metadata.type`, as the checker requires; to check against a file Claude Code writes now. Claude Code 2.1.330 writes `metadata.type` and records `modified` under `metadata`.
- A project path whose slug exceeds 200 characters: Claude Code shortens it and adds a hash the checker does not reproduce.
- The server README and tool surface establish a source payload only. REFRESH must record registration, access exposure, and executed-audit evidence independently if a runtime claim is needed.
- If Headroom ships a documented, versioned schema for `MEMORY.md` / frontmatter, replace its row with that URL and re-derive [the auto-memory standard](standard-auto-memory.md) and the checker from it directly.

[Back to contents](#contents)

[headroom-learn]: https://docs.headroomlabs.ai/docs/failure-learning
[claude-memory]: https://code.claude.com/docs/en/memory
[claude-settings]: https://code.claude.com/docs/en/settings
[claude-env]: https://code.claude.com/docs/en/env-vars
