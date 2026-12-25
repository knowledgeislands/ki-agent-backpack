---
name: ki-work-package
ki-document-type: skill@2026-11-17T00:55:00Z
ki-kind: governance
ki-applicability: detected
ki-guild: work
ki-depends-on: []
ki-shared-dependencies: [ki-skills:rubric, ki-work-roadmap:work-identifiers, ki-authoring:held-paths]
ki-contributes: ['.ki.toml']
description: >
  Own the work package of one piece of work, `work/<territory>/<id>/` in the Cairn store: its `_index.md` (definition
  and state for recovery), its `NN-<slug>.change.md` change documents and its sub-packages. Use to create, update,
  resume, audit, tidy or remove a package, or to pick work up without a transcript or vendor session.
argument-hint: 'audit <repo> | conform <repo> | educate <repo> | help | refresh | remove <id> | resume <id> | update <id>'
---

# Knowledge Islands work package

This governance skill is the canonical specification of the work package, `work/<territory>/<id>/` in the Cairn store: its entry file, its change documents and sub-packages, its closed list, its writers and its tidy, the contract other skills check in on. The package lets a fresh agent, or State of play routing new work, understand a piece of work and pick it up without claiming access to the session that last held it, under the work model that the [Work Process](https://github.com/knowledgeislands/ki-principal/blob/main/pillars/Philosophy/Model/Processes/Work%20Process/_index.md) note describes. Read [the work-package standard](references/standard-work-package.md) before reading, creating, updating, or removing a package, and [the role standard](references/standard-roles.md) for the role catalogue, each role's tier and glyph, the `ki-role` and `ki-workers` fields and the thread line, with its deletable [role migration file](references/migration-roles.md); [the generated rubric](references/rubric.md) publishes its mechanical and judgment criteria, and [the sources](references/sources.md) record the contract's provenance.

## Shared model

- **Work package** - `_index.md` and its change documents ([the shape](references/standard-work-package.md#43-the-shape)). `_index.md` is enough to recover from: the definition, with its routing `ki-description`, `ki-repositories` with its `ki-primary-repository`, `## Goals` and `## Scope`, and the state, its state fields, at most three `## Now` lines and `ki-workers`, with `## Changes` linking every change document and sub-package ([the entry file](references/standard-work-package.md#44-the-entry-file), [the state](references/standard-work-package.md#45-the-state)). Each `NN-<slug>.change.md` carries the agreed change, each owner decision applied to its outline or Steps and never logged, until its work lands: its Steps carry each delivered item and, as a clause on the step, whatever waits on it, and its open points sit in its Open section, but never a step that only waits to check on something later, which becomes a roadmap record instead ([change documents](references/standard-work-package.md#46-change-documents)). A document review is not a package file type; the legal skills own their own review record, not [`ki-coordination`](../ki-coordination/SKILL.md).
- **Three homes** - a change document holds work in hand, its questions and what waits on it, as a clause on its step; a repository's roadmap holds everything else, dated checkpoints included; Git holds the past, landed work included, each commit's subject saying what landed ([three homes](references/standard-work-package.md#three-homes)). Everything in hand has a package however small, pulled in when taken up, naming in `ki-records` the items it was pulled from, each marked in progress and pointing back to it; an Orca item, or any host's equivalent, is only a pointer to one question or step in a change document, closing once answered. Nothing is set aside: a change is only ever open, done or cancelled, and a question stays in Open until answered, withdrawn or cancelled with its change ([no setting aside](references/standard-work-package.md#no-setting-aside)); little is started at once, and a change in flight is never parked or sent back, only cut down to the least that finishes it, the rest leaving it as follow-up roadmap items ([little in flight](references/standard-work-package.md#little-in-flight)); an over-full package is brought back to the work in hand by the [WIP reset](references/standard-work-package.md#4101-wip-reset).
- **Sub-packages** - a package holding more than one strand of work gives each a [sub-package](references/standard-work-package.md#47-sub-packages) of the same shape, id `<parent id>+<slug>`, at `ki-level: regular` beneath the root or an apex and its parent's level elsewhere.
- **The tree** - each territory's packages form a tree beneath its apex through `ki-parent`, and `cairn.apex`, the estate package and the guardian's seat at `ki-level: root`, stands apart from the trees rather than over them, so no apex names it as parent and only the `cairn.*` packages do ([location and identity](references/standard-work-package.md#42-location-and-identity)); work cascades down a tree and stays down ([cascade down](references/standard-work-package.md#cascade-down)): delegate down, own it if there is no one below, escalate up. Only a decision beyond a node's remit goes back up, never for want of a response or because the work is hard, and confidence is never a grant to act without coordination. Each Scope ends with [Signposts](references/standard-work-package.md#signposts): a matter of wider reach, such as a skill, a standard or the work model, goes up the tree to its apex and from there to the guardian by name, never sideways to a guild, and the guardian delegates it back down. A mixed incoming item is split by whoever receives it, each part going straight to its owner, and only what changes how areas work together goes up ([mixed items](references/standard-work-package.md#mixed-items)).
- **Roles** - every seat takes exactly one role from [the role catalogue](references/standard-roles.md#43-role-catalogue), the one home of what each role glyph means: leaders, managers and makers in that order, each tier with one default role, councillor, warden and journeyman, ranked lowest, and the others specialisations of it in rank order, highest first, and each role with what it owns and never does. `_index.md` names the package's `ki-role` and lists its live seats under `ki-workers` with `role` and `tier`, and a seat closes with its [thread line](references/standard-roles.md#46-thread-line), `<role glyph> 🔑 <work-id>` for the keyholder, `<role glyph> <package>@<role>` for a seat without the keys, or `🧵 <work-id>` with no role yet, and every opener that starts a session names its line.
- **Closed list and writers** - beside its `_index.md`, change documents and sub-packages, a package holds only at most one [draft file](references/standard-work-package.md#draft-file) beside each change document, the exact text of its result, deleted with it, and, while a decision is pending, a change document's `<slug>/` folder of [review images](references/standard-work-package.md#review-images), and nothing else: no work documents, companion maps, HTML pages or `done/` folder, since a package holds [current understanding only](references/standard-work-package.md#current-only) and finished or cancelled change documents are deleted, Git keeping them; no `state.md`, `decisions.md`, `discussions.md` or `messages.md`, and no focus folders, reports, briefs, findings or feedback. [The writers](references/standard-work-package.md#49-writers) are the package's keyholder and a background run writing a change document and its draft file; [messages](references/standard-work-package.md#48-messages) go by Orca mail, and work for another package goes along the tree, save the parts of a mixed item. [The tidy](references/standard-work-package.md#410-the-tidy) brings a package to the shape and keeps it there, Git keeping the rest. `ki-coordination` says when to tidy and whether an outcome is homed, [`ki-delegation`](../../agentic-ecosystems/ki-delegation/SKILL.md) owns the run side, and [`ki-work design`](../../keystone/ki-work/SKILL.md) owns a change document's graduation.
- **A repository stands on its own** - the package does not replace a repository's `AGENTS.md`, which holds all a session needs to work there alone and one [orientation section](references/standard-work-package.md#418-a-repository-stands-on-its-own) naming the package it serves; a session that cannot reach its package works from `AGENTS.md` within its last remit, notes what would have gone up, and re-coordinates when the store is back.
- **Waiting work** - work that waits has one home chosen by what it waits on, and its sender stays responsible for it until its receiver has taken it: an item that waits keeps its Defer or Blocked clause on its step in its open change, work owed to another actor that can wait is one unticked step in the sender's own change and one mail when the sender drains, a deadline, a decision or a blocker is sent at once and never held, only the writers [4.9](references/standard-work-package.md#49-writers) names write a package, nothing waits in `_index.md`, and a trigger wait follows the dated-waits and kinds-of-work rules ([waiting work](references/standard-work-package.md#waiting-work)).
- **Removal** - finished work's package is deleted at the mark that closes it, and any other removal follows explicit user direction after durable information has reached its proper owners. There is no retired-record state; Git supplies recovery history.
- **Current state, not continuity** - a package carries only enough for a fresh agent to continue. It is never a transcript, vendor-session identifier, conversation locator, session host seat, completion signal, roadmap, or memory system, and its state keeps no history.
- **Explicit write authority** - write at a move, at the user's request or at a documented repository-local trigger. When the selected work or content is uncertain, do not write.

Project notes and theme pages are not a home for status: a package says where work lies, a registry note carries only its standing outcome or direction, `lifecycle` and notes, and the work records and `ki` views carry status.

`ki-work-package` remains the portable work-state record; `ki-work recap` is the user-facing judgment-led session summary. A runtime-specific Stop reminder cannot invoke recap or its transcript-grounding helper: it may only address an already-selected valid package under `ki-work-package`'s separate opt-in contract. It cannot invent, select, update, or remove a record, fabricate recap prose, or infer a summary from vendor-session material.

`ki-work recap` writes no package: every package write, a hand-off's update included, goes through this skill's update procedure.

The standard also owns who holds a package's keys under [the writers](references/standard-work-package.md#49-writers), the seat named in `ki-workers` and its acknowledged handover, `ki-parent` relations, the tree beneath a node being its register, and inventory-based host requirements. These rules add no unattended field.

## Operating modes

The skill carries the universal **AUDIT · CONFORM · EDUCATE · REFRESH** modes and the operational **REMOVE · RESUME · UPDATE** modes. Invoked as `help` / `-h` / `?`, it emits generated HELP and stops. With no recognised mode, it emits the same HELP and, only in an interactive session, offers the mode choice and prompts for any target shown in `argument-hint`.

### Mode AUDIT

Run `ki repo audit --skill ki-work-package --repo <repo>`. The structured catalogue checks that `work/` holds only territory folders of packages, each with its `_index.md`; each package's and sub-package's identity, closed front matter with its state-dependent fields, timestamp chronology and exact heading set; that it holds only its closed list, a draft file admitted only beside its own change document and one to each, and review images only in a change document's review-image folder, warned above 1 MB and failed above 5 MB, and no HTML page or `done/` folder; that its Changes section links every change document and sub-package; and that no finished work's package is left standing. It warns on a work document, Held section or Focus section left from an earlier version of the standard, a description past 500 characters, history in the state, a size past the change format's limits, a dated or log-style heading, a line opening with Superseded or Resolved (the last three as heuristics; whether prose is current is left to review), and each earlier copy of packages left in `+/_WORK/`, `+/_WORK_REVIEW/`, `+/_THREADS/` or `+/_CHECKPOINTS/`.

Review the judgment aspects: whether each description routes clearly against its neighbours, whether the state is concise and agrees with the work's last move, whether its id is chosen under Work naming rather than runtime-derived, whether durable facts already live with their proper owners, and whether the package lets a fresh agent pick the work up, and whether each waiting item sits in its one home under waiting work, with nothing urgent held, no package written by anyone 4.9 does not name, and no waiting item parked or put on hold.

### Mode CONFORM

Run AUDIT first, then `ki repo conform --skill ki-work-package --repo <repo> --dry-run`. CONFORM may publish the generated rubric, but never chooses work, edits an authored package file, moves work between states or shapes, removes a package, infers completion, or writes a runtime-session identifier.

Correct authored packages only through an explicit UPDATE or REMOVE request, then re-run AUDIT.

### Mode EDUCATE

Run `ki repo educate --skill ki-work-package --repo <repo>` to render the concern and rubric. Explain the package form and lifecycle from [the work-package standard](references/standard-work-package.md); do not create a declaration or package merely to demonstrate it.

### Mode HELP

Explain the package's shape, its entry file and change documents, sub-packages, messages through the Cairn store, the manual resume flow, explicit write boundary, removal-and-Git-history lifecycle, and off-ramps to `ki-coordination` for the levels, states and moves, `ki-work recap`, roadmap or knowledge owners, and optional runtime adapters, then stop without reading or changing repository state.

### Mode REFRESH

REFRESH writes only in `ki-agent-backpack`. When invoked from an installed copy, stop and name the backpack as the place to run it. Read [the sources](references/sources.md), re-check the portable work-state boundary and current runtime capabilities, propose any standard change, then update the source review evidence only after the review occurs.

### Mode REMOVE

REMOVE is an agent procedure, not a current `ki repo` host command. Require explicit user direction, or the mark that closes finished work, for one valid `<id>`. Confirm durable decisions, work status, and knowledge have reached their canonical owners; then delete that exact package. Stop on uncertainty. Removal does not infer completion; Git remains the recovery history.

### Mode RESUME

RESUME is an agent procedure, not a current `ki repo` host command. Require the user-selected `<id>` or, from an opener, the Project slug. Resolve `work/<territory>/<id>/`; if no package, or more than one, matches, stop and ask. Never resolve by title or label. Read `_index.md` in full and verify the folder, its `ki-id` and its H1 agree, then read the change documents and sub-packages its Changes section names as the work needs, act on its state as `ki-coordination`'s Picking work up sets it, its messages in the Cairn store first, and continue from Now in a fresh context. Never search archived or nested paths, search by vendor identifier, or claim to reopen the original session. If the named package is absent or invalid, stop and report the exact problem.

### Mode UPDATE

UPDATE is an agent procedure, not a current `ki repo` host command. Require a user-selected `<id>` plus a move, an explicit request or a documented local trigger. Rewrite the state in `_index.md` in the exact form of [the work-package standard](references/standard-work-package.md#45-the-state), setting `ki-since` at each move, and change its definition only when the work's definition changes, preserving `ki-created-at`; replace the current state in place rather than appending a moves list or history. Record only current state and references to durable owners. Never manufacture decisions, copy a transcript, add a runtime-session identifier or host seat, or create a package from an unqualified Stop event. A decision taken is applied to the outline or Steps of the change document it belongs to, never logged.

## Verification boundary

The checker is read-only over packages. A runtime adapter may discover a user-selected package, but it remains a consumer: it cannot weaken the state, selection, write-authority, or no-session-continuity contract.
