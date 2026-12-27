---
ki-id: KI-HARNESS-GOV-295
ki-area: GOV
title: Website e2e skill port
ki-theme: foundations
ki-component: repository
ki-priority: medium
ki-size: m
ki-assignee: work/ki.guilds
ki-status: cancelled
ki-resolution: rejected
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-04T08:58:00Z
ki-updated-at: 2026-12-27T13:10:00Z
---

# Website e2e skill port

## Goal

A site a Capital owns can be given browser tests the house way, from a skill in the Repository guild, `ki-repo-website-e2e`, ported from the `ki-e2e` draft once its four open questions are answered.

## Context

The step: "the draft carried onto the backpack's `main` as `skills/repository/ki-repo-website-e2e/`, with the rename through it and the catalogue and diagrams regenerated." The name and the Repository guild were settled.

The draft is the six files of `skills/governance/ki-e2e/` at `c8272712e`: `SKILL.md`, `references/standards-e2e.md`, `references/sources.md`, `assets/e2e.config.ts`, `assets/show.ts` and `assets/report.ts`, on the `ki-e2e` branch of 2 November 2026, which forks from `main` at `f4723b705`. Against `main` at the fork the draft also changes 11 generated files or one-line counts outside the skill: the skill counts and catalogue in `README.md` and the shelf's page, the Records and code area's Code group in `ki-repo-harness`' `skill-functions.ts`, and the skill map and records-and-code diagrams in `docs/diagrams/`. The port regenerates these rather than carrying them.

## Boundary

The skill moved to `skills/repository/ki-repo-website-e2e/` and renamed through its files, with the catalogue, counts and diagrams regenerated. What the skill says about testing a site is settled by the four questions below, not by the port. The pending-changes check is ki.tools' work, in `tools-ki`. Removing the draft branch is the owner's call.

## Cancelled

Cancelled as rejected, on Kris's agreed roadmap list: no website browser-test skill is to be ported from the `ki-e2e` draft. Nothing is left outstanding.

## Discussion

### Release

The change has the port wait on the skills model talk and on the four questions below, which are put to the owner before the port. **Blocked:** Gilder · since 2026-12-04 · on the owner's answers to E2E-ADOPT, E2E-KIND, E2E-OFFRAMP and E2E-HELPERS

### Open questions

The draft's four queries, parked since 2 November 2026 with a blind review of that day, copied word for word as the change, gap 1, carries them.

#### E2E-ADOPT - Review and land the draft

since 2026-11-02 · from run/ki-e2e-draft (E2E-WAY) · blind review 2 November differs

**Context:** The skill is drafted on the local branch `ki-e2e`, two commits ahead of `main`, with tests, type check and audits passing. The brief asked for it unpublished, for your review. Under this repository's way of working, an approved change is fast-forwarded into `main` and then pushed.

The blind review prefers b): try it in one real site first, running SETUP and EVIDENCE with the pinned runner, before landing it in the harness.

**Query:** Should the `ki-e2e` branch be fast-forwarded into `main` once you have reviewed it?

**Options:**

a) (recommended, confidence medium - the checks pass, but the versions have not been checked against the package itself) Review it, then have a run fast-forward it into `main` and push. Remove the worktree and branch afterwards.

b) First have a run install e2e 0.22.0 in a test site and try SETUP and EVIDENCE end to end, then decide.

#### E2E-KIND - Process skill now, or a governance standard with checks

since 2026-11-02 · from run/ki-e2e-draft (E2E-WAY) · blind review 2 November agrees

**Context:** I drafted `ki-e2e` as a process skill: it runs only when asked for, and has no automatic checks. A governance skill would add automatic checks, for example that the versions are pinned, telemetry is off and the output folder is ignored. Those checks would then run in the audit of every site that declares the skill, but they need a set of check definitions written in code first.

**Query:** Should `ki-e2e` stay a process skill for now?

**Options:**

a) (recommended, confidence high - reviewed; the practice is one pilot old, and checks are easier to add once a second site has used it) Keep it a process skill for now. Capture a later work item to turn it into a governance skill with checks once two sites use it.

b) Turn it into a governance skill with automatic checks before it lands.

#### E2E-OFFRAMP - Have the neighbouring skills point to ki-e2e

since 2026-11-02 · from run/ki-e2e-draft (E2E-WAY) · blind review 2 November agrees

**Context:** `ki-e2e`'s description sends unit testing to `ki-engineering` and site structure to `ki-repo-website`. Neither of those skills mentions `ki-e2e` yet. The skills standard asks for each pair of overlapping skills to point to each other, but editing other skills' descriptions was outside this brief, and the audit did not flag it.

**Query:** Should `ki-engineering` and `ki-repo-website` gain a one-line pointer to `ki-e2e` for browser tests?

**Options:**

a) (recommended, confidence high - this is what the skills standard asks for, and it is a small text change) Yes, add it in a follow-up commit on the same branch before it lands.

b) Leave them as they are.

#### E2E-HELPERS - How sites get the helpers

since 2026-11-02 · from run/ki-e2e-draft (E2E-WAY) · blind review 2 November agrees

**Context:** The helpers are in the skill's `assets/`, and a site copies them unchanged into its `e2e/` folder. Copies can drift from the skill's version. A shared package would avoid that, but publishing a package needs your approval.

**Query:** Are copied helpers acceptable for now?

**Options:**

a) (recommended, confidence high - reviewed; it avoids publishing anything, and the files say not to edit them) Yes, copy them for now. Revisit with a drift check, or a pinned Git reference, once several sites use them.

b) Make them a shared package now.

### Since the queries were written

The queries predate the port's name and place: `ki-e2e` is now `ki-repo-website-e2e`, in `skills/repository/`, and the local branch is mirrored as `wip/ki-e2e` on the remote. They are kept as written; the answers apply to the ported skill.
