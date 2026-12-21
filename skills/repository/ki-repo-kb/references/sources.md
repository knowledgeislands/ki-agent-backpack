---
ki-document-type: sources@2026-11-24T04:52:17Z
ki-revised: 2026-12-05T12:08:00Z
ki-refresh: canonical · on-change
---

# Sources - where the structure model comes from

## Contents

- [1. Introduction](#1-introduction)
- [2. Outside sources](#2-outside-sources)
  - [2.1 Authoritative](#21-authoritative)
    - [2.1.1 Canonical (the structure definition)](#211-canonical-the-structure-definition)
    - [2.1.2 The supporting standards and fixtures](#212-the-supporting-standards-and-fixtures)
    - [2.1.3 Decision records](#213-decision-records)
  - [2.2 Advisory](#22-advisory)
    - [2.2.1 Living (how the model is actually used)](#221-living-how-the-model-is-actually-used)
- [3. Last review](#3-last-review)

## 1. Introduction

The sources behind the [knowledge-base standard][kb-standard], the [frontmatter standard][frontmatter], the [source mirror standard](standard-source-mirrors.md), the [derived search standard](standard-search.md), the [acquired-packet triage standard](standard-acquired-triage.md), the [KB change-management routing standard](standard-enactment-process.md), the [Activity standard](standard-activities.md), the [Live Artifact standard](standard-live-artifacts.md), the [principal standard](standard-principal.md) and the [rubric](rubric.md).

The canonical and living sources behind this skill's zone model, note metadata, routing test, and project-bindings table. Mode REFRESH reads this file, re-anchors the model against each source, then **bumps the `last reviewed` dates** (what changed is recorded in the commit, not a changelog — history lives in git). This is the skill's memory of where its structure comes from - keep it current.

Unlike [`ki-repo-mcp`](../../ki-repo-mcp/SKILL.md) and [`ki-skills`](../../../keystone/ki-skills/SKILL.md), this skill follows **no moving external spec**: its structure is canonical and in-house. So REFRESH re-anchors against the canonical definition and against how the bases actually use it, not against a published standard.

[Back to contents](#contents)

## 2. Outside sources

The skill follows no outside specification: its authoritative sources are its own canonical standards, and the bases using it inform judgement.

### 2.1 Authoritative

The canonical in-house structure definition.

#### 2.1.1 Canonical (the structure definition)

| Source | Governs | Last reviewed |
| --- | --- | --- |
| [Knowledge Islands knowledge-base standard][kb-standard] | † The zone model, conventions, routing, and per-base configuration | 2026-08-12 |
| [Knowledge Islands frontmatter standard][frontmatter] | Universal note metadata, note-type taxonomy, location constraints, and dependent fields | 2026-08-16 |

† The authoritative structure: the inbound `+`, outbound `-` and `docs` folders every repository shares, with four zones (`admin/`, `journal/`, `pillars/`, `resources/`) beside them and, where a base has one, a graph folder: any folder carrying `_graph.md`, wherever it sits. This in-house Reference is the canonical definition — the skill follows no external spec.

#### 2.1.2 The supporting standards and fixtures

| Source | Governs | Last reviewed |
| --- | --- | --- |
| [KB change-management routing standard](standard-enactment-process.md) | The one always-loaded canonical-change gate, pointing to [`ki-work`](../../../keystone/ki-work/SKILL.md) | On change |
| ki-principal `Admin/Operations/Activities/` | Live collection sampled for current Activity fields and placement | 2026-08-12 |
| [`ki-repo-backpack`](../../ki-repo-backpack/SKILL.md) SKILL.md | The backpack layout; the `skills/<name>/SKILL.md` path an Activity's `skill` resolves against | 2026-08-12 |
| ki-principal `Admin/Operations/Live Artifacts/` | Live Artifact placement evidence; no source and render pair yet | 2026-08-12 |
| [`ki-authoring`](../../../keystone/ki-authoring/SKILL.md) SKILL.md | Markdown style for Live Artifact sources | 2026-08-12 |
| [Principal standard](standard-principal.md) | A Capital's governance surface, managed working-area folders and Harbour area | On change |
| [Acquired-packet intake contract](standard-acquired-triage.md) | The receiver conformance boundary | On change |
| [Principal audit and conform fixtures](../scripts/rubric/contexts/principal.test.ts) | Retired-folder warning, Harbour area and not-a-Capital evidence | On change |

[Back to contents](#contents)

#### 2.1.3 Decision records

| Source | Governs | Last reviewed |
| --- | --- | --- |
| [ADR-KI-HARNESS-SKILLS-016](../../../../docs/decisions/ADR-KI-HARNESS-SKILLS-016-commit-gate-existence-and-content-are-owned-separately.md) | Commit-gate existence and content owned separately, in the [knowledge-base standard][kb-standard] | 2026-11-24 |
| [ADR-KI-HARNESS-TOOLCHAIN-006](../../../../docs/decisions/ADR-KI-HARNESS-TOOLCHAIN-006-qmd-derived-kb-search-index.md) | The qmd derived KB search index, in the [derived search standard](standard-search.md) | 2026-11-24 |
| [DDR-KI-HARNESS-001](../../../../docs/decisions/DDR-KI-HARNESS-001-mirrors-and-source-provenance-are-separate-relationships.md) | Mirrors and source provenance as separate relationships, in the [source mirror standard](standard-source-mirrors.md) | 2026-11-24 |

### 2.2 Advisory

How the bases actually use the model.

#### 2.2.1 Living (how the model is actually used)

These have no URL; they are sampled at REFRESH time through each base's own `kb-fs` MCP and `CLAUDE.md`. The two named bases are the current exemplars and read in tandem; both stand on the canonical zone names with no `[skills.ki-repo-kb.zones]` alias. The model keeps the alias as a reviewable override, with its lifecycle (transitional, then dropped), whether or not a live exemplar exists.

| Source | Informs | Last reviewed |
| --- | --- | --- |
| `ki-principal` base[^ap] | Whether the zone model, routing test, and bindings still match a real layout and practice | 2026-08-12 |
| `kit-legal` base[^kl] | The same, from a base further along the structure, now on the canonical zone names (alias dropped) | 2026-07-04 |
| Other bases actively using this skill | The same, as further bases adopt the skill | 2026-07-04 |
| Per-base `.ki.toml` declarations | Which base-specific declarations recur across bases※ | 2026-08-12 |

※ Which base-specific declarations recur across bases and should be promoted into this standard skill.

[Back to contents](#contents)

## 3. Last review

The skill follows no outside specification; the canonical structure and the bases using it are re-anchored at REFRESH.

**Watching:**

1. **No live `[skills.ki-repo-kb.zones]` exemplar.** Both tracked bases dropped their aliases; re-validate the alias binding against reality when a new base is mid-migration.
2. **Charter and Conformance adoption.** The model expects `admin/governance/charter.md` and `conformance.md`; each tracked base lacks one or both (warnings). Watch whether the exemplars adopt them or the expectation should soften.
3. **Activity metadata.** The component fields in the living Activity collection do not decide the unresolved universal KB `type` contract, and ki-principal's Activity index defers its roster to the Charter; neither is end-to-end evidence for an index contract yet.
4. **Live Artifact pairs.** The reference base has no real pair yet, so the Live Artifact sync checks and the 24-hour `sync_threshold_hours` default are unvalidated end to end.
5. **Acquired scaffold rollout.** Each receiver's own conformance, recorded in its own work, and the delivery's hosted availability await an online check.

[^ap]: The first real Knowledge Islands base this skill tracks, sampled through its own `kb-fs` MCP server and its `CLAUDE.md` / memory index. It carries the full canonical structure on the canonical zone names and declares no zone aliases.
[^kl]: A second real base (`github.com/krisb/legal-principal`), sampled via its `kb-fs` MCP (`kit-legal-mcp-kb-fs`). It carries the fuller structure on the canonical zone names; its earlier Pillars-zone alias is dropped, so it documents the alias lifecycle's end-state rather than a live alias.

[kb-standard]: standard-knowledge-base.md
[frontmatter]: standard-frontmatter.md
