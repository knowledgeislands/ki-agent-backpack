---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2027-01-01T00:40:00Z
ki-status: in force
---

# Runtime housekeeping standard: `chatgpt`

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Runtime binding](#41-runtime-binding)
    - [4.1.1 What this reference owns](#411-what-this-reference-owns)
    - [4.1.2 The ChatGPT local store](#412-the-chatgpt-local-store)
    - [4.1.3 Codex memory and sessions](#413-codex-memory-and-sessions)
    - [4.1.4 Repository identity](#414-repository-identity)
    - [4.1.5 Inventory](#415-inventory)
    - [4.1.6 Deletion](#416-deletion)
    - [4.1.7 Interface maturity](#417-interface-maturity)
    - [4.1.8 Off-ramps](#418-off-ramps)
- [5. Reference](#5-reference)
  - [5.1 Runtime binding](#51-runtime-binding)
    - [5.1.1 Protocol names](#511-protocol-names)
    - [5.1.2 Confirmation phrase](#512-confirmation-phrase)

## 1. Introduction

The `chatgpt` delta to the session-source and deletion rules every agent host shares in [the housekeeping standard](standard-housekeeping.md): exact physical-repository session selection, a content-minimised review artifact and fail-closed permanent deletion.

Deleting a `codex` thread is permanent, and the experimental interface has no transaction across threads. A person therefore reviews exactly what would go, as thread identifiers and metadata with no content, and nothing is deleted unless every check matches that review (4.1.6): a mismatch found in validation deletes nothing. The sources behind it are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

This standard governs explicit cleanup of persisted `codex` threads for one selected physical repository.

### 2.1 In scope

- Active and archived thread inventory.
- Spawned-descendant impact.
- A review artifact.
- Stale-selection refusal.
- Permanent deletion.

[Back to contents](#contents)

### 2.2 Out of scope

- Automatic retention.
- Transcript inspection.
- Unsupported storage.
- Background terminals.
- Caches.
- Memories: [the `codex` local-memory standard](standard-runtime-chatgpt-memory.md).
- Recurring repository maintenance.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Physical repository** | The selected repository's Git root at its canonical real path; worktrees are distinct physical repositories. **Standard:** this one, [4.1.4](#414-repository-identity) |
| **Review artifact** | The schema-v1 inventory the adapter emits for review, holding thread identifiers and metadata but no content. **Standard:** this one, [4.1.5](#415-inventory) |
| **Descendant** | A thread spawned from a root thread, found through the experimental `ancestorThreadId` filter and deleted with its root. **Standard:** this one, [4.1.6](#416-deletion) |

[Back to contents](#contents)

## 4. Rules

The family's delta sits under its Runtime binding heading, as `ki-skills`' [guilds standard](../../../keystone/ki-skills/references/standard-guilds.md#45-how-a-lead-discloses-its-guild) sets. Its mechanical criteria apply only where the repository's `supported_runtimes` names `chatgpt-codex`, and are otherwise not applicable.

### 4.1 Runtime binding

What this reference owns, the opaque local store, Codex memory and sessions, then exact session selection, inventory, deletion and the interface's maturity, and where the work goes next.

#### 4.1.1 What this reference owns

This reference is the ChatGPT-family home for the distinct ChatGPT and Codex state surfaces, whose stores and controls stay separate. It adds the ChatGPT and Codex surfaces and controls to the rules every agent host shares in [the housekeeping standard](standard-housekeeping.md). [The Codex memory standard](standard-runtime-chatgpt-memory.md) governs the repository-first memory decision; [4.1.4 to 4.1.7](#414-repository-identity) governs exact physical-repository session selection and permanent-deletion safeguards.

Use the provider-neutral lifecycle: **acquire → verify → stage → harvest → durable knowledge**. Archiving a ChatGPT conversation follows a verified capture and deleting one follows an approved deletion list, under [`ki-acquire`'s source-retirement rule](../../../keystone/ki-acquire/references/standard-provider-chatgpt.md#415-source-retirement); deleting a Codex thread follows [4.1.6](#416-deletion).

#### 4.1.2 The ChatGPT local store

The ChatGPT app's local store has no documented location, so this reference reports it **unavailable** and never searches the filesystem for it. Its `*.data` records are opaque in any case: they never stand in for decoded conversation content, and nothing here writes KI state, changes the ChatGPT store, decrypts a private format, archives or deletes a source session.

Repository staging records the opaque source locator, timestamp, byte count and hash but does not commit the opaque payload bytes by default: they hold no readable knowledge and stay permanently recoverable from Git after a later deletion. Retain them only outside Git, in an explicitly approved source store, when the receiver has a justified need. A ChatGPT capture has no executable importer; the receiving repository's ChatGPT capture route owns repository-context staging of a capture.

[`ki-acquire`'s ChatGPT provider reference](../../../keystone/ki-acquire/references/standard-provider-chatgpt.md) owns readable project routing, complete-conversation fidelity, incremental content versions, receiver staging and later retirement evidence. Opaque records may support its identity and change-detection layer, never substitute for readable content.

#### 4.1.3 Codex memory and sessions

Codex local memory is off by default, but every declaring repository must explicitly set `auto_memory = "disabled" | "transition" | "enabled"` in its `[skills.ki-env-housekeeping]` table, as the shared key or the `chatgpt_auto_memory` override on the same table, under the lead's [native-memory policy](standard-housekeeping.md#41-native-memory-policy). Unset is **FAIL**; transition and retained memory under disabled policy are **WARN**. Enabled requires express human approval and a trusted project-scoped opt-in. The store is shared under the selected Codex home, not isolated by repository. Never create empty memory files, delete existing memories, or change chezmoi-managed user settings as a checker repair. [The Codex memory standard](standard-runtime-chatgpt-memory.md) holds the rest.

For Codex session capture, use [`ki-acquire`](../../../keystone/ki-acquire/SKILL.md)'s agent-session acquisition guidance; the lead's [session-source rule](standard-housekeeping.md#43-session-sources) applies. This skill retains exact-repository, content-minimised inventory and separately reviewed deletion through the experimental app-server adapter in `scripts/app-server.ts`. Read [the Codex AUDIT procedure](mode-audit.md) before inventory and [the Codex CONFORM procedure](mode-conform.md) before deletion.

#### 4.1.4 Repository identity

Resolve the selected repository to its physical Git root and canonical real path before starting app-server. Pass that exact path to separate active and archived `thread/list` queries. A thread matches only when its returned `cwd` equals that exact path byte-for-byte.

Parent, child, missing, null, relative, and symlink-alias working directories do not match. Worktrees remain distinct physical repositories for housekeeping purposes.

#### 4.1.5 Inventory

The adapter initializes app-server with its experimental API enabled, because complete impact review uses the experimental filter that finds a thread's spawned descendants (the names are in [5.1.1](#511-protocol-names)). It pages every active and archived result and pages descendants for each candidate. The queries are set so that none is missed:

- The root queries pass every source kind the installed protocol schema lists and an empty model-provider list. [OpenAI's app-server reference](https://learn.chatgpt.com/docs/app-server) says an omitted source-kind list lists only `cli` and `vscode` threads and an omitted model-provider list only the configured provider.
- Descendant queries leave both out, since a relationship filter already includes every source and provider.
- The protocol fingerprint records these filters.

The review artifact contains only:

- schema and protocol fingerprint;
- installed Codex version and generation time;
- selected physical repository;
- each root thread ID, archive state, creation and update timestamps, runtime status type, and complete descendant IDs.

It excludes preview, name, turns, items, transcript content, messages, commands, tool calls, and credentials. A candidate that appears as another candidate's descendant is not repeated as a root.

#### 4.1.6 Deletion

Deletion is permanent and also removes spawned descendants. CONFORM requires:

1. a parseable schema-v1 review artifact;
2. one or more exact root IDs present in that artifact;
3. the selected physical repository matching the artifact;
4. the installed Codex version and protocol fingerprint matching the artifact;
5. a fresh active-and-archived inventory matching every selected root and its complete descendants; and
6. the exact confirmation phrase given in [5.1.2](#512-confirmation-phrase).

Validate the complete selection before the first `thread/delete` request. Reject a missing, extra, duplicate, cross-repository, archived-state-drifted, timestamp-drifted, descendant-drifted, version-drifted, or protocol-drifted selection without deleting anything.

App-server offers no multi-root transaction. Once validation succeeds, delete selected roots sequentially and report every successful root. A transport or server failure after a successful delete is a material partial-execution concern and must be reported; never retry blindly.

#### 4.1.7 Interface maturity

The `codex delete <SESSION>` CLI is the stable manual fallback for one reviewed saved session. It is not used for inventory or forced bulk deletion.

The app-server and descendant filter are experimental. The adapter therefore validates its narrow protocol shapes, records the installed version and a local protocol fingerprint, and fails closed on mismatch. Mandatory estate-wide activation remains outside this skill until separately approved rollout evidence exists.

#### 4.1.8 Off-ramps

- Durable knowledge promotion belongs to Knowledge Islands Principal's acquisition lifecycle.
- Repository staging belongs to the receiving repository's ChatGPT capture route, such as Harbour's ChatGPT operator guide in krisb/ki-cairn-harbour, under `ki-acquire`.
- Archiving or deleting a ChatGPT conversation follows [`ki-acquire`'s source-retirement rule](../../../keystone/ki-acquire/references/standard-provider-chatgpt.md#415-source-retirement); deleting a Codex thread follows [4.1.6](#416-deletion).

[Back to contents](#contents)

## 5. Reference

### 5.1 Runtime binding

The family's precise protocol and confirmation detail.

#### 5.1.1 Protocol names

The literal app-server names the inventory rules in [4.1.5](#415-inventory) use.

- `experimentalApi`: the option the adapter initializes app-server with.
- `ancestorThreadId`: the experimental filter that finds a thread's spawned descendants.
- `sourceKinds`: the thread-source filter; `modelProviders`: the model-provider filter.

#### 5.1.2 Confirmation phrase

The exact phrase CONFORM requires before any permanent deletion, [4.1.6](#416-deletion) item 6:

`PERMANENTLY_DELETE_SELECTED_CODEX_THREADS`

[Back to contents](#contents)
