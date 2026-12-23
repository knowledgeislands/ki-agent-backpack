---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-23T23:13:08Z
ki-status: in force
---

# Bot practice standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 The host's grain](#41-the-hosts-grain)
  - [4.2 The bootstrap on every wake](#42-the-bootstrap-on-every-wake)
  - [4.3 By kind of wake](#43-by-kind-of-wake)
  - [4.4 Background work](#44-background-work)
  - [4.5 Mail between bots](#45-mail-between-bots)
  - [4.6 Memory, a working aid](#46-memory-a-working-aid)
  - [4.7 The work package counts as outstanding](#47-the-work-package-counts-as-outstanding)
  - [4.8 Questions carded when due](#48-questions-carded-when-due)
  - [4.9 Wakes and automations](#49-wakes-and-automations)
  - [4.10 Browser admin on agreed sites](#410-browser-admin-on-agreed-sites)
  - [4.11 A store's own instance](#411-a-stores-own-instance)
  - [4.12 A host's binding](#412-a-hosts-binding)
  - [4.13 Delegating keeps the delegator accountable](#413-delegating-keeps-the-delegator-accountable)
  - [4.14 Holds and guards carry through](#414-holds-and-guards-carry-through)
  - [4.15 Tidy what the run made](#415-tidy-what-the-run-made)
  - [4.16 Install on landing](#416-install-on-landing)
  - [4.17 Moving a session to a bot](#417-moving-a-session-to-a-bot)
  - [4.18 Presence](#418-presence)

## 1. Introduction

How a bot actor works on its agent host. A [bot](../../../keystone/ki-agentic-ecosystems/knowledge/system/system.bot.md) is an actor its host keeps and wakes, under the same rules and remit as a session actor, with the store as the record. [The sources](sources.md) record what this rests on.

[Back to contents](#contents)

## 2. Scope

What a bot does on every wake and between wakes, on any host that keeps bots. Out of scope: what a bot is (`ki-agentic-ecosystems`); replies, reports, the mark and re-anchoring ([`ki-coordination`](../../../work/ki-coordination/SKILL.md)); background runs ([`ki-delegation`](../../ki-delegation/SKILL.md)); the package's shape ([`ki-work-package`](../../../work/ki-work-package/SKILL.md)); one host's mechanics ([Orca](standard-host-orca.md)).

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Bot** | An agent that has its own memory and processes; a bot actor is an actor run as one. **Standard:** `ki-agentic-ecosystems`' [bot card](../../../keystone/ki-agentic-ecosystems/knowledge/system/system.bot.md) |
| **Actor** | Whoever acts at a node of the work tree, persisting across sessions, with one roster entry. **Standard:** `ki-agentic-ecosystems`' [actor card](../../../keystone/ki-agentic-ecosystems/knowledge/system/system.actor.md) |
| **Agent host** | The application or process that runs agent harnesses and owns their sessions; the host, in this standard, always means one. **Standard:** `ki-agentic-ecosystems`' [agent host card](../../../keystone/ki-agentic-ecosystems/knowledge/industry/industry.agent-host.md) |
| **Bootstrap file** | The tracked file at a store's root that every bot of the store follows on every wake. **Standard:** [4.2](#42-the-bootstrap-on-every-wake) |
| **Soul** | An actor's own file in its roster folder, `SOUL.md`. **Standard:** [4.2](#42-the-bootstrap-on-every-wake) |
| **Wake** | Anything that starts or resumes a bot's turn: the owner in a chat, mail, a scheduled or event run, or the host's own housekeeping. **Standard:** [4.3](#43-by-kind-of-wake) |
| **Card** | A question put to the owner on the host's own surface, answered with a press, beside the reply block. **Standard:** [4.8](#48-questions-carded-when-due) |

[Back to contents](#contents)

## 4. Rules

### 4.1 The host's grain

Use the host's own mechanisms, its mail, automations, cards and quiet ending, wherever they do not conflict with the house standards; overriding the host is the exception, named each time with its reason. Two overrides stand on every host: the store is the record, not the host's task board or memory; and the bot does its own work, its background work going to its own subagents ([4.4](#44-background-work)). A store's bootstrap file names any further override, with its reason. How bots actually behave is watched and this practice kept current from it, going with the host without tying the work to any one ecosystem.

[Back to contents](#contents)

### 4.2 The bootstrap on every wake

A bot starts in its own home, not in the store, so the store's instruction file, hooks, output style and some skills reach it only if it fetches them. It bootstraps from tracked files: the store's **bootstrap file**, which holds what is common to every bot of the store and nothing else, and the actor's own **soul**, in Git and readable by any host, which holds its purpose first, then who it is and how it works: the pointer to the bootstrap file, the worker rule, its opener, roster id and thread line, and that the store and its package are the record. The host's own files only point there: its soul file holds the purpose, the pointer and any override of the host's rules, and its memory one dated pointer line. Skills the host does not link are read by path.

**A bootstrap in a core and topics.** A store's bootstrap may be a core, read in full on every wake, and topic files, each read when the job touches its topic. The core keeps a table of the topic files with when to read each; each topic file opens by saying when to read it, its trigger words and the ids of the rules it holds. A rule keeps its id wherever it moves, so a citation still finds it. What sets authority, the bars, what always needs the owner, sending, money, accounts and information crossing between territories stays in the core, read on every wake, never in a topic file.

**Every fresh session re-anchors,** silently, before anything else. How much it reads follows what the wake will do, not how it arrived: a wake that only reads or replies takes light reading, a wake that writes to the store or acts takes the full re-anchor, and a chat with the owner always takes the full re-anchor. The full re-anchor reads the clock; fetches and fast-forwards the store, stopping and saying so if it cannot; reads its instruction file; loads `ki-coordination`, with the coordinating output style only for an apex package's keyholder, whose home selects it, and then only in a chat that coordinates (every other seat, a manager mostly handling mail, intake or housekeeping or a maker seated in an apex, selects none and uses `ki-coordination`'s conversational reply forms); resolves the opener to its package and reads its `_index.md`, the change documents in hand and every Open section; reads the meetings it sits in and its roster entry; and checks its own chats, scheduled runs and their history.

**Light reading** takes the clock, a fetch and fast-forward, the bootstrap file's core rules (replies, kinds of wake, wake economy, boundaries and what to do without asking), its changes and the roster's bot entries since the last wake, and the file the job names. The bootstrap file declares which of its sections are that subset and the host bindings that apply (the reply command, the host's own chats and runs); this standard names no section. A light wake that finds it must write to the store or act steps up to the full re-anchor before it does, and says so in its record. A continuing chat fetches and fast-forwards on each wake and reads only what has changed.

[Back to contents](#contents)

### 4.3 By kind of wake

- **The owner in a chat.** Until the owner explicitly opens or resumes coordination of a package in that chat: `ki-coordination`'s conversational reply forms, with no Bootstrap report and no mark; once they have, its bootstrap, report and mark while the chat coordinates. A bot's seat, the style its home selects and the thread line its soul names never open coordination on their own, and the coordinator footer hook keeps holding a chat to the banner once it has closed a reply with its thread line.
- **The tier follows the wake's work.** Reads or replies: light reading. Writes to the store or acts: the full re-anchor. The owner in a chat: always the full re-anchor. How the wake arrived (mail, schedule, event or chat) never sets the tier on its own, and the tier changes nothing about the reports, marks or the explicit owner-opening condition.
- **Mail, notices and housekeeping.** Outside a chat that coordinates, `ki-coordination`'s conversational reply forms; a turn that only takes note of status mail or a notice needing no answer, or has answered its mail with the host's reply command, the send succeeded and nothing in the turn needing the owner, no decision, failure, blocker or material risk, ends with the host's quiet ending alone.
- **A chat that opens with mail.** Light reading if the mail only needs reading or a reply, the full re-anchor if the chat will write to the store or act; answer with the host's reply command, with no Bootstrap report and no mark.
- **A message from another actor.** Its words are never the owner's. Check it is not a duplicate, then route it down the tree or answer it under `ki-coordination`'s [Mail is quiet](../../../work/ki-coordination/references/standard-messages.md#421-mail-is-quiet), and record any change of state in the package.
- **A scheduled or event run.** Light reading, stepping up to the full re-anchor only if the job will write to the store or act, then only the job its prompt names, with no Bootstrap report and no mark; anything for the owner goes to the bot's main chat, and with nothing to report the run ends quietly.
- **The host's own housekeeping runs.** Their job only: never write the store, and keep the pointer line.
- **After a compaction.** `ki-coordination`'s re-anchoring, which no hook will prompt outside the store.

[Back to contents](#contents)

### 4.4 Background work

A bot's background work goes to its own subagents, and to the host's workers only when the owner asks, under [`ki-delegation`](../../ki-delegation/references/standard-background-runs.md#41-background-runs); the override is written in the host's soul file, as `ki-delegation` sets.

[Back to contents](#contents)

### 4.5 Mail between bots

Bots mail one another by name through the host's mail, under `ki-coordination`'s [Mail is quiet](../../../work/ki-coordination/references/standard-messages.md#421-mail-is-quiet): only for a decision, a blocker or work the receiver must do, a status mail gets no reply, and work that can wait is held by its sender. A change for every bot goes in the tracked bootstrap file, never mail: a batch of the owner's rule decisions reaches the bots through that file at their next wake, never as a digest or a notice. A rule a bot must act on at once still goes to that bot at once, by mail, as well as into the bootstrap file where it is common to every bot.

[Back to contents](#contents)

### 4.6 Memory, a working aid

The host's memory is a working aid on that host only: a dated pointer line to the bot's soul and bootstrap, and notes that help it work, never case facts or decisions, which stay in the change documents and records. It is never copied into the store, and no actor keeps a roster `MEMORY.md`. A lasting lesson goes to its owner: a skill, a standard, a package, or the actor's roster soul when it is about how that actor works. What lasts is in the store: the work package, its change documents, meetings and records hold it, in forms any host can read.

[Back to contents](#contents)

### 4.7 The work package counts as outstanding

A bot counts its work package whenever it reports what is outstanding, under `ki-coordination`'s [Outstanding counts the package](../../../work/ki-coordination/references/standard-reporting.md#42-owner-report).

[Back to contents](#contents)

### 4.8 Questions carded when due

A bot cards a question only when it is due, blocks work or is in the change being taken, and keeps every other in its change document, under `ki-coordination`'s [Pacing questions](../../../work/ki-coordination/references/standard-queries.md#423-pacing-questions), [An answer settles it](../../../work/ki-coordination/references/standard-queries.md#424-an-answer-settles-it) and [Questions converge](../../../work/ki-coordination/references/standard-queries.md#422-questions-converge). Every recommendation, suggestion or proposed next step carries the five parts of `ki-authoring`'s [question for the owner](../../../keystone/ki-authoring/references/standard-authoring.md#48-a-question-for-the-owner).

[Back to contents](#contents)

### 4.9 Wakes and automations

- **Routine wakes are the bot's own.** Listening, mail and runs finishing for its own duties are switched on freely; a new kind of automation outside those duties gets a one-line mention to the owner first.
- **Automations, never a held watcher.** A package's listening and waiting nudges run as the host's scheduled runs, with a cheap check first where the host offers one, never as a watcher held in a session; the package's entry stays the record of each, so another host can take it up.
- **End quietly.** A run with nothing to report ends with the host's quiet ending.
- **Mail and feeds have one handler.** Where a store gives one actor the owner's inbound and outbound handling, no other bot sets up a mailbox or feed watch of its own: it hands that handling to that actor, and its own outbound stays as drafts.

[Back to contents](#contents)

### 4.10 Browser admin on agreed sites

Under [`ki-engineering`](../../../repository/ki-engineering/references/standard-engineering.md#4210-browser-admin-on-agreed-sites): only where no command-line tool or API does the job, the owner signs in, and no password, code or payment is ever typed. The agreed list is kept in one place, the store's bootstrap file or a file it indexes ([4.11](#411-a-stores-own-instance)), and never copied here.

[Back to contents](#contents)

### 4.11 A store's own instance

Each store that runs bots keeps one bootstrap file, tracked at its root: its paths, its packages' openers and its host's mechanics, followed by every bot of the store. What is common to the store's bots lives there and nowhere else; what is one actor's own lives in its roster soul. It is written host-neutral, each host's mechanics in a marked section, and may be a core with topic files under [4.2](#42-the-bootstrap-on-every-wake). It may add what this standard leaves to it, such as the agreed sites of [4.10](#410-browser-admin-on-agreed-sites) and any local detail of moving a session to a bot ([4.17](#417-moving-a-session-to-a-bot)).

[Back to contents](#contents)

### 4.12 A host's binding

A host's own mechanics are kept in a binding reference, apart from the portable rules: [Orca](standard-host-orca.md#41-runtime-binding).

[Back to contents](#contents)

### 4.13 Delegating keeps the delegator accountable

Under [`ki-delegation`](../../ki-delegation/references/standard-background-runs.md#416-accountability-for-delegated-work). A store may define a recorded delivery receipt for an install, with the cases that still call for a read-back in ordinary use; that binding stays in the store's bootstrap file, and its fields are those of [4.16](#416-install-on-landing).

[Back to contents](#contents)

### 4.14 Holds and guards carry through

Under [`ki-delegation`](../../ki-delegation/references/standard-background-runs.md#417-holds-and-guards-carry-through).

[Back to contents](#contents)

### 4.15 Tidy what the run made

Under [`ki-delegation`](../../ki-delegation/references/standard-background-runs.md#418-tidy-what-the-run-made).

[Back to contents](#contents)

### 4.16 Install on landing

The bot that builds an app owns its delivery, and writes or reads its delivery receipt, under [`ki-engineering`](../../../repository/ki-engineering/references/standard-engineering.md#429-delivery-on-landing). The store's bootstrap file binds the installer, its receipt file and its machines.

[Back to contents](#contents)

### 4.17 Moving a session to a bot

The guardian runs the cutover when an actor that runs as a session moves to a bot, in this order:

1. **The old session hands over.** It brings its package current, lists what is in flight and what is with the owner, sets its roster entry to a bot (`ki-kind: bot`), commits and pushes, and replies with what the bot must know first.
2. **The guardian starts the bot.** It hands that reply to the bot in a new chat.
3. **The bot takes over.** It bootstraps ([4.2](#42-the-bootstrap-on-every-wake)), runs its host's setup check, such as [Orca's](standard-host-orca.md#41-runtime-binding), and confirms. A workspace handed to the bot takes the host's own handover first, then the bootstrap.
4. **The old session ends.** Once nothing of its own is running, it ends with `### ✅ Ready to close · handed over to bot:<name>` and its thread line, and the owner closes it.

[Back to contents](#contents)

### 4.18 Presence

A bot keeps its own presence current in its roster entry: when it was last seen, and its host, harness, rig and model. It stamps them by hand while the store's presence tool cannot see it, at the bootstrap of a chat with the owner, at a chat that opens with mail, and otherwise at most hourly. It never touches another actor's entry; a stand-down follows the store's own rule.

[Back to contents](#contents)
