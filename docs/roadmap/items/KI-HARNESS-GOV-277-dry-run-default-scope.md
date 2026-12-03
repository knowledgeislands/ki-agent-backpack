---
ki-id: KI-HARNESS-GOV-277
ki-area: GOV
title: Dry-run default scope
ki-theme: foundations
ki-component: repository
ki-priority: low
ki-size: s
ki-assignee: work/ki.guilds
ki-status: triage
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-02T09:26:00Z
ki-updated-at: 2026-12-03T02:58:24Z
---

# Dry-run default scope

## Goal

`ki-repo-tools` says which commands dry-run by default and which act, so that every tool repository follows one rule.

## Context

DRY-RUN-FLAGS said "any command that changes something dry-runs by default"; the relayed message said "where they have dry runs". A survey found about 20 commands that already preview and about 40 whose name is the change itself, such as `ki repo init`, `techne host start` and `mgit sync`; read literally, each of these and every brief calling them would need `--no-dry-run`. `rig apply` and `rig upgrade` reconcile against declared state, like a repair. The blind review agreed, adding that each command should be classified in a published table by its effects, and that a preview is never delivery. CLI-PREVIEW was merged into it. `ki-repo-tools`' standard (`skills/repository/ki-repo-tools/references/standard-tool-repositories.md`) has no dry-run rule today. The per-command list for tools-ki is ki.tools' work.

Harvested from ki.reg.guilds' legacy and carried into ki.guilds; on 26 November 2026 Loreward settled that one read-only run checks the legacy's harvest items, feedback lines and parked queries against the backpack, drops what has landed and files the rest as triage records, each keeping its parked recommendation (GUILD-HARVEST, in [Skills-refresh proposals (20), Steps 5.3](https://github.com/krisb/ki-cairn-store/blob/97b6748506411a3fb5f7dbbe481d3a93a52b733e/work/ki/ki.guilds/20-skills-refresh-proposals.change.md#53-legacy-harvest-guild-harvest-settled-by-loreward-26-november-2026)). Kris released ki.guilds on 2 December 2026, and that day's run found this still open on backpack `main` at `927c5cc0c`. The question's full text is in the [legacy discussions](https://github.com/krisb/ki-cairn-store/blob/52f61601eaa0cb3cadc635c31207050579c5ef65/work-legacy/batch-01-initial/ki/ki.reg.guilds/discussions.md).

## Boundary

The dry-run rule in `ki-repo-tools`' standard and any check it can carry. Changing each tool is that tool's own work.

## Discussion

### DRYRUN-SCOPE: Should the dry-run default apply to every command that changes anything, or only to commands that work out a set of changes from current state?

- a) Only to commands that compute what to change from current state: repair, conform, converge, reconcile, apply, upgrade, migrate, prune, sweep, register, receive or release in batches, and bulk delete. A command naming one explicit action (launch, queue, send, init, install, start, stop, commit) acts by default and keeps `--dry-run` as an opt-in preview. Recommended, high confidence, reviewed: it covers every command where a preview tells you something you did not ask for, without `--no-dry-run` on every launch.
- b) Every command that changes anything, with no exceptions.
- c) From CLI-PREVIEW: public state-changing commands write by default and preview with `--dry-run` and `-n`.
