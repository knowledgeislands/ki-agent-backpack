---
ki-id: KI-HARNESS-GOV-284
ki-area: GOV
title: Codex attached threads
ki-theme: foundations
ki-component: environment
ki-priority: low
ki-size: s
ki-assignee: work/ki.guilds
ki-status: triage
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-02T09:26:00Z
ki-updated-at: 2026-12-03T02:58:24Z
---

# Codex attached threads

## Goal

`ki-env-housekeeping-chatgpt`'s thread inventory accounts for Codex threads attached to another thread, so that an impact review before `thread/delete` shows everything a deletion reaches.

## Context

The fact fix (`976ce5f9e`) widened the root `thread/list` queries to every `ThreadSourceKind` and every model provider. The inventory still matches a root only by its exact `cwd` (`references/standard-codex-state.md` 4.1) and reaches descendants only through the experimental `ancestorThreadId` filter (4.2); the adapter's protocol fingerprint names only `initialize`, `thread/list` and `thread/delete` (`scripts/app-server.ts`). The app-server schema that codex-cli 0.173.0 generates also has thread attachments, `thread/attachment/list`, `thread/attachmentOwner/list` and `thread/attachment/updated`, with owners that may be threads without their own user messages, which the adapter never reads. So a thread attached to a repository's thread but working elsewhere, or attached through that newer relation, can be missing from the review artifact, and whether `thread/delete` reaches it is not recorded.

A follow-up from the REFRESH fact fixes that landed on backpack `main` at `927c5cc0c` on 2 December 2026 ([Skills-refresh proposals (20), 5.1](https://github.com/krisb/ki-cairn-store/blob/62a6efdec801257bccbd5b4546edd6847cfb59b9/work/ki/ki.guilds/20-skills-refresh-proposals.change.md#51-refresh-fact-fixes)), checked against the skill text that day.

## Boundary

The inventory and review artifact in `ki-env-housekeeping-chatgpt`'s Codex state standard, its adapter and fixtures, and the next REFRESH's source checks. Deletion stays exactly as approved per candidate.

## Discussion

### ATTACHED-SCOPE: Which attached threads must the inventory show?

- a) First establish from OpenAI's app-server reference and Codex 0.173.0's source which relations `thread/delete` follows and which threads `thread/list` with `cwd` leaves out; then list every thread a candidate's deletion reaches, whatever its `cwd`, and record attachment counts without payloads. Recommended, medium confidence: the review exists to show a deletion's whole reach, and the attachment methods are new enough that what they mean for deletion is not yet documented.
- b) Leave the inventory as it is and add the attachment relation to REFRESH's watch list until OpenAI documents it.
