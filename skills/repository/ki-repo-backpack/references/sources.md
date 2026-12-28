---
ki-document-type: sources@2026-11-24T04:52:17Z
ki-revised: 2026-12-28T08:12:00Z
ki-refresh: external-spec · monthly
---

# Sources — ki-repo-backpack

## Contents

- [1. Introduction](#1-introduction)
- [2. Outside sources](#2-outside-sources)
  - [2.1 Authoritative](#21-authoritative)
    - [2.1.1 External specifications](#211-external-specifications)
    - [2.1.2 In-house](#212-in-house)
- [3. Last review](#3-last-review)

## 1. Introduction

The sources behind [the compatible backpack standard](standard-compatible-backpack.md): provenance only, not a changelog.

[Back to contents](#contents)

## 2. Outside sources

### 2.1 Authoritative

The outside specifications, then the in-house sources; a tag the review cites opens the Source cell.

#### 2.1.1 External specifications

| Source | Governs | Last reviewed |
| --- | --- | --- |
| AS — [Agent Skills specification][as-spec] | The individual `SKILL.md` format the backpack serves † | 2026-12-28 |
| CC — [Claude Code subagent docs][cc-subagents] | The subagent definition format the `subagents/` part serves | 2026-12-28 |

† Including the directory-name = `name:` constraint and the `references/`, `scripts/`, `assets/` layout.

[Back to contents](#contents)

#### 2.1.2 In-house

| Source | Governs | Last reviewed |
| --- | --- | --- |
| AH — [ki-agent-backpack README][ah-readme] | The KI canonical source-backpack implementation § | 2026-12-28 |
| CH — [ADR-KI-HARNESS-006][compatible] | Installed identity, direct payload, capability, host, and activation boundaries | 2026-12-28 |
| KR — [`ki-repo`](../../../keystone/ki-repo/SKILL.md) skill | The `.ki.toml` contract and what makes a KI-governed repository | 2026-12-28 |
| KS — [`ki-skills`](../../../keystone/ki-skills/SKILL.md) skill | The governed-rubric family, session, and host boundary ‡ | 2026-12-28 |
| KE — [`ki-engineering`](../../ki-engineering/SKILL.md) skill | Development toolchain ownership outside compatible-backpack installation semantics | 2026-12-28 |
| BD — the Cairn summit's naming work | This skill's name, `ki-repo-backpack`; the harness wording in its standards follows when the backpack words are rolled out | 2026-12-28 |

§ Source layout and shelf practice are inferred from this repository; installed-payload policy comes from [CH].

‡ Catalogue shape, context/session ownership, generated publication, and direct host execution.

[as-spec]: https://agentskills.io/specification
[cc-subagents]: https://code.claude.com/docs/en/sub-agents
[ah-readme]: ../../../../README.md
[compatible]: ../../../../docs/decisions/ADR-KI-HARNESS-006-compatible-harness-publication-and-governed-rubric-boundary.md

[Back to contents](#contents)

## 3. Last review

28 December 2026: [AS] defines no bundle or multi-skill grouping and still requires `name` to match the parent directory; `allowed-tools` (experimental) is newly listed in the spec but does not affect backpack shape. [CC] still requires `name` and `description` as the only mandatory fields for a subagent; subdirectory scanning under `.claude/agents/` is now explicitly documented. [AH] describes the same four-part backpack (skills, subagents, evals, hooks). [CH] (ADR-KI-HARNESS-006, dated 2026-12-02) is current; the baseline harness identifier `knowledgeislands/ki-agentic-harness` persists. The standard follows the in-house sources [AH], [CH], [KR], [KS], [KE] and [BD] without change.

**Watching:**

- [CH] uses `knowledgeislands/ki-agentic-harness` as the baseline harness identifier, while the repository is `ki-agent-backpack`; the ADR owns that wording and the identifier may differ from the repository name.
- The repository root holds `output-styles/` (one Claude Code output style), which is none of the four shelves and which neither the README nor the standard names.
- [AS]: any update that adds a bundle or other multi-skill container concept, which this standard would then reconcile with.
- [CC]: subagent subdirectory scanning is now documented; monitor for any change to skill-install paths or the project-local skill-install convention.
- [CH]: host support for eval capabilities. Evals stay a source shelf until a compatible-payload contract lands, and MCP servers stay independent repositories.

[Back to contents](#contents)
