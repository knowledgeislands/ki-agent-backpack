---
ki-id: KI-HARNESS-GOV-290
ki-area: GOV
title: Format landing rules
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
ki-updated-at: 2026-12-27T11:55:00Z
---

# Format landing rules

## Goal

A changed format rule reaches every live work package on the day it lands, wherever a script can check it, and diagrams manifests and the shared lint configuration follow the house TOML rule for multiline arrays like every other TOML file.

## Context

This build, the format sweep on landing, is one backpack unit, ready for a run. The rule: "when a changed format rule has a scripted check, the landing session runs it over every live package the same day, fixing what is mechanical and messaging each package owner otherwise; it goes into `ki-authoring`'s format landing." Until it lands, a changed format rule reaches live packages only when each is next worked on.

## Boundary

The rule in `ki-authoring`'s format landing, where the change format and its siblings say how a format change lands. It does not add scripted checks to rules that have none, and it does not itself sweep any package.

## Discussion

### Review of what landed

The owner's review of what landed under LAND-THEN-REVIEW rides on this record and on the other build records, as each build's review once it lands; the TOML-arrays build rides here too, folded into this record. What already waits on that review on the backpack's `main`:

- batch 1, `10757056d` to `8bd0aca8a`, and batch 2, `e5abbcf97` to `9be4b4d2e`;
- `ki-repo-website-cloudflare`'s BUILDS-ONLY and SIGNIN-PRIVATE, `be21da5c2`;
- the bot concept, the `system.bot` card and the `ki-agentic-bots` skill, `4a18ad7df` and `995cf97d6`;
- the presentation format, `c07a418fe`;
- the Agentic ecosystems guild's rename, `469bab6a4` and `f52d0ea5c`.

It waits on the owner.

### Questions

None.

### TOML arrays in manifests

Diagrams manifests and the shared lint configuration follow the house TOML rule like every other TOML file: a multiline array holds one element per line with a trailing comma.

TOML-ARRAYS was to go with FORMAT-SWEEP-CHECKED, ready for a run. The rule: "`ki-authoring`'s TOML rule of multiline arrays, one element per line with a trailing comma, holds for diagrams manifests too: `ki-diagrams`' exemplar and tests change, the shared `.rumdl.toml` exclude array gains its trailing comma, and other manifests, such as ki-specifications' `docs/diagrams/diagrams.toml`, follow at their next conform." Its change row reads: before, "Inline arrays in manifests"; after, "Multiline arrays, as `ki-authoring`'s TOML rule sets".

**Boundary.** `ki-diagrams`' exemplar manifest and its tests, and the shared `.rumdl.toml` exclude array. Other repositories' manifests follow at their next conform, in those repositories.

#### Review

Lands under LAND-THEN-REVIEW; the owner's review of it rides on this record, as KI-HARNESS-GOV-290 sets out for these builds.

#### Questions

None.

### Merged in

KI-HARNESS-GOV-291 was cancelled as merged into this record on 27 December 2026, in the consolidation pass of cairn.apex change 10, step 2, as parts of one piece of work. Each topic above carries its goal, context, boundary and open questions.
