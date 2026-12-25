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
ki-updated-at: 2026-12-25T21:30:00Z
---

# Publication check

## Goal

The publication check is live in every public Knowledge Islands repository, so that nothing private can reach a public repository, and `ki-principal`, the Knowledge Islands Capital, is public again.

## Context

The publication check is a placement rule and a commit- and push-time check in public repositories' gates. The rule is in `ki-repo`'s [Visibility](../../../skills/keystone/ki-repo/references/standard-repository.md#49-visibility) section, and the check is `HOOK-7` in its [rubric](../../../skills/keystone/ki-repo/references/rubric.md): the placement check that ends each shape's canonical `pre-commit` and makes up its `pre-push`. Both have landed, and `ki-principal` carries the canonical `ki-repo-kb` hooks bound through `core.hooksPath`.

`ki-principal` is private as a holding step. The four files that named HNR's jobs and work are gone from every commit on its `main`, and every checkout on sol and terra is on the rewritten `main`. While it is private, the Knowledge Islands website's source links fail for outside readers.

The check is not yet live in substance, for two reasons found when this record was opened:

- **No HNR list.** The Cairn store holds a private-names list for Knowledge Islands only, `roster/territories/ki/private-names.txt`. HNR, the territory whose material the guard exists to keep out, has none, so the name check reads nothing for it.
- **History not clean.** `ki-principal`'s current tree holds no `*.report.md` and nothing under `+/_WORK/`, but its `main` history still holds 4,488 such paths, 663 of them reports outside `+/_WORK/`. The Visibility section requires a repository returning to public to have all three kinds of private material cleaned from its history first, and the hook never re-checks history already on the remote. Kris decided to rewrite it again, widening the scope to the old `+/` folders no longer in the current tree, and that rewrite has landed (see Dependencies).
- **One private file still in past commits.** One private file under `+/_harbour/` has been moved to the private sources store at `e3faea0c8`. It was still in the tree when the rewrite ran, so the rewrite kept it, and every commit on `main` from `e5e74e862` to `e3faea0c8`, about 100, holds it. It is neither a report nor under `+/_WORK/`, so the placement check would not find it: it has to be named.

This record carries the remaining work of the Estate stocktake change in ki.apex, now closed, whose one open step was making `ki-principal` public again; every decision that change held is in Decisions below.

## Boundary

- Changing the placement rule or the hooks themselves, beyond fixing a fault this work finds.
- Any GitHub push ruleset or paid plan.
- Hooks or failing checks in a repository shared with someone else, such as `kw-website`.
- Other territories' Capitals and their visibility.

## Pull

### Approach

First, `ki-principal`'s history is rewritten again : a private `git bundle` of `main` is kept, the rewritten history is force-pushed on Kris's express word, and every checkout on sol and terra is reset. Then the guardian writes `roster/territories/hnr/private-names.txt` in the Cairn store, on Kris's word, from the names HNR gives through Moss. Then that one private file is removed from every commit by a further rewrite, on Kris's express word, kept undoable by a private bundle as before. Then the placement check is run over the whole of `ki-principal`'s `main` history, paths and names alike, together with a sweep for other territories' private terms, and anything either finds is cleared before going on. The fleet audit then confirms `HOOK-7` in every public repository with a commit gate. Last, `ki-principal`'s `.ki.toml` is set to `visibility = "public"` and its GitHub visibility changed, on Kris's word.

### Acceptance

- A private `git bundle` of `ki-principal`'s `main` from before the rewrite is kept, and every checkout on sol and terra is on the rewritten `main`.
- The private file moved out at `e3faea0c8` is in no commit on `ki-principal`'s `main`.
- `roster/territories/hnr/private-names.txt` exists in the Cairn store, with the names HNR has given through Moss.
- The placement check, run over every commit on `ki-principal`'s rewritten `main`, refuses nothing: no `*.report.md`, nothing under `+/_WORK/` and no name from another territory's list; and a sweep of that history for other territories' private terms finds none.
- `ki repo audit --skill ki-repo` shows `HOOK-7` passing in every public repository that has a commit gate, shared repositories apart.
- `ki-principal`'s `.ki.toml` declares `visibility = "public"`, its GitHub visibility is public, and `VIS-1` passes.

### Dependencies

- **The history rewrite:** run by Kitteth on Kris's express word; released when the rewritten history is pushed and every checkout is reset. Landed: a private bundle of the old history is kept sealed outside Git, and it verifies and holds every original object. 4,784 paths, none in the current tree, went from every commit: the 4,488 report and `+/_WORK/` paths and the 296 other `+/` paths no longer in the tree. Commits left empty were dropped, so `main` went from 6,194 to 1,182 commits. On Kris's word, a few private mentions in two files were replaced across history with neutral invented text. On the rewritten history no listed path remains, gitleaks finds no secrets, and a sweep for other territories' private terms is clean. `origin/main` is `6d8284b4`, force-pushed with lease. The checkouts on sol and terra are level at the rewritten `main`, with no local work lost. Released.
- **The private file's removal:** a further rewrite of `main`, which under the store's no-squashing rule needs Kris's express consent, or Kris runs it himself. It can run before the new private `ki-principal` is made from the rewritten `main`, so the new repository never holds the file and needs no force-push; the file then survives only in the private archive and a sealed bundle.
- **GitHub's closed pull-request refs:** `refs/pull/1`, `2` and `3` still hold the original history, and no push can rewrite them. Under PR-REFS a they are left behind in a private archive: today's repository is renamed `ki-principal-archive`, and a new private `ki-principal` is made from the rewritten history. The rename, the new repository and the visibility change each wait on Kris's word, as the store's ki.apex change 90 sets.
- **`ki-principal` goes public once the check is live.** Its return waits on the first three acceptance points; this record holds that step.
- **HNR's private names:** waits on Moss giving them and on Kris's word for the guardian to write the list.
- **The rule and hooks:** satisfied; they have landed in `ki-repo` and in `ki-principal`.

### Open questions

None.

### Repositories

- `ki-principal`: its history and `.ki.toml`.
- `ki-cairn-store`: HNR's private-names list, written by the guardian.
- `ki-agent-backpack`: only to fix a fault in the hooks or rule that this work finds.

### Package

`ki.guilds`, kept by Gilder.

## Decisions

- before `ki-principal` goes public, its history is rewritten again, in the blind review's amended scope. A private `git bundle` of `main` as it stood before the rewrite is kept first; then every `*.report.md` and `+/_WORK/` path this record found, about 4,488, and the 296 other `+/` paths no longer in the current tree (`+/_THREADS/`, `+/_CHECKPOINTS/`, `+/_HARBOUR/`, `+/_ACQUIRE/` and the like) go from every commit, about 4,800 paths in all. The rewritten history is force-pushed and the checkouts on sol and terra are reset; the repository stays private until the rewritten history passes the placement check and a sweep for other territories' private terms. Why: run reports and old `+/` folders are where the leaked HNR files came from, the bundle makes the rewrite undoable in substance, and the widened scope leaves none of the old `+/` folders behind. Costs accepted: a second rewrite; five links pinning a `ki-principal` commit break; GitHub's cached pull-request views keep the old files until its Support clears them.
- the three closed pull-request refs holding the pre-rewrite history are cleared by leaving that repository behind. Rename today's `knowledgeislands/ki-principal` to `ki-principal-archive` and keep it private, then create a new private `ki-principal` from the rewritten history.
- material naming HNR's jobs and work is for Kris and whoever HNR names through Moss, and lives only in the private Cairn store or HNR's private repositories.
- `ki-principal` is private until its history is clean and the publication check is live. It stays private until Kris's next word on publishing.
- the guard is a placement rule in `ki-repo`'s standard and a commit- and push-time check in public repositories' gates, refusing `*.report.md`, anything under `+/_WORK/` and any name on another territory's private list.
- the `knowledgeislands` GitHub organisation stays on the free plan, and the public-repository guard is the pre-commit and pre-push hooks alone.
- in a repository shared with someone else, such as `kw-website`, `ki` adds its own files and runs audits as warnings, and never changes what the colleague owns or fails their commits.

## Discussion

### What the check must do

In a repository whose `.ki.toml` declares `visibility = "public"`, read at the revision being committed or pushed, the check refuses a path ending `.report.md` at any depth, any path under `+/_WORK/`, and any path or added line holding, as a whole word and ignoring case, a name from another territory's private list. At push time it checks every commit the remote lacks, including a file added and then removed. It reads the lists from the Cairn store that Cairn's own `config.toml` names, never from the repository it checks, skips the list of the repository's own Capital, and names only the path in a refusal, never the name. A private repository passes untouched, and a clone with no Cairn configuration has the paths checked alone.

### Where the guard stops

The hooks guard only what is committed or pushed after they are in place. History already on the remote is the owner's to clear before a repository turns public, which is why `ki-principal`'s history is part of this record rather than left to the hook.

### Other territories' lists

Only HNR's list is needed for `ki-principal` to go public, since PUB-AUDIENCE names HNR. Lists for the other territories follow when each one has names to keep out of public repositories; their absence warns nothing today, as the check reads only the lists that exist.
