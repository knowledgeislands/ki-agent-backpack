---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-09T00:08:56Z
ki-status: in force
---

# Implementation procedure

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Preflight](#41-preflight)
  - [4.2 One pulled record](#42-one-pulled-record)
  - [4.3 Execute the approved plan](#43-execute-the-approved-plan)
  - [4.4 Verify and prepare review](#44-verify-and-prepare-review)
  - [4.5 Window authority](#45-window-authority)
  - [4.6 Controlled preflight model](#46-controlled-preflight-model)
- [5. Reference](#5-reference)
  - [5.1 The review packet's headings](#51-the-review-packets-headings)
  - [5.2 The preflight model script](#52-the-preflight-model-script)

## 1. Introduction

This is the on-demand procedure for `ki-work implement`: delivering one pulled record's work, through its work package, to review. A roadmap record carries no plan; the package's change documents carry the plan and its progress, as the owner set on 2 December 2026. The kind, boundary, and relationship map live in [the mode](mode-implement.md). The sources behind these rules are in the [sources file](sources.md).

In plain terms, the procedure takes one record that has been pulled, that is, started by being taken into a standing work package, and carries its approved plan out. Preflight first confirms that the record, its package and its plan are what they should be, and the pull recorded the commit the work started from, the baseline, as evidence of where it began. The steps of the package's change document are then followed in order, with delegation only where the plan or an explicit authority record allows it. Verification checks the result against the record's acceptance, and the record goes to review with a review packet. Delivery stops there, because human review, closure and pruning belong to `ki-work accept`. Where a step needs authority the plan does not give, the work stops rather than infers it. Section 5 holds the review packet's headings and the preflight model script that [4.4](#44-verify-and-prepare-review) and [4.6](#46-controlled-preflight-model) point to. It adds no rule.

[Back to contents](#contents)

## 2. Scope

How one pulled record's work is delivered and brought to review.

### 2.1 In scope

- Preflight before any lifecycle change.
- The pulled record and its immutable baseline.
- Executing the approved plan, delegation included.
- Verification and the review packet.
- An unattended window's authority to start delivery.
- The controlled preflight model.

[Back to contents](#contents)

### 2.2 Out of scope

- Selection: [the next-work procedure](standard-next-work.md).
- Readiness: [the readiness procedure](standard-plan-lifecycle.md).
- The pull, which starts the work: `ki-work-package`'s [pull](../../../work/ki-work-package/references/standard-work-package.md#the-pull).
- Human review, closure and pruning: [the acceptance procedure](standard-acceptance.md).
- The review packet's schema: `ki-work-roadmap`'s work-item format.
- Delegation packets and background runs: [`ki-delegation`](../../../agentic-ecosystems/ki-delegation/SKILL.md).

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Baseline** | The full current `HEAD` commit ID the pull records in `ki-baseline-ref`, the immutable starting evidence. **Standard:** this one, [4.2](#42-one-pulled-record) |
| **Review packet** | The six `###` headings under a roadmap record's `## Review`, in fixed order, that bring delivered work to review. **Standard:** `ki-work-roadmap`'s [work-item format](../../../work/ki-work-roadmap/references/standard-work-item-format.md#4136-awaiting-review) |

[Back to contents](#contents)

## 4. Rules

The steps run in order; 4.5 and 4.6 hold what applies around them.

### 4.1 Preflight

1. Resolve the physical git root and the selected adapter through `ki-work`; never infer an adapter from filesystem shape.
2. Stop before execution if the adapter is unresolved or remote: remote discovery, authentication, stale-read checks, and every write remain unavailable.
3. Resolve exactly one canonical record through the selected local adapter. For the roadmap adapter, it is one regular work-item file in `docs/roadmap/items/`.
4. Confirm that the item is `in-progress`, pulled into a standing work package that names it in `ki-records` and holds it as its `ki-assignee`, `work/<id>`; that the package's change document carries an approved, bounded plan for it ending in its acceptance; that its dependencies are satisfied; and that it passed `ki-work next`'s [start gate](standard-next-work.md#444-the-two-gates) at the pull.
5. Confirm the repository's applicable read-only gates are clean before changing lifecycle state.
6. Read the item boundary, locked decisions, escalation points, delegation instruction, and stop conditions.

Stop if any precondition is missing or ambiguous.

Do not select another candidate, promote a horizon, pull a record, invent plan detail, or treat a recap as approval.

[Back to contents](#contents)

### 4.2 One pulled record

1. The pull starts the work, under `ki-work-package`'s [pull](../../../work/ki-work-package/references/standard-work-package.md#the-pull): the record is already `in-progress` at `now`, its `ki-baseline-ref` the full `HEAD` commit ID recorded then, and its `ki-assignee` the package. Confirm that baseline; never take a record out of `ready` here. A `ready` record not yet pulled goes to the pull first.
2. A held in-progress record resumes only after `ki-work next` releases it.
3. The record's body stays as it was pulled. Nothing keeps it in step with the package: the plan, its steps and their progress live in the change document, and anything useful may be reflected back into the record's `Discussion`, never as a plan or a progress list.

The baseline describes the starting evidence; it is not a substitute for verification.

[Back to contents](#contents)

### 4.3 Execute the approved plan

Follow the steps of the package's change document for this record in order, marking them there, and preserve the record's boundary.

Use runtime subagents only when the plan explicitly calls for delegation, or when an explicit authority record permits it. Delegation never supplies that authority.

In territory or Project coordinating work under [`ki-coordination`](../../../work/ki-coordination/SKILL.md), every implementation unit goes to a detached background run under `ki-delegation`. An in-session subagent does not satisfy that boundary. The coordinator keeps the owner's conversation available, sequences dependencies, resolves escalations and receives the verified delivery. A background run implementing one record may use bounded runtime subagents within the approved plan or explicit authority; it retains integration and final verification of that record.

Apply `ki-delegation`'s suitability test and create or confirm a durable delegation packet where that contract requires one before spawning. Every delegated unit must retain the packet's inputs, bounded file or system scope, authority, isolation, locked decisions, escalation boundary, definition of done, verification gate, return contract, and checkpoint.

Use the runtime's available sandbox, tool, permission, context, or worktree controls to enforce the packet as narrowly as practical. Conversational bounded work and a background run may continue locally or serially where further delegation is unsuitable. A coordinating session still dispatches its unit; if detached execution is unavailable or unsafe, it reports the blocker instead of doing the unit in-session.

Review and integrate every result before the next dependent unit.

Stop rather than infer authority when scope must expand, a decision is escalated, verification fails, external coordination is needed, or an irreversible action is proposed.

For each local lifecycle or semantic record mutation:

- preserve `ki-created-at` and advance `ki-updated-at` to the later of the current UTC second or one second after its observed value;
- compare the observed source revision immediately before publication and stop on source drift, absent or malformed timestamps.

Verification-only reads do not advance timestamps; remote adapters project provider-native values.

[Back to contents](#contents)

### 4.4 Verify and prepare review

Run the verification the change document's steps name, and check the outcome against the Acceptance in the record's Pull section, after integration; inspect the actual results.

For a roadmap record, insert `## Review` immediately before `## Discussion`, with the six exact `###` headings of the review packet, in the order [5.1](#51-the-review-packets-headings) gives. The roadmap work-item format owns this schema; do not create a parallel version.

Set the record to `awaiting-review` only when the change document's steps for it are done, all required checks pass, the approved scope has held, required delegation is authorised and integrated, and the canonical review packet is complete. Add the packet under `## Review` in the canonical roadmap item only when the resolved local adapter uses that record shape.

Then stop.

`ki-work accept` owns human review, terminal closure, retention, and explicit pruning.

[Back to contents](#contents)

### 4.5 Window authority

An unattended window's recorded grant, under `ki-coordination`, may authorise a named record of a frozen wave to enter this procedure only when it expressly grants that delivery.

It never makes a vague plan executable, and it does not make closure automatic unless the grant names closure for that wave, under `ki-work accept`.

[Back to contents](#contents)

### 4.6 Controlled preflight model

The procedure's stops and transitions are modelled by a pure no-write preflight script, so they can be checked without resolving a live adapter, editing a record, running a command or contacting a remote system. [5.2](#52-the-preflight-model-script) names the script and what its fixtures cover.

[Back to contents](#contents)

## 5. Reference

Precise detail the rules in section 4 point to. It adds no rule.

### 5.1 The review packet's headings

The six `###` headings under a roadmap record's `## Review`, in this order:

1. `Delivered` — approved boundary and exclusions, with immutable baseline and resulting evidence.
2. `Change Summary` — concrete changed files, material decisions, and approved deviations.
3. `Verification` — exact gates and outcomes.
4. `Outstanding concerns` — unresolved, unchecked, or failing issues, or an explicit none.
5. `Post-change review` — a fresh assessment of goal, scope, regression risk, and acceptance readiness.
6. `Mini recap` — item-scoped delivery, verification, concerns, and proposed learning routes without automatic promotion.

### 5.2 The preflight model script

`scripts/internal/implementation-cycle.ts` exposes a pure no-write preflight model. Its focused fixtures cover selected-adapter resolution, the remote stop, one canonical record pulled into its package, its immutable baseline, the `in-progress` → `awaiting-review` transition, the change document's completed steps, scope and gate stops, delegated-work authority, verification, and the exact acceptance handoff headings. It does not resolve a live adapter, edit a record, run a command, or contact a remote system.

[Back to contents](#contents)
