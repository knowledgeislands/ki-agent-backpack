---
ki-id: KI-HARNESS-GOV-243
ki-area: GOV
title: Calendars skill
ki-project: timelines
ki-component: acquire
ki-priority: medium
ki-size: l
ki-assignee: work/ki.guilds
ki-status: triage
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-02T08:11:00Z
ki-updated-at: 2026-12-03T02:58:24Z
---

# Calendars skill

## Goal

The `ki-calendars` skill exists in the backpack, built from the decided design: it gathers dated items from each source into a local timeline and serves it as a calendar and an iCalendar feed, Google first through mcp-gsuite.

## Context

ki.prj.timelines designed `ki-calendars` and never built it, and the skill has had no record, so the [decided design](https://github.com/krisb/ki-cairn-store/blob/f33596aac4c57832f21003fa03a59a88826bc122/work-legacy/batch-01-initial/ki/ki.sop.tools/folded/ki.prj.stoa/folded/ki.prj.timelines/skill/timelines-skill-design.md) has had no home but its parked folder. ki.tools' Stoa sub-package holds the Timelines rollout, whose first step waits on this record (its change Timelines' legacy (11), gap 1 and consequence 1, in the Cairn store at `work/ki/ki.tools/stoa/11-timelines.change.md`). Ferris asked for it through Loreward on 26 November 2026, and ki.guilds held it until its release on 2 December 2026 ([ki.guilds' Held](https://github.com/krisb/ki-cairn-store/blob/97b6748506411a3fb5f7dbbe481d3a93a52b733e/work/ki/ki.guilds/_index.md#held)).

The rollout has seven steps. Steps 1 and 5, the skill and its adapter proof, are the backpack's. Step 4, the connector work, is mcp-gsuite's, for ki.tools once this record exists; step 6, the personal set, is personal-principal's; steps 2, 3a, 3b and 7 fall in 5G Emerge and the True North territory. Stoa's side, cancelled entries, is on packages-stoa's own roadmap.

## Boundary

The skill itself, its standard and adapter proof (rollout steps 1 and 5), with the design moved into the skill's `references/`. It does not build mcp-gsuite's connector, Stoa's calendar output, or any territory's rollout records, and it does not settle the Timelines rollout's two open questions, which are with Kris through Loreward.

## Discussion

### Open questions

- **OVERNIGHT-CONFIRM**, parked in Timelines' legacy (11) until this record exists: confirm the nine design points Timelines took overnight. Recommended there: a) confirm all nine, with legal-principal read as family-principal-legacy and the True North territory, and `STATUS:CANCELLED` taken with Stoa's cancelled-entries work (high confidence: a reviewed design, and the name and provider still fit the estate); b) reopen the design when ki.guilds takes the skill.
- **CAPTURE-ADOPTION**, parked with it: who writes rollout steps 2, 3a, 3b and 7's records. Recommended there: a) one run per repository, draft records only, linked to the design, once 5ge.summit and fam.summit are back and agree (high confidence).

### Dependencies

The Timelines rollout's step 1 waits on this record; Loreward tells Ferris it exists, so ki.tools can take up step 4 in mcp-gsuite.
