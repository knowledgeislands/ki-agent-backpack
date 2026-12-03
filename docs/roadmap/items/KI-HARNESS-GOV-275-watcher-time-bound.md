---
ki-id: KI-HARNESS-GOV-275
ki-area: GOV
title: Watcher time bound
ki-theme: foundations
ki-component: work
ki-priority: medium
ki-size: s
ki-assignee: work/ki.guilds
ki-status: triage
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-02T09:26:00Z
ki-updated-at: 2026-12-03T02:58:24Z
---

# Watcher time bound

## Goal

`ki-coordination`'s inbox watch and heartbeat say how they live within the agent host's limit on a background command, and agree with `ki-delegation`'s bounded waiter.

## Context

`ki-coordination` gives the watcher "no timed bound" (`standard-coordination.md` line 206 and `standard-listening.md` line 71), while `ki-delegation`'s waking rule (`standard-background-runs.md` 4.9) has a coordinator keep "exactly one detached waiter … bounded at five minutes and re-armed after each wake" where the host gives no notice of its own. Claude Code also stops a background command at its own limit, two hours at most. Four harvest items found this in practice:

- a Claude Code listener is a background wait under the two-hour limit, re-armed at every wake, and `listening_status: on` holds only while it runs (personal.reg.household-sol);
- an unattended window's return timer must sit under the same limit, or be re-set; it died twice on 6 November 2026 (personal.reg.household-sol);
- the inbox watcher dies with its session and the runtime's background limit, so "no timed bound" is wrong: arm it with the longest limit and re-arm at every wake (ki.sop.main);
- the waiter bound conflict between the two skills (ki.sop.main).

Harvested from ki.reg.guilds' legacy and carried into ki.guilds; on 26 November 2026 Loreward settled that one read-only run checks the legacy's harvest items, feedback lines and parked queries against the backpack, drops what has landed and files the rest as triage records, each keeping its parked recommendation (GUILD-HARVEST, in [Skills-refresh proposals (20), Steps 5.3](https://github.com/krisb/ki-cairn-store/blob/97b6748506411a3fb5f7dbbe481d3a93a52b733e/work/ki/ki.guilds/20-skills-refresh-proposals.change.md#53-legacy-harvest-guild-harvest-settled-by-loreward-26-november-2026)). Kris released ki.guilds on 2 December 2026, and that day's run found this still open on backpack `main` at `927c5cc0c`. The items are in the [legacy harvest list](https://github.com/krisb/ki-cairn-store/blob/52f61601eaa0cb3cadc635c31207050579c5ef65/work-legacy/batch-01-initial/ki/ki.reg.guilds/skills/harvest.md).

## Boundary

The watcher, heartbeat and waiter wording in `ki-coordination` and `ki-delegation`, and the listening status's truth while no watcher runs. No change to what wakes a session.

## Discussion

### WATCH-BOUND: How is the watcher bounded?

- a) The watcher and waiter are one rule in both skills: armed with the agent host's longest background limit, or five minutes where the host's `wait` is the only wake, re-armed at every wake and on expiry, and `ki-listening_status` reads `off` whenever none is armed. Recommended, medium confidence: it matches what the runtimes do and the four reports.
- b) Keep "no timed bound" as the intent and add only that a host limit ends it, to be re-armed.
