---
ki-id: KI-HARNESS-GOV-261
ki-area: GOV
title: Skills review leftovers
ki-theme: foundations
ki-priority: medium
ki-size: l
ki-assignee: work/ki.summit
ki-status: triage
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-02T08:16:49Z
ki-updated-at: 2026-12-02T08:16:49Z
---

# Skills review leftovers

## Goal

The rest of the Cairn summit's Skills review lands, so that every skill is as the review left it and nothing it decided waits in a closed change.

## Context

The Cairn summit's [Skills review (10)](https://github.com/krisb/ki-cairn-store/blob/b67568a20/work/cairn/cairn.summit/10-skills-review.change.md#1-introduction) reviewed every guild and bottomed out all 66 skills with Kris. What it left is its [step 7](https://github.com/krisb/ki-cairn-store/blob/b67568a20/work/cairn/cairn.summit/10-skills-review.change.md#5-steps):

- `ki-coordination` cut down: words cut hard, examples and detail moved into sub-documents so the skill and its output style reveal themselves progressively, one source for the output style, and the word-budget test sized to what is kept; `ki-delegation`'s background-run standard gets the same treatment.
- The canonical hook headers' old asset paths for `ki-repo-project` and `ki-repo-homebrew-tap`, corrected in one sweep at the next hook-text change.
- The tokenomics resolvers' gaps, fixed in a rubric change at the next Environment refresh: the 12-deep import walk against Claude's documented four-hop cap, the unobserved `AGENTS.md`, `CLAUDE.local.md` and Codex's `AGENTS.override.md`, and Codex's unobserved 32 KiB cap.
- Rubric criteria for `ki-env-binding-chezmoi`'s hook-registration standard, at its next refresh.
- `packages-tessera` declaring `ki-design-system` once its design moves into `docs/design/design-system/`.

It also takes the review's [open questions](https://github.com/krisb/ki-cairn-store/blob/b67568a20/work/cairn/cairn.summit/10-skills-review.change.md#71-questions) PRUNE-NOASK, VOICE-NAME, NATTER-ROUTING, REVISED-UNTRAILED, TESSERA-DR-CODE, TESSERA-OVERLAY and TESSERA-LOCKED-COPIES; the absence checks left open in [Mechanical checks (63)](https://github.com/krisb/ki-cairn-store/blob/b67568a20/work/cairn/cairn.summit/63-mechanical-checks.change.md#open), Gilder's to build; and the regular activities of [Regular rounds (64)](https://github.com/krisb/ki-cairn-store/blob/b67568a20/work/cairn/cairn.summit/64-regular-rounds.change.md#steps), ironed out and registered under `ki-work-recurring`.

Handed over by the Cairn summit's keeper from its Held, reviewed on 2 December 2026 at Kris's request, and captured for ki.summit the same day.

## Boundary

The items and questions named above only. It does not reopen any guild's decisions, change a skill's rules beyond what each item names, or answer the open questions without Kris.

## Discussion

### Timing

Three items wait on an occasion rather than a build order: the hook headers on the next hook-text change, the tokenomics gaps on the next Environment refresh, and the chezmoi criteria on that skill's next refresh. The Tessera declaration waits on the design move.

### Where the questions land

Each question carries a recommended option in the Skills review, not yet blind reviewed. PRUNE-NOASK, VOICE-NAME, NATTER-ROUTING and REVISED-UNTRAILED concern the Cairn store and the voice room as much as the skills, so their changes may land outside this repository.
