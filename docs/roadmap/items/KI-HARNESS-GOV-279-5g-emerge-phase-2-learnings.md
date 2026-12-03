---
ki-id: KI-HARNESS-GOV-279
ki-area: GOV
title: 5G Emerge learnings
ki-theme: foundations
ki-component: repository
ki-priority: low
ki-size: m
ki-assignee: work/ki.guilds
ki-status: triage
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-02T09:26:00Z
ki-updated-at: 2026-12-03T02:58:24Z
---

# 5G Emerge learnings

## Goal

The four learnings 5G Emerge Phase 2 sent the guild that are still missing from the skills are each folded into their owner or let go on purpose.

## Context

On 8 November 2026 hnr.prj.5g-emerge-phase2 answered the guild's SKILL-HARVEST call with five learnings and their owners. The fifth, that a push to `main` deploys through Workers Builds, has landed in `ki-repo-website-cloudflare`. The other four are not in today's skills:

- generated data stamped from its source's modification time, and idempotence checked by hashing two runs' output: `ki-engineering`;
- Nunjucks helpers in Markdown and loop-generated tables: `ki-repo-website-content`, with the conform fix owned by `ki-authoring`;
- source documents read-only, with a data queries register: `ki-acquire`;
- rejected checklist items: `ki-authoring`.

The reply gave one line each, so the detail sits in the project's own repository, apps-io.5g-emerge.phase2.

Harvested from ki.reg.guilds' legacy and carried into ki.guilds; on 26 November 2026 Loreward settled that one read-only run checks the legacy's harvest items, feedback lines and parked queries against the backpack, drops what has landed and files the rest as triage records, each keeping its parked recommendation (GUILD-HARVEST, in [Skills-refresh proposals (20), Steps 5.3](https://github.com/krisb/ki-cairn-store/blob/97b6748506411a3fb5f7dbbe481d3a93a52b733e/work/ki/ki.guilds/20-skills-refresh-proposals.change.md#53-legacy-harvest-guild-harvest-settled-by-loreward-26-november-2026)). Kris released ki.guilds on 2 December 2026, and that day's run found this still open on backpack `main` at `927c5cc0c`. The learnings are in the [legacy decisions](https://github.com/krisb/ki-cairn-store/blob/52f61601eaa0cb3cadc635c31207050579c5ef65/work-legacy/batch-01-initial/ki/ki.reg.guilds/decisions.md), under 8 November 12:22 GMT.

## Boundary

Reading the detail from apps-io.5g-emerge.phase2 and folding each learning into its named owner skill. No change to the site.

## Discussion

### PHASE2-LEARNINGS: How are the four learnings taken in?

- a) One read-only run reads each learning's working form in apps-io.5g-emerge.phase2, then each lands in its owner skill as a short rule or pattern, or is let go with a reason where it is project-specific. Recommended, medium confidence: the owners are named, but the one-line reply is too thin to write rules from.
- b) Ask the project's work to write each up first.
