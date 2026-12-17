---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-11T00:38:12Z
ki-status: in force
---

# Coordinating-work standard: territory work

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Coordinating work](#41-coordinating-work)
    - [4.1.1 Territory work](#411-territory-work)
    - [4.1.2 Coordinating assigned packages](#412-coordinating-assigned-packages)
    - [4.1.3 Secondary States of play](#413-secondary-states-of-play)
  - [4.2 Owner queue](#42-owner-queue)
  - [4.3 Long-standing requests](#43-long-standing-requests)
  - [4.4 Worktree sweep](#44-worktree-sweep)
- [5. Reference](#5-reference)
  - [5.1 Clear, for maintenance](#51-clear-for-maintenance)
  - [5.2 Trim, for delivery and unattended](#52-trim-for-delivery-and-unattended)
  - [5.3 The regroup Summary's four parts](#53-the-regroup-summarys-four-parts)

## 1. Introduction

This file holds States of play, Project work under them, the regroup, assigned packages, the owner queue and the worktree sweep. It extends [the core](standard-coordination.md). The sources behind its rules are in [the sources file](sources.md).

It says how a territory's work is coordinated from the top. Each territory has one State of play, its apex, which does project management and executes nothing: delivery stays in the Project packages and their repositories. The pieces fit together in this order:

1. **Project work ([4.1](#41-coordinating-work)).** Each piece of Project work coordinates exactly one Project for the owner and always delegates to background agents.
2. **Territory work ([4.1.1](#411-territory-work)).** The State of play owns what no single Project can: cross-Project priorities, releases, dispatch and the ceiling on active work. An area of work runs in one of three kinds, delivery, maintenance or unattended, and the owner's regroup request readies an area for one of them.
3. **Packages beneath the apex ([4.1.2](#412-coordinating-assigned-packages), [4.1.3](#413-secondary-states-of-play)).** How assigned packages are tended and stewarded, and how a secondary State of play takes part of the apex's authority.
4. **Limits and watches ([4.2](#42-owner-queue), [4.3](#43-long-standing-requests), [4.4](#44-worktree-sweep)).** Caps on what waits for the owner, the flag for requests the owner has left unanswered, and the sweep for work stranded between a run and `main`.

Section 5 holds the two regroup recipes and the regroup Summary's parts that the rules point to. It adds no rule.

[Back to contents](#contents)

## 2. Scope

Coordinating a territory's work: Project work, the State of play and its secondaries, the regroup, assigned packages, the owner queue, long-standing requests and the worktree sweep.

### 2.1 In scope

- Project work and what it coordinates.
- The main State of play, its duties, dispatch and stewardship of continual improvement.
- The regroup, the owner's skill request that finishes, clears or trims and consolidates an area's package and roadmap, then readies the area for delivery, maintenance or an unattended window.
- Coordinating assigned packages: tending, stewardship, one Summary across packages, records, runs and hosts.
- Secondary States of play, the nodes beneath the apex.
- The owner queue's caps.
- Long-standing requests flagged up the tree.
- The worktree sweep at each mark.

[Back to contents](#contents)

### 2.2 Out of scope

- The cascade itself, delegate down and escalate up: the `ki-work-package` [work-package standard](../../ki-work-package/references/standard-work-package.md).
- The ids, titles and openers of territory work: [opening and naming](standard-opening.md).
- How a run is briefed and its report homed: the `ki-delegation` [background-run standard](../../../agentic-ecosystems/ki-delegation/references/standard-background-runs.md).
- How acceptance reaches the owner: [queries](standard-queries.md).

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **State of play** | A territory's apex, `<territory>.apex`, the coordination of its coordinations: it does project management and executes nothing. Unqualified, it means the apex. **Standard:** this one, [4.1.1](#411-territory-work) |
| **Secondary State of play** | A node beneath its territory's apex, `ki-level: regular`, that splits off part of the apex's authority and works under the apex's rules. **Standard:** this one, [4.1.3](#413-secondary-states-of-play) |
| **Acting for idle work** | The State of play taking what reaches a seated package whose session is not listening; it launches no run, changes none of the package's state and transfers nothing. **Standard:** this one, [4.1.1](#411-territory-work) |
| **Cap** | As a trial, at most three active packages of any size in a territory at once, Project or regular, plus the apex, a package waiting on the owner counting as active; Finished does not count, nor does a seeded package whose first change still waits on the owner opening it, and exceeding it needs the owner's agreement beforehand. **Standard:** this one, [4.1.1](#411-territory-work) |
| **Maintenance territory** | An active territory in the maintenance kind, its agents in the background and nothing pulled from its roadmap: its apex package takes only ways-of-working rollouts, while its own work and the questions about it live on its roadmap items, fixes to what is live and upkeep running from their own records, so that only a rollout's questions count as escalations; its apex's `_index.md` carries `ki-territory-mode: maintenance`; absence and obsolete values fail rather than implying a kind. **Standard:** this one, [4.1.1](#maintenance) |
| **Regroup** | A skill request: the owner tells an area's lead "regroup your area for delivery", "for maintenance" or "for unattended", a bare "regroup" drawing one question on which. Every kind finishes first, clears or trims the apex package, consolidates the roadmap, asks the owner interactively, checks nothing was dropped and closes with the mark's Summary; the kind then sets what the area does next, under its area kind. **Standard:** this one, [4.1.1](#regroup) |
| **Area kind** | Delivery, maintenance or unattended: what an area does with its work in progress and its roadmap, the work in progress always finished first and records pulled only where the kind allows, and its agents' attention, foreground for delivery and background otherwise; stand-down sits outside the kinds. **Standard:** this one, [4.1.1](#area-kinds) |
| **Long-standing request** | A request or query a package's keyholder has left with the owner for more than 24 hours, unanswered, which the keyholder flags up the tree towards the guardian. **Standard:** this one, [4.3](#43-long-standing-requests) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 Coordinating work

Project work coordinates exactly one Project for the owner. It always delegates: it runs its work as background agents on its agent host's own subagents under the `ki-delegation` [background-run standard](../../../agentic-ecosystems/ki-delegation/references/standard-background-runs.md), and keeps its own turns short under [Coordinator responsiveness](standard-coordination.md#43-coordinator-responsiveness).

- **Package:** the coordinator picks the work up from `work/<territory>/<territory>.<project>/` in the Cairn store, whose `_index.md` defines the work and holds its current state only, and keeps it current under the work-package standard. `_index.md` names its Project in front matter; the Project note does not link down.
- **Decisions:** apply each owner approval to the change document it belongs to before launching the work it authorises.
- **State of play:** the [State of play](#411-territory-work) owns cross-Project priorities, releases and decisions touching more than one Project, and Project work raises those there. Releases follow the [`ki-repo-tools`](../../../repository/ki-repo-tools/SKILL.md) release-on-demand policy: a delivery run never releases by default, and a release run carries the `release` footer for the named release only.
- **Naming:** where the runtime can name a session, it takes its seat's thread line, such as `⚒️ 🔑 ki.ways-of-working`, or `<Name> (⚒️ 🔑 <work-id>)` where the seat's actor is named, under [Work naming](standard-opening.md#42-work-naming).
- **Opening:** open Project work only where there is active work to drive, within the State of play's [cap](#411-territory-work). A dormant, registered Project may have a package seeded with its first step, its first change waiting on the owner opening the work, under [Seeding](#411-territory-work).
- **Scope:** work only the Project's own records. Work belonging to another Project goes up to the State of play, the node both sit beneath where there is one, and down to that Project as steer.
- **Close:** Project work shows Finished only at [Finishing Project work](standard-mark.md#45-finishing-project-work); until then it moves between the other five states.

#### 4.1.1 Territory work

Work packages live in the Cairn store, territory work in its `work/<territory>/`, so a Capital need not hold its territory work, and no rubric item checks where territory work sits. Where a Capital still holds territory work, the rules below apply to it.

Each territory has one main State of play, its apex, `<territory>.apex`, at `work/<territory>/<territory>.apex/_index.md` in the Cairn store: the coordination of the territory's coordinations. The apex replaced `<territory>.sop.main` under the `ki-work-package` [location and identity](../../ki-work-package/references/standard-work-package.md#42-location-and-identity) rule. Nodes may sit beneath it, [secondary States of play](#413-secondary-states-of-play), each taking a named part of the territory's work under the apex's rules.

- Each does project management and may coordinate explicitly assigned Project packages. Delivery stays in those packages and their product repositories, never in the State of play's own package.
- Only a Capital holds a State of play. The apex is never Finished while the territory is open.
- "The State of play" unqualified means the apex; a node beneath it takes only the duties the apex splits off to it, under [Secondary States of play](#413-secondary-states-of-play).

<a id="area-kinds"></a>

**Area kinds.** An area works in one of three kinds, delivery, maintenance or unattended, and each kind sets two layers and its agents' attention, so that one word sets all three (LINK-MODES a, 7 December 2026). The layers are the work in progress, the package's live change documents, and the roadmap, the records not yet pulled; the order between them is fixed: the work in progress is finished first, and only then are records pulled from the roadmap, where the kind allows it.

| Kind | Work in progress | Roadmap | Attention |
| --- | --- | --- | --- |
| **Delivery** | finished first; only work genuinely moving stays | records pulled within the **Cap** below | foreground |
| **Unattended** | finished first; then only the granted work | pulls only within the [away grant](standard-unattended.md#41-away-grants-and-scheduled-wakes) given before the [window](standard-unattended.md#42-unattended-windows), the grant, naming the records, standing as each pull's yes | background for the window, with its return report at the end |
| **Maintenance** | only rollouts stay; other work is finished, or held on the roadmap item it concerns | nothing pulled; fixes to what is live and upkeep run from their own records, opening no change | background |

- **Where it is set:** every territory apex explicitly stores `ki-territory-mode: delivery`, `maintenance` or `unattended`; there is no default. A missing or invalid value is unknown and fails conformance, never delivery. Unattended work still needs the separate away grant and window; storing its kind grants no authority. A regroup readies the area for its kind, under [Regroup](#regroup), but changes no stored kind itself. A roster may separately record each bot's kind in its required per-bot field; the bot's kind and presence do not supply a missing area kind.
- **Attention:** a background agent keeps working on what its kind allows, and the owner hears from it only as **Quiet news** in [Work between packages](standard-messages.md#43-work-between-packages), as a [background-only](standard-holds.md#42-standing-a-seat-down) seat does; the kind carries this itself, and no `ki-attention` field is written for it. A foreground agent reports in the ordinary way.
- **Stand-down** sits outside the kinds: no work in progress moves, nothing is pulled and the agent is off; the package stays as it is, under [Standing a seat down](standard-holds.md#42-standing-a-seat-down).

<a id="maintenance"></a>

**Maintenance territories.** A territory may be in maintenance, as the owner set on 3 December 2026 (ROLLOUT-ONLY) and named so on 7 December 2026 (REGROUP-KINDS a): active, its apex seated and taking steer, its agents in the background, with nothing pulled from its roadmap, under [Area kinds](#area-kinds). Its apex package takes only ways-of-working rollouts, each a change document landing a method change in the territory, while the territory's own work and every question about it lives on the roadmap items it concerns, under `ki-work`, never in a change document; fixes to what is live and upkeep run from their own records without a change opening.

- **Record:** every territory apex's `_index.md` carries the explicit kind under the [entry-file contract](../../ki-work-package/references/standard-work-package.md#44-the-entry-file). The field stands on a territory apex alone. RECORD-4 fails a missing field, any value except delivery, maintenance or unattended (including the retired rollout-only), or the field on another package. The keyholder records the owner's choice; it is never cleared to imply delivery.
- **Escalations:**
  - In a maintenance apex every change document counts as a rollout, so its open questions are the only escalations the apex raises, the open questions waiting on the owner that a reader of the files, such as the Wayfinder, counts; a question about the territory's own work lives on its roadmap item and is no escalation.
  - Questions in the territory's other packages, beneath or beside the apex, still count as escalations.
  - A maintenance territory's own work belongs on its roadmap items, so a package holding it is drift, whose keeper cancels those changes, with their open questions, on the owner's word, the roadmap items already holding the work, as `ki-work-package`'s [Return](../../ki-work-package/references/standard-work-package.md#the-pull) does.

<a id="regroup"></a>

**Regroup.** Unlike a territory's mode, a regroup is a one-off skill request, as the owner set on 3 December 2026: the owner says one of three phrases to an area's lead, from the Wayfinder or anywhere, and the lead works the steps below.

- **Whose:** for a territory the lead is its leader, the apex's keyholder, and the package is the apex package; said to any other package's lead, the same steps run on that lead's own package wherever they name the apex package or the territory.
- **The phrase:** it is the only fixed part, and it does the whole job; this standard holds the instructions.
- **Common to every kind:** every kind does the common regroup, as the owner set on 7 December 2026 (REGROUP-STABLE a): it finishes first, pushes the package's work to a conclusion as far as it can, rebalances, consolidates and compresses the roadmap, asks the owner interactively, checks that nothing was dropped and closes with the mark. The kind then says what the area does afterwards (REGROUP-KINDS a, 7 December 2026).
- **No mode set:** a regroup sets no mode and moves no state: `ki-territory-mode` changes only on its own words, a regroup for maintenance included.

The three phrases:

- **For delivery:** "regroup your area for delivery". Step 1 is **Trim**; afterwards the area works as [delivery](#area-kinds) does, in the foreground.
- **For maintenance:** "regroup your area for maintenance". Step 1 is **Clear**, the apex package keeping only ways-of-working rollouts, as a [maintenance territory's](#maintenance) does; afterwards the area works as [maintenance](#area-kinds) does, in the background.
- **For unattended:** "regroup your area for unattended". Step 1 is **Trim**, and the regroup also does the processing that going into an [unattended window](standard-unattended.md#42-unattended-windows) needs, so that the area can run [unattended](#area-kinds), in the background for the window.
- **Older wording:** "regroup your area for rollout" is still understood as the request for maintenance, and "regroup your territory for rollouts" and "regroup your territory for delivery" as the requests for maintenance and for delivery (REGROUP-AREA a, REGROUP-KINDS a, 7 December 2026).
- **Kind unnamed:** where the owner says only "regroup", "can you regroup" or the like, naming no kind, the leader does nothing yet and asks the owner one question: for delivery, maintenance or unattended?

Every kind **finishes first**: work in hand is finished where it can be before anything new starts, pushed to a conclusion as far as it can go; what cannot be finished is carried forward on a named holder and never closed as unfinished; and nothing new is pulled while the regroup runs, no record moving to in progress and no new change document opening.

The leader works five steps, the same for every kind but the first:

1. **Clear** for maintenance, or **Trim** for delivery and unattended, each as set out in [5.1](#51-clear-for-maintenance) and [5.2](#52-trim-for-delivery-and-unattended).
2. **Consolidate:** the roadmap is consolidated and compressed under `ki-work`'s rules for its records.
   - Duplicate and overlapping items are merged, across repositories too, each found as [review relevance](../../../keystone/ki-work/references/standard-next-work.md#431-review-relevance) finds duplicates and cancelled as `duplicate` or `merged` under [closure authority](../../../keystone/ki-work/references/standard-acceptance.md#42-obtain-closure-authority).
   - Small items serving one outcome are folded into one record, as the burn-down focus of [capture](../../../keystone/ki-work/references/standard-next-work.md#432-capture-substantive-prospective-work) prefers merging to opening.
   - Done and already-cancelled items are pruned under [the standing prune](../../../keystone/ki-work/references/standard-acceptance.md#443-the-standing-prune); a new cancellation goes to the owner in step 4.
   - Waiting drafts are returned to ideas in the territory's ideation, under `ki-work`'s [Rooting](../../../keystone/ki-work/references/standard-project-registry.md#48-rooting): the Capital's Harbour area, `+/_harbour/`, or, while it has none, the estate Harbour's ideas area under the territory, each naming the Project it would serve or, where none exists, the theme where one fits. A Project left with only Harbour ideas and no open record steps back to `planned` under the registry's [Close-out assessment](../../../keystone/ki-work/references/standard-project-registry.md#45-close-out-assessment), unless its lead is closing it.
   - Every open item names a Project or a theme, as the owner set on 3 December 2026 (PROJECT-RULE a), and has a priority, under the [adoption gate](../../../keystone/ki-work/references/standard-next-work.md#444-the-two-gates): its Project where it serves one, and otherwise its theme, as upkeep, which has no Project, does under `ki-work`'s [theme page](../../../keystone/ki-work/references/standard-project-registry.md#46-theme-page). `now` or `next` goes only on work ready for it, a horizon moving under [Defer a record](../../../keystone/ki-work/references/standard-next-work.md#451-defer-a-record), and a `triage` item keeps no horizon, as [capture](../../../keystone/ki-work/references/standard-next-work.md#432-capture-substantive-prospective-work) leaves it.
3. **Records under way:** each record in progress or in review is finished, or offered to the owner to accept, under [closure authority](../../../keystone/ki-work/references/standard-acceptance.md#42-obtain-closure-authority), or to hold, under [Hold and release](../../../keystone/ki-work/references/standard-next-work.md#452-hold-and-release).
4. **Ask interactively:** the owner's regroup phrase is the request that starts the [interactive pass](standard-queries.md#43-interactive-pass), so the leader does not wait for a Summary first. Every do and defer item for the owner or the leader, every merge, closure, cancellation, adoption, horizon move and acceptance needed from the owner, every item one pending answer would close, and every question left over from step 1 is put to the owner one decision at a time, never batched, and each answer is applied before the next step. A question on a roadmap item is no escalation: it waits in its item until that work is picked up. For unattended, the pass also settles the window: its away grant, where none is in force, under [Away grants](standard-unattended.md#41-away-grants-and-scheduled-wakes), and the owner's yes to each pull the window's plan needs, under `ki-work-package`'s [pull](../../ki-work-package/references/standard-work-package.md#the-pull).
5. **Commit and push,** except where a repository's recorded push-exception gates the push ([`ki-git` 4.3.1](../../../repository/ki-git/references/standard-git.md#431-the-estate-push-rule)), under [Pushing beneath other sessions](standard-sync.md#42-pushing-beneath-other-sessions).

Every kind then:

- **Checks nothing was dropped:** once the answers are applied, the leader lists every change document, step and record the regroup closed, cancelled, moved or deleted, each with where it went: a named roadmap item, done, or the owner's word. Nothing that still needs doing is deleted without one of those three, and an item with none is restored before the regroup ends.
- **Closes with the mark:** after step 5's commit and push, with the no-drop check passed, the leader strikes [the mark](standard-mark.md#41-the-mark), the owner's regroup phrase standing for the owner's `mark`, and commits and pushes it. The owner gets the full Summary in its own [form](standard-report-forms.md#417-the-summary), with its status table, carrying the four parts in [5.3](#53-the-regroup-summarys-four-parts) and the no-drop list as its content.

After the mark, the area works in its kind, under [Area kinds](#area-kinds):

- **Delivery:** with the work in progress finished or moving, records are planned, pulled and delivered through their packages under `ki-work`, within the **Cap** and the package's work-in-progress guidance, the agents in the foreground.
- **Maintenance:** the rollouts carry on in the package, and fixes to what is live and upkeep run from their own records without a change opening; nothing is pulled, no change document opens but a rollout, and the agents are in the background.
- **Unattended:** the regroup's mark stands as the window's entry mark, its interactive pass having unpacked the queries, and the leader works the rest of the window's [Entry](standard-unattended.md#42-unattended-windows): the plan written into the Steps of the change document holding the grant, each repository's revisions recorded and the entry report given; the window then runs under that standard. Where the owner grants no window, the area is left ready for one and the Summary says so.

The State of play's duties:

- **Registry:** the themes and Projects it manages are defined in the Capital's `Streams/` registry under the `ki-work` Project registry standard; their records live in the roadmaps of the territory's repositories.
- **Owns:** cross-Project priorities; releases; decisions touching more than one Project; [steer](standard-messages.md#messages-between-work) to Project work, recorded in their packages and Project notes; and the Project-work queue.
- **Views:** it rolls up the Work Process note's views, with you, stuck, blocked and moving, across the territory through `ki work status`; its on-hold view stays empty, since nothing is put on hold. Work awaiting review stays out of the views and shows as a count.
- **Regular work:** it may discuss regular work and send it steer without opening coordination on that package; dispatch follows its explicit assignment and the owner-approved scope.
- **Acting for idle work:** where a package in its territory has no active session, `ki-listening-status` not `on`, the State of play takes what is sent to it; otherwise nothing would until the package is next opened.
  - Where the package has no one seated at all, no seat under its `ki-workers`, there is no one to cascade to: under [the cascade rule](../../ki-work-package/references/standard-work-package.md#cascade-down) the node above owns the work and does it itself, as its own work within its own remit, rather than leaving it in the empty package to wait for a seat. What follows is for a seated package whose session is idle.
  - It takes what reaches the package along the tree under [Work between packages](standard-messages.md#messages-between-work), one package per turn.
  - It routes a part belonging to other work as steer to that work, under **Dispatch** below; answers what the territory's coordination can answer as feedback to the sender's node; and puts what needs the package's own judgement or the owner into the package's `_index.md` Now or Held or the Open section of the change document it belongs to.
  - It commits that in a commit naming the package, `docs(work): <id> taken by <State of play id>`.
  - It takes the package's work forward only where its own assignment already covers it. Acting for the package, it launches no run and changes none of its state, holder, `ki-since`, mark or decisions.
  - Acting for is not stewardship and transfers nothing under [Coordinating assigned packages](#412-coordinating-assigned-packages). A package whose home is absent, stale or ambiguous is surfaced, not acted for.
  - A node acts for the packages beneath it, the apex for the rest.
  - When the package's own session opens, it finds the dispositions in its files and Git, and the State of play stops acting for it.
- **Cap:** as a trial, at most three packages of any size are active in a territory at once, Project or regular, plus the apex, however many sessions act on them, counting work waiting on the owner.
  - A package waiting on the owner counts as active; Finished does not count, nor does a seeded package whose first change still waits on the owner opening it. A secondary State of play and ad hoc work count too, each named in the count.
  - Nothing is closed or held automatically to meet the cap. Where a territory is over it, the owner chooses which package to drain, finish or cancel, one at a time.
  - Exceeding the cap needs the owner's explicit agreement beforehand; the coordinator cannot raise it alone. Until then, queue the next piece.
  - Keep the ordered queue in the apex's change documents, each piece with its title and opener, and show in the apex's `_index.md` what is active, in Now, and what waits, in Held. Open the next queued piece when an active one finishes.
  - Within one package, independent units run in parallel and units that touch the same files one after another, each with at most its independent review, under [Coordinator responsiveness](standard-coordination.md#43-coordinator-responsiveness).
- **Acceptance first:** at bootstrap and resume, its first call on the owner, before any other query, is the territory's records awaiting acceptance, as one bundle per work under [Acceptance bundles](standard-queries.md#48-acceptance-bundles).
- **Seeding:** before Project work opens, the State of play creates or reconciles its package and gives the owner its [opener](standard-opening.md#43-opening-work), so the session opens with one message.
  - A new package is seeded by its parent node's keyholder, usually the guardian, or by any session the owner points at it on the owner's word, under the `ki-work-package` [writers](../../ki-work-package/references/standard-work-package.md#49-writers): `_index.md` Handoff to worker, `ki-state: handoff-to-worker`, the first step as the top line of its Now, and a first change document only if there is a change to carry. Others ask the keyholder in a meeting or a conversation.
  - A dormant, registered Project's package is seeded in the same state, its first change carrying a Defer clause with the owner as holder, released when the owner opens this Project work; seeding neither opens nor releases the work.
- **Flags:** at its own mark, it names as steer recorded in each owning work's package every package the `ki-work-package` rubric's [FOLDER](../../ki-work-package/references/rubric.md) items flag, under [Pruning the package](standard-mark.md#43-pruning-the-package).
  - It never names a finished work's package so: it closes that package itself under the `ki-work-package` [close-out](../../ki-work-package/references/standard-work-package.md#410-the-tidy), putting the query in the Open section of its own change document for that close-out if a check fails.
  - It never prunes another package otherwise.
  - At the same mark it runs the [worktree sweep](#44-worktree-sweep) and reports only what it finds.
- **Other territories:** it coordinates with another territory's State of play only through the owner, and never acts with authority in another territory's repositories. Each Capital keeps its own ownership; cross-repository work moves along the tree or under the receiving repository's own process.

**Dispatch.** The State of play is the single dispatch coordinator. Every new unit with no clear owner, an owner dump, a handoff with no owning work, a cross-work item whose owner is unclear, and every method improvement, comes to it, pasted by the owner or as feedback from below. A work's own follow-ups and an item in a record already naming its work go direct.

- **Matching:** match the unit against the register, the `_index.md` front matter `ki work status` derives from the packages, reading a `_index.md` body only where two descriptions match. Keep no copy of the register.
- **Routing:** send the unit to the chosen work as steer, carrying what is to change with links rather than the owner's words, recorded in its package where its priority warrants, under [Work between packages](standard-messages.md#messages-between-work). Where nothing matches, propose to the owner a new piece of work, within the cap, or a record captured through `ki-work next`.
- **Returns:** a part comes back only as an escalation, a decision beyond the receiver's remit, never for want of a response or because it is hard, under [the cascade rule](../../ki-work-package/references/standard-work-package.md#cascade-down). A returned part is routed once more at most. If it cannot be placed, or would come back again, it goes to the owner as a query, so nothing bounces.
- **Work not yet taken:** show in the register the count and age of steer nobody has taken up. For work whose session is closed or not waking, identify the work by its thread line, and ask the owner to open it where the work is urgent.

**Stewardship of continual improvement.** Every work tries to improve continually, and the State of play coordinates it.

- Every work sends a method improvement to the State of play as feedback up the tree, and the State of play also watches the works for improvements.
- While Ways of working is open, the State of play routes each improvement to it like any other unit, its description saying it takes method changes, and a landed change reaches work under [Refreshing this guidance](standard-coordination.md#482-refreshing-this-guidance).
- When Ways of working finishes, the State of play's `_index.md` description gains method stewardship and its Scope says where method changes go. It keeps a method backlog, dispatches each accepted small improvement as small regular work or into the Project it most affects, with a design review for a change of shape. A significant change revives Ways of working, or a more targeted Project under the Model theme.
- Lasting method authority stays in the skills and Decision Records, and the State of play still executes nothing.

#### 4.1.2 Coordinating assigned packages

This part says who looks after a package once it has been passed down, and what the State of play may and may not do for it. The cascade here is `ki-work-package`'s [cascade rule](../../ki-work-package/references/standard-work-package.md#cascade-down): a package passed down to a steward stays with it, and the steward sends up only an escalation, a decision beyond its remit, never the package's work for want of a response or because it is hard; a request left with the owner for more than 24 hours is flagged up the tree towards the guardian under [Long-standing requests](#43-long-standing-requests), the work staying with the steward.

**Tending.** The acknowledged steward tends a package's disposition, queues and tidy independently of any active coordinator. The parent State of play reconciles assigned regular umbrellas, children and declared member homes through `ki-parent`, the tree beneath it being its register, and the home reference at opening, bootstrap, approved moves and ordinary tending.

- Surface absent, stale, inaccessible or ambiguous homes and unacknowledged ownership; do not take over or clear their lines.
- The Capital's prose home reference is discovery, never a second package, state or inbox.
- Reader compatibility is a prerequisite to automated member-home discovery; the local advisory hook neither scans the estate nor guarantees runtime injection.

**Stewardship.** A package's steward is its keyholder, the actor seated at it as its `ki-workers` name it, under the `ki-work-package` [writers rule](../../ki-work-package/references/standard-work-package.md#49-writers).

- A package with no seat is held by its parent node's keyholder under the cascade rule, who writes in it as its keyholder until a seat is taken.
- Where its vacant seat names a carrier in `carried_by`, that actor is its steward instead.
- A seat changes hands only by acknowledged handover: the old seat stops launches and reconciles runs in flight, queued launches and pending writes, and commits the change to `ki-workers` in one write; the new seat acknowledges and takes their supervision before acting.
- No absent session, missing binding, quiet session or timeout transfers a seat. A handover never changes the holder, which `ki-worker` names, or moves its state.
- The keyholder may use the package's own entry points, tidying included. A package it creates or adopts takes the state its actual move supports; an absent package never implies With worker. A package it seeds for dormant work stays in Handoff to worker, its first change waiting on the owner.
- A package held elsewhere receives only lines. A territory drain drains the packages the apex holds first and asks every other keyholder to drain its own; it never writes another keyholder's package.

**One Summary across packages.** A territory Summary reports across the packages it stewards, naming the package on every item.

- A query's identity is `(work id, tag)`; its full text lives in the Open section of that package's change document, and the owner's answer in the same change document.
- Each package keeps its own state, `ki-since`, mark and beat. A territory mark never moves Project marks, and an acknowledgement moves only the work it clearly names.
- Keep a decision spanning Projects once, at the territory home, and link it, rather than copying it as several grants.

**Roll call.** When the owner asks for a roll call, the coordinator asks every actor beneath it what it is working on now and what waits on whom, each by the nearest route that reaches it. A session in Orca is asked by Orca mail in its own thread, which wakes it if its tab has gone idle, under [Waking an idle Orca tab](standard-messages.md#45-waking-an-idle-orca-tab). An actor outside Orca, such as a desktop or voice companion, is called through a meeting room it sits in, under `ki-meeting`'s [routes](../../ki-meeting/references/standard-meeting.md#46-routes). One that neither reaches is reported absent, not waited for.

**Records.** A resolved Project's record is worked by the Project's package in the Cairn store, which names it in its [`ki-records`](../../ki-work-package/references/standard-work-package.md#44-the-entry-file); the `project` tag is the link and grants no authority. Selection into `now` neither opens Project work nor grants execution, and records keep the owning repository's holds, readiness and acceptance. A record without `project` goes to the package that owns its repository, and up to the territory's leader only if ownership is unresolved, under `ki-work-package`'s [cascade rule](../../ki-work-package/references/standard-work-package.md#cascade-down), as [`ki-work-roadmap`](../../ki-work-roadmap/SKILL.md)'s classification routes it (KI-HARNESS-GOV-237). Reclassification reconciles running work and report destinations first.

**Runs and hosts.**

- Every run brief separates its reporting package from the product repository. The session that started the run homes the report in that package under the `ki-delegation` [run packet](../../../agentic-ecosystems/ki-delegation/references/standard-background-runs.md#44-run-packet).
- Bootstrap and re-anchoring establish the local machine through the territory's machine inventory.
- Host requirements restrict only device-dependent execution: any coordinator may acknowledge, plan, ask about or dispatch targeted work. Keep unfulfilled requirements queued and counted, flagging their age when no eligible host has taken them; never infer a takeover.
- Resolve concrete hosts, categories and unknown or renamed names under the `ki-work-package` [message rule](../../ki-work-package/references/standard-work-package.md#48-messages).
- The session's host seat stays out of packages, holds and reports.

#### 4.1.3 Secondary States of play

A secondary State of play is a node beneath its territory's apex that splits off part of the apex's authority, under the `ki-work-package` [location and identity](../../ki-work-package/references/standard-work-package.md#42-location-and-identity) rule: its id is `<territory>.<slug>` and its level `regular`, under [Work naming](standard-opening.md#42-work-naming), its package is `work/<territory>/<territory>.<slug>/` in the Cairn store, its `ki-parent` the apex, and it works under the apex's rules now. A territory with no node beneath its apex needs no change.

- **Creating:** the owner decides each node at the apex, which applies the decision to the change document it belongs to and seeds the package in Handoff to worker, under [Seeding](#411-territory-work), until the owner opens it. A node folds back into the apex when it is no longer needed.
- **Front door:** the apex stays the owner's only front door and the single dispatch coordinator. Owner dumps, units with no clear owner, method improvements and anything touching more than one node, or a node and other work, come to the apex.
- **The apex owns** what the main State of play owned: the registry, membership and Known Lands; releases and priorities across the territory; the territory-wide [ceiling on active Project work](#411-territory-work), which counts the work beneath every node and gives no node a share of its own; method stewardship; the worktree sweep; and every decision touching more than one node.
- **A node** does project management for the work beneath it, within the authority the apex splits off to it, and rolls up the four views across that work; the apex rolls up all.
- **Acceptance:** the apex brings the territory's records awaiting acceptance first, the work beneath its nodes included, under **Acceptance first** in [Territory work](#411-territory-work).
- **Routing:** a unit goes between the apex, a node and the work beneath it, down as work and up only as an escalation, under [the cascade rule](../../ki-work-package/references/standard-work-package.md#cascade-down), through a meeting under `ki-meeting`'s [meeting standard](../../ki-meeting/references/standard-meeting.md) or a change document; the `ROUTE` line and `messages.md` have retired. A part a node cannot place goes back to the apex once; the apex places it or asks the owner.
- **Register:** the tree beneath a node, read from `ki-parent`, is its register: the apex's is all the territory's work, the work beneath its nodes included, and a node's the work beneath it. Work with no package yet belongs on the roadmap.
- **Opening:** the owner opens a node with the [secondary opener](standard-opening.md#43-opening-work), and takes every opener for the territory from [Opening work](standard-opening.md#43-opening-work).

[Back to contents](#contents)

### 4.2 Owner queue

Each piece of Project work is capped at eight records awaiting acceptance and at eight open queries across its package's change documents. The caps stop work piling up faster than the owner can answer it: over either, no unrelated new build or planning run starts until the owner catches up.

- Over either cap, launch no new build or planning run until the owner catches up; acceptance fixes and work that clears the backlog stay allowed.
- Bring acceptance as one bundle per work under [Acceptance bundles](standard-queries.md#48-acceptance-bundles); the banner's counts line shows the records waiting, under [Banner](standard-coordination.md#46-banner).
- No rubric item warns over either cap; the coordinator keeps both by judgement, under [Pruning the package](standard-mark.md#43-pruning-the-package), until the check returns in `ki-work-package` as a warning.

[Back to contents](#contents)

### 4.3 Long-standing requests

A request or query a package's keyholder has left with the owner for more than 24 hours, unanswered, is long-standing, and the keyholder flags it up the tree towards the guardian, the keyholder of the root, `cairn.apex`, so the guardian can steer the owner towards dealing with it.

- **The clock:** runs from when the request reached the owner. A period the owner has set in that package, such as telling it to sleep for a while, stops the clock without resetting it: the time asleep does not count, and when the period ends the 24 hours carries on from where it stopped.
- **The path up:** the flag follows the cascade rule's one path, a level at a time: a node flags its stale request to the node above it, which carries it up in turn, so a territory's leader flags it to the guardian.
- **What goes up:** the flag only, naming the request, its package and how long it has waited, never the request itself to be answered from above. The keyholder does not pass every request up, only the long-standing ones.
- **What the guardian does:** it uses the flags to steer the owner towards dealing with them, in its Summary, rather than passing each one on, and brings one straight to the owner only when it judges it critical.
- **The work stays down:** the request and the work it holds up stay with the keyholder, which keeps the query open in its change document and carries on with what it can. A flag escalates a stale request, not the work, so it is no hand-back under `ki-work-package`'s [cascade rule](../../ki-work-package/references/standard-work-package.md#cascade-down): delegate down, own it where there is no one beneath, escalate up.
- **The guardian's own:** a request the guardian itself has left with the owner needs no flag; its Summary already puts it to the owner.

[Back to contents](#contents)

### 4.4 Worktree sweep

At each mark the State of play sweeps its territory's repositories for work left between a run and `main`, and reports only what it finds.

- **Reads:** each repository's linked worktrees, branches not merged into `main`, stashes, and mains ahead of their upstream, through read-only Git.
- **Shows:** each finding in its banner as `- 🧹 stranded <worktree or branch> · <owning work>`, `🧹 branch` or `🧹 stash`, whatever its age, its glyph from the [table of glyphs](standard-coordination.md#46-banner). A clean sweep adds nothing, and routine push state is omitted.
- **Removes nothing:** integrating goes to the owning work; a stash drop, branch deletion or worktree removal goes to the owner by name under the `ki-git` [clean-down](../../../repository/ki-git/references/standard-git.md#46-clean-down-state) rule. The sweep reports Git state, not age.

[Back to contents](#contents)

## 5. Reference

Precise detail the rules in section 4 point to. It adds no rule; read each part where a rule cites it. The steps numbered in [5.1](#51-clear-for-maintenance) and [5.2](#52-trim-for-delivery-and-unattended) are those of the [regroup](#regroup).

### 5.1 Clear, for maintenance

**Clear,** for maintenance: only rollouts stay; every other change in the apex package is finished, or its work held on the roadmap item it concerns and the change closed, none set aside, under `ki-work-package`'s [no setting aside](../../ki-work-package/references/standard-work-package.md#no-setting-aside).

- Each piece of the territory's own work that cannot be finished, fixes to what is live and upkeep included, is captured on the roadmap item it concerns, under its Project or theme, and its change is then cancelled on the owner's word, its open questions withdrawn with it, as `ki-work-package`'s [Return](../../ki-work-package/references/standard-work-package.md#the-pull) does; a question the owner still wants answered goes into step 4 before its change closes.
- A change document mixing a rollout with the territory's own questions is split.
- A change document holding no rollout is closed. An unfinished rollout is carried forward, never closed to clear the deck.
- A finished change document is closed once anything left over sits on a record.
- The leader proposes closing any sub-package with no rollout in it.

### 5.2 Trim, for delivery and unattended

**Trim,** for delivery and unattended: the apex package keeps only change documents for work genuinely moving now, or, for unattended, the work the window will carry.

- Each live change document has a next step, a holder and nothing stale.
- Everything not for now moves to the roadmap, onto the item it concerns.
- A part-done change document is carried forward.
- A finished change document is closed once anything left over sits on a record.
- A question not due this week is deferred, its [Defer clause](../../ki-work-package/references/standard-work-package.md#defer-clause) naming its holder and its release, a change document or, for a wait outside the store, plain text, never a date; a release that cannot be written so is put to the owner in step 4.
- The package keeps within its work-in-progress guidance, the territory's **Cap** under [Territory work](#411-territory-work) and runs in parallel only units independent of each other under [Coordinator responsiveness](standard-coordination.md#43-coordinator-responsiveness).
- The leader proposes closing any sub-package with no work in hand.

### 5.3 The regroup Summary's four parts

The parts the regroup's Summary carries, with the no-drop list, under [Regroup](#regroup).

1. **In progress:** for maintenance, each rollout, fix to what is live and piece of upkeep in hand in one line, with what it does, who holds it, what it is stuck on and what the owner could do to unblock it; for delivery and unattended, each live change document in one line, with its next step, who holds it, what it is stuck on and what the owner could do to unblock it.
2. **Planned:** the roadmap by Project or theme, with counts for `now`, `next`, in triage and returned to ideas, and the top two or three items by name.
3. **Questions for the owner:** only what the interactive pass left open, each with a recommendation: for maintenance, questions blocking work in hand; for delivery, questions blocking work this week; for unattended, questions the window would otherwise stop on.
4. **What changed:** escalations, open items and change documents, before and after the regroup.

[Back to contents](#contents)
