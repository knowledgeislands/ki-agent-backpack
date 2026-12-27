---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-24T15:52:38Z
ki-status: in force
---

# Coordinating-work standard: opening and naming

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Levels and forms](#41-levels-and-forms)
  - [4.2 Work naming](#42-work-naming)
  - [4.3 Opening work](#43-opening-work)
- [5. Reference](#5-reference)
  - [5.1 Territory codes](#51-territory-codes)
  - [5.2 Territory names in titles](#52-territory-names-in-titles)
  - [5.3 Worked examples of names](#53-worked-examples-of-names)
  - [5.4 Opener templates](#54-opener-templates)

## 1. Introduction

This file holds the levels and forms, work naming and the openers. It extends [the core](standard-coordination.md). The sources behind its rules are in [the sources file](sources.md).

Every piece of work above a work item needs a name that people and agents use the same way in replies, folder names, session names and reports. The standard gives each such piece of work one id, set once when its package is created and changing only as [4.2](#42-work-naming) allows, derives the slug from that id and builds the title and label from the current display names under [4.2](#42-work-naming). The id names no kind of work, so a package's level is read from its `ki-level` field and never from its id. The standard also sets how the owner opens a session on a package: with one opener, a steering-ready brief that names the work and leaves its state to the package. Section 4 holds the rules. Section 5 holds the details a reader looks up: the territory codes and title forms today, worked examples of names, and the opener templates.

[Back to contents](#contents)

## 2. Scope

The levels and forms of coordinating work, how each piece of work is named, and the openers that start a session on it.

### 2.1 In scope

- The levels and forms under this standard, and how a package's level is read.
- The id, slug, title, label and work name of every piece of work above a work item.
- Node, sub-package and seat ids.
- Where each name is used, the thread line included.
- Opening work: the runtime binding, the rename and delegation lines, and the opener templates.

[Back to contents](#contents)

### 2.2 Out of scope

- The three levels, the two forms and the cascade rule themselves: the Work Process note, cited in [the core](standard-coordination.md).
- The thread line's grammar and the role glyphs: the `ki-work-package` [role standard](../../ki-work-package/references/standard-roles.md).
- The package's location, sub-packages and writers: the `ki-work-package` [work-package standard](../../ki-work-package/references/standard-work-package.md).
- What a session does once opened: [bootstrap and re-anchoring](standard-bootstrap.md).

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Id** | The authoritative name of a piece of work above a work item, lower-case kebab segments joined by `.`, set once when the package is created; it names no kind. **Standard:** this one, [4.2](#42-work-naming) |
| **Slug** | The id with each `.` and `+` written as `-`: one path component naming the work's native-session binding and its coordinator run, never parsed back into an id. **Standard:** this one, [4.2](#42-work-naming) |
| **Title and label** | The title is the human name, display names joined by ` > `; the label is the title, with a `(<host>)` suffix only when the work is limited to that machine. **Standard:** this one, [4.2](#42-work-naming) |
| **Work name** | The label followed by the id in brackets, `<label> (<id>)`, naming the work in replies, reports, steer, feedback, handoffs and the opener's `Label:` line. **Standard:** this one, [4.2](#42-work-naming) |
| **Opener** | The one steering-ready brief the owner pastes to open a session on a package: it names the work and leaves state to the package. **Standard:** this one, [4.3](#43-opening-work) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part: [4.1](#41-levels-and-forms) says how a package's level is read and what each level coordinates, [4.2](#42-work-naming) defines the names and where each is used, and [4.3](#43-opening-work) sets how a session is opened.

### 4.1 Levels and forms

The Work Process note's Levels and forms of work table sets the three levels, the two forms and the cascade rule. Under this standard:

| | State of play | Project work | Regular work and ad hoc work |
| --- | --- | --- | --- |
| Id | `<territory>.apex`, such as `ki.apex`; a node beneath it `<territory>.<slug>`, such as `ki.tools` | `<territory>.<project>`, such as `ki.ways-of-working` | `<territory>.<slug>`, such as `personal.inbox` |
| `_index.md` | `work/<territory>/<territory>.apex/_index.md` in the Cairn store, and `work/<territory>/<id>/_index.md` for each node beneath it | `work/<territory>/<territory>.<project>/_index.md` in the Cairn store | `work/<territory>/<id>/_index.md`, one package per ad hoc piece |
| Coordinates | Assigned packages: priorities, the queue and cross-cutting decisions; a node beneath the apex, only the part the apex splits off to it; executes nothing | One Project's work items and runs when explicitly opened | Its own work, conversationally or through explicitly opened coordination |
| Governed by | This standard | This standard while coordinating | Activity notes, [`ki-work`'s recurring-work standard](../../../keystone/ki-work/references/standard-recurring-work.md) and declared skills; this standard while coordinating |
| Reply forms | The reply forms; a saved run report's heading names the package, as `# KI › apex › <run name>` | The reply forms while coordinating; a saved run report's heading names the package | The reply forms while coordinating; a saved run report's heading names the package; otherwise the conversational reply forms |

`_index.md` declares the level in its `ki-level` field under the work-package standard: `territory`, `regular` or `project`, ad hoc work taking `regular`. The id names no kind, so the level is read from the `ki-level` field, never from the id, and a package changing kind keeps its id:

- second segment `apex`: the territory's apex, its main State of play, `ki-level: territory`;
- any other id: a node beneath the apex, `ki-level: regular`, as a [secondary](standard-territory.md#413-secondary-states-of-play) is, or `ki-level: project` where it carries one Project.

The State of play sends direction down into Project work as steer, under [Work between packages](standard-messages.md#messages-between-work). Its first concern with any new matter is where the work goes, not holding it in its own context.

[Back to contents](#contents)

### 4.2 Work naming

Every piece of work above a work item has an **id**, a **slug** and a **title**; the id is authoritative and the other two derive from it. This section is the one place they are defined; `ki-work-package` and [`ki-delegation`](../../../agentic-ecosystems/ki-delegation/SKILL.md) point here.

| Work | Id | Slug | Title |
| --- | --- | --- | --- |
| Main State of play, the apex | `<territory>.apex` | `<territory>-apex` | `<Territory> > SoP` |
| A node beneath the apex, a secondary State of play, regular or ad hoc work | `<territory>.<slug>`, and a further `.<slug>` for a node beneath a node | `<territory>-<slug>` | `<Territory> > <node in words>` |
| A node carrying Project work | `<territory>.<project>` | `<territory>-<project>` | `<Territory> > <Theme title> > <Project title>`, or `<Territory> > <Project title>` with no theme |
| Sub-package | `<parent id>+<slug>` | `<parent slug>-<slug>` | `<parent title> > <strand in words>` |

Canonical stored names are `<territory>.apex` and `<territory>.<slug>` for every node beneath it, as `ki.cairn` and `ki.tools`, with a further dot segment for a node beneath a node, as `personal.rig.alpha` beneath `personal.rig.apex`. An id names no kind: the earlier forms, listed in [5.3](#53-worked-examples-of-names), are read only under [the migration file](migration-coordination.md). A Project's node takes the Project's slug, `<project>`.

A member-repository Project session is a seat for its Capital package, not authority to move that package. Deliberate member-homed regular exceptions stay valid. A package's existence never selects coordination.

**Id.**

- **Segments:** joined by `.`, which builds a package's name, each a lower-case kebab name, `[a-z0-9]+(-[a-z0-9]+)*`, so a segment never holds a dot, an underscore, a host or a runtime session identifier.
- **Territory:** the alias of the territory whose Capital holds `_index.md`, its code in the Cairn store's register of territories, `roster/territories/<code>/_index.md`: the codes today are in [5.1](#51-territory-codes). `cairn` stands in that place for the store's root, `cairn.apex`, and the nodes beneath it, though it is no territory. `personal` is the reserved handle for the owner's own territory under the `ki-repo` [territory selection](../../../keystone/ki-repo/references/standard-configuration.md#49-territory-selection) standard.
- **Node:** every package beneath a territory's apex is a node, `<territory>.<slug>`, its `ki-level` `regular`, or `project` where it carries one Project; a node beneath another node adds a dot segment to that node's path, as `personal.rig.alpha` beneath `personal.rig.apex`. A [secondary State of play](standard-territory.md#413-secondary-states-of-play) is such a node, `ki-level: regular`.
- **Project slug:** a node carrying Project work takes the `slug` of the Project note under the `ki-work` [Project registry standard](../../../keystone/ki-work/references/standard-project-registry.md), such as `tools-burndown`. No id carries a theme, so relabelling a Project's theme renames nothing.
- **Node slug:** any other node's slug is chosen when the work first takes a package, by the owner, or proposed by the agent and confirmed: a short kebab name for the subject, led by the system it works on where the subject alone would be ambiguous, as in `acquire-intake` rather than `intake`. It is never `apex`, which names an apex, never a Project slug of the territory, and never carries a date or host.
- **Sub-package:** one strand of a package that the parent's own seat works, the root's and the apexes' included. Its id is the parent's canonical id, `+` and the sub-package's slug, as in `hnr.apex+website`, `+` adding a strand; its folder is the slug, inside the parent's. A strand that needs a seat of its own is a node of its own instead, `<territory>.<slug>`. A sub-package has no sub-package; the slug and title rules apply unchanged. Its level, parent, writers and fold-back are the work-package standard's [Sub-packages](../../ki-work-package/references/standard-work-package.md#47-sub-packages).
- **Seat:** a seat in a package is named by its id, `<package id>@<role>`, `@` naming the seat, as in `ki.cairn@warden`, `cairn.apex@guardian` and `hnr.apex+website@information-architect`; it replaces the title, `<work id>+<role>`. An actor with no name takes its seat's id, as `actor:ki.cairn@information-architect`, under the `ki-work-package` [role fields](../../ki-work-package/references/standard-roles.md#45-role-fields).
- **Unique and stable:** no two pieces of work in a territory share an id or a slug. The id is set once, when the package is created, and changes only through an owner-approved rename when a Project's slug is renamed; every derived name then changes in the same commit.

**Slug.** The id with each `.` and `+` written as `-`: one path component in the run-name alphabet, `[A-Za-z0-9_-]`, which has no dot.

- It names the work's native-session binding, `~/.local/state/ki/threads/<repository>/<slug>.json`, and its coordinator run. The package folder itself is named by the dotted id.
- Existing runtime folder names and immutable run tokens stay unchanged through a package rename; only mutable current home pointers follow the package. Runs keep their own hyphenated slugs.
- The slug is never parsed back into an id; the id is read from `_index.md`.

**Title and label.** The title is the human name, built from display names joined by ` > `. It keeps the theme as display text while the id carries none:

- **Territory:** the territory's name in the register where it is one word, `Personal` or `Techmedix`, otherwise its code in capitals, as listed for today's territories in [5.2](#52-territory-names-in-titles), and `Cairn` for the root's `cairn`.
- **Theme and Project:** the `title` fields of the theme page and the Project note as they stand, such as `Model` and `Ways of working`. A title follows a registry change at `_index.md`'s next update; the id does not.
- **State of play:** `SoP` in the title; a saved run report's heading names the package, as `# KI › apex › <run name>`.
- **Node:** a node's slug in words, in sentence case, unless the owner names it otherwise, as `KI > Tools` for `ki.tools`.
- **Label:** the title, plus a `(<host>)` suffix, after a space, only when the work is limited to that machine. The id, slug and title never carry a host.
- **Work name:** the label followed by the id in brackets, `<label> (<id>)`, as in `KI > Model > Ways of working (ki.ways-of-working)` and `KI > SoP (ki.apex)`.

**Where each name is used.**

- The work name names the work in replies and reports, as the sender of [steer or feedback](standard-messages.md#messages-between-work), in a handoff and in the opener's `Label:` line.
- A native session takes its seat's [thread line](../../ki-work-package/references/standard-roles.md#46-thread-line) instead of the work name. It has these forms:
  - `<role glyph> 🔑 <work-id>`, the glyph of its one role from the [role catalogue](../../ki-work-package/references/standard-roles.md#43-role-catalogue), with 🔑 marking the keyholder, the session holding the package's keys;
  - `<role glyph> <package>@<role>`, with no key, the seat's id, for a seat working in the package without its keys, such as a maker in a meeting;
  - `🧵 <work-id>` while it has no role.
- Where the seat's actor is named, its `ki-name` in the Cairn store's roster, the name comes first and the form above in brackets, as in `Alder (🪨 🔑 cairn.apex)` and `Birch (🏛️ 🔑 5ge.apex)`; an unnamed seat keeps the bare form.
- The launch name, the `Rename thread:` line, every report's [thread line](standard-coordination.md#46-footer) and the sender of every line the seat writes agree. A line's sender is the label with the thread line in brackets, as in `KI > Tools (⚒️ 🔑 ki.tools):` for an unnamed seat and `Cairn > SoP (Alder (🪨 🔑 cairn.apex)):` for a named one. The work id stays last, so the name still names the work.
- The label stays in the opener. A reply carries no heading; a saved run report heads itself `# <work title> › <run name>`, `<work title>` being the package's name, the territory's display name then the rest of the work id's parts joined by ` › `, in plain text, as `# KI › tools › <run name>`, under [Owner report](standard-reporting.md#42-owner-report).

Worked examples of ids and titles, with the earlier shape each replaced, are in [5.3](#53-worked-examples-of-names).

[Back to contents](#contents)

### 4.3 Opening work

The owner opens a session in the actual package-home checkout, the Capital by default or the approved regular or ad hoc member home, names it by its [thread line](#42-work-naming) where the runtime can name a session, and pastes one opener.

- **Runtime binding:** in the runtime-specific Claude Code binding, the opener launches the session as `claude --name "<thread line>"`: `<role glyph> 🔑 <work-id>` from `_index.md`'s `ki-role`, written `<Name> (<role glyph> 🔑 <work-id>)` where the seat's actor is named, as in `claude --name "Alder (🪨 🔑 cairn.apex)"`, or `🧵 <work-id>` with no role yet, the same name as the rename line and every report's thread line.
- **Named in the opener:** every brief or opener that starts a new agent session, a coordinating opener, a meeting participant's or any other skill's, names the [thread line](../../ki-work-package/references/standard-roles.md#46-thread-line) the session is to take, named or bare, in a coordinating opener its `Session:` line, and tells it to rename itself to that line as its first act, before anything else, by its agent host's rename (runtime-specific: `/rename <thread line>` in Claude Code). A background run starts no session and needs none.
- **Delegation in the opener:** the same opener or brief tells the session to delegate its work to its agent host's own subagents, to stay responsive to its messages and to the owner while that work runs, and to let the subagents do most of the work, checking what they return before posting it. A coordinating opener carries it in its role and `Background agents:` lines, which apply [the responsive coordinator](standard-coordination.md#412-the-responsive-coordinator) and its [turn budget](standard-coordination.md#43-coordinator-responsiveness); any other session-starting brief carries it in one line. How a session briefs, follows and checks those runs is `ki-delegation`'s. A background run starts no session and is itself the subagent, so its prompt carries none.
- **Rename line:** every Bootstrap carries one `Rename thread: /rename <thread line>` line, so a session opened another way can take the name. It is the one exception to the rule that reports carry no paste line; a fresh session is suggested in one plain line, never with a paste line.
- **Ownership:** the State of play prepares the package first, so every session opens with one opener and nothing else.
- **Shape:** an opener is a steering-ready brief, not a transcript: it names the work and leaves state to the package. Its role line carries the three rules of [the responsive coordinator](standard-coordination.md#412-the-responsive-coordinator).

The opener templates are in [5.4](#54-opener-templates), one for each kind of package: the main State of play, Project work, a secondary State of play and explicitly selected regular or ad hoc coordination.

For a session already on this contract, the one-line `Re-bootstrap as <id> under ki-coordination.` under [Bootstrap](standard-bootstrap.md#41-bootstrap) is enough.

The owner takes each opener from the templates in [5.4](#54-opener-templates), filled from each work's `_index.md`, for the main State of play, each secondary and each unfinished eligible package, regular and ad hoc work included. Reports and footers carry none, under [Footer](standard-coordination.md#46-footer).

[Back to contents](#contents)

## 5. Reference

The material below is for looking up: the territory codes and title forms, the examples of names and the opener templates. Each rule in section 4 that depends on it points here and says when it applies.

### 5.1 Territory codes

The codes of the territories today, as used in the territory segment of an id ([4.2](#42-work-naming)): `5ge`, `er`, `fam`, `fo`, `hnr`, `ki`, `personal`, `si`, `tc`, `tmx` or `va`. A code is set in the Cairn store's register of territories.

[Back to contents](#contents)

### 5.2 Territory names in titles

The capitalised codes of today's territories, for a title where the register's name is not one word ([4.2](#42-work-naming)): `KI`, `HNR`, `ER`, `VA`, `SI`, `5GE`, `FAM`, `FO` or `TC`.

[Back to contents](#contents)

### 5.3 Worked examples of names

The earlier id forms, `<territory>.sop.<name>`, `<territory>.prj.<project>`, `<territory>.reg.main` and `<territory>.reg.<topic>`, are read only under [the migration file](migration-coordination.md). The table gives examples of current ids and titles, and the earlier shape each replaced.

| Work | Id | Title | Old shape |
| --- | --- | --- | --- |
| Knowledge Islands main State of play | `ki.apex` | `KI > SoP` | `_state-of-play.md`, `ki.sop`, `ki`, `ki.sop.main` |
| The quartermaster's node beneath the Knowledge Islands apex | `ki.tools` | `KI > Tools` | `ki.sop.tools` |
| Alpha's rig, a node beneath a node | `personal.rig.alpha` | `Personal > Rig alpha` | `personal.reg.rig-alpha` |
| Ways of working | `ki.ways-of-working` | `KI > Model > Ways of working` | `knowledge-islands-model.ways-of-working.md`, `ki.prj.ways-of-working` |
| Tools burndown | `ki.tools-burndown` | `KI > Foundations > Tools burndown` | `platform-foundations.tools-burndown.md`, `ki.prj.tools-burndown` |
| Registry removal | `ki.registry-removal` | `KI > Registry removal` | a conversational session, `ki.regular.registry-removal`, `ki.reg.registry-removal` |

[Back to contents](#contents)

### 5.4 Opener templates

The templates [4.3](#43-opening-work) refers to, each filled from the work's `_index.md`.

For the main State of play:

```text
Bootstrap as <territory>.apex territory work under ki-coordination.
Session: <thread line>. Your first act is to rename this session to it with your agent host's rename, such as /rename <thread line>.
Role: coordinator only. The coordinator never does substantive work itself; every unit of work goes to a detached background agent; an owner message never pre-empts work in flight. Dispatch, decide with me, report; stay responsive.
Label: <Territory> > SoP (<territory>.apex). Work package: work/<territory>/<territory>.apex/ in the Cairn store.
Project management only: priorities, the work queue (cap three active packages, counting work waiting on me), decisions and releases; route real work to Project work.
Background agents: run substantive work on your agent host's own subagents, never another session; stay responsive to messages and to me while they run; let them do most of the work, and check what each returns before you post it.
Steering: my messages steer; stop or abort only when I expressly say so, naming the work.
Next step: follow the Bootstrap in ki-coordination, then give the full re-bootstrap report.
```

For Project work:

```text
Bootstrap as <territory>.<project> Project work under ki-coordination.
Session: <thread line>. Your first act is to rename this session to it with your agent host's rename, such as /rename <thread line>.
Role: coordinator only. The coordinator never does substantive work itself; every unit of work goes to a detached background agent; an owner message never pre-empts work in flight. Dispatch, decide with me, report; stay responsive.
Label: <Territory> > <Theme> > <Project> (<territory>.<project>). Work package: work/<territory>/<territory>.<project>/ in the Cairn store.
Project: <project>; work only this Project's records.
Background agents: run substantive work on your agent host's own subagents, never another session; stay responsive to messages and to me while they run; let them do most of the work, and check what each returns before you post it.
Steering: my messages steer; stop or abort only when I expressly say so, naming the work.
Next step: follow the Bootstrap in ki-coordination, then give the full re-bootstrap report.
```

For a secondary State of play, a node beneath the apex:

```text
Bootstrap as <id> regular work under ki-coordination, a node beneath the apex.
Session: <thread line>. Your first act is to rename this session to it with your agent host's rename, such as /rename <thread line>.
Role: coordinator only. The coordinator never does substantive work itself; every unit of work goes to a detached background agent; an owner message never pre-empts work in flight. Dispatch, decide with me, report; stay responsive.
Label: <Territory> > <node in words> (<id>). Work package: work/<territory>/<id>/ in the Cairn store.
A node beneath <Territory> > SoP (<territory>.apex), under its rules: project management only for the work beneath this node; the apex stays the owner's front door and owns cross-cutting decisions, the territory's ceiling on active Project work and acceptance, so take those to it in a meeting or a change document.
Background agents: run substantive work on your agent host's own subagents, never another session; stay responsive to messages and to me while they run; let them do most of the work, and check what each returns before you post it.
Steering: my messages steer; stop or abort only when I expressly say so, naming the work.
Next step: follow the Bootstrap in ki-coordination, then give the full re-bootstrap report.
```

For explicitly selected regular or ad hoc coordination, keeping its actual level and home:

```text
Bootstrap as <id> regular work under ki-coordination.
Session: <thread line>. Your first act is to rename this session to it with your agent host's rename, such as /rename <thread line>.
Role: coordinator only, explicitly selected for this package. Delegate substantive units to detached background agents; stay responsive; owner messages steer and never pre-empt work in flight.
Label: <actual work label> (<id>). Work package: work/<territory>/<id>/ in the Cairn store.
Authority: <owner opening instruction or applied decision>. Scope: <approved episode>; end condition: <bounded end condition, or explicitly approved continuity>.
Background agents: run substantive work on your agent host's own subagents, never another session; stay responsive to messages and to me while they run; let them do most of the work, and check what each returns before you post it.
Next step: follow Bootstrap in ki-coordination, checking capability or the specific owner-approved exception, then give the full re-bootstrap report.
```

[Back to contents](#contents)
