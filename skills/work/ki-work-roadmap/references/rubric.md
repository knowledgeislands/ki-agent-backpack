---
ki-document-type: rubric@2026-11-17T00:55:00Z
---

<!-- GENERATED FILE: produced by `ki dev skill rubric`. Do not hand-edit; edit scripts/rubric/items/, then rerun `ki dev skill rubric <skill> --write`. -->

# Generated rubric — repository roadmaps

> **Generated publication.** The TypeScript rubric items under `scripts/rubric/items/` are canonical. Edit those definitions, then rerun `ki dev skill rubric ki-work-roadmap --write`.

Line-by-line criteria for auditing ki-work-roadmap. Classifications are derived from item aspects: **[M]** mechanical, **[J]** judgment, **[M + J]** hybrid, and **[M-heuristic + J]** hybrid with heuristic mechanical evidence. Sources are cited as declared by each canonical item.

## Contents

- [RUBRIC — Generated rubric publication](#rubric--generated-rubric-publication)
- [SCOPE — scope](#scope--scope)
- [ROAD — roadmaps](#road--roadmaps)
- [ITEM — items](#item--items)
- [INDEX — root orientation](#index--root-orientation)
- [EXEC — execution](#exec--execution)
- [SAFE — safe mechanics](#safe--safe-mechanics)

## RUBRIC — Generated rubric publication

→ [standard](../../../keystone/ki-skills/references/standard-rubric-authoring.md)

The tracked readable rubric is the exact publication of the structured catalogue.

- **RUBRIC-1 [M] — structured catalogue publication is exact** — A structured catalogue tracks `references/rubric.md` as its exact generated publication. The host supplies only validated publication evidence: a missing or differing file is a FAIL; during CONFORM this item requests the host-owned derived write without choosing its path or bytes. (../../../keystone/ki-skills/references/standard-rubric-authoring.md#414-generated-rubric-publication)
  - _Remediation:_ automatic

## SCOPE — scope

→ [standard](standard-repository-roadmaps.md)

Where every repository keeps its roadmap.

- **SCOPE-1 [M] — roadmap place** — Every repository, project repository and Knowledge Base alike, keeps its roadmap in `docs/roadmap/`, its records flat in `docs/roadmap/items/`, the ledger in `docs/roadmap/_index.md` and `ROADMAP.md` at the root, under the one record model. A `Streams/Roadmap/` folder is the old position: it warns, naming the forward position, nothing in it is read, and the one-time migration moves it. (standard-repository-roadmaps.md)
  - _Remediation:_ diagnostic — The one-time migration moves the records into docs/roadmap/items/ and the ledger to docs/roadmap/_index.md; no conform step moves them.

## ROAD — roadmaps

→ [standard](standard-repository-roadmaps.md)

Canonical generated-index structure, placement, and readiness.

- **ROAD-1 [M] — roadmap structure and root orientation** — The canonical docs/roadmap/ folder holds its `_index.md` page and ledger, `items/` with the records flat inside it and its own `_index.md` page, and in a Capital `projects/` and `themes/`; root ROADMAP.md is a concise orientation rather than a duplicate queue. Old positions warn and are never read, the one-time migration moving them: a record directly under docs/roadmap/, and a `docs/roadmap/README.md` folder page. A missing `items/_index.md` page warns. A residual `_IDEAS.md`, retired with the ideas list, warns: move each idea to the territory’s ideation, naming the Project or theme it would serve, then delete the file. (standard-repository-roadmaps.md, standard-repository-roadmaps.md#46-ideas-and-graduation)
  - _Remediation:_ diagnostic — Restore the concise root orientation and canonical roadmap structure without reconstructing or prioritizing the work queue.
- **ROAD-2 [J] — honest horizon placement** — Triage records are captured, unadopted work without a horizon, each under its Project or theme; adopted records sit in honest horizons for their status; held records name their reason, condition, and review date; cancelled records carry an evidence-backed resolution. (standard-repository-roadmaps.md)
  - _Evidence scope:_ Every horizon, triage adoption boundary, hold, and cancellation.
  - _Review prompt:_ Review whether triage records remain unadopted and horizon-free unless held as a dated roadmap checkpoint, moves out of triage have explicit human adoption, held records name an honest condition, and cancelled records carry an evidence-backed resolution.
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Confirm placement with the owning authority, record a gap, or record an explicit exclusion; do not move work automatically.
- **ROAD-3 [J] — open finite work** — Work-item indexes are open-only and contain finite work rather than continuous practice. (standard-repository-roadmaps.md)
  - _Evidence scope:_ Every roadmap item represented in the open work queue.
  - _Review prompt:_ Review that roadmap items are finite open work, not completed work or ongoing practice.
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Split, retain, close, or exclude work only after an owner confirms the intended record; otherwise record a gap.
- **ROAD-4 [M] — horizon vocabulary** — Every work item uses the canonical horizon vocabulary; the root orientation carries no parallel horizon list. (standard-repository-roadmaps.md)
  - _Remediation:_ diagnostic — Use the canonical horizon vocabulary and remove duplicate root-horizon lists without changing any item placement.
- **ROAD-5 [J] — horizon transitions and readiness** — Capture into triage needs no adoption decision; leaving triage requires explicit human adoption, and later horizon promotion, deferral, hold, and release meet the readiness contract. (standard-repository-roadmaps.md)
  - _Evidence scope:_ Every proposed triage adoption, promotion, deferral, hold, release, and its readiness evidence.
  - _Review prompt:_ Review triage exits for explicit human adoption and each later promotion, deferral, hold, or release against the readiness contract and plan state.
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Confirm the lifecycle move with its owner, record a gap, or record an explicit exclusion; never choose the move automatically.
- **ROAD-6 [M] — repository work-item code** — The ki-repo table declares a valid stable repository code; roadmap configuration declares any identifier areas as a map from code to title and any components as a vocabulary, and any recorded holder renames, `assignee_renames`, as a table from an old holder value to a different new one; a bare area list fails in the Knowledge Islands territory and warns elsewhere; retired themes and area-to-theme maps fail. (standard-repository-roadmaps.md)
  - _Remediation:_ diagnostic — Correct the configured repository code, areas, component vocabulary or holder renames from authoritative repository configuration.
- **ROAD-7 [M] — issue-allocation ledger** — `docs/roadmap/_index.md`, the roadmap folder's page, is the issue-allocation ledger and records repository-wide or fixed-area high-water marks, as `ki-last-id` or a `ki-areas` map. It may name the work package that does the roadmap's work as `ki-work: <package id>`. A number is reserved by committing the applicable ledger advance on its own before the record is written, in the one designated writing checkout the repository serialises roadmap writes through. The mechanical checks read the ledger alone — its issuing mode, its exact match against the configured areas, and its high-water floor against retained items — and cannot observe the commit ordering or the checkout that made the advance. A `docs/roadmap/_ISSUES.md` is the ledger's old position, and a ledger field on an old form, such as `last_id`, `areas` or `work`, is an old form: each warns and is not read, the one-time migration moving or renaming it. CONFORM scaffolds `_index.md` only where it is absent and no old position stands. (standard-repository-roadmaps.md)
  - _Remediation:_ automatic
- **ROAD-8 [J] — lifecycle and pruning commit boundaries** — Lifecycle transitions may share their coherent work commit; a prune-only commit with the standardised message removes one or more eligible records only after each has landed as done. (standard-repository-roadmaps.md)
  - _Evidence scope:_ The Git history and proposed commits that create or transition work records, land accepted done records, or prune selected records.
  - _Review prompt:_ Review whether lifecycle changes are grouped with their coherent work without requiring intermediate-state commits, and whether every prune commit follows a prior committed done state, contains only eligible work-record removals, and carries the standardised `chore(roadmap): prune <N> done work record(s)` subject with one `- <ID>` body line per record.
  - _Outcomes:_ conforming; lifecycle commit over-separated; committed done state missing; prune commit mixed; prune commit message nonstandard
  - _Conforming guidance:_ Combine lifecycle changes with the planning, implementation, review, or closure unit they describe. Before pruning, land each selected record as done; then remove one or more eligible records in a dedicated prune-only commit under the standardised message; `ki repo roadmap prune` makes that commit by default unless run with `--no-commit`. Git history is the archive; pruned records are not restored.
- **ROAD-9 [J] — triage ideas move to the territory's ideation** — A `triage` record is a record not yet taken on under its Project or theme. One that is really an idea, with no outcome yet to take on, moves to the territory's ideation, naming the Project or theme it would serve, and is cancelled as `returned`, its `## Cancelled` naming where the idea now waits. (standard-repository-roadmaps.md#44-triage)
  - _Evidence scope:_ Every `triage` record in the roadmap, and every record cancelled as `returned`.
  - _Review prompt:_ Review whether each `triage` record names an outcome that could be taken on under its Project or theme, or is really an idea; and whether each idea found among them has moved to the territory's ideation, naming the Project or theme it would serve, its record cancelled as `returned` with `## Cancelled` naming where the idea now waits.
  - _Outcomes:_ conforming; idea kept as a triage record; returned record names no idea home; exclusion
  - _Conforming guidance:_ Move an idea held as a `triage` record to the territory's ideation, a file of its own in the Capital's `docs/ideas/` listed in its `_index.md`, naming the Project or theme it would serve, and cancel the record with `ki-resolution: returned` under the human-approved Cancel move.
- **ROAD-10 [M] — the ideas folder lists one file per idea** — Where a repository keeps `docs/ideas/`, a Capital's ideation, each idea is one flat lowercase kebab-case Markdown file whose front matter carries its `title`, names any Project in `ki-project`, never a plain `project:` field, and carries no `ki-id`, `ki-horizon` or `ki-status`, and the folder page `_index.md` links every idea file and no file missing from the folder. A repository that names another repository as its Capital keeps no `docs/ideas/`, since ideas belong in the territory's Capital. The check reads only `docs/ideas/` and does not apply until it exists, so an idea a Capital still keeps in `+/_harbour/` is neither read nor warned on. (standard-repository-roadmaps.md#46-ideas-and-graduation)
  - _Remediation:_ diagnostic — Give each idea one flat kebab-case file with a `title` and any `ki-project` or `ki-theme` in its front matter and no record field, list it in `docs/ideas/_index.md`, remove a list entry whose file has gone, and move ideas kept outside the Capital into the Capital's `docs/ideas/`.

## ITEM — items

→ [standard](standard-repository-roadmaps.md)

Flat work-item identity, grouping, lifecycle, and dependencies.

- **ITEM-1 [M] — flat work-item identity** — Each canonical item lives flat in docs/roadmap/items/, in a project repository and a Knowledge Base alike, with a unique stable identifier, matching filename, and title of at most four words. (standard-repository-roadmaps.md, standard-work-item-format.md)
  - _Remediation:_ diagnostic — Correct the item filename, frontmatter identity, or title to match the canonical flat work-item contract.
- **ITEM-2 [M] — item state and classification** — Each item has valid status, horizon for its status, a size that is not xl once adopted, an adopted draft at xl warned on and a ready one failed, an assignee from the holder vocabulary that stays fixed once in progress, unless a holder rename the repository records in `assignee_renames` carries it across, hold, optional target (date, due or milestone kind, and what), resolution (a `done` record takes only `fired`, a dated-wait checkpoint closed on its date with a null baseline, `ki-kind: checkpoint` and a `milestone` `ki-target`), resolvable Project classification, the `work/<id>` assignee of a pulled record naming a package that stands in the Cairn store (read through the local ki registry, and silent where the store cannot be read), a `ki-project` or `ki-theme` on every open record, warned on until the repository switch `project_required` is on and failed after, baseline, dependency, and mandatory timestamp-pair fields. An upcoming draft, a draft at soon or future with no assignee, is left out of its warnings and still fails on a format breach; an assigned one keeps its warnings, and so does a held draft whose hold reason is pre-empted, which is never wanted; the retired parked hold reason and horizon fail. Every top-level field is `ki-` and kebab case, `title` keeping its name as a field an outside tool defines and nested keys keeping theirs; a record carrying an old form, an unprefixed field such as `status` or a prefix-then-snake one such as `ki-blocked_by`, warns once, naming its old fields, and is not otherwise read, so it is never failed for a missing `ki-` field. (standard-repository-roadmaps.md, standard-work-item-format.md)
  - _Remediation:_ diagnostic — Correct the item state fields or dependency declarations; do not choose a priority or lifecycle transition automatically. An in-progress record whose assignee changed goes back to the holder it started with, unless the change follows a recorded holder rename, which is then declared in `assignee_renames`. The one-time migration renames a field on an old form.
- **ITEM-3 [M] — item body shape** — Every item has a non-empty Goal, ends with Discussion, and carries the deterministic sections required by its lifecycle state in order (a fired checkpoint needs a Done naming its `ki-target` date and no Review), its Pull section, where it has one, after Boundary. (standard-work-item-format.md)
  - _Remediation:_ diagnostic — Restore the lifecycle-appropriate canonical sections from the work-item format standard.
- **ITEM-4 [J] — plain-language goal** — Each work item states a concise user or system outcome before its technical context. (standard-work-item-format.md)
  - _Evidence scope:_ The Goal and Context sections of every active roadmap item.
  - _Review prompt:_ Review that Goal explains the intended user or system outcome in plain language, while Context holds the supporting evidence and technical rationale.
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Rewrite the Goal or Context, record a named gap, or record an explicit exclusion in the item discussion.
- **ITEM-5 [M + J] — item dependencies** — Dependencies name existing work items, are reverse-consistent and acyclic, and do not permit active blocked work. (standard-repository-roadmaps.md)
  - _Remediation:_ guarded — Correct only the evidenced dependency declarations after confirming the intended relationship; do not infer or create work dependencies.
  - _Evidence scope:_ Every declared roadmap dependency and its reciprocal work item.
  - _Review prompt:_ Review whether each dependency represents a real execution relationship without hiding a priority or acceptance decision.
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Correct the declared relationship with the owning work-item decision, record a gap, or record an explicit exclusion.
- **ITEM-6 [J] — external task links** — Verified provider-qualified task associations live on each work item without claiming live ownership or replacing its KI lifecycle. (standard-work-item-format.md, standard-repository-roadmaps.md)
  - _Evidence scope:_ Work items with verified external task associations and the corresponding task-side references.
  - _Review prompt:_ Do each item’s task links and task-side backlinks agree on governing ownership and purpose, preserve historical associations, and avoid inferring a current claim, release, or KI acceptance from a task link alone?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Reconcile against repository and task evidence, correct only verified links in the designated primary checkout, or record the unresolved association as a named gap.
- **ITEM-7 [M] — links to pruned records** — A relative Markdown link in a work record never points at a pruned record; it uses the commit-pinned form, `[<ID> (pruned)](…/blob/<last revision>/…)`, that `ki link <ID>` prints, so it still opens. (standard-repository-roadmaps.md)
  - _Remediation:_ diagnostic — Run `ki link <ID>` for the pruned record and replace the relative link with the pinned form it prints.
- **ITEM-8 [M] — work in hand has a package** — Everything in hand has a work package, so an in-progress record is held by the package it was pulled into, `ki-assignee: work/<id>`. Conform fills an absent assignee where exactly one package standing in the Cairn store, found through the local ki registry, names the record in its `ki-records`; any other holder is left to its owner, as the assignee lock fixes it once the record is in progress. Without a readable registry or store, conform leaves the record as it is. (standard-repository-roadmaps.md#49-records-and-work-packages)
  - _Remediation:_ automatic

## INDEX — root orientation

→ [standard](standard-repository-roadmaps.md)

The exact concise root orientation for flat work items.

- **ROOT-1 [M] — root work-item orientation** — Root `ROADMAP.md` is the canonical concise orientation and does not duplicate the work-item queue. (standard-repository-roadmaps.md)
  - _Remediation:_ automatic

## EXEC — execution

→ [standard](standard-work-item-format.md)

Records ready to pull, free of plans and progress, with an honest lifecycle.

- **EXEC-1 [M] — one record through its life** — A work item keeps its concise issue context in the same file from capture to closure; awaiting-review and delivery-done records carry the ordered review packet, while cancelled records carry a resolution and Cancelled section. (standard-work-item-format.md)
  - _Remediation:_ diagnostic — Restore the required sections without changing the item priority, acceptance, or lifecycle decision.
- **EXEC-2 [J] — stage-appropriate work-item detail** — Triage and Future items preserve the issue and its discussion; cancelled records add resolution evidence; a record ready to pull carries a Pull section whose fields say something real; and no record tracks plan or progress in its body, in prose or otherwise, beyond its front matter lifecycle fields. (standard-work-item-format.md)
  - _Evidence scope:_ The stage-appropriate detail in every canonical work item.
  - _Review prompt:_ Review whether each work item has useful detail for its stage, including topic-oriented Discussion, and whether any part of its body keeps a plan or tracks progress that belongs in its package.
  - _Outcomes:_ conforming; gap; plan or progress in the record; exclusion
  - _Conforming guidance:_ Add or refine only the detail supported by the work; carry any plan or progress into the package and take it out of the record; otherwise record a gap or explicit exclusion.
- **EXEC-3 [J] — honest execution status** — Draft awaits the ready-to-pull approval; ready is ready to pull; in-progress is pulled into a work package that holds it; awaiting-review carries the required review packet; done is a retained closure record. ready sits at Now, Next, or hold, and active delivery at Now or hold; triage, done, and cancelled records carry no horizon. (standard-work-item-format.md)
  - _Evidence scope:_ The declared lifecycle status and retained evidence of every work item.
  - _Review prompt:_ Review whether work-item status honestly reflects its lifecycle gate or retained completion record.
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Select or confirm lifecycle transitions with the owning authority; otherwise record a gap or explicit exclusion.
- **EXEC-5 [M] — ready records carry a Pull section** — A `ready` record, or a `draft` at `now` or `next`, carries a `## Pull` section after Boundary holding Approach, Acceptance, Dependencies, Open questions, Repositories and Package, in that order, each saying something; the section seeds its package's first change document. A missing section or field warns. (standard-work-item-format.md#4134-next-or-now--draft-to-ready)
  - _Remediation:_ diagnostic — Write the record's Pull section under `ki-work plan`, from what is known of the work; leave a field the keeper cannot yet fill as the reason the record is not yet ready.
- **EXEC-6 [M] — no plan or progress in a record** — A record carries no plan and no progress, which its package's change documents hold: no Shaping, Current state, Steps, Files touched, Verify, Dependencies / blocks, Documentation impact, Delegation, Status or Progress section, and no task-list item anywhere in its body outside fenced code. Each is warned on. (standard-work-item-format.md#4135-in-progress)
  - _Remediation:_ diagnostic — Carry any plan or progress still needed into the package's change document, then remove the sections and task lists from the record; Git keeps what was there.
- **EXEC-7 [J] — ready to pull** — A `ready` record passes the ready-to-pull test `ki-work`'s readiness procedure defines: its keeper could write the package's first change document from the record alone and start the first step this week. (standard-work-item-format.md#4134-next-or-now--draft-to-ready)
  - _Evidence scope:_ Every `ready` record, and every `draft` at `now` or `next` put forward for the pull.
  - _Review prompt:_ Could the record's keeper write the package's first change document from this record alone, and start its first step this week? Is the Acceptance checkable, is every Dependency satisfied or named with what releases it, and does no Open question block the first step?
  - _Outcomes:_ ready to pull; not yet ready; exclusion
  - _Conforming guidance:_ Return a record that fails the test to `draft` under the replan move, naming what it lacks in its Pull section; never pull it until it passes.

## SAFE — safe mechanics

→ [standard](standard-repository-roadmaps.md)

Regular-file boundaries and host-owned transactional publication.

- **SAFE-1 [M] — safe mechanics** — Governed roadmap inputs and outputs are regular local files; CONFORM changes session-owned drafts and leaves dry-run, validation, atomic publication, and rollback to the host. (standard-repository-roadmaps.md)
  - _Remediation:_ diagnostic — Replace unsafe inputs or outputs with regular local files and preserve host-owned publication controls.
