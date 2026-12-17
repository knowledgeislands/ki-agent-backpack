---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-09T00:12:48Z
ki-status: in force
---

# Coordinating-work standard: draining and resting

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Draining and resting a session](#41-draining-and-resting-a-session)
  - [4.2 Standing a seat down](#42-standing-a-seat-down)
- [5. Reference](#5-reference)
  - [5.1 Background-only fields](#51-background-only-fields)

## 1. Introduction

This file holds draining, a session's rest and standing a seat down. It extends [the core](standard-coordination.md). The sources behind its rules are in [the sources file](sources.md).

It says how a coordinator stops work cleanly and how a seat rests. Draining is the wrapping up before a handoff, a stand-down or a session's end: nothing is left running or queued, the session's own work is committed, and the package is current, so whoever picks the work up finds it as it really stands. A session's rest is the lighter case, a coordinator simply waiting for a message, and it moves nothing in the package. A stand-down rests the actor seated at a package, to protect the owner's focus, and the seat returns only on the owner's word. In none of these is a package put on hold. Nothing is set aside, as the owner decided on 5 December 2026 (SETASIDE-NONE a): a package is never put on hold, and none of these moves sets work aside.

[Back to contents](#contents)

## 2. Scope

How a coordinator drains its work, how a session rests and comes back, and how a seat stands down and returns.

### 2.1 In scope

- Draining: wrapping up, committing and the drain check.
- A session's rest, waiting for a message.
- Standing a seat down, focus mode and background only.

[Back to contents](#contents)

### 2.2 Out of scope

- The states and moves and the banner: [the core](standard-coordination.md).
- The Stop's reply structure and template, now the report that closes Finished work: [reply format and banner](standard-report-forms.md).
- Tidying a package: `ki-work-package`'s [work-package standard](../../ki-work-package/references/standard-work-package.md).
- Urgent work sent to the owner: [messages and surfaces](standard-messages.md).
- The roster's fields for a stood-down seat: the Cairn store's contract.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Drain** | The activity of wrapping up before a handoff, a stand-down or the end of a session, never a state: leave nothing running or queued, commit and report. **Standard:** this one, [4.1](#41-draining-and-resting-a-session) |
| **Session rest** | A coordinator session that simply stops and waits for a message. It holds no package: the package's state, changes and Held stay as they are, and nothing is parked or set aside. **Standard:** this one, [4.1](#41-draining-and-resting-a-session) |
| **Stand-down** | An actor's rest, set on its roster entry: indefinite, with no fixed return, or timed. **Standard:** this one, [4.2](#42-standing-a-seat-down) |
| **Focus mode** | A spell in which only a pilot group of seats keeps working and every other seat takes a break. **Standard:** this one, [4.2](#42-standing-a-seat-down) |
| **Background only** | The quiet form short of a stand-down: the seat keeps working and the owner does not hear from it for a while. **Standard:** this one, [4.2](#42-standing-a-seat-down) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 Draining and resting a session

Drain is the activity before a handoff, a stand-down or a session's end, never a state. There is no package hold: a package's state follows where its work lies, each open change stays open and says what it waits on, and each open question stays in its change document's Open section until it is answered, withdrawn, or cancelled with its change, under `ki-work-package`'s [no setting aside](../../ki-work-package/references/standard-work-package.md#no-setting-aside).

**First steps.** Read first any message with `ki-priority: high`, or an older one with an `IMPORTANT` first line, in a meeting the session sits in, cancel every wake this session holds, the watcher included, and report whether anything is still running, queued or scheduled.

**The drain**, in order:

- **Wrapping up:** leave nothing running or queued. Let each agent that will finish within about 15 minutes finish. Stop each other agent at a safe point, recording where it stopped and how to restart it in the change document its work belongs to, with its brief kept open in its run packet. Finish small open items where possible, through a run if needed. Start no new work once the drain begins. Reuse, retain or release every settled Orca worker the work started, under [Closing out Orca workers](standard-mark.md#44-closing-out-orca-workers).
- **Committing:** in every repository the coordinator or its agents touched, commit your own work by explicit path under the repository's gate and [`ki-git`](../../../repository/ki-git/SKILL.md).
  - Pull fast-forward only into a clean checkout, under [Committing the package](standard-coordination.md#481-committing-the-package), and push under [Pushing beneath other sessions](standard-sync.md#42-pushing-beneath-other-sessions): stacked commits go with your own and stay out of the report.
  - Never use `--no-verify` or force-push.
  - Name another session's uncommitted file in `## Left over` and leave it alone.
- **Keeping the package current:** tidy it under the `ki-work-package` [tidy](../../ki-work-package/references/standard-work-package.md#410-the-tidy), and strike the mark where the owner asked for one.
  - Leave every open change open in the package, its open questions in the change document's Open section, none moved to a roadmap record or marked parked, and none dropped to make the package look tidy: a change goes only when it is done or the owner cancels it.
  - Carry what is waiting in `_index.md`'s Held, each line naming the open change that waits and what it waits on.
  - Copy into the change document it belongs to anything its agent host or an open run packet keeps that is needed to resume.

**Other cases:**

- **Cannot drain:** work with unpushable changes, or a run that must not be stopped, stays With worker, blocked. Its report says in one line what is blocking and ends with its thread line.
- **A drain on its own:** `drain` stops launching while the work stays With worker. When everything has finished, the report's `## Done` carries `DRAINED`, or `NOT DRAINED` with what remains. Any explicit drain check, such as "are we drained?", puts its result in `## Done` the same way. The thread line stays last.
- **Territory work:** the owner asks the territory's State of play to drain, and it drains the packages it holds first and asks every other keyholder to drain its own; it never writes another keyholder's package, and sets no state.

**A session rest.** A coordinator may simply stop and wait for a message, as when the owner says "wait for a message", or when it has nothing left to run and an answer is awaited.

- **What it is:** a rest of the session alone. The package stays in the state its work lies in, nothing is committed for the rest, `ki-state` and Held do not change, and no package is on hold.
- **What stays armed:** the inbox watcher, only where the owner asked the session to listen under [Listening](standard-listening.md); otherwise nothing is armed. `ki-listening-status: on` while it is armed and `off` otherwise, as at any arm or stop.
- **How it shows:** the rest is the coordinator's own session state, not a package field, so `ki work banner` does not draw it. The coordinator writes it in its reply's mode lines, `💤 waiting for a message`, below the state, counts and items, which are the work's own and unchanged, under [Banner detail](standard-report-forms.md#42-banner-detail). No Stop is given for it. It is not the quiet seat's line, `💤 waiting for work`, which the package's state shows, With worker with no work in hand, under [States and moves](standard-coordination.md#45-states-and-moves).
- **Ending it:** a new message, new work arriving or `resume` ends the rest and the coordinator acts on it. The work was never moved, so nothing is released. "Stop the wake" or "stop listening" sets `ki-listening-status: off`; the session stays at rest until the owner's next word.
- **Once the session closes,** the State of play acts for the package on its lines alone, under [acting for idle work](standard-territory.md#411-territory-work).

**Release of a stood-down seat.** A stood-down seat comes back only on the owner's word. When a timed return falls due, the guardian nudges the owner about every hour until the owner restarts the seat or gives a new return time. A seat is never restarted automatically: a due return is a reminder, not a release.

[Back to contents](#contents)

### 4.2 Standing a seat down

A stand-down rests the actor seated at a package, not the package, which stays in the state its work lies in under `ki-work-package`'s [state](../../ki-work-package/references/standard-work-package.md#45-the-state), and nothing is pulled while it stands. A seat stands down to protect the owner's focus, so that work which is not the priority does not pull the owner into switching tasks; its package stays, with its follow-ups and due dates in view.

- **Standing down:** the seat drains its runs, commits and pushes its own work and tidies its package, as [Draining and resting a session](#41-draining-and-resting-a-session) sets, marks its own roster entry stood down, then says so in one line. Its session is ended only after that, by the owner or the guardian. It comes back as a fresh session opened from its package's opener, which clears the roster mark as its first step, and only on the owner's word, under **Release of a stood-down seat** in 4.1.
- **The roster mark** is `ki-presence: stood-down`, with `ki-presence-until` and `ki-presence-said` for a timed return, as the Cairn store's roster holds under STANDDOWN-FIELD a. An indefinite stand-down means no fixed return; it says nothing about how much the work matters.
- **The guardian is never stood down:** the root's coordinator stays the owner's main conduit. When a stood-down seat's package has a deadline coming up, the guardian tells the owner, who decides whether the seat comes back.
- **Focus mode:** a pilot group keeps working, today Cairn, Personal and Knowledge Islands, and changes are tried there before they spread; every other seat takes a break. The group is not fixed.
- **Background only:** the quiet form short of a stand-down. The seat does its agreed work first, then any high-confidence, low-hanging fruit, and the owner does not hear from it for a while; its news reaches the owner only as **Quiet news** in [Work between packages](standard-messages.md#43-work-between-packages) sets. Whether it is working or waiting shows as before, and the background-only instruction shows beside that in a roster field of its own, since `ki-presence` stays for stood-down alone; the fields are in [5.1](#51-background-only-fields). The field is left out when it is not set and never holds a `normal` value; its lasting home is the Cairn store's roster. An area in maintenance, or in an unattended window, already runs its agents in the background under `standard-territory.md`'s [Area kinds](standard-territory.md#area-kinds), which sets attention by its kind, and writes no field for it.

[Back to contents](#contents)

## 5. Reference

Precise detail the rules in section 4 point to. It adds no rule.

### 5.1 Background-only fields

The background-only instruction is `ki-attention: background-only`. A timed instruction adds `ki-attention-until`, an ISO instant with its zone, and `ki-attention-said`, what the owner asked for in plain words, not the owner's own words.

[Back to contents](#contents)
