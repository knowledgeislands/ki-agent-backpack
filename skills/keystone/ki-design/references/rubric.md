---
ki-document-type: rubric@2026-11-17T00:55:00Z
---

<!-- GENERATED FILE: produced by `ki dev skill rubric`. Do not hand-edit; edit scripts/rubric/items/, then rerun `ki dev skill rubric <skill> --write`. -->

# Generated rubric — how a design is shaped

> **Generated publication.** The TypeScript rubric items under `scripts/rubric/items/` are canonical. Edit those definitions, then rerun `ki dev skill rubric ki-design --write`.

Line-by-line criteria for auditing ki-design. Classifications are derived from item aspects: **[M]** mechanical, **[J]** judgment, **[M + J]** hybrid, and **[M-heuristic + J]** hybrid with heuristic mechanical evidence. Sources are cited as declared by each canonical item.

## Contents

- [RUBRIC — Generated rubric publication](#rubric--generated-rubric-publication)
- [DESIGN — Design shaping](#design--design-shaping)

## RUBRIC — Generated rubric publication

→ [standard](../../../keystone/ki-skills/references/standard-rubric-authoring.md)

The tracked readable rubric is the exact publication of the structured catalogue.

- **RUBRIC-1 [M] — structured catalogue publication is exact** — A structured catalogue tracks `references/rubric.md` as its exact generated publication. The host supplies only validated publication evidence: a missing or differing file is a FAIL; during CONFORM this item requests the host-owned derived write without choosing its path or bytes. (../../../keystone/ki-skills/references/standard-rubric-authoring.md#414-generated-rubric-publication)
  - _Remediation:_ automatic

## DESIGN — Design shaping

→ [standard](standard-design.md)

Each design starts from a brief, weighs options, is reviewed, is drawn at its kind's levels and is written down as a design document linking its records in Authoring's forms, in a durable home that keeps what was considered, with a page and an `_index.json` sidecar in every design folder that agree.

- **DESIGN-1 [J] — each design starts from a brief** — A design starts from a written brief that says what it is for, what it must satisfy and what it leaves out, agreed before any option is drawn, with the names already in use read first. (standard-design.md#42-how-a-design-is-shaped)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Did each design start from a written, agreed brief that read the names already in use?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **DESIGN-2 [J] — options are weighed and the choice is the owner's** — A design offers more than one way to meet its brief, each with what it costs, with the recommended one marked, so the owner makes the choice. (standard-design.md#42-how-a-design-is-shaped)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Were real options weighed with their costs, and was the choice the owner's?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **DESIGN-3 [J] — a second reader reviews the design** — A reviewer who did not draw the design checks it against its brief, the governing standards and earlier decisions before it is called final, and says what has not been checked; each finding is anchored to one exact place, says its kind, whether it blocks, what to change and its confidence, and the outcome is recorded through the change document that moves the design. (standard-design.md#42-how-a-design-is-shaped)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Was the design reviewed by someone who did not draw it, against its brief, standards and precedent, with each finding anchored and shaped alike, what was not checked said, and the outcome taken through its change document?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **DESIGN-4 [J] — each level is agreed before the finer one** — A design is drawn at its kind's levels, coarsest first, and each level is agreed before the next is drawn: for visual design, information architecture, then wireframes, then mock-ups; for architecture, system context, containers, then components; for a component, black box, white box, then runtime; for an API, resources, operations, then its contract. (standard-design.md#43-each-kinds-levels)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Was the design drawn at its kind's levels, each coarser level agreed before the finer one?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **DESIGN-5 [J] — a design is written down as a design document, linking its records** — A design is written down as a design document in `ki-authoring`'s design format, under `docs/design/`, its status moved only through a change document and a living design's builds added only to its Built section; each choice that needs its reason kept is a decision record, a contract a specification and an architecture a diagram, each in its Authoring skill's form and linked from the design rather than restated. (standard-design.md#44-where-a-design-is-written-down)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Is each design a design document under `docs/design/`, moved only through change documents, linking its decision records, specifications and diagrams in their Authoring skills' forms?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **DESIGN-6 [J] — each design has a durable home and keeps what was considered** — Each design, with its portable previews and its catalogue entry, is owned by the repository it benefits, never only by a work package or a maker's delivery folder; its editable source is in that repository or its declared, approved source store; current, proposed, alternative, superseded, discounted and obsolete work stays listed and available, set aside by its standing rather than deleted; and a maker's hand-back names its placement, or reports it pending with its present location and receiving seat. (standard-design.md#44-where-a-design-is-written-down)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Does each design have its home and catalogue entry in the repository it benefits, with its source there or in an approved source store, is everything considered still listed and available by its standing, and did each hand-back name its placement or report it pending?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **DESIGN-7 [M] — each design folder has its page and its `_index.json` sidecar** — `docs/design/` and each design folder below it, one holding an `_index.json` sidecar, have a readable page, `_index.md`, and the metadata sidecar beside it, `_index.json`, the only index name the checks read. A `README.md` standing as the page of a design folder is the old form: it warns, naming the `_index.md` that replaces it, is not read as the page, and CONFORM creates no `_index.md` beside it. CONFORM adds an empty sidecar to a `docs/design/` that has none and adds each missing page; it never moves or renames files. `docs/design/` is read alike in a project repository and a Knowledge Base. DESIGN-7 to DESIGN-11 warn until the `strict` switch under `[skills.ki-design]` is `true` and fail after it; CONFORM sets it once the repository passes all five, and leaves a `strict = false` the owner set alone. A value other than a boolean fails. (standard-design.md#44-where-a-design-is-written-down)
  - _Remediation:_ automatic
- **DESIGN-8 [M] — every design file is listed and every listed path exists** — Each sidecar and the indexes it includes parse as JSON; every design file in a design folder, a visual file, a design tool's source or a `*.design.md` document, is listed by a file, source or preview path or an include; every path an index lists exists in the repository; and no listed path is under a Knowledge Base's `Pillars/` or inside a graph folder (one carrying `_graph.md`), whose material is knowledge, not the repository's design work. Prose locations and store pointers are not read as paths; no checksum is compared. (standard-design.md#44-where-a-design-is-written-down)
  - _Remediation:_ diagnostic — Add an entry, or a path on an existing entry, for each unlisted design file, correct or remove each listed path that does not exist, and drop each `pillars/` path and each path inside a graph folder (one carrying `_graph.md`) from the sidecar; a file set aside keeps its entry with its standing rather than being deleted.
- **DESIGN-9 [M] — ids are unique and each entry carries its required fields** — Every entry, after its include defaults and overlay, has an id unique in the repository (its `id`, or its `file` without `.html`), a kind, a standing, a maker and its benefiting repositories as a `benefits` list; each standing is one of `current`, `alternative`, `superseded`, `discounted`, `obsolete`. An entry carrying `moved_to` is a stub and needs no other field. (standard-design.md#44-where-a-design-is-written-down)
  - _Remediation:_ diagnostic — Give each entry a unique id, and add its kind, standing, maker and benefits, in the entry or, for an included legacy export, in an overlay in the including sidecar; use only the agreed standing values.
- **DESIGN-10 [M + J] — each page and its sidecar name the same designs** — Every current entry a design folder owns is named on its page, by its id or the name of one of its files, and every design file the page links or draws has an entry. The page tells the narrative: what stands, the decisions and what was considered. (standard-design.md#44-where-a-design-is-written-down)
  - _Remediation:_ diagnostic — Name each current design on its folder page, and add an entry for each design file the page links or draws, or remove the link.
  - _Evidence scope:_ Each design folder page and its sidecar.
  - _Review prompt:_ Does each page tell what stands, the decisions and what was considered, and does every design it names in prose, not only by link, have an entry?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **DESIGN-11 [M + J] — every catalogue reference resolves** — Every overlay names an entry; every relation is a bare id or `<owner>/<repo>:<id>`, and one in this repository names an entry here; every benefit is `<owner>/<repo>`. Whether a cross-repository reference names a design that exists in that repository is reviewed by judgment, since the audit reads only this repository. (standard-design.md#44-where-a-design-is-written-down)
  - _Remediation:_ diagnostic — Correct each overlay key and relation to an existing id, write cross-repository relations as `<owner>/<repo>:<id>` and benefits as `<owner>/<repo>`.
  - _Evidence scope:_ Each sidecar entry that names another repository.
  - _Review prompt:_ Does each cross-repository relation and benefit name a repository, and a design entry, that exists there?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
