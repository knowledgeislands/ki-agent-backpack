---
ki-id: KI-HARNESS-GOV-308
ki-area: GOV
title: Rules into owning skills
ki-theme: foundations
ki-component: keystone
ki-priority: medium
ki-size: l
ki-assignee: work/ki.guilds
ki-status: cancelled
ki-resolution: rejected
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-26T19:49:40Z
ki-updated-at: 2026-12-27T20:00:07Z
---

# Rules into owning skills

## Goal

Local rules that Capitals keep in their admin areas, which an existing skill can hold, move into that skill, so each rule is said once and every repository that pulls the skill in gets it, the backpack's evals test the core rules every bot works under strongly enough that a skill change weakening one of them fails an eval, and the standing steers Kris gave the ways-of-working work, with the edit and check-first disciplines for code, are each folded into the skill they govern or let go on purpose.

## Context

An audit of the Capitals' admin areas found these candidates:

- **Release cascade:** ki-principal's `admin/operations/processes/release-cascade.md` into `ki-repo-tools`'s release standard, at medium confidence.
- **Decision-record and design note formats:** HNR's Capital's ADR and design note-format rules into `ki-decision-records`.
- **Cowork configuration layers:** HNR's Capital's account of them into `ki-env-binding`'s Claude runtime reference, `standard-runtime-claude.md`.
- **Design improvement process:** HNR's Capital's process into `ki-design`.
- **Paperclip working convention:** HNR's Capital's convention into `ki-work-roadmap`, but only if Paperclip is in use: Moss judges it retired, at medium confidence, so this one is not absorbed unless Kris says Paperclip is back.

HNR's material comes through Moss, HNR's lead, and only its general rule moves: nothing that names HNR's work, clients or people enters the backpack.

## Boundary

- **In:** each rule's general form, written into the owning skill's standard with its rubric where one applies; the Capital's local copy then points to the skill.
- **In, too:** the core rule evals, Kris's standing steers and the edit disciplines for code, as each topic below bounds them.
- **Out:** editing another territory's Capital, which its lead does once the skill holds the rule; anything specific to one territory's work.

## Pull

Taken up after the held skill merges land, since some target skills change in them. Each absorption is a rule change and goes to Kris before it lands. When a rule from HNR's Capital lands in its skill, Moss is told by mail, so the local note can be marked ready to remove; removing it is Kris's decision.

## Cancelled

Cancelled on 27 December 2026 with Kris's agreement, in the Knowledge Islands roadmap cut: it is a large reshuffle of rules, and nothing is broken. It leaves no outstanding change.

## Discussion

Which rules move, and in what form, is settled with Kris rule by rule when the record is taken up.

### Core rule evals

The backpack's evals test the core rules every bot works under, such as the always-ask list, the territory boundary and the no-history rule, strongly enough that a skill change weakening one of them fails an eval.

The admin-area audit asked for the evals for core rules to be strengthened alongside moving local rules into skills, so that a rule a skill absorbs stays tested once it leaves the Capital.

**Boundary.**

- **In:** evals in the backpack for rules its skills hold.
- **Out:** rules that live only in the Cairn store's bindings, which the store keeps.

Which core rules each eval covers is settled when the record is taken up.

### Kris's standing steers

The standing steers Kris gave the ways-of-working work, and that no skill carries yet, are each folded into the skill they govern or let go on purpose.

Copied verbatim into the guild's decisions as "Kris's words no skill carries yet". Today's backpack has none of these four in its skills:

- **COUNSEL**: "I also want to have good counsel given to me by the agentic system as well. It's not me dictating." Applied in briefs: weigh and challenge Kris's model rather than transcribe it.
- **MECHANICAL**: "I want you to delegate and use mechnical commands as much as possible". Taken as: each run prefers a generated plan run as a script, dry run first, over hand edits.
- **The over-engineering guard**: "be careful that we are not over engineering at all times too". Taken as: the simplest change that does the job, with reviews sized to the risk. `ki-repo`'s review mode has a "Necessity and over-engineering" section; the briefs do not.
- **Skill tending** (harvest, ki.prj.agora): using a skill includes folding what you learn back into it in due course, without telling the guildmaster each time. `ki-repo`'s review checklist asks that generalising lessons be routed back; nothing says so for everyday use.

The same entry's other steers have landed or are settled: the query cap and confidence options carry "too many questions" and QUALIFY-ITEMS, the listening status carries LISTEN-TRUTH, ANNOTATED-BOARD-SKILL is `ki-design-system`'s annotated-board standard, and KI-AGENTS-NAME renamed nothing.

Harvested from ki.reg.guilds' legacy and carried into ki.guilds, and found still open on the backpack's `main`. The words are in the [legacy decisions](https://github.com/krisb/ki-cairn-store/blob/52f61601eaa0cb3cadc635c31207050579c5ef65/work-legacy/batch-01-initial/ki/ki.reg.guilds/decisions.md), from COUNSEL to ANNOTATED-BOARD-SKILL, and the skill-tending item in the [legacy harvest list](https://github.com/krisb/ki-cairn-store/blob/52f61601eaa0cb3cadc635c31207050579c5ef65/work-legacy/batch-01-initial/ki/ki.reg.guilds/skills/harvest.md).

**Boundary.** One line or short rule for each steer in the skill it governs, most likely `ki-delegation`'s brief shape and `ki-skills`, keeping Kris's words in its sources. No new skill.

#### STEERS-HOME: Where does each steer land?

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

KI-HARNESS-GOV-309 and KI-HARNESS-GOV-278 were cancelled as merged into this record, as parts of one piece of work: rules no skill yet carries, each moved into the skill that owns it. Each topic above carries its goal, context, boundary and open questions.
