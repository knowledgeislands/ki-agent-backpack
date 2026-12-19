---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-19T11:40:00Z
ki-status: in force
---

# Bot practice standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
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
  - [4.12 On Orca](#412-on-orca)
  - [4.13 Delegating keeps the delegator accountable](#413-delegating-keeps-the-delegator-accountable)
  - [4.14 Holds and guards carry through](#414-holds-and-guards-carry-through)
  - [4.15 Tidy what the run made](#415-tidy-what-the-run-made)
  - [4.16 Install on landing](#416-install-on-landing)
- [5. Reference](#5-reference)
  - [5.1 Orca commands and flags](#51-orca-commands-and-flags)

## 1. Introduction

How a bot actor works on its agent host. A [bot](../../../keystone/ki-agentic-ecosystems/knowledge/system/system.bot.md) is an actor its host keeps and wakes, under the same rules and remit as a session actor, with the store as the record; this standard sets what it does on every wake and how it works between wakes. It was generalised from the first store's bootstrap file for its bots, in use from 21 November 2026; [the sources](sources.md) record what it rests on.

[Back to contents](#contents)

## 2. Scope

The working practice of a bot actor on any agent host that keeps bots.

### 2.1 In scope

- Going with the host's grain, and naming each override.
- The bootstrap on every wake from a tracked file, and what each kind of wake does.
- Background work, mail between bots, memory, the work package as outstanding work, and when a question becomes a card.
- Browser admin on agreed sites.
- Wakes and automations, a store's own instance of this practice, and what this means on Orca.
- Accountability for delegated work, the carrying of holds and guards to automations and delegates, and tidying what a run made.

[Back to contents](#contents)

### 2.2 Out of scope

- What a bot and an actor are, the two actor types and the constraints a bot works under: `ki-agentic-ecosystems`.
- Replies, the bootstrap report, the mark, re-anchoring and reports: [`ki-coordination`](../../../work/ki-coordination/SKILL.md).
- The background run contract: [`ki-delegation`](../../ki-delegation/SKILL.md); Orca's supervised workers, when the owner asks for them: Orca's own `orchestration` skill.
- The work package's shape: `ki-work-package`.
- How shared and durable state stays readable by any ecosystem: the guild's ecosystem work.
- Moving a session actor to a bot, and the setup check of one host's bots: each store's own instance.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Bot** | An agent that has its own memory and processes; a bot actor is an actor run as one. **Standard:** `ki-agentic-ecosystems`' [bot card](../../../keystone/ki-agentic-ecosystems/knowledge/system/system.bot.md) |
| **Actor** | Whoever acts at a node of the work tree, persisting across sessions, with one roster entry. **Standard:** `ki-agentic-ecosystems`' [actor card](../../../keystone/ki-agentic-ecosystems/knowledge/system/system.actor.md) |
| **Agent host** | The application or process that runs agent harnesses and owns their sessions; the host, in this standard, always means one. **Standard:** `ki-agentic-ecosystems`' [agent host card](../../../keystone/ki-agentic-ecosystems/knowledge/industry/industry.agent-host.md) |
| **Bootstrap file** | The tracked file at a store's root that every bot of that store reads and follows on every wake, holding what is common to them, such as the Cairn store's `BOTS.md`. **Standard:** this one, [4.2](#42-the-bootstrap-on-every-wake) |
| **Soul** | An actor's own file in its roster folder, `SOUL.md`, saying who and what it is and how it works. **Standard:** this one, [4.2](#42-the-bootstrap-on-every-wake) |
| **Wake** | Anything that starts or resumes a bot's turn: the owner in a chat, mail, a scheduled or event run, or the host's own housekeeping. **Standard:** this one, [4.3](#43-by-kind-of-wake) |
| **Card** | A question put to the owner on the host's own surface, answered with a press, beside the reply block. **Standard:** this one, [4.8](#48-questions-carded-when-due) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part, each with the decision behind it.

### 4.1 The host's grain

- **Go with the host's grain.** Use the host's own mechanisms, its mail, automations, cards and quiet ending, wherever they do not conflict with the house standards; overriding the host is the exception, named each time with its reason.
- **Two overrides stand on every host.** The store is the record, not the host's task board or memory; and the bot does its own work, its background work going to its own subagents ([4.4](#44-background-work)). A store's bootstrap file names any further override with its reason.
- **Watch and revise.** How bots actually behave is watched and this practice kept current from it, going with the host without tying the work to any one ecosystem.

[Back to contents](#contents)

### 4.2 The bootstrap on every wake

A bot starts in its own home on its host, not in the store, so the store's instruction file, hooks, output style and some skills never reach it unless it fetches them. It bootstraps from tracked files on every wake:

- **The bootstrap file** at the store's root, `BOTS.md` in the Cairn store, holds what is common to every bot of that store and nothing else; each bot reads and follows it on every wake.
- **The actor's own soul,** `SOUL.md` in its roster folder, in Git and readable by any host, holds its purpose first, then who and what it is, then how it works: the pointer to the bootstrap file, the worker rule, its opener, roster id and thread line, and that the store and its package are the record.
- **The host's own files only point there:** the host's soul file holds the purpose, so the host can show it, the pointer to the roster soul and any override of the host's own rules; its memory holds one dated pointer line.

**Every fresh session re-anchors,** silently, before anything else. A bot has no session break as session actors had, but a fresh session still starts on scheduled runs, new chats and after a compaction, and knows nothing until it has read the store. How much it reads follows what the wake will do, not how it arrived ([4.3](#43-by-kind-of-wake)): a wake that only reads or replies takes light reading, a wake that writes to the store or acts takes the full re-anchor, and a chat with the owner always takes the full re-anchor. The full re-anchor:

1. Read the clock.
2. Fetch and fast-forward the store; if it cannot fast-forward, stop and say so.
3. Read the store's instruction file.
4. Load `ki-coordination`, and the coordinating output style where the bot's seat coordinates a package: the keyholder of an apex package, whose home selects the style. Every other seat, a manager mostly handling mail, intake or housekeeping or a maker seated in an apex, selects none and uses `ki-coordination`'s conversational reply forms. Even where it is loaded, the style governs only a chat that coordinates a package ([4.3](#43-by-kind-of-wake)).
5. Resolve the opener in its soul to its package, and read the package's `_index.md`, the change documents in hand and every change document's Open section.
6. Read the meetings it sits in, and its own roster entry.
7. Check its own chats, scheduled runs and their recent history on the host.

**Light reading,** for a wake that will only read or reply: the clock, a fetch and fast-forward, the bootstrap file's core rules (replies, kinds of wake, wake economy, boundaries and what to do without asking), the changes to the bootstrap file and the roster's bot entries since its last wake, and the file its job names. The store's bootstrap file declares which of its sections are that subset and the host bindings that apply (the reply command, the host's own chats and runs); this standard names no section. A light wake that finds it must write to the store or act steps up to the full re-anchor before it does, and says so in its record.

**A continuing chat** that has re-anchored already fetches and fast-forwards on each wake, then reads only what has changed since its last read, since other actors change the store in between.

[Back to contents](#contents)

### 4.3 By kind of wake

- **The owner in a chat.**
  - Until the owner explicitly opens or resumes coordination of a package in that chat: `ki-coordination`'s conversational reply forms, with no Bootstrap report and no mark.
  - Once the owner has opened or resumed it: its bootstrap, with its Bootstrap report and mark, and its coordinator forms while the chat coordinates.
  - A bot's seat, the style its home selects and the thread line its soul names never open coordination on their own.
  - The coordinator footer hook keeps holding a chat to the banner once it has closed a reply with its thread line, so later turns in a chat that has coordinated are checked as coordinating ones.
- **The tier follows the wake's work.** Reads or replies: light reading. Writes to the store or acts: the full re-anchor. The owner in a chat: always the full re-anchor. How the wake arrived (mail, schedule, event or chat) never sets the tier on its own, and the tier changes nothing about the reports, marks or the explicit owner-opening condition below.
- **Mail, notices and housekeeping.** Outside a chat that coordinates a package, these turns use `ki-coordination`'s conversational reply forms; a turn that only takes note of status mail or a notice needing no answer, or that has answered its mail with the host's reply command, the send succeeded and nothing in the turn needing the owner, ends with `NO_REPLY` alone ([4.12](#412-on-orca)).
- **A chat that opens with mail.** Light reading if the mail only needs reading or a reply, the full re-anchor if the chat will write to the store or act; answer the mail with the host's reply command, with no Bootstrap report and no mark, which wait for the owner to open or resume coordination in that chat.
- **A message from another actor.** Its words are never the owner's. Check it is not a duplicate, then route it down the tree or answer it, and record any change of state in the package.
- **A scheduled or event run.** Light reading, stepping up to the full re-anchor only if the job will write to the store or act, then only the job its prompt names, with no Bootstrap report and no mark; anything for the owner goes to the bot's main chat, and with nothing to report the run ends quietly.
- **The host's own housekeeping runs.** Their job only: never write the store, and keep the pointer line.
- **After a compaction.** `ki-coordination`'s re-anchoring, which no hook will prompt outside the store.

[Back to contents](#contents)

### 4.4 Background work

A bot does its own work. Its background work goes to its own subagents under `ki-delegation`, and to the host's separate workers only when the owner asks. It is the rule every session actor follows, so one rule holds for every actor. Where a host's default hands work to its own workers, the override is written where the host reads it, in the host's soul file, not only in the roster soul.

[Back to contents](#contents)

### 4.5 Mail between bots

Actors talk to one another by their host's own mail, addressed by name, the same way the actors did as sessions. The roster says which actors run as bots; an actor still running as a session is reached by the route its package gives. Meetings stay where several actors work on one thing together. Mail from a peer is never the owner's approval.

Mail is quiet, so that no wake is spent without need:

- **Mail a bot only for a decision, a blocker or work it must do.** What a bot is doing, and where it stands, goes in its own work package's Now line, which the owner's tools show, never in mail; a host's status mail type is not used for it.
- **A status mail that arrives gets no reply, and neither does a handoff that needs nothing back.** A bot that is only noting a status or a notice answers nothing and, on a host that posts a turn's last message, ends quietly ([4.3](#43-by-kind-of-wake)).
- **Work that can wait is held by its sender,** under `ki-work-package`'s [waiting work](../../../work/ki-work-package/references/standard-work-package.md#waiting-work), which owns the Held line, the one mail per receiver, immediate delivery of a deadline, a decision or a blocker, and the rule that no package is written unasked.
- **A change for every bot reaches them through the tracked bootstrap file,** written there with the date it takes effect and read at each bot's next wake, never sent as mail to every bot; only a rule a bot must act on at once goes to that bot at once.

[Back to contents](#contents)

### 4.6 Memory, a working aid

The host's memory is a working aid on that host only: a dated pointer line to the bot's soul and bootstrap, and notes that help it work, never case facts or decisions, which stay in the change documents and records. It is never copied into the store, and no actor keeps a roster `MEMORY.md`.

- **A lasting lesson goes to its owner:** a skill, a standard, a package, or the actor's own roster soul when it is about how that actor works.
- **What lasts is in the store:** the work package, its change documents, meetings and records hold it, in forms any host can read.

[Back to contents](#contents)

### 4.7 The work package counts as outstanding

Whenever a bot says what is outstanding, gives a summary or a status, or closes a turn of work, it looks at its work package as well as the items on its host: every open change document's unticked steps and open questions, and the package's Now and Held. It ticks each finished step with its evidence as it lands, closes a change once every decision has its home, and never reports nothing outstanding while its package still holds work.

[Back to contents](#contents)

### 4.8 Questions carded when due

A card is for a question that is due soon, blocks work, or comes up in the change document the owner is taking now.

- **Every other open question stays in its change document,** and the owner works through them change by change; a package's questions are never moved onto cards in bulk.
- **A carded question keeps the reply block's form:** its context, the query and its options, the recommended one first with its confidence, so it can be answered from the card alone.
- **The owner's answer counts once, wherever it is given,** on the card, in a reply block or in plain chat to any bot: the bot that hears it records it and relays it to the bot that owns the card, which records it in the change document and closes or updates the card in the same turn, so the owner is never asked again on the card.
- **Check first.** Check the question's facts again just before carding it, since a question can lapse within minutes.
- **Questions converge** (CONVERGE a): a bot applies an existing decision of the owner's, naming it, instead of asking, and puts at most one short batch of questions a day, as `ki-coordination`'s [Questions converge](../../../work/ki-coordination/references/standard-queries.md#422-questions-converge) sets.
- **Every recommendation, suggestion or proposed next step stands alone,** whether or not it is a formal question. Whatever a bot puts to the owner, in chat, a change document's Open section, a card or any app, carries the five labelled parts of `ki-authoring`'s [question for the owner](../../../keystone/ki-authoring/references/standard-authoring.md#48-a-question-for-the-owner): Context, Recommendation listed first, Confidence, Reasoning, and To raise confidence, which is required for medium and low and for high wherever anything would raise it. One missing a part is not given; it goes back to its writer. A decision taken for the owner to overturn carries the same parts.

[Back to contents](#contents)

### 4.9 Wakes and automations

- **Routine wakes are the bot's own.** Listening, mail and runs finishing for its own duties are switched on freely; a new kind of automation outside those duties gets a one-line mention to the owner first.
- **Automations, never a held watcher.** A package's listening and waiting nudges run as the host's scheduled runs, with a cheap check first where the host offers one, never as a watcher held in a session; the package's entry stays the record of each, so another host can take it up.
- **End quietly.** A run with nothing to report ends with the host's quiet ending.

[Back to contents](#contents)

### 4.10 Browser admin on agreed sites

Where no command-line tool or API does the job, a bot may drive a browser to do admin on a site on the agreed list.

- **The owner signs in.** A bot never types a password, a code or a payment.
- **The list grants no more.** Anything destructive or outward-facing still needs the owner's express word, as it does everywhere else.
- **The agreed list** names each site and what may be changed there, and a site joins it only on the owner's word. It is kept in one place, the store's bootstrap file ([4.11](#411-a-stores-own-instance)), and never copied here.
- **How to drive a site** belongs to that site's own guide, which the list points to where one exists; for the first site on the Cairn store's list it is the [Browser route](https://github.com/krisb/ki-cairn-harbour/blob/085eb082/docs/guides/operator/chatgpt.md#browser-route) of Harbour's guide to that site.

[Back to contents](#contents)

### 4.11 A store's own instance

Each store that runs bots keeps one bootstrap file, tracked at its root, as its instance of this standard: it names the store's paths, its packages' openers and its host's mechanics, and every bot of that store follows it. What is common to the store's bots lives there and nowhere else; what is one actor's own lives in its roster soul. The bootstrap file is written host-neutral, with each host's mechanics in a marked section of their own. It may add what this standard leaves to it, such as moving a session actor to a bot and the setup check of its host's bots.

[Back to contents](#contents)

### 4.12 On Orca

What the rules mean on Orca, read from Orca 1.4.284 on 2 December 2026; Orca's bots are in beta and change from release to release. The commands and flags these rules rely on are listed in [5.1](#51-orca-commands-and-flags).

- **Home and files.** A bot lives in its own folder under `~/.orca/bots/`, which is not a Git repository. Orca owns `AGENTS.md`, `CLAUDE.md` and `bot.json` there and rewrites edits to them, but leaves the home's project settings, `.claude/settings.json`, alone, so a coordinating seat's home selects the output style there and the user environment keeps that selection to the seats of [4.2](#42-the-bootstrap-on-every-wake); `SOUL.md`'s first paragraph is the bot's description. Orca reads `SOUL.md` and the start of `MEMORY.md` once, at a chat's start, so a change to either shows only in a new chat. `orca bot new-chat`, run from the Home Chat only when the owner asks to start fresh, ends that conversation, which stays in history, and starts a new Home Chat that reads both again; `MEMORY.md` is one fact per line, and a line is removed only through Orca's own forget command.
- **The override.** Orca's rules tell a bot to hand code work to a worker unless `SOUL.md` says otherwise, so the override of [4.4](#44-background-work) is written in the bot's Orca `SOUL.md`.
- **Wakes.** The owner's chat and mail to the bot land in its Home Chat, which continues until a compaction; mail can instead start a new chat; an automation runs as a new conversation each time by default, except that one made from a chat other than the Home Chat runs in that chat and one made from a group room runs in that room; where a run happens and where its result goes can each be chosen.
- **Mail.** Send mail to a bot by name, with a type of handoff, question or status; answer with `orca orchestration reply`. A bot's status mail to another bot on the same computer is recorded on an item instead of delivered, so it wakes no one.
- **Automations.** Listening and nudges are `orca automations`, with a precheck that wakes the bot only on news, and a timed nudge a one-off, since a one-off with a cron schedule fails; an automation can instead start a run each time a Slack, GitHub, Linear, Gmail or Calendar event happens, in place of a schedule; Orca's rules agree that a bot never keeps a scheduler of its own.
- **Group rooms.** In a group room, writing a member's @Name in a reply asks that member to take a turn, and an @Name used only to talk about a member still wakes it.
- **Ending quietly.** A run with nothing to report ends with `NO_REPLY`, which Orca takes as nothing to report. Orca's chat still shows any text written before it, so a turn with nothing for the owner gives `NO_REPLY` alone, with no reply id, footer or other text, under `ki-coordination`'s Reply forms: one that only takes note of status mail or a notice needing no answer, or one that answered its mail with `orca orchestration reply`, where the send succeeded and nothing in the turn needs the owner, no decision, failure, blocker or material risk; a reply that says anything takes its usual form. The backpack's coordinator footer hook lets the bare marker through on any turn, so a bot posts nothing for a notice. Rule notices that need no action reach a bot as one digest when a batch of the owner's decisions closes, never one message per rule; a rule a bot must act on at once still goes at once.
- **Cards.** A question for the owner is an Orca item with buttons, so it reaches the owner's Needs you list, beside the reply block; the owning bot comments the answer on the item and closes it, wherever the answer came from.

[Back to contents](#contents)

### 4.13 Delegating keeps the delegator accountable

Whoever passes work down, to another bot or to a subagent, stays accountable for it.

- **Say the expected result** in the handoff.
- **Check the return against that expectation in ordinary use:** open the relevant screen, or read the actual data or file. A receipt, a commit or an install line is not evidence that the work is done, and delegated work is never reported as done on the delegate's word alone.
- **Settle a discrepancy:** correct it, or send it back to its maker; if it cannot be resolved, put it to the owner.
- **A reporting mode that sends only problems does not waive the check,** because the check is what brings the problems to light.
- **A store may define a recorded delivery receipt** for an install, with the explicit cases that still call for a read-back in ordinary use; that binding and its cases stay in the store's bootstrap file ([4.11](#411-a-stores-own-instance)), and its fields are those of [4.16](#416-install-on-landing).

[Back to contents](#contents)

### 4.14 Holds and guards carry through

- **A hold given in chat** goes into every automation prompt it affects.
- **A tidy never removes an authority or guard line,** from a bootstrap file, a soul, a package or a prompt.
- **A run's brief carries its grant window's exclusions word for word.**
- **Whoever passes work on carries every applicable hold, guard, approval boundary and authority limit.** The recipient, another bot or a subagent, inherits the constraints and never a broader grant.
- **Unattended work lands only what its window's grant permits,** commits and pushes included, under the repository's publication rule; anything outward-facing stays a draft until the authorisation it needs is given.
- **The authoritative grant or hold stays in its owning record,** never in this skill; the brief points to it or quotes it.

[Back to contents](#contents)

### 4.15 Tidy what the run made

- **When the run ends, clear what it created,** before it reports: its session scratchpad, temporary folders and any other scratch location; browser and app profiles, fixture servers' folders and test repositories; scratch clones, worktrees, dependency installs, builds and caches; and screenshots or outputs already filed elsewhere. Never wait for a restart.
- **Record every temporary path as the run creates it,** so that it removes exactly those paths: an exact path, never a pattern.
- **Move what is worth keeping first** to its declared durable home, and keep only what a report links to: deliverables, evidence reported to someone, and linked evidence generally, each placed properly before its scratch copy goes.
- **Push or hand on unpushed work first.** A scratch clone or worktree holding unpushed work has it pushed or handed on, with the handover recorded, and only then is removed; patches of unsaved work go to their durable home.
- **Remove only the run's own paths.** Respect a repository's worktree and cleanup guards, and never override a retention requirement or a live-case preservation rule: case material is never deleted while proceedings are live.
- **At the end of every working session,** check the bot's own scratch location and leave nothing in it older than its live runs.
- **Resolve every physical destination through the local environment's declared bindings.** This skill invents no source store or filesystem destination, and a store's own exceptions, such as an install receipt it keeps, stay in its bootstrap file.

[Back to contents](#contents)

### 4.16 Install on landing

The bot that builds an app owns its delivery: when it lands a change, it installs it. There is no install window and no later batch.

- **Landing is complete only when the installer has delivered the change** to the owner's working machine; the owner's other machines follow through their housekeeper.
- **The installer, not the builder, writes one delivery receipt per delivery.** It records the source head, the built head, the staged head, the installed head, the head the running app reports from its own build stamp, the channel and lane, whether the delivery completed, and any failure with its step and message.
- **The receipt is the check.** It is taken from real state, including the running app's own stamp, so it proves the change is running without a manual check. A hand read-back under [4.13](#413-delegating-keeps-the-delegator-accountable) is made only on a mismatch or failure, for legal text, figures or private data, after a change to the receipt code, and at random.
- **The store's bootstrap file binds the installer,** its receipt file and its machines ([4.11](#411-a-stores-own-instance)).

[Back to contents](#contents)

## 5. Reference

### 5.1 Orca commands and flags

Read from Orca 1.4.284 on 2 December 2026, for [4.12](#412-on-orca). These are the literal forms the rules there refer to; Orca's bots are in beta and these may change from release to release.

- **Fresh Home Chat:** `orca bot new-chat`, run from the Home Chat; it ends that conversation, which stays in history, and starts a new Home Chat that reads `SOUL.md` and `MEMORY.md` again.
- **Mail to a bot:** `orca orchestration send --to bot:<name>`, with a type of handoff, question or status; the answer goes by `orca orchestration reply`.
- **A mail that starts a new chat:** sent with `--chat new`.
- **Where an automation's run happens, and where its result goes:** `--runs-in` chooses where a run happens and `--results-to` where its result goes.
- **A timed nudge:** `orca automations` with `--once --by <ISO time>`; `--once` with a cron schedule fails.
- **A run on an event:** `--on "<source>.<event>"` starts a run each time a Slack, GitHub, Linear, Gmail or Calendar event happens, in place of a schedule.
- **Nothing to report:** the marker `NO_REPLY`, which Orca takes as nothing to report.

[Back to contents](#contents)
