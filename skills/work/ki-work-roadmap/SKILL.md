---
name: ki-work-roadmap
ki-document-type: skill@2026-11-17T00:55:00Z
ki-kind: governance
ki-applicability: declaration-only
ki-guild: work
ki-depends-on: []
ki-shared-modules: [work-identifiers, roadmap-areas]
ki-shared-dependencies: [ki-skills:rubric, ki-authoring:outside-fields]
ki-owns: ['ROADMAP.md']
description: >
  Govern flat local work items, roadmap horizons, lifecycle detail, dependencies, root orientation, and
  done-before-prune commit boundaries. Use to audit or shape roadmap records; `ki-work next`, `ki-work plan`,
  `ki-work implement`, and `ki-work accept` apply the lifecycle, while Decision Records own durable rationale.
argument-hint: 'audit <repo> | conform <repo> | help | educate <repo> | refresh'
---

# Knowledge Islands repository roadmap standard

This governance skill owns the shared flat forward-work model. A project repository keeps canonical work items directly under `docs/roadmap/` and one concise root orientation file; a Knowledge Base keeps the same record model directly under `Streams/Roadmap/`, its records checked here and its folder layout by `ki-repo-kb`. A repository either issues one repository-wide sequence or declares fixed area namespaces; a work item's `ki-project` or `ki-theme` gives its territory grouping. `ki-work next` is the separate process skill that applies this skill's user-confirmed transition rules to select the next work; this governance skill has no process-skill dependency.

Read [the repository-roadmap standard](references/standard-repository-roadmaps.md) before changing a roadmap shape or lifecycle. Read [the generated rubric](references/rubric.md) for the mechanical and judgment criteria. Work-item details live in [the work-item-format standard](references/standard-work-item-format.md). Tracked methodology sources and the REFRESH cadence live in [the source list](references/sources.md).

A `ki-status: triage` record captures substantive prospective work under its Project without taking it on; ideas that do not yet pass the graduation test start as `Idea:` bullets in the owning Project note or theme page, or go to the Capital's Harbour area, `+/_HARBOUR/`, when neither owns them, since roadmaps no longer keep `_IDEAS.md`. The `ki-work next` process skill owns capture, human-approved adoption, and later selection transitions.

Roadmap records stay with their code and hold work ready to build. A work package in the Cairn store names the records it works and runs only residual fallout and its changes; an old package's open work stays in its owning package as outstanding items until it is ready to build. [Records and work packages](references/standard-repository-roadmaps.md#49-records-and-work-packages) sets this out.

## Shared model

`ROADMAP.md` is a project-repository orientation: it points to `docs/roadmap/` and deliberately repeats no queue information. Each canonical item is a single file at `docs/roadmap/<REPO>-<NNN>-<slug>.md` or `Streams/Roadmap/<REPO>-<NNN>-<slug>.md`; where fixed issuing areas are declared, the identifier includes its immutable area code. The matching `_ISSUES.md` ledger remains in the same directory, so an issued number is never reused after pruning. The item’s `ki-project`, `ki-initiative`, and `ki-component` fields group related work for reporting; the `ki-horizon` field establishes queue position; and `ki-status` records the common `draft` → `ready` → `in-progress` → `awaiting-review` → `done` delivery lifecycle. Triage is captured but unadopted: open intake is draft, while a human-approved rejected, duplicate, or merged disposition may close directly as retained Triage / done without fabricated delivery evidence. A concise adopted item becomes an execution plan by gaining task-list plan sections in the same file: new work starts `- [ ]`, and completed work becomes `- [x]`. The `ki-repo` table declares the stable uppercase `repo_code`; the roadmap table optionally declares fixed issuing areas as a map from code to title. The globally unique identifier is also used by dependencies.

Records may carry an optional [`ki-target` mapping](references/standard-work-item-format.md#47-target-dates) with date, due-or-milestone kind and outcome; it orders only within one horizon and priority. Project references must resolve in an available registry.

## Operating modes

Carries the universal **AUDIT · CONFORM · EDUCATE · REFRESH** modes. Invoked as `help` / `-h` / `?`, it emits generated HELP and stops. With no recognised mode, it emits the same HELP and, only in an interactive session, offers the mode choice and prompts for the target shown in `argument-hint`.

### Mode AUDIT

Run `ki repo audit --skill ki-work-roadmap --repo <repo>` for a project repository. The catalogue applies the mechanical criteria in [the generated rubric](references/rubric.md): concise root orientation; configured theme vocabulary; work-item placement, frontmatter, identity, theme grouping, lifecycle, and dependency integrity. In a Knowledge Base the same catalogue checks the `Streams/Roadmap/` records under ITEM-1, ITEM-2, ROAD-6 and ROAD-7; `ki-repo-kb` audits the Streams layout.

Then apply the rubric's judgment criteria by reading: item quality, horizon placement and transition readiness, stage-appropriate detail, final topic-oriented Discussion, honest lifecycle state, and coherent classification (`ki-kind`, `ki-purpose`, `ki-project` or `ki-theme`, `ki-component`). Report structural or proposed local roadmap action only: never infer adoption or acceptance, move or prune a record, prioritize work, or edit another repository's state. Iterate until mechanical findings are clean and judgment findings are resolved.

After changing the catalogue or contexts, run their colocated Bun tests for item identity, frontmatter, horizon, dependency, root orientation, KB, and safe-draft fixtures.

### Mode CONFORM

Run `ki repo conform --skill ki-work-roadmap --repo <repo> --dry-run` to inspect the proposal. In a valid repository, CONFORM repairs the concise root orientation and scaffolds a missing `docs/roadmap/_ISSUES.md` ledger from the highest retained issue number. It never overwrites a malformed ledger, invents work items, moves horizons, removes or rewrites authored prose, reallocates identifiers, or changes lifecycle content. Re-run AUDIT afterward.

### Mode EDUCATE

Run `ki repo educate --skill ki-work-roadmap --repo <repo>` to render the catalogue's concern and families. To establish a new non-KB repository, scaffold the root orientation only when `ROADMAP.md` and `docs/roadmap/` are both absent. In a KB, keep records in `Streams/Roadmap/` and create no repository-roadmap artifact.

### Mode REFRESH

**Precondition:** REFRESH writes only the canonical skill files in `ki-agent-backpack`. If invoked from an installed copy, stop and redirect to that backpack; route recurring base-specific pressure through the `ki-repo-kb` IMPROVE mode.

On the cadence in [the source list](references/sources.md), compare actual repository-roadmap usage with [the repository-roadmap standard](references/standard-repository-roadmaps.md), [the work-item-format standard](references/standard-work-item-format.md), and [the generated rubric](references/rubric.md). Revisit the horizon model, item identity, theme grouping, CLI reporting, and execution quality bar. Update the source review dates and explain normative changes in the commit.

## Notes

- Not every change needs a record. A focused single-file or one-step fix can execute directly.
- A record carries no plan or progress: it is made ready to pull with a `## Pull` section, and the work package it is pulled into holds the plan.
- A plan answers “how”; a Decision Record answers “why”. Use `ki-decision-records` for the latter.
- The `ki-work next` process skill selects and promotes work through the readiness contract defined here.
- The `ki-work plan` process skill makes an immediate draft ready to pull.
- The Pull move, under `ki-work-package`, takes a ready record to In progress; `ki-work implement` owns In progress → Awaiting review, through the record's package; `ki-work accept` owns Awaiting review → Done and pruning by explicit work-record path or glob, or without asking once a record has been terminal for 7 days with its commits landed.
- Lifecycle transitions may share a coherent planning, implementation, or closure commit; only pruning requires its own later commit after the `done` record has landed.
- `ki-work recap` and `ki-work next` may recommend pruning; they never delete canonical work-item records.
- The local `scripts/shared/rubric.ts` is the materialised compile-time contract from `ki-skills`; generic execution, findings, progress, transaction safety, rollback, and reporting belong to `ki`.
