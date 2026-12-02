---
ki-document-type: rubric@2026-11-17T00:55:00Z
---

<!-- GENERATED FILE: produced by `ki dev skill rubric`. Do not hand-edit; edit scripts/rubric/items/, then rerun `ki dev skill rubric <skill> --write`. -->

# Generated rubric — portable subagent role semantics

> **Generated publication.** The TypeScript rubric items under `scripts/rubric/items/` are canonical. Edit those definitions, then rerun `ki dev skill rubric ki-subagents --write`.

Line-by-line criteria for auditing ki-subagents. Classifications are derived from item aspects: **[M]** mechanical, **[J]** judgment, **[M + J]** hybrid, and **[M-heuristic + J]** hybrid with heuristic mechanical evidence. Sources are cited as declared by each canonical item.

## Contents

- [PORTABLE — Portable role semantics](#portable--portable-role-semantics)
- [HOST — Host/runtime boundary](#host--hostruntime-boundary)
- [REGISTER — Role register](#register--role-register)
- [RUBRIC — Generated rubric publication](#rubric--generated-rubric-publication)

## PORTABLE — Portable role semantics

→ [standard](standard-portable-subagents.md)

Runtime-neutral identity, instructions, lane, grounding, hand-offs, orchestration, and outcome evidence.

- **PORTABLE-1 [J] — Selection and identity** — The role has stable identity and concrete selection cues without a runtime claim. (standard-portable-subagents.md#42-required-semantic-evidence)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ The role has a stable identity and concrete selection cues without describing a native serialization.
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **PORTABLE-2 [J] — Bounded instructions** — Instructions state lane, grounding, and hand-offs. (standard-portable-subagents.md#42-required-semantic-evidence)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Core instructions bound the lane, require grounding before action, and name explicit hand-offs.
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **PORTABLE-3 [J] — Orchestration and outcome** — Orchestration is bounded and continued selection has outcome evidence. (standard-portable-subagents.md#42-required-semantic-evidence)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Orchestration intent is bounded and representative outcome evidence justifies selecting the role.
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.

## HOST — Host/runtime boundary

→ [standard](standard-portable-subagents.md)

No source-only false assurance.

- **HOST-1 [J] — No false runtime assurance** — Source evidence is not activation or execution evidence. (standard-portable-subagents.md#44-boundary)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ The role and adapters do not report source conformance as installation, publication, activation, effective settings, or execution.
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.

## REGISTER — Role register

→ [standard](standard-portable-subagents.md)

Every role source is registered, so the install run picks every one up.

- **REGISTER-1 [M + J] — Every role source is registered** — subagents/_index.md, the folder's own page, links every role source under subagents/, each source declares a name, and every link resolves to a source; a folder page, _index.md or README.md, is never a role source. A subagents/README.md register is read while no _index.md stands and warned on until it is renamed to subagents/_index.md, and one left beside _index.md is warned on. (standard-portable-subagents.md#45-register-and-install)
  - _Remediation:_ diagnostic — Rename a subagents/README.md register to subagents/_index.md, add a link to each unregistered role source in it, give each source a frontmatter name, and remove or correct each link that resolves to no source.
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ The register gives each role its lane, so the install run and a reader can tell the roles apart without opening each source.
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.

## RUBRIC — Generated rubric publication

→ [standard](../../../keystone/ki-skills/references/standard-rubric-authoring.md)

The tracked readable rubric is the exact publication of the structured catalogue.

- **RUBRIC-1 [M] — structured catalogue publication is exact** — A structured catalogue tracks `references/rubric.md` as its exact generated publication. The host supplies only validated publication evidence: a missing or differing file is a FAIL; during CONFORM this item requests the host-owned derived write without choosing its path or bytes. (../../../keystone/ki-skills/references/standard-rubric-authoring.md#414-generated-rubric-publication)
  - _Remediation:_ automatic
