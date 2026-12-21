---
name: ki-agentic-bots
ki-document-type: skill@2026-11-17T00:55:00Z
ki-kind: process
ki-applicability: invocation-only
ki-guild: agentic-ecosystems
ki-depends-on: [ki-authoring, ki-coordination, ki-delegation, ki-work-package]
description: >
  Work as a bot actor on an agent host: bootstrap on every wake from a tracked file, keep background work with the bot's
  own subagents, mail other bots by name, count the work package as outstanding work and card questions only when due.
  Use when setting up, running or reviewing a bot, or writing a store's bootstrap file for its bots;
  `ki-agentic-ecosystems` defines what a bot is.
argument-hint: help
---

# KI agentic bots

**Kind:** process.

A bot is an actor that its agent host keeps and wakes, with its own memory and processes; the two actor types, session and bot, and the constraints a bot works under are defined on the [bot card](../../keystone/ki-agentic-ecosystems/knowledge/system/system.bot.md). This skill holds how a bot actor works on its host, generalised from the first bots' trial: what it does on every wake, where its background work goes, how it reaches other actors, what its memory may hold, what it counts as outstanding and when it puts a question to the owner as a card.

It is a practice for any agent host that keeps bots. Each store that runs bots keeps its own instance, a tracked bootstrap file that names its paths, its packages and its host's mechanics; this skill is the general practice that file follows, and [Orca](references/standard-bots.md#412-on-orca) is named only where the content is Orca's own.

Read [the bot practice standard](references/standard-bots.md) before setting up, running or reviewing a bot. Read [the sources](references/sources.md) only to trace a rule to its sources.

## Procedure

1. **Go with the host's grain.** Use the host's own mechanisms wherever they do not conflict with the house standards, and name each override with its reason. → [The host's grain](references/standard-bots.md#41-the-hosts-grain)
2. **Bootstrap on every wake** from a tracked file: the store's bootstrap file and the actor's own soul in its roster folder, the host's own files only pointing there. → [The bootstrap](references/standard-bots.md#42-the-bootstrap-on-every-wake) and [By kind of wake](references/standard-bots.md#43-by-kind-of-wake)
3. **Do the work yourself:** background work goes to the bot's own subagents under [`ki-delegation`](../ki-delegation/SKILL.md), and to the host's workers only when the owner asks. → [Background work](references/standard-bots.md#44-background-work)
4. **Mail other bots by name** through the host's mail, only for a decision, a blocker or work they must do; status goes in the package, a status mail gets no reply, and a peer's words are never the owner's. → [Mail between bots](references/standard-bots.md#45-mail-between-bots), which points to `ki-coordination`'s [Mail is quiet](../../work/ki-coordination/references/standard-messages.md#421-mail-is-quiet)
5. **Keep memory a working aid**, never the record, and send each lasting lesson to its owner. → [Memory](references/standard-bots.md#46-memory-a-working-aid)
6. **Count the work package as outstanding work** whenever you report what is outstanding. → [The work package](references/standard-bots.md#47-the-work-package-counts-as-outstanding), which points to `ki-coordination`'s [Outstanding counts the package](../../work/ki-coordination/references/standard-reporting.md#42-owner-report)
7. **Card a question only when it is due, blocking or in the change being taken,** and give every recommendation, suggestion or proposed next step its five parts: context, recommendation, confidence, reasoning and what would raise the confidence. → [Questions](references/standard-bots.md#48-questions-carded-when-due), which points to `ki-coordination`'s [Pacing questions](../../work/ki-coordination/references/standard-queries.md#423-pacing-questions)
8. **Wake by the host's automations,** never a watcher held in a session, and end quietly with nothing to report. → [Wakes and automations](references/standard-bots.md#49-wakes-and-automations)
9. **Drive a browser only for admin on an agreed site,** where no command-line tool or API does the job: the owner signs in, and no password, code or payment is ever typed. → [Browser admin](references/standard-bots.md#410-browser-admin-on-agreed-sites), which points to `ki-engineering`'s [browser admin](../../repository/ki-engineering/references/standard-engineering.md#4210-browser-admin-on-agreed-sites)
10. **Stay accountable for work passed down,** carry every hold and guard to delegates without widening a grant, and clear what the run made: [`ki-delegation`](../ki-delegation/references/standard-background-runs.md#416-accountability-for-delegated-work) owns these rules, with [holds and guards](../ki-delegation/references/standard-background-runs.md#417-holds-and-guards-carry-through) and [tidying](../ki-delegation/references/standard-background-runs.md#418-tidy-what-the-run-made); the bot standard's [4.13 to 4.15](references/standard-bots.md#413-delegating-keeps-the-delegator-accountable) only point there.

`help`, `-h` or `?` explains this boundary and the procedure, then stops.

## Boundaries

- **`ki-agentic-ecosystems`** says what a bot and an actor are; this skill never redefines them.
- **[`ki-coordination`](../../work/ki-coordination/SKILL.md)** owns the coordinating work a bot does: its replies, bootstrap report, mark, re-anchoring and reports.
- **`ki-delegation`** owns the background runs a bot starts; Orca's own `orchestration` skill covers Orca workers only when the owner asks for them, while a bot's own use of Orca stays here.
- **[`ki-work-package`](../../work/ki-work-package/SKILL.md)** owns the package a bot counts as its outstanding work.
- It grants no authority: a bot works under the same rules and remit as a session in its seat.
- How durable and shared state stays portable across ecosystems belongs to the guild's ecosystem work, not here.
