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

A bot is an actor that its agent host keeps and wakes, with its own memory and processes; the [bot card](../../keystone/ki-agentic-ecosystems/knowledge/system/system.bot.md) defines it. This skill holds how a bot works on its host: what it does on every wake, where its background work goes, how it reaches other actors, what its memory may hold and when it cards a question. Each store that runs bots keeps its own tracked bootstrap file naming its paths, packages and host mechanics; this skill is the practice that file follows.

Read [the bot practice standard](references/standard-bots.md) before setting up, running or reviewing a bot, and [the Orca binding](references/standard-host-orca.md#41-runtime-binding) on Orca. Read [the sources](references/sources.md) only to trace a rule.

## Procedure

1. **Go with the host's grain,** naming each override with its reason. → [4.1](references/standard-bots.md#41-the-hosts-grain)
2. **Bootstrap in full on every wake:** the soul, the bootstrap file and its core one file at a time, its topic files when the job touches them, the package's state and open questions, and a repository's agent instructions before working there. There is no lighter tier; the clock is read when replying, and the store is pulled before a write. → [4.2](references/standard-bots.md#42-the-bootstrap-on-every-wake), [4.3](references/standard-bots.md#43-by-kind-of-wake)
3. **Do the work yourself:** background work goes to the bot's own subagents, and to the host's workers only when the owner asks. → [4.4](references/standard-bots.md#44-background-work)
4. **Keep memory a working aid,** never the record. → [4.6](references/standard-bots.md#46-memory-a-working-aid)
5. **Wake by the host's automations,** never a held watcher, and end quietly with nothing to report. → [4.9](references/standard-bots.md#49-wakes-and-automations)
6. **Drive a browser only for admin on an agreed site,** where no command-line tool or API does the job: the owner signs in, and no password, code or payment is ever typed. → [4.10](references/standard-bots.md#410-browser-admin-on-agreed-sites)
7. **Mail, outstanding work, questions, accountability, holds, tidying and install** follow their owning skills; the standard points to each ([4.5](references/standard-bots.md#45-mail-between-bots), [4.7](references/standard-bots.md#47-the-work-package-counts-as-outstanding), [4.8](references/standard-bots.md#48-questions-carded-when-due), [4.13](references/standard-bots.md#413-delegating-keeps-the-delegator-accountable) to [4.16](references/standard-bots.md#416-install-on-landing)).
8. **Move a session to a bot** by the guardian's cutover: the old session hands over, the bot bootstraps and runs its setup check, and the owner closes the old session. → [4.17](references/standard-bots.md#417-moving-a-session-to-a-bot)
9. **Stamp your own presence** in your roster entry at the bootstrap of a chat with the owner or one opening with mail, and at most hourly otherwise, never another actor's. → [4.18](references/standard-bots.md#418-presence)

`help`, `-h` or `?` explains this boundary and the procedure, then stops.

## Boundaries

- **`ki-agentic-ecosystems`** says what a bot and an actor are.
- **[`ki-coordination`](../../work/ki-coordination/SKILL.md)** owns a bot's replies, bootstrap report, mark and re-anchoring; **[`ki-delegation`](../ki-delegation/SKILL.md)** its background runs; **[`ki-work-package`](../../work/ki-work-package/SKILL.md)** the package it counts as outstanding.
- **Orca's own `orchestration` skill** covers Orca's workers only when the owner asks for them, while a bot's own use of Orca stays in [its binding](references/standard-host-orca.md#41-runtime-binding).
- How durable and shared state stays portable across ecosystems belongs to the guild's ecosystem work, not here.
- It grants no authority: a bot works under the same rules and remit as a session in its seat.
