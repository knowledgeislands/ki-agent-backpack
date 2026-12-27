---
ki-id: KI-HARNESS-GOV-274
ki-area: GOV
title: Demo credentials behind Access
ki-theme: foundations
ki-component: repository
ki-priority: medium
ki-size: s
ki-assignee: work/ki.guilds
ki-status: cancelled
ki-resolution: merged
ki-resolution-target: KI-HARNESS-GOV-279
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-02T09:26:00Z
ki-updated-at: 2026-12-27T11:55:00Z
---

# Demo credentials behind Access

## Goal

The ban on credentials in tracked files and Kris's narrow exception for demo credentials on one Access-protected site agree in writing, so that no run infers permission from Access alone.

## Context

hnr.prj.5g-emerge-p2ms3 reported in November 2026 that Kris allowed demo credentials on its Access-protected site only, a narrow exception that the house ban on credentials in tracked files does not mention. Its learning: never infer permission from Access alone. No backpack standard names the exception or the rule that Access is not permission (`ki-repo-website-cloudflare`'s credential section, 4.7, covers Cloudflare's own credentials only).

Harvested from ki.reg.guilds' legacy and carried into ki.guilds; on 26 November 2026 Loreward settled that one read-only run checks the legacy's harvest items, feedback lines and parked queries against the backpack, drops what has landed and files the rest as triage records, each keeping its parked recommendation (GUILD-HARVEST). Kris released ki.guilds on 2 December 2026, and that day's run found this still open on backpack `main` at `927c5cc0c`. The item is in the [legacy harvest list](https://github.com/krisb/ki-cairn-store/blob/52f61601eaa0cb3cadc635c31207050579c5ef65/work-legacy/batch-01-initial/ki/ki.reg.guilds/skills/harvest.md).

## Boundary

The wording of the credentials ban where it lives, in `ki-engineering` and `ki-repo-website-cloudflare`, and where a site-specific exception is recorded. No credential is moved or read from here.

## Cancelled

Cancelled on 27 December 2026 as merged into KI-HARNESS-GOV-279, in the consolidation pass of cairn.apex change 10, step 2: each is one learning from the same harvest of HNR project work, to be placed in its owner skill or let go, in one pass. Its goal, context, boundary and open questions are carried in that record's Discussion under "Demo credentials behind Access". Nothing else is left outstanding.

## Discussion

### DEMO-CREDS: Where does an exception like this live?

- a) The ban stays absolute in the standards, which add that Access never counts as permission; a site-specific exception is a Decision Record in that site's repository, citing Kris's words, and the checker honours only an exception so recorded. Recommended, medium confidence: it keeps the house rule simple and makes each exception visible where it applies.
- b) Add a demo-credentials allowance to the standard for any Access-protected site.
