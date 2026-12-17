---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-09T00:44:54Z
ki-status: in force
---

# Design standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 What design covers](#41-what-design-covers)
  - [4.2 How a design is shaped](#42-how-a-design-is-shaped)
  - [4.3 Each kind's levels](#43-each-kinds-levels)
  - [4.4 Where a design is written down](#44-where-a-design-is-written-down)
- [5. Reference](#5-reference)
  - [5.1 The catalogue sidecar](#51-the-catalogue-sidecar)
  - [5.2 What the rubric checks in a design folder](#52-what-the-rubric-checks-in-a-design-folder)
  - [5.3 The strict switch](#53-the-strict-switch)

## 1. Introduction

How a design of any kind is shaped in Knowledge Islands, before Authoring's skills write it down, and which skill takes each kind. The rules say what design covers and who holds it, the three steps every design goes through, the levels each kind is drawn at, coarse before fine because a change costs least at the coarsest level, and where a design is written down and kept, with everything that was considered. The detail a tool reads in a design folder's catalogue sits in [the reference part](#5-reference). The sources behind it are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

The shaping of a design, technical or visual, from its brief to the choices it settles.

### 2.1 In scope

- What the Design guild covers.
- The brief, the options and the review every design goes through.
- Each kind of design's levels, and who holds them.
- What a design's review adds to the general one.
- Where a design is written down, where it lives and what is kept, and its life cycle.

[Back to contents](#contents)

### 2.2 Out of scope

- How a repository keeps its interface design, the three visual levels and the component library: [`ki-design-system`](../../../design/ki-design-system/SKILL.md).
- Shaping a Project, theme or model before any work exists, and rolling it out as work records: [`ki-work design`](../../ki-work/SKILL.md). Where its subject is a technical or visual design, this standard shapes that design and the loop keeps the owner's decisions and the rollout; the design document the loop's change agrees is this skill's from then on.
- The format of a design document: `ki-authoring`'s [design format](../../ki-authoring/references/standard-formats-design.md).
- The review every kind shares: `ki-authoring`'s [review standard](../../ki-authoring/references/standard-review.md).
- The forms of decision records, specifications and diagrams: Authoring's skills.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Design** | The shaping of something before it is built: what it is made of, how its parts fit and, for an interface, how it looks and behaves. **Standard:** this one, [4.1](#41-what-design-covers) |
| **Brief** | What a design is for, what it must satisfy and what it leaves out, agreed before any option is drawn. **Standard:** this one, [4.2](#42-how-a-design-is-shaped) |
| **Level** | One grain at which a kind of design is drawn, agreed before the finer one, as information architecture comes before a wireframe. **Standard:** this one, [4.3](#43-each-kinds-levels) |
| **Finding** | One reviewer's point on one anchored part of a design, in the shape the review standard sets. **Standard:** [review standard](../../ki-authoring/references/standard-review.md#44-a-findings-shape) |
| **Anchor** | What a finding names exactly: the review standard's general anchors, and for a design a board code with its region, a component, a C4 element, or an API resource or operation. **Standard:** [review standard](../../ki-authoring/references/standard-review.md#43-anchors), and this one, [4.2](#42-how-a-design-is-shaped) |
| **Benefiting repository** | The repository a piece of design work is made for, which owns it, its previews and its catalogue entry. **Standard:** this one, [4.4](#44-where-a-design-is-written-down) |
| **Design folder** | A folder that holds design work, with its readable page and its `_index.json` sidecar beside it. **Standard:** this one, [4.4](#44-where-a-design-is-written-down) |
| **Design document** | The design that stands, in `ki-authoring`'s design format, changed only through change documents. **Standard:** [design format](../../ki-authoring/references/standard-formats-design.md) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 What design covers

The Design guild covers all design, technical as well as visual. Its two architects are two makers in `ki-work-package`'s [role catalogue](../../../work/ki-work-package/references/standard-roles.md#43-role-catalogue), since their responsibilities differ: the information architect, `information-architect` 📐, shapes the structure, naming, navigation and models of a handed-off piece, and the technical architect, `technical-architect` 🏗️, its components, data, interfaces and technology choices. `ki-design` leads the guild; `ki-design-system` is its member for visual design and [`ki-design-inspiration`](../../../design/ki-design-inspiration/SKILL.md) for visual references. Technical design stays in the lead until it needs a member of its own.

[Back to contents](#contents)

### 4.2 How a design is shaped

Every design goes through the same three steps, whatever its kind:

1. **The brief.** What the design is for, what it must satisfy and what it leaves out, written and agreed before any option is drawn. The names already in use, in code or in the work, are read first.
2. **The options.** More than one way to meet the brief, each with what it costs, and the one recommended marked, so the choice is the owner's.
3. **The review.** A second reader checks the chosen design before it is called final, as `ki-authoring`'s [review standard](../../ki-authoring/references/standard-review.md) sets for every kind: who reviews, the finding's shape, what was not checked, and the outcome, Approve or Accept with changes. A design adds only this:
   - **Against what.** Its brief is its Introduction; its governing standards are the design format, this standard's levels for its kind and, for a visual design, the design system's floor; its precedent is the agreed designs and decision records beside it. A coarser level is reviewed and agreed before the finer one.
   - **The design anchors,** beside the review standard's general ones: a board code and region, such as "wayfinder 2.1b P3", a component by its name and level, a C4 element, and an API resource or operation.
   - **The outcome through the change document** that moves the design, as the review standard sets: the owner's Approve takes the design to `agreed`, and no field is added to the design.

Rubric **DESIGN-1** to **DESIGN-3** review it.

[Back to contents](#contents)

### 4.3 Each kind's levels

Each kind of design is drawn at levels, each finer than the last, and a coarser level is agreed before the finer one is drawn, because a change costs least at the coarsest level.

- **Visual design** has three: information architecture, wireframes and mock-ups, held by `ki-design-system`.
- **Technical design** has three kinds, each with three levels:

| Kind | Coarse | Middle | Fine | After |
| --- | --- | --- | --- | --- |
| Architecture | System context: the system, the people who use it and the systems beside it | Containers: the applications and stores it runs as, and how they talk | Components: the parts inside a container | The [C4 model](https://c4model.com/); its fourth level, code, is not drawn |
| Component | Black box: what it owns and does not own, its interface and hand-offs | White box: the parts inside and how they fit | Runtime: how it behaves in its main scenarios and states | [arc42](https://arc42.org/overview/)'s building block and runtime views |
| API | Resources: what there is, its names and hierarchy | Operations: the methods, errors, paging and versioning | Contract: the typed or published schema, with an example | Resource-oriented design, as Google's [AIP-121](https://google.aip.dev/121) sets it |

Each answers the same three questions as the visual levels: what is there and what is it called; where each part sits and how they connect; and exactly what it is, in every state. An architecture's views are drawn under [`ki-diagrams`](../../../authoring/ki-diagrams/SKILL.md) as its C4 kind; deployment and dynamic views are supporting diagrams, drawn where they help. A component's black box is the components document's row: its signature, what it owns, what it does not and its hand-offs. An API's contract is its typed source with an example and a test where one repository owns both sides, and an [OpenAPI](https://spec.openapis.org/oas/v3.2.0.html) or [AsyncAPI](https://www.asyncapi.com/docs/reference/specification/v3.0.0) document where callers outside the repository build to it. Each finest level is written down as a specification, diagram or decision record where the repository keeps them, and linked from the design.

Rubric **DESIGN-4** reviews it.

[Back to contents](#contents)

### 4.4 Where a design is written down

Design shapes; Authoring writes down. A design is written down as a design document, in `ki-authoring`'s [design format](../../ki-authoring/references/standard-formats-design.md): the design as it stands first, its brief in its Introduction, under `docs/design/`. Its choices, contracts and architecture still go where the repository keeps them, each linked from the design rather than restated in it: a choice that needs its reason kept becomes a decision record under [`ki-decision-records`](../../../authoring/ki-decision-records/SKILL.md), a contract others build to a specification under [`ki-specs`](../../../authoring/ki-specs/SKILL.md), and an architecture is drawn under `ki-diagrams`. `ki-design-system` already keeps its design specifications and decision records in Authoring's forms.

This skill owns a design's life cycle: it moves from `draft` to `proposed`, `agreed`, `current`, `shelved` or `replaced` only through a change document, whose review is the design's review, as [4.2](#42-how-a-design-is-shaped) sets out. A living design, which every build adds to, takes a build's additions only in its Built section; anything else changes through a change document.

**Every design has a durable, browsable home.** The benefiting repository owns the design, its portable previews and its catalogue entry in its design folder. Work packages and maker-local delivery folders are review and routing locations; they link to that entry and are never the only home. Editable sources stay in the repository where suitable for Git, or in its declared, approved source store with a durable reference and an allowed preview. Do not create a source-store binding by inference.

**Keep what was considered.** Current, proposed, alternative, superseded, discounted and obsolete work remains listed and available. Replacing or setting aside a design changes its standing and records its decision and relationships; it does not authorise deletion or removal to Git history alone. Keep distinct variants under stable ids. Git retains earlier edits of each variant. Any later request to prune is an explicit owner decision, not part of a maker's tidy-up.

**A page and a sidecar in every design folder.** Every design folder has a readable page for the narrative, what stands, the decisions and what was considered, and a metadata sidecar beside it, `_index.json`, for the technical details, as an extension of the page's front matter. The page is `docs/design/_index.md`, with `docs/design/_index.json` beside it, in a project repository and a Knowledge Base alike. A nested design folder has its own page and `_index.json`. A `README.md` standing as a design folder's page is the old form: the checks warn on it and do not read it, and the one-time migration renames it.

**A Knowledge Base keeps its designs in `docs/design/` too.** A Knowledge Base keeps its design folder at `docs/design/`, exactly as a project repository does. The folder holds the designs the repository's work needs, such as designs for roadmap work. It does not hold material that is part of the base's knowledge: an image or diagram stays beside the Pillar note it supports, a graph folder, any folder carrying `_graph.md`, keeps its own, and the sidecar lists nothing from `Pillars/` or from inside a graph folder. A `_graph.md` at the repository root makes the repository a graph but leaves `docs/design/` and its files design work. The rubric reads `docs/design/` in both repository shapes.

**One catalogue contract.** The sidecar is JSON, mostly written by makers' tools, and formatted and checked by Biome. It extends the existing design-book index and gives every design covered by this design-folder catalogue one entry, so that a reader or a tool finds each design, its standing and its owner in one place; the wrapper, the entry fields and the id form are set out in [5.1](#51-the-catalogue-sidecar). Paths are relative to the containing sidecar, ids are stable and unique within the repository, and image dimensions apply to visual files. Privacy defaults to `repo`, including legacy entries, and only explicit `estate` entries appear in the Estate catalogue. An index never widens the source's disclosure permissions or authorises publication.

**The rubric checks consistency, never checksums.** It checks that the design page, the sidecar and the files agree, as [5.2](#52-what-the-rubric-checks-in-a-design-folder) lists, so that the three do not disagree. Every design page names an entry, and every current entry is on a page; an alternative, superseded, discounted or obsolete entry need not be. The checks read a sidecar only as `_index.json`. Conform adds an empty sidecar to a `docs/design/` that has none and gives each design folder its page; it never moves or renames files.

**The checks turn strict once a repository has passed.** The checks of the design folders, DESIGN-7 to DESIGN-11, warn until the repository has passed conform once, and fail from then on. The switch is a boolean setting in `.ki.toml`, set out in [5.3](#53-the-strict-switch) and off when absent. When every design folder passes all five, conform sets `strict = true`; a run that still has findings leaves it off. An owner who sets `strict = false` holds the checks at warnings, and conform leaves that alone. A value other than a boolean fails.

**Delivery includes placement.** A maker's hand-back names the owning repository, catalogue entry id, previews, editable source or approved store reference, decision and any retained alternative. If placement is guarded or awaiting its owner, report it as pending durable placement with its present location and receiving seat. A local delivery is not a completed migration. The receiving repository owner places its assets; sharing a design uses references to its owning entry rather than new masters. The work package keeps the routing and decision links.

The catalogue shows what stands first, with an accessible “Show what was considered” control for the rest and stable addresses for every entry. Superseded work retains its previews, a link to the replacement and the reason. Maturity and placement do not imply adoption.

A Project's shape, before any work exists, is `ki-work design`'s. Rubric **DESIGN-5** reviews how a design is written down, **DESIGN-6** its home and what it keeps, and **DESIGN-7** to **DESIGN-11** each design folder's page and sidecar.

[Back to contents](#contents)

## 5. Reference

### 5.1 The catalogue sidecar

The sidecar, `_index.json`, extends the existing design-book index through a `design-catalogue` wrapper, preserving its export, with includes for existing indexes and overlays for catalogue metadata on their entries.

- **Paths** are relative to the containing sidecar. A path ending in `/` is a folder entry and lists every file beneath it, so a generated set of boards, such as a package's demo boards, takes one entry rather than one per file.
- **Ids** are stable and unique within the repository. A cross-repository relation uses `<owner>/<repo>:<id>`.
- **Each entry** names its kind, standing, stage, applicable Alpha/Beta maturity, maker, revision date, benefiting repositories, sources, previews, decisions and privacy.
- **Privacy** is `repo` by default, including for legacy entries; `estate` is the explicit value for entries that appear in the Estate catalogue.

[Back to contents](#contents)

### 5.2 What the rubric checks in a design folder

- Every design file in the folder is listed, every listed path exists and none is under `pillars/` or inside a graph folder.
- Ids are unique.
- Every entry has kind, standing, maker and benefiting repositories.
- Every standing value comes from the agreed list: `current`, `alternative`, `superseded`, `discounted` or `obsolete`.
- Every design the page names has an entry and every current entry is named on the page.
- Every cross-repository reference resolves.

[Back to contents](#contents)

### 5.3 The strict switch

The switch is `strict` under `[skills.ki-design]` in `.ki.toml`: `true` or `false`, and off when absent. A value other than a boolean fails.

[Back to contents](#contents)
