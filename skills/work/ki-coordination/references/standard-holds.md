---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-03T01:08:26Z
ki-status: in force
---

# Coordinating-work standard: holds

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Putting work on hold](#41-putting-work-on-hold)
  - [4.2 Standing a seat down](#42-standing-a-seat-down)

## 1. Introduction

This file holds draining, the paused hold, Snoozing and release, and standing a seat down. It extends [the core](standard-coordination.md). The sources behind its rules are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

How work goes on hold, drains into it, rests Snoozing or idle, and is released, and how the seat that holds it stands down and comes back.

### 2.1 In scope

- Agreeing a hold, and the first steps.
- The drain: wrapping up, committing, tidying, parking and the Stop report.
- Work that cannot drain, and a drain without a hold.
- Territory holds.
- Snoozing and the idle hold.
- Paused work, urgent work and release.
- Standing a seat down, focus mode and background only.

[Back to contents](#contents)

### 2.2 Out of scope

- The states and moves and the banner: [the core](standard-coordination.md).
- The Stop's reply structure and template: [reply format and banner](standard-report-forms.md).
- Tidying a package before a hold: `ki-work-package`'s [work-package standard](../../ki-work-package/references/standard-work-package.md).
- Urgent work sent to the owner: [messages and surfaces](standard-messages.md).
- The roster's fields for a stood-down seat: the Cairn store's contract.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Hold** | On hold, the Work Process note's state, for one of its two reasons: paused, or more expected, which this standard calls Snoozing. **Standard:** this one, [4.1](#41-putting-work-on-hold) |
| **Drain** | The activity into a hold, never a state: wrapping up, committing, tidying, parking and the Stop. **Standard:** this one, [4.1](#41-putting-work-on-hold) |
| **Idle hold** | A Snoozing hold a worker sets on its own work, the only hold it may set itself, and only while all five conditions of the idle hold are met. **Standard:** this one, [4.1](#41-putting-work-on-hold) |
| **Release** | The move out of a hold to Handoff to worker, by `resume`, the release condition being met or, while Snoozing, a new line or new work. **Standard:** this one, [4.1](#41-putting-work-on-hold) |
| **Stand-down** | An actor's rest, set on its roster entry, independent of its package's hold: indefinite, with no fixed return, or timed. **Standard:** this one, [4.2](#42-standing-a-seat-down) |
| **Focus mode** | A spell in which only a pilot group of seats keeps working and every other seat takes a break. **Standard:** this one, [4.2](#42-standing-a-seat-down) |
| **Background only** | The quiet form short of a stand-down: the seat keeps working and the owner does not hear from it for a while. **Standard:** this one, [4.2](#42-standing-a-seat-down) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 Putting work on hold

On hold is the Work Process note's state, with its two reasons: paused, and more expected, which this standard calls Snoozing. Drain is the activity into a hold, never a state.

- A hold is agreed only from With supervisor: the owner says `pause` or `done for now`, and a coordinator may propose one in its send. The one exception is the idle hold below, which the worker sets itself.
- A hold serves a move between hosts, closes work for a period or rests it between waves. Whichever it serves, every hold, paused, Snoozing or idle, parks the work under `ki-work-package`'s [parking](../../ki-work-package/references/standard-work-package.md#parking), so none of it stays in hand. Two things alone set the holds apart: a Snoozing hold keeps its inbox watcher, and a paused hold stays closed to whatever arrives. A hold never says which host the work comes back up on.
- A conversational session's ad hoc work goes On hold through an update of the state in its `_index.md`, with no Stop.

**First steps.** Read first any message with `ki-priority: high`, or an older one with an `IMPORTANT` first line, in a meeting the session sits in, cancel every wake this session holds, the watcher included, and report whether anything is still running, queued or scheduled. Work going Snoozing re-arms the watcher once the snooze lands.

**The drain**, in order:

- **Wrapping up:** leave nothing running or queued. Let each agent that will finish within about 15 minutes finish. Stop each other agent at a safe point, recording where it stopped and how to restart it on the record its work goes back to, with its brief kept open in its run packet. Finish small open items where possible, through a run if needed. Start no new work once the drain begins. Reuse, retain or release every settled Orca worker the work started, under [Closing out Orca workers](standard-mark.md#44-closing-out-orca-workers).
- **Committing:** in every repository the coordinator or its agents touched, commit your own work by explicit path under the repository's gate and `ki-git`. Pull fast-forward only into a clean checkout, under [Committing the package](standard-coordination.md#481-committing-the-package), and push under [Pushing beneath other sessions](standard-sync.md#42-pushing-beneath-other-sessions): stacked commits go with your own and stay out of the report. Never use `--no-verify` or force-push. Name another session's uncommitted file in `## Left over` and leave it alone.
- **Tidy first:** before any hold, paused, Snoozing or idle, the package keeps nothing already dealt with, under the `ki-work-package` [tidy before a hold](../../ki-work-package/references/standard-work-package.md#410-the-tidy). The rubric fails a held package that still does.
- **Parking:**
  - strike the mark under [The mark](standard-mark.md#41-the-mark), delete each change document whose work has landed under the [decisions life cycle](standard-decisions.md#413-decisions-life-cycle) and prune the package;
  - for every hold, paused, Snoozing or idle, which parks that part of the work tree, one package or a branch of packages: put its remaining work back onto the roadmaps of the repositories it belongs to as high-level items, never as detailed steps, Git keeping the detail; make each open query an open question on its record, with its tag, one line of context and its recommended option; then close the package, or prune it to a pointer holding nothing live, under `ki-work-package`'s [parking](../../ki-work-package/references/standard-work-package.md#parking);
  - carry every held item, parked item and waiting-on item onto its record, with its release condition where it has one, so nothing outstanding is left only in the session or the package;
  - name those records in `_index.md`'s `ki-records`, leaving Now and Held with nothing live;
  - copy onto the record it belongs to anything its agent host or an open run packet keeps that is needed to resume;
  - set `_index.md`'s state fields to `ki-state: on-hold`, with `ki-hold.reason` (`paused`, or `more-expected` for Snoozing), `ki-hold.release` in words, and `ki-since`;
  - commit with the subject `docs(work): <id> hold, paused` or `docs(work): <id> hold, snoozing`, and push. Make no baseline or empty commit.
- **Report:** the Stop, trigger T3 in the [coordinator reply format](standard-report-forms.md#412-triggers), is the send that announces the hold, and nothing else is said.
  - Form line `**Stop at <local time> · mark <local time>**`, under the [report heading](standard-report-forms.md#42-banner-detail); the state shows only in the banner heading.
  - Sections `## Done`, one line per repository; `## In Progress`, holding Left over, another session's uncommitted file, or `Nothing`; and `## Queries`, holding the parked tags, on their records, one line each, with no **Context**, **Query**, **Options** or reply block.
  - The On hold or Snoozing banner, listing nothing waiting under [Banner](standard-coordination.md#46-banner): counts `⏸️ drained · 🅿️ <n> queries parked`, or `💤 waiting for a message · 🅿️ <n> queries parked`; items only `🅿️` parked and the release under the hold's own glyph, `⏸️` or `💤`.
  - The thread line is the last line; no send or resume prompt follows. Nothing about pushes appears beyond a failure.

**Other cases:**

- **Cannot drain:** work with unpushable changes, or a run that must not be stopped, stays With worker, blocked. Its report says in one line what is blocking and ends with its thread line.
- **Drain without hold:** `drain` alone stops launching while the work stays With worker. When everything has finished, the report's `## Done` carries `DRAINED`, or `NOT DRAINED` with what remains. Any explicit drain check, such as "are we drained?", puts its result in `## Done` the same way. The thread line stays last.
- **Territory hold:** the owner issues it through the State of play. Every piece of Project work goes on hold first and the State of play last. The State of play's Now and Held name the work that restarts when the hold lifts and the work that stays on hold. A territory that is active but takes only ways-of-working rollouts is not on hold but [rollout-only](standard-territory.md#rollout-only), and its summit never carries both.
- **Snoozing:** a hold that waits for more to come, `💤 Snoozing (on hold)`. It replaces the more-expected hold and the listening hold.
  - The owner asks in words such as `snooze`, "hold on snooze waiting for a message" or "done for now, more to come". Regular work rests Snoozing between occurrences, and a Project may rest Snoozing between waves; either way its work is parked on the roadmaps meanwhile, and only the watcher stays.
  - Log the request in the change document it belongs to and drain as above. Once the snooze lands, re-arm the one watcher and set `ki-listening-status: on`, and `ki-listening-enabled: true` where the owner asked it to wait for a message.
  - `ki-hold.release` reads `a message arrives, or resume`.
  - Banner, under the [one table of states](standard-coordination.md#46-banner): heading `### 💤 Snoozing (on hold) · at <time>`; counts `💤 waiting for a message · 🅿️ <n> queries parked`, never `drained`, because the coordinator still listens; items `🅿️` parked and ``💤 a message arrives, or `resume` ``; then the listening line only while the session is in a meeting.
  - New work arriving, or a new message in a meeting it sits in, releases it under **Release** and the coordinator acts on it.
  - "stop the wake" or "stop listening" sets `ki-listening-status: off`. The work stays Snoozing until `resume`, or a line its State of play handles under [acting for idle work](standard-territory.md#411-territory-work).
  - Once the session closes, the State of play acts for the snoozing package on its lines alone.
- **Idle:** a worker may put its own work into Snoozing by itself, the idle hold, and into no other hold.
  - It may go idle only while all five hold: no run running or queued; nothing in handoff to a target; nothing received and not yet taken; no open query with the owner in a change document's Open section, parked queries allowed; every repository the work touched committed and pushed. Any query with the owner keeps the work With supervisor.
  - The package is tidied and parked first, as for any hold, its remaining work going back onto the roadmaps, but idle needs no drain and no Stop. Set `ki-state: on-hold`, `hold.reason: more-expected`, `hold.set_by: worker`, `hold.release: a message arrives, or resume` and `ki-since`; commit `docs(work): <id> hold, idle`; say so in one line.
  - The banner is Snoozing's, with the heading `### 💤 Snoozing (on hold) · idle · at <time>`. It listens only while `ki-listening-enabled` is true.
  - A line arriving on a listening idle coordinator is received at once, moving the work straight to With worker, not Handoff to worker, because the worker is already there.
  - The owner's `pause`, `done for now` or `snooze` turns an idle hold into the owner's form, `hold.set_by: owner`. A hold with no `set_by` was set by the owner.
- **Paused work and urgent work:** a paused hold stays closed to whatever arrives. Work sent to it waits on its roadmap as a high-level item, since a parked package holds nothing live. The node above, acting for the held work under [acting for idle work](standard-territory.md#411-territory-work), puts anything that will not wait to the owner as a `resume` query in the Open section of its own change document for that work; the package stays paused until the owner answers. A sender with genuinely urgent work sends it to the owner under [Urgent work](standard-messages.md#messages-between-work), not into the paused package.
- **Release:** `resume`, the release condition being met, or, while Snoozing, a new line or new work, moves the work to Handoff to worker. The coordinator re-reads the package, pulls the parked work's records named in `ki-records` back into the package as change documents, takes their parked queries back up as open, and starts from there. `finish` moves the work to Finished. A paused hold older than 31 days is flagged in the views.
  - A stood-down seat comes back only on the owner's word. When a timed return falls due, the guardian nudges the owner about every hour until the owner restarts the seat or gives a new return time. A seat is never restarted automatically: a due return is a reminder, not a release.

[Back to contents](#contents)

### 4.2 Standing a seat down

A hold rests a package; a stand-down rests the actor seated at it. The two are independent, each recorded in its own place, though often aligned, under `ki-work-package`'s [state](../../ki-work-package/references/standard-work-package.md#45-the-state). A seat stands down to protect the owner's focus, so that work which is not the priority does not pull the owner into switching tasks; its package stays, with its follow-ups and due dates in view.

- **Standing down:** the seat drains its runs, commits and pushes its own work and tidies its package, as [Putting work on hold](#41-putting-work-on-hold) sets, marks its own roster entry stood down, then gives its Stop. Its session is ended only after the Stop, by the owner or the guardian. It comes back as a fresh session opened from its package's opener, which clears the roster mark as its first step, and only as **Release** in 4.1 sets.
- **The roster mark** is `ki-presence: stood-down`, with `ki-presence-until` and `ki-presence-said` for a timed return, as the Cairn store's roster holds under STANDDOWN-FIELD a. An indefinite stand-down means no fixed return; it says nothing about how much the work matters.
- **The guardian is never stood down:** the root's coordinator stays the owner's main conduit. When a stood-down seat's package has a deadline coming up, the guardian tells the owner, who decides whether the seat comes back.
- **Focus mode:** a pilot group keeps working, today Cairn, Personal and Knowledge Islands, and changes are tried there before they spread; every other seat takes a break. The group is not fixed.
- **Background only:** the quiet form short of a stand-down. The seat does its agreed work first, then any high-confidence, low-hanging fruit, and the owner does not hear from it for a while; its news reaches the owner only as **Quiet news** in [Work between packages](standard-messages.md#43-work-between-packages) sets. Whether it is working or waiting shows as before, and the background-only instruction shows beside that in a field of its own, `ki-attention: background-only`, since `ki-presence` stays for stood-down alone. A timed instruction adds `ki-attention-until`, an ISO instant with its zone, and `ki-attention-said`, what the owner asked for in plain words, not the owner's own words. The field is left out when it is not set and never holds a `normal` value; its lasting home is the Cairn store's roster.

[Back to contents](#contents)
