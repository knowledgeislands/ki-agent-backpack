---
ki-id: KI-HARNESS-GOV-238
ki-area: GOV
title: Vendored copies tracked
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

# Vendored copies tracked

## Goal

A repository that vendors a skill keeps its copy in Git without hand-written ignore rules, `ki-repo`'s audit checks that the copy is tracked, and the hashes it compares come from Git rather than from its own reading of the files.

## Context

COPY-DETAILS, which Kris took on 17 November 2026, about 23:34 GMT, under GUARDIAN-LANDS a, in the Cairn summit's change Runtimes and skill copies (13), had three parts. The first two are in `ki-repo`'s [vendored skills rule](../../../skills/keystone/ki-repo/references/standard-configuration.md#434-vendored-skills): a copy the audit cannot check stays information, and the audit notes, as information, when the backpack has moved on past a copy's `commit`. The third went to the Repository guild's review, which finished on 18 November 2026 without taking it:

- **The managed `.gitignore` block re-includes vendored copies.** Today the rule says a vendored copy and its Claude link are committed, "so the repository's own ignore rules re-include them": each repository writes its own `!.agents/skills/<name>/` lines, as the Cairn store does for `ki-meeting`, while the managed block already re-includes `ki-self` the same way ([runtime skill ignore contract](../../../skills/keystone/ki-repo/references/standard-repository.md)).
- **`RUNTIMES-6` checks the copy is tracked.** It checks the copy's shape and its `mode` and `commit` keys, not whether Git tracks the files; `ki` already warns when Git ignores a copy.
- **Git computes the hashes** the drift check compares, so the comparison is the one Git would make.

The change closed on 19 November 2026 with this carried here; its text at its last revision is [Runtimes and skill copies (13), gap 3](https://github.com/krisb/ki-cairn-store/blob/3fd8cee865304baf91d30708ac8c58df5b18270b/work/cairn/cairn.summit/13-runtimes-and-skill-copies.change.md#72-gaps).

## Boundary

`ki-repo`'s repository and configuration standards, the `RUNTIMES-6` rubric item and the managed `.gitignore` block, with `tools-ki`'s matching code where the Repository guild decides it is needed. It does not change what a vendored copy is, the moved-on note, which `tools-ki` builds for ki.tools, or which repositories vendor which skills.

## Pull

### Approach

Take the Repository guild's choice between options a) and b) (see Options under Discussion), then change `ki-repo`'s repository and configuration standards and the `RUNTIMES-6` rubric item to match: `RUNTIMES-6` fails a vendored copy Git does not track under either option; under option a) the managed `.gitignore` block also re-includes each skill declared `mode = "vendored"` and the drift check takes its hashes from `git ls-tree` on both sides. Any matching `tools-ki` code lands in that repository through its owner, where the guild decides it is needed. No Decision Record or guide changes, other than any guide found naming hand-written re-include lines.

### Acceptance

`ki repo audit --repo . --skill ki-repo` passes, and a repository whose vendored copy Git ignores fails `RUNTIMES-6`.

### Dependencies

The Repository guild's choice between the options, held by ki.guilds at its next review; any `tools-ki` change waits on that repository's owner.

### Open questions

Option a) or b), as set out under Options in Discussion; the choice does not block drafting the `RUNTIMES-6` tracking check, which both options share.

### Repositories

ki-agent-backpack (`skills/keystone/ki-repo`: the repository and configuration standards, the rubric source and its generated `rubric.md`); `tools-ki` only if the guild decides its code needs the change.

### Package

A new package under `work/ki.guilds`, kept by the Repository guild.

## Discussion

### Project

Decided overnight, 3 December 2026, under Kris's overnight grant (ki.summit Territory tidy (32), OTHER-RECORDS a): names `baseline-rollout`, as a finite fix to `ki-repo`'s audit so a repository's vendored copies meet the baseline, not open-ended skills upkeep.

Moved on 3 December 2026: Kris closed `baseline-rollout` as completed that day, and no other active Project serves a `ki-repo` audit and standards fix, so the record names the `foundations` theme as standards upkeep.

### Options

- a) Build all three: the managed block gains a re-include line for each skill declared `mode = "vendored"`, `RUNTIMES-6` fails a vendored copy Git does not track, and the drift check takes its hashes from `git ls-tree` on both sides. Recommended, medium confidence: each part removes a hand-kept rule, but the managed block writing per-skill lines is a new kind of block content the guild should weigh.
- b) Build only the tracking check in `RUNTIMES-6`, leaving the ignore lines to each repository and the hashing as it is.

### Handover

Carried from the Cairn summit by its guardian on 19 November 2026 for the Repository guild, held by ki.summit while ki.guilds has no one seated; Loreward routes it to the guild's next review or cancels it with the reason.
