---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-11T02:45:34Z
ki-status: in force
---

# Coordinating-work standard: unattended windows

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Away grants and scheduled wakes](#41-away-grants-and-scheduled-wakes)
  - [4.2 Unattended windows](#42-unattended-windows)
  - [4.3 Headless passes](#43-headless-passes)
  - [4.4 Usage-limit stops](#44-usage-limit-stops)
- [5. Reference](#5-reference)
  - [5.1 Keeping the machine awake](#51-keeping-the-machine-awake)
  - [5.2 Headless pass job settings](#52-headless-pass-job-settings)

## 1. Introduction

This file holds away grants, unattended windows, scheduled wakes, headless passes and usage-limit stops. It extends [the core](standard-coordination.md). The sources behind its rules are in [the sources file](sources.md).

It is about work that goes on while the owner is away. The owner grants an unattended window, a period for work to go on without them, and the grant is the only authority the window has. The rules run in this order:

1. **Away grants and scheduled wakes ([4.1](#41-away-grants-and-scheduled-wakes)).** What the grant records: its end, the work, the permitted actions, any records it lets the window pull and any item of the default deny list it lifts. A scheduled wake, which wakes the work on a timetable, needs its own request or the grant.
2. **Unattended windows ([4.2](#42-unattended-windows)).** The window from entry to return: the clock, entry, keeping the machine awake, the work the grant allows and how it is delivered in frozen waves, sync, questions put to the owner, expiry and the return report the owner reads on coming back.
3. **Headless passes ([4.3](#43-headless-passes)).** The durable wake: a machine scheduler starts one bounded coordinator turn, with no live session, for a work whose grant or standing decision names passes. A pass does only what that package already authorises.
4. **Usage-limit stops ([4.4](#44-usage-limit-stops)).** Who resumes a bot or run that a usage limit has stopped, and how it is reported until then.

Section 5 holds the machine settings the rules point to. It adds no rule.

[Back to contents](#contents)

## 2. Scope

Work that goes on without the owner: away grants, scheduled wakes, unattended windows, headless passes and usage-limit stops.

### 2.1 In scope

- Logging an away grant and the deny-list items it lifts.
- Scheduled wakes and their banner item.
- An unattended window from entry to return: clock, grant, keeping awake, progress, sync, questions, expiry and the return report.
- Headless passes: trigger, eligible work, what a pass may do, its authority, model budget, overlaps, unavailable capacity, record and stopping.
- A bot or run stopped by a usage limit: who resumes it, and how it is reported until then.

[Back to contents](#contents)

### 2.2 Out of scope

- Authority tiers, the unattended deny list and the questions rule for runs: the `ki-delegation` [background-run standard](../../../agentic-ecosystems/ki-delegation/references/standard-background-runs.md).
- Closing a frozen wave's records: `ki-work`'s [acceptance standard](../../../keystone/ki-work/references/standard-acceptance.md).
- The return report's shape: [reply format and banner](standard-report-forms.md).
- Draining: [holds](standard-holds.md).

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Away grant** | An explicitly granted unattended window, recorded in the Steps of the change document it works from as what is in force, with its end, work, permitted actions, exclusions, wake and stop words, any records it permits pulling and any deny-list item it lifts. **Standard:** this one, [4.1](#41-away-grants-and-scheduled-wakes) |
| **Scheduled wake** | A separately requested schedule that wakes the work, shown as a `⏰` banner item; it is a banner item, not a work state. **Standard:** this one, [4.1](#41-away-grants-and-scheduled-wakes) |
| **Unattended window** | An episode in With worker, not a state: a period the owner grants for work to go on without them, a mode on top of normal coordination. **Standard:** this one, [4.2](#42-unattended-windows) |
| **Wave** | One repository's set of records, frozen before delivery starts, that a window delivers in order; nothing joins or leaves it while it runs. **Standard:** this one, [4.2](#42-unattended-windows) |
| **Headless pass** | One bounded coordinator turn without a live session: a machine scheduler starts it, it reads one package, does only what that package already authorises, commits and exits. **Standard:** this one, [4.3](#43-headless-passes) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 Away grants and scheduled wakes

- **Away grants:** record an explicitly granted unattended window in the Steps of the change document the window works from, as what is in force, with:
  - its end time or return condition, as local time with its zone and as UTC;
  - the work, permitted actions, exclusions, and wake and stop words;
  - any records it permits pulling, each by its full record id;
  - any item of the `ki-delegation` [default deny list](../../../agentic-ecosystems/ki-delegation/references/standard-background-runs.md#466-unattended-deny-list) the grant lifts, within its [authority limits](../../../agentic-ecosystems/ki-delegation/references/standard-background-runs.md#46-authority-tiers).

  Leave decisions outside that scope open. The window then runs under [Unattended windows](#42-unattended-windows). An ordinary steering message does not cancel it, and an existing "while I am away" grant stays authority until its return condition.

- **Scheduled wakes:** a separately requested schedule needs an explicit request or away grant, and a `⏰` scheduled banner item naming its mechanism, observed next firing, session-only or durable lifetime, expiry and "stop the wake". Stop it at the window boundary or at a drain. It is a banner item, not a work state; its glyph is in the [table of glyphs](standard-coordination.md#46-banner).

[Back to contents](#contents)

### 4.2 Unattended windows

A window is an episode in With worker, not a state: a period the owner grants for work to go on without them. It is a mode on top of normal coordination: the watcher, reports and every other rule carry on through it.

- **Clock:** every window end is recorded as local time with its zone and as UTC. Where the owner's words are ambiguous, such as a clock time spoken across a clock change, take the earlier instant and say so in the read-back.

- **Grant:** recorded in the Steps under **Away grants**, naming any deny-list item it lifts; the grant is the window's authority, and a unit still needing a decision stays open. Force-push and `--no-verify` are never lifted.

- **Entry:** before the owner leaves:
  - unpack packed queries under the [split rule](standard-queries.md#45-query-review) and strike the mark;
  - write the plan into that change document's Steps: the units in order, each with its repository, authority, tier, what it waits on and its size, then the excluded units with their reasons; park, rather than plan, a unit whose authority still needs a decision;
  - record each repository's `origin/main` and local `main` revisions in the window's entry;
  - say, for each Mac, whether the owner has put it in unattended mode (APPLY-OPEN b), and name any open app that writes back state of its own; that app stays running until it can be asked to save its state before it is quit (DELIVER-RESTART a, the owner, 11 December 2026);
  - give an entry report that shows the plan and says how the session and its machine are kept awake, then start without confirmation.

- **Awake:** the window keeps the leading chat session alive and its machine awake. The command that does it, on macOS and elsewhere, is in [5.1](#51-keeping-the-machine-awake); it starts detached at entry. Release it at expiry, an explicit return or "stop the wake"; it ends with the session anyway. Where the machine cannot be kept awake, the entry report says so and the window promises less.

- **Banner:** while the window runs, the banner carries `- 🪟 until <end> · stop the wake`, its glyph from the [table of glyphs](standard-coordination.md#46-banner).

- **Progress:** within the grant, the coordinator plans already adopted, authorised Now or Next drafts until they are ready to pull and delivers eligible pulled records to awaiting review through their packages, in waves citing the grant; a pull needs the owner's yes under `ki-work-package`'s [pull](../../ki-work-package/references/standard-work-package.md#the-pull), given in advance by a grant that names the record or records it may pull; a pull the grant does not name waits for the owner's return.
  - The grant in its change document is the window's one authority record; no batch record is written.
  - Each wave covers one repository and is frozen before delivery starts: its exact records and order go into the change document's Steps, and nothing joins or leaves it while it runs. A finding raised during a wave is a candidate for a later wave.
  - Dependencies and the [owner queue](standard-coordination.md#44-coordinating-practices) cap hold. A wave ends no later than the window and cannot widen the grant.
  - Adoption, discretionary promotion, acceptance and pruning stay with the owner, except that a grant naming delivery closure for a frozen wave lets `ki-work accept` close that wave's records under its [recorded-grant rule](../../../keystone/ki-work/references/standard-acceptance.md#42-obtain-closure-authority), and the owner's [quick lane](../../../keystone/ki-work/references/standard-acceptance.md#421-the-quick-lane) lets the territory's governor accept the deliveries it covers.
  - Each unit keeps a compromise log in its entry in the wave's Steps: what was asked, what shipped and what was left. Where the unit is a row of a package's work document, the log lives on the row (DELIVER-LOG a): asked in Came from, shipped in Item and Stage, left in Feedback and follow-up, and the Steps entry points to it. A unit that cannot ship whole within the grant ships the nearest useful slice within the wave's frozen scope rather than nothing, and logs the rest as left.
  - Autonomous delivery of several records happens only inside a window; work outside a coordinating package that needs it opens a package and a window first.
  - New findings return as queries or, where the owner asked for findings, in the run packet's `findings/`, homed at receive in the change document they bear on. The receiving coordinator applies `ki-work next`'s [capture rule](../../../keystone/ki-work/references/standard-next-work.md#432-capture-substantive-prospective-work) at return. The window's progress rule does not authorise a background run to create new records.

- **Sync and conflicts:** sync runs under [Committing the package](standard-coordination.md#481-committing-the-package), and a pull that cannot fast-forward goes to the conflict run under [Pushing beneath other sessions](standard-sync.md#42-pushing-beneath-other-sessions), inside the window.

- **Questions:** a question to the owner during the window is asked in plain text in the chat, never through a blocking question prompt, and waits a couple of minutes at most.
  - Unanswered, it stays an open query for the return report, keeping its tag, Context, Query and Options. Nothing is done on its matter in either direction, and the other authorised work carries on.
  - Silence is never consent, and no default or recommended option stands in for the answer.
  - An answer arriving later in the window is an ordinary owner decision from then on, read back in its change document.
  - This follows the `ki-delegation` [questions rule](../../../agentic-ecosystems/ki-delegation/references/standard-background-runs.md#469-questions-in-a-window).

- **Expiry:** at the end, an explicit return or "stop the wake", stop launching, receive the runs that finish and report.

- **Return:** the return report is the [Summary](standard-report-forms.md#417-the-summary) since the window's mark, across the repositories the window touched:
  - this work's own units in detail, each with its compromise log;
  - other sessions' commits counted against the revisions recorded at entry;
  - each failure beside its unit;
  - a closing list of misses, such as usage-limit stops, missed processing and failed runs. The window promises only the authorised attempt: a trigger is never processed work.

  An optional [interactive pass](standard-queries.md#43-interactive-pass) follows. Strike the next mark only once the owner has seen the return report or finished the pass.

[Back to contents](#contents)

### 4.3 Headless passes

A headless pass is one bounded coordinator turn without a live session: a machine scheduler starts it, it reads one package, does only what that package already authorises, commits and exits. It is the durable wake a session-only schedule cannot give, since that fires only while the session is idle and dies with it. Rig, chezmoi and tools-ki own the job's design and install, under the `ki-delegation` [dotfiles and software](../../../agentic-ecosystems/ki-delegation/references/standard-background-runs.md#4610-dotfiles-and-software) rule; this standard sets what a pass may do and installs nothing. Doorbells and extra liveness fields stay deferred, and nothing here says the job has shipped.

- **Trigger:** the job is shell-only and spends no model time. For each work it watches it asks:
  - has the package or a meeting it sits in changed since the job's last stamp;
  - has one of the work's runs finished;
  - has a deadline the package records passed, such as a window's end, a change's release date or a dated next step?

  If none, it writes its stamp and exits; if one, it starts one pass for that work. How firings missed while a Mac slept are handled is in [5.2](#52-headless-pass-job-settings).

- **Which work:** only work that names passes: an open [unattended window](#42-unattended-windows) whose grant names headless passes, or a standing decision in one of the work's own change documents naming them and what they may do. Other work is stamped and left alone, its change waiting for the next attended wake. A pass never runs for Finished work.

- **What a pass may do:** exactly what the coordinator does at a wake, within the [turn budget](standard-coordination.md#43-coordinator-responsiveness):
  - read the package, its `_index.md`, the change documents in hand, every change document's Open section and every open finding;
  - take what has reached the work along the tree under [Work between packages](standard-messages.md#messages-between-work);
  - receive each finished run, copying its queries into the Open section of the change document each belongs to, recording its disposition and tidying under [Pruning the package](standard-mark.md#43-pruning-the-package);
  - start, on its agent host's own subagents, only the units the plan in the change document's Steps and the applied decisions already authorise;
  - record each move in the change document it acts under and in `_index.md`'s state, commit the package by explicit path and sync under [Committing the package](standard-coordination.md#481-committing-the-package).

  It asks no question and waits on no answer: whatever needs the owner becomes a query in the Open section of the change document it belongs to, and nothing is done on it in either direction. It never opens, releases or finishes work, accepts or prunes, adopts or promotes, answers its own queries, widens a grant, launches a unit the plan does not name, edits another package, or runs a command that may wait on a permission prompt.

- **Authority:** a pass has no authority of its own; it acts within the grant or decision that names it, under the `ki-delegation` [authority tiers](../../../agentic-ecosystems/ki-delegation/references/standard-background-runs.md#46-authority-tiers), [unattended deny list](../../../agentic-ecosystems/ki-delegation/references/standard-background-runs.md#466-unattended-deny-list) and [criticality test](../../../agentic-ecosystems/ki-delegation/references/standard-background-runs.md#467-criticality-test).
  - Its own tier is `push` at most: it commits the package and syncs fast-forward only, never forced and never with `--no-verify`, and hands a pull that cannot fast-forward to a conflict run.
  - A `release` or `prune` tier belongs only to a run it launches with its cited decision.
  - The confidential and connection-critical rules hold unchanged.
  - A pass that finds its grant expired does only the receive bookkeeping, copying queries and recording finished runs, and launches nothing.

- **Model budget:**
  - A pass runs on the coordination-purpose model [`ki-env-tokenomics`](../../../environment/ki-env-tokenomics/SKILL.md) recommends, `fast` or `standard` at low reasoning effort; the runs it launches take theirs under the `ki-delegation` [run-model rule](../../../agentic-ecosystems/ki-delegation/references/standard-background-runs.md#45-prompt-shape), Sonnet by default.
  - It spends model time only when the trigger found something new.
  - It keeps to the tool-call limit of a turn, and stops when the queue is acted on, at the job's wall-clock limit or at the turn limit, whichever is first; the limits are in [5.2](#52-headless-pass-job-settings).
  - What it has not reached waits for the next firing; it never retries within a firing.

- **Overlapping passes:** at most one pass per work at a time; the job holds a lock per work and stamps and skips a firing while that work's pass runs.
  - A pass never runs for work whose coordinator session is live. Until the job's liveness test is designed, a live coordinator stops the job for its work with "stop the wake".
  - Passes for different works run together only in different repositories; passes writing one repository are serialised under the [`ki-git`](../../../repository/ki-git/SKILL.md) write window.
  - Before writing, a pass re-reads any package file whose last commit is newer than its read, under the stale-edit rule, and keeps the other writer's change.

- **Unavailable capacity:**
  - When the model cannot be reached, through a usage limit, a provider outage or failed authentication, the pass exits without acting, writes the reason to the job's log and leaves its stamp unchanged, so the same trigger fires the next pass.
  - It retries only at the next scheduled firing and never backs off further.
  - A usage limit is no exception to [Usage-limit stops](#44-usage-limit-stops): the next firing is the job's ordinary schedule, not a retry built for the limit, and nothing adds or brings forward a firing to wait the limit out.
  - When its agent host has no worker capacity, the pass leaves the unit for its next pass under the `ki-delegation` [concurrency](../../../agentic-ecosystems/ki-delegation/references/standard-background-runs.md#49-concurrency) rules and does not wait.
  - Each stop is a miss the next attended report lists; a trigger is not processed work.

- **Report:** a pass sends nothing to the owner and writes no report.
  - Its record is the change document whose grant or decision names the passes: one dated entry per pass that moved anything, naming the lines acted on, runs received and units launched, in the commit that carries them. A pass that found nothing writes nothing.
  - The next attended Summary or return report carries what passes did since the mark under [the Summary](standard-report-forms.md#417-the-summary), with each miss beside its unit: usage-limit stops, skipped firings, passes that found a live session and failed runs.
  - While the job watches a work, the banner carries it as a `⏰` scheduled item under **Scheduled wakes**, naming the launchd job, its observed next firing, its durable lifetime, its expiry and "stop the wake".

- **Stopping:** "stop the wake" stops the job starting passes for that work, recorded in the Steps of the change document that named the passes and dropped from the banner. A drain stops it under [Draining and resting a session](standard-holds.md#41-draining-and-resting-a-session), and Finished removes it. A pass stops a run only when the owner has named it and said stop.

[Back to contents](#contents)

### 4.4 Usage-limit stops

A bot or run stopped by a usage limit is not restarted by the bot itself, and no bot builds its own retry loop for one. Resuming it belongs to account switching, under the Cairn apex's [Account switching (02)](https://github.com/krisb/ki-cairn-store/blob/e6677a92ff7d0a6bd5be0e1b8f83f12bf0f55918/work/cairn/cairn.summit/02-account-switching.change.md) (LIMIT-RETRY a, 3 December 2026). Until that resumes it, the stopped work is reported as stopped at the limit, naming what remains; in a [window](#42-unattended-windows) or a [headless pass](#43-headless-passes) it is one of the misses the next report lists.

[Back to contents](#contents)

## 5. Reference

Precise detail the rules in section 4 point to. It adds no rule; read each part where a rule cites it.

### 5.1 Keeping the machine awake

The assertion [4.2](#42-unattended-windows) names under **Awake**.

| Platform | How the machine is kept awake |
| --- | --- |
| macOS | Start `caffeinate -dims -w <session pid>` detached at entry, a power assertion tied to the session's process |
| Elsewhere | Use the platform's equivalent, such as `systemd-inhibit` on Linux |

### 5.2 Headless pass job settings

The settings [4.3](#43-headless-passes) points to.

| Setting | Value | Rule it serves |
| --- | --- | --- |
| Firings missed while a Mac slept | Coalesce into one under launchd's `StartCalendarInterval` | **Trigger** |
| Tool calls in a turn | Five | **Model budget** |
| Turns before a pass stops | Ten turns, or the job's wall-clock limit, whichever is first, or earlier when the queue is acted on | **Model budget** |

[Back to contents](#contents)
