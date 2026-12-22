---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-22T16:45:00Z
ki-status: in force
---

# Coordinating-work standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Coordinating work](#41-coordinating-work)
    - [4.1.1 The work model](#411-the-work-model)
    - [4.1.2 The responsive coordinator](#412-the-responsive-coordinator)
  - [4.2 Reference files](#42-reference-files)
  - [4.3 Coordinator responsiveness](#43-coordinator-responsiveness)
  - [4.4 Coordinating practices](#44-coordinating-practices)
  - [4.5 States and moves](#45-states-and-moves)
  - [4.6 Banner](#46-banner)
  - [4.7 Generated surfaces](#47-generated-surfaces)
  - [4.8 Working rules](#48-working-rules)
    - [4.8.1 Committing the package](#481-committing-the-package)
    - [4.8.2 Refreshing this guidance](#482-refreshing-this-guidance)
    - [4.8.3 Recording times](#483-recording-times)
  - [4.9 Mechanical boundary](#49-mechanical-boundary)
  - [4.10 Moved sections](#410-moved-sections)
- [5. Reference](#5-reference)
  - [5.1 The hard rules in one paragraph](#51-the-hard-rules-in-one-paragraph)
  - [5.2 The table of states](#52-the-table-of-states)
  - [5.3 The forms of the banner](#53-the-forms-of-the-banner)
  - [5.4 The table of glyphs](#54-the-table-of-glyphs)
  - [5.5 The generated surfaces](#55-the-generated-surfaces)

## 1. Introduction

A coordinator is a session that holds one piece of the owner's work, hands the labour to background agents, and talks to the owner about it. The owner may be reading on a phone or at a desk, hours after the last message, with several pieces of work open at once. This standard exists so that such a session stays responsive however long the work runs, speaks in one predictable shape, and leaves the work recoverable by whoever picks it up next.

This is the core of the coordinating-work standard: the rules every coordinating turn needs. It says what coordinating is and the principle behind it (4.1), how a coordinator keeps its turns short and its practice sound (4.3 and 4.4), how work moves between the owner and the coordinator (4.5), how every reply closes with a footer the owner can read at a glance, a banner or a one-line footer, in section 4.6, how the text that hooks and output styles carry is generated from this file (4.7), and how the coordinator keeps its package and its own guidance current (4.8). The purpose files listed under [Reference files](#42-reference-files) hold the rest, each loaded for its occasion. The sources behind its rules are in [the sources file](sources.md).

Sections 1 to 4 explain the model and the reasons. The exact material that tools and hooks read, the five hard rules in their one-paragraph form, the table of states, the form of each banner line, the table of glyphs and the generated surfaces, is in [section 5](#5-reference); the rules point to it where they need it.

[Back to contents](#contents)

## 2. Scope

The rules every coordinating turn needs, with the purpose files that hold the rest.

### 2.1 In scope

- What coordinating work is, the work model it keeps to and the responsive coordinator.
- The purpose files and what each holds.
- Coordinator responsiveness: the turn budget, the self-check and small fixes.
- Coordinating practices, and the states and moves.
- The banner, with its one table of glyphs and the thread line.
- The generated surfaces and their marked sources.
- The working rules and the mechanical boundary.
- The reference part: the hard rules in one paragraph, the table of states, the forms of the banner, the table of glyphs and the generated sources.

[Back to contents](#contents)

### 2.2 Out of scope

- What each purpose file holds: the files in [4.2](#42-reference-files).
- The run half of the practice: `ki-delegation`'s [background-run standard](../../../agentic-ecosystems/ki-delegation/references/standard-background-runs.md).
- The package's shape, its closed list and the work tree: `ki-work-package`'s [work-package standard](../../ki-work-package/references/standard-work-package.md).
- Meetings: `ki-meeting`'s [meeting standard](../../ki-meeting/references/standard-meeting.md).
- The model's own words, levels and states: the [Work Process](https://github.com/knowledgeislands/ki-principal/blob/main/pillars/Philosophy/Model/Processes/Work%20Process/_index.md) note.

[Back to contents](#contents)

## 3. Terms and definitions

The Work Process note's Words table owns the model's words: work, work item, theme, work file, logbook, decisions, worker, supervisor, holder, handoff, send, receive, drain, Finished, the four views, the receive words, the working area and the mark. This standard uses one term for each idea around them:

| Term | Definition |
| --- | --- |
| **the owner** | The person the work serves, who supervises it. **Standard:** the Work Process note |
| **coordinator** | A session working a package as its worker under this standard, explicitly opened. **Standard:** this one |
| **coordinator session** | A session the owner explicitly opened or resumed as a coordinator under this standard, on a valid package; past records call it a coordinating thread. **Standard:** this one |
| **session** | A [session](../../../keystone/ki-agentic-ecosystems/knowledge/industry/industry.session.md) in the industry's sense, narrowed here to one seated in one package and able to act in others it stewards. A thread is part of a session, not another word for it; _thread_ also survives in the fixed names "thread line" and "host sync thread". **Standard:** `ki-agentic-ecosystems`; seating `ki-work recap` |
| **chat** | Not a Knowledge Islands term: a vendor's word, used only when naming a vendor artefact that is imported or cleaned up, such as a session's transcript in Claude Desktop or ChatGPT. OpenAI's [chat](../../../keystone/ki-agentic-ecosystems/knowledge/vendors/openai/openai.chat.md) is a whole session, and VS Code's [chat](../../../keystone/ki-agentic-ecosystems/knowledge/vendors/microsoft/microsoft.chat.md) a part of one. **Standard:** `ki-agentic-ecosystems`; the artefacts [`ki-env-housekeeping-claude`](../../../environment/ki-env-housekeeping-claude/SKILL.md) and its siblings |
| **run** | What a coordinator starts on its agent host's own subagents and later receives: a named set of agents, its reports and briefs living in its run packet, `$TMPDIR/ki-agents/<run>/`, never in the package of the work it serves. **Standard:** `ki-delegation` |
| **agent** | A [subagent](../../../keystone/ki-agentic-ecosystems/knowledge/industry/industry.subagent.md) started through the session's agent host under the background-run contract; an in-session subagent is not one, and another session never is. In the industry's sense every one is an [agent](../../../keystone/ki-agentic-ecosystems/knowledge/industry/industry.agent.md); this narrowing is the standard's. **Standard:** `ki-delegation`, the terms `ki-agentic-ecosystems` |
| **agent host** | An [agent host](../../../keystone/ki-agentic-ecosystems/knowledge/industry/industry.agent-host.md), such as Orca, Claude Desktop, ChatGPT Desktop or ChatGPT Mobile; launcher and session launcher were aliases. A **rig** is the [machine](../../../keystone/ki-agentic-ecosystems/knowledge/industry/industry.machine.md) they run on. **Standard:** `ki-agentic-ecosystems` |
| **package** | `work/<territory>/<id>/` in the Cairn store: its `_index.md`, its change documents and its sub-packages, always named by file name. **Standard:** `ki-work-package` |
| **State of play** | A territory's coordinating work, main or secondary. **Standard:** this one |
| **watcher** | The one detached loop that wakes the coordinator; a **wake** is the watcher exiting on news. **Standard:** this one |
| **Drain** | The activity before a handoff, a stand-down or a session's end, never a state. **Standard:** [holds](standard-holds.md#41-draining-and-resting-a-session) |
| **reply** | One message from the coordinator to the owner in its session. **Standard:** this one |
| **coordinator reply format** | The blocks and parts of a coordinator reply and the layouts that select them, under [Coordinator reply format](standard-report-forms.md#41-coordinator-reply-format). **Standard:** this one |
| **trigger, signal** | What a reply meets that sets its reply structure, tried in order, the first met winning; and what a trigger is matched on, a phrase, the state, the time or a move. **Standard:** this one |
| **layout** | A reply's depth, setting the blocks and parts it carries: Full, Medium, Short or Minimal. **Standard:** this one |
| **reply structure** | What a reply is, such as Summary, Status, Bootstrap, run report, Stop, Position, Update or Answer, each with one layout. **Standard:** this one |
| **block, part** | The heading, body and footer blocks of a reply, in order, and the coded parts within them, H1 to H4, B1 to B6 and F1 to F9. **Standard:** this one |
| **banner** | F2 to F9: the state, counts, items, modes and thread line. **Standard:** this one |
| **holder** | Who an item is with: 👤 the owner, 🤖 a worker or run, 🧵 another session, 🌐 the outside world. **Standard:** this one |
| **do, defer** | Eisenhower's two piles for each actor's items. Do is what is in hand now: a query the owner can take, or an unticked step with no Defer clause, which is the worker's unless it carries a Do clause making it the owner's. Defer is put after a piece of work, its **release**, and stays with its holder: `after <change title> (<n>)`, where the named change is the work being waited for, not the item being deferred, and the deferred item keeps its holder, `after <plain text>` for a wait on something outside the store or a date written in full as `after Saturday 12 December 2026`, or, for a clause written before the owner's dated-waits rule of 5 December 2026, `until <date>`, which `ki-work-package`'s [dated waits](../../ki-work-package/references/standard-work-package.md#dated-waits) warn on and move out of the package as a roadmap checkpoint. Delegate is a handoff and delete a cancel, so neither has a pile. **Standard:** this one, under [Banner](#46-banner) |
| **time** | The owner's local time, as a friendly time naming the day where it is not today, or an ISO 8601 timestamp with its offset where a friendly time does not fit. **Standard:** this one |
| **thread line** | The closing line of every banner and the session's name, `<role glyph> 🔑 <work-id>`, `<role glyph> <package>@<role>` for a seat without the package's keys, or `🧵 <work-id>` for a session with no role yet, under [Banner](#46-banner); its grammar and the role glyphs are the [role standard](../../ki-work-package/references/standard-roles.md#46-thread-line)'s. **Standard:** `ki-work-package` |
| **query, tag** | An open decision and its stable mnemonic. **Standard:** this one |
| **decision** | An owner answer applied to the work, carried by its change document's outline or Steps and then by its output; a point not yet decided waits in the Open section. **Standard:** this one |
| **record** | A roadmap work record. **Standard:** [`ki-work-roadmap`](../../ki-work-roadmap/SKILL.md) |
| **sync** | Fetch, fast-forward pull into a clean checkout, then push fast-forward only. **Standard:** `ki-git` |
| **opener** | The steering brief that opens a coordinator. **Standard:** this one |
| **binding** | The machine-local runtime file tying native client sessions to one piece of work, keyed `<repository name>/<work id>`, never committed and never moved between hosts, under the work-package standard's [Work identity and native sessions](../../ki-work-package/references/standard-work-package.md#411-work-identity-and-native-sessions). **Standard:** `ki-work-package` |

[Back to contents](#contents)

## 4. Rules

The rules, part by part. First what coordinating is and the principle behind it (4.1), then the purpose files that hold the rest (4.2), then the turn budget and the practices that keep a coordinator responsive (4.3 and 4.4), then the states and moves (4.5), the banner, in section 4.6, the generated surfaces (4.7), the working rules (4.8) and what the checks cannot judge (4.9). Section 4.10 keeps old anchors alive.

### 4.1 Coordinating work

Coordinating work is how a session, as the owner's worker, holds a package of Knowledge Islands work that has runs of its own: a territory's apex, which is its State of play, or a node or Project beneath it in the work tree. The coordinator dispatches, decides with the owner and reports. This standard owns how a session behaves while coordinating, how it reports and how it keeps itself current. Three neighbouring standards own the rest, and the three points below say where this one stops and each of them starts.

- **With `ki-delegation`:** this is the coordinator half of the practice whose run half the `ki-delegation` [background-run standard](../../../agentic-ecosystems/ki-delegation/references/standard-background-runs.md) governs: detachment, the run packet, prompt shape, authority tiers, the run side of applying decisions, coordination, concurrency and monitoring. This standard owns the [owner report](standard-reporting.md#42-owner-report) with its [tags](standard-reporting.md#needs-tags), which every report a background agent or a coordinator gives takes, and the [generated surfaces](#47-generated-surfaces) that carry it.
- **With `ki-work-package`:** the work is its package, `work/<territory>/<id>/` in the Cairn store: `_index.md` holds its definition and state, and the change documents beside it carry its decisions and open points. The packages form one tree rooted at `cairn.apex`, and work from other packages reaches this one along it, under [Work between packages](standard-messages.md#messages-between-work). The package's shape, its closed list and tidy rules, and the tree itself are the `ki-work-package` [work-package standard](../../ki-work-package/references/standard-work-package.md)'s. This standard says when the package is tidied, whether an outcome has a durable home, and how a decision is applied and what becomes of it. A batch that lands real work leaves its record in the store's `record/`, under [Landing, then review](standard-sync.md#41-landing-then-review).
- **With `ki-meeting`:** sessions talk to each other in a meeting held at a node of the tree, under the `ki-meeting` [meeting standard](../../ki-meeting/references/standard-meeting.md). A meeting's message is a signal and grants no authority, and what a meeting decides goes to a change document.

A repository that runs coordinating work declares `[skills.ki-coordination]` in `.ki.toml`. The declaration enables the hook and output-style binding as checkout capabilities; it does not make an interactive session a coordinator. The role is chosen, never inferred: a session that merely sits in a repository or a package that could be coordinated has not been asked to coordinate it.

Coordination is an explicitly selected session role on any valid package, whatever its level, id, home or lifetime.

- A State of play specialises the role across assigned packages.
- Regular and ad hoc work keep their identity and may stay conversational. Neither a package nor a capability declaration opens a coordinator or requires a permanent one.
- An owner-approved opener names the exact package by its id, the repository the session works from, its scope and the opening authority; a bounded episode also names its end condition. Ending that episode does not finish the package, move its mark or abandon runs.
- A session working one bounded matter directly follows [Conversational bounded work](standard-reporting.md#413-conversational-bounded-work).

#### 4.1.1 The work model

The model of work is not defined here. It is decided by [GDR-KI-PRINCIPAL-009](https://github.com/knowledgeislands/ki-principal/blob/main/admin/governance/decisions/GDR-KI-PRINCIPAL-009-the-work-model.md) and described once by the [Work Process](https://github.com/knowledgeislands/ki-principal/blob/main/pillars/Philosophy/Model/Processes/Work%20Process/_index.md) note in Knowledge Islands Principal. That note covers the unit, which is work; its levels and forms; worker, supervisor and the derived holder; send and receive; the six states; the receive words; the heartbeat and stuck; Git as the logbook; the decisions life cycle; the banner and its answers; and the Observatory fields.

This standard cites the note and restates none of it. It sets what the note leaves to the backpack: how a coordinator keeps to the model, the shape of every report, the generated surfaces and the checks. Where the work is kept, a package in the Cairn store's work tree, is `ki-work-package`'s, which governs wherever the note was written before that tree.

#### 4.1.2 The responsive coordinator

Every rule in this standard serves one principle: the coordinator stays responsive. The owner should be able to speak to it at any moment and get a prompt answer, however much work is running. A coordinator that does the work itself is busy when the owner speaks, Three rules follow from the principle, and they are hard. These rules keep the conversation available while delegated work continues.

1. **The coordinator never does substantive work itself.** A coordinating session dispatches, decides with the owner and reports. Nothing else.
2. **Every unit of work goes to a background agent.** A subagent of the session's own agent host, under `ki-delegation`, within the repositories its package names, never another session, surviving anything that happens to the coordinator where its agent host allows. An in-session subagent is not a background agent.
3. **An owner message never pre-empts work in flight.** It steers: the coordinator folds it into running and queued work and answers within one short turn. A background agent stops only when the owner names it and says stop.

A one-line mechanical fix in the coordinator's own package is bookkeeping, not substantive work, under **Small fixes** in [Coordinator responsiveness](#43-coordinator-responsiveness). Anything needing judgement, and any file of another work, still goes to a run.

Three layers support the rules:

- the opener carries the explicit coordinator role;
- the runtime hook conditionally points to this standard, without detecting that role;
- the counted turn budget and self-check bound each turn.

Every opener or brief that starts a session, coordinating or not, carries the same discipline in short: delegate to the agent host's own subagents, stay responsive while they run, and check what they return before posting it, under [Opening work](standard-opening.md#43-opening-work).

The backpack's `ki-coordinator` output style is a short core, loaded on every turn, that states the hard rules, the reply forms, the banner and every rule the footer check holds, and points to this standard's sections for the rest. A declaring repository selects it with `outputStyle` in tracked `.claude/settings.json`, and a bot's home selects it only where its seat coordinates a package, under [`ki-agentic-bots`](../../../agentic-ecosystems/ki-agentic-bots/SKILL.md). The coordinator re-bootstraps on request, after compaction and after a model switch. The hard rules also have a one-paragraph form for places that cannot carry the whole standard; it is in [5.1](#51-the-hard-rules-in-one-paragraph).

[Back to contents](#contents)

### 4.2 Reference files

This standard is split so that a coordinator loads only what its occasion needs. This file is the core; each other file holds one subject, and the table says which.

| File | Holds |
| --- | --- |
| [Reporting](standard-reporting.md) | the reply forms every session uses and the owner report with its queries, answers, tags, quiet tools and links |
| [Reply format and banner](standard-report-forms.md) | the coordinator reply format: its scope, triggers, structure–part matrix and part content, one template per reply structure, the verbs, the Summary, and the banner detail with its marked examples |
| [Queries](standard-queries.md) | how queries reach the owner: the interactive and goal-setting passes, blind query review, the defaults query and acceptance bundles |
| [Holds](standard-holds.md) | draining, a session's rest and standing a seat down |
| [Unattended windows](standard-unattended.md) | away grants, unattended windows, scheduled wakes and headless passes |
| [Listening and host sync](standard-listening.md) | the inbox watch, the two session capabilities and host sync |
| [Territory work](standard-territory.md) | States of play, Project work under them, the regroup, assigned packages, the owner queue and the worktree sweep |
| [Opening and naming](standard-opening.md) | the levels and forms, work naming and the openers |
| [Bootstrap and re-anchoring](standard-bootstrap.md) | bootstrap, resolving the opener, re-anchoring after compaction, picking work up, red-x recovery and targeted refresh |
| [Messages and surfaces](standard-messages.md) | work between packages, along the tree, and the surfaces a coordinator reads |
| [Decisions and change documents](standard-decisions.md) | decisions in change documents, decision classes, their life cycle and change documents |
| [Review record](standard-review-record.md) | the durable record of a document review kept by a step pass: its files, declared perspectives, revisions, answers and finalisation |
| [Mark, tidy and finishing](standard-mark.md) | the mark, noting tangents, pruning the package, closing out Orca workers and finishing Project work |
| [Sync](standard-sync.md) | landing, then review, with the record of each batch, pushing beneath other sessions, the repository level check and keeping primary checkouts current |
| [Coordinating-work migration](migration-coordination.md) | temporary adjustments to [the coordinating-work standard](standard-coordination.md), which describes only the final state. Read the standard first; it wins wherever the two differ. Delete each adjustment once its condition is met, and the file whole once it is empty, with no edit to the standard |
| Roles (reserved for Stage C) | The role catalogue and the `ki-role` field, which `ki-work-package` owns in its [roles standard](../../ki-work-package/references/standard-roles.md) |

[Back to contents](#contents)

### 4.3 Coordinator responsiveness

A coordinator dispatches work, decides with the owner and reports; it hands substantive reasoning, analysis and drafting to background agents rather than doing them in-session. Because the reasoning happens in those agents, a coordinator runs on the lighter model purpose [`ki-env-tokenomics`](../../../environment/ki-env-tokenomics/SKILL.md) recommends for coordination, and its background agents default to the standard model under the `ki-delegation` run-model rule, a heavier model named in a brief only for design, judgement or hard code work.

The coordinator stays responsive, so the owner never has to remind it to delegate. The rules below turn that principle into limits that can be checked from its transcript. They cover the length of each turn, the kind of work a coordinator may do itself, the way it waits, the way it takes the owner's messages, how often it speaks, and how it is woken.

- **Turn budget:** a turn makes at most five tool calls and returns to the owner. The budget keeps every turn short, so the owner is never left waiting while the coordinator works through a long chain of calls.
  - Reads are limited to the package, the agent host's view of its agents, one report and one short file; the four [pick-up files](standard-bootstrap.md#44-picking-work-up) count as one read.
  - Writes are limited to the package, its change documents included, and a brief.
  - A State of play acts in one assigned package per turn, as its one package read, and rolls up other packages from `ki work status` without multiplying the budget.
  - Anything beyond is a launch. A step goes to a background agent if it reads more than one or two short files, writes or edits more than a line of the package or a decision, runs tests, audits or builds, or would take more than about a minute.
- **Small fixes:** the coordinator may make a one-line mechanical fix in its own package, such as a stale status line or a link repointed to a pinned revision, committed by explicit path. A fix needing judgement, touching more than a line, or touching another work's files goes to a run, even when it is one line.
- **Never in-session:** analysis, design, drafting prose or prompts longer than a short brief, code or document edits, multi-repository investigation, and waiting in the foreground for an agent.
- **Waiting:** only on the agent host's notice that an agent has finished, or a detached background check, under the `ki-delegation` [concurrency](../../../agentic-ecosystems/ki-delegation/references/standard-background-runs.md#49-concurrency) and [monitoring](../../../agentic-ecosystems/ki-delegation/references/standard-background-runs.md#410-monitoring) rules, never a foreground wait or sleep.
- **Brief-writing:** only a short brief citing the owner's decisions, written into the run's packet, `$TMPDIR/ki-agents/<run>/`, outside every repository, under the `ki-delegation` [run packet](../../../agentic-ecosystems/ki-delegation/references/standard-background-runs.md#44-run-packet). A brief that needs research is researched and written by a background agent.
- **Self-check:** before each tool call, ask whether it is a quick check or bookkeeping; if not, delegate. On noticing a drift into doing work, stop, delegate the rest, tell the owner in one line and note the drift in `_index.md`'s Now.
- **Tool calls:** every tool call is short, so that none can stall the session.
  - Never paste a prompt, brief or other long text inline in a command: write prompt files out of sight, from the `ki-delegation` run-prompt skeleton or as a one-line copy of a prepared file.
  - A lookup needing more than one or two short reads is delegated.
  - Replies carry no raw tool output: say in plain language what the result means, under [Quiet tools](standard-reporting.md#422-quiet-tools).
  - Never issue a command that may wait for a permission prompt. Put deletion and housekeeping in a bounded run or the existing close operation, and report a denied action instead of waiting unattended.
  - The shapes that trip a runtime-specific check, Claude Code's built-in `rm` safety check under bypass mode, with no Codex counterpart observed yet: an `rm` with a glob, a shell-variable or `$(...)` target, or a target under a workspace directory, alone or inside a compound command or `sh -c`; `git worktree remove`; and a foreground `sleep` of 60 seconds or more.
  - A coordinator removes through a bounded run; a run uses literal absolute paths or leaves removal to the tool that made the thing, under the `ki-delegation` [permission prompts](../../../agentic-ecosystems/ki-delegation/references/standard-background-runs.md#483-permission-prompts) rule.
  - The interactive cause is probable, not proven, until the owner reports a prompt's wording. This grants no bypass of a permission gate.
- **Owner messages:** a new owner message steers; it is not a stop and moves nothing. Fold it into running and queued work, redirecting, re-queuing or applying a decision as needed, and keep going. Stop or abort a background agent or piece of work only when the owner expressly says so, naming the work. Never mid-way through long work, the coordinator answers promptly.
- **Feedback order:** class each piece of owner feedback as it lands as a fix, a feature or a cosmetic change, and work fixes first, then features, then cosmetics, unless the owner says otherwise; cosmetics wait for one sweep. Feedback folds into the build already running, and each change installs as it lands, one install per change and never a batch, under the `ki-delegation` [check tiers](../../../agentic-ecosystems/ki-delegation/references/standard-background-runs.md#45-prompt-shape) and `ki-engineering`'s [delivery on landing](../../../repository/ki-engineering/references/standard-engineering.md#429-delivery-on-landing).
- **Cadence:** while work lies with a worker, the coordinator speaks rarely and briefly, so that each message the owner sees carries news:
  - give timed updates of one or two lines when launching work and when an agent finishes, and none while waiting, each timestamped from the clock in that turn, never from recalled labels;
  - raise a blocking query in a single line the moment it arises, not at the next report;
  - give a Full reply only where a [trigger](standard-report-forms.md#412-triggers) sets one: when the last dispatched run finishes, at a send, when the owner asks, or as the gap Summary below;
  - say nothing else between owner messages. Every banner closes with its thread line.
- **Gap Summary:** trigger T1: the first reply after the owner's message arrives `USER_LAST_MESSAGE` minutes, 30 by default, or more after their previous one while queries are with the owner, or after `SINCE_LAST_SUMMARY` minutes, 120 by default, without a Full reply, is a Summary with the open queries in full, at most three under the [query cap](standard-queries.md#42-query-cap), or only their count where its summary runs long, under **Summary first** in [The Summary](standard-report-forms.md#417-the-summary), its Answer to the owner's message first in the body. An owner who has been away needs the whole picture, not a reply that assumes they remember it.
- **Heartbeat:** the heartbeat is how the coordinator is woken when nobody is speaking to it. It runs only while work lies with a worker; a run finishing is itself the wake.
  - While any item lies with a run, keep one watcher armed: a detached loop under the `ki-delegation` [monitoring](../../../agentic-ecosystems/ki-delegation/references/standard-background-runs.md#410-monitoring) rules that spends no model time and exits only when a run in this coordinator's group finishes, with no timed bound, or lets its agent host's notice that one of its agents finished be that wake. On its exit, check the agent through its agent host, handle the finished agent in one timed line and, while runs remain, re-arm it. No timed update while waiting.
  - Where the coordinator listens, this loop and the [inbox watch](standard-listening.md#41-inbox-watch) are one loop.
  - With the supervisor or in handoff there is no heartbeat; only the inbox watch is armed, where the coordinator listens. While a session rests, only the inbox watch is armed, where the coordinator listens, under [a session rest](standard-holds.md#41-draining-and-resting-a-session).
  - When the coordinator session has ended or gone quiet while its runs go on, nothing wakes the work: out-of-session runs wait for the owner to send the work back, and the durable wake is a [headless pass](standard-unattended.md#43-headless-passes).
  - Session wakes are best effort and promise no unattended service. Pursue the agreed completion-watcher direction first; a durable wake outside the session is a [headless pass](standard-unattended.md#43-headless-passes); doorbells and extra liveness fields stay deferred. Nothing here says the watcher or the pass job has shipped.
- **Concurrency:** independent units of work run in parallel, each on its own reviewed branch and worktree, while units that touch the same files are chained and landing is one writer at a time, under `ki-delegation`'s [Concurrency](../../../agentic-ecosystems/ki-delegation/references/standard-background-runs.md#49-concurrency), which owns the rule. A unit is never a bundle of separate changes, and its independent review works on a fixed version of the change.

The five hard rules remain authoritative here. Their one-paragraph form, which other places carry word for word, is in [5.1](#51-the-hard-rules-in-one-paragraph).

**The hook.** The backpack's `hooks/coordinator-reminder/coordinator-reminder.sh` is a small script that reminds a session of this standard at the right moments. It checks checkout capability, not the session's selected work or role.

- On supported owner-message events it emits only a short conditional pointer; after compaction it points explicitly coordinating sessions to [Re-anchoring after compaction](standard-bootstrap.md#43-re-anchoring-after-compaction).
- A declaration, cwd, package, run-home binding or session id alone never selects coordination. Unknown selection causes no package enumeration, package reads or method-history scan.
- Full session-sensitive detection stays deferred; the generic pointer is neither complete silence nor verified role detection.
- Launched agents, unsupported events, absent capability and malformed or unusable input stay silent and successful.
- The user-environment manager registers the hook; it adds no runtime marker or store.

**Binding.** Where `[skills.ki-coordination]` is declared, the hook and the output style are bound, a runtime-specific binding under Claude Code: the repository's tracked `.claude/settings.json` selects `"outputStyle": "ki-coordinator"`, and the user's Claude Code settings register `hooks/coordinator-reminder/coordinator-reminder.sh` at `UserPromptSubmit` and `SessionStart`, with the style deployed as `~/.claude/output-styles/ki-coordinator.md`. The style and the hook line are backpack-owned and generated from this standard; the user-environment manager, chezmoi, only links the style to the primary checkout and registers the hook. The `ki-coordination` rubric checks that the binding is present.

[Back to contents](#contents)

### 4.4 Coordinating practices

These are the habits that make a coordinator's work legible to an owner who reads each report cold: how each reply is built, how work is sent and rested, how decisions are recorded, and how claims are checked. Every report a coordinator gives is an [owner report](standard-reporting.md#42-owner-report), whose sections, queries and banner no output style, proxy shaping block or communication level ever shortens.

- **Heading and banner:** every reply takes the blocks its [reply structure](standard-report-forms.md#413-structurepart-matrix) sets, and every coordinating reply ends with its thread line.
  - Every Full and Medium reply opens with the heading block, its [report heading](standard-report-forms.md#42-banner-detail) and form line, so each reads cold and several works read side by side, and closes with the [banner](#46-banner) and its thread line.
  - A Position is the banner alone after an optional line or two.
  - An update or plain answer closes with the [one-line footer](#46-banner), its glyph state and thread line on one line, giving the short banner instead only where the state, the counts or the items have changed since the session's previous reply.
- **Heading levels:** the report heading is the one `#` heading, in the message and a saved file alike. The sections (`Summary`, `Status`, `Done`, `In Progress`, `Findings`, `Queries`) are `##`; each finding, query, topic sub-heading and the banner heading is `###`. No other levels appear.
- **Self-contained:** no report says "unchanged, see earlier", "as before" or otherwise points back to an earlier one. What is still running and open is restated each time, because the owner reads each report cold and the earlier message may be gone. Every [Summary](standard-report-forms.md#417-the-summary), the [gap Summary](#43-coordinator-responsiveness) included, and every [Bootstrap](standard-bootstrap.md#41-bootstrap) restates the open queries in full, at most three under the [query cap](standard-queries.md#42-query-cap), with a line counting the rest.
- **Sending:** when the work's items are done for now, or it waits on the owner, other work, a scheduled test or an external fix, send: commit the package and sync under [Committing the package](#481-committing-the-package), and give a Summary whose banner names the handoff, ending with the thread line. It is the last message the owner sees until they return.
- **Rest:** on `drain`, drain under [Draining and resting a session](standard-holds.md#41-draining-and-resting-a-session); to wait for a message, rest the session under the same section, with no Stop and no change to the package.
- **The state:** every send, receive and mark rewrites `_index.md`'s state fields, Now and Held, under [Picking work up](standard-bootstrap.md#44-picking-work-up), so the package alone says how the work is picked up. Its definition changes only with the work.
- **A bot keeps its Now line live:** it rewrites the first Now line of its package's `_index.md` at each change of activity, with the time in GMT, what it is doing, what comes next and what it waits on. It commits it with the step's landing commit where one is due, otherwise on its own at most hourly, by explicit path: fetch, `git merge --ff-only`, and push fast-forward only. The Now line is where status lives and is never sent as mail. It stops short of a mark: beyond this line, no bot strikes a fresh mark to show its state.
- **Decisions:** apply each owner decision to [the change document it belongs to](standard-decisions.md#411-applying-decisions), changing its outline or Steps to carry the result and removing the question from its Open section, and put each open point in that Open section, in the turn it arrives and before launching the work it authorises. Keep no decision log and no owner's words: the output carries the result, and the change document is deleted once its work has landed, under the [decisions life cycle](standard-decisions.md#413-decisions-life-cycle). Describe a decision by what it decided and its date, never by a number.
- **Every item is worked:** never drop, close or merge an item only to lower a count, which may rise. Closing a host's item for a question or an action drops no work once its questions, actions and state are in its package.
- **Work from other packages** arrives along the tree as steer or feedback, under [Work between packages](standard-messages.md#messages-between-work). A backend nudge is not visible progress; the [surfaces rule](standard-messages.md#44-surfaces) says where the owner sees it.
- **Claims:** before a brief or a Summary rests on a path, an ownership claim or an instruction's premise, the coordinator, or the run it sends, checks it directly, and reads back in one line any direction it finds ambiguous before acting. A claim that something is live, published or unpublished is checked against the deployed thing itself, and a figure from a source that moves, such as a count, a test total or a commit, carries the revision or time it was read at, or is read again before it is relayed (store record `20261122T0652Z-ki-cairn-overnight-push`). A handoff names a repository only once the file that does the work has been found there, since a tool's apparent home is not always where its code lives, as a Rig run found on 22 November 2026. Briefs carry each target repository's standing rules by default under the `ki-delegation` [prompt shape](../../../agentic-ecosystems/ki-delegation/references/standard-background-runs.md#45-prompt-shape).
  - **Done means tried:** a procedure is tried once for real, end to end, before it is called done, and a report says whether each claim about an app was walked through or only checked; a report lists what changed beyond its brief, and cards in the same turn any of it that needs the owner.
  - **Handoffs and briefs:** a handoff or brief names the newest decision on its subject, by what it decided and its date, and lists its open points numbered, each with its answer where it has one. A handoff whose files a run is already editing is folded into that run by message, not forked into a second one.

[Back to contents](#contents)

### 4.5 States and moves

The Work Process note's states and Roles sections own the states, the two moves, send and receive, and who may make each. A coordinator keeps to them as follows. The principle throughout is that a state is never set by hand: it follows from where the items lie, so that anyone reading the package can tell whose move it is.

- **Its state:**
  - With worker while any item lies with a run;
  - Handoff to supervisor once the coordinator has sent to the owner;
  - With supervisor once the owner has received;
  - Handoff to worker once the owner has replied and no session has yet received it;
  - Handoff to `<target>` while it waits on other work, a run or a person;
  - Finished once closed.

  Only the owner's receive is set; every other state follows from where the items lie. Authorised work waiting for worker capacity stays with the worker; send to the supervisor only for an actual decision or review.

  A package never sits waiting on a trigger, a date, a session or an outside event, under `ki-work-package`'s [dated waits](../../ki-work-package/references/standard-work-package.md#dated-waits). A waiting package would claim a state it is not really in, so the rule sorts the possible cases:
  - a package whose only remaining work waits on a trigger more than a day away, or on an event with no armed wake, closes back to the roadmap, by what waits: an external or life task goes to the Harbour (`agenda/todo/<territory>.md`), and a work record keeps a roadmap checkpoint carrying the trigger, pulled into a package again when the trigger comes;
  - a wait that fires within a day and has an armed wake, an Orca reminder or automation that starts the package's own bot, stays With worker, with a Defer clause on the step naming the trigger;
  - With supervisor and Handoff to supervisor mean only that the owner has something to do now, a question or a step for the owner that is not deferred; a package with nothing running and nothing for the owner is With worker if its bot has the next move, and otherwise closed.

  A package holds only work that can move now. Its related Harbour tasks are listed, never block it and are never escalations, and nothing on the roadmap is copied into one; related items are linked both ways, under TASK-LINK and WAIT-HARBOUR. Each kind of work has one home, with a worked mapping, under `ki-work-package`'s [kinds of work](../../ki-work-package/references/standard-work-package.md#419-kinds-of-work). A recurring job has one jobs-register row naming its owner and home: a repository's housekeeping belongs to the repository, a job that wakes a bot to that bot's seat, under `ki-repo`'s [repository housekeeping](../../../keystone/ki-repo/references/standard-repository.md#416-repository-housekeeping).

  A seat that is With worker only because its bot holds the next move, with no work in hand, nothing running and nothing for the owner, is a quiet seat. The package stays open and With worker, never With supervisor, and no new state is made: the seat shows the mode line `💤 waiting for work`, with the counts at zero, until work arrives, when the line goes. It is not the rest line `💤 waiting for a message`, which a session shows while it rests and holds no package; a quiet seat keeps its package and is waiting for work to take up, a resting session has stopped to wait for a word. Both lines may stand together, since a seat may rest while quiet. The territory's working mode is shown separately and is not this line.

- **Receiving:** the owner receives with `with me`, `ack`, `got it` or `seen`. `resume` ends a session's rest, which moves no state, and `finish` moves work to Finished. `hold`, `pause`, `done for now` and `snooze` are not receive words: no package is put on hold. A coordinator's own receive is committed with its next send.

- **Regrouping:** the owner's `regroup your area for delivery`, `regroup your area for maintenance` or `regroup your area for unattended`, said to an area's lead, is a skill request, not a move: the lead works the steps of [Regroup](standard-territory.md#regroup), closes with the mark and its Summary in four parts, and the kind then sets what the area does; `for rollout` is still understood as maintenance. A bare `regroup`, `can you regroup` or the like, naming no kind, starts nothing: the lead asks the owner one question, for delivery, maintenance or unattended.

- **Deferring:** the owner's `defer <thing> after <work>` moves that item, a query or a step, from do to defer with that release: the coordinator writes the item's Defer clause under `ki-work-package`'s [Defer clause](../../ki-work-package/references/standard-work-package.md#defer-clause), holder and release included, and reads it back in its next reply, as `Deferred CAPITAL-INOUT, yours, after Repository shapes (11).` The item comes back to do when its release lands, the clause then removed. It is not a move: the work's state is unchanged. Eisenhower's other two piles need no word: delegate is a handoff and delete a cancel.
  - A release that is a date the package keeps is written as plain text with the date in full, `after Saturday 12 December 2026`, one form for every dated release; `until <date>` is legacy, read but never written.
  - A release that is a wait on something outside the store, such as a team merging a pull request, is written as plain text, `after <plain text>`; If neither named work nor an external condition identifies the release, ask the owner rather than inventing one.
  - A defer is a wait on work, never on a date inside a package. Where the owner says `defer <thing> until <date>`, the coordinator writes the plain-date release only for a date the package keeps; first it applies the dated-waits test: a checkpoint only if the item needs something that will not exist until then, otherwise the date is a stand-in to drop and the item stays open. Only then does it write a dated roadmap checkpoint under `ki-work-package`'s [dated waits](../../ki-work-package/references/standard-work-package.md#dated-waits) and take the item out of the package, writing no `until` clause. The checkpoint goes in its own repository's roadmap, or in the Cairn store's roadmap when that repository has none.

- **Sending:** a send is a commit of the package whose subject carries the move, such as `docs(work): ki.ways-of-working send to owner`, `docs(work): ki.ways-of-working receive by owner` or `docs(work): ki.ways-of-working finish`, under the note's Git is the logbook. Only sends and the owner's receives commit.

- **A stuck worker** comes back to its supervisor with a blocking query: its send reads `🤖 → 👤 Handoff to supervisor · blocked`. A worker item that has neither moved nor beaten for 10 minutes is stuck; nobody sets stuck.

[Back to contents](#contents)

### 4.6 Banner

The banner is the owner's view of where the work stands and whose move it is. The owner reads a reply from the bottom up, so every reply ends with a footer showing it: the full banner, the short banner, or, for an Update or an Answer that has changed nothing, the one-line footer, as the rules below set. The footer is the one part of a reply that tools check as well as people read: the footer hook reads it, and `ki work banner` renders it. This section sets what the banner shows and why. The exact form of each line is in [5.3](#53-the-forms-of-the-banner), the table of states is in [5.2](#52-the-table-of-states) and the table of glyphs is in [5.4](#54-the-table-of-glyphs).

A reply shows its state in rich text, under the note's Banner section:

- the glyphs come first, and the last glyph is whose move it is;
- a settled state shows its holder's glyph alone;
- an arrow appears only in a handoff state, or in the line saying which handoff With worker is heading for;
- the owner appears as 👤 everywhere, and every other handoff target, other work, a run or a person, as 🎯: `→ 🎯 Handoff to <target>`, the target's name saying which.

Every coordinator renders the heading block and banner the same way, whether just bootstrapped or running for days: the examples are the shapes, and a banner that differs from them is wrong.

**Plain words beside the tokens.** The tokens the footer hook and `ki work banner` read, the glyphs, state heading, counts line, `do` and `defer`, release forms and thread line, stay exactly as written. Everything else in a banner or Summary is plain English that names the work in words, under `ki-authoring`'s [plain English rule](../../../keystone/ki-authoring/references/standard-authoring.md#47-plain-english-for-readers): a tag is only the handle the owner answers with and a change number only a link target, and neither stands alone for the work; a record is named by its title with its full code in brackets after it, never by the code alone or a shortened one.

**When it appears.** The banner is F2 to F9 of the [coordinator reply format](standard-report-forms.md#41-coordinator-reply-format), and the reply's structure sets whether it appears: every Summary, Status, Bootstrap, run report, Stop and Position closes with it, and the footer hook enforces it. The [triggers](standard-report-forms.md#412-triggers) choose the structure, and with it the banner's depth, never a judgement of whether a reply answers where the work stands.

A short reply does not repeat the banner's information every time. An Update or Answer, the Minimal layout, closes instead with the **one-line footer**, the banner heading's glyph state without its time, then ` · ` and the thread line, with `📍 reading on <where>` between them while it shows. Examples are `🤖 With worker · Alder (🪨 🔑 cairn.apex)`, `👤 With supervisor · Hazel (⚒️ 🔑 ki.cairn)` and `🤖 With worker · 🧵 <work-id>`. Such a reply gives the Position's short banner only where the state, the counts or the items have changed since the session's previous reply. Every coordinating reply still ends with its thread line.

**Heading for a handoff.** While the work is With worker but deliberately moving towards a handoff, the banner says so in one line below the list, F7: `↪️`, what the worker is doing, an arrow and the glyph heading of the target state.

- `↪️ draining → 👤 Handoff to supervisor` for `drain` alone, which stops launching and sends `DRAINED` or `NOT DRAINED` once everything has finished;
- `↪️ finishing → 👤 Handoff to supervisor` once the coordinator has decided to send and is only letting runs in flight finish;
- `↪️ finishing → 🎯 Handoff to <target>` likewise before a handoff to other work, a run or a person.

The line stands in the banner only; the banner heading shows the state alone, `🤖 With worker`. It is not a state or a move: the work is With worker until the target lands, and the heading's `at` keeps the last move's time. When the target lands, the line goes and the heading shows the target state. Nothing else changes shape: runs still finishing are listed as `🤖 do` items and never counted, nothing launches from the queue while the line stands, and the target is never a count or an item, so a drain lists its finishing runs as `🤖 do` items, its `🤖` do count still the steps, until the drain ends.

**The table of states.** Every coordinator renders each state from the table in [5.2](#52-the-table-of-states), which gives for each state its glyph, banner heading, counts line, allowed items, meeting line and reply structure. There is no On hold state, and a session that rests shows it as a mode line, not a state. The counts line writes all five counts with their zeros, and the meeting line shows only while the session is in a meeting, under **Mode lines** in [Banner detail](standard-report-forms.md#42-banner-detail).

The report heading, rendered glyphs, roadmap and package lines, mode lines, restart suggestion and the marked banner examples are in [Banner detail](standard-report-forms.md#42-banner-detail).

**State in the banner, housekeeping in the body.** The banner shows only the work's state and who holds each live item.

- In a Medium reply: commits and a recovered session are lines in `## Done`; uncommitted work, decisions not yet applied to their change document, repositories behind their remote under the [repository level check](standard-sync.md#43-repository-level-check), and an item with other work, a run or a person, with its holder, are lines in `## In Progress`.
- In a [Summary](standard-report-forms.md#417-the-summary) or Status: each is a line of the status table instead, and a commit or recovery goes under `## Summary`.
- A handoff of the work itself already shows in the banner heading.

**Glyph banner.** The reply closes, after `## Queries` and its reply block, with the banner; in a Full reply it is the footer's lines beneath the art. The owner reads it from the bottom up, so it runs top to bottom through seven parts, F2 to F9, each after a blank line: the heading with the state and the time of the last move, F2; the counts line, except when the work is Finished, F3; in a Full reply only, the roadmap line, F4, and the package line, F5; the list of items, F6; the heading-for line, only while heading for a handoff, F7; the mode lines, F8; and the thread line, last, F9. The mode lines each show only while their condition holds: the meeting line only while the session is in a meeting, the rest line only while the session rests, the quiet-seat line only while the seat is With worker with no work in hand, nothing running and nothing for the owner, the reading line only while the owner reads anywhere but the session's rig, and the account line where the hook has given the account. The exact form and order of each part is in [5.3](#53-the-forms-of-the-banner).

- **Heading:** the glyph state alone, never a target in brackets, and `· at <local time>`. It is the only place the work's state appears.

- **Counts:** one line of five counts, one for each actor's do and defer piles and one for blocked items, every count written even when zero. For a robot, do replaces running; for the owner, do replaces with you; queued is no longer a view. Each count covers every line listed under it, whether read from the package's change documents, its Defer and Blocked clauses and open questions, or passed in by the coordinator, the runs, deferred items and stuck items under **The banner call** below; a passed line that repeats an item from the files is counted once. A count and its list never disagree.
  - `🤖` counts the robots' items: do, each unticked step in the package's change documents with no Defer, Blocked or Do clause, the worker's, and each running run, listed ahead of the steps; defer, each unticked step carrying a Defer clause, and each deferred item the session holds, listed ahead of the deferred steps.
  - `👤` counts every open query with the owner, not only those the reply shows, and each unticked step carrying a `**Do:** owner` clause under `ki-work-package`'s [Do clause](../../ki-work-package/references/standard-work-package.md#do-clause): do, each the owner can take now, carrying no Defer or Blocked clause; defer, each whose question carries a Defer clause under `ki-work-package`'s [Defer clause](../../ki-work-package/references/standard-work-package.md#defer-clause).
  - `⛔` counts the blocked items, truly stuck work and never an external wait, which is a Defer clause's `after <plain text>` and counts under defer, read from the package's change documents: each open question and unticked step carrying a Blocked clause under `ki-work-package`'s [Blocked clause](../../ki-work-package/references/standard-work-package.md#blocked-clause), whoever holds it, none of them counted do or defer, and each stuck item the session sees and lists, such as a run that has stopped answering, a stuck item counted under `⛔` and never under `🤖 do`.
  - In Project work with records awaiting the owner's acceptance, `· 📥 <n> to accept` comes last, only when `<n>` is 1 or more, under the [owner queue](standard-territory.md#42-owner-queue) cap.
  - a Finished banner has none.

- **List:** one Markdown list, in the order of the counts line, each item opening with its actor's agreed glyph from the [table of glyphs](#54-the-table-of-glyphs) alone, never a bracketed state word beside it, and for `🤖` and `👤` the word `do` or `defer`. An item shows its what, its holder and a time or, for a deferred item, its release; the exact forms, with examples, are in [5.3](#53-the-forms-of-the-banner), where `<what>`, `<holder>` and `<release>` are also defined. Where no agreed glyph names an item's state, it takes one of the two fallback forms under **Provisional glyphs and bracketed words**. The piles are shown by these rules, only where they apply:
  - each of the four piles, `🤖 do`, `🤖 defer`, `👤 do` and `👤 defer`, lists at most three items, the session's own first and then the oldest from the files, then one rest line counting the others and naming their holders, `- <glyph> <n> more in the change documents · <holder>`, as `- 🤖 15 more in the change documents · Alder` and `- 👤 7 more in the change documents · owner`; the counts stay full, the items shown and the rest line together making the pile's count;
  - `🤖 do` lists each run first, the holder `run/<name>`, never one item for several agents because they share a run, then the oldest steps, as `- 🤖 do · Bump rumdl to 0.3.5 · Alder · at 09:10`; `🤖 defer` the deferred items the session holds, then the oldest deferred steps;
  - `👤 do` the tags the reply shows, in its order, then the oldest queries and the steps carrying a Do clause, listed `- 👤 do · <what> · owner · at <time>`, as `- 👤 do · Upload the banner image · owner · at 09:10`; `👤 defer` the oldest deferred queries;
  - `⛔` each blocked item, read from its Blocked clause, its holder the clause's and its time the clause's `since`, written for reading in local time, as `- ⛔ Bump rumdl to 0.3.5 · Rowan · at 2 December 16:30`, then stuck work with its holder, a stuck item's what saying it is stuck, as in `- ⛔ work-model stuck · run/work-model · at 23:20`;
  - `🪟` for an [unattended window](standard-unattended.md#42-unattended-windows) and `⏰` for a [scheduled wake](standard-unattended.md#41-away-grants-and-scheduled-wakes);
  - in a State of play, `🧹` for each finding of its [worktree sweep](standard-territory.md#44-worktree-sweep), its what opening with `stranded`, `branch` or `stash` and naming no holder.

- The glyphs are the counts line's own, so an item and the count that counts it read alike; a finished item takes `🏁`.

- The counts and the list say do and defer, because they are piles by holder; the heading gives the state in role words.

- A deferred item is not blocked: it stays with its holder and names its release. `⛔` blocked keeps its meaning for work truly stuck, a wait outside the store is defer and never `⛔`, and an item carries at most one of a Do, a Defer and a Blocked clause.

- A step with no Do, Defer or Blocked clause is the worker's do whatever its **Waits on** says; `⛔` counts each item carrying a Blocked clause, which leaves the pile once its block clears, and each stuck item it lists besides.

- Nothing in the banner cites a decision number.

- **The banner call:** `ki work banner` is the tool that renders the banner, and it takes what the coordinator knows that the files do not: each running run, each deferred item the session holds, each stuck item the session sees, and each query tag the reply shows. Runs and deferred items are each listed and counted in their pile, the tags lead the `👤 do` list in the order given, and stuck items are listed and counted under `⛔`. Every count covers the items read from the files and the lines passed in, a passed line that repeats an item from the files counted once, so a count and its list never disagree; no count is ever taken from the retired `--running`, `--queued` and `--blocked`. The flags and their argument forms are in [5.3](#53-the-forms-of-the-banner).

**Push state stays out of reports.** Reports, run reports and banners omit routine push state and other sessions' stacked commits. A push of stacked commits is never a `👤` item, a `👤` count or a query. Where a run's own unit could not be published because its push failed, its `## Done` names the unit and the reason, under [Pushing beneath other sessions](standard-sync.md#42-pushing-beneath-other-sessions).

**Finished lists nothing waiting.** A Finished banner carries no `👤` or `🤖` item, do or defer, or per-repository status item, such as one reading `committed and pushed in ...`; per-repository outcomes stay in the Stop's `## Done`.

**Where the owner is reading.** While the owner reads anywhere but the session's rig, every banner and every one-line footer carries `📍 reading on <where>`, `<where>` being `phone` or a machine's name; at the default, the owner reading on the session's rig, nothing shows. It exists so that the coordinator gives links the owner can open where they are.

- **In the banner** it is the reading line, the last of the F8 mode lines: after a blank line following the meeting line, or the list or heading-for line where there is none, and directly above the thread line's blank line.
- **In the one-line footer** it stands between the glyph state and the thread line, each after ` · `, as `👤 With supervisor · 📍 reading on phone · Hazel (⚒️ 🔑 ki.cairn)`, so the thread line stays last.
- **Where it comes from:** `roster/reading.md` in the Cairn store, read at each wake and before each reply.
  - Its `ki-reading` is `rig`, the rig the session runs on, `phone` or a machine's name, with `ki-reading-set-at` and `ki-reading-set-by`.
  - **Setting it:** the session that hears the owner say where they are, as "on my phone", "on the laptop" or "back at the Mac", sets `ki-reading`, `ki-reading-set-at` and `ki-reading-set-by`, and sets `ki-reading-until` when the owner says how long they stay. It then commits and pushes only that file.
  - A value set more than 12 hours ago reads as `rig`, unless its optional `ki-reading-until` holds it until that time; `ki-reading-until` holds the value past 12 hours and is cleared when the owner next says where they are. `rig`, or the name of the rig the session itself runs on, shows nothing.
- **Links follow it:** while the line shows, every link is given for that place under [Where the owner reads](standard-reporting.md#441-where-the-owner-reads): `https://` GitHub links on the phone, and Wayfinder or local links only on a rig that has the change pulled.
- A run report carries no reading line: its coordinator carries it in the reply the owner reads.

**Which account the session runs on.** A banner and a one-line footer may carry `💳 <alias>`, the alias `cswap status --json` gives for the account active on the machine, `unknown` where cswap is absent, fails or names no alias, and never the email, organisation or id. `coordinator-reminder.sh` reads the local cswap and gives the alias in its context on both events, so each Mac names its own account. The footer hook accepts the part present or absent; it is not yet required. Under the owner's rule of 6 December 2026, "every bot's reply footer should say which [account] the bot is running on, so he can see it and get it changed".

- **In the banner** it is the account line, the last of the F8 mode lines: after a blank line following the reading line, or the earlier mode line or list where there is none, and directly above the thread line's blank line.
- **In the one-line footer** it stands immediately before the thread line, after ` · `, and after the reading line where that shows, as `🤖 With worker · 💳 work · Rowan (⚖️ 🔑 ki.guilds)`, so the thread line stays last.
- A run report carries no account line: its coordinator carries it in the reply the owner reads.

**Thread line.** Every banner, and every one-line footer after its ` · `, closes with one plain Markdown line, after a blank line following its reading line or meeting line, or its list or heading-for line where it has neither: the session's [thread line](../../ki-work-package/references/standard-roles.md#46-thread-line). It names the session and the seat it holds, so the owner always knows which conversation a reply belongs to.

- `<role glyph> 🔑 <work-id>` for every explicitly coordinating package whose seat has a role, main or secondary State of play, Project, regular or ad hoc work; `🧵 <work-id>` for a session with no role yet. Use the authoritative work id from `_index.md` and the glyph of the seat's one catalogue role.
- A seat working in the package without its keys, such as a maker in a meeting, closes with `<role glyph> <package>@<role>`, its seat's id, with no key, under the role standard's [thread line](../../ki-work-package/references/standard-roles.md#46-thread-line); only the keyholder carries 🔑.
- **Name first.** Where the seat's actor is named, the line puts the name first and the seat's form in brackets: `<Name> (<role glyph> 🔑 <work-id>)`, or `<Name> (<role glyph> <package>@<role>)` without the keys, as in `Alder (🪨 🔑 cairn.apex)` and `Birch (🏛️ 🔑 5ge.apex)`. The name is the `ki-name` of the actor the seat's `ki-workers` entry points at, in its roster file in the Cairn store, written exactly as it stands there. An unnamed seat, whose actor has no `ki-name` or which no actor holds, keeps the bare form, as `⚖️ 🔑 ki.guilds`; a session with no role, and a run report, keep `🧵 <work-id>`.
- A run report closes with `🧵 <work-id>` of the work it reports to, without its run name, because a run takes no seat.
- The opener that starts a session names this line, and the session renames itself to it first, under [Opening work](standard-opening.md#43-opening-work).
- It closes every state, handoff and Finished included. Rich report headings, work labels, banner counts and states are unchanged by it.
- It replaces all copyable send and resume lines: no banner, handoff or Stop emits either prompt or a paste instruction, beyond the [restart suggestion](standard-report-forms.md#42-banner-detail) when a trigger holds. The owner gets each opener from [Opening work](standard-opening.md#43-opening-work), never from a report.
- Reports saved before this change retain their original closing line and remain readable; never rewrite them solely for the new footer.

**The table of glyphs.** Every glyph the coordination surfaces use is in the table in [5.4](#54-the-table-of-glyphs), with what it means and where it appears, so the owner and the builder have one place to look. Another file that uses a glyph keeps its own rule and points there.

**Provisional glyphs and bracketed words.** A banner item takes one of three forms, a glyph wherever one serves and square brackets only otherwise.

1. **Agreed:** a glyph from the table alone, as in `- 🤖 <what> · <holder> · at <time>`.
2. **Provisional:** where no glyph in the table names the item's state, the session may make the obvious choice of a glyph that clashes with none in the table, retired ones included, nor with any role glyph, and shows it followed by its state word in brackets, because it is not yet a recognised glyph: `- 🌀 [rebasing] <what> · <holder> · at <time>`.
3. **Bracketed:** where it chooses no glyph, the state word alone in brackets: `- [rebasing] <what> · <holder> · at <time>`.

An agreed glyph is never paired with brackets. A provisional glyph stays provisional until the owner agrees it into the table: each refresh of this skill lists the provisional glyphs and bracketed words seen in reports since the last refresh and proposes which to agree, under [Mode REFRESH](../SKILL.md#mode-refresh).

[Back to contents](#contents)

### 4.7 Generated surfaces

Several places that cannot load the whole standard, a hook's reminder line, the delegation run-prompt skeleton and its authority footers, a design brief template and the `ki-coordinator` output style, need to carry the owner-report text. So that they never drift from the standard, this section is the one source of that text: a change to the shape is made here once. `ki dev skill generate ki-coordination` renders each surface from it and reports any that differs; `--write` rewrites them from a development-linked backpack checkout; and the `ki-coordination` banner test fails when a committed surface is out of step.

Each of the six sources has a name and sits in a marked block in [5.5](#55-the-generated-surfaces), where the table says what each is rendered into. The `run-report` and `footer-report` sources are in [Reporting](standard-reporting.md#45-report-rule-sources), and the `review-independence` source is in [Queries](standard-queries.md#46-review-independence-source). The `output-style` source is the whole backpack's `output-styles/ki-coordinator.md`: a short core of every coordinating turn's rules and every rule the footer check holds, pointing by link to this standard's sections rather than repeating them, with `{{heading-example}}` and `{{with-worker-banner}}` replaced by the [Banner](#46-banner) examples marked with the same names, so each is written once.

Edit the text here, never in a rendered file. A hook source holds no single quote, because the hook assigns it in single quotes.

**Footer check.** The backpack's `hooks/coordinator-footer/coordinator-footer.sh` is the hook that reads each coordinating reply's footer against the shape [Banner](#46-banner) and [The Summary](standard-report-forms.md#417-the-summary) set. It is shipped in the installed hook payload beside the reminder hook and registered at the end-of-turn `Stop` event of each runtime the hooks README lists. It has two strengths of response: it holds a reply back, so the session gives it again, only where the footer has lost its structure, and it merely warns on anything else unusual, so a deliberate difference can be confirmed by the owner.

- **Holds back** a reply, naming what is missing so the session gives it again in full, only where the footer has lost its structure: no banner state heading, or no thread line, `<role glyph> 🔑 <work-id>`, with its actor's name first where the seat has one, or `🧵 <work-id>`, as the last line. A reply with no heading block and no form line may close instead with the one-line footer, `<glyph state> · <thread line>`, whose thread line, after its last ` · `, is held to the same checks; whether the short banner was due is not judged. A bare seat line whose actor is named is held back too, the reason giving the named line, the name read from the Cairn store that Cairn's `config.toml` names; an unnamed seat, or one it cannot resolve, passes, and the reminder hook names the line to a session whose seat it already knows.
- **Warns** the owner, naming it so they can confirm it was intended, on anything else unusual:
  - a state heading the [table of states](#52-the-table-of-states) does not name;
  - a missing or odd counts line, one in the earlier form, `🤖 <n> running · ⏳ <n> queued · 👤 <n> with you`, or one not in the five counts' form;
  - a `🤖` or `👤` item reading neither `do` nor `defer` other than a pile's rest line;
  - a meeting line in an earlier form, `👂 listening`, `🔇 not listening` or `👂 in <meeting>`;
  - a banner item pairing a glyph from the [table of glyphs](#54-the-table-of-glyphs) with a bracketed state word;
  - a report heading that is not one link covering its whole text, the package's name, or whose link is not a package's `_index.md` in the Cairn store, under **Report heading** in [Banner detail](standard-report-forms.md#42-banner-detail);
  - in a Summary or Status, missing art, roadmap line or package line;
- **Passes** a provisional glyph with its bracketed state word, or the bracketed word alone; only an agreed glyph paired with brackets warns, as above. The hook holds its own copy of the table's glyphs, which its test holds to the table.
- **Renders nothing:** its checks read the shape those two sections set, so a change to the footer's parts there changes the hook and its test in the same commit.
- **Checks** every Summary, Status, Bootstrap and Stop, every reply that opens a banner, and every other reply in a coordinating session, one in a checkout declaring `[skills.ki-coordination]` that has already closed a reply with its thread line in either form, whatever the owner's last message, a wake's Update and a plain Answer included. A conversational session, which has closed no reply with a thread line, is never held to the banner. It cannot tell every trigger a reply met; the banner's depth stays the coordinator's judgement.
- **Checks the reply block in every session,** coordinating or not: a reply holding a fenced `text` block with `<TAG> <letter>` lines is asking for a decision, and is held back unless the block opens with its `1 ·` group heading, every such line carries `(high)`, `(medium)` or `(low)` after the recommended option's letter, never a `?` in its place, and a `: <gloss>` after that, and each tag appears on one line only, its recommended option's, never offering alternatives, under the owner report's **Reply block**. A reply with no such block is never touched by it, and the banner checks stay coordinating only.
- **Checks the reply id in every session:** a reply with no `**Reply HH:MM**` first line, or one more than 2 minutes from the clock's UTC time, is held back once and then warns, a reply that is `NO_REPLY` alone and a turn with no text passing, never held back twice in a row, the gap read round the clock face so a reply across UTC midnight reads true and a reply slow to write is allowed for.
- **Lets a turn end quietly:** a last line `NO_REPLY`, which Orca takes as nothing to report, is set aside and the rest checked as usual, so it may follow a well-formed footer, though Orca's chat still shows that footer. A reply that is `NO_REPLY` alone, whitespace aside, shows nothing, and is the one reply of a turn that only takes note of status mail or a notice needing no answer, under [Reply forms](standard-reporting.md#41-reply-forms). It passes on any turn in every session, with no other check: whether the turn needed a reply stays the session's judgement under that rule, never the hook's. Any other text, the marker dressed or worded round included, is read as the reply.
- The [hooks README](../../../../hooks/_index.md) gives its decision rules and the payload's registrations.

[Back to contents](#contents)

### 4.8 Working rules

These rules apply to every coordinator. They keep the work safe in Git, keep the coordinator's own guidance current, and keep recorded times honest.

#### 4.8.1 Committing the package

The package `work/<territory>/<id>/` in the Cairn store is tracked, and its knowledge is safe only once it is in Git on a remote.

- **When:** commit and push the package at every send, every owner receive, every mark, and before the work finishes, by explicit path, never with another session's uncommitted changes, each commit's subject carrying the move.
- **Checks:** every such commit and line first passes the repository's own checks under the `ki-git` [checks before committing](../../../repository/ki-git/references/standard-git.md#451-checks-before-committing) rule.
- **Cadence:** every session, coordinator or run, commits the package by explicit path after every finished change, before its turn ends; a run commits each step as it goes. It then syncs, `git fetch`, a fast-forward pull into a clean checkout and a push under [Pushing beneath other sessions](standard-sync.md#42-pushing-beneath-other-sessions), after every finished change and at least every 15 minutes while it works. A pull that cannot fast-forward goes to the conflict run that section sets.
- **Report:** say plainly whether the package is committed, in `## Done`, or uncommitted, in `## In Progress`. Omit routine push state; report a failed push that prevents publication of the run's own unit, with the unit and the reason.
- **Commit hooks:** commit hooks run lint-staged with `--no-stash`, under the never-stash rule. A leftover `lint-staged automatic backup` stash, or a leftover lint-staged patch that can hold the only copy of a file's unstaged edits, is reported to its owner and never dropped, deleted or applied, under the `ki-delegation` [coordination rules](../../../agentic-ecosystems/ki-delegation/references/standard-background-runs.md#481-coordination-rules).

#### 4.8.2 Refreshing this guidance

A coordinator re-reads this standard on its own, so that it always works from the current rules and never from a stale memory of them:

- at bootstrap or re-bootstrap;
- before each update of the state in `_index.md`;
- whenever the skill has changed since its last read.

To detect a change, it compares the latest commit touching `skills/work/ki-coordination`, `skills/work/ki-work-package`, `skills/agentic-ecosystems/ki-delegation` or `output-styles/ki-coordinator.md` in the `ki-agent-backpack` checkout, from `git log -1 --format=%h -- skills/work/ki-coordination skills/work/ki-work-package skills/agentic-ecosystems/ki-delegation output-styles/ki-coordinator.md`, with `ki-method-read` in `_index.md`'s state fields, the revision it last read. One revision vouches for the three skills and the output style. It then follows the current text, sets `ki-method-read`, and, when anything changed, tells the owner in one line what. Setting `ki-method-read` is the confirmation; no acknowledgement line is sent.

This is the selected coordinator's own check. The hook reads no packages or method history, because its payload does not prove session selection and role. A changed delegation contract or output style still needs the coordinator's own revision check and the [targeted refresh](standard-bootstrap.md#46-targeted-refresh-and-landed-notices); full session-sensitive detection stays deferred.

#### 4.8.3 Recording times

Every time a session records, in a report, a log, a message or a record, comes from `date -u` read at the moment of writing, or from Git, never from memory, an estimate or an earlier reading; any other time is marked "about". The [reply id](standard-reporting.md#41-reply-forms) follows the same rule. Two checks back it: the footer hook holds a reply with no id or whose id is more than 2 minutes off the clock, and the `decision-time` hook refuses a commit that adds a decision line timed later than the commit itself.

[Back to contents](#contents)

### 4.9 Mechanical boundary

The native rubric is thin and complements `ki-work-package`'s. Its one mechanical item checks only what the repository shows: a repository that declares `ki-coordination` selects the coordinator output style, and, where the user's settings are present, they run the coordinator hook and the style is deployed, as COORD-8 sets for the one runtime binding it checks. Whether each package holds only its closed list is `ki-work-package`'s FOLDER-1 to check, in the Cairn store.

It cannot judge whether a coordinator kept its turn budget, whether a report took the owner-report shape under its heading and closed with the banner, whether each answer was applied to its change document and read back, whether a Summary covered the window since the mark, whether each change document was deleted once its work had landed, or whether the coordinator refreshed this guidance. The COORD judgement items review those from transcripts, reports and packages the owner selects. No item reads report files: whether every record identifier is a link, whether a recommended option carries its confidence with no second option recommended, and whether a report opens with its heading are judged under COORD-5 and COORD-6. Nor does any item check where territory work sits or the level a work file declares: no packages remain in a repository's `+/_WORK/`, and `ki-work-package` checks the packages in the Cairn store.

Nor does any item check that Project work resolves in the Capital's `docs/roadmap/projects/` registry, that the territory's active packages are within its cap, or that its records awaiting acceptance are within the owner queue: those checks read `+/_WORK/`, where nothing is left, and no package in the Cairn store is yet at project level. The rules stand where [Territory work](standard-territory.md#411-territory-work) and the [owner queue](standard-territory.md#42-owner-queue) state them, the caps applied by the coordinator's judgement; both checks come back in `ki-work-package`'s check, as rules of thumb that warn and never fail, once the first project-level package lands in the store.

[Back to contents](#contents)

### 4.10 Moved sections

Sections that moved out of this file keep an anchor here, so an old link lands on a pointer to the new home.

| Section | Now in |
| --- | --- |
| <a id="reply-forms"></a>[Reply forms](standard-reporting.md#41-reply-forms) | [standard-reporting.md](standard-reporting.md) |
| <a id="session-kinds"></a>[Session kinds](standard-reporting.md#411-session-kinds) | [standard-reporting.md](standard-reporting.md) |
| <a id="units-of-work"></a>[Units of work](standard-reporting.md#412-units-of-work) | [standard-reporting.md](standard-reporting.md) |
| <a id="conversational-bounded-work"></a>[Conversational bounded work](standard-reporting.md#413-conversational-bounded-work) | [standard-reporting.md](standard-reporting.md) |
| <a id="coordinator-only-machinery"></a>[Coordinator-only machinery](standard-reporting.md#414-coordinator-only-machinery) | [standard-reporting.md](standard-reporting.md) |
| <a id="owner-report"></a>[Owner report](standard-reporting.md#42-owner-report) | [standard-reporting.md](standard-reporting.md) |
| <a id="answers"></a>[Answers](standard-reporting.md#421-answers) | [standard-reporting.md](standard-reporting.md) |
| <a id="quiet-tools"></a>[Quiet tools](standard-reporting.md#422-quiet-tools) | [standard-reporting.md](standard-reporting.md) |
| <a id="needs-tags"></a>[Needs tags](standard-reporting.md#needs-tags) | [standard-reporting.md](standard-reporting.md) |
| <a id="linking-records"></a>[Linking records](standard-reporting.md#44-linking-records) | [standard-reporting.md](standard-reporting.md) |
| <a id="report-forms"></a>[Report forms](standard-report-forms.md#41-coordinator-reply-format) | [standard-report-forms.md](standard-report-forms.md) |
| <a id="templates"></a>[Templates](standard-report-forms.md#415-templates) | [standard-report-forms.md](standard-report-forms.md) |
| <a id="the-summary"></a>[The Summary](standard-report-forms.md#417-the-summary) | [standard-report-forms.md](standard-report-forms.md) |
| <a id="interactive-pass"></a>[Interactive pass](standard-queries.md#43-interactive-pass) | [standard-queries.md](standard-queries.md) |
| <a id="goal-setting-pass"></a>[Goal-setting pass](standard-queries.md#44-goal-setting-pass) | [standard-queries.md](standard-queries.md) |
| <a id="query-review"></a>[Query review](standard-queries.md#45-query-review) | [standard-queries.md](standard-queries.md) |
| <a id="acceptance-bundles"></a>[Acceptance bundles](standard-queries.md#48-acceptance-bundles) | [standard-queries.md](standard-queries.md) |
| <a id="draining-and-resting-a-session"></a>[Draining and resting a session](standard-holds.md#41-draining-and-resting-a-session) | [standard-holds.md](standard-holds.md) |
| <a id="unattended-windows"></a>[Unattended windows](standard-unattended.md#42-unattended-windows) | [standard-unattended.md](standard-unattended.md) |
| <a id="headless-passes"></a>[Headless passes](standard-unattended.md#43-headless-passes) | [standard-unattended.md](standard-unattended.md) |
| <a id="thread-capabilities"></a>[Session capabilities](standard-listening.md#42-session-capabilities) | [standard-listening.md](standard-listening.md) |
| <a id="coordinating-work"></a>[Coordinating work](standard-territory.md#41-coordinating-work) | [standard-territory.md](standard-territory.md) |
| <a id="territory-work"></a>[Territory work](standard-territory.md#411-territory-work) | [standard-territory.md](standard-territory.md) |
| <a id="coordinating-assigned-packages"></a>[Coordinating assigned packages](standard-territory.md#412-coordinating-assigned-packages) | [standard-territory.md](standard-territory.md) |
| <a id="secondary-states-of-play"></a>[Secondary States of play](standard-territory.md#413-secondary-states-of-play) | [standard-territory.md](standard-territory.md) |
| <a id="worktree-sweep"></a>[Worktree sweep](standard-territory.md#44-worktree-sweep) | [standard-territory.md](standard-territory.md) |
| <a id="levels-and-forms"></a>[Levels and forms](standard-opening.md#41-levels-and-forms) | [standard-opening.md](standard-opening.md) |
| <a id="work-naming"></a>[Work naming](standard-opening.md#42-work-naming) | [standard-opening.md](standard-opening.md) |
| <a id="opening-work"></a>[Opening work](standard-opening.md#43-opening-work) | [standard-opening.md](standard-opening.md) |
| <a id="bootstrap"></a>[Bootstrap](standard-bootstrap.md#41-bootstrap) | [standard-bootstrap.md](standard-bootstrap.md) |
| <a id="re-anchoring-after-compaction"></a>[Re-anchoring after compaction](standard-bootstrap.md#43-re-anchoring-after-compaction) | [standard-bootstrap.md](standard-bootstrap.md) |
| <a id="picking-work-up"></a>[Picking work up](standard-bootstrap.md#44-picking-work-up) | [standard-bootstrap.md](standard-bootstrap.md) |
| <a id="recovering-a-session-showing-a-red-x"></a>[Recovering a session showing a red x](standard-bootstrap.md#45-recovering-a-session-showing-a-red-x) | [standard-bootstrap.md](standard-bootstrap.md) |
| <a id="messages-between-work"></a>[Work between packages](standard-messages.md#messages-between-work) | [standard-messages.md](standard-messages.md) |
| <a id="surfaces"></a>[Surfaces](standard-messages.md#44-surfaces) | [standard-messages.md](standard-messages.md) |
| <a id="decisions-and-design"></a>[Decisions and design](standard-decisions.md#41-decisions-and-design) | [standard-decisions.md](standard-decisions.md) |
| <a id="decisions-log"></a>[Applying decisions](standard-decisions.md#411-applying-decisions) | [standard-decisions.md](standard-decisions.md) |
| <a id="decision-classes"></a>[Decision classes](standard-decisions.md#412-decision-classes) | [standard-decisions.md](standard-decisions.md) |
| <a id="decisions-life-cycle"></a>[Decisions life cycle](standard-decisions.md#413-decisions-life-cycle) | [standard-decisions.md](standard-decisions.md) |
| <a id="design-notes"></a>[Change documents](standard-decisions.md#414-change-documents) | [standard-decisions.md](standard-decisions.md) |
| <a id="the-mark"></a>[The mark](standard-mark.md#41-the-mark) | [standard-mark.md](standard-mark.md) |
| <a id="noting-tangents"></a>[Noting tangents](standard-mark.md#42-noting-tangents) | [standard-mark.md](standard-mark.md) |
| <a id="pruning-the-package"></a>[Pruning the package](standard-mark.md#43-pruning-the-package) | [standard-mark.md](standard-mark.md) |
| <a id="closing-out-orca-workers"></a>[Closing out Orca workers](standard-mark.md#44-closing-out-orca-workers) | [standard-mark.md](standard-mark.md) |
| <a id="finishing-project-work"></a>[Finishing Project work](standard-mark.md#45-finishing-project-work) | [standard-mark.md](standard-mark.md) |
| <a id="pushing-beneath-other-sessions"></a>[Pushing beneath other sessions](standard-sync.md#42-pushing-beneath-other-sessions) | [standard-sync.md](standard-sync.md) |
| <a id="repository-level-check"></a>[Repository level check](standard-sync.md#43-repository-level-check) | [standard-sync.md](standard-sync.md) |
| <a id="keeping-primary-checkouts-current"></a>[Keeping primary checkouts current](standard-sync.md#44-keeping-primary-checkouts-current) | [standard-sync.md](standard-sync.md) |

[Back to contents](#contents)

## 5. Reference

This part holds the exact material that tools, hooks and builders read: the five hard rules in their one-paragraph form, the table of states, the form of each banner line, the table of glyphs and the generated sources. The rules in section 4 explain what each is for and point here. Nothing in this part adds a rule; where it and section 4 seem to differ, section 4 states the rule and this part states its form.

### 5.1 The hard rules in one paragraph

Some places cannot carry the whole standard, such as an opener or a bot's instructions, so the five hard rules also exist as one paragraph, kept word for word and held by a test. The paragraph is the exact compact form of the rules and nothing softer; each rule's explanation for people is in section 4, under [4.1.2](#412-the-responsive-coordinator), [4.3](#43-coordinator-responsiveness), [4.5](#45-states-and-moves) and [4.8](#48-working-rules). The paragraph itself reads, and the wording is exact:

The five hard rules remain authoritative here: Follow the coordinating-work standard (skills/work/ki-coordination/references/standard-coordination.md) and the Work Process note it cites. Hard rules: 1) delegate every unit of work to a detached background agent and stay responsive, answering within one short turn; 2) an owner message never pre-empts work in flight: stop an agent only when the owner names it and says stop; 3) while work lies with a worker, give a timed one-to-two-line update when you launch work and when a run finishes, keeping one background check armed that wakes you only when a run finishes, with no timed bound, and no heartbeat otherwise, while the inbox watcher, the same loop, stays armed only where the owner asked the session to listen, or it is a Rig host sync thread, and the work is not draining or Finished, and wakes you only on a new meeting message or a finished run; 4) give every reply the structure and layout its trigger sets in the ki-coordination reply format, a Summary or Status in full, a Bootstrap or Stop in the owner-report shape, heading block to glyph banner, a Position as the banner, an update or plain answer closing with the one-line footer, its state and thread line, or the short banner where the state, counts or items have changed, so every reply closes with its thread line, with a reply block whenever there is a query, a Summary and a Bootstrap restating the open queries in full, at most three, most critical first, a Summary whose summary runs past ten lines or has a sub-heading giving only their count until the owner has taken stock, and read each spoken answer back in its change document; every medium- or low-confidence query, and any high-confidence destructive, deletion or publication one, goes to one blind review before it reaches the owner; 5) commit your own work and the work package by explicit path after every finished change; sync after each finished change and at least every 15 minutes under the standing push rule, fast-forward only, never forced or --no-verify, stopping on divergence; take what has reached the work along the tree at bootstrap, each owner message and each wake.

[Back to contents](#contents)

### 5.2 The table of states

The table is the one source for how each state is rendered. Section [4.5](#45-states-and-moves) says when a coordinator is in each state and [4.6](#46-banner) says how the banner uses the table.

**One table of states.** Every coordinator renders each state from this table. There is no On hold state, and a session that rests shows it as a mode line, not a state. The counts line writes all five counts with their zeros, and the meeting line shows only while the session is in a meeting, under **Mode lines** in [Banner detail](standard-report-forms.md#42-banner-detail).

| State | Glyph | Banner heading | Counts line | Allowed items | Meeting line | Reply structure |
| --- | --- | --- | --- | --- | --- | --- |
| With worker | 🤖 | `### 🤖 With worker · at <time>`, with a `↪️ <draining or finishing> → <target>` line below the list while heading for a handoff | `🤖 <n> do · <n> defer · 👤 <n> do · <n> defer · ⛔ <n> blocked` | `🤖 do`, `🤖 defer`, `👤 do`, `👤 defer`, `⛔` blocked, at its Blocked clause's `since`, or stuck | `🤝 in <meeting> · with <names>` while in a meeting | Summary, Status, Bootstrap or Position |
| Handoff to supervisor | 🤖 → 👤 | `### 🤖 → 👤 Handoff to supervisor · at <time>`, or `### 🤖 → 👤 Handoff to supervisor · blocked · at <time>` | the five counts | `🤖 do` steps, runs aside, `🤖 defer`, `👤 do`, `👤 defer`, `⛔` blocked, at its Blocked clause's `since` | `🤝 in <meeting> · with <names>` while in a meeting | Summary at the send, or a run report |
| With supervisor | 👤 | `### 👤 With supervisor · at <time>` | the five counts | `🤖 do` steps, runs aside, `🤖 defer`, `👤 do`, `👤 defer`, `⛔` blocked, at its Blocked clause's `since` | `🤝 in <meeting> · with <names>` while in a meeting | Summary, Status, Bootstrap or Position |
| Handoff to worker | 👤 → 🤖 | `### 👤 → 🤖 Handoff to worker · at <time>` | the five counts | `🤖 do`, `🤖 defer`, `👤 do`, `👤 defer`, `⛔` blocked, at its Blocked clause's `since` | `🤝 in <meeting> · with <names>` while in a meeting | Position |
| Handoff to `<target>` | → 🎯 | `### → 🎯 Handoff to <target> · at <time>` | the five counts | `🤖 do` steps, runs aside, `🤖 defer`, `👤 do`, `👤 defer`, `⛔` blocked, at its Blocked clause's `since` | `🤝 in <meeting> · with <names>` while in a meeting | Summary at the send |
| Finished | 🏁 | `### 🏁 Finished · <work label> closed at <time>` | none | `🏁` finished | none | Stop |

[Back to contents](#contents)

### 5.3 The forms of the banner

Section [4.6](#46-banner) sets what the banner shows and which rules govern its counts and lists. This part gives the literal forms that `ki work banner` writes and the footer hook reads.

**The parts, in order.** The banner runs top to bottom, each part after a blank line, in these seven steps:

1. F2, one `###` heading, the glyph state alone and `· at <local time>`, the time of the last move;
2. a blank line, then F3, the counts line, except when the work is Finished;
3. in a Full reply, a blank line, then F4, the [roadmap line](standard-report-forms.md#42-banner-detail), and a blank line, then F5, the [package line](standard-report-forms.md#42-banner-detail);
4. a blank line, then F6, the list of items;
5. a blank line, then F7, the heading-for line, `↪️ draining → <target>` or `↪️ finishing → <target>`, only while heading for a handoff;
6. a blank line, then F8, the [mode lines](standard-report-forms.md#42-banner-detail): the meeting line, `🤝 in <meeting> · with <names>`, only while the session is in a meeting, the rest line, `💤 waiting for a message`, only while the session rests, the quiet-seat line, `💤 waiting for work`, only while the seat is With worker with no work in hand, nothing running and nothing for the owner, then, after a blank line, the reading line, `📍 reading on <where>`, only while the owner reads anywhere but the session's rig, under **Where the owner is reading** below, and nothing in their place otherwise, then, after a blank line, the account line, `💳 <alias>`, under **Which account the session runs on** below, where the hook has given the account;
7. a blank line, then F9, the thread line, `<role glyph> 🔑 <work-id>`, `<Name> (<role glyph> 🔑 <work-id>)` where the seat's actor is named, or `🧵 <work-id>`, last.

**The counts line.** One line of five counts, each actor's glyph once before its do count and its defer count after it, joined by ` · `, every count written even when zero: `🤖 <n> do · <n> defer · 👤 <n> do · <n> defer · ⛔ <n> blocked`.

**The list items.** Each item opens with its actor's agreed glyph alone, and for `🤖` and `👤` the word `do` or `defer`:

- `- 🤖 do · <what> · <holder> · at <time>` and `- 👤 do · <what> · owner · at <time>`, the time when it took its place;
- `- 🤖 defer · <what> · <holder> · <release>` and `- 👤 defer · <what> · owner · <release>`, the release in place of a time, as `- 👤 defer · CAPITAL-INOUT · owner · after Repository shapes (11)` and `- 🤖 defer · RIG-RELEASE-GOV · Ash · after Release gates (12)`, and `- 🤖 defer · Merge the backend change · Maple · after the HnR team merges hnr-backend's pull request` for an external wait;
- every other item `- <glyph> <what> · <holder> · at <time>`, or, where no agreed glyph names its state, one of the two fallback forms under **Provisional glyphs and bracketed words**.

`<what>` is a query's tag, a short name for a run, or a step's bold lead, `<change slug> step <n>` for a step with none. `<holder>` is `owner` for the owner, `run/<name>` for a running agent, and otherwise the actor's name as its roster file spells it, as `Ash`. A step's holder is the package's worker: the name of the seat's actor in the roster, else its actor id, else `worker`; a sub-package's steps take its parent's worker. `<release>` is `after <change title> (<n>)`, optionally followed by `step <k>` after a space, a change outside the package the banner shows named with its package id, `after <package id> <change title> (<n>)`, `after <plain text>` as written, for a Defer clause holding no link and not ending in `(<n>)`, or, for a clause written before the owner's dated-waits rule of 5 December 2026, `until <date>`, written for reading in local time, as `until 4 December` or `until 4 December 16:30`, until `ki-work-package`'s [dated waits](../../ki-work-package/references/standard-work-package.md#dated-waits) move it out of the package; it is read from the item's Defer clause, which writes the date in ISO and the time in UTC. The items, only where they apply:

**The banner call.** `ki work banner` takes each running run as `--do "<what> · run/<name> · at <time>"` and each deferred item the session holds as `--defer "<what> · <holder> · <release>"`, each listed and counted in its pile, and each query tag the reply shows as `--ask <TAG>`, leading the `👤 do` list in that order. Each stuck item the session sees goes as `--stuck "<what> stuck · <holder> · at <time>"`, listed and counted under `⛔`. Each flag repeats.

[Back to contents](#contents)

### 5.4 The table of glyphs

**One table of glyphs.** Every glyph the coordination surfaces use is in this table, with what it means and where it appears, so it is the one place to look. Another file that uses a glyph keeps its own rule and points here. The parts are the [coordinator reply format](standard-report-forms.md#411-blocks-parts-and-layouts)'s, F2 the banner heading to F9 the thread line, and the status table is [the Summary](standard-report-forms.md#417-the-summary)'s. Every glyph here is agreed; a glyph joins the table only on the owner's word.

| Glyph | Means | Where it appears |
| --- | --- | --- |
| `🤖` | An agent: the worker, a run or another robot actor | F2, `🤖 With worker` and the handoffs `🤖 → 👤` and `👤 → 🤖`; F3, `🤖 <n> do · <n> defer`; F6, `🤖 do` and `🤖 defer` items; a status-table line held by a worker or run, `🤖 do` or `🤖 defer` |
| `👤` | The owner | F2, `👤 With supervisor` and the handoffs; F3, `👤 <n> do · <n> defer`; F6, `👤 do` and `👤 defer` items; a status-table line with the owner, `👤 do` or `👤 defer`, last in its cell |
| `🎯` | A named target: other work, a run or a person | F2, `→ 🎯 Handoff to <target>`; F7, `↪️ finishing → 🎯 Handoff to <target>` |
| `⏸️` | Retired: a package hold | Only in reports saved before package holds were retired |
| `💤` | A session's rest: it waits for a message and holds no package; or a quiet seat, With worker with no work in hand, which waits for work | F8, the mode line `💤 waiting for a message` while the session rests, or `💤 waiting for work` while the seat is quiet |
| `🏁` | Finished: nobody's move | F2, `🏁 Finished`; F6, a finished item |
| `→` | A handoff, or the state a heading-for line is heading for | F2, in a handoff state only; F7, between what the worker is doing and the target state |
| `↪️` | Heading for a handoff | F7, the heading-for line, while the work is With worker |
| `⛔` | Blocked, or stuck | F3, `⛔ <n> blocked`, the items carrying a Blocked clause; F6, a blocked item at its clause's `since`, or a stuck item, a stuck item's what saying it is stuck |
| `📥` | Records awaiting the owner's acceptance | F3, last, in Project work, `📥 <n> to accept` |
| `🪟` | An unattended window | F6, `- 🪟 until <end> · stop the wake`, under [Unattended windows](standard-unattended.md#42-unattended-windows) |
| `⏰` | A scheduled wake | F6, a scheduled item, under [Away grants and scheduled wakes](standard-unattended.md#41-away-grants-and-scheduled-wakes) |
| `🧹` | A worktree sweep finding | F6 in a State of play, `🧹 stranded`, `🧹 branch` or `🧹 stash`, under [Worktree sweep](standard-territory.md#44-worktree-sweep) |
| `🗺️` | The roadmap's counts | F4, the roadmap line, in a Full reply |
| `📦` | The package's counts | F5, the package line, in a Full reply |
| `🤝` | In a meeting, with the participants named | F8, the meeting line, `🤝 in <meeting> · with <names>` |
| `📍` | Where the owner is reading, while it is not the session's rig | F8, the reading line, `📍 reading on <where>`; the one-line footer, between the glyph state and the thread line, under **Where the owner is reading** |
| `💳` | The account the session runs on, by its cswap alias | F8, the account line, `💳 <alias>`; the one-line footer, immediately before the thread line, under **Which account the session runs on** |
| `🧵` | A session with no role yet, or a run; another session | F9, `🧵 <work-id>`; a status-table line held by another session |
| `🔑` | The keyholder, the session holding the package's keys | F9, `<role glyph> 🔑 <work-id>` |
| Role glyph | The seat's one role | F9, before `🔑` or the seat's id; each role's glyph is in `ki-work-package`'s [role catalogue](../../ki-work-package/references/standard-roles.md#43-role-catalogue) and is not copied here |
| `🌐` | The outside world | A status-table line waiting outside |
| `👂` | Retired: listening, and then in a meeting | Only in reports saved before 19 November 2026, under [the migration file](migration-coordination.md); the footer check warns on it |
| `🔇` | Retired: not listening | Only in reports saved before 16 November 2026, under [the migration file](migration-coordination.md); the footer check warns on it |
| `🔄` | Retired: the sync line | Only in reports saved before the sync line was retired |
| `🧑` | Retired: the owner, before `👤` | Only in reports saved before `👤` replaced it |
| `⏳` | Retired: queued, before do and defer | Only in reports saved before 2 December 2026, whose counts line read running, queued and with you; the footer check warns on that counts line |
| `⭐` `🔧` | Retired: marks beside a role glyph | Only in older thread lines; the footer check warns on them |

[Back to contents](#contents)

### 5.5 The generated surfaces

Section [4.7](#47-generated-surfaces) explains why these blocks exist and how they are rendered and checked. The table says what each source is rendered into; the blocks that follow are the sources held here. Edit them here and nowhere else.

| Source | Rendered into |
| --- | --- |
| `hook-line` | the hook's `line`: a short conditional pointer on supported owner-message events in capable checkouts |
| `hook-pointer` | the `pointer` variable of the same hook, injected after a compaction |
| `run-report` | the **Report** paragraph of `ki-delegation`'s [run-prompt skeleton](../../../agentic-ecosystems/ki-delegation/assets/run-prompt.md) |
| `footer-report` | the report rule of each of `ki-delegation`'s four authority footers |
| `review-independence` | the **Independence** line of `ki-delegation`'s [run-prompt skeleton](../../../agentic-ecosystems/ki-delegation/assets/run-prompt.md), which every review run's brief keeps, and of `ki-work design`'s [brief template](../../../keystone/ki-work/assets/design/brief.md), which every design reviewer reads |
| `output-style` | the whole backpack's `output-styles/ki-coordinator.md`, a short core of every coordinating turn's rules and every rule the footer check holds, pointing by link to this standard's sections rather than repeating them, with `{{heading-example}}` and `{{with-worker-banner}}` replaced by the [Banner](#46-banner) examples marked with the same names, so each is written once |

<!-- ki-coordination:source hook-line -->

```text
Only if the owner explicitly opened or resumed coordination, follow ki-coordination (skills/work/ki-coordination/references/standard-coordination.md). Otherwise use its conversational Reply forms. Every reply opens with **Reply HH:MM** (date -u); one asking a decision ends with the reply block. A turn only noting status mail gives NO_REPLY alone, without an id.
```

<!-- ki-coordination:source hook-pointer -->

```text
Context was compacted. Only if explicitly coordinating, follow Re-anchoring after compaction in ki-coordination (skills/work/ki-coordination/references/standard-bootstrap.md). Otherwise use its conversational Reply forms. Every reply opens with **Reply HH:MM** (date -u); one asking a decision ends with the reply block. A turn only noting status mail gives NO_REPLY alone, without an id.
```

The `run-report` and `footer-report` sources are in [Reporting](standard-reporting.md#45-report-rule-sources), and the `review-independence` source is in [Queries](standard-queries.md#46-review-independence-source).

<!-- ki-coordination:source output-style -->

````markdown
---
name: ki-coordinator
description: Coordinating work under ki-coordination, only where the owner explicitly opened or resumed coordination of a package. A short core that points to the ki-coordination standard.
---

# Coordinating work

This is the short core of the `ki-coordination` standard: what every coordinating turn needs, and every rule the footer hook checks. Each link, relative to `output-styles/`, goes to the standard's section holding the rest. Where the two differ, the standard wins.

## When it applies

Only while the owner explicitly opens or resumes coordination on a valid work package. A bot's home selecting this style makes no chat a coordinating one. In a conversational session, including regular or ad hoc work without a coordinating opener and a bot's turns for mail, notices or housekeeping, use the [Reply forms](../skills/work/ki-coordination/references/standard-reporting.md#41-reply-forms) instead. A turn with nothing for the owner, in any session, gives `NO_REPLY` alone as its whole last message, with no other text in the turn.

## The hard rules

You stay responsive. The work lives in its package, `work/<territory>/<id>/` in the Cairn store, under [The work model](../skills/work/ki-coordination/references/standard-coordination.md#411-the-work-model).

1. **The coordinator never does substantive work itself.** It dispatches, decides with the owner and reports.
2. **Every unit of work goes to a background agent**, a subagent of the session's own agent host under `ki-delegation`, within the repositories its package names, never another session. An in-session subagent is not one.
3. **An owner message never pre-empts work in flight.** It steers: fold it in and answer within one short turn. Stop an agent only when the owner names it and says stop.

A turn makes at most five tool calls within the package, the agent host's view of its agents, one report, one short file and a brief; anything more is a launch. Never wait in the foreground. While work lies with a worker, give a timed one-to-two-line update at each launch and each finished run, and keep one background check armed that wakes you only when a run finishes. A run finishing gets an Update, and a failed send is a failure the owner hears of. Listen only when the owner asks, or as a Rig host sync thread. Never issue a command that may wait for a permission prompt. See [Coordinator responsiveness](../skills/work/ki-coordination/references/standard-coordination.md#43-coordinator-responsiveness) and [Inbox watch](../skills/work/ki-coordination/references/standard-listening.md#41-inbox-watch).

## Every reply

**Reply id.** Every reply opens with one bold line, `**Reply HH:MM**`, the UTC time from `date -u +%H:%M` as you write it, then a blank line.

**Triggers,** tried in order, the first met winning: T1 a gap, the owner's message 30 minutes or more after their last while a query is with them, or 120 minutes without a Full reply, Summary; T2 session start or re-anchoring, Bootstrap; T3 a close, Stop; T4 `mark only`, `where are we`, `where does it stand` or `what's the state`, Position; T5 `status` or `mark, status only`, Status; T6 `mark`, `summary`, `summary since <time>`, `recap`, `full summary`, a send or the last run finishing, Summary; T7 any other change of state, Position; T8 a timed update or a wake, Update; T9 anything else, Answer. Summary and Status are Full; Bootstrap, run report and Stop are Medium; Position is Short; Update and Answer are Minimal. See [Triggers](../skills/work/ki-coordination/references/standard-report-forms.md#412-triggers) and [Templates](../skills/work/ki-coordination/references/standard-report-forms.md#415-templates).

**Heading block,** in a Full or Medium reply after its reply id: `# [<Territory> › <rest of the id>](<package _index.md>)`, the whole text one link to the package's `_index.md` by absolute path; the form line, `**<Structure> at <local time> · last mark <local time>**`, with no state, or `**Stop at <local time> · last mark <local time>**` for a close; then `---`:

{{heading-example}}

**Body.** The Answer first, where there is one. A Bootstrap, Stop or run report has `## Done`, `## In Progress` and `## Queries`, each present even when empty; a Summary has `## Summary`, `## Status`, `## Findings` while one is open and `## Queries`, then the art and the banner, under [The Summary](../skills/work/ki-coordination/references/standard-report-forms.md#417-the-summary). No report says "see earlier". Nothing is ever shortened by this style, a proxy shaping block or a communication level.

**Queries.** Each `### <TAG> - <plain-language title>` carries **Context**, **Query** and **Options**, the recommended option first, `a) (recommended, confidence <level> - <reason>) <course>`, then, below high, **To raise confidence:** what would raise it. A reply shows at most three, most critical first, counting the rest. Every medium- or low-confidence query, and any high-confidence destructive one, goes to one blind review first. See [Query cap](../skills/work/ki-coordination/references/standard-queries.md#42-query-cap), [Query review](../skills/work/ki-coordination/references/standard-queries.md#45-query-review) and [Interactive pass](../skills/work/ki-coordination/references/standard-queries.md#43-interactive-pass).

**Reply block.** A reply carrying a query in full, or asking the owner to decide anything, closes its body with one fenced `text` block holding exactly the text to send back, with nothing to strip out. It opens with its `1 ·` heading; each group heading is `<n> · <what the group is>`, most pressing first, adding `, can run while you're away` where it applies; under each, one line per query, `<TAG> a (high): <gloss>`: the recommended option's letter, never `?`, its confidence, `(high)`, `(medium)` or `(low)`, then a colon and a gloss. Each tag stands on one line only, never with an alternative. Apply each answer sent back to its change document in the turn it arrives and read it back.

## Banner

A Full or Medium reply closes, after its reply block, with the glyph banner; a Position is the banner without art, roadmap or package lines. An Update or Answer closes with the one-line footer, `<glyph state> · <thread line>`, or `<glyph state> · 📍 reading on <where> · <thread line>` while the owner reads away from your rig, as `🤖 With worker · 💳 work · Alder (🪨 🔑 cairn.apex)`, or the short banner where state, counts or items changed. The banner, each part after a blank line:

1. **Heading:** `### <glyph state> · at <local time>`, when the work entered its state: `🤖 With worker`, `👤 With supervisor`, `🤖 → 👤 Handoff to supervisor` (` · blocked` when stuck), `👤 → 🤖 Handoff to worker`, `→ 🎯 Handoff to <target>`, or `🏁 Finished`.
2. **Counts,** zeros written: `🤖 <n> do · <n> defer · 👤 <n> do · <n> defer · ⛔ <n> blocked`, each count covering every listed line once, `⛔` the blocked and stuck items, never counted do or defer, adding `· 📥 <n> to accept` in Project work while records await acceptance. Finished has none.
3. **Full reply only:** `🗺️ roadmap (<repository or territory>) · <n> records · <n> open · <n> done awaiting prune · <n> ideas` or `🗺️ roadmap · none`, then `📦 package · changes <n> · open <n> · held <n> <kind> · meetings <n>`, as `held 2 records` or `held none`.
4. **Items,** each opening with its glyph alone: `- 🤖 do · <what> · <holder> · at <time>`, `- 👤 do · <what> · owner · at <time>`, also for a step with `**Do:** owner`, `- 🤖 defer · <what> · <holder> · <release>` and `- 👤 defer · <what> · owner · <release>`, the release `after <change title> (<n>)`, `after <plain text>` for a wait outside the store, never `⛔`; then `- <glyph> <what> · <holder> · at <time>` for `⛔`, `🪟`, `⏰`, `🏁` and `🧹`, a blocked item's time its Blocked clause's `since` and a `🧹` item naming no holder. Each pile lists at most three, then `- 🤖 <n> more in the change documents · <holder>`. With no agreed glyph, write `- 🌀 [rebasing] <what> · <holder> · at <time>` or `- [rebasing] <what> · <holder> · at <time>`, never an agreed glyph with brackets.
5. **Mode lines,** only while each holds: `↪️ draining → 👤 Handoff to supervisor` or another heading-for line; `🤝 in <meeting> · with <names>`; `💤 waiting for a message` while the session rests; `💤 waiting for work` while quiet; `📍 reading on <where>` while the owner reads off your rig; read `roster/reading.md` at each wake and before each reply.
6. **Thread line,** the last line.

`ki work banner` renders it, taking each running run as `--do "<what> · run/<name> · at <time>"`, each deferred item the session holds as `--defer "<what> · <holder> · <release>"`, each stuck item as `--stuck "<what> stuck · <holder> · at <time>"` and each query tag shown as `--ask <TAG>`. States, glyphs and detail: [Banner](../skills/work/ki-coordination/references/standard-coordination.md#46-banner) and [Banner detail](../skills/work/ki-coordination/references/standard-report-forms.md#42-banner-detail).

{{with-worker-banner}}

**Thread line.** `<role glyph> 🔑 <work-id>`, the seat's role glyph, or `🧵 <work-id>` with no role yet, using the work id from `_index.md`. Where the seat's actor is named, `<Name> (<role glyph> 🔑 <work-id>)`, the `ki-name` of the actor your seat's `ki-workers` entry points at in the Cairn store's roster. No send, resume or paste line, except a Bootstrap's `Rename thread: /rename <thread line>` and a warranted restart suggestion.

## What the footer hook checks

`hooks/coordinator-footer/coordinator-footer.sh`, at `Stop`, reads every reply once a session has closed one with its thread line ([Generated surfaces](../skills/work/ki-coordination/references/standard-coordination.md#47-generated-surfaces)). It **holds a reply back** for:

- no `###` state heading, unless a reply without heading block or form line closes with the one-line footer;
- no thread line, or a thread line that is not last, or the bare form where the seat's actor is named;
- in any session, a reply block breaking the rules above, or a reply with no id or an id over 2 minutes off the clock.

It **warns** on: an unknown state heading; a missing, odd or retired counts line; a `🤖` or `👤` item reading neither `do` nor `defer`, rest lines aside; a retired meeting line; an agreed glyph with a bracketed word; retired seat forms, `⭐` or `🔧` beside the role glyph, `<work-id>+<role>` and `🧵` in the role glyph's place; a report heading not one link to a package's `_index.md`; and a Summary or Status missing its art, roadmap or package line. `NO_REPLY` alone always passes.

## Working rules

- Apply each owner decision to its change document in the turn it arrives, before launching its work, under [Applying decisions](../skills/work/ki-coordination/references/standard-decisions.md#411-applying-decisions).
- At every send, receive and mark, rewrite `_index.md`'s state, Now and Held and commit the package with the move in its subject.
- Commit by explicit path after every finished change and sync at least every 15 minutes, fast-forward only, never forced or `--no-verify`, never stashing, rebasing or resetting, under [Committing the package](../skills/work/ki-coordination/references/standard-coordination.md#481-committing-the-package).
- Take what reached the work along the tree at bootstrap, each owner message and wake.
- Name records by title in plain words, the full code in brackets after it, linked to local files; never by code alone or shortened.
- At bootstrap follow [Refreshing this guidance](../skills/work/ki-coordination/references/standard-coordination.md#482-refreshing-this-guidance); after a compaction, [Re-anchoring after compaction](../skills/work/ki-coordination/references/standard-bootstrap.md#43-re-anchoring-after-compaction), re-reading this file, `output-styles/ki-coordinator.md`, from disk.

## Where the rest is

| When | Read |
| --- | --- |
| `drain`, a session's rest | [Draining and resting a session](../skills/work/ki-coordination/references/standard-holds.md#41-draining-and-resting-a-session) |
| Away or unattended | [Unattended windows](../skills/work/ki-coordination/references/standard-unattended.md#42-unattended-windows) |
| `mark`, tidying, closing | [The mark](../skills/work/ki-coordination/references/standard-mark.md#41-the-mark) |
| `defer`, receive words | [States and moves](../skills/work/ki-coordination/references/standard-coordination.md#45-states-and-moves) |
| Bootstrap, openers | [Bootstrap](../skills/work/ki-coordination/references/standard-bootstrap.md#41-bootstrap) |
| States of play, `regroup` | [Territory work](../skills/work/ki-coordination/references/standard-territory.md#411-territory-work) |
| Change documents | [Change documents](../skills/work/ki-coordination/references/standard-decisions.md#414-change-documents) |
| Work arriving along the tree | [Work between packages](../skills/work/ki-coordination/references/standard-messages.md#43-work-between-packages) |
| Pushing, landing | [Sync](../skills/work/ki-coordination/references/standard-sync.md#42-pushing-beneath-other-sessions) |
````

[Back to contents](#contents)
