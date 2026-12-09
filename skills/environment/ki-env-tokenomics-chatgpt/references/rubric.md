---
ki-document-type: rubric@2026-11-17T00:55:00Z
---

<!-- GENERATED FILE: produced by `ki dev skill rubric`. Do not hand-edit; edit scripts/rubric/items/, then rerun `ki dev skill rubric <skill> --write`. -->

# Generated rubric — Bounded Codex tokenomics evidence

> **Generated publication.** The TypeScript rubric items under `scripts/rubric/items/` are canonical. Edit those definitions, then rerun `ki dev skill rubric ki-env-tokenomics-chatgpt --write`.

Line-by-line criteria for auditing ki-env-tokenomics-chatgpt. Classifications are derived from item aspects: **[M]** mechanical, **[J]** judgment, **[M + J]** hybrid, and **[M-heuristic + J]** hybrid with heuristic mechanical evidence. Sources are cited as declared by each canonical item.

## Contents

- [SURF — Codex standing surfaces](#surf--codex-standing-surfaces)
- [NA — Unavailable Codex runtime state](#na--unavailable-codex-runtime-state)
- [RUBRIC — Generated rubric publication](#rubric--generated-rubric-publication)

## SURF — Codex standing surfaces

→ [standard](standard-codex-tokenomics.md)

Bounded documented Codex evidence.

- **CODEX-SURF-1 [M] — Documented Codex surfaces are bounded** — Only directly observed selected-repository Codex configuration, instructions, skills, and custom-agent source structure is reported; user-memory and effective-session state are unavailable, and values that may be secret are not emitted. (standard-codex-tokenomics.md)
  - _Remediation:_ diagnostic — Adjust the selected Codex configuration or document the observed standing surface; hosted conform does not change runtime state.
- **CODEX-SURF-2 [M] — Instruction files fit the project-doc cap** — The project instruction file Codex loads, `AGENTS.override.md` where present and otherwise `AGENTS.md`, stays within Codex's default `project_doc_max_bytes` of 32 KiB; instruction text beyond it is not loaded. (standard-codex-tokenomics.md)
  - _Remediation:_ diagnostic — Shorten the instruction files or move detail into skills so the loaded text fits within 32 KiB.

## NA — Unavailable Codex runtime state

→ [standard](standard-codex-tokenomics.md)

Session facts not inferred from filesystem observations.

- **CODEX-NA-1 [M] — Effective session state is unavailable** — Effective model, instructions, active MCP, trust, memory use, transcript, compaction, billing, and tool-schema metrics are unavailable without authorised session evidence. (standard-codex-tokenomics.md)
  - _Remediation:_ diagnostic — For observed usage, take a token snapshot the owner has asked for under the ki-env-tokenomics snapshot standard; do not infer session state from filesystem sources.

## RUBRIC — Generated rubric publication

→ [standard](../../../keystone/ki-skills/references/standard-rubric-authoring.md)

The tracked readable rubric is the exact publication of the structured catalogue.

- **RUBRIC-1 [M] — structured catalogue publication is exact** — A structured catalogue tracks `references/rubric.md` as its exact generated publication. The host supplies only validated publication evidence: a missing or differing file is a FAIL; during CONFORM this item requests the host-owned derived write without choosing its path or bytes. (../../../keystone/ki-skills/references/standard-rubric-authoring.md#414-generated-rubric-publication)
  - _Remediation:_ automatic
