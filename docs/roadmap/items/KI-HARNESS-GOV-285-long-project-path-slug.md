---
ki-id: KI-HARNESS-GOV-285
ki-area: GOV
title: Long project path slug
ki-theme: foundations
ki-component: environment
ki-priority: low
ki-size: s
ki-assignee: work/ki.guilds
ki-status: cancelled
ki-resolution: merged
ki-resolution-target: KI-HARNESS-GOV-284
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-02T09:26:00Z
ki-updated-at: 2026-12-27T11:55:00Z
---

# Long project path slug

## Goal

`ki-env-housekeeping`'s `claude` runtime reference finds the right project directory for a repository whose path gives a slug longer than 200 characters.

## Context

The fact fix (`331dadf51`) taught the checker Claude Code's slug: every character other than an ASCII letter or digit becomes `-` (`projectSlug` in `scripts/rubric/contexts/housekeeping.ts` line 172). The skill's own sources say what it still misses: "A project path whose slug exceeds 200 characters: Claude Code shortens it and adds a hash the checker does not reproduce" (`references/sources.md`, Watching). The hash is not documented, and a plain search of the installed 2.1.331 program did not find it. For such a repository the checker looks in a directory that does not exist and reports no memory, or misses obsolete sessions.

A follow-up from the REFRESH fact fixes that landed on backpack `main` at `927c5cc0c` on 2 December 2026, checked against the skill text that day.

## Boundary

How `ki-env-housekeeping`'s [`claude` native-memory reference](../../../skills/environment/ki-env-housekeeping/references/standard-runtime-claude-memory.md) resolves a repository's project directory and memory directory, with its tests. The `CLAUDE_CODE_PROJECT_DIR_NAME` and `autoMemoryDirectory` overrides stay as they are.

## Cancelled

Cancelled on 27 December 2026 as merged into KI-HARNESS-GOV-284, in the consolidation pass of cairn.apex change 10, step 2: both are gaps in `ki-env-housekeeping`'s runtime inventories, closed together. Its goal, context, boundary and open questions are carried in that record's Discussion under "Long project path slug". Nothing else is left outstanding.

## Discussion

### LONG-SLUG: How should the checker find a shortened, hashed directory?

- a) Where the plain slug exceeds 200 characters, match on the shortened prefix and confirm the directory by the `cwd` its transcripts record, never by guessing the hash; report the case as unresolved where no transcript confirms it. Recommended, medium confidence: it needs no undocumented algorithm, and transcripts already carry the working directory.
- b) Reproduce Claude Code's hash from its source, rechecked at each REFRESH.
- c) Leave it on the watch list, since such paths are rare.
