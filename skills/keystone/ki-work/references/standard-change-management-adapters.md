---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-09T00:19:37Z
ki-status: in force
---

# Change-management adapter standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Selection](#41-selection)
  - [4.2 Common adapter boundary](#42-common-adapter-boundary)
  - [4.3 Abstract record vocabulary](#43-abstract-record-vocabulary)
- [5. Reference](#5-reference)
  - [5.1 The vocabulary's terms](#51-the-vocabularys-terms)

## 1. Introduction

Change management uses one configured adapter per repository. The adapter is the authoritative source of forward-work records; the selector and process skills do not duplicate its queue or synchronise a second tracker. The sources behind these rules are in the [sources file](sources.md).

In plain terms, a repository keeps its forward work, the records of work still to do, in one place only, and says in its configuration which place that is: its own roadmap files or the Linear tracker. The selector reads that declaration and resolves it to the matching adapter skill, so that no second queue exists to drift out of step. Each adapter decides how a record is stored and identified, while every adapter describes records in the same abstract terms, so that the process skills can speak of records the same way whichever is chosen. Section 5 holds the exact values and field detail of the terms that [4.3](#43-abstract-record-vocabulary) sets rules for.

[Back to contents](#contents)

## 2. Scope

How a repository selects its one change-management adapter, and what every adapter maps.

### 2.1 In scope

- The adapter declaration and how it resolves.
- The common boundary between the selector and an adapter.
- The abstract record vocabulary every adapter maps.

[Back to contents](#contents)

### 2.2 Out of scope

- Each adapter's concrete record identity, storage and lifecycle mapping: its adapter skill.
- Validation of the repository kind and primary shape: [`ki-repo`](../../ki-repo/SKILL.md).

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Adapter** | The one configured source of a repository's forward-work records: `roadmap` or `linear`. **Standard:** this one, [4.1](#41-selection) |
| **Abstract record vocabulary** | The lifecycle terms every adapter maps: status, horizon, priority, size, selection order, resolution and classification. **Standard:** this one, [4.3](#43-abstract-record-vocabulary) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 Selection

The repository declares exactly one supported value:

```toml
[skills.ki-work]
adapter = "roadmap" # or linear
```

Resolution follows these rules:

- `roadmap` resolves to `ki-work-roadmap`, which checks the records in `docs/roadmap/items/`, and is the default in both shapes, a Project repository and a Knowledge Base alike.
- `linear` resolves to [`ki-work-linear`](../../../work/ki-work-linear/SKILL.md), the one remote-tracker adapter, an explicit alternative for either primary structure. A GitHub Issues adapter is spun out of it only when one is needed.
- The selected adapter's `[skills.<skill-name>]` table must be declared in the same configuration.
- Both adapters support either valid kind.
- A selection of `kb-streams`, the retired Knowledge Base adapter, warns under SELECT-1 and names `roadmap` as its replacement; it is not resolved.
- `ki-repo` owns validation of the mandatory kind and primary shape; no inferred kind or alternate value is accepted.
- Missing, unknown, undeclared, or inapplicable values are failures, not opportunities for shape-based inference.
- The selector resolves this declared mapping; the host separately invokes the resolved adapter's audit rather than treating resolution as an adapter audit.

Repository feature selection follows the adapter declaration rather than a parallel toggle. `ki-repo` requires GitHub Issues disabled and no `package.json` `bugs` field for every supported adapter, since none is a GitHub Issues adapter.

[Back to contents](#contents)

### 4.2 Common adapter boundary

The selector owns only the abstract lifecycle vocabulary: capture, queue placement, readiness, delivery evidence, review evidence, closure, and an explicitly selected prune path. It does not define status labels or a state machine. Each adapter owns its concrete record identity, storage, local lifecycle/status mapping, and local rules. A process skill may ask the selector to resolve that adapter but never assumes a filesystem path, remote issue API, or KB zone.

Every adapter carries an explicit mapping for record identity, status/lifecycle translation, authority for writes, conflict handling, and closure semantics. Local adapters may use the repository's configured identifier and, where declared, fixed issuing areas; remote adapters retain the remote system's native identity. It is never an implicit alias for another tracker.

[Back to contents](#contents)

### 4.3 Abstract record vocabulary

Every adapter maps the same seven abstract terms, so that the selector and the process skills can speak of a record's progress, order and ending without knowing how an adapter stores it: status, horizon, priority, size, selection order, resolution and classification. [5.1](#51-the-vocabularys-terms) gives each term's values and rules; the [repository-roadmap standard](../../../work/ki-work-roadmap/references/standard-repository-roadmaps.md) and [work-item format](../../../work/ki-work-roadmap/references/standard-work-item-format.md) give their local shape.

These rules hold for every adapter:

- Every open record carries a size from the moment it is captured. The size is provisional and is revisited before the record is Ready, and a record too large to deliver as one piece is split before it is Ready.
- Selection respects adoption, holds and dependencies before anything else: unadopted intake, held records and records waiting on a dependency are not selected. Among the rest, the horizon comes first, then priority, then size with the smallest first. Priority never overrides a horizon.
- Only the repository that owns a record closes it, whether as done or as cancelled with a resolution.

Projects and themes are territory registry entries under the [Project registry standard](standard-project-registry.md); an adapter maps them to its native grouping where one exists, such as Linear Projects and Initiatives for themes, and otherwise stores the slugs.

[Back to contents](#contents)

## 5. Reference

The exact values and field detail of the terms [4.3](#43-abstract-record-vocabulary) names. The rules that govern them are in 4.3; this section does not add to them.

### 5.1 The vocabulary's terms

Every adapter maps these abstract terms:

- **Status** - how far work has got: triage (unadopted intake), draft, ready, in progress, awaiting review, and two terminal endings, done and cancelled.
- **Horizon** - when adopted, open work is intended: now, next, soon, future, or hold. Hold carries a reason, a named release condition, and an optional review date.
- **Priority** - how important the work is among records at the same horizon: high, a material cost from deferral; medium, useful planned progress; or low, a discretionary benefit. It is written at capture, and an absent priority reads as medium.
- **Size** - the relative end-to-end effort the work involves, from implementation to owner review but not external waiting, and not hours: s, m, l, or xl, xl meaning split before Ready. Required on open work from capture, provisional until revisited before Ready.
- **Selection order** - adoption, holds and dependencies first, then horizon, then priority, then size, smallest first. Priority never crosses horizons; a high-priority record at a later horizon prompts a proposal to move its horizon.
- **Resolution** - why cancelled work ended: obsolete, rejected, duplicate, merged, superseded, or returned, with a qualified target record for duplicate, merged, and superseded. Only the owning repository closes its own record.
- **Classification** - `ki-kind` (deliver, decide, investigate, audit), optional `ki-purpose`, territory-owned `ki-project` or, for projectless work, an optional `ki-theme`, and repository-owned `ki-component`.

[Back to contents](#contents)
