---
ki-document-type: rubric@2026-11-17T00:55:00Z
---

<!-- GENERATED FILE: produced by `ki dev skill rubric`. Do not hand-edit; edit scripts/rubric/items/, then rerun `ki dev skill rubric <skill> --write`. -->

# Generated rubric — Portable agent-context tokenomics policy and bounded runtime evidence

> **Generated publication.** The TypeScript rubric items under `scripts/rubric/items/` are canonical. Edit those definitions, then rerun `ki dev skill rubric ki-env-tokenomics --write`.

Line-by-line criteria for auditing ki-env-tokenomics. Classifications are derived from item aspects: **[M]** mechanical, **[J]** judgment, **[M + J]** hybrid, and **[M-heuristic + J]** hybrid with heuristic mechanical evidence. Sources are cited as declared by each canonical item.

## Contents

- [CFG — Portable configuration](#cfg--portable-configuration)
- [POL — Portable policy and attribution](#pol--portable-policy-and-attribution)
- [SNAP — Token snapshot](#snap--token-snapshot)
- [CLAUDESURF — `claude-code` standing surfaces](#claudesurf--claude-code-standing-surfaces)
- [CLAUDERUN — `claude-code` unavailable runtime state](#clauderun--claude-code-unavailable-runtime-state)
- [CODEXSURF — `chatgpt-codex` standing surfaces](#codexsurf--chatgpt-codex-standing-surfaces)
- [CODEXNA — Unavailable `chatgpt-codex` runtime state](#codexna--unavailable-chatgpt-codex-runtime-state)
- [RUBRIC — Generated rubric publication](#rubric--generated-rubric-publication)

## CFG — Portable configuration

→ [standard](standard-tokenomics.md)

Selected-repository tokenomics configuration.

- **CFG-1 [M] — Selected configuration validates down** — Only the selected repository’s [skills.ki-env-tokenomics] table is validated; malformed recognised values FAIL and unknown keys WARN. (standard-tokenomics.md)
  - _Remediation:_ diagnostic — Correct the selected repository tokenomics declaration, then rerun the audit.

## POL — Portable policy and attribution

→ [standard](standard-tokenomics.md)

Budget semantics, purpose taxonomy, and owner routing.

- **POL-1 [M] — Declared budget guide-rail policy** — The declared portable policy says that any observed token-budget overage is WARN, not FAIL. (standard-tokenomics.md)
  - _Remediation:_ diagnostic — Revise the selected budget guide-rail or record its intended overage, then rerun the audit.
- **POL-2 [M] — Declared portable model purpose** — The declared portable policy defines frontier, reasoning, standard, and fast purpose taxonomy; it does not observe a model. (standard-tokenomics.md)
  - _Remediation:_ diagnostic — Use a declared portable model purpose rather than a provider-specific model choice, then rerun the audit.
- **POL-3 [M] — Declared standing-surface ownership** — The declared policy routes standing-surface findings to artifact owners or runtime references; attribution requires runtime observation. (standard-tokenomics.md)
  - _Remediation:_ diagnostic — Route the standing-surface finding to its owning artifact or runtime reference, then rerun the audit.

## SNAP — Token snapshot

→ [standard](standard-snapshot.md)

A snapshot entry’s authority, privacy, coverage, format and routing.

- **SNAP-1 [J] — Snapshot is authorised and holds totals only** — The snapshot was asked for by the owner or taken on a cadence the owner set, read the logs read-only on each machine, and holds no message text, paths from the machine or secrets. (standard-snapshot.md#41-authority-and-privacy)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Was the snapshot authorised by the owner, collected read-only on each machine, and does it hold totals only, with no message text, machine paths or secrets?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **SNAP-2 [J] — Window, coverage and weights are stated** — The window is seven days to a stated UTC end matching the stem, every machine running agents is collected or its absence stated, and the weights are recorded. (standard-snapshot.md#48-a-good-snapshot)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Does the snapshot state its seven-day window and UTC end, cover every machine running agents or state the gap, and record its cost weights?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **SNAP-3 [J] — Data file follows the format and reconciles** — The data file carries the format’s schema, kind, taken, method, previous and weights fields, stores no derived totals, and its per-agent figures reconcile. (standard-snapshot.md#47-data-format)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Does the data file follow the declared format version, store each figure once with derived totals left to the reader, and reconcile per agent?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **SNAP-4 [J] — Report shows change and routes each finding** — The report opens with the change since the previous snapshot, states its gaps, and sends each finding to the owner of its lever with an estimate labelled ~ and a confidence. (standard-snapshot.md#49-findings-and-their-owners)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Does the report open with the change since the previous snapshot, state its gaps, and route each finding to its lever’s owner with a labelled estimate and confidence?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.

## CLAUDESURF — `claude-code` standing surfaces

→ [standard](standard-runtime-claude.md)

Bounded `claude-code` context evidence, where the repository selects `claude-code`.

- **CLAUDESURF-1 [M] — Selected `claude-code` surfaces are bounded** — Instruction, skill, and MCP evidence comes only from the selected repository and bounded physical user layer; out-of-scope imports FAIL. (standard-runtime-claude.md)
  - _Remediation:_ diagnostic — Remove out-of-scope imports from the selected evidence set or explicitly narrow the requested repository and physical user-layer boundary.
- **CLAUDESURF-2 [M] — Instruction imports stay within four hops** — The `@` import walk over `CLAUDE.md`, `CLAUDE.local.md`, `AGENTS.md` and `.claude/CLAUDE.md` follows at most four hops, the runtime's documented cap; deeper imports FAIL. (standard-runtime-claude.md)
  - _Remediation:_ diagnostic — Flatten the import chain to four hops or fewer, or inline the deepest imported file.

## CLAUDERUN — `claude-code` unavailable runtime state

→ [standard](standard-runtime-claude.md)

Session facts not inferred from local filesystem observations.

- **CLAUDERUN-1 [M] — Effective session state is unavailable** — Effective model, loaded context, active tools, approvals, trust, memory use, and metrics are unavailable without authorised session evidence. (standard-runtime-claude.md)
  - _Remediation:_ diagnostic — For observed usage, take a token snapshot the owner has asked for under the ki-env-tokenomics snapshot standard; do not infer session state from filesystem sources.

## CODEXSURF — `chatgpt-codex` standing surfaces

→ [standard](standard-runtime-chatgpt.md)

Bounded documented `chatgpt-codex` evidence, where the repository selects `chatgpt-codex`.

- **CODEXSURF-1 [M] — Documented `chatgpt-codex` surfaces are bounded** — Only directly observed selected-repository configuration, instructions, skills, and custom-agent source structure is reported; user-memory and effective-session state are unavailable, and values that may be secret are not emitted. (standard-runtime-chatgpt.md)
  - _Remediation:_ diagnostic — Adjust the selected project configuration or document the observed standing surface; hosted conform does not change runtime state.
- **CODEXSURF-2 [M] — Instruction files fit the project-doc cap** — The project instruction file the runtime loads, `AGENTS.override.md` where present and otherwise `AGENTS.md`, stays within the runtime's default `project_doc_max_bytes` of 32 KiB; instruction text beyond it is not loaded. (standard-runtime-chatgpt.md)
  - _Remediation:_ diagnostic — Shorten the instruction files or move detail into skills so the loaded text fits within 32 KiB.

## CODEXNA — Unavailable `chatgpt-codex` runtime state

→ [standard](standard-runtime-chatgpt.md)

Session facts not inferred from filesystem observations.

- **CODEXNA-1 [M] — Effective session state is unavailable** — Effective model, instructions, active MCP, trust, memory use, transcript, compaction, billing, and tool-schema metrics are unavailable without authorised session evidence. (standard-runtime-chatgpt.md)
  - _Remediation:_ diagnostic — For observed usage, take a token snapshot the owner has asked for under the ki-env-tokenomics snapshot standard; do not infer session state from filesystem sources.

## RUBRIC — Generated rubric publication

→ [standard](../../../keystone/ki-skills/references/standard-rubric-authoring.md)

The tracked readable rubric is the exact publication of the structured catalogue.

- **RUBRIC-1 [M] — structured catalogue publication is exact** — A structured catalogue tracks `references/rubric.md` as its exact generated publication. The host supplies only validated publication evidence: a missing or differing file is a FAIL; during CONFORM this item requests the host-owned derived write without choosing its path or bytes. (../../../keystone/ki-skills/references/standard-rubric-authoring.md#414-generated-rubric-publication)
  - _Remediation:_ automatic
