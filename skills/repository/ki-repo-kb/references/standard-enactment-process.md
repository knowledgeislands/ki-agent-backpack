---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-09T00:44:54Z
ki-status: in force
---

# KB change-management routing standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Routing](#41-routing)
  - [4.2 Canonical change gate](#42-canonical-change-gate)
  - [4.3 Base-owned migration](#43-base-owned-migration)

## 1. Introduction

This standard records how a Knowledge Base uses shared change-management capabilities, its roadmap sitting in `docs/roadmap/` as in every repository. Enactment is the base's gate on change: a substantive change to its admin, pillars or resources content needs explicitly approved forward work first, while time-bound journal entries, inbound triage and trivial fixes are exempt, as [4.2](#42-canonical-change-gate) sets out. This standard replaces the former self-contained Enactment process, so the base routes its forward work and its recurring obligations to the skills that own them, and its own migration, in [4.3](#43-base-owned-migration), is what it decides for itself.

The sources behind it are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

How a Knowledge Base routes change to the shared change-management skills.

### 2.1 In scope

- Which skill owns each kind of work, and where its records sit in the base.
- The always-loaded gate on canonical change.
- What the receiving base decides in its own migration.

[Back to contents](#contents)

### 2.2 Out of scope

- The roadmap folder's layout: `ki-work-roadmap`'s [repository roadmaps standard](../../../work/ki-work-roadmap/references/standard-repository-roadmaps.md); a Capital's Project registry in `docs/roadmap/projects/` and `docs/roadmap/themes/`: `ki-work`'s [Project registry standard](../../../keystone/ki-work/references/standard-project-registry.md).
- The record formats and lifecycles the owning skills set.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Canonical change gate** | The rule that substantive changes to `admin/`, `pillars/`, or `resources/` require explicitly approved forward work. **Standard:** this one, [4.2](#42-canonical-change-gate) |

[Back to contents](#contents)

## 4. Rules

Routing, the canonical change gate and the base's own migration.

### 4.1 Routing

| Need | KB location | Owner |
| --- | --- | --- |
| Finite forward work | `docs/roadmap/items/` | `ki-work-roadmap` plus `ki-work next`, `ki-work plan`, `ki-work implement`, and `ki-work accept` |
| Recurring obligation | Configured Activity collection † | the [Activity standard](standard-activities.md) and [`ki-work-recurring`](../../../work/ki-work-recurring/SKILL.md) |

† Default `admin/operations/activities/`; the base may bind a different `activities_dir` under `[skills.ki-repo-kb]`.

The roadmap record carries the shared `draft` → `ready` → `in-progress` → `awaiting-review` → `done` lifecycle. Its horizon is metadata, not a folder. A recurring Activity is the source for due runs, not a delivery-state record.

[Back to contents](#contents)

### 4.2 Canonical change gate

Substantive changes to `admin/`, `pillars/`, or `resources/` require explicitly approved forward work. Time-bound `journal/` entries, inbound `+/` triage and trivial typo or formatting fixes are exempt; when in doubt, prefer a lightweight record. `ki-work` owns the lifecycle that approves and delivers the work: capture through `ki-work next`, shaping through `ki-work plan`, delivery through `ki-work implement`, and review and closure through `ki-work accept`.

This is the one Enactment gate in a Knowledge Base. The base's always-loaded root `AGENTS.md` or `CLAUDE.md` anchors it, naming the base's Enactment Process note or `docs/roadmap/`, and routes a change to the appropriate adapter without creating a parallel generic record. The check on the anchor (ENACT-1) applies once the base holds roadmap records; whether canonical changes follow the gate is reviewed (ENACT-2).

A base whose Enactment Process note sits elsewhere than `admin/operations/processes/enactment-process.md`, or its old name `Enactment Process.md` while names migrate, declares it as `process_note` under `[skills.ki-repo-kb]`; a check (CONFIG-6) confirms that the binding stays inside the base.

[Back to contents](#contents)

### 4.3 Base-owned migration

The receiving Knowledge Base chooses, in its own migration:

- its repository code;
- its roadmap issuing areas;
- its serial high-water marks;
- its retained identifier map;
- any topical metadata.

It classifies each retained earlier record before moving it. These choices stay with the base because the shared Harness neither derives a new identity from a former Focus path nor infers historic topical membership.

[Back to contents](#contents)
