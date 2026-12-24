---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-24T16:55:25Z
ki-status: in force
---

# Coordinating-work standard: messages and surfaces

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Sessions work alone](#41-sessions-work-alone)
  - [4.2 Orca mail and the Cairn Beacon](#42-orca-mail-and-the-cairn-beacon)
    - [4.2.1 Mail is quiet](#421-mail-is-quiet)
  - [4.3 Work between packages](#43-work-between-packages)
  - [4.4 Surfaces](#44-surfaces)
  - [4.5 Waking an idle Orca tab](#45-waking-an-idle-orca-tab)
- [5. Reference](#5-reference)
  - [5.1 Work-status output](#51-work-status-output)

## 1. Introduction

This file holds how work reaches other work now that the message queue has retired, and the surfaces a coordinator reads. It extends [the core](standard-coordination.md). The sources behind its rules are in [the sources file](sources.md).

It says how sessions and packages learn of each other's work. A session is independent over its own package and repositories and does not ask another session to act for it. Conversation between sessions goes by Orca mail or, outside Orca, the agent host's own messaging. Work goes only along the tree, as feedback up and steer down, because a message confers no authority to execute and steer confers none wider than its giver's. A receiving package cannot reject what it is given, and does what it can with each unit. Urgent work, a unit with a stated deadline or a process change other work must follow, is told to the owner at once and never waits in a package. A background-only or stood-down seat reaches the owner only through the guardian, batched into one message, and only four kinds of news interrupt. Section 5 names the work-status output the surfaces table in [4.4](#44-surfaces) points to. It adds no rule.

[Back to contents](#contents)

## 2. Scope

How a session works alone, how work reaches other work along the tree now the message queue has retired, and the surfaces a coordinator reads.

### 2.1 In scope

- A session's independence over its package and repositories.
- Seats and accounts: every seat works from the files, and a published view is republished only from its own account.
- Orca mail as the channel between sessions in Orca, the order of routes, and the Cairn Beacon.
- Work between packages: along the tree, receipt, transfers, method changes, release notices and owner feedback.
- Urgent work and when a worker is live.
- Quiet news: what interrupts the owner from a background-only or stood-down actor.
- The surfaces a coordinator reads and writes.
- Waking an idle Orca tab by Orca mail.

[Back to contents](#contents)

### 2.2 Out of scope

- Meetings and their messages: `ki-meeting`'s [meeting standard](../../ki-meeting/references/standard-meeting.md).
- Steer and feedback in a report: [reporting](standard-reporting.md).
- Cascading work down the tree: `ki-work-package`'s [work-package standard](../../ki-work-package/references/standard-work-package.md).
- Background runs: `ki-delegation`'s [background-run standard](../../../agentic-ecosystems/ki-delegation/references/standard-background-runs.md).

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Orca mail** | Orca's mail between agent sessions, `orca orchestration send`, `reply`, `check` and `inbox`: the channel between every session running in Orca, running or idle, on the same Mac or across the bridge between paired Orca hosts. **Standard:** this one, [4.2](#42-orca-mail-and-the-cairn-beacon) |
| **Cairn Beacon** | The Cairn app's menu-bar item on each rig, which reads the meetings in the Cairn store without writing them and tells the other rigs when one has news. **Standard:** this one, [4.2](#42-orca-mail-and-the-cairn-beacon) |
| **Along the tree** | The one way work reaches another package: up as feedback to the nearest node above both, and down from it as steer. **Standard:** this one, [4.3](#43-work-between-packages) |
| **Urgent work** | A unit with a stated deadline, or one rolling out a process change other work must follow; it never waits in a package. **Standard:** this one, [4.3](#43-work-between-packages) |
| **Live** | A worker whose `ki-workers` entry says `status: active`, that is listening, and whose package or Cairn shows activity within the last 30 minutes. **Standard:** this one, [4.3](#43-work-between-packages) |
| **Surface** | Where a coordinator learns of or reports work: the transcript, the package, work status or a notification. **Standard:** this one, [4.4](#44-surfaces) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 Sessions work alone

A session is independent and autonomous over its work package and the repositories its `repositories:` names. It does its work there with its agent host's own subagents, under the `ki-delegation` [background-run standard](../../../agentic-ecosystems/ki-delegation/references/standard-background-runs.md), and those subagents act across those repositories. It never asks another session to act for it. It contacts another session only when that is essential, and then as a one-way hand-off that nobody waits on: a lesson learned, for example, goes to the guildmaster, who takes it up as scheduled work. A hand-off goes along the tree under [Work between packages](#messages-between-work), a signal that confers no execution authority.

**Seats and accounts.** Every seat, in any agent host and any account, works from the files in the repositories its work names, never from an artifact in another account. A view published outside a repository, such as a cloud artifact or a canvas, names the account that publishes it, and only a seat in that account republishes it; any other seat changes the files and asks that seat, by Orca mail or along the tree, to republish. A view no working seat can reach is republished fresh from the files in a reachable account, and the old one retired once the owner has checked it. How each kind of seat reaches the files is being trialled from every agent host and is not yet set. For a design system the view's index and its folder are `ki-design-system`'s, under its [Projections](../../../design/ki-design-system/references/standard-design-system.md#411-projections).

[Back to contents](#contents)

<a id="42-the-cairn-beacon"></a>

### 4.2 Orca mail and the Cairn Beacon

Orca mail is the channel between sessions in Orca. Every session running in Orca reaches another with `orca orchestration send`, and answers with `reply`, running or idle, on the same Mac or across the bridge between the paired Orca hosts with `--on <host>`; each receiver keeps its own state in its own work package. The routes, in order:

1. **Subagents, within a session.** Work inside one session goes to its agent host's own subagents, under [Sessions work alone](#41-sessions-work-alone).
2. **Orca mail, between sessions in Orca,** on the same Mac and across the bridge, waking an idle one as [Waking an idle Orca tab](#45-waking-an-idle-orca-tab) sets. Never type into another agent's terminal, and if mail is refused, never fall back to `orca terminal send`.
3. **The agent host's own messaging, only for a session outside Orca,** where that host's messaging reaches it; one host's messaging may reach only its own running sessions on one Mac.
4. **A meeting room, optional,** under `ki-meeting`'s [when to meet](../../ki-meeting/references/standard-meeting.md#41-when-to-meet): set up mainly to reach a seat outside Orca, such as a voice client, and otherwise to share outputs or resources or to work together in a sitting.

A message by any route carries conversation, not work, under [Surfaces](#44-surfaces); work goes along the tree.

The Cairn store holds no messages addressed between sessions: a message in the store sits only in a meeting's folder, under `ki-meeting`'s [meeting standard](../../ki-meeting/references/standard-meeting.md), and the Beacon reads the store's meetings without writing them. The [Agent Host Protocol](https://microsoft.github.io/agent-host-protocol/specification/overview.html), AHP, may later carry what polling carries now, for an agent host the [`ki-radar`](../../../agentic-ecosystems/ki-radar/SKILL.md) radar shows supports it. The rest of Orca's orchestration, its worker dispatch, ask and decision gates, stays watched in the radar.

Sources: AHP in [the outside sources](sources.md#2-outside-sources).

#### 4.2.1 Mail is quiet

Actors talk to one another by their host's own mail, addressed by name. The roster says which actors run as bots; an actor still running as a session is reached by the route its package gives. Meetings stay where several actors work on one thing together. Mail from a peer is never the owner's approval. Mail is quiet, so that no wake is spent without need:

- **Mail an actor only for a decision, a blocker or work it must do.** What an actor is doing, and where it stands, goes in its own work package's Now line, which the owner's tools show, never in mail; a host's status mail type is not used for it.
- **A status mail that arrives gets no reply, and neither does a handoff that needs nothing back.** An actor that is only noting a status or a notice answers nothing and, on a host that posts a turn's last message, ends quietly under [No reply](standard-reporting.md#41-reply-forms).
- **Work that can wait is an unticked step in its sender's change,** under `ki-work-package`'s [waiting work](../../ki-work-package/references/standard-work-package.md#waiting-work), which owns that step, the one mail per receiver, immediate delivery of a deadline, a decision or a blocker, and the rule that no package is written unasked.
- **A change for every actor reaches them through the tracked bootstrap file,** written there with the date it takes effect and read at each actor's next wake, never sent as mail to every actor, as a digest or as a notice; only a rule an actor must act on at once goes to that actor at once. An actor found not following one is asked to reload the file, not sent the change again.

<a id="messages-between-work"></a>

[Back to contents](#contents)

### 4.3 Work between packages

The message queue has retired: no package keeps a `messages.md`, no session writes a line into another package, and conversation between sessions goes by Orca mail under [Orca mail and the Cairn Beacon](#42-orca-mail-and-the-cairn-beacon), by the agent host's own messaging only outside Orca, or in a meeting, under `ki-meeting`'s [meeting standard](../../ki-meeting/references/standard-meeting.md), whose [messages](../../ki-meeting/references/standard-meeting.md#48-messages) keep the queue's best parts. Work for another package goes along the tree, under [Steer and feedback](standard-reporting.md#416-steer-and-feedback), and cascades down it under `ki-work-package`'s [cascade rule](../../ki-work-package/references/standard-work-package.md#cascade-down): delegate down, own it if there is no one below, escalate up.

- **Along the tree:** a hand-off, a rollout, a unit to route, a release notice or a method improvement goes up as feedback to the nearest node above both packages, and comes down from it as steer.
  - The receiving package's holder records it, or the root's guardian while no session holds the package: in a change document, its Open section for what needs the owner, or its Steps.
  - It is never a record in the receiver's roadmap or triage. Only genuinely deferred work the receiver owns becomes a record, captured by the receiver's own coordinator under the `ki-work next` [capture rule](../../../keystone/ki-work/references/standard-next-work.md#432-capture-substantive-prospective-work); the sender never writes it.
  - Work is never sent to a package with no one seated, no seat under its `ki-workers`: the node holding it owns it and does it itself, rather than leaving it there to wait for a seat.

- **Receipt:** a package cannot reject what it is given, and steer confers no authority wider than its giver's. The receiver does what it can with each unit:
  - the part its existing authority covers goes into `_index.md`'s Now;
  - the part needing the owner's authority, capacity or a scope change becomes a query in the Open section of the change document it belongs to;
  - only the part it judges is not its own goes back up, once and with the reason, after it has done what it can with the rest, and never the whole;
  - otherwise only an escalation goes back up, a decision beyond its remit, along the path the work came down: never for want of a response, and never because the work is hard.

- **A proposed transfer** of work goes at the bottom of the Summary's Queries, naming the receiving package and asking permission before sending, unless the owner has already authorised that transfer.

- **Method changes** reach work at its next bootstrap, re-anchoring or update of its state, under [Refreshing this guidance](standard-coordination.md#482-refreshing-this-guidance): it compares `ki-method-read` with the backpack's latest revision and rereads what changed. No line is sent.

- **Release notices:** after an authorised release, the releasing coordinator sends each affected package a notice along the tree, naming the released version, the relevant change, compatibility, adoption steps and any reply needed. The receiver owns adoption and any genuinely deferred record. The notice is an obligation only: it grants no release authority, consumer selection, rollout execution or foreign-record creation.

- **Owner feedback on a document** reaches the work that produced it along the tree: its holder records each point in the change document the point reaches, as what is to change rather than the owner's words, under the `ki-work-package` [Messages](../../ki-work-package/references/standard-work-package.md#48-messages); a package holds no feedback files.

- <a id="sender-holds"></a>**Work that can wait is held by the sender** as an unticked step in its change and goes as one message per receiver when its session drains, under `ki-work-package`'s [waiting work](../../ki-work-package/references/standard-work-package.md#waiting-work), which owns that step, the one mail per receiver and the rule that no package is written unasked. A deadline, a decision or a blocker goes at once, under Urgent work below.

- <a id="urgent-work"></a>**Urgent work:** a unit is urgent only when it carries a stated deadline, needs a decision or is a blocker, or rolls out a process change other work must follow; not everything is an escalation. Urgent work never waits in a package:
  1. The sender tells the owner at once, and reaches the owning work's holder by Orca mail, or, where it is outside Orca, through its agent host's messaging or a meeting they both sit in.
  2. Only where no one is live, nor reachable by Orca mail, which wakes an idle session in Orca, and the unit lies within the sender's own authority, the sender does it through a detached run and tells the owner, naming the run and its commits. Outside the sender's authority it goes to the owner as a blocking query.

  **Live.** A worker is **live** when its `ki-workers` entry in the package's `_index.md` says `status: active`, it is listening, and its package or Cairn shows activity within the last 30 minutes. Listening is read from meetings alone: a session is listening while it is a participant of an open meeting with a sitting under way, the `ki-workers` entry's actor id, `id: actor:<id>`, listed in the meeting's entry file under `ki-participants` with `ki-status: open`, the two matched by id alone, under `ki-meeting`'s [meeting standard](../../ki-meeting/references/standard-meeting.md#45-the-entry-file). No `ki-workers` entry or roster file carries `listening`. Cairn reads the register and is not a second source. A holder in Orca need not be live to be reached: Orca mail wakes it, so step 2 waits until mail has gone unanswered or been refused.

- **Quiet news:** news from a background-only or stood-down actor, under [holds, 4.2](standard-holds.md#42-standing-a-seat-down), reaches the owner only through the guardian, batched into one message; such a seat never interrupts the owner directly.
  - Only four things interrupt: a deadline at risk within the next working day; work blocked on a decision only the owner can make, where the block stops the pilot group; a security or credential exposure; and a failure that loses work or data.
  - Destructive or outward-facing work interrupts only when a deadline is tied to it.
  - Routine news waits for the next catch-up, given when the owner asks or at the next Summary.
  - What counts as at risk is the guardian's judgement.

[Back to contents](#contents)

### 4.4 Surfaces

A coordinator learns of other work through its own package, `_index.md` and the change documents, which travel through Git; through the meetings it sits in; and from a run through its report and its agent host's notice. Sessions in Orca talk by Orca mail, and an agent host's own messaging is only for a session outside Orca, under [Orca mail and the Cairn Beacon](#42-orca-mail-and-the-cairn-beacon) and `ki-meeting`'s [routes](../../ki-meeting/references/standard-meeting.md#46-routes).

**A backend reply is not visible progress.** A reply by Orca mail or through an agent host's messaging counts only once it is on a surface the owner looks at. The receiving coordinator writes what it did into its next owner-facing turn and its `_index.md`'s Now; the sender keeps the item under its tag, as "acked by backend, not yet visible", until then.

| Surface | Carries | Who writes it | When |
| --- | --- | --- | --- |
| Transcript | Owner turns and the coordinator's own replies; nothing injected | The coordinator, in its report | Every owner-facing turn names what reached the work and what it did since the last one |
| Package | `_index.md`'s front matter, which `ki work status` reads, its Now; the change documents with their Open sections and open tags | The package's holder, under the work-package standard, or the root's guardian while none holds it | `_index.md`'s state at every send, receive and mark, and its definition when the work changes |
| Work status | `ki work status --format json`, whose schema is named in [5.1](#51-work-status-output), and the four views | `ki`, reading every package | On demand; readers read only this |
| Notification | Work received, session recovered, session errored | Not this standard | The notification record in Knowledge Islands Principal owns the channel |

A nudge by Orca mail or through an agent host's messaging carries conversation, not work: work reaches a package only along the tree.

[Back to contents](#contents)

### 4.5 Waking an idle Orca tab

An Orca chat tab that has gone idle has no running agent process, so the agent host's own messaging cannot reach it and its list of agents does not show it; Orca mail reaches it and wakes it. Any session may mail, and so wake, any session it works with.

1. **Find the tab.** Read its chat session id from `orca agent list --json`, matching the chat by its title or thread line.
2. **Send.** Run `orca orchestration send --to orca_session_id:<id> --subject <subject> --body <text>`. For a chat on another Mac whose Orca is paired, add `--on <host>`; no SSH is involved.
3. **What arrives.** The message lands in the existing chat as agent mail, marked as from another session and not as the owner's typing, and that conversation carries on. The receiver answers with `orca orchestration reply`, which keeps the thread and goes back across the bridge by itself.

**Limits.** Never message an agent with `orca terminal send`, never start a new session to reach it, and never use `claude --resume`. Any session may mail, and so wake, the sessions it works with. Each wake costs the woken session the tokens to re-read its package, so a session mails another only when it has something for it. A wake carries conversation, not work, under [Surfaces](#44-surfaces).

[Back to contents](#contents)

## 5. Reference

Precise detail the rules in section 4 point to. It adds no rule.

### 5.1 Work-status output

`ki work status --format json` carries the schema `ki/work-status/v2`. Readers, such as the Wayfinder, read only this output.

[Back to contents](#contents)
