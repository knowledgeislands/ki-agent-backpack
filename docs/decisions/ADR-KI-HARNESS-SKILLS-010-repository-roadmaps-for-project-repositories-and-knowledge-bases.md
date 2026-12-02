---
id: ADR-KI-HARNESS-SKILLS-010
title: 'Repository roadmaps for project repositories and Knowledge Bases'
date: 2026-12-02
status: current
decision_type_url: https://knowledgeislands.info/specifications/decision-records/adr
decision_type: architecture
---

# ADR-KI-HARNESS-SKILLS-010: Repository roadmaps for project repositories and Knowledge Bases

## Context

Every repository, project repository and Knowledge Base alike, needs one durable forward-work model without separate issue, plan, theme-roadmap, and projection records describing the same work.

## Decision

`ki-work-roadmap` governs one shape for every repository, project repository and Knowledge Base alike: flat canonical work items directly below `docs/roadmap/items/` and a concise root `ROADMAP.md` orientation.

Each item has a stable `<REPO>-<NNN>` or fixed-area `<REPO>-<AREA>-<NNN>` identifier, a human-readable `theme`, horizon, lifecycle status, and dependency fields.

Theme remains an explicit grouping for related work, selection, and presentation; it does not create a directory hierarchy.

An item starts concise and is never enriched with a plan or progress. A ready item carries a `## Pull` section (Approach, Acceptance, Dependencies, Open questions, Repositories, Package) that seeds its work package's first change document. The Pull move sets the item `in-progress` at `now` with `assignee: work/<id>`; from then on nothing keeps the item and the package in step.

`ki-work`'s `plan` mode drives that lifecycle and never creates a second plan file.

The root orientation points to the canonical work-item directory and is not a second prose home or a duplicated queue; CLI tooling reports the items.

The replacement is direct.

There is no simple-profile exception, thematic profile, `plans/` directory, item locator, compatibility path, dual-write period, or fallback runner.

A Knowledge Base keeps its roadmap in this shape through the same `roadmap` adapter as a project repository; a `Streams/Roadmap/` tree is an old position that the one-time migration moves to `docs/roadmap/items/`.

Six horizons hold adopted work; a seventh `triage` horizon holds captured but unadopted work. Substantive prospective work may be deduplicated and captured into Triage without prior approval, but adoption requires explicit human approval. Rejected, duplicate, or merged intake requires an exact human-approved disposition and closes through `ki-work`'s `accept` mode as retained Triage / done before any later prune; duplicate and merged records name their retained canonical target. `draft` remains delivery maturity, not adoption state. Future means adopted long-term work, and the former `candidate` marker is retired. Triage is metadata, never a directory.

## Consequences

- Every work item, in a project repository or a Knowledge Base, has one durable file and one stable identifier.
- Capturing useful work is cheap and durable without silently adopting it into the delivery queue.
- Intake can be resolved without fake implementation evidence or direct deletion, while preserving the universal done-before-prune history boundary.
- Readiness adds one Pull section rather than a parallel plan, so lifecycle state and the agreed approach read together while plans and progress live in the package.
- Theme retains useful project grouping without tying organisation to the filesystem.
- The concise root orientation keeps repository entry points clear while CLI reporting presents the live portfolio.
- Existing roadmap trees, a Knowledge Base's `Streams/Roadmap/` among them, are cut over atomically; Git history remains the recovery mechanism.

## References

- [ADR-KI-HARNESS-SKILLS-003](ADR-KI-HARNESS-SKILLS-003-dependency-order-for-multi-skill-composition.md)
- [ADR-KI-HARNESS-SKILLS-005](ADR-KI-HARNESS-SKILLS-005-guild-folders-explicit-kind-and-implication-graph.md)
