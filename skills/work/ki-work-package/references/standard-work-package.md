---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-24T08:53:07Z
ki-status: in force
---

# Work package

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Activation and ownership](#41-activation-and-ownership)
  - [4.2 Location and identity](#42-location-and-identity)
  - [4.3 The shape](#43-the-shape)
  - [4.4 The entry file](#44-the-entry-file)
  - [4.5 The state](#45-the-state)
  - [4.6 Change documents](#46-change-documents)
  - [4.7 Sub-packages](#47-sub-packages)
  - [4.8 Messages](#48-messages)
  - [4.9 Writers](#49-writers)
  - [4.10 The tidy](#410-the-tidy)
    - [4.10.1 WIP reset](#4101-wip-reset)
  - [4.11 Work identity and native sessions](#411-work-identity-and-native-sessions)
  - [4.12 Optional runtime reminder consumers](#412-optional-runtime-reminder-consumers)
  - [4.13 Update lifecycle](#413-update-lifecycle)
  - [4.14 Resume lifecycle](#414-resume-lifecycle)
  - [4.15 Removal lifecycle](#415-removal-lifecycle)
  - [4.16 Prohibited payloads and claims](#416-prohibited-payloads-and-claims)
  - [4.17 Audit and conform boundary](#417-audit-and-conform-boundary)
  - [4.18 A repository stands on its own](#418-a-repository-stands-on-its-own)
  - [4.19 Kinds of work](#419-kinds-of-work)
  - [4.20 Waiting work](#420-waiting-work)
- [5. Reference](#5-reference)
  - [5.1 The package layout](#51-the-package-layout)
  - [5.2 The entry file's front matter](#52-the-entry-files-front-matter)
  - [5.3 The entry file's body](#53-the-entry-files-body)
  - [5.4 The state fields](#54-the-state-fields)
  - [5.5 The clauses on open items](#55-the-clauses-on-open-items)

## 1. Introduction

A work package is the folder that holds one piece of work above a work item. It has an entry file, `_index.md`, and the work's change documents, with sub-packages of the same shape where the work has more than one strand. It lives in the Cairn store, at `work/<territory>/<work id>/`. The point of the package is recovery: the entry file is enough for a fresh agent, or for State of play routing new work, to see where the work stands without reading a transcript, private runtime state or a vendor session. Git is the logbook, since each move is a commit, so the package keeps no list of moves and no history of its own. The sources behind these rules are in [the sources file](sources.md).

The work model is the [Work Process](https://github.com/knowledgeislands/ki-principal/blob/main/pillars/Philosophy/Model/Processes/Work%20Process/_index.md) note's, decided by [GDR-KI-PRINCIPAL-009](https://github.com/knowledgeislands/ki-principal/blob/main/admin/governance/decisions/GDR-KI-PRINCIPAL-009-the-work-model.md). The skill was `ki-checkpoint`, then `ki-work-folder` from 18 October 2026, and became `ki-work-package` on 19 October 2026. The session-level checkpoint remains the conversational word for writing the package's state before a pause.

Sections 1 to 4 explain the model and the reason for each rule. The precise material that tools read and people only look up, the layout tree, the field tables, the body template and the exact forms of the clauses on open items, is in [section 5](#5-reference), and the rules point to it where they need it.

[Back to contents](#contents)

## 2. Scope

What a work package holds, where it lives, and how it is kept.

### 2.1 In scope

- Where a package lives, its identity, and the files and folders it holds.
- Its entry file: definition, repositories, state and links to its changes and sub-packages.
- Where its state, decisions, open points and messages live.
- Who writes a package, and the tidy that brings each package to the shape.
- Updating, resuming and removing a package, and what it must never carry.
- What a repository's `AGENTS.md` says about the package it serves.

[Back to contents](#contents)

### 2.2 Out of scope

- The contents of the work itself.
- The format of a change document: `ki-authoring`'s [change format](../../../keystone/ki-authoring/references/standard-formats-change.md).
- How messages and presence are stored: the Cairn store's contract and its MCP.
- When a package is tidied, the levels, states and moves, and the report forms: `ki-coordination`.
- The run side, briefs and run reports included: `ki-delegation`.
- How sessions share the Cairn store, how its history is squashed, and how `ki` and the hooks find packages in it. These are not yet set.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Work package** | The folder for one piece of work above a work item: its entry file and its change documents, each with at most one draft file, with sub-packages of the same shape. **Standard:** this one, [4.3](#43-the-shape) |
| **Entry file** | A package's `_index.md`: purpose, repositories, the state for recovery, and links to its changes and sub-packages. **Standard:** this one, [4.4](#44-the-entry-file) |
| **State** | Where the work lies now: the state fields, at most five Now lines, Held and the live seats under `ki-workers`, with no history. **Standard:** this one, [4.5](#45-the-state) |
| **Sub-package** | One strand of a package's work, with the same shape as a package. **Standard:** this one, [4.7](#47-sub-packages) |
| **Change document** | A proposal to change standards or how work is done, with its design outline and a planning section. **Standard:** `ki-authoring`'s [change format](../../../keystone/ki-authoring/references/standard-formats-change.md) |
| **The tidy** | The pass that brings a package to the shape and keeps only what is current. **Standard:** this one, [4.10](#410-the-tidy) |
| **Signposts** | The last part of a package's Scope: the triggers that send a matter beyond the node, each saying what comes up, to whom and how, on top of the defaults every package inherits. **Standard:** this one, [4.4](#signposts) |
| **Holder** | Who the work lies with: `owner`, `agent`, `run/<name>`, `work/<id>`, `person/<handle>` or `repo/<name>`. **Standard:** this one, [4.5](#45-the-state) |
| **Clear package** | A package with no work in progress, nothing waiting, every question for the owner in its change documents' Open sections and nothing new pulled from the roadmap without thought; not the regroup step Clear, for maintenance. **Standard:** this one, [4.2](#clear-package) |
| **Keyholder** | The session holding a package's keys, the seat that may write its package, or the actor its vacant seat's `carried_by` names. **Standard:** [the role standard](standard-roles.md#44-marks) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 Activation and ownership

The capability is optional. A repository declares `ki-work-package` in `.ki.toml`, and the declaration is an empty capability marker. The audit reads the packages under `work/` in a repository that declares it. Git supplies any recovery history.

This standard is the one specification of the work package. It owns the package's shape, its entry file, who writes it and the tidy, at every level, coordinated or not. The other owners keep only their own side and link here for the rest:

| Concern | Owner |
| --- | --- |
| When a package is tidied, at send, mark and finish; whether an outcome has a durable home; the report forms; acting on messages and route receipt | `ki-coordination` |
| The run packet, with run briefs and reports, and how a session delegates to its agent host's subagents | `ki-delegation` |
| The format of a change document | `ki-authoring` |
| A change document's review and graduation | `ki-work design` |
| Messages and presence between work | The Cairn store and its MCP |

[Back to contents](#contents)

### 4.2 Location and identity

**Where a package lives.** A package lives in the Cairn store, at `work/<territory>/<work id>/`, one for each piece of work above a work item; where the store sits on each rig is whatever that rig sets. A work item in hand is held in a package too, however small, under the [three places](#three-places), while its record stays its home for plan, priority and acceptance. `<work id>` is the work's dotted id under `ki-coordination`'s [Work naming](../../ki-coordination/references/standard-opening.md#42-work-naming), which defines the id, slug and title: lower-case kebab segments joined by `.`, never a host, an underscore or a runtime session identifier. `<territory>` is the id's first segment. The folder name, the `ki-id` field of `_index.md` and its H1 agree exactly.

**What `work/` may hold.** `work/` holds only territory folders and the root's own, `cairn`, and each of them holds only packages, each a physical directory with its entry file. Symlinked, timestamped, archived and alternate layouts are invalid; the one nesting is a [sub-package](#47-sub-packages). There is no holding area for work awaiting review: live work is a package, and work that is not live is deleted, Git keeping its history.

**Packages and records.** A package names the repositories it mainly works in under `ki-repositories` in its entry file, and it may still change others. Records remain in the repositories that own their plans, priority and acceptance. A record's `ki-project` resolves through the Capital's registry, without execution authority. A record without `ki-project` goes first to its regular or ad hoc owner, then to State of play only when unresolved.

<a id="three-places"></a>**Three places, each with one job.** A repository's roadmap holds high-level, long-lived items, under `ki-work-roadmap`'s [Records and work packages](../../ki-work-roadmap/references/standard-repository-roadmaps.md#49-records-and-work-packages): an understanding of what may be needed, which can sit there a long time. A work package holds work in hand. An item is pulled into a package when it is taken up, and only then worked, as change documents with an outline, steps and open questions; a record never carries a plan or its progress. An Orca item, or any host's equivalent, is only a pointer, under [change documents](#46-change-documents).

Everything in hand has a package, however small: a record is never worked straight from the queue without one. A package names the records it was pulled from in its entry file's `ki-records`, by full record id, so the Wayfinder can follow them, and never copies their state. Each pulled record is marked in progress and names the package as its `assignee`, under `ki-work-roadmap`'s [Records and work packages](../../ki-work-roadmap/references/standard-repository-roadmaps.md#49-records-and-work-packages), and work started without a record gets one written afterwards and named here.

<a id="the-pull"></a>**The pull** takes a record that is ready to pull, under `ki-work`'s [readiness procedure](../../../keystone/ki-work/references/standard-plan-lifecycle.md#ready-to-pull), into a package in four moves:

1. **Ask.** The keeper puts the pull to the owner in the Ready decision's shape: the record's link, the package, the acceptance, any concern, and the territory's in-hand count against three.
2. **Seed.** On a yes, the keeper writes the package's first change document from the record's `## Pull` section, field by field: Approach its outline's first sketch, Acceptance its last step, Dependencies each step's Waits on, Open questions its questions word for word, Repositories its `ki-repositories` and `ki-outputs`, and Package where it goes. It cites the record in `ki-inputs` and names it in `ki-records`; a new package is opened first.
3. **Mark.** The record takes `ki-work-roadmap`'s Pull move: `in-progress` at `now`, `ki-baseline-ref` set and `ki-assignee: work/<id>`. It keeps its sections, its Pull section as written. From then on nothing keeps the two in step: the package moves past the record and goes into far more detail, and anything useful may be reflected back into the record, but nothing ties them. Its open questions live in the change document.
4. **Return.** Work the owner no longer wants pulled is never set aside: its change closes as cancelled, with a note naming what replaced it, if anything, and its open questions are cancelled with it. The record keeps its Pull section as written and goes back to the roadmap's own horizons, under [no setting aside](#no-setting-aside).

The record closes under `ki-work accept` once the package's work for it has landed. A Project takes no pull of its own: only its records are pulled.

Nothing is set aside: a change is only ever open, done or cancelled, and work no longer wanted closes as cancelled, Git keeping the detail, under [no setting aside](#no-setting-aside).

**The tree.** Packages form a tree, and the tree is the register of who has authority over what. `cairn.apex`, `ki-level: root`, is the estate package and the guardian's seat, not a territory's. It stands apart from the territories' trees rather than over them: it carries no `ki-parent`, no territory's apex names it as one, and the `cairn.*` packages name it as theirs. Each territory's top is its apex, `<territory>.apex`, its State of play. The apex carries no `ki-parent` and roots its territory's tree, because each territory needs an independence of its own; it replaces the main State of play, `<territory>.sop.main`.

Every other package, a Project, regular work, ad hoc work or a secondary State of play, is a node beneath the apex. Its id is `<territory>.<slug>`, with a further dot segment for a node beneath a node, as `ki.cairn` beneath `ki.apex` and `personal.rig.laptop` beneath `personal.rig.apex`. Its level is `regular`, or `project` where it carries one Project, the id naming no kind. Each names as `ki-parent` the node of its own territory whose authority it sits under, its apex or a node beneath it; a sub-package names its parent package instead. Any node can split its authority by adding nodes beneath it, and nodes fold back up when they are no longer needed, so a Project sits where the authority it needs is. A node covers everything beneath it, read from the `ki-parent` links, and work with no package yet belongs on the roadmap, not in any package. A check confirms that each parent resolves, stays within its territory and closes no cycle.

<a id="cascade-down"></a>

**Work cascades down the tree and stays down:** delegate work down, own it where there is no one to cascade it to, and escalate up. This is the tree's governing principle, and every rule that moves work between packages, in this standard and in `ki-coordination`, follows it.

- **Delegate down.** A node passes work to the next node down that owns it, and that node keeps it.
- **Own it if there is no one below.** Where the node the work would go to has no one seated, no seat under its `ki-workers` or only a vacant one, there is no one to cascade it to. The node holding the work owns it, or the actor a vacant seat's `carried_by` names where it names one, and does it itself, through its own runs where it delegates. It never leaves work on an empty node, and never waits for a seat to be filled.
- **Escalate up.** Only a real escalation comes back up: a decision beyond the node's remit. A node never passes work back up because it got no response, and never because the work is hard.
- **A keyholder drives its own package to clear.** Work is pushed down to the package that owns it, as far as it will go. Each keyholder drives each of its packages until it is a [clear package](#clear-package): it restarts its stalled steps, puts right its Now and Held, and keeps every question and action for the owner in its change document's Open section, never kept on an Orca item. The guardian routes only what has no owner yet, and seats an owner for it.
- <a id="clear-package"></a>**A clear package** has no work in progress and nothing waiting, has every question for the owner written in its change documents' Open sections, and has had nothing new pulled into it from the roadmap without thought. A maker with no package is clear when its own work is done. Being a clear package is the state a keyholder drives each package towards; it is not the **Strip back** step that starts regrouping an area for maintenance, under `ki-coordination`'s [Strip back, for maintenance](../../ki-coordination/references/standard-territory.md#51-strip-back-for-maintenance), which empties an apex package of all but its rollouts.
- **Confidence is no grant.** High confidence never licenses a node to act without coordination: what it does on its own confidence stays within its remit and is told to the node above, under `ki-coordination`'s [Weighing what to do](../../ki-coordination/references/standard-reporting.md#415-weighing-what-to-do).
- **One path.** An escalation travels up the path the work came down, node by node. An apex has no parent, so a matter going up from an apex goes to the guardian by name, the keyholder of `cairn.apex`. The owner may still talk to any node directly.

[Back to contents](#contents)

### 4.3 The shape

A package is its entry file, its change documents and its work documents, each change document with at most one draft file beside it, and any stand-alone HTML page or review image one of them links. Where it holds more than one strand of work, each strand is a sub-package with the same shape; where it holds one, the change documents sit at the top. The layout tree is in [5.1](#51-the-package-layout).

- **The package's `_index.md` is enough to recover.** It holds the state, what is in hand, what waits and who is working, and links to every change and sub-package, so an agent pointed at it knows where things stand.
- **A change document may have one draft file beside it,** holding only the draft of its result, under [4.6](#draft-file).
- **A stand-alone HTML page may sit beside the Markdown page that links it,** where Markdown cannot serve, under [4.6](#html-page).
- <a id="review-images"></a>**Review images may sit beside the Markdown page that links them while a decision is pending,** so the owner can open them from his phone. A PNG, JPEG, WebP, GIF or SVG image is admitted while the package's `_index.md`, a change document or a draft file in the same folder links it by its bare name, as `![Banner on a phone](90-profile-banner.phone.png)`. A change document's larger review set may instead go in a folder named by its slug, `<slug>/` beside `NN-<slug>.change.md`, holding only image files. Each image is kept small, the checker warning on one above 1 MB and failing one above 5 MB. Once the decision is taken the images move to their permanent home, going with the page that links them or with their folder. The store still keeps large binary files out of Git; review images are a narrow exception because the owner must review them beside their material, so they stay only while the decision is pending. An image no Markdown page beside it links, outside such a folder, falls outside the closed list.
- **There are no other package files:** no `state.md`, `decisions.md`, `discussions.md` or `messages.md`, and no focus folders, run reports, briefs, findings or feedback files. The words focus and theme are not used for sub-packages: theme belongs to roadmaps, and focus suggests what is looked at first.
- **No `done/` folder and no empty folders.** A `done/` folder of landed evidence is outside the closed list; finished and cancelled change documents are deleted and Git keeps them, under [4.6](#current-only).
- **Temporary output** belongs in the run's temporary directory, `$TMPDIR/ki-agents/<run>/<name>/`, outside every repository, under the `ki-delegation` [run packet](../../../agentic-ecosystems/ki-delegation/references/standard-background-runs.md#44-run-packet). Scripts, screenshots other than review images, `scratch/` folders and the output of tools never enter a package.

[Back to contents](#contents)

### 4.4 The entry file

A package's entry file is `_index.md`, so it sorts first. It holds two things: the work's definition and its state. The definition says what the work is and where it sits; the state, under [4.5](#45-the-state), says where it stands now. A full example of the front matter, and the field-by-field table, are in [5.2](#52-the-entry-files-front-matter).

**The definition's fields.** Every field takes the `ki-` prefix, as KI defines them all, and is kebab case after it, under the [format format](../../../keystone/ki-authoring/references/standard-formats-format.md#42-front-matter). The keys inside a `ki-workers` entry or a `ki-raised` entry keep their names, and the checks read only top-level fields. A field written in an old form, without the prefix, as `since`, or in snake case after it, as `ki-created_at`, is read as its `ki-` kebab name and warned on until packages are swept. The definition's field set is closed: its fields and the state fields of [4.5](#45-the-state) stand together, and nothing else.

The definition fields fall into four groups.

- **Identity:** `ki-id`, `ki-level`, `ki-label` and `ki-project` say what the node is. `ki-id` is the work's dotted id and agrees with its folder; a sub-package's is `<parent id>+<slug>`. `ki-level` is root, territory, regular or project; the root is `cairn.apex` alone, and a sub-package takes its parent's level, or regular beneath the root or an apex. The optional `ki-label` is a title with an inventory host or category requirement suffix, never a session seat. `ki-project` is required at project level and absent otherwise, and is the Project note's slug, the node's own slug in its id.
- **Place in the tree:** `ki-parent` names a node of the same territory, `cairn.apex` for a `cairn.*` node, or a sub-package's parent package. It is required on every node except the root and a territory's apex, which carry none. `ki-territory-mode` is required on every territory apex and forbidden on every other package. Its value is exactly `delivery`, `maintenance` or `unattended`, chosen by the owner and stored explicitly. No missing value defaults to delivery; no retired value is translated silently. RECORD-4 fails missing, invalid and misplaced fields. The kind governs work under [Area kinds](../../ki-coordination/references/standard-territory.md#area-kinds); an unattended kind does not replace the required grant and window.
- **Who holds it:** `ki-worker` and `ki-supervisor` are each a holder. `ki-role` is the package's role, one role from [the role catalogue](standard-roles.md#43-role-catalogue); a package without one is warned on under [the role migration file](migration-roles.md).
- **Where and when:** `ki-repositories` lists the repositories the package mainly works in, each named `<territory folder>/<repository>`, and is empty where it works in none. `ki-primary-repository` names the one of them that is the package's main repository, in the same form, and must also appear in `ki-repositories`; it is required whenever `ki-repositories` is not empty and absent otherwise, and RECORD-2 fails a package that lacks it or whose value is not in the list. `ki-records` is optional and lists the records the package was pulled from, under the [three places](#three-places), each by its full record id, never a short one; each links to its record by the id's prefix through the ki registry, and the record's state is never copied. `ki-created-at` is optional, the UTC time the package was created, no later than `ki-since`.

Territory work is the territory's apex, id `<territory>.apex`, its State of play. `apex` is never the second and last segment at another level, and `ki-level: root` belongs to `cairn.apex` alone. A sub-package takes its parent's level, except that one beneath the root or a territory's apex takes `ki-level: regular`. The level is the one authority for the kind of work: not the title, a native session name, the folder name, the repository declaration, an output style, a hook line or a cached copy.

**The routing description.** The `ki-description` is required and is written for routing, in a skill description's voice: third person, what the work does, then "Takes ..." naming the kinds of unit it accepts, then "Not for ..." naming the neighbouring works by id. It runs to one to three sentences and at most 500 characters, and is tested against a handful of ambiguous routing examples. There is no `active` or `accepts` field: every state except `finished` can receive, and a work winding down says "Not taking new units" in its description.

**The body.** The body has a fixed sequence of headings, set out in [5.3](#53-the-entry-files-body): Goals, Scope, then an optional one-line Values, then, on a territory's apex alone, an optional Focus, then Now, Held and Changes.

- **Goals** are the node's **direction**: the standing goals of the work, stable across its waves, as few as it needs. For Project work the first line links the Project note's `outcome` and never restates it; for regular work it links the Activity note; for territory work, the Charter. Links point upward: the package names its Project, and the Project note never links down.
- **Scope** is the node's **remit**: `In:` and `Out:` lines, In naming what the work may decide and do, and Out what goes up or belongs to which other work, by id. It also carries a line saying the package works mainly in the repositories `ki-repositories` names and may still change others, and its [Signposts](#signposts). This is what State of play reads when two descriptions both match.
- **Values** are optional: one line linking the shared values, written once in the Work Process note under an Enactment record, and adding any the work holds itself.
- **Focus** is optional, on a territory's apex alone (`<territory>.apex`, and `cairn.apex`) and rejected on any other package. It is the standing chain of bot focus, which bot works on what, and the apex coordinator's mode, pass-down or spokesperson, so that the owner can talk to each bot directly on its own focus.
- **Now** and **Held** are the state's body, under [4.5](#45-the-state).
- **Changes** links every change document and every sub-package, one list item each, saying in a line what it is and where it stands.

Each section says something, if only `None`. Nothing else belongs in the entry file: no history, evidence or discussion. Direction and remit need no section of their own: a node's way of working is part of its remit. The node changes it where the change reaches only it and its children, and proposes it up the tree where it reaches wider, as the Cairn apex's [change 00](https://github.com/krisb/ki-cairn-store/blob/fa651a2c309ff338acf15b533d84820809fd5c7e/work/cairn/cairn.summit/00-authority-tree.change.md) sets out.

<a id="signposts"></a>

**Signposts say where a matter goes when it is not the node's own.** A leader that meets something with wider reach does not take it straight to a skill or a guild's lead, because its coming up probably has wider implications. It goes up to the node that can see them all, which delegates it back down. Scope ends with a `Signposts:` line, then a short list of triggers, each saying what comes up, to whom and how. Every package inherits the defaults below and lists only what it adds; a package that adds nothing writes `Signposts: the standard's defaults.`

```markdown
Signposts: the standard's defaults, and:

- **A skill and what the Cairn shows disagree** - to ki.apex's keyholder, as feedback, for the guardian.
```

The defaults follow the rule that [work cascades down](#cascade-down): a matter goes up the path the work came down and comes back down from the node that can see all it touches, and the owner may still talk to any node directly.

- **Wider reach goes up, never sideways.** A matter that reaches beyond the node and the nodes beneath it, such as a skill, a standard, the work model or anything crossing packages, goes to the parent's keyholder. It goes as feedback by Orca mail between sessions in Orca, otherwise through the agent host's messaging or a meeting, under `ki-coordination`'s [Steer and feedback](../../ki-coordination/references/standard-reporting.md#416-steer-and-feedback). Where the parent has no one seated, its keyholder is the one above it, under [Writers](#49-writers). Each node settles what reaches only its own subtree and passes the rest up, node by node; an apex, which has no parent, sends it to the guardian by name, the keyholder of `cairn.apex`, which stands apart from the trees. A skill, a standard and the work model reach every territory, so they reach the guardian. A node never takes such a matter straight to a guild, its lead skill or another leader, even one that is running.
- **The guardian sends it back down.** It delegates the matter down the tree to the node that owns it: for a skill or a standard, the guild that `ki-keystone`'s [guild map](../../../keystone/ki-keystone/SKILL.md#the-guild-map) names, through that guild's package; otherwise the leader whose Scope covers it. Where that node has no one seated, the nearest seated node above it owns the work.
- **The owner's word given at a node.** When the owner gives a leader a decision directly that changes a standard, a skill or the work model, the leader applies it to a change document of its own package and sends it up, as above, to land. It does not change the skill or the standard itself.
- **A long-standing request** left with the owner is flagged up a level at a time, under `ki-coordination`'s [Long-standing requests](../../ki-coordination/references/standard-territory.md#43-long-standing-requests).
- **The work stays down.** Only the matter goes up. The node keeps doing what its remit covers, and a signpost grants no authority to the node it points at.

<a id="mixed-items"></a>

**A mixed item is split where it lands.** An incoming item that holds work for more than one owner is split by whoever receives it, and each part goes straight to its owner, never up the tree to be split there. The owners settle any overlap between themselves. Sending a part to its owner, and the owners settling an overlap, is not a sideways move under the Signposts defaults: the parts are their owners' work, not a matter beyond the receiver's reach. Anything that changes how areas work together still goes up to the parent's keyholder, as the [Signposts](#signposts) defaults set. Work on one shared surface is not a mixed item: it goes whole to the surface's owner, under the role standard's [rules of the role model](standard-roles.md#47-rules-of-the-role-model).

[Back to contents](#contents)

### 4.5 The state

The state lives in `_index.md`: its state fields, at most five Now lines, Held and `ki-workers`, with no history. It is rewritten in place at every move, so the package's Git log is the history of the work's moves. The state fields, each with its presence and values, are tabulated in [5.4](#54-the-state-fields).

**The fields.**

- `ki-state` is the one required marker of where the work lies: with the worker, with the supervisor, in a handoff either way, or finished. A package still carrying the retired state `on-hold` is warned, never failed, so it can move to the state its work lies in.
- `ki-target` names the holder the work is in transit to; it is required when `ki-state` is `handoff` and absent in every other state.
- `ki-since` is the UTC time of the last move and is required.
- Optional timestamps record the supervisor's receive, the last heartbeat while with a worker and the last mark.
- `ki-blocking` may be true only while `ki-state` is `handoff-to-supervisor` and the worker sent the work back with a blocking query; an earlier blocking query does not justify keeping it true after the state moves on.
- `ki-method-read` names the short ki-agent-backpack revision whose coordination and work-package guidance the worker last read; it replaces the body line a coordinator once wrote under its refresh rule, and setting it confirms that a `REFRESH` message has been acted on, under `ki-coordination`'s [Refreshing this guidance](../../ki-coordination/references/standard-coordination.md#482-refreshing-this-guidance).

**Derived, not stored.** The holder the work lies with now and its role are worked out from `ki-state`, `ki-target`, `ki-worker` and `ki-supervisor`, never stored. Timestamps use UTC RFC 3339 second precision; quote `ki-label` in YAML where it contains `>`. There is no `title` field: a package's id and its place in the tree name it, and a view works out its words from them.

**Thread capabilities.** Four fields record the thread capabilities under `ki-coordination`'s [Thread capabilities](../../ki-coordination/references/standard-listening.md#thread-capabilities): `ki-listening-enabled`, `ki-listening-status`, `ki-syncing-enabled` and `ki-syncing-status`. `-enabled` says whether the thread has the capability, and `-status` says whether it is on now; the banner's mode lines read both. If `ki-syncing-enabled` is true, `ki-listening-enabled` must be true, because a syncing thread is always a listening thread. These are the fields the Work Process note's Observatory fields read through `ki work status`.

**Workers.** `ki-workers` lists the package's seats, live or vacant, each with its binding, under [the role standard's fields](standard-roles.md#45-role-fields); presence stays in the actor's roster file. It is absent or empty when the package has no seat, since a node may have no worker, as when a seat above carries it under [sub-packages](#47-sub-packages).

**Raised interrupts.** `ki-raised` is the mark of a raised interrupt, as the Cairn apex's [Rooms (50)](https://github.com/krisb/ki-cairn-store/blob/4fcaf48d8c9d3c280021a5cdc758bb770310e688/work/cairn/cairn.summit/50-rooms.change.md#46-decided) sets out. The guardian adds an entry when it raises a query to the owner under the same change's [Timed and indefinite stand-downs](https://github.com/krisb/ki-cairn-store/blob/4fcaf48d8c9d3c280021a5cdc758bb770310e688/work/cairn/cairn.summit/50-rooms.change.md#49-timed-and-indefinite-stand-downs), which lets news from a background-only or stood-down actor interrupt the owner only through the guardian; it removes the entry when the owner answers the query or the query lapses. An entry holds only the query's tag and when it was raised, never its text, and the field is absent, not empty, when nothing is raised. Only a guardian's package carries it for now. Cairn reads the field read-only for its map, using only each entry's `tag` and `since`. An example is in [5.4](#54-the-state-fields).

**The body of the state.**

- **Now** holds at most five lines: what is running, what lies with whom, since when. It holds the present only.
- **Held** holds work waiting on a named decision or event, one line each naming the open change that waits and its release condition, never a date. Dates are tested under [dated waits](#dated-waits), which, where the work needs something that will not exist until then, send it to a roadmap checkpoint. A Held line points at the change and sets nothing aside. Held also carries work the package's holder owes another actor that can wait, which stays in the sender's Held and goes as one message per receiver when the session drains, as [waiting work](#420-waiting-work) sets. Deferred deliverable work becomes an unadopted triage record in its home repository under `ki-work next`'s [capture rule](../../../keystone/ki-work/references/standard-next-work.md#432-capture-substantive-prospective-work). Ideas go to the territory's [ideation](../../../keystone/ki-work/references/standard-project-registry.md#48-rooting), naming the Project they would serve, to the Inbox, or to a record through `ki-work next`. Neither stays in Held.
- **Workers** are the live seats, one entry each; a seat that has ended leaves the list.

**Pitfall: an `_index.md` summary goes stale fast** (a lesson from an overnight run, `ki.cairn`'s Overnight UI (52), steps 53 to 55). A Now line or a Changes summary written at one move is wrong by the next. So the session that makes a move rewrites every line it touched in the same commit, and a reader checks the change document before acting on a summary.

**No history.** The recap since the mark reads the package's Git log, so nothing needs a dated log in Now or Held. Evidence, such as commit identifiers, test counts and artefact hashes, lives in the run report and the commit; the state may link one, not copy it.

**An actor's state and its package's.** An actor's state, on its roster entry, and its package's state, its `ki-state` and `ki-since`, are independent, each recorded in its own place, though often aligned. A stand-down sets nothing aside: the package's changes stay open under [no setting aside](#no-setting-aside).

- **While an actor is stood down,** a request for it goes into its package, a change as a change document and a short request as a message, never to the actor.
- **What cannot wait:** the guardian tells the owner about anything that cannot wait for the return, because of a deadline or because the pilot group is blocked, and the owner brings the actor back early or moves the item to a working seat.
- **Meanwhile** the guardian acknowledges and answers for the stood-down actor's package but takes none of its work forward.

Standing an actor down and bringing it back are `ki-coordination`'s [stand-down rules](../../ki-coordination/references/standard-holds.md#42-standing-a-seat-down).

[Back to contents](#contents)

### 4.6 Change documents

Change documents carry the work. A package's agreed outline, its steps and its open points all live in them, so the entry file stays a short, current summary.

- **Naming and numbering.** Each is `NN-<slug>.change.md`, under `ki-authoring`'s [change format](../../../keystone/ki-authoring/references/standard-formats-change.md), its slug lower-case kebab case. They are numbered in tens by group, in the order they are taken, with gaps for new ones. The number is always two digits, never three; a package that needs more numbers is split into sub-packages.
- **They are called by name, not number.** The number is only a change document's priority; its name is the slug after the number, in sentence case. Wherever one is mentioned in a reply or in text the owner reads, it is called by that name in plain words, as "Case website", never "change 70" or "70" alone, and a link to it sits on those words, as `[Case website](70-case-website.change.md)`; a change document names its own number only where a check reads it, such as a Defer clause's release. Replies follow `ki-coordination`'s [Links and wording](../../ki-coordination/references/standard-reporting.md#43-links-and-wording).
- **Decisions are applied to the change document they belong to.** When the owner decides, the decision is applied to the change document's outline or Steps and its question removed from the Open section, and then the work acts on it. The output, a skill, `AGENTS.md`, a note or the site, carries the result, and the change document is deleted once its work has landed. No change document or `_index.md` keeps a decision log, a `Decided` section or the owner's words; Git history is the only trace. Review and graduation are `ki-work design`'s.
- <a id="current-only"></a>**A package holds current understanding only.** A finished or cancelled change document is deleted outright, and Git keeps it. An `_index.md` and its change documents say only what is true now and what is next: no progress log, no record of who said what, and no superseded or resolved text. A change document stays about 30 KB or less, and an `_index.md` about 15 KB or less, the tidy deleting what is no longer current when either is passed. Lines the owner has named must-not-lose, such as `tn.apex`'s, stay. There is no `done/` folder to move evidence to. The audit warns, as a heuristic, on a size past those limits, on a heading that opens with a date or is named a log or history, and on a line that opens with Superseded or Resolved; it cannot tell whether other prose is current, so that part, and whether a finished change document is still standing, rely on review.
- **A change document that runs past about 1,500 words or holds a `Decided` section is due a tidy,** which applies its decided points to the outline or Steps, removes them, and deletes the document once its work has landed.
- <a id="no-follow-up-steps"></a>**A change document never carries a step that only waits to check on something later.** A step such as "in a week, check the sync has held" would keep the document open after its work has landed. Such a check becomes a follow-up roadmap record, or a record held `waiting-for` with a `review` date, under `ki-work-roadmap`'s [hold](../../ki-work-roadmap/references/standard-work-item-format.md#48-hold), and the change document is deleted once the rest of its work has landed.
- <a id="draft-file"></a>**A change document may have one draft file beside it,** `NN-<slug>.<word>.md`. Its number and slug are the change document's own, and its word is one lower-case word naming what it drafts, never `change` nor a word naming a file kind the closed list bars (work, state, decisions, discussions, messages, brief, report, findings or feedback), as `20-site-layout.layout.md` beside `20-site-layout.change.md`. It holds only the draft of the change's result, the text that will land in the output's own home, and nothing the change document carries: no outline, Steps, open points or decisions. It is a file, not the `draft` status a change document carries while its outline is agreed. It is not a change document, so the length and `Decided` check does not read it and the Changes section need not link it. It is deleted with its change document, and a draft with no change document beside it, or a second draft of one change document, falls outside the closed list.
- <a id="html-page"></a>**A stand-alone HTML page may sit beside the Markdown page that links it,** `<name>.html`, where Markdown cannot serve, such as an interactive or 3D view. Markdown in the package stays the rule for anything the owner is to look at; the HTML page is committed beside its page and opened in the owner's own browser, never published elsewhere. It is admitted only while the package's `_index.md`, a change document or a draft file in the same folder links it by its bare name, as `[Assembly view](80-3d-robots.assembly.html)`, and it goes with the page that links it. An HTML file no Markdown page beside it links falls outside the closed list.
- **Open points live in a change document's Open section,** in full, and nothing already answered stays there. An answered question leaves Open in the same commit its answer is applied to the outline, Steps or Changes, as one line, and a note such as "Decided and done" or "Answered:" left under it does not count, and no `_Answered <letter>_` marker is left; Questions read None by `agreed`. A question overtaken before it is answered is struck through as withdrawn, under `ki-authoring`'s [change format](../../../keystone/ki-authoring/references/standard-formats-change.md). Every question there is a good question, with labelled Context, Recommendation, Confidence and Reasoning, as [the authoring standard](../../../keystone/ki-authoring/references/standard-authoring.md#48-a-question-for-the-owner) sets; one missing a part is not asked.

**Who owes what: Defer, Blocked and Do.** Open items in a change document are sorted into piles by clauses at their ends, so that a reader of the files, such as the Wayfinder or `ki work banner`, can work out each actor's piles without being told. The exact forms and the patterns the checks match are in [5.5](#55-the-clauses-on-open-items); what each clause means is here.

- <a id="defer-clause"></a>**An open item is do unless it carries a Defer clause or a [Blocked clause](#blocked-clause).** This is Eisenhower's do and defer, narrowed by [dated waits](#dated-waits). Nothing marks do. A deferred question in the Open section's Questions, or a deferred unticked step in Steps, ends its item with one clause naming its holder and its release. The release names work or an external condition; it is not a date kept inside the package. The `until` form in [5.5](#55-the-clauses-on-open-items) is the legacy form, still read so that the do and defer piles of a package written before the rule stay true, and FOLDER-13 warns on it until its work moves out as a [dated roadmap checkpoint](#dated-waits). New work waits on a date nowhere in a package. A defer-until request first takes the dated-waits test below; where the date is real it becomes a checkpoint, never a new `until` clause. A release can be a change document in hand, in this package or another, written as a relative Markdown link to the change being waited on and optionally naming a step; or, plain text for a wait on something outside the store: a team merging a pull request, a person sending a file, another territory's work. The two forms are told apart because the plain-text form contains no Markdown link and does not end in a parenthesised number. **One form for a dated release**: where a release is a date the package keeps, such as a wait that fires within a day under the [trigger rule](#dated-waits), it is plain text written as a plain date, `**Defer:** owner · after Saturday 12 December 2026`, the weekday, day, month and year in full, and never `until <date>`. The `until` form is legacy only: read, warned on by FOLDER-13 and never written.

  The holder is `owner` for the owner, `run/<name>` for a running agent, and otherwise the actor's name as its roster file spells it, as `Alder`. The banner shows the date for reading in local time, shows a change link's text, and shows plain text as written. The clause sits once, at the end of its item read whole with its continuation lines, and is removed, not edited to say done, when the item is released.

  An open question with no Defer or Blocked clause is the owner's do, and an unticked step with no Defer, Blocked or [Do clause](#do-clause) is the package worker's do, whatever its **Waits on** says. The worker is the name of the seat's actor in the roster, else its actor id, else `worker`, a sub-package's steps taking its parent's worker. The banner names a step by its bold lead, or `<change slug> step <n>` where it has none, and names the package of an `after` link outside the package it shows. The owner defers with `defer <thing> after <work>`. `defer <thing> until <date>` first takes the [dated waits](#dated-waits) test, then writes a dated roadmap checkpoint rather than a clause where the item needs something that will not exist until then, and otherwise drops the date and leaves the item open, under `ki-coordination`'s [States and moves](../../ki-coordination/references/standard-coordination.md#45-states-and-moves). The banner counts and lists both piles under its [Banner](../../ki-coordination/references/standard-coordination.md#46-banner).

- <a id="blocked-clause"></a>**An open item that cannot move carries a Blocked clause instead,** so a reader of the files counts and lists the blocked pile, marked with the glyph ⛔, from the clause alone. A blocked question in the Open section's Questions, or a blocked unticked step in Steps, ends its item with one clause naming its holder, when the block began and what holds it. What holds it is either plain text, or a link to the change document it waits on, in this package or another. The holder is the Defer clause's, the date ISO and the time UTC, and the clause sits once, at the end of its item.

  An item carries one of a Defer, Blocked and [Do clause](#do-clause), never two. Deferred work waits by choice for its release, an external wait included, which is defer and never blocked; blocked work is truly stuck, unable to move until what blocks it does. A blocked item counts as blocked, never do or defer, and the banner lists it with its holder and with the date it began as its time, under `ki-coordination`'s [Banner](../../ki-coordination/references/standard-coordination.md#46-banner). The clause is removed, not edited to say cleared, when the block clears, and the item is do again unless a Defer clause takes its place. FOLDER-10 warns on a malformed clause, on two clauses on one item and on a link that reaches no change document.

- <a id="do-clause"></a>**An unticked step that is the owner's own action carries a Do clause,** so a reader of the files counts and lists it as the owner's do and not the worker's, as a step for the owner to upload a banner image. The clause is `**Do:** owner`, the holder fixed as `owner`, and ends its item once. The banner counts and lists the step as the owner's, under `ki-coordination`'s [Banner](../../ki-coordination/references/standard-coordination.md#46-banner). An unticked step with no clause is still the package worker's do, and an open question with no clause is already the owner's do, so the clause is for steps and FOLDER-10 accepts it on a question without a warning. An item carries at most one of Do, Defer and Blocked. The clause is removed when the step is ticked, and FOLDER-10 warns on a malformed clause and on a second clause on the same item.

- <a id="decision-or-to-do"></a>**A decision for the owner is always a question, never a to-do.** It is written as an open question in a change document's Open section, never as a step with a Do clause or as an action in the Open section marked `Action for the owner, not a question:`. Those two forms are the owner's to-dos, owner's actions whose done form [5.5](#55-the-clauses-on-open-items) sets: hands-on jobs that only the owner can do, such as uploading a banner image or copying memos off a phone. A reader of the files, such as the Wayfinder, tells decisions from to-dos by form alone, so it marks as "may be a decision" any to-do whose text, after any marker, opens with Decide, Choose, Answer, Confirm or Say whether. The package's keyholder rewrites any such to-do that is in fact a decision as a question in the Open section, and words a real hands-on job by what is to be done, as "Ring the venue to confirm the booking"; the reader never moves either.

- **An Orca item is only a pointer.** An Orca item, or any host's equivalent, is a doorbell: it says something needs the owner and links to one question or step in a change document. It holds no question, answer or work of its own, and it closes once answered, the answer applied in the change document.

<a id="work-documents"></a>**Work documents** (a first version, to be iterated). A package holds two kinds of document: change documents carry the decisions and the steps that roll each out, and a work document, `NN-<slug>.work.md`, carries the work being delivered, one row per item. The roadmap stays separate. A work document is a Markdown file with one pipe table per `##` group, each row an item, in these columns, which the Wayfinder's Work focus reads by name:

| Column | Holds |
| --- | --- |
| Type | `Feature` (something the owner sees) or `Task` |
| Item | what it is, in plain words |
| Came from | who asked and when, such as "the owner, Focus review" |
| Stage | a feature: Designed, Built, Checked, Released, With you, Signed off; a task: To do, Doing, Done |
| Feedback and follow-up | opens with 🔧 and who has it where something is open, or — where nothing is |
| Links | the change-document decisions behind it, by tag, and its mock-up |

Who moves what: the package's coordinator adds each row and puts the owner's feedback against it as the owner gives it; the builder sets Built, the reviewer Checked and the housekeeper Released when it installs; the coordinator sets With you and Signed off on the owner's word, and moves a task's stage. Whoever moves a row's Stage writes the date and who in the same edit, as `Checked (11 Dec 2026 08:40 UTC, Cedar)`; only the current stage carries it, and the Work focus hover reads it. The time is optional where the record gives only a day, as `Released (4 Dec 2026, <actor>)`, and who may read `inferred from <evidence>` where nobody recorded the move. Each writer commits the file by path. A change document says what was decided and how it rolls out; the work document says where each delivered item stands. The Work focus shows every work document across the packages. A feature at Signed off is finished like a task at Done and stays in the work document; the Work focus folds both away by default, with the Done and Later rows it already folds away. The Work focus also offers a With you view of the features at With you, awaiting the owner's Signed off, those with nothing open in Feedback and follow-up first; a quick fix still at Released with its batch check owed is not in it.

A row moves through its stages in order, with two exceptions. A **quick fix**, a change to text, a token or a single component that the owner's mark-up already designs ([`ki-design-system`](../../../design/ki-design-system/SKILL.md)'s gate, in its section 4.8, says where the line falls), is Designed when its decision is recorded, and may be Released before it is Checked: it stays at Released while Checked follows in a batch, its Feedback and follow-up reading `🔧 <reviewer>: batch check owed` until then; the sign-off clears that and records who and when in the Stage note, and a batch finding returns the row to Built. A **reduced slice** moves on the slice that shipped, its Checked sign-off names the slice, and what was left sits in Feedback and follow-up, holding the row short of Signed off. The row also carries the compromise log, attended work included: what was asked in Came from, what shipped in Item and Stage, what was left in Feedback and follow-up.

The work document is the hub for a piece of work: design documents, mock-ups and evidence hang off its rows through the Links column, so it may become a central concept; not expanded yet.

[Back to contents](#contents)

### 4.7 Sub-packages

A sub-package is one strand of a package's work: a package in miniature, with its own `_index.md` and one or more change documents, in a folder of the package named by a lower-case kebab slug. A package with one strand needs none.

- **Identity:** its id is `<parent id>+<slug>`, as `hnr.apex+website` in `work/hnr/hnr.apex/website/`, under `ki-coordination`'s [Work naming](../../ki-coordination/references/standard-opening.md#42-work-naming): `.` builds a package's name and `+` adds a strand. Its folder is the slug, and its `ki-id` and H1 agree with the parent's id and that slug. The earlier `<parent id>.<slug>` is read under [the role migration file](migration-roles.md).
- **Form:** the package's shape, its `ki-level` the parent's, except under the root or a territory's apex, where a sub-package takes `ki-level: regular`, the one exception. Its `ki-parent` names the parent package, so it sits in the tree beneath its parent.
- **Sub-package or node:** a strand the parent's own seat works is a sub-package; a strand that needs a seat of its own is a node of its own beneath, `<territory>.<slug>`, with its own package. Most territories run their work through the apex's package, with sub-packages where a strand needs its own.
- **One seat:** an actor's `actor:<id>` stands in one `ki-workers` entry across `work/`, under [the role fields](standard-roles.md#45-role-fields). So a sub-package, or a lower package, that a seat above carries keeps its `ki-workers` empty or its seat vacant, never a second entry for the carrier, and a check that finds such a package with no seat reads it as carried, not missing. A vacant seat may name its carrier in `carried_by: actor:<id>`, as a package carried at the owner's request by an actor whose seat is not above it. `carried_by` is not a seat, so it never counts against the carrier's one seat, and without it the carrier is the nearest filled seat above.
- **Links:** the parent's Changes section links it.

[Back to contents](#contents)

### 4.8 Messages

The message queue has retired: a package keeps no queue of its own and the Cairn store keeps no `messages/`. Work for another package goes along the tree as steer or feedback, save the parts of a mixed item, which go straight to their owners under [mixed items](#mixed-items), and the receiving package's holder, or the root's guardian while none holds it, records it in its change documents, Now or Held, under `ki-coordination`'s [Work between packages](../../ki-coordination/references/standard-messages.md#messages-between-work). Sessions talk by Orca mail, under `ki-coordination`'s [messages standard](../../ki-coordination/references/standard-messages.md#42-orca-mail-and-the-cairn-beacon), in a meeting, under `ki-meeting`'s [meeting standard](../../ki-meeting/references/standard-meeting.md), or, for a session outside Orca, through its agent host's own messaging. That conversation carries no authority, and nothing in it binds a package until its holder records it.

Owner feedback on a document the work produced reaches the package the same way, as a message rather than a feedback file. Each point is recorded in the change document it reaches as what is to change, not in the owner's words.

[Back to contents](#contents)

### 4.9 Writers

Every writer is named, and every other party only reads. This standing contract implements the ownership set out in [4.1](#41-activation-and-ownership) and is the contract other skills, tools and runs check in on:

1. **One owner sets the shape and the tidy rules:** this standard sets the closed list, what each writer may write and how a deletion is made.
2. **Every other writer is named** with its permitted kinds, in the table below.
3. **Only the package's own work deletes.** Runs, other work and tools never delete there.
4. **A check backs each writer mechanically,** through the [rubric](rubric.md); the judgement whether an outcome has a durable home stays with the package's keyholder under `ki-coordination`.

| Writer | Writes | Never |
| --- | --- | --- |
| The package's keyholder† | `_index.md`, its change documents with their draft files, its work documents, and sub-packages, and tidy deletions | Another package |
| The builder, reviewer and housekeeper on a row | That row's Stage in a work document, as [work documents](#work-documents) sets | Any other cell or row |
| A background run, design runs and `ki-work design` included, or a seat working to the keyholder's brief | The change document its brief names in the package the brief names, and that change document's draft file | Any other kind, its report included, and any other document or package; the brief grants no keys |

† The keyholder is the actor seated at the package, as its `ki-workers` name it. A package with no seat, or only a vacant one, is held by its parent node's keyholder, an apex's by the guardian since it has no parent, under the rule that [work cascades down](#cascade-down), who writes in it as its keyholder until a seat is taken. Where its vacant seat names a carrier in `carried_by`, that actor holds it instead and writes everything in it but the seat entry and `carried_by`: the parent node's keyholder keeps those, setting, changing and removing them, and seats the role. An escalation from a carried package goes to the carrier, then up the path to the parent node's keyholder. Every other party writes nothing in a package: it asks the keyholder in a meeting or a conversation.

**Seeding a new package.** A new package is seeded by its parent node's keyholder, usually the guardian, or by any session the owner points at it on the owner's word, which holds the new package's keys while it seeds it. It writes `_index.md` Handoff to worker, `ki-state: handoff-to-worker`, until the owner opens it, with the package's first step as the top line of its Now, and a first change document only if there is a change to carry. Whatever must be done first on pick-up stays the top line of Now. A package is created in the state its actual move supports; an absent package never implies `with-worker`.

**The description.** The `ki-description` in `_index.md` is written at seeding by whoever seeds the package, and afterwards by its keyholder; anyone else proposes a change to it to the keyholder. Readers, such as `ki work status`, the Observatory and the rubrics, change nothing; a change of shape names them as consumers.

**Changing hands.** A seat changes hands by acknowledged handover. The old seat reconciles its runs in flight, queued launches and pending writes, stops launching for the package and commits the change to `ki-workers` in one coherent write; the new seat acknowledges before it acts and takes supervision of the reconciled runs. Before it stops, the old seat also brings its package current, lists what is in flight and what lies with the owner, and says what the new seat must know first. A closed or quiet session, a missing binding or an old last-seen time transfers nothing, and there is no timeout takeover. Uncertain ownership is reported. A node acting for a package whose session is idle, under `ki-coordination`'s [acting for idle work](../../ki-coordination/references/standard-territory.md#411-territory-work), takes over nothing.

**Runs.** A run brief names its reporting package separately from the product repository; the package's keyholder receives the result. A classification change reconciles running work and report destinations before rerouting anything.

[Back to contents](#contents)

### 4.10 The tidy

The tidy is the pass each package receives to reach the shape, and to keep it. It is what stops a package turning into an archive: only what is current stays, and what is not is deleted, Git keeping it. The pass has twelve parts:

1. **The shape.** The entry file is `_index.md`; the state folds into it, live decisions are applied to the change document they belong to, and open points move into its Open section.
2. **Consolidate.** Keep only what is current. Delete anything whose outcome has a lasting home: a commit, a record, a standard or `AGENTS.md`. Git keeps the history.
3. **Sub-packages.** Each strand of work becomes a sub-package with its own `_index.md` and change documents, or its changes come up to the top where the package has one strand. Retire one that has ended; merge ones that overlap.
4. **No empty folders.**
5. **Identity.** `_index.md`'s `ki-id`, `ki-level`, `ki-role` and H1 match the package's current work id and the role catalogue.
6. **The state is now.** At most five Now lines, waiting items under Held, live seats under `ki-workers`, no history.
7. **Every open point is in a change document's Open section,** in full, and nothing already answered: no `_Answered <letter>_` marker is left.
8. **Every rule has a home.** A decision that changes how work is done goes into the standard that owns the practice or, if local to one repository, that repository's `AGENTS.md`.
9. **The roster is current.** The package is registered under its current id, with nothing left under an old id.
10. **Earlier copies listed.** Any copy left elsewhere after a move or rename is listed, and removed only on its owner's word.
11. **Review images go home.** Once a decision is taken, its review images move to their permanent home, and the copies in the package, beside the page that links them or in a change document's `<slug>/` folder, go in the same commit as the change document, as its draft file does.
12. **Only what is current stays.** A change document over about 30 KB, or an `_index.md` over about 15 KB, and any text that is a progress log, a record of who said what, or superseded or resolved, has what is no longer current deleted under [4.6](#current-only); Git keeps it.

Each tidy ends with a check against the work-package rubric and a short report: what changed, what was deleted and why, and what needs the owner.

- **When:** `ki-coordination` says when a coordinator tidies; regular and ad hoc work tidies at its own next update.

- **How:** in one commit by explicit path, `git rm` of each file named and nothing else, never a folder-wide delete, so that Git history holds every deleted file. A draft file goes in the same commit as its change document, and so do the review images the two link and the document's review-image folder. The deletion is operational work and opens no record. A change whose outcome has no durable home yet is kept, not homed in haste. The rubric lists candidates; a listing is never permission to delete.

- **Who:** each piece of work tidies only its own package. Territory work never tidies another package; it names each package the rubric flags in a message to that work, and the owning work tidies at its next send. The one exception is a finished work's package, which no coordinator reads once the work is Finished: territory work closes it itself under Close-out.

- **Before a handover or finish:** work tidies its package first, so that it holds nothing already dealt with: each change document goes once it has landed, closed done or cancelled; an open change stays open, nothing being set aside.

- <a id="dated-waits"></a>**Dated waits:** the question is whether the date is real. Work, or a question for the owner, becomes a dated checkpoint only if it needs something that will not exist until that date, such as a meeting, the end of a trial or a release. Otherwise the date is a stand-in: remove it and keep the work or question open in its change, where it can move or be answered now, because moving a stand-in date to a checkpoint hides work that could move today. No change in a package waits on a date or a time. Work that can only move on a later date leaves the change as a [dated roadmap checkpoint](../../ki-work-roadmap/references/standard-repository-roadmaps.md#dated-roadmap-checkpoint), a held roadmap record whose review is that date, which brings the work back into play then, where it is pulled into a change again. The change then either closes, `done` or `cancelled`, or carries only work that can move now. The checkpoint goes to the roadmap of the package's own repository, or to the Cairn store's roadmap when that repository has none; the store's roadmap holds the dated checkpoints of store packages whose own repository has no roadmap.

  This narrows Defer and sits beside Blocked and [no setting aside](#no-setting-aside). A `**Defer:** <holder> · until <date>` clause, and a **Waits on** note naming a date, are dated waits, and FOLDER-13 warns on them in an open change's Steps or Open section, a warning rather than a failure so that packages written before the rule can move. A **Defer** clause that waits `after` a change document in hand is not a dated wait: work waits on work and stays open in its change. A **Blocked** clause names what holds the work, not a date. Moving the work to a checkpoint takes it out of the package, which is not setting aside: the checkpoint is a dated record that comes back by itself, where a set-aside change waited out of view with no return.

  **Triggers beyond a date:** a package never sits waiting on a trigger, meaning a date, a session or an outside event. A package whose only remaining work waits on a trigger more than a day away, or on an event with no armed wake, closes back to the roadmap. Where the waiting thing goes depends on what it is ([kinds of work](#419-kinds-of-work)): an external or life task goes to the Harbour, and a work record keeps a roadmap checkpoint carrying the trigger, pulled into a package again when the trigger comes. A wait that fires within a day and has an armed wake, an Orca reminder or automation that starts the package's own bot, stays with the worker, with a Defer clause on the step naming the trigger, so the step is not the owner's and the package is not handed to a supervisor.

- <a id="no-setting-aside"></a>**No setting aside:** a change is only ever open, done or cancelled. A question stays in its change's Open section until it is answered, withdrawn, or cancelled along with its change, or is withdrawn into a follow-up item when the part it bears on is cut out under [little in flight](#little-in-flight). No change, question or package is parked, set aside or put on hold to take it out of view, and no reset, regroup, reconcile, rollout-only wind-down or tidy moves one out of its package while it is open. Work that is not in hand stays open in its change and says what it waits on, by a Defer clause after other work or a Blocked clause, never a date, which [dated waits](#dated-waits) test and, where the work needs something that will not exist until then, send to a roadmap checkpoint. Work no longer wanted closes as `cancelled`, with a closing note naming what replaced it, if anything, and its questions withdrawn with it. A change is closed in its `ki-status`, `done` or `cancelled`, before it is removed.

  The package audit fails a change removed while still open on or after 5 December 2026, the date this rule took effect, and says nothing of one removed open before it: such a change stays in Git history and is not restored unless it held genuinely live work, most having been finished, folded or renamed. It also fails a question marked parked or set aside or moved to a Parked or Set-aside section.

  **A supervisor state means the owner has something to do now**: `with-supervisor` and `handoff-to-supervisor` mean only that the owner has a question in an open change's Open section, or a step carrying a `**Do:** owner` clause and no Defer clause, to act on now. A package with nothing running and nothing for the owner is `with-worker` if its bot has the next move, otherwise it is closed, under [dated waits](#dated-waits) for a wait on a trigger. FOLDER-14 warns on a package in a supervisor state with nothing for the owner.

- <a id="little-in-flight"></a>**Little in flight:** too much in progress is what overloads the estate, so little is started at once. A change in flight is never parked or sent back, under [no setting aside](#no-setting-aside): only work that waits on a real date or trigger leaves it, as a roadmap checkpoint under [dated waits](#dated-waits), and work the owner no longer wants closes as cancelled. It is cut down to the least that finishes it, and everything else leaves it as follow-up roadmap items, captured under `ki-work next`'s [capture](../../../keystone/ki-work/references/standard-next-work.md#432-capture-substantive-prospective-work), so that the change lands sooner. An open question that bears only on a part cut out is withdrawn from the change and written into that part's follow-up item.

- **Close-out:** finished work's package is deleted at the mark that closes it, in one commit, once its decisions' results have landed and its change documents are resolved, their draft files with them, under [4.15](#415-removal-lifecycle). Where the package outlives the finishing thread, territory work closes it at an owner-authorised mark of its own whose report names the package, so that the package is deleted rather than flagged. This is administrative close-out only: it reopens nothing, accepts nothing and settles nothing on the owner's behalf. It first checks that the state is `finished`, every decision's result has landed and other durable information has reached its owners, no change document is left open, and no run of the work is running or queued. If all hold, it deletes the package in one commit by explicit path, `docs(work): <id> close-out`. If any check fails, it deletes nothing and puts one open point to the owner in a change document of its own. A package with an open change never closes: the change closes first, done or cancelled.

[Back to contents](#contents)

#### 4.10.1 WIP reset

The WIP reset is the repeatable procedure that brings an over-full package back to the work in hand, under the [three places](#three-places). It sets nothing aside. The package's owner runs it, in this order:

1. **Gather.** Take everything in the package, steps and open questions alike, and read it beside the roadmap records of the repositories the package names.
2. **Close or keep each change.** Read each change document and decide, with the owner where it is not plain, whether it is done, cancelled or still open. A finished change is closed done and goes at the next tidy; a change overtaken or no longer wanted is closed cancelled, its closing note naming what replaced it and its open questions withdrawn with it; a change still wanted stays open, its questions in Open.
3. **Keep the open work current.** An open change that waits on something says so in a Defer clause after other work or a Blocked clause, and stays in the package; work that needs something that will not exist until a date leaves it as a [dated roadmap checkpoint](#dated-waits), and a stand-in date is dropped. New work that no one has taken up is captured on the roadmaps through `ki-work next`'s [capture](../../../keystone/ki-work/references/standard-next-work.md#432-capture-substantive-prospective-work), never by moving an open change or question out of the package. An open change too large to finish soon is cut down under [little in flight](#little-in-flight).
4. **Keep only the work in hand.** The package keeps its open changes as minimal change documents. From then on, work is only ever pulled forward from a roadmap into the package.

**Sizes are guidance, not limits:** a healthy package has about three live change documents, about ten undone steps and nothing untouched for a fortnight. Going past one prompts a look, not a reset: the guardian's weekly work-tree check flags the package, and its keeper trims, splits, closes changes that are done or cancelled, or keeps it with a reason. The same check counts in-hand work per territory against three, also only a prompt.

**Trigger:** a full reset runs only on the owner's word or the keeper's choice.

[Back to contents](#contents)

### 4.11 Work identity and native sessions

A session in a native client, such as Claude Code, Codex or a Zed tab, comes and goes, while the work it serves lasts; so the package, not the session, is the unit of work. A session is seated in one package and may act in other packages that its coordinating work explicitly stewards. The package identifies the work and its level; the session is an actor, never the unit of work or evidence of stewardship. A local binding establishes identity only, not liveness or write authority.

- **Key:** `<repository name>/<work id>`, such as `ki-principal/ki.ways-of-working`. It is stable across hosts, clients and sessions.
- **Authority:** the entry file's `ki-id` identifies the work and its `ki-level` describes its type. Coordination is an explicitly owner-opened session role on any valid package under `ki-coordination`, not a consequence of level, id, native name or binding. Its opener checks scope, opening authority and coordination capability, preserving any specific owner-approved exception. The native session name derives from the work label; it never decides work identity, level or stewardship.
- **Binding:** the native session identifiers for a piece of work live only in a machine-local runtime file, `~/.local/state/ki/threads/<repository>/<slug>.json`, as Work naming names it. The binding is never committed, never copied into the package, which keeps no runtime identifier under [4.16](#416-prohibited-payloads-and-claims), and never moved between hosts: each host rebuilds its own.
- **Supply:** identity reaches a session through one of three channels, in this order: the agent host's environment and session name, for a session an agent host or a host tool starts; the `SessionStart` hook on startup, resume and compact, where the binding exists; and the pasted opener or thread identity, which names the id and label, where no hook runs.
- **Drift:** a mismatch between the binding, the native name and the entry file is reported in one line and never repaired by the session that finds it; the owner renames by hand, or the work's next update corrects the package.

Until the `ki thread` tooling and its hook registration ship, no binding is written and a session knows its work only from its opener, its thread identity or an explicit id under [4.14](#414-resume-lifecycle).

[Back to contents](#contents)

### 4.12 Optional runtime reminder consumers

Some agent runtimes can nudge a session to update its package. Such a runtime-specific reminder consumer is separately opt-in, and deliberately narrow, so that a reminder can never create or change work on its own. It may act only when its native event contract is independently evidenced and all of the following are true:

1. The repository declares `ki-work-package` and resolves to one physical repository root.
2. The runtime adapter is explicitly enabled in that runtime's own configuration; the portable `ki-work-package` declaration remains an empty capability marker.
3. The adapter receives one exact, human-selected work id from that explicit runtime configuration. It resolves only `work/<territory>/<id>/_index.md` in the Cairn store; directory scans, newest-record selection, runtime-derived names, and archived or nested fallback are forbidden.
4. The resolved record is a regular file that satisfies this standard's identity and closed-schema requirements.

The only first-delivery action is a compact reminder that the already-selected package may need an explicit update. The consumer does not create, update, remove, select, or reword a package file; infer work state or completion; invoke `ki-work recap`; read a transcript or vendor session; or expose a session identifier. Repeated, interrupted, malformed, unknown, absent, or otherwise unsafe input is a quiet no-op. The native runtime adapter owns its event semantics, registration, timeout, exit behaviour, and any actionable failure text; the portable contract supplies no shared hook or fallback.

[Back to contents](#contents)

### 4.13 Update lifecycle

An update keeps the package a true picture of the present. Every send, receive and mark rewrites the state in `_index.md`, its fields, Now and Held, under `ki-coordination`'s [Picking work up](../../ki-coordination/references/standard-bootstrap.md#44-picking-work-up), and otherwise the package changes only on explicit user request or a documented repository-local trigger, such as before context compaction or a known pause. The definition changes only when the work does. A generic Stop event is not authority to create or choose a package.

An update replaces the current state in place. It never appends a moves list, timestamped copies or transcript history. Only sends and the supervisor's receives commit, each subject carrying the move, as in `docs(work): ki.ways-of-working send to owner`; the package's Git log is the logbook.

Write durable decisions, accepted work state, or reusable knowledge to their proper owners before referring to them from the package. The package may name those canonical artifacts; it must not become their only copy.

An update that hands work to a fresh agent follows this lifecycle and nothing else. `ki-work recap` supplies no package update and has no checkpoint composition; the update procedure refuses any repository mismatch, stale baseline, ambiguous work, interrupted update or incomplete work state. The hand-off names the physical repository identity, immutable committed baseline or one complete portable patch against that baseline, scoped authority, result destination, and expected verification. A transcript, runtime session, shared filesystem, or provider snapshot may be available but is never required evidence and cannot replace those portable inputs. The package records concise current state and references to durable owners; it does not embed the patch, become the result store, or take ownership of the delegated work.

[Back to contents](#contents)

### 4.14 Resume lifecycle

Resuming is how a fresh agent picks work up from the package alone. The manual portable flow is deliberately small:

1. Require the user-selected work id or, from an opener, the Project slug.
2. Resolve to one exact package, `work/<territory>/<id>/` in the Cairn store. If no folder, or more than one, matches, stop and ask the human which package is meant.
3. Read `_index.md` in full and validate the package's identity and schema; open a change document or sub-package when the work in hand lies in it.
4. Act on its state as `ki-coordination`'s Picking work up sets it, its first step, the top line of its Now, first, then its messages, and continue from its Now.

The title and label never take part in resolution. Do not search archived or nested paths as a fallback. Resume creates a fresh working context; it does not reopen, locate, or authenticate to the conversation that last held the work.

[Back to contents](#contents)

### 4.15 Removal lifecycle

Finished work keeps its package with `ki-state: finished` until the mark that closes it, when the package is deleted in one commit with Git keeping it, by the finishing coordinator or, where the package outlives the finishing thread, by territory work at its own mark, under [4.10](#410-the-tidy) and `ki-coordination`'s [Finishing Project work](../../ki-coordination/references/standard-mark.md#45-finishing-project-work). Removal otherwise requires explicit user direction; an agent must not infer completion from record content, a quiet session, or a Stop event. First confirm durable facts reached their proper owners, then delete the exact package.

No retired copy is kept. Git is the recovery mechanism, so `_RETIRED`, archive, timestamped-copy, and other nested layouts are invalid.

[Back to contents](#contents)

### 4.16 Prohibited payloads and claims

A package is a recovery document, not a record of a conversation, and what it must never carry follows from that. It contains its definition, its current state and its change documents with their draft files, not a transcript. It has no vendor-session field, conversation URL, runtime identifier or chat log. A session's host seat, where it runs or will resume, stays out of packages, holds and reports. A host or category required by the work may appear on a message, brief, record or package label. Names resolve through the territory's machine inventory, with concrete hosts distinguished from categories; bootstrap and re-anchoring map the local machine to that inventory rather than trusting a raw hostname. Unknown, renamed or ambiguous names block device-dependent execution until resolved. Prose must not claim that a future agent can access or reopen the session that last held the work.

It is also not a completion signal, roadmap, decision record, knowledge store, or session recap. Project notes and theme pages ([the Project registry standard](../../../keystone/ki-work/references/standard-project-registry.md)) are the durable home of standing outcome and status, and the entry file names its Project while the Project note does not link down. `ki-work recap` owns the user-facing judgment-led recap; the relevant governance skill owns each durable artifact. An optional runtime reminder consumer may use only an already-selected valid record under [its explicit contract](#412-optional-runtime-reminder-consumers). It does not grant write authority, choose work, invoke recap, read session material, or turn a portable procedure into a native host operation.

[Back to contents](#contents)

### 4.17 Audit and conform boundary

The checks that keep packages to this standard are run by the `ki repo` tool, and this part says what each may and may not do. AUDIT, CONFORM, and EDUCATE are currently hosted `ki repo` operations. REMOVE, RESUME, and UPDATE remain explicit agent procedures until a host operation is implemented and independently verified. AUDIT reads every package under `work/` in a repository that declares the capability and validates each package's location, identity, closed front matter, body, closed list, Changes links and boundary, sub-packages included; it warns on Now past five lines, a description past 500 characters, history in the state and each earlier copy of a package left in a retired working area, `+/_WORK/`, `+/_WORK_REVIEW/`, `+/_THREADS/` or `+/_CHECKPOINTS/`; it reports absent scope as not applicable when the capability is undeclared, and rejects symlinks and unsupported layouts.

**Held paths.** A path the repository declares held, in `[skills.ki-repo] held_paths` ([held paths](../../../keystone/ki-repo/references/standard-repository.md#415-held-paths)), is never listed, stat'd, opened or asked of Git by any package check: not the walk that finds packages, not a package's files, not the Git history of removed change documents, and not a record or package another check follows from a `ki-records` or `ki-parent` field. A territory or package that is held is skipped whole. A package with a held path anywhere inside it is read as one tree, so it is held whole too, and a package that names it as its parent is not told its parent is missing. Every check that would have read held scope reports `held, not evaluated`, never a clean pass or not-applicable, and `"."` or `work` held reports it for the whole store. The removed-open check passes each held path to Git as an exclude pathspec and filters Git's output again. A repository that declares nothing holds nothing.

CONFORM never authors a package file or moves work between states or shapes. It may publish the generated rubric, but it cannot create, update, or remove a package, because those actions need human-selected work and explicit write authority.

[Back to contents](#contents)

### 4.18 A repository stands on its own

A repository must be able to work on its own when it has to, so leaning on one shared store for its work is not a risk it carries. The package does not replace the repository's `AGENTS.md`, which stays its guide: it holds everything a session needs to work in the repository alone, its conventions, checks, boundaries and how it is run, and in one section which work package it serves and where that lives. The package holds direction, remit and state. Neither restates the other, so they cannot drift apart.

When a session cannot reach its package, it carries on from `AGENTS.md` within the last remit it was given and keeps a note in the repository of what it did and decided that would have gone up. When the store is back it re-coordinates: it reads its package, sends that note up as feedback to the guardian, and takes any fresh steer. Each package's bringing-in from its legacy reconciles its repositories' `AGENTS.md` this way.

**Ground the work in the package's primary repository.** At the start of every chat, after its own instructions, a session reads the `_index.md` of each package it holds and takes that package's `ki-primary-repository`; it does the same before touching another package. It then enters that repository as `ki-repo`'s [entering a repository](../../../keystone/ki-repo/references/standard-repository.md#417-entering-a-repository) sets: it reads the repository's root `AGENTS.md`, and `CLAUDE.md` where it adds to it, loads the skills the repository declares, follows them over its habits and commits from inside the repository.

Every repository's `AGENTS.md` carries one short orientation section near the top, in this form:

```markdown
## Orientation

This repository is part of Knowledge Islands and is worked under the Cairn work model. It serves the work package `<work id>` in the Cairn store, `work/<territory>/<work id>/` (resolve the store with `ki repo path <name>`), which holds its direction, remit and state; the `ki-work-package` and `ki-coordination` skills say how sessions work together. Read the package first when you can reach it. When you cannot, work from this file within the last remit you were given, keep a note in the repository of what would have gone up, and re-coordinate with the guardian once the store is back.
```

It stops there: no package state, remit or open points, which are the package's; no account of how sessions coordinate, which is the skills'; and nothing about other repositories. Everything else in the file is the repository's own rules. An `AGENTS.md` that already goes further is trimmed back to this by its node's session when its package comes in from its legacy.

[Back to contents](#contents)

### 4.19 Kinds of work

Each kind of work has one home. **A package holds only work that can move now.** In this section the Harbour is the owner's task management, the lists at `agenda/todo/<territory>.md` that the Agenda reads, not the ideas stores that `+/_harbour/` holds.

| Kind of work | Home | Held by | Moved by |
| --- | --- | --- | --- |
| Work that can move now | A work package, with its change documents | The package's bot | Its steps |
| Life admin and external tasks, dated or waiting on an event | The Harbour, `agenda/todo/<territory>.md` | The owner, or the territory lead for the owner | The date, or the owner |
| A work record waiting on a trigger | A roadmap checkpoint | The record's owner | The trigger arriving |
| A prospective goal | A roadmap item | The area's lead | Being pulled |
| A regular reflection, such as a weekly look back | A roadmap item that is pulled each time it is due and never closes | The area's lead | Being pulled |
| A task that needs real work | A package, linked to its task | The package's bot | The package's steps |
| A recurring job | A row in the jobs register, and the repository's housekeeping or the bot's Orca automation under [`ki-repo` 4.16](../../../keystone/ki-repo/references/standard-repository.md#416-repository-housekeeping) | The repository's owning bot, or the bot whose seat it serves | The schedule |
| A record of landed work | The store's record for the work's theme, `record/<theme>.md`, under `ki-authoring`'s [Landing](../../../keystone/ki-authoring/references/standard-formats-change.md#45-landing) | The area's lead | As `ki-authoring`'s Landing sets |
| A meeting | `meetings/<node id>/<date>-<slug>/`, under `ki-meeting` | The caller | As `ki-meeting` sets |

- **Waiting work leaves the package by what it is.** An external or life task that waits goes to the Harbour; a work record that waits keeps a roadmap checkpoint, under [dated waits](#dated-waits). The test is whether the waiting thing is a task or a work record.
- **A package may list its related Harbour tasks.** They never block the package and are never escalations. A task is a point-in-time thing, and once done it may bring back information that sets the package's next step.
- **Nothing on the roadmap is copied into a Harbour task.** A task and a package or roadmap item that relate are linked both ways, so that each shows the other.
- **A one-off wait or reminder needs no register row.** Only a recurring job has one.
- **A mode is not work.** It is a setting on an area or an actor, changed by the owner's regroup phrase.

The mapping in use:

| Example | Where it goes | Who moves it |
| --- | --- | --- |
| A dentist appointment on 14 January | The Harbour, `agenda/todo/<territory>.md`, with its date; no package | The owner, or the territory lead for the owner; ticked off on the day |
| A vendor's reply awaited on a work record | A roadmap checkpoint on that record, naming the reply; the package closes back to the roadmap. If the owner must chase the vendor, a Harbour task for that, linked both ways and not a copy of the record | The record's owner; pulled into a package when the reply comes |
| A weekly retrospective | A roadmap item, pulled each time it is due | The area's lead |
| A release waiting on a tool's next version | A roadmap checkpoint on the release record, naming the tool's release | The record's owner; pulled when the tool ships |
| A repository's nightly housekeeping | The repository's `.ki.toml` declares it, with one jobs-register row; the machine housekeeper or CI runs it | The repository's owning bot, on a failure |
| A bot's morning digest | An Orca automation on that bot's seat, with one jobs-register row | The bot whose seat it serves |

### 4.20 Waiting work

<a id="waiting-work"></a>

Work that waits has one home, chosen by what it waits on and by who owes the next move. Its sender stays responsible for it until its receiver has taken it, and waiting never takes work out of sight.

| What waits | Home | How it moves |
| --- | --- | --- |
| Work the package can move now | An open step in a change document | The package's own steps |
| A step or question waiting on other work or an outside condition that is not a date, subject to the dated and trigger rules in [4.10](#410-the-tidy) and [4.19](#419-kinds-of-work) | Stays open in its change, with a Defer clause ([4.6](#defer-clause)) | Released when the condition lands |
| An item that cannot move | The same item, with a Blocked clause ([4.6](#blocked-clause)) | The clause is removed when the block clears |
| A question or action for the owner | A decision is always a question, in the change document's Open section; an owner's to-do is a step with a Do clause or an action in the Open section with its action marker ([4.6](#decision-or-to-do)) | Delivered to the owner as `ki-coordination` sets |
| A change waiting on a decision or dependency that is itself legitimately open | A Held line naming the open change and its release condition, never a date ([4.5](#45-the-state)) | Released when the condition lands |
| Work the holder owes another actor, with no deadline, decision or blocker | One Held line in the sender's own package ([4.5](#45-the-state)) | One mail to each receiver when the sender drains or ends a run of work; the line is then removed |
| Work for another actor that carries a deadline, needs a decision or is a blocker | Nowhere: it is not held | Sent at once, as rule 3 says |
| Work waiting on a trigger: a date, a session or an outside event | Exactly as the trigger rule in [the tidy](#410-the-tidy) ([dated waits](#dated-waits)) and [kinds of work](#419-kinds-of-work) set it, to the letter; this row adds no scope | Under those sections |
| What the holder is doing now, what lies with whom, and a difference or evidence another actor may read | Now, at most five lines | Never mail |

1. **The sender owns what it owes.** A unit owed to another actor stays in the sender's package until the sender has mailed it. The receiver then records it in its own package, under `ki-coordination`'s [Work between packages](../../ki-coordination/references/standard-messages.md#messages-between-work). A sent Held line is removed, never edited into a history. A Now line that records a difference or evidence is status; any actual unit owed to another actor follows this rule, a Held line and one mail.
2. **Only authorised writers write a package.** The writers are those [4.9](#49-writers) names: the package's keyholder, including the parent node's keyholder or carrier for a package with no seat and the seeding of a new package, and a run or a seat working to the keyholder's brief, which writes only the change document the brief names, and its draft file, and no other file or package and with no keys. That is authorised work, not a cross-package write. A line or file written unasked into another package is not authorised: the sender mails that package's keyholder, who records it. No inbox folder or message file is made. A repository's own writer limits and private briefs stay with that repository.
3. **What cannot wait is delivered at once.** A deadline, a decision someone else is waiting on and a blocker are never held, batched or left for a drain. Each goes at once to the actor who can act, through the conduit the repository's bootstrap declares for reaching that actor, and to the owner as `ki-coordination`'s [Urgent work](../../ki-coordination/references/standard-messages.md#urgent-work) sets. Pacing, batching or rounds that a bootstrap sets for ordinary owner questions never delay an urgent blocker. An urgent item found in a Held line is a defect.
4. **Held work is durable.** A Held line is one line, holds no date and no history, and is written to the package before the session can end, restart or hand over, so any session can act on it. A Held line for a waiting change summarises a decision or dependency that is itself open in a change document; it is never a way round [dated waits](#dated-waits) or [kinds of work](#419-kinds-of-work). A quiet seat, with no work item waiting, nothing running and nothing for the owner, is a seat's rest shown by its mode line, not waiting work, and has no Held line.
5. **Waiting does not set work aside.** An item that waits keeps its clause in its open change. No change, question or package is parked or put on hold, as [no setting aside](#no-setting-aside) sets. A supervisor state means the owner has something to do now.
6. **Local bindings narrow, never weaken.** A repository's bootstrap may bind who each receiver is and how it is mailed, the conduit to the owner, where an owner action is recorded, the hosts and wakes in use, and the limits of what a bot may do alone. A binding cannot hold urgent work, write into another package outside rule 2, park a waiting item or grant authority.

[Back to contents](#contents)

## 5. Reference

The precise material that tools read and people look up. The rules in section 4 say what each part is for; this section holds its exact form.

### 5.1 The package layout

The layout that [4.3](#43-the-shape) describes. A package holds its entry file and change documents at the top, or in sub-packages where it has more than one strand.

```text
<package>/
  _index.md              entry: purpose, repositories, state for recovery, links to its changes and sub-packages
  NN-<slug>.change.md    the work: its agreed outline and Steps, open points in its Open section
  NN-<slug>.work.md      optional: the work being delivered, one row per item
  NN-<slug>.<word>.md    optional: the draft of that change's result, deleted with it
  <name>.html            optional: a view Markdown cannot serve, linked from a Markdown page beside it
  <name>.png             optional: a review image, linked from a Markdown page beside it, while a decision is pending
  <slug>/                optional: that change's review images, only while its decision is pending
  <sub-package>/         a strand of work, the same shape again
    _index.md
    NN-<slug>.change.md
```

[Back to contents](#contents)

### 5.2 The entry file's front matter

An example of a package's front matter, then the definition's closed field set that [4.4](#44-the-entry-file) explains. The state fields of [5.4](#54-the-state-fields) stand beside these, and nothing else.

```yaml
---
ki-id: ki.observatory
ki-parent: ki.apex
ki-level: project
ki-project: observatory
ki-description: >-
  Builds and runs the local Observatory in apps-observatory.local, the territory's read-only view of work, runs
  and diagrams. Takes Observatory features, its design system and `ki work status` consumers. Not for timelines
  and calendars (ki.timelines) or the work model itself (ki.ways-of-working).
ki-worker: agent
ki-supervisor: owner
ki-role: warden
ki-created-at: 2026-10-13T23:50:00Z
ki-repositories:
  - ki/apps-observatory.local
ki-primary-repository: ki/apps-observatory.local
ki-state: with-worker
ki-since: 2026-10-19T11:25:41Z
ki-workers:
  - role: warden
    tier: managers
    since: 2026-10-19T07:14:00Z
    status: active
---
```

| Field | Presence | Value |
| --- | --- | --- |
| `ki-id` | required | the work's dotted id, agreeing with its folder, or a sub-package's `<parent id>+<slug>` |
| `ki-level` | required | `root`, on `cairn.apex` alone, `territory`, `regular` or `project`; a sub-package's is its parent's, or `regular` beneath the root or an apex |
| `ki-label` | optional | title with an inventory host or category requirement suffix; never a session seat |
| `ki-project` | required at `project` level, else absent | the Project note's slug, the node's own slug in its id |
| `ki-parent` | required except on the root and a territory's apex, absent on both | a node of the same territory, `cairn.apex` for a `cairn.*` node, or a sub-package's parent package |
| `ki-description` | required | the routing description, at most 500 characters |
| `ki-worker`, `ki-supervisor` | required | each a holder |
| `ki-role` | required | the package's role, one role from [the role catalogue](standard-roles.md#43-role-catalogue); a package without one is warned on under [the role migration file](migration-roles.md) |
| `ki-created-at` | optional | UTC time the package was created, no later than `ki-since` |
| `ki-repositories` | required | a list of the repositories the package mainly works in, each named `<territory folder>/<repository>`, as `ki/apps-cairn.local` or `cairn/ki-cairn-store`, empty where it works in none |
| `ki-primary-repository` | required whenever `ki-repositories` is not empty, else absent | one entry of `ki-repositories`, in the same form, as `ki/apps-cairn.local`: the package's main repository; RECORD-2 fails it where missing or not in the list |
| `ki-records` | optional | a list of the records the package was pulled from, under the [three places](#three-places), each by its full record id, as `KI-HARNESS-GOV-152`, never a short one; each links to its record by the id's prefix through the ki registry, and the record's state is never copied |
| `ki-territory-mode` | required on every territory apex, forbidden elsewhere | exactly `delivery`, `maintenance` or `unattended`, explicitly chosen; no default or obsolete alias; RECORD-4 fails missing, invalid or misplaced values under [Area kinds](../../ki-coordination/references/standard-territory.md#area-kinds) |

[Back to contents](#contents)

### 5.3 The entry file's body

The body has exactly this heading sequence, with an optional one-line `## Values` after Scope, and, on a territory's apex alone, an optional `## Focus` after Scope and any Values. What each section holds is in [4.4](#44-the-entry-file).

```markdown
# ki.observatory

## Goals

## Scope

## Values

## Focus

## Now

## Held

## Changes
```

[Back to contents](#contents)

### 5.4 The state fields

The state fields that [4.5](#45-the-state) explains. They stand beside the definition fields of [5.2](#52-the-entry-files-front-matter).

| Field | Presence | Value |
| --- | --- | --- |
| `ki-state` | required | `with-worker`, `handoff-to-supervisor`, `with-supervisor`, `handoff-to-worker`, `handoff` or `finished`; a package still carrying the retired `on-hold` is warned, never failed, so it can move to the state its work lies in |
| `ki-target` | required in `handoff`, else absent | the holder the work is in transit to |
| `ki-blocking` | optional | `true` only in `handoff-to-supervisor`, when the worker sent back with a blocking query |
| `ki-since` | required | UTC time of the last move |
| `ki-received` | optional | UTC time of the supervisor's receive, or `null` |
| `ki-beat` | optional | UTC time of the last heartbeat while with a worker, or `null` |
| `ki-mark` | optional | UTC time of the last mark |
| `ki-method-read` | optional | the short ki-agent-backpack revision whose `ki-coordination` and `ki-work-package` guidance the worker last read, or `null` |
| `ki-raised` | optional, on a guardian's package only; absent when nothing is raised | the interrupts the guardian has raised to the owner and not yet seen settled: a list of entries, each a mapping of only `tag`, the query's tag, and `since`, the UTC time it was raised |
| `ki-listening-enabled` | optional | `true` when the thread has the listening capability, by the owner's express word or an agreed role; absent reads `false` |
| `ki-listening-status` | required while `ki-listening-enabled` is `true`, else optional | `on` while the inbox watcher is armed, `off` otherwise; `on` only while `ki-listening-enabled` is `true` |
| `ki-syncing-enabled` | optional | `true` when the thread is its host's sync thread; absent reads `false`; `true` requires `ki-listening-enabled: true` |
| `ki-syncing-status` | required while `ki-syncing-enabled` is `true`, else optional | `on` while host sync runs, `off` otherwise; `on` only while `ki-syncing-enabled` is `true` |
| `ki-workers` | optional | the package's seats, live or vacant, each its binding: a mapping of `role` and `tier` and at most `id`, the holding actor's typed id `actor:<id>`, an actor with no name taking its seat's id, `<package>@<role>`, `since` and `status`, `active`, `idle` or `vacant`, a vacant seat carrying no `id` or `since` and at most `carried_by`, the typed id `actor:<id>` of the actor who carries it, absent reading the nearest filled seat above, under [the role standard's fields](standard-roles.md#45-role-fields), presence staying in the actor's roster file; absent or empty when it has no seat, since a node may have no worker, as when a seat above carries it under [sub-packages](#47-sub-packages) |

An example of `ki-raised`:

```yaml
ki-raised:
  - tag: QUIET-INTERRUPT
    since: 2026-11-21T17:00:00Z
```

[Back to contents](#contents)

### 5.5 The clauses on open items

The exact forms of the clauses that [4.6](#46-change-documents) explains. Each ends its item once, read whole with its continuation lines. `<holder>` is `owner`, `run/<name>` or an actor's name as its roster file spells it. A date is a real calendar date, ISO, and a time is UTC within 00:00 to 23:59.

**Defer clause forms.**

- `**Defer:** <holder> · until <YYYY-MM-DD>`, optionally followed by a UTC time, as `**Defer:** owner · until 2026-12-04 16:30 UTC`. This is the legacy dated form: still read, never written; a new dated release is the plain-text form below, as `after Saturday 12 December 2026`.
- `**Defer:** <holder> · after [<change title> (<n>)](<relative path to the change document>)`, optionally followed by `step <k>` after a space, the link resolving to the change document it waits on, in this package or another.
- `**Defer:** <holder> · after <plain text>`, for a wait on something outside the store, as `**Defer:** Birch · after the HnR team merges hnr-backend's pull request`. The plain text holds no Markdown link, runs to the item's end and does not end in a parenthesised number `(<n>)`; inline code, bare URLs and autolinks count as plain text. This is how it is told apart from the change-document form, which holds a link and ends in `(<n>)`.

The clause matches this pattern once:

```text
\*\*Defer:\*\* (owner|run/[a-z0-9-]+|[A-Z][A-Za-z-]*) · (until \d{4}-\d{2}-\d{2}( \d{2}:\d{2} UTC)?|after \[[^\]]+\]\([^)]+\.change\.md\)( step \d+)?|after [^\[\s].*)
```

The `after` link is a relative path; the plain-text form must not match `\(\d+\)$`. An example: `3. [ ] **Bump rumdl to 0.3.5** with its MD076 reformat. **Defer:** Alder · until 2026-12-02 16:30 UTC`. The banner shows the date in local time, as `until 4 December`; shows a link's text, as `after Repository shapes (11)`; and shows plain text as written, as `after the HnR team merges hnr-backend's pull request`.

**Blocked clause form.**

- `**Blocked:** <holder> · since <YYYY-MM-DD> · on <what blocks it>`, the date optionally followed by a UTC time, as `**Blocked:** Alder · since 2026-12-02 16:30 UTC · on rumdl's 0.3.5 release`.
- `<what blocks it>` is plain text holding no Markdown link and running to the item's end, with inline code, bare URLs and autolinks such as `<https://example.com>` all counting as plain text; or `[<change title> (<n>)](<relative path to the change document>)`, optionally followed by `step <k>` after a space, the link resolving to the change document it waits on, in this package or another.

The clause matches this pattern once:

```text
\*\*Blocked:\*\* (owner|run/[a-z0-9-]+|[A-Z][A-Za-z-]*) · since \d{4}-\d{2}-\d{2}( \d{2}:\d{2} UTC)? · on .+
```

A link in `on` is the whole of it and a relative path. The banner lists a blocked item with `since` as its time.

**Done form for an owner's action.** An owner's action, whether a step with a Do clause or an action marked `Action for the owner, not a question:` in an Open section, is done in one of two ways only: its whole text after the label is struck through, `~~...~~` from the first character after the label to the end of the item, or it carries a ticked box, `[x]`. A reader of the files counts it done only on that unambiguous authored state. A strike that starts after the label's first words, a partly struck lead, a strike inside a code example, and a word that merely reads like done do not count, and the action stays open (the rule of [Markdown reading and review (83)](https://github.com/krisb/ki-cairn-store/blob/main/work/cairn/cairn.apex/83-markdown-reading-and-review.change.md)).

**Do clause form.**

- `**Do:** owner`, the holder fixed as `owner`. It matches `\*\*Do:\*\* owner` once, as in `3. [ ] **Upload the banner image.** **Do:** owner`. The banner counts and lists the step as `👤 do · <what> · owner`.

[Back to contents](#contents)
