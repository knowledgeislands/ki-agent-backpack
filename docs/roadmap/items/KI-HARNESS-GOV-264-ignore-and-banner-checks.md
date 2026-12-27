---
ki-id: KI-HARNESS-GOV-264
ki-area: GOV
title: Ignore and banner checks
ki-theme: foundations
ki-component: keystone
ki-priority: low
ki-size: s
ki-assignee: work/ki.guilds
ki-status: cancelled
ki-resolution: merged
ki-resolution-target: KI-HARNESS-GOV-262
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-02T09:26:00Z
ki-updated-at: 2026-12-27T11:55:00Z
---

# Ignore and banner checks

## Goal

`ki-repo`'s configuration checks catch two cases they pass today: a `node_modules` symlink the managed ignore rule misses, and an unrecognised `.ki.toml` neighbourhood banner.

## Context

Two Valle Armonia findings, routed to the harness as feedback on 23 and 25 October 2026:

- **FILES-6 and a `node_modules` symlink.** The managed `node_modules/` rule does not match a symlink, and FILES-6's `LEGACY_EQUIVALENTS` in `skills/keystone/ki-repo/scripts/rubric/contexts/gitignore.ts` still strips `/node_modules` and `node_modules` as legacy equivalents, even from the unmanaged section. In apps-vallearmonia.com a replay committed a dangling `node_modules` symlink to `main` (`ece7827`), which hung Workers Builds' `bun install`; the repository fixed it locally (`a13802c`). The reporter proposed making the managed rule symlink-safe (`node_modules` without the slash) or no longer treating `/node_modules` as legacy.
- **FILES-9 and an unknown banner.** The configuration checker accepts an unrecognised banner such as `# Governance runtime` without comment, so FILES-9 passes while the configuration standard's exact ordered banners (`standard-configuration.md` 4.2.1) are not met; apps-vallearmonia.com and apps-markhowarth.com both carried it.

Harvested from ki.reg.guilds' legacy and carried into ki.guilds; on 26 November 2026 Loreward settled that one read-only run checks the legacy's harvest items, feedback lines and parked queries against the backpack, drops what has landed and files the rest as triage records, each keeping its parked recommendation (GUILD-HARVEST). Kris released ki.guilds on 2 December 2026, and that day's run found this still open on backpack `main` at `927c5cc0c`. The reports are in the [baseline rollout's messages](https://github.com/krisb/ki-cairn-store/blob/52f61601eaa0cb3cadc635c31207050579c5ef65/work-legacy/batch-01-initial/ki/ki.sop.main/folded/ki.prj.baseline-rollout/messages.md), PRODUCT-RECORDS and HARNESS-FEEDBACK lines.

## Boundary

The managed ignore rule, FILES-6's legacy equivalents and FILES-9's banner check in `ki-repo`, with their tests. No change to the banner set itself.

## Cancelled

Cancelled on 27 December 2026 as merged into KI-HARNESS-GOV-262, in the consolidation pass of cairn.apex change 10, step 2: each is a small checker defect an island reported through the same harvest, fixed and tested in one pass. Its goal, context, boundary and open questions are carried in that record's Discussion under "Ignore and banner checks". Nothing else is left outstanding.

## Discussion

### IGNORE-SYMLINK: How should the ignore contract cover a `node_modules` symlink?

- a) Make the managed rule `node_modules` without the trailing slash, so it matches a directory or a symlink, and stop folding a bare `node_modules` into the managed one. Recommended, medium confidence: the reporter's first option, one line in the managed block, and it fixes every repository at its next conform.
- b) Keep `node_modules/` and stop treating `/node_modules` as a legacy equivalent, so a repository may carry both.

### BANNER-UNKNOWN: Should FILES-9 fail an unrecognised banner?

- a) Yes: a comment in banner form that is not one of the five neighbourhood banners fails FILES-9 and CONFORM proposes the right banner. Recommended, high confidence: the standard already fixes the exact banners, so the checker is only catching up.
- b) Warn only, leaving decorative comments to review.
