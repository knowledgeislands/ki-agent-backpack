---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-09T00:12:46Z
ki-status: in force
---

# Readiness procedure

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Identity and timestamps](#41-identity-and-timestamps)
  - [4.2 Shaping to Ready](#42-shaping-to-ready)
  - [4.3 The Ready decision](#43-the-ready-decision)
  - [4.4 What planning never does](#44-what-planning-never-does)

## 1. Introduction

The procedure `ki-work plan` follows to shape a selected Now or Next record until it is ready to pull into a work package, and the one definition of that test. The kind and boundaries live in [the mode](mode-plan.md). The sources behind these rules are in the [sources file](sources.md).

In plain terms, planning takes a record that has already been chosen for Now or Next and shapes it until a person could start on it: the record states a confirmed delivery boundary, checkable acceptance and its dependencies, and has a Pull section saying what the first change document of its work package needs. The owner then approves it, and only that approval makes it Ready. Planning stops there, and never captures, queues, pulls, delivers or closes a record, which are other skills' work.

[Back to contents](#contents)

## 2. Scope

How a selected record is shaped and made ready to pull.

### 2.1 In scope

- Resolving the record's identity and keeping its timestamps.
- The ready-to-pull test, the record's Pull section, and replanning.
- The Ready decision and its approval.

[Back to contents](#contents)

### 2.2 Out of scope

- Capture, adoption and selection: [the next-work procedure](standard-next-work.md).
- The pull itself: `ki-work-package`'s [pull](../../../work/ki-work-package/references/standard-work-package.md#the-pull).
- Delivery: [the implementation procedure](standard-implementation.md).
- Closure, cancellation and pruning: [the acceptance procedure](standard-acceptance.md).
- Durable delegation packets: [`ki-delegation`](../../../agentic-ecosystems/ki-delegation/SKILL.md).

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Ready to pull** | A roadmap record holds enough for its keeper to write the first change document of the work package it is pulled into from the record alone and start the first step this week. **Standard:** this one, [4.2](#ready-to-pull) |
| **Ready** | The status a `draft` record reaches once it is ready to pull and explicitly approved, set atomically for every named record. **Standard:** this one, [4.2](#42-shaping-to-ready) |
| **Replan** | Changing an approved Pull section: a ready record returns to `draft` under renewed approval. In-progress work is replanned in its package's change documents. **Standard:** this one, [4.2](#42-shaping-to-ready) |

[Back to contents](#contents)

## 4. Rules

The steps run in order: identity first, then shaping, then the Ready decision.

### 4.1 Identity and timestamps

`ki-work plan` resolves only an already-published identifier. It never allocates or reserves a new one. Re-resolve the named record and its source revision immediately before mutation; stop and reload if either changed after inspection.

For every shaped local record:

- preserve `ki-created-at` and advance `ki-updated-at` to the later of the current UTC second or one second after its observed value;
- compare the observed source revision immediately before publication, and refuse absent or malformed timestamps or any source drift, so that a record changed by someone else after it was read is not overwritten.

Read-only planning does not advance timestamps; remote adapters project provider-native values.

[Back to contents](#contents)

### 4.2 Shaping to Ready

`ki-work plan <work>...` operates only records that `ki-work next` has selected into `now` or `next`.

1. Run the base selection audit, then read the configured adapter literal and its required owner table. `roadmap` uses a fresh record in `docs/roadmap/items/`, in either shape. Do not infer the adapter from repository shape. `linear` fails closed before reads or writes because remote process execution is not implemented.

2. Require a `draft` status, confirmed delivery boundary, understood dependencies, and a checkable acceptance. Refuse what is not yet shapeable:
   - `ki-status: triage`: capture is not adoption, and only adopted Now or Next work may become Ready;
   - `ki-size: xl`: XL work is split before adoption under the work-item format's [priority and size](../../../work/ki-work-roadmap/references/standard-work-item-format.md#43-priority-and-size), so an adopted XL record goes back to `ki-work next` to be split.

   A held record is shaped only after release.

3. <a id="ready-to-pull"></a>Shape the record until it is **ready to pull**, as the owner set on 2 December 2026: its keeper could write the first change document of the work package it is pulled into from the record alone and start the first step this week. This is the one definition of the test; `ki-work-roadmap` and `ki-work-package` refer to it.

   Write the record's `## Pull` section after Boundary under the work-item format's [detail by stage](../../../work/ki-work-roadmap/references/standard-work-item-format.md#4134-next-or-now--draft-to-ready), with these parts:

   - Approach: the intended approach in a paragraph.
   - Acceptance: a checkable outcome the owner will recognise.
   - Dependencies: each satisfied or named with what releases it.
   - Open questions: each with its options, or None, none blocking the first step.
   - Repositories: each repository it writes.
   - Package: an existing package or a new one under a named parent, and its keeper.

   Size stays `s`, `m` or `l`; an `l` usually takes its own package. The record gains no plan and no progress: Steps, Files touched, Verify and the like belong to the package's change documents, never the record. A Project takes no test of its own: only its records are pulled.

4. Re-audit, stop for review, and atomically set every named record to `ready` only after explicit approval.

   When an approved Pull section must change, replan: return the ready record to `draft` and rework the section under renewed approval; in-progress work is replanned in its package's change documents.

   Commit that state with the coherent planning change; do not require a standalone lifecycle commit. When capture, shaping, and approval occur in one coherent operation, the item's first committed form may already be `ready`.

[Back to contents](#contents)

### 4.3 The Ready decision

At the Ready decision, use the runtime's structured ask-user-questions interface when available. Include the canonical item link, the package it will be pulled into, its acceptance, any unresolved concern, and the consequence of approval in the question. Put an evidence-backed recommendation first among selectable responses and briefly explain it; recommend keeping the item in draft when readiness is uncertain. If the interface cannot render the item link, give a clickable link in adjacent prose; if it has no question tool, ask in prose with the same context. A preselected response never counts as approval.

[Back to contents](#contents)

### 4.4 What planning never does

`ki-work plan` never captures a new record, changes queue position, pulls a record, begins delivery, or records closure. `ki-work next` owns capture and adoption; the package's holder owns the pull, `ready` → `in-progress`, under `ki-work-package`; `ki-work implement` owns `in-progress` → `awaiting-review`; `ki-work accept` owns delivery `awaiting-review` → `done`, cancellation, and explicit pruning.

[Back to contents](#contents)
