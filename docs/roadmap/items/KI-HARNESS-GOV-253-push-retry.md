---
ki-id: KI-HARNESS-GOV-253
ki-area: GOV
title: Bounded push retry
ki-theme: foundations
ki-component: repository
ki-priority: low
ki-size: s
ki-assignee: work/ki.guilds
ki-status: cancelled
ki-resolution: rejected
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-02T08:11:00Z
ki-updated-at: 2026-12-03T07:43:20Z
---

# Bounded push retry

## Goal

The coordination and Git rules say whether a push that loses an uncontested append race may retry, and how often.

## Context

Personal Rig terra proposed up to five retries for a queue append losing a push race (since 28 October 2026). The coordination, delegation and Git rules distinguish an uncontested remote append from real divergence, peer-owned history, contested staging or content conflict, and no blind replay or retry policy has been adopted. It is one of the coordination and Git set, parked for the coordination guild's turn in the skills review.

Parked in ki.reg.guilds' legacy and carried into ki.guilds; on 26 November 2026 Loreward settled that all fourteen parked legacy questions come to this roadmap as triage records with their parked recommendations, dropping none, once ki.guilds was released (PARKED-TURNS, in [Skills-refresh proposals (20), Steps 5.3](https://github.com/krisb/ki-cairn-store/blob/97b6748506411a3fb5f7dbbe481d3a93a52b733e/work/ki/ki.guilds/20-skills-refresh-proposals.change.md#53-legacy-harvest-guild-harvest-settled-by-loreward-26-november-2026)). Kris released ki.guilds on 2 December 2026. The question's full text is in the [legacy discussions](https://github.com/krisb/ki-cairn-store/blob/52f61601eaa0cb3cadc635c31207050579c5ef65/work-legacy/batch-01-initial/ki/ki.reg.guilds/discussions.md). The queue appends it was raised for were `messages.md` lines, which have since gone, so the first check is whether any append race is left.

## Boundary

A retry rule for uncontested append races only; divergence, privacy and narrower push rules are not changed.

## Cancelled

Cancelled on 3 December 2026 as rejected, taking PUSH-RETRY a). Approved by Kris, 3 December 2026 (ROADMAP-CANCELS a, ki.summit change 35), on ki.guilds' Overnight decisions (70), §4 row 9. The current stop-and-bounded-conflict-run method stays, with no retry policy: the `messages.md` appends the retry was raised for have gone. Nothing is left outstanding.

## Discussion

### PUSH-RETRY: Decide whether any bounded retry is wanted

- a) Keep the current stop-and-bounded-conflict-run method, with no retry policy change. Recommended, high confidence: it uses the existing supported route and keeps every ownership and refusal guard.
- b) Qualify a bounded own-content-only retry for disjoint append races before adoption; the five-attempt count stays a proposal.
