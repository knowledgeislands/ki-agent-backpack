---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-27T18:10:00Z
ki-status: in force
---

# Agent-session acquisition standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Selection](#41-selection)
  - [4.2 Source and capture](#42-source-and-capture)
  - [4.3 Runtime binding: Claude session reads](#43-runtime-binding-claude-session-reads)
  - [4.4 Verification and disposition](#44-verification-and-disposition)

## 1. Introduction

How a Claude or Codex agent session is acquired whole, as an owner-selected exception, under [the common acquisition standard](standard-acquisition.md). It is an exception because ordinary learning is carried forward by durable repository guidance and reviewed knowledge ([4.1](#41-selection)); a whole session is captured only for a named need for source evidence. Read the common standard first: this one adds only what is specific to Claude and Codex sessions. The sources are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

Full-session capture of agent sessions.

### 2.1 In scope

- Selecting a session for full-session import, as an exception.
- Reading a selected session directly and read-only from the agent host's own session files, and preserving it faithfully.
- Verifying the capture and recording its disposition.

[Back to contents](#contents)

### 2.2 Out of scope

- Scope, fidelity, verification, dispatch and receiver-local triage in general: [the common acquisition standard](standard-acquisition.md).
- Local memory and storage hygiene, content-minimised inventory and cleanup: [`ki-env-housekeeping`](../../../environment/ki-env-housekeeping/SKILL.md), in its Claude and ChatGPT runtime references.
- Readable chat conversations, as against agent sessions: the [`chatgpt` provider reference](standard-provider-chatgpt.md).
- Executable importers: their owning repositories.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Full-session import** | Capturing a complete agent session for a named need for source evidence, explicitly selected by the owner or an authorised receiving work; an exception, never routine. **Standard:** this one, [4.1](#41-selection) |
| **Session source** | The agent host's own session files, read directly and read-only to establish session identity and provenance and to read a selected payload; reading writes no capture. **Standard:** this one, [4.2](#42-source-and-capture) |
| **Checkpoint** | Source-change evidence, such as a file's size, modification time or hash, never a capture, harvest or retirement receipt. **Standard:** this one, [4.2](#42-source-and-capture) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 Selection

Use durable repository guidance and reviewed knowledge to carry ordinary learning forward. Full-session import is an exception for a named need for source evidence, explicitly selected by the owner or an authorised receiving work. Do not routinely bulk-import agent history, infer capture authority from an inventory, or mine unselected sessions for possible work. Select one physical repository and the exact sessions or bounded source scope, then establish the receiver, the required coverage and any missing descendants or attachments before capture.

[Back to contents](#contents)

### 4.2 Source and capture

Read the session files directly and read-only, in the narrowest folder that holds the selected sessions, at the locations [`ki-env-housekeeping`](../../../environment/ki-env-housekeeping/SKILL.md)'s runtime references name, comparing the runtimes as follows: for Claude Code, `~/.claude/projects/<selected-project-slug>/`, never the whole `~/.claude/projects/` tree; for Claude Desktop and Cowork, `~/Library/Application Support/Claude/local-agent-mode-sessions/<account>/<workspace>/`, never the whole application-support folder; for VSCode, `~/Library/Application Support/Code/User/workspaceStorage/<id>/chatSessions/`, other editors being out of scope and an absent path reported unavailable; for Codex, the selected Codex home's session files, identified by that skill's exact-repository thread inventory; and for ChatGPT, whose app's local store has no documented location, nothing: it is reported unavailable and never searched for.

Every read keeps these bounds:

- Never write, move, rename or delete a session file, and never decrypt a private format.
- Never read `claude_desktop_config.json` or any other configuration file; read session files only.
- Keep to the selected sessions and the authorised date window. Apply the window by the timestamps inside each transcript; a file's modification time serves only as a prefilter.
- One session id yields one capture.
- Mask any secret or credential a session carries, both in a capture and in anything quoted back.
- File listings establish identity and provenance; they are not faithful transcript exports.
- A checkpoint is source-change evidence, never a capture, harvest or retirement receipt.

For an authorised full-session exception, read the selected complete payload through a proven provider route.

- Preserve the selected scope faithfully under the common acquisition contract; do not silently substitute a preview, a digest, another provider or an unrelated repository.
- Include required descendants and material assets where the selected provider contract requires them, or retain an explicit incomplete obligation.
- Unavailable or unreadable source stays unavailable; it is not an empty successful capture.

Reading a session file writes no capture package or KI checkpoint.

- Executable importers live in their owning repository, none in the backpack: establish the current supported adapter and coverage before advertising or invoking it.
- Where no complete route is proven, report the limitation rather than inventing an importer or weakening the promised scope.

[Back to contents](#contents)

### 4.3 Runtime binding: Claude session reads

For Claude Code, a session lives in the selected project's folder, `~/.claude/projects/<selected-project-slug>/`, as two parts named by its session id: the transcript `<id>.jsonl` and its sibling folder `<id>/`, which holds `subagents/` and `tool-results/`. Large tool outputs live only in that folder. The faithful whole-session payload is the transcript together with that folder; the transcript alone, a preview, a summary or part of either is not a complete session. Establish the current layout and completeness before capture, as [the sources file](sources.md) records it.

[Back to contents](#contents)

### 4.4 Verification and disposition

Verify the receiving capture against the selected source and its required originals before claiming completion. The receiving repository records its triage disposition in the capture package under the common receiver-local rule. Source retention, successful acquisition and harvesting are distinct facts. Acquisition, a source checkpoint or a no-residual-knowledge disposition never grants archive, deletion or cleanup authority; any such operation must pass its own separately authorised housekeeping or retirement procedure.

[Back to contents](#contents)
