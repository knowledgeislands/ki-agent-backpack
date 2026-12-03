---
ki-id: KI-HARNESS-GOV-240
ki-area: GOV
title: AGENTS.md stays small
ki-kind: deliver
ki-theme: foundations
ki-component: repository
ki-priority: low
ki-size: s
ki-assignee: work/ki.guilds
ki-horizon: next
ki-status: draft
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-11-19T07:01:00Z
ki-updated-at: 2026-12-03T08:15:00Z
---

# AGENTS.md stays small

## Goal

`ki-repo`'s review checks that a repository's `AGENTS.md` holds only what is specific to that repository, so guidance a skill or the user's own instructions already carry does not creep back after the fold.

## Context

AGENTS-FOLD a, taken in the Cairn summit's change Where guidance lives (15), folded the core repositories' `AGENTS.md` down to what is their own, and set that audit checks it stays so, once the tools are back on, with audit and conform on the core repositories. `ki-repo`'s rubric has no item for it, and nothing else carried it. The placement ladder in `ki-authoring`'s [knowledge-promotion standard](../../../skills/keystone/ki-authoring/references/standard-knowledge-promotion.md#41-placement-ladder) says what belongs at each layer.

The change closed on 19 November 2026 with this carried here; its text at its last revision is [Where guidance lives (15), gap 2](https://github.com/krisb/ki-cairn-store/blob/3fd8cee865304baf91d30708ac8c58df5b18270b/work/cairn/cairn.summit/15-where-guidance-lives.change.md#72-gaps).

## Boundary

One `ki-repo` rubric item, judged or partly mechanical, and the review checklist line that names it. It does not rewrite any repository's `AGENTS.md`, nor change the placement ladder.

## Current state

Not started, and the option is not yet chosen. AGENTS-FOLD a folded the core repositories' `AGENTS.md` down to what is their own; `ki-repo`'s rubric has no item that checks it stays so.

## Steps

- [ ] Choose between options a) and b) below in the Repository guild's next review, held by ki.guilds.
- [ ] Add the chosen `ki-repo` rubric item and the review checklist line that names it.
- [ ] Run audit and conform on the core repositories with the new item, once the tools are back on.

## Files touched

- `ki-repo`'s rubric source and its generated `skills/keystone/ki-repo/references/rubric.md`
- `skills/keystone/ki-repo/references/mode-review.md`, for the checklist line

## Verify

`ki repo audit --repo . --skill ki-repo` passes, and the new item reports on a core repository's `AGENTS.md`.

## Dependencies / blocks

The Repository guild's choice between the options; the run on the core repositories waits until the tools are back on.

## Documentation impact

### Decision Records

None: the option the guild takes is recorded in `ki-repo`'s sources.

### Specifications

`ki-repo`'s rubric gains one item.

### Guides

None: the placement ladder in `ki-authoring` already says what belongs at each layer, and is not changed.

### Roadmap

This record only.

## Discussion

### Project

Decided overnight, 3 December 2026, under Kris's overnight grant (ki.summit Territory tidy (32), OTHER-RECORDS a): names `baseline-rollout`, as one `ki-repo` rubric item run with audit and conform on the core repositories, part of the solid baseline.

Moved on 3 December 2026: Kris closed `baseline-rollout` as completed that day, and no other active Project serves a new `ki-repo` rubric item, so the record names the `foundations` theme as standards upkeep.

### Options

- a) A judged item in `ki-repo`'s review: each section of `AGENTS.md` is either specific to the repository or a pointer to the skill or file that holds it; a mechanical warning may follow later for a file over a set length. Recommended, medium confidence: specific-to-the-repository is a judgement, and a length limit alone would flag the wrong files.
- b) A mechanical warning only, on length, leaving content to review.

### Handover

Carried from the Cairn summit by its guardian on 19 November 2026 for the Repository guild, held by ki.summit while ki.guilds has no one seated; Loreward routes it to the guild's next review, to be run with audit and conform on the core repositories once the tools are back on.
