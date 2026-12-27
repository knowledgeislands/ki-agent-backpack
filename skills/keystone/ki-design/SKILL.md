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
  through options and review, and each kind's levels. Use to start or review a design, to find the design skill for
  it, or for `inspire`: design inspiration and visual references for a website, app or component from curated
  galleries, turned into directions for navigation, sections, calls to action, grids, colour and motion.
  `ki-design-system` owns interface design, `ki-work design` shaping a Project, `ki-repo-website` site structure, and
  Authoring's skills the records a design leaves.
argument-hint: 'audit <repo> | conform <repo> | educate <repo> | help | inspire <website-app-or-component> | refresh'
---

# Design

The Design guild covers all design, technical as well as visual, with two architects among its makers: the information architect for a piece's structure, naming, navigation and models, and the technical architect for its components, data, interfaces and technology choices. This skill says how a design is shaped, from a brief through options and review, each kind's levels, and which member or neighbouring skill takes each kind. [The design standard](references/standard-design.md) holds the rules. Its `inspire` subcommand finds visual references in a curated collection of design galleries, under [the inspiration standard](references/standard-inspiration.md).

Design shapes; Authoring writes down. A design is written down as a design document, in `ki-authoring`'s [design format](../ki-authoring/references/standard-formats-design.md), under `docs/design/`, which selects this skill among a repository's documentation roots. This skill owns its life cycle and where it lives: every design has a durable, browsable home in the repository it benefits, never only a work package or a maker's delivery folder; only current work and live alternatives stay listed, and the rest is deleted, since Git keeps it; and every design folder has a readable page, `docs/design/_index.md`, with an `_index.json` sidecar beside it ([4.4](references/standard-design.md#44-where-a-design-is-written-down)). The choices, contracts and architecture a design settles go to Authoring's other skills, linked from it: a decision record, a specification and diagrams.

## Members

- **[`ki-design-system`](../../design/ki-design-system/SKILL.md)** for interface design: how a repository keeps its tokens, design guide, design specifications and checks, the three levels of visual design (information architecture, wireframes and mock-ups), and the component library.

## Neighbours

- **[`ki-work design`](../ki-work/SKILL.md)** shapes a Project, theme or model before any work record exists. The two overlap at the brief and the review, and stay apart: the loop decides what to do and rolls it out as work records, through the owner's decisions in a change document; this skill shapes the design itself, its options, review and kind's levels. When a loop's subject is a technical or visual design, this skill shapes it and the loop keeps the decisions and rollout; once the loop's change agrees a design, its design document under `docs/design/` is this skill's from then on. A design with no Project or rollout to decide starts here.
- **`ki-authoring`** sets the design format a design document is written in.
- **[`ki-decision-records`](../../authoring/ki-decision-records/SKILL.md)**, **[`ki-specs`](../../authoring/ki-specs/SKILL.md)** and **[`ki-diagrams`](../../authoring/ki-diagrams/SKILL.md)** write down the decisions, specifications and diagrams a design leaves.

Technical design stays in this skill until it needs a member of its own.

## Operating modes

For `help`, `-h`, `?` or no recognised mode, explain the guild, how a design is shaped and which skill takes each kind, without changing anything; offer a mode choice only in an interactive session. With a request for visual references, design inspiration or ideas for a site's, app's or component's look and no mode, infer INSPIRE, as with each of [the inspiration examples](references/standard-inspiration.md#51-examples).

### Mode AUDIT

Run `ki repo audit --skill ki-design --repo <repo>`; the host checks the rubric publication and each design folder's page and sidecar: the page, the sidecar and the files agree ([5.2](references/standard-design.md#52-what-the-rubric-checks-in-a-design-folder)). Then review the repository's design work against [the standard](references/standard-design.md): whether each design started from a brief, weighed options, was reviewed as its review step sets out, was drawn at its kind's levels, is written as a design document under `docs/design/`, linking its records in Authoring's forms, and has its durable home and catalogue entry in the repository it benefits, with only current work and live alternatives kept.

### Mode CONFORM

Run AUDIT, then `ki repo conform --skill ki-design --repo <repo> --dry-run`. The host may regenerate the rubric publication, and conform holds each design folder's structure: it adds an empty sidecar to a `docs/design/` that has none and gives each design folder its page. It never moves or renames files, and the checks read a sidecar only as `_index.json`. The design-folder checks warn until the repository passes them, when conform sets `strict = true` ([5.3](references/standard-design.md#53-the-strict-switch)), and fail from then on. Nothing else is changed automatically, because a design's shape and its catalogue entries are decided, not repaired.

### Mode EDUCATE

Start a design: write the brief, as the Introduction of a draft design document, name the kind and the level it starts at, and route visual design to `ki-design-system` and a Project's shape to `ki-work design`.

### Mode INSPIRE

`inspire <website-app-or-component>` finds visual references for the current website, app or component in curated galleries and turns the selected examples into practical directions for navigation, sections, calls to action, grids, motion, and other UI patterns. Follow [the inspire procedure](references/mode-inspire.md), under [the inspiration standard](references/standard-inspiration.md).

### Mode REFRESH

REFRESH writes only in the canonical `ki-agent-backpack` repository; from an installed copy, stop, report suggested updates and route them there. Read [the sources](references/sources.md), compare the standard with the sources it rests on, then make and verify the smallest correction. The inspiration collection is refreshed as [the inspiration standard's 4.6](references/standard-inspiration.md#46-refreshing-the-collection) sets.
