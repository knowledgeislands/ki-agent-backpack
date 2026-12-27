---
ki-id: KI-HARNESS-GOV-284
ki-area: GOV
title: Housekeeping inventory gaps
ki-theme: foundations
ki-component: environment
ki-priority: low
ki-size: s
ki-assignee: work/ki.guilds
ki-status: cancelled
ki-resolution: rejected
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-02T09:26:00Z
ki-updated-at: 2026-12-27T20:00:07Z
---

# Housekeeping inventory gaps

## Goal

`ki-env-housekeeping` refuses to delete a Codex thread that has attachments until what deleting it reaches is known, so `thread/delete` never removes attached threads the impact review did not show.

## Context

The `chatgpt` adapter's protocol fingerprint names only `initialize`, `thread/list` and `thread/delete` (`scripts/app-server.ts`). The app-server schema that codex-cli 0.173.0 generates also has thread attachments, `thread/attachment/list`, `thread/attachmentOwner/list` and `thread/attachment/updated`, which the adapter never reads, and whether `thread/delete` reaches an attached thread is not documented.

## Boundary

One guard in the deletion path of `ki-env-housekeeping`'s [`chatgpt` runtime reference](../../../skills/environment/ki-env-housekeeping/references/standard-runtime-chatgpt.md), with its adapter and fixtures: before `thread/delete`, read the candidate's attachments, and refuse the deletion while it has any and the reach of deleting it is unknown. It does not widen the inventory, list attached threads in the review artifact, or change how the `claude` runtime finds a project directory. Deletion otherwise stays exactly as approved per candidate.

## Cancelled

Cancelled on 27 December 2026 with Kris's agreement, in the Knowledge Islands roadmap cut: nobody is going to delete Codex threads soon. It leaves no outstanding change.

## Discussion

### Scope

Only the guard is in this record; its scope is the refusal, not an account of what an attachment means for deletion.
