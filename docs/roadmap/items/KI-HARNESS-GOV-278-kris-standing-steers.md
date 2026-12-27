---
ki-id: KI-HARNESS-GOV-278
ki-area: GOV
title: Standing steers, edit discipline
ki-theme: foundations
ki-component: work
ki-priority: low
ki-size: m
ki-assignee: work/ki.guilds
ki-status: cancelled
ki-resolution: merged
ki-resolution-target: KI-HARNESS-GOV-308
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-02T09:26:00Z
ki-updated-at: 2026-12-27T13:50:00Z
---

# Standing steers, edit discipline

## Goal

The standing steers Kris gave the ways-of-working work, and that no skill carries yet, are each folded into the skill they govern or let go on purpose; and `ki-engineering` says how narrowly an agent edits existing code and asks it to turn a code task into a check it can run before it starts.

## Context

Copied verbatim into the guild's decisions on 7 November 2026 as "Kris's words no skill carries yet". Today's backpack has none of these four in its skills:

- **COUNSEL** (17 October): "I also want to have good counsel given to me by the agentic system as well. It's not me dictating." Applied in briefs: weigh and challenge Kris's model rather than transcribe it.
- **MECHANICAL** (18 October): "I want you to delegate and use mechnical commands as much as possible". Taken as: each run prefers a generated plan run as a script, dry run first, over hand edits.
- **The over-engineering guard** (22 October): "be careful that we are not over engineering at all times too". Taken as: the simplest change that does the job, with reviews sized to the risk. `ki-repo`'s review mode has a "Necessity and over-engineering" section; the briefs do not.
- **Skill tending** (harvest, ki.prj.agora): using a skill includes folding what you learn back into it in due course, without telling the guildmaster each time. `ki-repo`'s review checklist asks that generalising lessons be routed back; nothing says so for everyday use.

The same entry's other steers have landed or are settled: the query cap and confidence options carry "too many questions" and QUALIFY-ITEMS, the listening status carries LISTEN-TRUTH, ANNOTATED-BOARD-SKILL is `ki-design-system`'s annotated-board standard, and KI-AGENTS-NAME renamed nothing.

Harvested from ki.reg.guilds' legacy and carried into ki.guilds; on 26 November 2026 Loreward settled that one read-only run checks the legacy's harvest items, feedback lines and parked queries against the backpack, drops what has landed and files the rest as triage records, each keeping its parked recommendation (GUILD-HARVEST). Kris released ki.guilds on 2 December 2026, and that day's run found this still open on backpack `main` at `927c5cc0c`. The words are in the [legacy decisions](https://github.com/krisb/ki-cairn-store/blob/52f61601eaa0cb3cadc635c31207050579c5ef65/work-legacy/batch-01-initial/ki/ki.reg.guilds/decisions.md), from COUNSEL to ANNOTATED-BOARD-SKILL, and the skill-tending item in the [legacy harvest list](https://github.com/krisb/ki-cairn-store/blob/52f61601eaa0cb3cadc635c31207050579c5ef65/work-legacy/batch-01-initial/ki/ki.reg.guilds/skills/harvest.md).

## Boundary

One line or short rule for each steer in the skill it governs, most likely `ki-delegation`'s brief shape and `ki-skills`, keeping Kris's words in its sources, and the edit and check-first principles in `ki-engineering` as the topic below bounds them. No new skill.

## Cancelled

Cancelled as merged into KI-HARNESS-GOV-308, in the consolidation of the agreed roadmap: both move rules no skill yet carries into the skill that owns them, taken in one pass. Its goal, context, boundary and open questions are carried in that record's Discussion under "Kris's standing steers" and "Surgical, check-first changes". Nothing else is left outstanding.

## Discussion

### STEERS-HOME: Where does each steer land?

- a) COUNSEL, MECHANICAL and the over-engineering guard in `ki-delegation`'s run prompt and brief shape; skill tending in `ki-skills` as part of using any skill, with the guildmaster seeing it through the commits. Recommended, medium confidence: each governs how runs and skills work, and none has a better home.
- b) Keep them in Kris's personal instructions rather than the shared skills.

### Surgical, check-first changes

`ki-engineering` says how narrowly an agent edits existing code, so that every changed line traces to the agreed intent and nothing beside it is tidied on the way, and asks the agent to turn a code task into a check it can run before it starts, so it can loop to a pass on its own rather than stop to ask whether it is done.

A public collection of coding guidelines for agents, marked for the guild in Harbour's captured Knowledge Islands intake as the Karpathy skills idea (`karpathy-skills-idea`), names two linked disciplines.

**Surgical edits.** A common agent failure is editing code, comments or formatting next to the task, refactoring what is not broken, and deleting code the agent does not fully understand. The remedy:

- leave adjacent code, comments and formatting as they are, and match the existing style;
- mention unrelated dead code rather than deleting it;
- remove only the imports, variables and functions the change itself left unused;
- test every changed line against the request it serves.

**Check first.** Agents are good at looping until a stated goal is met and poor at judging "make it work", so imperative tasks are rewritten as verifiable ones:

- fix a bug: first write a test that reproduces it, then make it pass;
- add validation: write tests for the invalid inputs, then make them pass;
- refactor: show the tests pass before and after.

For several steps, it states a short plan with the check that proves each one.

`ki-engineering` holds the intent side, "Build to agreed intent" in [4.2.1](../../../skills/repository/ki-engineering/references/standard-engineering.md#421-agreed-intent-and-explicit-data-handling), reviews a change against its purpose in [4.3](../../../skills/repository/ki-engineering/references/standard-engineering.md#43-change-aware-consistency-review), and sets how much verification a change gets in [4.2.5](../../../skills/repository/ki-engineering/references/standard-engineering.md#425-small-increments-and-proportionate-verification), with test design in 4.10. `ki-git` keeps commits to the touched paths. None of these says how far an edit inside a file may reach, or asks for the check to exist before the change, and a fix with no reproducing test cannot show the failure was the one fixed. Both are language-neutral engineering principles, so `ki-engineering` holds them, where the review in 4.3 can check them.

**Boundary.**

- **In:** one short principle in `ki-engineering` 4.2.1 on how far an edit reaches and, if it earns one, a review prompt in its rubric; one principle in 4.2.5: state or write the check first, and for a bug, reproduce it in a failing test before fixing it, where a test can reach it.
- **Out:** a mechanical diff-size check; file-level staging, which `ki-git` owns; a test-first mandate for every change; the planning lifecycle, which `ki-work plan` owns.

#### SURGICAL-EDITS: Where does the edit discipline land?

- a) A bullet in 4.2.1 after "Build to agreed intent", and a line in 4.3's review of the actual change asking whether any changed line falls outside the purpose. Recommended, medium confidence: it joins the rule it refines and gives review something to test.
- b) An exemplar only, with no rule. Lighter, but leaves agents without a rule to follow.

#### CHECK-FIRST: How strong is the check-first rule?

- a) SHOULD: a bug fix starts from a reproducing test where the boundary allows one, and other changes name their check before starting. Recommended, medium confidence: it keeps 4.2.5's proportionality and still closes the unproved-fix gap.
- b) MUST for bug fixes only. Firmer, but some bugs sit where no test can reach them yet.

### Merged in

KI-HARNESS-GOV-302 was cancelled as merged into this record, as one pass over standing working disciplines. Its topic above carries its goal, context, boundary and open questions.
