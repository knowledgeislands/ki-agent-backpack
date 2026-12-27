---
ki-id: KI-HARNESS-GOV-279
ki-area: GOV
title: Demo credentials behind Access
ki-theme: foundations
ki-component: repository
ki-priority: low
ki-size: s
ki-assignee: work/ki.guilds
ki-status: cancelled
ki-resolution: merged
ki-resolution-target: KI-HARNESS-GOV-269
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-02T09:26:00Z
ki-updated-at: 2026-12-27T13:50:00Z
---

# Demo credentials behind Access

## Goal

The ban on credentials in tracked files and Kris's narrow exception for demo credentials on one Access-protected site agree in writing, so that no run infers permission from Access alone.

## Context

hnr.prj.5g-emerge-p2ms3 reported that Kris allowed demo credentials on its Access-protected site only, a narrow exception that the house ban on credentials in tracked files does not mention. Its learning: never infer permission from Access alone. No backpack standard names the exception or the rule that Access is not permission (`ki-repo-website-cloudflare`'s credential section, 4.7, covers Cloudflare's own credentials only).

## Boundary

The wording of the credentials ban where it lives, in `ki-engineering` and `ki-repo-website-cloudflare`, and where a site-specific exception is recorded. No credential is moved or read from here.

## Cancelled

Cancelled as merged into KI-HARNESS-GOV-269, in the consolidation of the agreed roadmap: both settle how Cloudflare Access protects a site, taken in one pass. Its goal, context, boundary and open questions are carried in that record's Discussion under "Demo credentials behind Access". Nothing else is left outstanding.

## Discussion

### DEMO-CREDS: Where does an exception like this live?

- a) The ban stays absolute in the standards, which add that Access never counts as permission; a site-specific exception is a Decision Record in that site's repository, citing Kris's words, and the checker honours only an exception so recorded. Recommended, medium confidence: it keeps the house rule simple and makes each exception visible where it applies.
- b) Add a demo-credentials allowance to the standard for any Access-protected site.
