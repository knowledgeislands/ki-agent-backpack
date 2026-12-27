---
ki-id: KI-HARNESS-GOV-273
ki-area: GOV
title: Delegation rule gaps
ki-theme: foundations
ki-component: agentic-ecosystems
ki-priority: medium
ki-size: m
ki-assignee: work/ki.guilds
ki-status: cancelled
ki-resolution: rejected
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-02T09:26:00Z
ki-updated-at: 2026-12-27T20:00:07Z
---

# Delegation rule gaps

## Goal

`ki-delegation` has a way to authorise two kinds of remote call its footers ban today, a Kris-approved provider change and the read-only checks a run needs to confirm its own work; `ki-coordination`'s inbox watch and heartbeat say how they live within the agent host's limit on a background command, agreeing with `ki-delegation`'s bounded waiter; and `ki-git` and the delegation briefs agree on whether a run rebases its own unpublished commits in its private worktree or makes merge commits.

## Context

Every authority footer bans any "GitHub API, cloud, network or messaging call" beyond its tier (`skills/agentic-ecosystems/ki-delegation/assets/rules-*.md`); the fetch grant lifts Git fetch only, and the machine grant local changes only (`standard-background-runs.md` 4.6.3). The provider-token rule (4.6.4) lets a run change a token's permission once Kris approves it, but grants no provider call itself. Three harvest items meet that wall:

- **PROVIDER-GO** (hnr.sop.main): no footer covers an attended, Kris-approved provider change, such as GitHub settings or Cloudflare Workers, DNS or Access. Proposed: a provider footer, like the release footer, naming each call.
- **Scoped read and sign-in grants** (hnr.prj.5g-emerge-p2ms3): live-page and Grafana or Cognito checks hit the network ban.
- **Confirm the deploy** (hnr.prj.site-robots): a site agent confirms its Workers Build succeeded after pushing `main`, through read-only GitHub check-run and status calls named in its brief; owner `ki-repo-website-cloudflare`, grant wording in `ki-delegation`.

Harvested from ki.reg.guilds' legacy and carried into ki.guilds; on 26 November 2026 Loreward settled that one read-only run checks the legacy's harvest items, feedback lines and parked queries against the backpack, drops what has landed and files the rest as triage records, each keeping its parked recommendation (GUILD-HARVEST). Kris released ki.guilds on 2 December 2026, and that day's run found this still open on backpack `main` at `927c5cc0c`. The items are in the [legacy harvest list](https://github.com/krisb/ki-cairn-store/blob/52f61601eaa0cb3cadc635c31207050579c5ef65/work-legacy/batch-01-initial/ki/ki.reg.guilds/skills/harvest.md).

## Boundary

`ki-delegation`'s tiers, grants, footer assets, waking rule and brief wording on rebasing, `ki-coordination`'s watcher wording, `ki-git`'s rule for a run's private worktree, and the deploy-confirmation step in `ki-repo-website-cloudflare`. The confidential and posting rules stay above every footer and grant.

## Cancelled

Cancelled on 27 December 2026 with Kris's agreement, in the Knowledge Islands roadmap cut: it is rule tidying, and nothing is failing. It leaves no outstanding change.

## Discussion

### PROVIDER-GO: How is a Kris-approved provider change authorised?

- a) A provider footer, like the release footer: only the provider calls the task names, one by one, under a cited decision, with the token rule unchanged. Recommended, medium confidence: the parked proposal, and it mirrors a tier that already works.
- b) A provider grant appended to the push footer.

### READ-GRANT: How does a run make read-only checks?

- a) A read grant that lifts the network ban for the read-only calls the task names (HTTP GETs to named hosts, named GitHub check-run and status reads), and nothing else; deploy confirmation uses it. Recommended, medium confidence: it keeps the rule that every remote call is named, and covers all three reports.
- b) Keep read checks with the coordinator in the foreground.

### Watcher time bound

`ki-coordination`'s inbox watch and heartbeat say how they live within the agent host's limit on a background command, and agree with `ki-delegation`'s bounded waiter.

`ki-coordination` gives the watcher "no timed bound" (`standard-coordination.md` line 206 and `standard-listening.md` line 71), while `ki-delegation`'s waking rule (`standard-background-runs.md` 4.9) has a coordinator keep "exactly one detached waiter … bounded at five minutes and re-armed after each wake" where the host gives no notice of its own. Claude Code also stops a background command at its own limit, two hours at most. Four harvest items found this in practice:

- a Claude Code listener is a background wait under the two-hour limit, re-armed at every wake, and `listening_status: on` holds only while it runs (personal.reg.household-sol);
- an unattended window's return timer must sit under the same limit, or be re-set; it died twice on 6 November 2026 (personal.reg.household-sol);
- the inbox watcher dies with its session and the runtime's background limit, so "no timed bound" is wrong: arm it with the longest limit and re-arm at every wake (ki.sop.main);
- the waiter bound conflict between the two skills (ki.sop.main).

**Boundary.** The watcher, heartbeat and waiter wording in `ki-coordination` and `ki-delegation`, and the listening status's truth while no watcher runs. No change to what wakes a session.

#### WATCH-BOUND: How is the watcher bounded?

- a) The watcher and waiter are one rule in both skills: armed with the agent host's longest background limit, or five minutes where the host's `wait` is the only wake, re-armed at every wake and on expiry, and `ki-listening_status` reads `off` whenever none is armed. Recommended, medium confidence: it matches what the runtimes do and the four reports.
- b) Keep "no timed bound" as the intent and add only that a host limit ends it, to be re-armed.

### Rebase in own worktree

`ki-git` and the delegation briefs agree on whether a run rebases its own unpublished commits in its private worktree or makes merge commits.

The shared primary checkout bans rebase. The written rules let a resolve run rebase its own unpublished commits in its private worktree before pushing, but since 31 October 2026 briefs told resolve runs to merge and never rebase; on 31 October and 1 November that gave nine extra merge commits in ki-principal out of 14. On 1 November Kris said rebasing "in some situations absolutely has merit … I prefer not to pollute a tree with mergers … Maybe with everything now happening with work trees, merging is more preferable". The blind review preferred merging, at medium confidence: once a run has merged or another session has pushed, a rebased branch can no longer simply fast-forward `main`, unpublished does not always mean unshared, and rebasing changes commit identities reviews refer to. It is one of the coordination and Git set, parked for the coordination guild's turn in the skills review.

**Boundary.** The rebase and merge rules for a run's private worktree in `ki-git` and `ki-delegation`, and the briefs and hold prompt that repeat them. The shared checkout's ban on rebase, stash and reset stays.

#### GIT-REBASE: May a run tidy its own commits into a straight line instead of making merge commits?

- a) Allow rebase only inside a run's private worktree, onto `origin/main`, checked again before pushing and fast-forwarding; merge commits where a rebase cannot settle cleanly. Recommended, medium confidence: it matches the rules as written and Kris's dislike of merge clutter, but his last words leaned towards merging.
- b) Prefer merge everywhere, accepting a branching history for never rewriting a commit.
- c) Keep things as they are, accepting the mismatch between the standard and practice.
- d) Also allow rebase in the shared checkout when clean and only this session's commits are unpublished. Not recommended: another session may commit at the same moment.

### Merged in

KI-HARNESS-GOV-275 and KI-HARNESS-GOV-252 were cancelled as merged into this record on 27 December 2026, in the consolidation pass of cairn.apex change 10, step 2, as parts of one piece of work. Each topic above carries its goal, context, boundary and open questions.
