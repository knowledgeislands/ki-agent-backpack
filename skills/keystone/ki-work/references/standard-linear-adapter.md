---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-27T09:27:06Z
ki-status: in force
---

# Linear adapter standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Configuration and local inspection](#41-configuration-and-local-inspection)
  - [4.2 Lifecycle, migration, and retention](#42-lifecycle-migration-and-retention)
  - [4.3 Timestamp projection](#43-timestamp-projection)
  - [4.4 Execution boundary](#44-execution-boundary)
  - [4.5 Operating the adapter](#45-operating-the-adapter)
- [5. Reference](#5-reference)
  - [5.1 Example configuration](#51-example-configuration)

## 1. Introduction

The contract of the `linear` adapter, the Work guild's one remote-tracker adapter beside the local roadmap adapter: how a repository selects Linear for its forward work, what its Issues carry, and where the adapter stops, its remote execution failing closed. The outside sources behind it are in the [sources file](sources.md).

Section 5 holds the example configuration that [4.1](#41-configuration-and-local-inspection) points to, and adds no rule.

[Back to contents](#contents)

## 2. Scope

How a repository uses Linear as its forward-work adapter.

### 2.1 In scope

- The adapter's configuration and what the local rubric inspects.
- A Linear Issue as the remote record: its lifecycle, team moves and retention.
- How provider timestamps are projected.
- The execution boundary.
- What the `ki-work` modes do and never do for the adapter.

[Back to contents](#contents)

### 2.2 Out of scope

- Choosing an adapter, and the adapter contract every adapter shares: the [change-management adapter standard](standard-change-management-adapters.md).
- The local record lifecycle: [`ki-work-roadmap`](../../../work/ki-work-roadmap/SKILL.md).
- Remote execution: not implemented; this adapter performs no remote reads or writes.
- A GitHub Issues adapter: none exists; one is spun out of this adapter only when a repository needs it.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Current locator** | A team-scoped Issue identifier such as `ENG-123`, which a team move changes; not a durable cross-team identity. **Standard:** this one, [4.1](#41-configuration-and-local-inspection) |
| **Team move** | Moving an Issue to another team: an authority-gated migration stop, not a normal lifecycle transition. **Standard:** this one, [4.2](#42-lifecycle-migration-and-retention) |

[Back to contents](#contents)

## 4. Rules

Configuration first, then the remote record's lifecycle, its timestamps and the execution boundary.

### 4.1 Configuration and local inspection

Select the adapter, name one current Linear team locator, and make the repository's lifecycle metadata decision inspectable locally.

The configuration has the shape that [5.1](#51-example-configuration) shows. The adapter's keys sit in `[skills.ki-work]` beside `adapter`, each prefixed `linear_`, and its lifecycle mapping is the data map `[skills.ki-work.linear_lifecycle]`, whose keys are lifecycle states.

The configuration's keys mean this:

- `linear_team` is a configured current locator prefix. The locator is not durable cross-team identity: a team move produces a new identifier and URL, while old locators remain searchable aliases. Claim no UUID persistence through a move without official proof.
- The `linear_lifecycle` table names exact remote workflow values for queue, readiness, review, and done.
- `linear_metadata_owner` names the authority that resolves mapping conflicts.
- `linear_dependencies` and `linear_hierarchy` are separate non-empty mappings and must never silently be treated as interchangeable.

The local rubric checks only declaration shape; it does not contact Linear or prove the remote workflow matches it.

[Back to contents](#contents)

### 4.2 Lifecycle, migration, and retention

A Linear Issue is the remote record. Its description and comments are the intended locations for plan, delivery, and review evidence. Never infer human acceptance from a workflow state name alone. Completion maps to the declared `done` value.

A team move is an authority-gated migration stop, not a normal lifecycle transition. Before any future authorised operation, a remote executor must re-resolve the current locator, team, workflow mapping, retained aliases, and fields that Linear may remap or clear, then obtain fresh authority for the new write set. This adapter performs none of those reads or writes.

Linear archives closed inactive Issues automatically; it has no manual archive action. Deletion is distinct, recoverable only for Linear's documented retention period, and is not a KI prune operation. This adapter defines no archive, delete, or prune action.

[Back to contents](#contents)

### 4.3 Timestamp projection

The adapter projects Linear's provider-native Issue creation and update timestamps as portable `created_at` and `updated_at` values. It does not duplicate them into the Issue description or comments or treat a KI read as a provider update. The executor must return the post-write provider timestamp with its opaque snapshot evidence rather than manufacture a local timestamp.

[Back to contents](#contents)

### 4.4 Execution boundary

Remote discovery, authentication, stale-read checks, conflict handling, and every mutation fail closed. A future executor must re-read each Issue immediately before an approved write and stop on changed workflow metadata, concurrent human updates, missing permissions, uncertain current locator/team, or moved-field uncertainty.

[Back to contents](#contents)

### 4.5 Operating the adapter

The adapter configures and explains one Linear team's Issues as a future forward-work adapter. It does not mirror Issues to a local tracker, resolve remote work for a process, or make remote writes. No remote executor is implemented, so a shared process selecting this adapter stops rather than guessing a local path or Linear operation.

`ENG-123` is a **current team-scoped locator**, not durable cross-team identity: a team move creates a new identifier and URL, so retain the old locator as alias evidence and re-resolve the current locator, team, workflow mapping and affected fields before any future operation. Make no UUID persistence claim without official evidence.

Each `ki-work` mode keeps to this boundary for the adapter:

- **AUDIT** verifies the declared team locator, required lifecycle mapping, and rejects undeclared keys. It cannot confirm remote team identity, current issue locator, workflow configuration, permissions, or field preservation after a move; AUDIT never calls Linear.
- **CONFORM** has no remote operation and proposes no remote mutation. It never creates, edits, moves, closes, archives, or deletes a Linear Issue.
- **EDUCATE** explains the configuration, workflow mapping, mutable-locator migration stop, archive/delete semantics, and no-remote-execution boundary. Do not route a shared process through Linear until an authorised remote resolver and executor exist.
- **REFRESH** re-fetches every primary source in [the Linear sources](sources.md#213-linear-documentation) when Linear changes team locators, move, workflow, archive/delete, permissions, or API semantics, or when the common lifecycle gains a state that cannot be mapped without ambiguity.

[Back to contents](#contents)

## 5. Reference

The example [4.1](#41-configuration-and-local-inspection) points to. It adds no rule.

### 5.1 Example configuration

The adapter selection and its table:

```toml
[skills.ki-work]
adapter = "linear"
linear_team = "ENG"
linear_metadata_owner = "team-workflow-owner"
linear_dependencies = "documented Linear relation mapping"
linear_hierarchy = "documented Linear parent/sub-issue mapping"

[skills.ki-work.linear_lifecycle]
queue = "Backlog"
ready = "Todo"
review = "In Review"
done = "Done"
```

[Back to contents](#contents)
