---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-09T00:04:45Z
ki-status: in force
---

# Coordinating-work standard: mark, tidy and finishing

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 The mark](#41-the-mark)
  - [4.2 Noting tangents](#42-noting-tangents)
  - [4.3 Pruning the package](#43-pruning-the-package)
  - [4.4 Closing out Orca workers](#44-closing-out-orca-workers)
  - [4.5 Finishing Project work](#45-finishing-project-work)
  - [4.6 Restarting from the package](#46-restarting-from-the-package)
- [5. Reference](#5-reference)
  - [5.1 Orca close-out commands](#51-orca-close-out-commands)

## 1. Introduction

This file holds the mark, noting tangents, pruning the package, closing out Orca workers and finishing Project work. It extends [the core](standard-coordination.md). The sources behind its rules are in [the sources file](sources.md).

It says how a coordinator marks its place and closes things off. The mark is the one timestamp a package keeps for "reported up to here": the next Summary starts from it, and only the owner moves it, so the starting point of each Summary is always one the owner has chosen. At each send and each mark the coordinator also prunes its package so that it shows only what is still open, Git keeping the rest, and closes out each settled Orca worker, releasing it by default, so no finished worker is left for the owner to raise. A side topic the owner raises in passing is noted, not explored. When Project work is complete, the owner's `finish` closes it out once. Section 5 holds the Orca commands that [4.4](#44-closing-out-orca-workers) points to. It adds no rule.

[Back to contents](#contents)

## 2. Scope

The mark and the work done at it, noted tangents, pruning the package, closing out Orca workers and finishing Project work.

### 2.1 In scope

- What the mark is, who moves it, what follows it and the work done at it.
- Noting a tangent in a change document of its own.
- Pruning the package at every send and mark: the judgement, change documents and temporary output.
- Closing out each settled Orca worker: reuse, retain or release.
- The close-out that moves Project work to Finished.

[Back to contents](#contents)

### 2.2 Out of scope

- The Summary the mark starts: [reply format and banner](standard-report-forms.md).
- The tidy rules over a package's closed list: `ki-work-package`'s [work-package standard](../../ki-work-package/references/standard-work-package.md).
- Stopping an unfinished Orca worker, and every Orca worker command: Orca's own `orchestration` skill, since `ki-delegation-orca` retired.
- The decisions life cycle the mark works: [decisions and change documents](standard-decisions.md).

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Mark** | Only a timestamp, `ki-mark` in `_index.md`'s state fields, and the default start of the next Summary; each package has one, moved only by the owner. **Standard:** this one, [4.1](#41-the-mark) |
| **Noted tangent** | A side topic the owner raises in passing, recorded as one dated line in a new change document for its area and not explored unasked. **Standard:** this one, [4.2](#42-noting-tangents) |
| **Close-out of an Orca worker** | Doing exactly one of reuse, retain or release with each settled worker the work started; release is the default. **Standard:** this one, [4.4](#44-closing-out-orca-workers) |
| **Leftover** | A settled Orca worker left open, released before a mark or the Finished banner. **Standard:** this one, [4.4](#44-closing-out-orca-workers) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 The mark

The mark is only a timestamp, `ki-mark: <UTC timestamp>` in `_index.md`'s state fields, and the default start of the next [Summary](standard-report-forms.md#417-the-summary). Each package has one mark; a new mark replaces it, and Git keeps the earlier ones. The mark bounds the logbook, record transitions, background-agent reports and the change documents' entries, which carry their own timestamps.

- **Who moves it:** only the owner, with `mark`, `mark only` or `mark, status only`, or with a regroup phrase, "regroup your area for delivery", "for maintenance" or "for unattended", each ending with the mark under [Regroup](standard-territory.md#regroup). A Summary or a Status never moves it.
- **What follows it:** `mark` gives the Summary since the previous mark in the same reply, with the open queries in full, at most three under the [query cap](standard-queries.md#42-query-cap), or only their count where its summary runs long, under **Summary first** in [The Summary](standard-report-forms.md#417-the-summary), and so does the mark that closes a query set. `mark only` gives the Position, the banner after a line or two, `mark, status only` gives the [Status](standard-report-forms.md#41-coordinator-reply-format).
- **Work at the mark,** in order:
  1. run the [repository level check](standard-sync.md#43-repository-level-check) before reporting the mark;
  2. work the [decisions life cycle](standard-decisions.md#413-decisions-life-cycle);
  3. [prune the package](#43-pruning-the-package) and review its change documents;
  4. [close out Orca workers](#44-closing-out-orca-workers);
  5. refresh its own presence in the Cairn store's roster, each of its actor entry's presence fields that the [role fields, 4.5](../../ki-work-package/references/standard-roles.md#45-role-fields) list and that it can observe, `ki-environment` only once it has checked its isolation and otherwise `null`, never inventing a value, as at [bootstrap](standard-bootstrap.md#41-bootstrap), touching no other actor's entry;
  6. commit the package and its roster entry and confirm in one line.
- **Open items carry forward:** a mark resets only the window of `## Summary`. Open queries in the change documents, open records in the work's scope, running and queued background agents and noted tangents stay on the status table and in `## Queries`; a mark never drops, closes or hides them.
- **History:** comes from Git and run reports, never from the state. `git log -- work/<territory>/<id>/_index.md` in the Cairn store shows what the work is and its moves. The state holds no dated log, commit runs or test counts; it may link one report or commit instead of copying it, and the `ki-work-package` rubric's history check warns otherwise.
- **No mark yet:** the Summary runs from the session's start, or from `_index.md`'s `ki-created-at` where that is unknown, and the first `mark` strikes the first mark.
- **Not a recap:** a Summary covers the package since the mark, and `ki-work recap` covers one session at a lower level; they share no form or procedure.

[Back to contents](#contents)

### 4.2 Noting tangents

When the owner raises a side topic in passing, record it as one dated line, say it is noted and carry on. Do not explore it unasked.

- **Where:** a noted tangent becomes a new open change document for its area, numbered after the others, to come back to later; it is open like any change, never set aside. Its Open section holds the dated line. Work waiting on a named decision or event goes to `_index.md`'s `## Held` with its release condition. Deferred deliverable work becomes a triage record in its home repository under `ki-work next`'s [capture rule](../../../keystone/ki-work/references/standard-next-work.md#432-capture-substantive-prospective-work).
- **Counting:** tangents count as outstanding in the [Summary](standard-report-forms.md#417-the-summary).
- **Picking up:** on request, such as "what tangents are open?", list them. When the owner picks one up, its change document is worked like any other, or the tangent gets a home elsewhere, a Project, a record through `ki-work next` or feedback up the tree to other work, or the owner cancels it, and its change document goes in the same update.

[Back to contents](#contents)

### 4.3 Pruning the package

At every send and every mark, prune your own package, so `work/<territory>/<id>/` shows only what is still open and Git holds the rest. The `ki-work-package` [tidy](../../ki-work-package/references/standard-work-package.md#410-the-tidy) rules, over its [closed list](../../ki-work-package/references/standard-work-package.md#43-the-shape), set what goes, what stays, how and who; `_index.md`, the live change documents and the sub-packages always stay. This standard sets the timing and the judgement.

- **Judgement:** whether a report's outcome, or every point of a feedback package, has a durable home in a record, a change document or a commit. A report and its brief live in the run's packet, `$TMPDIR/ki-agents/<run>/`, never in the package, under the `ki-delegation` [run packet](../../../agentic-ecosystems/ki-delegation/references/standard-background-runs.md#44-run-packet). A packet is eligible for removal once its report's outcome is homed and every query has been copied in full into the change documents' Open sections; the queries need not be answered yet. Keep a packet whose outcome has no durable home, without homing it in haste. A later [Summary](standard-report-forms.md#417-the-summary) reads a removed report's outcome where it was homed.
- **Change documents:** at each mark, review the change documents in the package and its sub-packages, a `.design.md` design note among them. Delete each one that has graduated under the `ki-work design` [artefact home](../../../keystone/ki-work/references/standard-work-design.md#41-artefact-home), or that the package records as superseded; keep drafts, documents under review and any in doubt. The mark prompts a review, never an automatic deletion. Beyond graduation, a change document goes once its work has landed and its outputs carry every result it held, any standing grant moved to the work it governs, and every link into it has been rewritten first. Before it graduates or goes, search for links into it across the store's other documents and the other repositories, and in the Wayfinder's view data as well as its guides, since a view can hold a path no guide shows. A diagram's source and its renders go together.
- **Temporary output:** remove, by literal path, each of your own run packets, `$TMPDIR/ki-agents/<run>/`, once its outcomes are homed or its output is superfluous.
- **Record threshold:** deletion is operational work under the [record threshold](standard-decisions.md#412-decision-classes) and opens no record.

**Flagging.** The rubric flags a package for pruning and never decides it. The `ki-work-package` rubric's [FOLDER](../../ki-work-package/references/rubric.md) items fail a package holding a report, a brief or any other file outside the closed list, and name every finished work's package as due for close-out. Beyond that:

- At its own mark, the State of play names each flagged package as steer recorded in that work's package, and its coordinator prunes it at its next send. A finished work's package is the exception: the State of play closes it itself under the `ki-work-package` [close-out](../../ki-work-package/references/standard-work-package.md#410-the-tidy).
- No item counts the open questions across a package's change documents; the coordinator keeps them under the [owner queue](standard-coordination.md#44-coordinating-practices) cap itself.
- No item counts the records awaiting acceptance either; the coordinator keeps them under the same cap, until the check returns in `ki-work-package` as a warning under [Mechanical boundary](standard-coordination.md#49-mechanical-boundary).

Whether each candidate's outcome is homed stays the owning coordinator's judgement; the list is never permission to delete.

[Back to contents](#contents)

### 4.4 Closing out Orca workers

A coordinator that starts Orca supervised workers, or whose runs start them, closes out each settled worker as part of its close-out. Orca's orchestration guide counts supervised work as done only when "each settled worker was reused, explicitly retained, or released".

- **Receive:** when the report of an Orca worker the coordinator or its runs started is received, and Orca shows the Dispatch settled, succeeded or failed, do exactly one of three things and name which in the receive commit:
  - reuse the same terminal for an immediate follow-up Dispatch;
  - retain it with the retain command in [5.1](#51-orca-close-out-commands), only at the owner's explicit request;
  - release it with the release command in [5.1](#51-orca-close-out-commands). This is the default, done in the same wake as the completion message is received and acknowledged, never deferred to the mark, so no finished worker is left for the owner to raise.

  A release that fails or is refused is reported in that wake's timed line and named in the receive commit, and the Dispatch is carried as still owing a decision.

- **Authority:** only an accepted settlement authorises release. Absence, a timeout, an idle terminal, a heartbeat, a status, a question, an escalation, a stale or rejected completion, `unverifiable` liveness or a status-file `DONE` without a settled Dispatch authorises nothing. `terminal close` is never a substitute. Follow the recovery action of a `release_pending` or `release_unknown` receipt exactly and report it.

- **Mark and Finished:** before a mark is struck and before the Finished banner, the worker-list check in [5.1](#51-orca-close-out-commands) returns none for each Orca Run the work created. A settled worker left open, a leftover, is released then under the same authority and reported. A worker still owing a decision is named in the receive or mark commit and in the hold report's `## Left over`.

- **What release does:** cleanup after settlement, not cancellation. It archives the worker's output, so `worker-read` still returns it, then closes only that worker's own coordinator-owned agent terminal, never setup, configured, reused, pre-existing or user-taken-over terminals. Release is terminal accounting, reported apart from Task status, and the worker is then listed as `released`.

- **History is not close-out:** close-out never deletes an Orca AI Vault session. Deleting conversation history is the owner's own choice, and no background agent or coordinator makes it.

- **Chat coordinators:** a coordinator in an Orca chat, not an Orca terminal, may release a worker it started. The proof covers chat coordinators only on a runtime Orca's own `orchestration` skill names as supporting it. Where a release is refused or its effect is uncertain, name the Dispatch as still owing a decision and close nothing by hand. Release never stands in for stopping an unfinished worker, which stops only under Orca's own `orchestration` skill.

[Back to contents](#contents)

### 4.5 Finishing Project work

Project work moves to Finished once only, on the owner's `finish`, after the close-out:

1. every decision's result has landed under the [decisions life cycle](standard-decisions.md#413-decisions-life-cycle), none left homeless or held;
2. its change documents, in the package and its sub-packages, are resolved: every one landed and deleted;
3. `_index.md`'s state is set to `ki-state: finished`, its durable information routed, and the commit `docs(work): <id> finish` made;
4. the package is deleted at the mark that closes it, under the `ki-work-package` [close-out](../../ki-work-package/references/standard-work-package.md#410-the-tidy), Git keeping it. Where the package outlives the finishing session, the State of play closes it at an owner-authorised mark of its own whose report names the package, rather than by steer into the finished work's package, which no coordinator reads.

Before the Finished banner, every Orca worker the work started is settled under [Closing out Orca workers](#44-closing-out-orca-workers). The last report is the Stop at Finished under [Templates](standard-report-forms.md#415-templates), closing with the Finished banner. The Project note then points at the outcome. Reopening a Project is a new opener from the State of play, not a send.

[Back to contents](#contents)

### 4.6 Restarting from the package

A session starts a fresh chat of its own only on the owner's "start fresh", or under their standing word when its context runs long, and only when no run is in flight. It runs this gate first, so the package alone carries the work across the restart.

1. **Write the state into the seated package,** `_index.md` or an open change document: Now, Held, open queries, in-flight work with others and checkpoints.
2. **Tidy the change documents:** delete those whose work has landed, merge overlaps and keep each to the result, without removing an authority or guard line, and gather the session's questions for the owner into their Open sections, checking other actors' first.
3. **If the state is not durable,** say what is missing and write it in before restarting.
4. **Strike a mark from the package,** `_index.md` Now and `ki-mark`, restart, and give the owner a Bootstrap.

- **Several marks at once are staggered:** a call that has several actors strike marks gives each its own slot, two minutes apart, and an actor whose push is refused fetches, fast-forwards and tries again, never merging.

[Back to contents](#contents)

## 5. Reference

Precise detail the rules in section 4 point to. It adds no rule.

### 5.1 Orca close-out commands

The commands behind [Closing out Orca workers](#44-closing-out-orca-workers). Every Orca worker command is otherwise Orca's own, under its `orchestration` skill.

- **Retain:** `orca orchestration worker-retain --dispatch <id> --json`, only at the owner's explicit request.
- **Release:** `orca orchestration worker-release --dispatch <id> --json`, the default.
- **Reclaimable check:** `orca orchestration worker-list --run <run id> --terminal-state reclaimable --json`, which returns none for each Orca Run the work created before a mark is struck and before the Finished banner.

[Back to contents](#contents)
