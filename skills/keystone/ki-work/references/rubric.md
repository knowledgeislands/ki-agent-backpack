---
ki-document-type: rubric@2026-11-17T00:55:00Z
---

<!-- GENERATED FILE: produced by `ki dev skill rubric`. Do not hand-edit; edit scripts/rubric/items/, then rerun `ki dev skill rubric <skill> --write`. -->

# Generated rubric — change-management adapter selection, the Linear adapter, Project registry step-back and close-out, and recurring housekeeping templates

> **Generated publication.** The TypeScript rubric items under `scripts/rubric/items/` are canonical. Edit those definitions, then rerun `ki dev skill rubric ki-work --write`.

Line-by-line criteria for auditing ki-work. Classifications are derived from item aspects: **[M]** mechanical, **[J]** judgment, **[M + J]** hybrid, and **[M-heuristic + J]** hybrid with heuristic mechanical evidence. Sources are cited as declared by each canonical item.

## Contents

- [SELECT — adapter selection](#select--adapter-selection)
- [LINEAR — Linear adapter](#linear--linear-adapter)
- [PROJ — Project registry](#proj--project-registry)
- [HOUSE — housekeeping templates](#house--housekeeping-templates)

## SELECT — adapter selection

→ [standard](standard-change-management-adapters.md)

One declared, locally resolvable, applicable forward-work adapter, with no implicit fallback.

- **SELECT-1 [M] — explicit adapter** — The repository declares an explicit repository kind and selects exactly one supported adapter, the local `roadmap` adapter in either shape or the remote `linear`, declaring its configuration: the `[skills.ki-work-roadmap]` table, or the `linear_` keys in `[skills.ki-work]`. The retired Knowledge Base adapter `kb-streams` warns, naming `roadmap` as its replacement. (standard-change-management-adapters.md)
  - _Remediation:_ diagnostic — Declare one supported adapter and its configuration; a Knowledge Base selecting `kb-streams` selects `roadmap` instead.

## LINEAR — Linear adapter

→ [standard](standard-linear-adapter.md)

One declared Linear team with matching shared selection, and inspectable local workflow metadata, conflict owner, and separate relationship meanings; not applicable where `linear` is not selected and no `linear_` key is declared.

- **LINEAR-1 [M] — explicit Linear adapter** — The repository selects and configures one Linear team. (standard-linear-adapter.md#41-configuration-and-local-inspection)
  - _Remediation:_ diagnostic — Select linear and declare one uppercase Linear team key.
- **LINEAR-2 [M] — inspectable Linear lifecycle mapping** — The local configuration names exact queue, ready, review, and done values, a metadata conflict owner, and distinct dependency and hierarchy mappings; it does not assert remote verification. (standard-linear-adapter.md#41-configuration-and-local-inspection)
  - _Remediation:_ diagnostic — Declare the exact workflow mapping and owner locally, then have an authorised future resolver verify it remotely before any process execution.

## PROJ — Project registry

→ [standard](standard-project-registry.md)

A Capital's Projects, in `docs/roadmap/projects/`, step back to planned when their records finish or are assessed before they close, its idea-stage Projects stay within their caps, its planned Projects turn active once taken on, its registry notes carry `ki-` kebab fields and link upwards only, its registry folders open on `_index.md`, and ideas reach them by the two routes out of the estate Harbour.

- **PROJ-1 [M] — Project step-back or close-out** — A Capital's active or paused Project with no open record in any locally registered checkout steps back to planned, its ## Notes keeping one line on what it has delivered, unless it is closing; a closing Project, and every completed or cancelled one, carries a ### Close-out assessment in its ## Notes before its lead closes it. (standard-project-registry.md#45-close-out-assessment, standard-project-registry.md#48-rooting)
  - _Remediation:_ diagnostic — Step the Project back to planned, replacing any status prose in ## Notes with one undated line on what it has delivered; or, if its lead is closing it, assess what was delivered against its Outcome and whether follow-up or remedial work is needed, capture that work as triage records in the owning repositories, and write the assessment in ## Notes for the lead's close decision.
- **PROJ-2 [M] — idea-stage Projects** — A Capital's idea-stage Project, planned with a decision as its outcome, is the one Project whose ## Notes keep ideas, those bearing on its decision, while it stays at that stage; it is named by no open record, and there is at most one per theme and three across the territory. (standard-project-registry.md#43-idea-stage-project)
  - _Remediation:_ diagnostic — Graduate an idea-stage Project to active with a delivery Outcome before records name it, moving any idea left in its ## Notes to the territory's ideation; over a cap, graduate or fold an idea-stage Project, or have its lead lift the cap.
- **PROJ-3 [M] — planned Projects become active** — A Capital's `planned` Project with a delivery outcome becomes `active` once an open record under it is adopted: draft, ready, in progress or awaiting review. A done record does not count, so a Project stepped back to `planned` stays there until new work is adopted. Records are counted in the Capital and, through the local ki registry, in every registered checkout; where the registry cannot be read only the Capital's own records are counted. Beside PROJ-2, which covers idea-stage Projects. (standard-project-registry.md#42-project-note, standard-project-registry.md#48-rooting)
  - _Remediation:_ automatic
- **PROJ-4 [J] — the territory's governor creates planned Projects** — Each `planned` Project in a Capital's `docs/roadmap/projects/` was created by the territory's governor, from an idea that left the Capital's Harbour area or came straight from the estate Harbour, its note starting as a high-level outline in its `## Outcome` and `## Notes`, or was stepped back from `active` or `paused` with one line on what it has delivered. (standard-project-registry.md#48-rooting)
  - _Evidence scope:_ Every `planned` Project in the Capital's `docs/roadmap/projects/`, and the commits that created them.
  - _Review prompt:_ Review whether each `planned` Project was created by the territory's governor from an idea that had left Ideation, or stepped back from `active` or `paused`, and whether its note starts as a high-level outline, or keeps one line on what it delivered, rather than a roadmap.
  - _Outcomes:_ conforming; created by another seat; no idea behind it; exclusion
  - _Conforming guidance:_ Ask the territory's governor to confirm or take over a `planned` Project created by another seat; send a Project with no idea behind it back to the territory's ideation as an idea, naming the Project or theme it would serve where one fits.
- **PROJ-5 [J] — two routes out of the estate Harbour** — An idea leaves the estate Harbour by one of two routes, proposed by Harbour's keeper and confirmed by the owner: one rooted in a single territory goes into that Capital's Harbour area, `+/_harbour/`, kept by the territory's leader, and becomes a `planned` Project there when it is ready; one that spans territories goes straight to a `planned` Project in each territory it touches. Estate-wide work goes from the Harbour to work packages in the Cairn store. (standard-project-registry.md#48-rooting)
  - _Evidence scope:_ Every `planned` Project and every idea in the Capital's Harbour area that came from the estate Harbour.
  - _Review prompt:_ Review whether each idea that left the estate Harbour took the route its reach calls for, one territory through the Capital's Harbour area and several straight to a `planned` Project in each, and whether the owner confirmed Harbour's keeper's proposal.
  - _Outcomes:_ conforming; wrong route; route not confirmed; exclusion
  - _Conforming guidance:_ Ask Harbour's keeper to propose the route an idea should have taken and the owner to confirm it; move the idea or `planned` Project accordingly, never deleting what the territory has written.
- **PROJ-6 [M] — registry note fields** — Each Project note in a Capital's `docs/roadmap/projects/` and theme page in `docs/roadmap/themes/` carries its top-level front matter fields `ki-` and kebab case, as `ki-slug`, `ki-lifecycle` and `ki-theme`, `title` and the other fields an outside tool defines keeping their names. A note on an old form, such as `note_type`, `slug` or `lifecycle`, warns, one finding naming its old fields, and the other registry checks do not read it. (standard-project-registry.md#42-project-note)
  - _Remediation:_ diagnostic — The one-time migration renames each old field to its `ki-` kebab form; no conform step renames them.
- **PROJ-7 [M] — upward-only registry notes** — Each Project note in `docs/roadmap/projects/` and theme page in `docs/roadmap/themes/` names no work-record identifier, Decision Record identifiers apart, and carries no dated `## Update` section: records name their Project or theme, and `ki` views derive the downward lists. A note on old forms is left to PROJ-6. (standard-project-registry.md#49-links-point-upwards)
  - _Remediation:_ diagnostic — Remove record lists, record links and status narrative from the note, keeping context in ## Notes and moving any idea to the territory's ideation, naming the Project or theme it would serve; only an idea-stage Project keeps the ideas bearing on its decision. Records carry their own Project or theme, and ki views list them.
- **PROJ-8 [M] — registry folders** — A Capital's `docs/roadmap/projects/` and `docs/roadmap/themes/`, each made only when something goes in it, open on their `_index.md` folder pages and hold flat notes, one file each. A `Projects.md` or `Themes.md` index note, a subfolder in either, and a `Streams/Projects/` or `Streams/Themes/` folder are old positions and warn, never read; the one-time migration moves them. (standard-project-registry.md#41-location)
  - _Remediation:_ diagnostic — Write the missing `_index.md` folder page; the one-time migration moves the old positions, and no conform step moves or renames them.

## HOUSE — housekeeping templates

→ [standard](standard-recurring-work.md)

Template placement, identity, lifecycle, calendar and change-volume scheduling, and spawn fields.

- **HOUSE-1 [M] — template contract** — Each recurring definition is a Project template or an opted-in KB Activity with a safe location, unique identity, controlled lifecycle, calendar cadence, optional commit threshold and reviewed revision, and spawn fields, its active run resolving to one unfinished record in `docs/roadmap/items/` read in its `ki-` kebab fields. A Project template's top-level fields are `ki-` kebab case, `title` apart; an Activity reads `ki-housekeeping`, `ki-id`, `title` and `ki-status`, the profile's nested keys keeping their names. A template or Activity standing in an old form of its fields warns once and is not read, and a `Streams/Housekeeping/` folder warns as an old position and is not read. (standard-recurring-work.md)
  - _Remediation:_ diagnostic — Correct the template location, identity, schedule, or spawn fields from the declared housekeeping policy; do not create, prioritize, or mark a run complete automatically. An Activity field in its old form is renamed by the one-time migration.
- **HOUSE-2 [M] — schedule evidence** — Report calendar and first-parent change-volume eligibility without creating work. Missing or unverifiable reviewed-history evidence remains unknown, never a clean zero. (standard-recurring-work.md#47-due-run-procedure)
  - _Remediation:_ diagnostic — Use retained successful-review evidence to establish the full reviewed revision, or restore complete local history through a separately authorised workflow. Do not guess a baseline, fetch, spawn, or record completion during audit.
