---
name: ki-work-recurring
ki-document-type: skill@2026-11-17T00:55:00Z
ki-kind: governance
ki-applicability: declaration-only
ki-guild: work
ki-depends-on: []
ki-shared-dependencies: [ki-work-roadmap:work-identifiers, ki-authoring:outside-fields]
ki-contributes: ['.ki.toml']
description: >
  Govern recurring-work identity, cadence, due-run reservation, and successful-run evidence for Project templates
  and opted-in KB Activities. Use for recurring maintenance; `ki-repo-kb` owns Activity notes and
  `ki-env-housekeeping-*` skills own runtime cleanup.
argument-hint: 'audit <repo> | conform <repo> | educate <repo> | help | refresh'
---

# Knowledge Islands recurring-work standard

**Kind:** governance. `ki-work-recurring` owns recurring-work templates, not the delivery of a particular run. The shared forward-work lifecycle is owned by [`ki-work-roadmap`](../ki-work-roadmap/SKILL.md), which keeps every repository's records in `docs/roadmap/items/`. Read [the housekeeping template standard](references/standard-recurring-work.md) before creating or changing a template, [the generated rubric](references/rubric.md) for checkable criteria, and [the sources](references/sources.md) when refreshing this standard.

## Shared model

A housekeeping definition is a durable instruction to create ordinary work when its cadence becomes due. Active definitions are evaluated; paused definitions never spawn work. Project templates are explicitly deleted on retirement; KB Activities retain retired rationale without scheduling. Calendar due and overdue are calculated from cadence, successful-run evidence, and grace; an optional commit threshold also makes work due from verified first-parent history. These are computed evidence, not stored states. Use the owner's [read-only schedule capability](scripts/rubric/contexts/schedule.ts) after filtering retired Activities; it never creates runs.

Project templates live directly below `docs/housekeeping/`. A KB uses an Activity note in the collection owned by [`ki-repo-kb`](../../repository/ki-repo-kb/SKILL.md), with one nested `ki-housekeeping` profile; there is no second definition beside it. The standard owns the exact field mapping. [`ki-work next`](../../keystone/ki-work/SKILL.md) reads active definitions and atomically creates a linked `draft` run while reserving that definition's active run. The run follows the common lifecycle through `ki-work accept`; an external scheduler grants no additional authority.

`ki-work accept` records the actual successful completion date and evidenced reviewed revision on the template only after the run is `done`. It never marks a template as run merely because a draft was created. An unfinished linked run prevents a duplicate spawn.

## Operating modes

When adopting recurring repository review, use the stock [Project template](assets/repository-review-project.md) or [KB Activity template](assets/repository-review-activity.md), following the standard's [stock-review adoption rules](references/standard-recurring-work.md#43-stock-repository-review). Both invoke the master [`ki-repo`](../../keystone/ki-repo/SKILL.md) REVIEW checklist; neither activates a schedule.

Carries the universal **AUDIT · CONFORM · EDUCATE · REFRESH** modes. `help` / `-h` / `?` explains the skill and stops; no recognised mode offers the same explanation and, only interactively, asks for a mode and target.

### Mode AUDIT

Run `ki repo audit --skill ki-work-recurring --repo <repo>`. It checks placement, safe regular-file shape, stable template identity, controlled state and scheduling fields, and the absence of a duplicate active run. Then review whether cadences, grace periods, spawn horizons, and procedures remain proportionate to the work they create.

### Mode CONFORM

Run `ki repo conform --skill ki-work-recurring --repo <repo> --dry-run`. CONFORM makes no schedule decision, creates no run, and never changes `ki-last-run`; it may only apply a declared safe normalisation. Re-run AUDIT afterwards.

### Mode EDUCATE

Run `ki repo educate --skill ki-work-recurring --repo <repo>` to explain the local template root and the template format. It never invents a recurring obligation or creates a schedule without an explicit request.

### Mode REFRESH

**Precondition:** REFRESH writes only this skill's canonical files in `ki-agent-backpack`. From an installed copy, stop and redirect to that backpack.

On the cadence in [the sources](references/sources.md), compare observed template use with [the housekeeping template standard](references/standard-recurring-work.md), and the shared `ki-work-roadmap` lifecycle under the one `roadmap` adapter. Update the source review and explain any normative change in the commit.

## Boundaries

- `ki-work next` selects, promotes, defers, and spawns due work; this skill only defines its inputs.
- `ki-work plan`, `ki-work implement`, and `ki-work accept` own the spawned run's readiness, delivery, review, closure, and later pruning.
- Runtime-specific state-hygiene skills may be named by a recurring template, but they do not own this template model.
- `ki-repo-kb` owns the KB Activity and collection; this skill owns the optional recurring-work profile in that same note. Ordinary Activities remain outside this lifecycle.

## Runtime binding

The portable template model does not inspect runtime state. The [`ki-env-housekeeping-claude`](../../environment/ki-env-housekeeping-claude/SKILL.md) off-ramp is explicitly Claude Code-specific and may be named by a template when its separate safety contract applies.
