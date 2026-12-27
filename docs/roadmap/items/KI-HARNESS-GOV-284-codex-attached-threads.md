---
ki-id: KI-HARNESS-GOV-284
ki-area: GOV
title: Housekeeping inventory gaps
ki-theme: foundations
ki-component: environment
ki-priority: low
ki-size: m
ki-assignee: work/ki.guilds
ki-status: triage
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-02T09:26:00Z
ki-updated-at: 2026-12-27T11:55:00Z
---

# Housekeeping inventory gaps

## Goal

`ki-env-housekeeping` finds everything it claims to: its `chatgpt` thread inventory accounts for Codex threads attached to another thread, so impact review before `thread/delete` shows everything a deletion reaches, and its `claude` runtime reference finds the right project directory when a repository path gives a slug longer than 200 characters.

## Context

The fact fix (`976ce5f9e`) widened the root `thread/list` queries to every `ThreadSourceKind` and every model provider. The inventory still matches a root only by its exact `cwd` (`references/standard-codex-state.md` 4.1) and reaches descendants only through the experimental `ancestorThreadId` filter (4.2); the adapter's protocol fingerprint names only `initialize`, `thread/list` and `thread/delete` (`scripts/app-server.ts`). The app-server schema that codex-cli 0.173.0 generates also has thread attachments, `thread/attachment/list`, `thread/attachmentOwner/list` and `thread/attachment/updated`, with owners that may be threads without their own user messages, which the adapter never reads. So a thread attached to a repository's thread but working elsewhere, or attached through that newer relation, can be missing from the review artifact, and whether `thread/delete` reaches it is not recorded.

A follow-up from the REFRESH fact fixes that landed on backpack `main` at `927c5cc0c` on 2 December 2026, checked against the skill text that day.

## Boundary

The inventory and review artifact in `ki-env-housekeeping`'s [`chatgpt` runtime reference](../../../skills/environment/ki-env-housekeeping/references/standard-runtime-chatgpt.md), its adapter and fixtures, and the next REFRESH's source checks. Deletion stays exactly as approved per candidate.

## Discussion

### ATTACHED-SCOPE: Which attached threads must the inventory show?

- a) First establish from OpenAI's app-server reference and Codex 0.173.0's source which relations `thread/delete` follows and which threads `thread/list` with `cwd` leaves out; then list every thread a candidate's deletion reaches, whatever its `cwd`, and record attachment counts without payloads. Recommended, medium confidence: the review exists to show a deletion's whole reach, and the attachment methods are new enough that what they mean for deletion is not yet documented.
- b) Leave the inventory as it is and add the attachment relation to REFRESH's watch list until OpenAI documents it.

### Long project path slug

`ki-env-housekeeping`'s `claude` runtime reference finds the right project directory for a repository whose path gives a slug longer than 200 characters.

The fact fix (`331dadf51`) taught the checker Claude Code's slug: every character other than an ASCII letter or digit becomes `-` (`projectSlug` in `scripts/rubric/contexts/housekeeping.ts` line 172). The skill's own sources say what it still misses: "A project path whose slug exceeds 200 characters: Claude Code shortens it and adds a hash the checker does not reproduce" (`references/sources.md`, Watching). The hash is not documented, and a plain search of the installed 2.1.331 program did not find it. For such a repository the checker looks in a directory that does not exist and reports no memory, or misses obsolete sessions.

A follow-up from the REFRESH fact fixes that landed on backpack `main` at `927c5cc0c` on 2 December 2026, checked against the skill text that day.

**Boundary.** How `ki-env-housekeeping`'s [`claude` native-memory reference](../../../skills/environment/ki-env-housekeeping/references/standard-runtime-claude-memory.md) resolves a repository's project directory and memory directory, with its tests. The `CLAUDE_CODE_PROJECT_DIR_NAME` and `autoMemoryDirectory` overrides stay as they are.

#### LONG-SLUG: How should the checker find a shortened, hashed directory?

- a) Where the plain slug exceeds 200 characters, match on the shortened prefix and confirm the directory by the `cwd` its transcripts record, never by guessing the hash; report the case as unresolved where no transcript confirms it. Recommended, medium confidence: it needs no undocumented algorithm, and transcripts already carry the working directory.
- b) Reproduce Claude Code's hash from its source, rechecked at each REFRESH.
- c) Leave it on the watch list, since such paths are rare.

### Merged in

KI-HARNESS-GOV-285 was cancelled as merged into this record on 27 December 2026, in the consolidation pass of cairn.apex change 10, step 2, as parts of one piece of work. Each topic above carries its goal, context, boundary and open questions.
