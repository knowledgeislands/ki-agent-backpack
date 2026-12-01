---
name: ki-work-forge
ki-document-type: skill@2026-11-17T00:55:00Z
ki-kind: process
ki-applicability: invocation-only
ki-guild: work
ki-depends-on: [ki-coordination, ki-work-package]
description: >
  Hold the forge, Knowledge Islands' agentic factory of actors, work packages, machines and automations, and its
  reboot: a hard or soft shutdown of every actor but the guardian, then a startup down the work tree, housekeepers,
  the estate's own actors and each territory in turn, until the forge runs on its own again. Use to reboot the forge
  or run a drill, shut it down, bring the estate or one territory back, or reconcile a returning actor's packages;
  `ki-work-package` owns the package and its WIP reset, and `ki-coordination` holds, marks and stand-downs.
argument-hint: 'help | shutdown hard | shutdown soft | startup | startup <territory>'
---

# Forge

**Kind:** process. Holds the forge, Knowledge Islands' agentic factory, and its reboot: bringing every actor, package and machine back online as if after a power cut when the picture of what is in flight is lost, or as a drill.

Read [the forge standard](references/standard-forge.md) before running any part of a reboot, or returning to work under one. Read [the sources](references/sources.md) only to trace a rule to the change it came from.

## The reboot

1. **The owner's word.** The guardian runs a reboot only on the owner's word. Nothing is wiped: it is a stop and a return, not a reset. → [The reboot](references/standard-forge.md#42-the-reboot)
2. **Shutdown.** Every actor but the guardian stops and waits: at once in a hard shutdown, or after reconciling its packages in a soft one. The guardian stops the automations, keeping only the machines' sync jobs. → [Shutdown](references/standard-forge.md#43-shutdown)
3. **Startup, down the tree.** The guardian, then the housekeepers, levelling every machine, then the estate's own actors. → [Startup](references/standard-forge.md#44-startup)
4. **Ready.** The guardian checks the four readiness checks and tells the owner. → [Ready for the territories](references/standard-forge.md#444-ready-for-the-territories)
5. **Territories, one at a time,** each on the owner's word: governor first, then down its tree, each leader or manager putting its work in flight on hold and reconciling its packages before anything else. → [The territories](references/standard-forge.md#445-the-territories-one-at-a-time) and [Reconcile each package](references/standard-forge.md#45-reconcile-each-package)
6. **Back online** once the readiness checks hold; the territories are not a condition of it. → [Back online](references/standard-forge.md#46-back-online)

## Invocation

- `help`, `-h` or `?` explains the forge, the reboot and these verbs, then stops without reading or writing anything.
- `shutdown hard` or `shutdown soft`, by the guardian on the owner's word, asks every other actor to stand down as the standard's [4.3](references/standard-forge.md#43-shutdown) sets, then stops the automations.
- `startup`, by the guardian, brings back the housekeepers and the estate's own actors, reconciling its own package first, then runs the readiness checks.
- `startup <territory>`, by the guardian on the owner's word, brings one territory back down its tree.

A returning leader or manager, woken under a startup, puts its work in flight on hold and reconciles each package it is responsible for before it does anything else. With no owner's word for a shutdown or a territory's return, say what is missing and stop.

## Boundaries

- **`ki-work-package`** owns the package, its state, parking and the WIP reset; the reconciliation uses them and never redefines them.
- **`ki-coordination`** owns putting work on hold, the drain, the mark and standing a seat down.
- **The housekeeper role** owns how each machine is brought level, with its own tooling.
- It grants no authority: each actor returns under the same rules and remit as its seat.

## Open points

Where change 01's outline leaves a question open, this skill decides nothing; each waits on the owner in that change's Open section, 7.1.

- **ESCALATIONS-DETAIL:** what the Forge group's Escalations page shows, and how an escalation is raised, held and cleared.
- **FORGE-SKILL-KIND:** whether this stays a process skill carrying a standard file, as drafted.
- **STAND-DOWN-MARK:** whether a stood-down actor also sets the roster's stand-down mark in a reboot.
- **REBOOT-CHOOSER:** who chooses a hard or a soft shutdown.
- **DRILL-CADENCE:** how often a drill runs, and what it covers.
