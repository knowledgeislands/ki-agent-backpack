---
ki-document-type: rubric@2026-11-17T00:55:00Z
---

<!-- GENERATED FILE: produced by `ki dev skill rubric`. Do not hand-edit; edit scripts/rubric/items/, then rerun `ki dev skill rubric <skill> --write`. -->

# Generated rubric — Bounded Claude Code tokenomics evidence

> **Generated publication.** The TypeScript rubric items under `scripts/rubric/items/` are canonical. Edit those definitions, then rerun `ki dev skill rubric ki-env-tokenomics-claude --write`.

Line-by-line criteria for auditing ki-env-tokenomics-claude. Classifications are derived from item aspects: **[M]** mechanical, **[J]** judgment, **[M + J]** hybrid, and **[M-heuristic + J]** hybrid with heuristic mechanical evidence. Sources are cited as declared by each canonical item.

## Contents

- [SURF — Claude standing surfaces](#surf--claude-standing-surfaces)
- [RUN — Claude unavailable runtime state](#run--claude-unavailable-runtime-state)
- [RUBRIC — Generated rubric publication](#rubric--generated-rubric-publication)

## SURF — Claude standing surfaces

→ [standard](standard-claude-tokenomics.md)

Bounded Claude Code context evidence.

- **CLAUDE-SURF-1 [M] — Selected Claude surfaces are bounded** — Instruction, skill, and MCP evidence comes only from the selected repository and bounded physical user layer; out-of-scope imports FAIL. (standard-claude-tokenomics.md)
  - _Remediation:_ diagnostic — Remove out-of-scope imports from the selected evidence set or explicitly narrow the requested repository and physical user-layer boundary.
- **CLAUDE-SURF-2 [M] — Instruction imports stay within four hops** — The `@` import walk over `CLAUDE.md`, `CLAUDE.local.md`, `AGENTS.md` and `.claude/CLAUDE.md` follows at most four hops, Claude Code's documented cap; deeper imports FAIL. (standard-claude-tokenomics.md)
  - _Remediation:_ diagnostic — Flatten the import chain to four hops or fewer, or inline the deepest imported file.

## RUN — Claude unavailable runtime state

→ [standard](standard-claude-tokenomics.md)

Session facts not inferred from local filesystem observations.

- **CLAUDE-RUN-1 [M] — Effective session state is unavailable** — Effective model, loaded context, active tools, approvals, trust, memory use, and metrics are unavailable without authorised session evidence. (standard-claude-tokenomics.md)
  - _Remediation:_ diagnostic — For observed usage, take a token snapshot the owner has asked for under the ki-env-tokenomics snapshot standard; do not infer session state from filesystem sources.

## RUBRIC — Generated rubric publication

→ [standard](../../../keystone/ki-skills/references/standard-rubric-authoring.md)

The tracked readable rubric is the exact publication of the structured catalogue.

- **RUBRIC-1 [M] — structured catalogue publication is exact** — A structured catalogue tracks `references/rubric.md` as its exact generated publication. The host supplies only validated publication evidence: a missing or differing file is a FAIL; during CONFORM this item requests the host-owned derived write without choosing its path or bytes. (../../../keystone/ki-skills/references/standard-rubric-authoring.md#414-generated-rubric-publication)
  - _Remediation:_ automatic
