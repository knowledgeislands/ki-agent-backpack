---
ki-id: ADR-KI-HARNESS-SKILLS-010
title: 'Repository roadmaps for project repositories and Knowledge Bases'
date: 2026-12-02
ki-status: current
ki-decision-type-url: https://knowledgeislands.info/specifications/decision-records/adr
ki-decision-type: architecture
---

# ADR-KI-HARNESS-SKILLS-010: Repository roadmaps for project repositories and Knowledge Bases

## Context

Every repository, project repository and Knowledge Base alike, needs one durable forward-work model without separate issue, plan, theme-roadmap, and projection records describing the same work.

## Decision

`ki-work-roadmap` governs one shape for every repository, project repository and Knowledge Base alike: flat canonical work items directly below `docs/roadmap/items/` and a concise root `ROADMAP.md` orientation.

Each item has a stable `<REPO>-<NNN>` or fixed-area `<REPO>-<AREA>-<NNN>` identifier, a lifecycle status, a horizon while it is adopted and open, dependency fields, and the Project it serves in `ki-project`.

Theme is the territory's label from the Project registry, not a repository grouping: a record takes its theme from its Project, and only a projectless record, such as upkeep, names a `ki-theme` directly. A theme holds no work and creates no directory hierarchy.

An item starts concise and is never enriched with a plan or progress. A ready item carries a `## Pull` section (Approach, Acceptance, Dependencies, Open questions, Repositories, Package) that seeds its work package's first change document. The Pull move sets the item `in-progress` at `now` with `assignee: work/<id>`; from then on nothing keeps the item and the package in step.

`ki-work`'s `plan` mode drives that lifecycle and never creates a second plan file.

The root orientation points to the canonical work-item directory and is not a second prose home or a duplicated queue; CLI tooling reports the items.

The replacement is direct.

There is no simple-profile exception, thematic profile, `plans/` directory, item locator, compatibility path, dual-write period, or fallback runner.

A Knowledge Base keeps its roadmap in this shape through the same `roadmap` adapter as a project repository; a `Streams/Roadmap/` tree is an old position that the one-time migration moves to `docs/roadmap/items/`.

Status and horizon are independent. `triage` is a status, not a horizon: a record captured but not yet taken on, under its Project, with no horizon. Every adopted, open record carries exactly one of five horizons, `now`, `next`, `soon`, `future` or `hold`. New work enters only at `now` or `next`: no record enters `soon` or `future`, by adoption, defer or release, and an existing `soon` or `future` record leaves its horizon at its next review, moving to `next` or leaving the roadmap. Prospective work that passes the graduation test may be captured as `triage` without prior approval after checking for an existing owner, though never by a background run. Every exit from triage needs explicit human approval: adoption to `draft` through `ki-work`'s adoption gate, or cancellation through its `accept` mode with a `ki-resolution`, a duplicate, merged or superseded one naming its replacement. Triage has no direct discard path. `draft` is delivery maturity, not adoption state. Triage is a status, never a directory.

## Consequences

- Every work item, in a project repository or a Knowledge Base, has one durable file and one stable identifier.
- Capturing useful work is cheap and durable without silently adopting it into the delivery queue.
- Intake can be resolved without fake implementation evidence or direct deletion, while preserving the universal terminal-before-prune history boundary.
- Readiness adds one Pull section rather than a parallel plan, so lifecycle state and the agreed approach read together while plans and progress live in the package.
- Work reads at Project level, and theme stays a territory label looked up in the Project registry, never tied to the filesystem.
- The concise root orientation keeps repository entry points clear while CLI reporting presents the live portfolio.
- Existing roadmap trees, a Knowledge Base's `Streams/Roadmap/` among them, are cut over atomically; Git history remains the recovery mechanism.

## References

- [ADR-KI-HARNESS-SKILLS-003](ADR-KI-HARNESS-SKILLS-003-dependency-order-for-multi-skill-composition.md)
- [ADR-KI-HARNESS-SKILLS-005](ADR-KI-HARNESS-SKILLS-005-guild-folders-explicit-kind-and-implication-graph.md)
