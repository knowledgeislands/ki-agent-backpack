---
ki-document-type: rubric@2026-11-17T00:55:00Z
---

<!-- GENERATED FILE: produced by `ki dev skill rubric`. Do not hand-edit; edit scripts/rubric/items/, then rerun `ki dev skill rubric <skill> --write`. -->

# Generated rubric — recurring housekeeping templates

> **Generated publication.** The TypeScript rubric items under `scripts/rubric/items/` are canonical. Edit those definitions, then rerun `ki dev skill rubric ki-work-recurring --write`.

Line-by-line criteria for auditing ki-work-recurring. Classifications are derived from item aspects: **[M]** mechanical, **[J]** judgment, **[M + J]** hybrid, and **[M-heuristic + J]** hybrid with heuristic mechanical evidence. Sources are cited as declared by each canonical item.

## Contents

- [HOUSE — housekeeping templates](#house--housekeeping-templates)

## HOUSE — housekeeping templates

→ [standard](standard-recurring-work.md)

Template placement, identity, lifecycle, calendar and change-volume scheduling, and spawn fields.

- **HOUSE-1 [M] — template contract** — Each recurring definition is a Project template or an opted-in KB Activity with a safe location, unique identity, controlled lifecycle, calendar cadence, optional commit threshold and reviewed revision, and spawn fields, its active run resolving to one unfinished record in `docs/roadmap/items/` read in its `ki-` kebab fields. A Project template's top-level fields are `ki-` kebab case, `title` apart; an Activity reads `ki-housekeeping`, `ki-id`, `title` and `ki-status`, the profile's nested keys keeping their names. A template or Activity standing in an old form of its fields warns once and is not read, and a `Streams/Housekeeping/` folder warns as an old position and is not read. (standard-recurring-work.md)
  - _Remediation:_ diagnostic — Correct the template location, identity, schedule, or spawn fields from the declared housekeeping policy; do not create, prioritize, or mark a run complete automatically. An Activity field in its old form is renamed by the one-time migration.
- **HOUSE-2 [M] — schedule evidence** — Report calendar and first-parent change-volume eligibility without creating work. Missing or unverifiable reviewed-history evidence remains unknown, never a clean zero. (standard-recurring-work.md#47-due-run-procedure)
  - _Remediation:_ diagnostic — Use retained successful-review evidence to establish the full reviewed revision, or restore complete local history through a separately authorised workflow. Do not guess a baseline, fetch, spawn, or record completion during audit.
