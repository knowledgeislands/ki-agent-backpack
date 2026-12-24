---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-24T15:42:00Z
ki-status: in force
---

# Roles

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Prime directive](#41-prime-directive)
  - [4.2 Tiers](#42-tiers)
  - [4.3 Role catalogue](#43-role-catalogue)
  - [4.4 Marks](#44-marks)
  - [4.5 Role fields](#45-role-fields)
  - [4.6 Thread line](#46-thread-line)
  - [4.7 Rules of the role model](#47-rules-of-the-role-model)
- [5. Reference](#5-reference)
  - [5.1 The keys of a `ki-workers` entry](#51-the-keys-of-a-ki-workers-entry)
  - [5.2 An agent actor's presence fields](#52-an-agent-actors-presence-fields)

## 1. Introduction

A role is the job a seat does within a piece of work: what it owns and what it never does. This standard is the one home of the role catalogue, the three tiers, the glyph each role carries, the `ki-role` and `ki-workers` fields that record them, and the thread line a seat closes with. The catalogue gives every role its tier, a one-line definition of what it owns and what it never does, and its glyph. `ki-coordination` uses the thread line in its footer, session names and message senders; it holds no copy of the catalogue. Tolerance for the forms this standard replaces is in [the role migration file](migration-roles.md), which can be deleted whole once the territories have moved. The sources behind these rules are in [the sources file](sources.md).

The rules begin with the principle every role answers to ([4.1](#41-prime-directive)) and the three tiers of authority ([4.2](#42-tiers)). They then list the roles themselves, with what each owns and never does ([4.3](#43-role-catalogue)), and the two marks that stand beside a role's glyph ([4.4](#44-marks)). The next two parts say how a package and the Cairn store's roster record roles and seats ([4.5](#45-role-fields)) and how a session names its seat ([4.6](#46-thread-line)). The last part gathers the remaining rules of the role model ([4.7](#47-rules-of-the-role-model)). The keys of a seat's entry and an agent actor's presence fields are tabulated in [section 5](#5-reference).

[Back to contents](#contents)

## 2. Scope

The roles seats take within work, and how a package and a session record them.

### 2.1 In scope

- The prime directive every role answers to.
- The tiers with their default roles, the role catalogue and the marks.
- The `ki-role` and `ki-workers` fields.
- The thread line, and the rules of the role model.

[Back to contents](#contents)

### 2.2 Out of scope

- The work package that carries the fields: [the work-package standard](standard-work-package.md).
- The footer, session names and message senders that show the thread line: `ki-coordination`.
- The admission gate, vote and seat folders, which land with the later seat rules.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Territory** | An island's domain, such as KI, HNR or Personal. **Standard:** `ki-coordination` |
| **Package** | The work itself, named by its work id, such as `ki.cairn`; messages route to packages. **Standard:** [the work-package standard](standard-work-package.md) |
| **Seat** | One role taking part in a package; a session holding a package's keys is its seat, save an actor carrying a vacant seat under `carried_by`, which holds the keys without being a seat. **Standard:** this one, [4.4](#44-marks) |
| **Tier** | A level of authority: leaders, managers or makers. **Standard:** this one, [4.2](#42-tiers) |
| **Default role** | A tier's general role, which a seat takes unless the work calls for one of the tier's specialisations. **Standard:** this one, [4.2](#42-tiers) |
| **Rank** | A role's place within its tier, 1 the highest, set in the catalogue and never by a UI; the default role ranks lowest. **Standard:** this one, [4.3](#43-role-catalogue) |
| **Role** | The job within a tier, one of the catalogue's. **Standard:** this one, [4.3](#43-role-catalogue) |
| **Pack** | A seat's own subagents and background runs; private to the seat. **Standard:** this one, [4.7](#47-rules-of-the-role-model) |
| **Guild** | A set of skills, such as change management, kept by the guildmaster. **Standard:** this one, [4.3](#43-role-catalogue) |
| **Library** | The knowledge base, kept by the librarian. **Standard:** this one, [4.3](#43-role-catalogue) |
| **Thread line** | The one string that names a session's seat. **Standard:** this one, [4.6](#46-thread-line) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 Prime directive

Every institution in this model exists to serve its purpose and the people it serves, never to protect its members' standing. The word for this is **ethical**: ethical guilds, as distinct from guilds, as the [role-catalogue brief](https://github.com/krisb/dotfiles/blob/2fe13be/+/_WORK/personal.reg.household-terra/housekeeping/role-catalogue.brief.md) puts it. The test of any rule or role here is that the owner, or a new seat on its first day, can read it, understand it and challenge it without an intermediary.

- **Radical simplicity.** Every rule, role and standard is written so that it can be read, understood and challenged without an intermediary. If a seat cannot understand the rule it is held to, the rule is at fault, and complexity only the incumbent can navigate is a defect.
- **External accountability.** No tier polices itself alone. The guildmaster defines roles but is not their only judge: the owner, and the council for anything crossing territories, may review and overturn. Decisions and their reasons are recorded where anyone can read them, in change documents, standards, messages and Git.
- **Open entry.** A seat is admitted for its demonstrated fit to a role's stated standard, never for seniority, incumbency or sponsorship. An objection in an admission vote names the part of the role's standard that is not met; an objection without a reason does not count.
- **Purpose review.** Every role states its purpose and is reviewed against it. The capture signs are rules that grow, entry that gets harder without the work getting harder, roles that persist with nothing to do and decisions that only favour incumbents. Reserved roles stay reserved until the work calls for them.

[Back to contents](#contents)

### 4.2 Tiers

| Tier | Decides | Reports to | Default role | Specialised roles |
| --- | --- | --- | --- | --- |
| leaders | Within their territory; matters that cross territories go to the leaders together | The owner, with queries | councillor | guardian, governor |
| managers | Within standing grants; exceptions go up to the territory's leaders | The territory's leaders | warden | guildmaster, quartermaster, librarian, harbourmaster, housekeeper |
| makers | Within the hand-off they were given | The seat that handed the work over, never the owner directly, save the open questions it may put to the owner [when the owner sits with it](#owner-sits-with-a-maker) | journeyman | voice, technical-architect, information-architect, graphic-designer |

Each tier has one default role, and every other role in the tier is a specialisation of it: the governor is the leader at the head of one territory, the housekeeper is the warden of a machine, the harbourmaster of what comes in and goes out, the librarian of the library, the guildmaster of the standards and skills and the quartermaster of the island's tools. The leaders' default is the councillor, not the governor, since the governor is specifically the head of a territory; every territory's apex is still seated by its governor.

The tiers run in this order, leaders, managers, makers, and the specialised roles are listed in rank order, highest first, as [4.3](#43-role-catalogue) sets.

[Back to contents](#contents)

### 4.3 Role catalogue

Every seat takes exactly one role from this table, and this table is the one place that says what each role glyph means. Role names are singular, and any seat may be one agent or a lead with a pack. Managers may also make. Chancellor, over several libraries, and a guildmaster for each guild are reserved: neither has a glyph until the work calls for it. Steward is not a role: it folds into warden, since whether a place's work is standing or a Project is its package's `ki-level`, not the role; the warden takes the word's everyday sense, the keeper of a place.

The rows run tier by tier in the tiers' order, leaders, managers, makers, and within each tier in rank order, highest first: `Rank` is an integer, 1 the highest in its tier, and the tier's default role always ranks lowest. A rank is set here, in the skills, never by a UI: a UI sorts tiers by this order and roles by rank, never alphabetically.

| Role | Tier | Rank | Glyph | Owns | Never does |
| --- | --- | --- | --- | --- | --- |
| guardian | leaders | 1 | 🪨 | The state of every work package in the Cairn store, from `cairn.apex`, the estate package, which stands apart from the territories' trees | Does a package's own work, which is its seat's, or acts on a change document before the owner's word |
| governor | leaders | 2 | 🏛️ | Heads one territory: its State of play, priorities, dispatch, the admission of its managers and the queries it brings to the owner; convenes its council | Outranks another territory's governor, decides for another territory, or does its managers' or makers' work |
| councillor | leaders | 3 | 🗳️ | A further leader's share of one territory's decisions, by its governor's grant, and its vote in the council and in admissions | Heads the territory, acts outside it, or decides alone what the council holds |
| guildmaster | managers | 1 | ⚖️ | This catalogue and the skills that capture how we work | Judges roles alone, since the owner and the council may overturn it, or builds the tools and does the work its skills govern |
| quartermaster | managers | 2 | 🧰 | The island's tools and MCP servers, kept working, released and accounted for, from its own package, `ki.tools` | Decides how a tool must behave, which is the guild's, heads the territory, or releases without the owner |
| librarian | managers | 3 | 📚 | The library: what knowledge is kept, where, and how it is found | Owns the work the knowledge comes from, or keeps what has a durable home elsewhere |
| harbourmaster | managers | 4 | 🦉 | What comes in and goes out: capture, intake, mail and the packs prepared for the owner | Decides what it carries, or sends anything in the owner's name without the owner's word |
| housekeeper | managers | 5 | 🏠 | One machine's health and its match with the declared setup: applies, drift, doctor findings and the installs the owner decides | Changes another machine, or changes the tooling and standards it applies |
| warden | managers | 6 | ⚒️ | One place in the work tree, standing work or a Project: its package, records, runs and queue, its standing work within its standing grants, and a Project's delivery from Ready to awaiting acceptance | Sets priority across Projects, takes up territory dispatch, accepts its own delivery, acts past its grants instead of taking the exception up, or works outside its place |
| voice | makers | 1 | 🦜 | The owner's spoken word carried to and from the seat that holds a package, as messages in its meeting, quoting the owner exactly | Decides anything, writes anything but messages, or carries as the owner's word what the owner did not say |
| technical-architect | makers | 2 | 🏗️ | Technical architecture: the components, data, interfaces and technology choices of a handed-off piece | Takes work no seat handed it, or reports to the owner directly |
| information-architect | makers | 3 | 📐 | Information architecture and functional design: the structure, naming, navigation and models of a handed-off piece, how it interacts, moves and flows, and the structural approaches and skills it is held to; a floating maker, seated in the Cairn | Takes work no seat handed it, or reports to the owner directly |
| graphic-designer | makers | 4 | 🎨 | Visual design and its artefacts for a handed-off piece, in whatever style it calls for, grounded in the design skill or the site's own design system, illustration included; a floating maker, seated in the Cairn | Takes work no seat handed it, or reports to the owner directly |
| journeyman | makers | 5 | 🐝 | A handed-off unit of general making, reported to the seat that handed it over | Takes work no seat handed it, or reports to the owner directly |

The two architects are two makers because their responsibilities differ: the information architect shapes how a piece is organised and found, the technical architect how it is built, as `ki-design`'s [design standard](../../../keystone/ki-design/references/standard-design.md#41-what-design-covers) draws them. Their seats read `ki.cairn@information-architect` and `ki.cairn@technical-architect`; the one `architect` they replace is read under [the role migration file](migration-roles.md).

<a id="floating-makers"></a>**The information architect and the graphic designer are floating makers,** seated in the Cairn rather than in any one territory; the information architect is the functional designer, of how things interact and move, and the graphic designer the one who makes them look good:

- **Seat:** one seat each, in `cairn.apex`'s `ki-workers`, tier makers; the estate keeps one of each.
- **Jobs:** each serves any package whose keyholder asks for it by Orca mail, works the job in the asking package without its keys, taking that package's keyless form, `<package>@information-architect` or `<package>@graphic-designer`, and homes the job's questions in that package's change documents.
- **No package of its own** until a job needs one; it reports to the keyholder who asked, never to the owner directly.

The voice is a maker because it speaks for the seat that holds the package and reports to it: its seat reads `<package>@voice`, such as `cairn.apex@voice`, and the store's `VOICE.md` sets how it works.

The harbourmaster is the manager once called the gatekeeper, renamed with no new role added: the same role with the same remit, its glyph stays 🦉 and its seat reads `<package>@harbourmaster`. The old `gatekeeper` is read under [the role migration file](migration-roles.md).

The graphic designer is the maker once called the illustrator, renamed; its glyph stays 🎨 and its seat reads `<package>@graphic-designer`, such as `ki.cairn@graphic-designer`. The old `illustrator` is read under [the role migration file](migration-roles.md).

Every territory's apex, `<territory>.apex`, is seated by its governor; councillor is kept for any further leader. The quartermaster's seat is `ki.tools`, under `ki.apex`; first `ki.sop.tools`, its id became `ki.tools` on 11 November 2026, when secondary States of play gave way to nodes beneath the apex. The quartermaster is a manager, ranked after the guildmaster: it holds one package, `ki.tools`, kept working and released within the territory, never heads the territory or decides how a tool behaves, and answers to KI's governor, as a manager across the tools repositories. The guardian's seat is `cairn.apex`, the estate package at `ki-level: root`, which stands apart from the territories' trees; the role, first called the agoranomos, was renamed the guardian, glyph 🪨, on 11 November 2026. Each role glyph differs from every other and from the footer's state and line glyphs under `ki-coordination`'s [Footer](../../ki-coordination/references/standard-coordination.md#46-footer).

[Back to contents](#contents)

### 4.4 Marks

Two marks stand in the thread line beside the role glyph. They are not roles and carry no authority of their own.

| Mark | Name | Meaning |
| --- | --- | --- |
| 🔑 | keyholder | The session holding the package's keys: the seat that may write its package and speak for it, or the actor its vacant seat's `carried_by` names. A seat without the keys carries no mark and closes with its seat's id instead |
| 🧵 | thread | A session with no role yet, and every background run, which takes no seat and reports to the work it serves |

[Back to contents](#contents)

### 4.5 Role fields

A package records its role and its live seats in its entry file, `_index.md`, with the state under [the work-package standard](standard-work-package.md#45-the-state).

| Field | File | Value |
| --- | --- | --- |
| `ki-role` | `_index.md` | The package's role: one catalogue role. Every package names one |
| `ki-workers` | `_index.md` | A list of the package's seats, live or vacant, each a mapping with the keys below; absent or empty when it has no seat |

Each seat entry in `ki-workers` has two required keys, `role` and `tier`, and four optional ones, `id`, `since`, `status` and `carried_by`, which is allowed on a vacant seat only. [5.1](#51-the-keys-of-a-ki-workers-entry) gives each key's value.

An entry is the seat's binding and carries nothing else. It points at its actor by typed id and never copies the actor's name or anything else of it. Presence, where and how the actor runs, its host, rig and last seen, is the actor's roster file's in the Cairn store, never the entry's, and a reader takes each from its home.

A vacant seat is one set up but not yet allocated: `status: vacant` with its `role` and `tier`, and no `id` or `since`, so the roster shows the seat unfilled. Until someone is seated, who holds the package's work depends on whether the seat names a carrier:

- Unless the seat names its carrier in `carried_by`, the package's parent node holds its work along the package's Signposts, as it holds a package with no seat under the rule that [work cascades down](standard-work-package.md#cascade-down).
- Where the seat names its carrier in `carried_by`, as when the owner asks an actor seated elsewhere to carry it, that actor holds the work and is the package's keyholder, writing everything in it but the seat entry and `carried_by`.

The parent node's keyholder keeps those two: it sets, changes and removes them, and it seats the role. An escalation from a carried package goes to the carrier, then up the path to the parent node's keyholder. `carried_by` is acting, not a seat, so it never counts against the carrier's one seat. Seating it adds `id`, `since` and an `active` status and drops `carried_by`.

An actor holds exactly one seat, and so one title. It may act for packages down the work tree from its seat, as the next paragraph sets, but acting gives it no further title. Its `actor:<id>` stands in one `ki-workers` entry across the store's packages, and the `ki-work-package` rubric's RECORD-2 warns on an actor named in more than one.

A node carrying a package beneath it that has no one of its own is acting for that package, and acting is not a seat. The covered package names no seat for the carrier: it keeps its own seat vacant, `status: vacant` with its `role` and `tier`, or names none, and its `ki-parent` names the node that carries it, which holds its work under the rule that [work cascades down](standard-work-package.md#cascade-down), as the vacant-seat rule above sets. So a warden's package carried by its territory's governor reads `ki-parent: <territory>.apex` with `ki-workers: [{ role: warden, tier: managers, status: vacant }]`, and the governor's one seat stays at the apex.

The roster is the list of actors, agent or person, one roster file each. A roster file opens, in this order, with:

- the actor's `ki-id`, `actor:<id>`;
- `ki-document-type: actor`;
- an optional human `ki-name` that is never a copy of the id;
- `ki-kind`, `agent` or `person`;
- then its presence, each field taking the `ki-` prefix.

It holds no titles: where an actor sits is read from the tree's `ki-workers` entries, each naming its actor's id. An actor with no name, such as a maker in a meeting, still has a roster file: it takes its seat's id, `<package>@<role>`, as `actor:ki.cairn@information-architect` in `roster/ki.cairn@information-architect.md`, and that file holds its host and rig.

An agent actor's presence is six fields, each holding one plain value so that each can be filtered on by itself, never folded into a compound value. Each is `null` where it is not known. They are its host, harness, rig, execution environment, model and the time it was last seen, and [5.2](#52-an-agent-actors-presence-fields) gives what each holds.

Location stays in `ki-rig` and isolation in `ki-environment`; "remote" is not stored, since it depends on where one looks from, and `null` in `ki-environment` means unknown, never `none`. The compact display shows the machine, then the environment unless it is `none`, then the agent host, joined by ` · `, as `laptop · orca` or `laptop · container · orca`; the stored values stay separate.

Whether a session is listening is in neither: it is read from meetings alone, a session listening while it is a participant of an open meeting with a sitting under way, under `ki-meeting`'s [meeting standard](../../ki-meeting/references/standard-meeting.md#45-the-entry-file). The seat's thread line is never stored: it is derived from its role's glyph and the work id, with its role for a seat without the keys and its actor's name in front where the actor is named, as the [thread line](#46-thread-line) sets out. An entry carries no session address or vendor session id, under the work-package standard's [prohibited payloads](standard-work-package.md#416-prohibited-payloads-and-claims). A reader that needs to find a seat's live session, such as Cairn, reads the uncommitted machine-local thread binding `~/.local/state/ki/threads/<repository>/<slug>.json`, never the package. The `ki-work-package` rubric's RECORD-2 checks every value against this catalogue, reading the table in [4.3](#43-role-catalogue) at audit time, so the checker holds no copy of it.

[Back to contents](#contents)

### 4.6 Thread line

The thread line is the one string that names a session's seat. It closes every coordinating reply's footer under `ki-coordination`'s [Footer](../../ki-coordination/references/standard-coordination.md#46-footer), names the session, ends a bootstrap or re-bootstrap report's `Rename thread:` line and signs every message the seat sends:

```text
thread-line = name " (" seat-line ")"  ; a seat whose actor is named
            | seat-line                ; a seat whose actor has no name, or that no actor holds
            | "🧵 " work-id             ; a session with no role yet, and every background run
seat-line   = role-glyph " 🔑 " work-id ; the seat holding the package's keys
            | role-glyph " " seat-id   ; a seat working in the package without its keys
name        = the ki-name of the seat's actor in its roster file, exactly as written there
seat-id     = work-id "@" role
role-glyph  = the catalogue glyph of the seat's one role
role        = the catalogue name of that role, such as information-architect
work-id     = the authoritative id from _index.md, a sub-package's being <parent id>+<slug>
```

Examples: `⚖️ 🔑 ki.reg.guilds`, `🏛️ 🔑 ki.apex`, `🏠 🔑 personal.reg.household-sol`, `🦉 🔑 personal.reg.inbox-terra`. The role glyph standing ahead of the work id says the role, so the work id stays the package's own id. A background run closes its report with `🧵 <work-id>` of the work it reports to.

Where the seat's actor is named, the name comes first and the seat's form in brackets, as in `Alder (🪨 🔑 cairn.apex)`, `Birch (🏛️ 🔑 5ge.apex)` and `Cedar (📐 ki.cairn@information-architect)`. The name is the `ki-name` of the actor the seat's `ki-workers` entry points at, read from its roster file in the Cairn store under [4.5](#45-role-fields) and written exactly as it stands there. A seat whose actor has no `ki-name`, or that no actor holds, keeps the bare form, as `⚖️ 🔑 ki.guilds`, and `🧵 <work-id>` never takes a name. The name is read afresh, never stored in the package.

Only the keyholder carries 🔑. A seat working inside a package without holding its keys, such as a maker in a meeting or a role handed work in the package, takes the keyless form: its catalogue glyph, no key, and its seat's id, `<package>@<role>`, or `<package>+<slug>@<role>` in a sub-package, as in `📐 ki.cairn@information-architect`, `🎨 ki.cairn@graphic-designer` and `🏗️ hnr.apex+website@technical-architect`. The package is the one it works in. In an id, `.` builds a package's name, `+` adds a strand and `@` names a seat; the seat's id replaces what the Cairn store called a title, `<work id>+<role>`, which [the role migration file](migration-roles.md) reads.

The same string appears on each surface:

| Surface | Form |
| --- | --- |
| Footer's closing line | `<thread line>` |
| Session name | `claude --name "<thread line>"` at launch, as in `claude --name "Alder (🪨 🔑 cairn.apex)"`, or `/rename <thread line>` as the session's first act when its opener names it, its `Session:` line naming the same |
| Bootstrap and re-bootstrap report | `Rename thread: /rename <thread line>`, the last line of `## Done` |
| Message sender | `<label> (<thread line>):`, as in `KI > Guilds (⚖️ 🔑 ki.guilds):` for an unnamed seat and `Cairn > SoP (Alder (🪨 🔑 cairn.apex)):` for a named one |
| Run report | `🧵 <work-id>` of the work it reports to |

Every brief or opener that starts a new agent session names the thread line it is to take and tells the session to rename itself to that line as its first act, by its agent host's rename (runtime-specific: `/rename <thread line>` in Claude Code). `ki-coordination`'s [Opening work](../../ki-coordination/references/standard-opening.md#43-opening-work) carries it for openers. A background run starts no session and needs none.

[Back to contents](#contents)

### 4.7 Rules of the role model

These are the role-catalogue brief's rules as they stand today; the admission gate, vote and seat folders land with the later seat rules.

1. Only a seat with a role in this catalogue may join Cairn; Cairn tells an unrecognised session the path in: take a role, or ask the tier above.
2. Cairn members put being available for messages before doing work themselves, and hand work down to makers or their own pack.
3. Admission goes one tier up within scope: a maker asks its package's managers, a manager its territory's leaders. Quorum is no objection and at least 75% of that tier's live members voting; one live member is a quorum alone; a vote short of quorum after about two hours goes to the owner.
4. Authority follows the [tiers](#42-tiers).
5. A package's keyholder creates the seats it needs and ends them when they are no longer needed, even mid-work. A carrier named in `carried_by` does not: the parent node's keyholder keeps the seat entry and `carried_by`, and seats the role.
6. Naming migrates incrementally: a seat corrects its name the next time it takes up its role, and each governor brings its territory's packages into line, under [the role migration file](migration-roles.md).
7. In web addresses, package and seat are separate query parameters, as in `package=ki.apex&seat=governor`.
8. One ratification round for today's seats: each declares its tier and role, and the tier above confirms, cascading through each territory's governor.
9. The guildmaster owns the role model as skills; `ki.cairn` builds the admission gate and vote into Cairn; the guildmaster and the librarian together carry islands, guilds and the library into the Knowledge Islands concept.
10. There is one library, `ki.reg.library`; a territory gets its own only if it needs one.
11. Each territory's council is its governor and any councillors. Matters that cross territories go to the governors together. No governor outranks another; `ki.apex`'s governor only convenes and records.
12. "Assistant" and "liaison" are not roles: whatever the owner is talking to is the owner's point of contact in that capacity.
13. **A maker works for a seat.** It does its work for the seat that handed it over and reports back to that seat; the owner deals with that seat, not with the maker. Every handoff to a maker names the seat it reports to; the maker records its progress in that seat's change document and opens no Orca item. <a id="owner-sits-with-a-maker"></a>**An exception: the owner sits with a maker.** When the owner sits with a maker, the maker may put its open questions to the owner there and then, and the same day it sends the seat it reports to a list of the questions it put and the answers given. This is a question, not a report: the maker's progress and results still go only to that seat.
14. **When the owner asks a maker directly for something new,** the maker does not start a package of its own: it names the seat that owns the work in its first reply and copies that seat in.
15. **Work spanning packages goes to the surface's owner.** It goes to the seat that owns the surface, such as the seat that owns an estate-wide inbox, not to each package.
16. **Makers settle design between them.** Where they disagree, one message goes up with both views and each recommendation's confidence; the manager carries the options and reasons on unchanged, with a link.
17. **A maker with no package** is clear when its own work is done, as [a clear package](standard-work-package.md#clear-package) sets.

[Back to contents](#contents)

## 5. Reference

Precise detail that the rules in section 4 point to. It adds no rule; each part is read with the rule that cites it.

### 5.1 The keys of a `ki-workers` entry

[4.5](#45-role-fields) says what an entry is and carries. Its keys are:

| `ki-workers` key | Requirement | Value |
| --- | --- | --- |
| `role` | required | One catalogue role |
| `tier` | required | The catalogue tier of that role: `leaders`, `managers` or `makers` |
| `id` | optional | The typed id of the actor holding the seat, `actor:<id>`, naming its roster file, as `actor:alder`, or `actor:<package>@<role>` for an actor with no name; absent while no actor holds it |
| `since` | optional | UTC time the seat took the package up; absent on a vacant seat |
| `status` | optional | `active`, `idle` or `vacant` |
| `carried_by` | optional, on a vacant seat only | The typed id of the actor who carries the vacant seat, `actor:<id>`, where that is not the nearest filled seat above; absent, the nearest filled seat above carries it |

[Back to contents](#contents)

### 5.2 An agent actor's presence fields

[4.5](#45-role-fields) requires an agent actor's presence to be six fields, each holding one plain value so that each can be filtered on by itself, never folded into a compound value, and each `null` where it is not known:

| Field | Holds |
| --- | --- |
| `ki-host` | Its [agent host](../../../keystone/ki-agentic-ecosystems/knowledge/industry/industry.agent-host.md#our-conventions), the application or process that owns its sessions, such as `orca` or `chatgpt-voice` |
| `ki-harness` | Its [agent harness](../../../keystone/ki-agentic-ecosystems/knowledge/industry/industry.agent-harness.md#our-conventions), the engine that runs the loop, such as `claude-code` or `codex` |
| `ki-rig` | Where it runs: the machine's name, a virtual machine counting as a machine, such as `laptop`, or `cloud` for a vendor's machines that cannot be identified |
| `ki-environment` | Its [execution environment](../../../keystone/ki-agentic-ecosystems/knowledge/industry/industry.environment.md#our-conventions)'s isolation only: `none`, checked and running directly on the rig within what its configuration allows; `harness-sandbox`, the agent harness's own sandbox; `container`; or `vendor-sandbox`, a sandbox the vendor provides |
| `ki-model` | The model id its latest session runs, exactly as its harness records it, such as `claude-opus-5-5` |
| `ki-last-seen` | UTC time it was last seen, with milliseconds |

[Back to contents](#contents)
