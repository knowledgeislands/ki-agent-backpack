---
ki-id: KI-HARNESS-GOV-290
ki-area: GOV
title: Format sweep on landing
ki-theme: foundations
ki-component: authoring
ki-priority: medium
ki-size: s
ki-assignee: work/ki.guilds
ki-status: triage
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-04T08:52:00Z
ki-updated-at: 2026-12-04T08:52:00Z
---

# Format sweep on landing

## Goal

A changed format rule reaches every live work package on the day it lands, wherever a script can check it, rather than package by package as each is next worked on.

## Context

This build, the format sweep on landing, is one backpack unit, ready for a run. The rule: "when a changed format rule has a scripted check, the landing session runs it over every live package the same day, fixing what is mechanical and messaging each package owner otherwise; it goes into `ki-authoring`'s format landing." Until it lands, a changed format rule reaches live packages only when each is next worked on.

## Boundary

The rule in `ki-authoring`'s format landing, where the change format and its siblings say how a format change lands. It does not add scripted checks to rules that have none, and it does not itself sweep any package.

## Discussion

### Review of what landed

The owner's review of what landed under LAND-THEN-REVIEW rides on this record and on the other build records, KI-HARNESS-GOV-265 and KI-HARNESS-GOV-291 to -294, as each build's review once it lands. What already waits on that review on the backpack's `main`:

- batch 1, `10757056d` to `8bd0aca8a`, and batch 2, `e5abbcf97` to `9be4b4d2e`;
- `ki-repo-website-cloudflare`'s BUILDS-ONLY and SIGNIN-PRIVATE, `be21da5c2`;
- the bot concept, the `system.bot` card and the `ki-agentic-bots` skill, `4a18ad7df` and `995cf97d6`;
- the presentation format, `c07a418fe`;
- the Agentic ecosystems guild's rename, `469bab6a4` and `f52d0ea5c`.

It waits on the owner.

### Questions

None.
