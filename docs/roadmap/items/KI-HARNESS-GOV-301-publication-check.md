---
ki-id: KI-HARNESS-GOV-301
ki-area: GOV
title: Publication check
ki-kind: deliver
ki-purpose: governance
ki-theme: foundations
ki-component: keystone
ki-priority: medium
ki-size: l
ki-assignee: work/ki.guilds
ki-horizon: next
ki-status: draft
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-24T15:08:30Z
ki-updated-at: 2026-12-24T15:08:30Z
---

# Publication check

## Goal

The publication check is live in every public Knowledge Islands repository, so that nothing private can reach a public repository, and `ki-principal`, the Knowledge Islands Capital, is public again.

## Context

The publication check is a placement rule and a commit- and push-time check in public repositories' gates. The rule is in `ki-repo`'s [Visibility](../../../skills/keystone/ki-repo/references/standard-repository.md#49-visibility) section, and the check is `HOOK-7` in its [rubric](../../../skills/keystone/ki-repo/references/rubric.md): the placement check that ends each shape's canonical `pre-commit` and makes up its `pre-push`. Both have landed, and `ki-principal` carries the canonical `ki-repo-kb` hooks bound through `core.hooksPath`.

`ki-principal` is private as a holding step. The four files that named HNR's jobs and work are gone from every commit on its `main`, and every checkout on sol and terra is on the rewritten `main`. While it is private, the Knowledge Islands website's source links fail for outside readers.

The check is not yet live in substance, for two reasons found when this record was opened:

- **No HNR list.** The Cairn store holds a private-names list for Knowledge Islands only, `roster/territories/ki/private-names.txt`. HNR, the territory whose material the guard exists to keep out, has none, so the name check reads nothing for it.
- **History not clean.** `ki-principal`'s current tree holds no `*.report.md` and nothing under `+/_WORK/`, but its `main` history still holds 4,488 such paths, 663 of them reports outside `+/_WORK/`. The Visibility section requires a repository returning to public to have all three kinds of private material cleaned from its history first, and the hook never re-checks history already on the remote.

This record carries the remaining work of the Estate stocktake change in ki.apex, whose one open step was making `ki-principal` public again.

## Boundary

- Changing the placement rule or the hooks themselves, beyond fixing a fault this work finds.
- Any GitHub push ruleset or paid plan (PUB-RULESETS a).
- Hooks or failing checks in a repository shared with someone else, such as `kw-website` (SHARED-PROJECT a).
- Other territories' Capitals and their visibility.

## Pull

### Approach

First, the guardian writes `roster/territories/hnr/private-names.txt` in the Cairn store, on Kris's word, from the names HNR gives through Moss. Then the placement check is run over the whole of `ki-principal`'s `main` history, paths and names alike, and what it finds is cleared as Kris decides under the open question below. The fleet audit then confirms `HOOK-7` in every public repository with a commit gate. Last, `ki-principal`'s `.ki.toml` is set to `visibility = "public"` and its GitHub visibility changed, on Kris's word.

### Acceptance

- `roster/territories/hnr/private-names.txt` exists in the Cairn store, with the names HNR has given through Moss.
- The placement check, run over every commit on `ki-principal`'s `main`, refuses nothing: no `*.report.md`, nothing under `+/_WORK/` and no name from another territory's list.
- `ki repo audit --skill ki-repo` shows `HOOK-7` passing in every public repository that has a commit gate, shared repositories under SHARED-PROJECT a apart.
- `ki-principal`'s `.ki.toml` declares `visibility = "public"`, its GitHub visibility is public, and `VIS-1` passes.

### Dependencies

- **`ki-principal` goes public once the check is live.** Its return waits on the first three acceptance points; this record holds that step.
- **HNR's private names:** waits on Moss giving them and on Kris's word for the guardian to write the list.
- **The rule and hooks:** satisfied; they have landed in `ki-repo` and in `ki-principal`.

### Open questions

- **PUB-HISTORY: what to do with the reports and old work copies in `ki-principal`'s history.** Options:
  - **a. Rewrite the history again (recommended, medium confidence)** to remove every `*.report.md` and everything under `+/_WORK/` from every commit on `main`, with Kris force-pushing and every checkout reset, as for the four HNR files. Reports are where those files came from, and the Visibility section requires it. Cost: a second rewrite; GitHub's cached pull-request views keep the old files until its Support purges them.
  - **b. Accept the history as it stands** once the name check over it is clean, and add an exception to the Visibility section for a territory's own old work in its Capital. Cost: weakens the rule PUB-AUDIENCE rests on, and a report that names another territory in words not on its list would go public.
  - **c. Keep `ki-principal` private** and publish what outside readers need from another repository. Cost: the website's source links stay broken.

### Repositories

- `ki-principal`: its history and `.ki.toml`.
- `ki-cairn-store`: HNR's private-names list, written by the guardian.
- `ki-agent-backpack`: only to fix a fault in the hooks or rule that this work finds.

### Package

`ki.guilds`, kept by Gilder.

## Decisions

- **PUB-AUDIENCE a:** material naming HNR's jobs and work is for Kris and whoever HNR names through Moss, and lives only in the private Cairn store or HNR's private repositories.
- **PUB-VISIBILITY b:** `ki-principal` is private until its history is clean and the publication check is live.
- **PUB-FUTURE a:** the guard is a placement rule in `ki-repo`'s standard and a commit- and push-time check in public repositories' gates, refusing `*.report.md`, anything under `+/_WORK/` and any name on another territory's private list.
- **PUB-RULESETS a:** the `knowledgeislands` GitHub organisation stays on the free plan, and the public-repository guard is the pre-commit and pre-push hooks alone.
- **SHARED-PROJECT a:** in a repository shared with someone else, such as `kw-website`, `ki` adds its own files and runs audits as warnings, and never changes what the colleague owns or fails their commits.

## Discussion

### What the check must do

In a repository whose `.ki.toml` declares `visibility = "public"`, read at the revision being committed or pushed, the check refuses a path ending `.report.md` at any depth, any path under `+/_WORK/`, and any path or added line holding, as a whole word and ignoring case, a name from another territory's private list. At push time it checks every commit the remote lacks, including a file added and then removed. It reads the lists from the Cairn store that Cairn's own `config.toml` names, never from the repository it checks, skips the list of the repository's own Capital, and names only the path in a refusal, never the name. A private repository passes untouched, and a clone with no Cairn configuration has the paths checked alone.

### Where the guard stops

The hooks guard only what is committed or pushed after they are in place. History already on the remote is the owner's to clear before a repository turns public, which is why `ki-principal`'s history is part of this record rather than left to the hook.

### Other territories' lists

Only HNR's list is needed for `ki-principal` to go public, since PUB-AUDIENCE names HNR. Lists for the other territories follow when each one has names to keep out of public repositories; their absence warns nothing today, as the check reads only the lists that exist.
