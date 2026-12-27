---
ki-id: KI-HARNESS-GOV-252
ki-area: GOV
title: Rebase in own worktree
ki-theme: foundations
ki-component: repository
ki-priority: low
ki-size: s
ki-assignee: work/ki.guilds
ki-status: cancelled
ki-resolution: merged
ki-resolution-target: KI-HARNESS-GOV-273
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-02T08:11:00Z
ki-updated-at: 2026-12-27T11:56:00Z
---

# Rebase in own worktree

## Goal

`ki-git` and the delegation briefs agree on whether a run rebases its own unpublished commits in its private worktree or makes merge commits.

## Context

The shared primary checkout bans rebase. The written rules let a resolve run rebase its own unpublished commits in its private worktree before pushing, but since 31 October 2026 briefs told resolve runs to merge and never rebase; on 31 October and 1 November that gave nine extra merge commits in ki-principal out of 14. On 1 November Kris said rebasing "in some situations absolutely has merit … I prefer not to pollute a tree with mergers … Maybe with everything now happening with work trees, merging is more preferable". The blind review preferred merging, at medium confidence: once a run has merged or another session has pushed, a rebased branch can no longer simply fast-forward `main`, unpublished does not always mean unshared, and rebasing changes commit identities reviews refer to. It is one of the coordination and Git set, parked for the coordination guild's turn in the skills review.

Parked in ki.reg.guilds' legacy and carried into ki.guilds; on 26 November 2026 Loreward settled that all fourteen parked legacy questions come to this roadmap as triage records with their parked recommendations, dropping none, once ki.guilds was released (PARKED-TURNS). Kris released ki.guilds on 2 December 2026. The question's full text is in the [legacy discussions](https://github.com/krisb/ki-cairn-store/blob/52f61601eaa0cb3cadc635c31207050579c5ef65/work-legacy/batch-01-initial/ki/ki.reg.guilds/discussions.md).

## Boundary

The rebase and merge rules for a run's private worktree in `ki-git` and `ki-delegation`, and the briefs and hold prompt that repeat them. The shared checkout's ban on rebase, stash and reset stays.

## Cancelled

Cancelled on 27 December 2026 as merged into KI-HARNESS-GOV-273, in the consolidation pass of cairn.apex change 10, step 2: it is another place where the background-run rules and the briefs disagree with what runs do, settled in the same pass over the same standards. Its goal, context, boundary and open questions are carried in that record's Discussion under "Rebase in own worktree". Nothing else is left outstanding.

## Discussion

### GIT-REBASE: May a run tidy its own commits into a straight line instead of making merge commits?

- a) Allow rebase only inside a run's private worktree, onto `origin/main`, checked again before pushing and fast-forwarding; merge commits where a rebase cannot settle cleanly. Recommended, medium confidence: it matches the rules as written and Kris's dislike of merge clutter, but his last words leaned towards merging.
- b) Prefer merge everywhere, accepting a branching history for never rewriting a commit.
- c) Keep things as they are, accepting the mismatch between the standard and practice.
- d) Also allow rebase in the shared checkout when clean and only this session's commits are unpublished. Not recommended: another session may commit at the same moment.
