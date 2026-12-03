---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-03T07:59:41Z
ki-status: in force
---

# Forge standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 The forge](#41-the-forge)
  - [4.2 The reboot](#42-the-reboot)
  - [4.3 Shutdown](#43-shutdown)
  - [4.4 Startup](#44-startup)
  - [4.5 Reconcile each package](#45-reconcile-each-package)
  - [4.6 Back online](#46-back-online)

## 1. Introduction

What the forge is, Knowledge Islands' agentic factory, and how it is rebooted when the picture of what is in flight is lost: a shutdown of every actor but the guardian, then a startup down the work tree until the forge runs on its own again. It names roles from `ki-work-package`'s [role catalogue](../../ki-work-package/references/standard-roles.md#43-role-catalogue), never actors, so it holds for any estate; a run's own plan names the actors. The sources behind these rules are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

The forge, its parts, and its reboot from the first stop to the forge back online.

### 2.1 In scope

- What the forge is: its parts, and the terms its reboot uses.
- The shutdown, hard or soft, and stopping the automations.
- The startup: the order actors come back in, down the tree, the machines brought level, and each leader putting its work on hold as it returns.
- Each responsible actor reconciling its packages with their roadmaps: before the stop in a soft shutdown, on its return after a hard one.
- The policy each actor comes back under, and how a stood-down actor shows.

[Back to contents](#contents)

### 2.2 Out of scope

- The work package, its state, holds, parking and the WIP reset itself: `ki-work-package`, whose [WIP reset](../../ki-work-package/references/standard-work-package.md#4101-wip-reset) the reconciliation in [4.5](#45-reconcile-each-package) uses but which stands as its own tool.
- Putting work on hold, the drain, the mark and standing a seat down: `ki-coordination`.
- How each machine is brought level, its setup tool's and dotfile manager's commands: the housekeeper role and its tooling.
- How the Wayfinder shows the forge's parts and an actor's status: the Wayfinder's own owner, and the Cairn store's roster for what each status means.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Forge** | The Knowledge Islands name for an agentic factory: everything that does the work together, the actors, whether bots or agents, with the runs they start; the work packages and the Cairn store they work from; the machines they run on; and the automations between them. It makes far more than software: knowledge, mail, sites, documents and plans as well as code. **Standard:** this one, [4.1](#41-the-forge) |
| **Forge reboot** | A shutdown of every actor but the guardian, then a startup, until the forge runs on its own. **Standard:** this one, [4.2](#42-the-reboot) |
| **Stand-down mark** | The roster's `ki-presence: stood-down`, which every stood-down actor sets and clears as its first step on return, so that it shows Paused meanwhile. **Standard:** `ki-coordination`, [Standing a seat down](../../ki-coordination/references/standard-holds.md#42-standing-a-seat-down) |
| **Hard shutdown** | Immediate: every actor stops where it stands, its work left as it was. **Standard:** this one, [4.3.1](#431-hard-shutdown) |
| **Soft shutdown** | Orderly: every actor first goes through what it has in flight and reconciles its packages, then stops. **Standard:** this one, [4.3.2](#432-soft-shutdown) |
| **Drill** | A reboot run to check that the forge comes back as expected: a soft shutdown followed by a full startup, only on the owner's word. **Standard:** this one, [4.2](#42-the-reboot) |
| **Startup** | The guardian, then the housekeepers, then the estate's own actors, then each territory in turn, its governor first and then down its tree; the same after either shutdown. **Standard:** this one, [4.4](#44-startup) |
| **Bot** | An actor with a persistent session. Between wakes it sleeps; on its return it wakes and takes stock of its packages. **Standard:** the Cairn store's roster, [Statuses](https://github.com/krisb/ki-cairn-store/blob/0fb8804e/roster/_index.md#statuses), and `ki-agentic-ecosystems`' [bot card](../../../keystone/ki-agentic-ecosystems/knowledge/system/system.bot.md) |
| **Agent** | An actor with an on-demand session. Between sessions it is paused, never sleeping, and it comes back when a seat starts it. **Standard:** the Cairn store's roster, [Statuses](https://github.com/krisb/ki-cairn-store/blob/0fb8804e/roster/_index.md#statuses) |
| **Responsible actor** | For a package: its keyholder, the actor seated in it or, where none is, the first actor seated in a package above it, under `ki-work-package`'s cascade rule, unless its vacant seat names a carrier in `carried_by`, who is then responsible. **Standard:** `ki-work-package`, [cascade down](../../ki-work-package/references/standard-work-package.md#cascade-down) |
| **In flight** | Whatever an actor had started and not finished when it stopped: a change in hand, a run, a question waiting on the owner. **Standard:** this one, [4.3](#43-shutdown) |
| **Reinstatement policy** | Who brings an actor back, and what it does first. **Standard:** this one, [4.4](#44-startup) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 The forge

The forge is what does and carries the work. The Wayfinder's Forge group shows its parts, and is its definition:

- **Layout:** the machines the actors run on, kept level by the housekeepers, and the shared state and standing jobs on them.
- **Health:** each bot's health, one row per bot. The actors are each a bot, with a persistent session, or an agent, with an on-demand session, seated by role in work packages.
- **Escalations:** the decisions waiting on the owner.
- **Meetings:** where actors work together.
- **Records:** the store's record of runs and batches, and their review.

The work the forge carries, from ideas to the work packages in hand, is read in the Wayfinder's Work group, whose In progress page shows the work tree of packages. Beside the forge sit Harbour, its goods in, the Roster, naming its territories, actors and roles, and the guilds, the registry and the known lands, which it draws on.

[Back to contents](#contents)

### 4.2 The reboot

A forge reboot brings the forge back online as if after a power cut: its bots and agents, their work packages, and the machines working together on code, knowledge, mail and everything else. It has two phases, shutdown and startup, run in turn.

- **Who runs it:** the guardian, on the owner's word. It always brings everything back; hard and soft describe only the shutdown, and the startup is the same after either.
- **Hard or soft:** the owner chooses as part of the word to reboot. When the guardian proposes a reboot, it recommends one and gives its reason.
- **Not a reset:** nothing is wiped. A hard shutdown is quick and safe when the picture is already lost; a soft one costs more before the stop and gives a cleaner startup.
- **When:** when too much is in flight to see what is blocking what, and the packages, the escalations and the host's items no longer give a clear picture.
- **A drill:** a reboot run to check that the forge comes back as expected, a soft shutdown followed by a full startup. It runs only on the owner's word. The guardian suggests one in the weekly estate audit once three months pass without a reboot.
- **Its run:** each reboot is written up as it goes in a change document, whose Steps, the run's plan, name the actors; this standard names only roles.

[Back to contents](#contents)

### 4.3 Shutdown

Every actor but the guardian stops and waits.

#### 4.3.1 Hard shutdown

The guardian asks every other actor to stand down at once:

- Stop at the next safe point. Commit and push what is done, by explicit path.
- Put every change in hand on hold as it stands, and set each package's state to on hold, under `ki-coordination`'s [Putting work on hold](../../ki-coordination/references/standard-holds.md#41-putting-work-on-hold), so the Roster shows it.
- Set the stand-down mark, `ki-presence: stood-down`, in its roster entry, under `ki-coordination`'s [Standing a seat down](../../ki-coordination/references/standard-holds.md#42-standing-a-seat-down).
- Start nothing, and send the owner no questions or messages.
- Wait until expressly told to continue.

#### 4.3.2 Soft shutdown

The guardian first asks every other actor to put its work in order: reconcile each package it is responsible for, as in [4.5](#45-reconcile-each-package), so each holds only work in hand. Then each stands down as in a hard shutdown.

#### 4.3.3 Either way

The guardian stops the scheduled automations and its own look-around suggestions, keeping only the jobs that keep the machines in sync. It is then the only active actor: it routes the owner's messages and runs the startup.

[Back to contents](#contents)

### 4.4 Startup

Actors come back down the work tree, one at a time: the guardian, then the housekeepers, then the estate's own actors, then each territory in turn. Within a package the leader comes first, then its managers, then its makers. The guardian brings back the housekeepers and the estate's own actors itself; each territory comes back only on the owner's word.

#### 4.4.1 The guardian

The guardian, seated at the estate's summit, never stands down: it is the first actor of every startup, and it runs the rest.

#### 4.4.2 The housekeepers

The housekeepers come back next, one for each machine, and bring every machine to a good baseline, level with the others:

- Everything the machine's declared setup names is installed.
- Everything is up to date, inside the declared setup and outside it: packages, tools, runtimes, apps and the operating system. Each machine ends fully up to date, or with a list of what remains and why.
- The managed dotfiles are applied in full, with no drift between their source and the machine.
- The workspaces, every repository, the Cairn store and the dotfiles source are clean, pushed and on the same commit as their remote on every machine.
- The machine's health check finds nothing.

How each is reached and checked belongs to the housekeeper role and its tooling. A step that needs elevated rights, a sign-in or the keyboard comes to the owner as one exact command, naming the machine.

#### 4.4.3 The estate's own actors

Next come the actors seated in the estate package's tree, beneath the guardian: the makers seated at the estate's summit, and the managers seated in the packages below it, such as the harbourmaster. The summit's makers have no package of their own and do the grassroots work the seats hand them, anywhere in the estate, so they are safe to bring back early.

- **A bot** wakes from sleep and takes stock of its packages.
- **An agent** is paused between sessions, and comes back when a seat starts it.
- **No status of its own:** a reboot adds none. Every stood-down actor, bot or agent, carries the roster's stand-down mark, `ki-presence: stood-down`, and shows Paused, as the Cairn store's roster defines it. It clears the mark as its first step on return, so the Roster shows which actors are still out.

#### 4.4.4 Ready for the territories

Territories come back as the owner needs them, not all at once, so the work can focus on certain territories; each returning one follows [4.4.5](#445-the-territories-one-at-a-time). These checks say the estate is ready to take territories back, and the forge back online ([4.6](#46-back-online)):

1. nothing runs but the guardian, the housekeepers, the estate's own actors, the standing jobs and the territories the owner has brought back;
2. every machine is level, as in [4.4.2](#442-the-housekeepers);
3. every open question for the owner is in a change document, not only on a host's item; and
4. each package's Now and Held say truly where it stands, each marked twice under `ki-coordination`'s [mark](../../ki-coordination/references/standard-mark.md#41-the-mark), so its summary shows only the present.

#### 4.4.5 The territories, one at a time

The guardian brings each territory back on the owner's word, one at a time, `startup <territory>`, dated work first, then the work that unblocks the most: its governor first, then down its tree, its councillors, then its managers, then the makers seated in it.

As each leader or manager comes back, it first clears its stand-down mark, then, before anything else, puts all its work in flight on hold, setting each package's state to on hold as in [4.3.1](#431-hard-shutdown), then reconciles each package it is responsible for, as in [4.5](#45-reconcile-each-package), taking work back off hold one piece at a time as it carries each on.

[Back to contents](#contents)

### 4.5 Reconcile each package

Each returning leader or manager brings every package it is responsible for into order: its own, and each beneath it with no actor of its own. The guardian goes first, with its own package. It reconciles each package with the roadmaps of the repositories that package names, under `ki-work-package`'s [WIP reset](../../ki-work-package/references/standard-work-package.md#4101-wip-reset), deciding each piece of what was in flight, with the owner where a call is the owner's:

- **Carry on:** still wanted and still right; it comes off hold and stays in its package as a change in hand.
- **Set aside:** wanted, but not now; it is parked, as `ki-work-package`'s [parking](../../ki-work-package/references/standard-work-package.md#parking) sets: onto the roadmap of the repository it belongs to as a high-level item, its open questions with it, or, where none fits, at `triage` on the roadmap of the territory's principal repository, where it passes the roadmap standard's graduation test; work not yet ready waits in the [territory's ideation](../../../keystone/ki-work/references/standard-project-registry.md#48-rooting), naming the Project or theme it would serve. Nothing is kept in the package's Held. Every hold parks a package's work this way, paused, snoozing or idle alike, since none of them is work in hand, as `ki-work-package`'s parking rule sets; the package itself keeps only its state, `ki-state: on-hold`, a flag the Wayfinder's default views and its Escalations count leave out.
- **Close:** overtaken or no longer wanted; it is removed, Git keeping it.

After a soft shutdown this was done before the stop, and the returning actor only checks that nothing has changed.

[Back to contents](#contents)

### 4.6 Back online

The forge is back online once the checks in [4.4.4](#444-ready-for-the-territories) hold: the guardian, the housekeepers and the estate's own actors are back, each package holds only work in hand, and the work runs on its own. Actors take their next steps without the owner steering each one, and bring the owner only real decisions.

The territories are not a condition of it. Each comes back on the owner's word as the owner needs it, under [4.4.5](#445-the-territories-one-at-a-time), before the forge is online or after; one the owner has not asked for stays on hold until it is wanted. The guardian checks the readiness checks hold and tells the owner the forge is back online.

[Back to contents](#contents)
