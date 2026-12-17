---
name: ki-design
ki-document-type: skill@2026-11-17T00:55:00Z
ki-kind: governance
ki-applicability: detected
ki-guild: keystone
ki-leads: design
ki-depends-on: []
ki-shared-dependencies: [ki-skills:rubric]
description: >
  Lead the Design guild: how any design, technical or visual, is shaped before it is written down, from a brief
  through options and review, and each kind's levels. Use to start or review a design, or to find the design skill
  for it; `ki-design-system` owns interface design, `ki-work design` shaping a Project, and Authoring's skills the
  records a design leaves.
argument-hint: 'audit <repo> | conform <repo> | educate <repo> | help | refresh'
---

# Design

The Design guild covers all design, technical as well as visual, with two architects among its makers: the information architect for a piece's structure, naming, navigation and models, and the technical architect for its components, data, interfaces and technology choices. This skill says how a design is shaped, from a brief through options and review, each kind's levels, and which member or neighbouring skill takes each kind. [The design standard](references/standard-design.md) holds the rules.

Design shapes; Authoring writes down. A design is written down as a design document, in `ki-authoring`'s [design format](../ki-authoring/references/standard-formats-design.md), under `docs/design/`, which selects this skill among a repository's documentation roots; this skill owns its life cycle, from `draft` through change documents, and where it lives: every design has a durable, browsable home in the repository it benefits, never only a work package or a maker's delivery folder, and what was considered, chosen or not, stays listed by its standing rather than deleted. Every design folder has a readable page, `docs/design/_index.md`, and an `_index.json` sidecar beside it for the technical details, in a project repository and a Knowledge Base alike; the folder holds the designs the repository's work needs, and its sidecar lists no material from a Knowledge Base's `Pillars/` or `knowledge/`. The choices, contracts and architecture it settles still go to Authoring's other skills, linked from it: a decision record for a choice whose reason must be kept, a specification for a contract, and diagrams for an architecture.

## Members

- **[`ki-design-system`](../../design/ki-design-system/SKILL.md)** for interface design: how a repository keeps its tokens, design guide, design specifications and checks, the three levels of visual design (information architecture, wireframes and mock-ups), and the component library.
- **[`ki-design-inspiration`](../../design/ki-design-inspiration/SKILL.md)** for visual references: curated galleries turned into directions for a website or component.

## Neighbours

- **[`ki-work design`](../ki-work/SKILL.md)** shapes a Project, theme or model before any work record exists. The two overlap at the brief and the review, and stay apart: the loop decides what to do and rolls it out as work records, through the owner's decisions in a change document; this skill shapes the design itself, its options, review and kind's levels. When a loop's subject is a technical or visual design, this skill shapes it and the loop keeps the decisions and rollout; once the loop's change agrees a design, its design document under `docs/design/` is this skill's from then on. A design with no Project or rollout to decide starts here.
- **`ki-authoring`** sets the design format a design document is written in.
- **[`ki-decision-records`](../../authoring/ki-decision-records/SKILL.md)**, **[`ki-specs`](../../authoring/ki-specs/SKILL.md)** and **[`ki-diagrams`](../../authoring/ki-diagrams/SKILL.md)** write down the decisions, specifications and diagrams a design leaves.

Technical design stays in this skill until it needs a member of its own.

## Operating modes

For `help`, `-h`, `?` or no recognised mode, explain the guild, how a design is shaped and which skill takes each kind, without changing anything; offer a mode choice only in an interactive session.

### Mode AUDIT

Run `ki repo audit --skill ki-design --repo <repo>`; the host checks the rubric publication and each design folder's page and sidecar: that every design file is listed and every listed path exists, ids are unique, entries carry their required fields and an agreed standing, the page and sidecar name the same designs, and references resolve. Then review the repository's design work against [the standard](references/standard-design.md): whether each design started from a brief, weighed options, was reviewed as its review step sets out, was drawn at its kind's levels, is written as a design document under `docs/design/`, linking its records in Authoring's forms, and has its durable home and catalogue entry in the repository it benefits, with what was considered kept.

### Mode CONFORM

Run AUDIT, then `ki repo conform --skill ki-design --repo <repo> --dry-run`. The host may regenerate the rubric publication, and conform holds each design folder's structure: it adds an empty sidecar to a `docs/design/` that has none and gives each design folder its page. It never moves or renames files, and the checks read a sidecar only as `_index.json`. The design-folder checks warn until the repository passes them, when conform sets `strict = true` under `[skills.ki-design]` in `.ki.toml`, and fail from then on. Nothing else is changed automatically, because a design's shape and its catalogue entries are decided, not repaired.

### Mode EDUCATE

Start a design: write the brief, as the Introduction of a draft design document, name the kind and the level it starts at, and route visual design to `ki-design-system` and a Project's shape to `ki-work design`.

### Mode REFRESH

REFRESH writes only in the canonical `ki-agent-backpack` repository; from an installed copy, stop and redirect there. Read [the sources](references/sources.md), compare the standard with the sources it rests on, then make and verify the smallest correction.
