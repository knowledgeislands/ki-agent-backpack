# Decision Records — Knowledge Islands Harness

This directory holds the Decision Records for the **ki-agent-backpack** and the Knowledge Islands governance skill set it houses — Architecture (`ADR-`), Strategy (`SDR-`), Governance (`GDR-`), Data (`DDR-`), Operations (`ODR-`) and Security (`XDR-`) Decision Records, per the prefix table in the `ki-decision-records` skill.

The directory holds only Decision Records and this index; each record states its decision in its own words. The ecosystem fundamentals these records build on - routing responsibility, repository structures and boundaries, and ecosystem coordination - are Arcadia's [Knowledge Islands ecosystem fundamentals](https://github.com/knowledgeislands/ki-principal/blob/main/Admin/Governance/Decisions/GDR-KI-PRINCIPAL-006-knowledge-islands-ecosystem-fundamentals.md) (GDR-KI-PRINCIPAL-006), cited by URL rather than copied.

## Naming convention

```text
<PREFIX>-<SCOPE>-NNN
```

`<PREFIX>` encodes the decision type (`ADR-` architecture, `SDR-` strategy, `GDR-` governance, `DDR-` data, `ODR-` operations, `XDR-` security). `<SCOPE>` is one or more uppercase alphanumeric segments separated by hyphens — e.g. `KI-HARNESS`, `KI-HARNESS-SKILLS`. `NNN` is a zero-padded integer (minimum three digits), monotonically increasing per prefix within the scope. Foundational harness records use the bare scope `<PREFIX>-KI-HARNESS-NNN`; domain-specific ADRs append a sub-scope: `ADR-KI-HARNESS-<SUB-SCOPE>-NNN`. A filename is `<ID>-<title-slug>.md`: the canonical uppercase ID followed by the title lowercased with non-alphanumeric runs compressed to one dash.

Sub-scopes used in this harness:

| Sub-scope   | Purpose                                               |
| ----------- | ----------------------------------------------------- |
| _(none)_    | Foundational paradigms and repository-level decisions |
| `TOOLCHAIN` | Standard toolchain choices (Bun, Biome, etc.)         |
| `SKILLS`    | Governance skill structure and canonical modes        |
| `AGENTS`    | Portable subagent contracts and orchestration         |

## Reading order

The records are living, compact, and independent. The order below is a **curated build sequence** — it reads as if the harness were being constructed from scratch, each record building on the ones before it, weaving the sub-scopes (`SKILLS`, `TOOLCHAIN`, `AGENTS`) in where they belong rather than grouping them apart. Numbering stays per-scope for identity; this order is the pedagogical path, and a concept is introduced at its record so later records may name it. A newcomer can read top to bottom; this list is the index (per-record dates live in each record's frontmatter).

## Harness construction reading order

1. [GDR-KI-HARNESS-001](GDR-KI-HARNESS-001-adopting-decision-records.md) — adopting Decision Records (the format these records themselves follow).
2. [SDR-KI-HARNESS-001](SDR-KI-HARNESS-001-purpose-and-scope-of-the-agentic-harness.md) — the purpose and scope of the harness (what it is for, and not for).
3. [ADR-KI-HARNESS-001](ADR-KI-HARNESS-001-repository-structure-the-five-part-bundle.md) — the repository structure (the five-part bundle layout).
4. [ADR-KI-HARNESS-002](ADR-KI-HARNESS-002-the-ki-naming-model-and-harness-as-source-vs-plugin-as-projection.md) — the `ki-` naming model and harness-as-source vs plugin-as-projection.
5. [ADR-KI-HARNESS-SKILLS-001](ADR-KI-HARNESS-SKILLS-001-audit-conform-educate-refresh-canonical-modes-help.md) — the universal EDUCATE / AUDIT / CONFORM / REFRESH modes.
6. [ADR-KI-HARNESS-003](ADR-KI-HARNESS-003-mechanical-first-agent-judgment-progressively-enhances.md) — mechanical-first; agent judgment progressively enhances.
7. [SDR-KI-HARNESS-002](SDR-KI-HARNESS-002-runtime-portable-contracts-and-executor-positioning.md) — runtime-portable contracts, executor positioning (Claude Code now, Hermes next, Pi as conformance test), and the best-tool-for-the-job tenet.
8. [ADR-KI-HARNESS-SKILLS-002](ADR-KI-HARNESS-SKILLS-002-mechanical-and-judgment-checker-split.md) — the mechanical/judgment checker split.
9. [ADR-KI-HARNESS-004](ADR-KI-HARNESS-004-composition-over-extension.md) — composition over extension, the principle no skill may break.
10. [ADR-KI-HARNESS-SKILLS-003](ADR-KI-HARNESS-SKILLS-003-dependency-order-for-multi-skill-composition.md) — the naming grammar, executable dependency order, and review priority.
11. [ADR-KI-HARNESS-SKILLS-004](ADR-KI-HARNESS-SKILLS-004-skills-must-be-valid-standalone.md) — every skill must be valid standalone.
12. [ADR-KI-HARNESS-005](ADR-KI-HARNESS-005-validate-down-ki-toml-contract.md) — the validate-down `.ki.toml` contract, the repo-to-skill binding every skill reads.
13. [ADR-KI-HARNESS-006](ADR-KI-HARNESS-006-user-installation-repository-bootstrap-and-self-sufficiency.md) — user installation, repository bootstrap, and the self-sufficiency contract.
14. [GDR-KI-HARNESS-002](GDR-KI-HARNESS-002-public-repos-and-a-declared-license-decoupled-from-visibility.md) — public repos and a declared license, decoupled from visibility.
15. [ADR-KI-HARNESS-TOOLCHAIN-001](ADR-KI-HARNESS-TOOLCHAIN-001-bun-biome-and-knip-standard-toolchain.md) — the Bun / Biome / knip standard toolchain.
16. [ADR-KI-HARNESS-TOOLCHAIN-002](ADR-KI-HARNESS-TOOLCHAIN-002-complementary-tooling-current-adoptions.md) — complementary tooling currently adopted.
17. [ADR-KI-HARNESS-TOOLCHAIN-003](ADR-KI-HARNESS-TOOLCHAIN-003-proxy-local-mcp-servers-behind-mcporter.md) — proxying local MCP servers behind mcporter.
18. [ADR-KI-HARNESS-SKILLS-005](ADR-KI-HARNESS-SKILLS-005-delegation-and-trades-are-distinct-capabilities.md) — delegation and cross-repository trades are distinct capabilities.
19. [ADR-KI-HARNESS-SKILLS-006](ADR-KI-HARNESS-SKILLS-006-guild-folders-explicit-kind-and-implication-graph.md) — guild folders, explicit skill kind and the implication graph.
20. [ADR-KI-HARNESS-SKILLS-007](ADR-KI-HARNESS-SKILLS-007-provider-neutral-ai-session-acquisition-and-adapter-pairing.md) — provider session acquisition and adapter pairing.
21. [ADR-KI-HARNESS-SKILLS-008](ADR-KI-HARNESS-SKILLS-008-a-specifications-skill-for-what.md) — a Specifications skill for the "what".
22. [ADR-KI-HARNESS-SKILLS-009](ADR-KI-HARNESS-SKILLS-009-one-repository-structure-skill-for-standalone-tools-and-their-homebrew-tap.md) — ki-repo-tools as the one repo-structure skill for standalone tools and their Homebrew tap.
23. [ADR-KI-HARNESS-AGENTS-001](ADR-KI-HARNESS-AGENTS-001-subagent-isolation-for-multi-skill-invocation.md) — subagent isolation for multi-skill invocation.
24. [ADR-KI-HARNESS-AGENTS-002](ADR-KI-HARNESS-AGENTS-002-portable-subagent-contract-and-runtime-adapters.md) — portable subagent meaning with separate Claude Code and Codex adapters.
25. [ADR-KI-HARNESS-007](ADR-KI-HARNESS-007-uniform-skill-modes-bare-mode-scripts-and-a-coverage-scoped-aggregate-gate.md) — uniform skill modes (bare audit/conform/educate), the toolchain collapse, and the coverage-scoped aggregate gate.
26. [ADR-KI-HARNESS-TOOLCHAIN-004](ADR-KI-HARNESS-TOOLCHAIN-004-checker-remediation-metadata-and-learn-block-context-check.md) — structured checker remediation metadata and the `headroom:learn` cross-repository context check.
27. [ADR-KI-HARNESS-TOOLCHAIN-005](ADR-KI-HARNESS-TOOLCHAIN-005-generated-and-vendored-code-is-excluded-from-linting-and-knip.md) — generated and vendored code excluded from linting and knip.
28. [ADR-KI-HARNESS-008](ADR-KI-HARNESS-008-vendored-cross-skill-tools-for-harness-shaped-targets.md) — vendoring cross-skill graph and HELP tools into `.ki-meta/bin/` for harness-shaped targets.
29. [ADR-KI-HARNESS-SKILLS-010](ADR-KI-HARNESS-SKILLS-010-comparable-cited-checker-findings-across-audit-and-conform.md) — comparable, cited checker findings across audit and conform (the `ref`/`file` finding fields, conform `--json`, and the shared aggregate renderer).
30. [ADR-KI-HARNESS-SKILLS-011](ADR-KI-HARNESS-SKILLS-011-repository-roadmaps-for-project-repositories-and-knowledge-bases.md) — one flat repository-roadmap shape for project repositories and Knowledge Bases alike.
31. [ADR-KI-HARNESS-009](ADR-KI-HARNESS-009-portable-model-types-not-vendor-model-names-in-governance-config.md) — portable model _types_ (`frontier`/`reasoning`/`standard`/`fast`) not vendor model names in governance config; the `preferred_model_type` rename and `model_tier_bindings` sub-table.
32. [ADR-KI-HARNESS-010](ADR-KI-HARNESS-010-managed-hook-payloads-and-user-environment-binding.md) — durable hook payloads, user-environment settings binding, and the repository-bootstrap boundary.
33. [ADR-KI-HARNESS-011](ADR-KI-HARNESS-011-project-skill-copies-and-repository-local-links.md) — complete runtime-skill copies by default and explicit repository-local links.
34. [ADR-KI-HARNESS-SKILLS-012](ADR-KI-HARNESS-SKILLS-012-local-copies-for-shared-modules.md) — local copied shared modules without cross-skill imports.
35. [ADR-KI-HARNESS-SKILLS-013](ADR-KI-HARNESS-SKILLS-013-readable-identifier-presentation.md) — title-first human presentation with stable machine identifiers.
36. [ODR-KI-HARNESS-001](ODR-KI-HARNESS-001-scoped-lifecycle-operations.md) — separate repository and user lifecycle operations.
37. [ADR-KI-HARNESS-012](ADR-KI-HARNESS-012-compatible-harness-publication-and-governed-rubric-boundary.md) — compatible harness publication and the governed-rubric boundary.
38. [ADR-KI-HARNESS-013](ADR-KI-HARNESS-013-compositional-ignore-management-and-generated-report-namespace.md) — skill-attributed ignore composition, terminal unmanaged inventory, and the `reports/` namespace.
39. [GDR-KI-HARNESS-003](GDR-KI-HARNESS-003-portable-git-governance-ownership.md) — portable Git governance ownership.
40. [GDR-KI-HARNESS-004](GDR-KI-HARNESS-004-four-doc-repository-documentation-ownership.md) — four-doc repository documentation ownership.
41. [ADR-KI-HARNESS-014](ADR-KI-HARNESS-014-route-state-by-authority-and-durability.md) — route Harness state by canonical authority, durability, sensitivity, regeneration, and recovery.
42. [GDR-KI-HARNESS-005](GDR-KI-HARNESS-005-cross-repository-trade-routes.md) — archived: locally declared trade routes, superseded by GDR-KI-HARNESS-013.
43. [GDR-KI-HARNESS-006](GDR-KI-HARNESS-006-territory-derived-working-sets.md) — working sets derived from the Capital's territory roster, with no separately declared groups and explicit local target selection.
44. [GDR-KI-HARNESS-007](GDR-KI-HARNESS-007-document-metadata-and-principal-authority.md) — ownership of document metadata and principal authority.
45. [GDR-KI-HARNESS-008](GDR-KI-HARNESS-008-portable-work-item-timestamps.md) — portable work-item creation and semantic-update timestamps.
46. [GDR-KI-HARNESS-009](GDR-KI-HARNESS-009-lean-exact-set-batch-authority.md) — lean exact-set authority for autonomous batch delivery and consolidated acceptance.
47. [GDR-KI-HARNESS-010](GDR-KI-HARNESS-010-named-multi-site-governance.md) — named website registries, overlay subsets, and the primary command seam.
48. [ADR-KI-HARNESS-SKILLS-014](ADR-KI-HARNESS-SKILLS-014-explicit-skill-applicability.md) — exhaustive repository applicability classification and detector ownership.
49. [GDR-KI-HARNESS-011](GDR-KI-HARNESS-011-versioned-source-installation-for-mcp-servers.md) — versioned Git source installation for MCP servers without mandatory package publication.
50. [GDR-KI-HARNESS-012](GDR-KI-HARNESS-012-governed-vendoring-for-shared-estate-code.md) — digested skill-owned source profiles with receiver-owned seams and guarded projection.
51. [GDR-KI-HARNESS-013](GDR-KI-HARNESS-013-capital-owned-territory-trade-policy.md) — Capital-owned territory trade policy: channels and standing grants replace member route declarations; receiver-controlled trade records.
52. [ADR-KI-HARNESS-SKILLS-015](ADR-KI-HARNESS-SKILLS-015-identifier-scope-segments-accept-any-legal-repository-code.md) — identifier scope segments accept any declared repository code that carries a letter.
53. [XDR-KI-HARNESS-001](XDR-KI-HARNESS-001-dependabot-security-updates-without-auto-merge.md) — Dependabot alerts and security updates everywhere; no version-update configuration and no dependency auto-merge except released `ki` pin bumps in the `knowledgeislands` organisation.
54. [ADR-KI-HARNESS-TOOLCHAIN-006](ADR-KI-HARNESS-TOOLCHAIN-006-qmd-derived-kb-search-index.md) — optional qmd derived search behind governed KI surfaces, with explicit independent KB boundaries.
55. [ADR-KI-HARNESS-015](ADR-KI-HARNESS-015-retire-the-claude-plugin-projection.md) — retire the Claude plugin projection; the `ki` CLI and `npx skills add` distribute the harness.
56. [DDR-KI-HARNESS-001](DDR-KI-HARNESS-001-mirrors-and-source-provenance-are-separate-relationships.md) — mirrors and source provenance use separate field families; only `mirrors`, `mirror_type` and `mirror_sha256` make a note a mirror.
57. [ADR-KI-HARNESS-SKILLS-016](ADR-KI-HARNESS-SKILLS-016-every-guide-lives-in-an-audience-folder.md) — every guide lives in an open-vocabulary audience folder, enforced mechanically.
58. [ADR-KI-HARNESS-SKILLS-017](ADR-KI-HARNESS-SKILLS-017-commit-gate-existence-and-content-are-owned-separately.md) — `ki-repo` owns commit-gate existence and binding; each shape skill owns the check-only content.
59. [ADR-KI-HARNESS-SKILLS-018](ADR-KI-HARNESS-SKILLS-018-decision-record-serials-are-gap-free-and-records-are-living.md) — Decision Records are refined in place, and serials are contiguous from `001`; a removal or reclassification renumbers the series and sweeps every citation.

## Template

Each record is a **living present-state record** — it states the decision as it stands now and is edited in place; there is no bold Status, Mutability, supersession, or Changelog line. Required frontmatter carries the ID, title, date, maintenance status, human-readable type, type URL, and machine decision type. The filename is its uppercase ID followed by the slugified title. The full rules live in the `ki-decision-records` skill ([dr-format.md](../../skills/authoring/ki-decision-records/references/standard-decision-records.md)).

```markdown
---
id: <PREFIX>-KI-<SCOPE>-NNN
title: '<Title>'
date: YYYY-MM-DD
status: current
decision_type: <machine-decision-type>
decision_type_url: https://knowledgeislands.info/specifications/decision-records/<prefix-lowercase>
---

# <PREFIX>-KI-<SCOPE>-NNN: <Title>

## Context

<What is the problem or constraint that forced a decision? Keep to one paragraph of essential background — a record is self-contained, so inline the context rather than sending the reader elsewhere for it.>

## Decision

<The decision itself, stated plainly. One paragraph or a short bulleted list. Not rationale — just what was decided.>

## Consequences

<What changes as a result? Include both the positive effects and the trade-offs or follow-on constraints. Keep it factual.>

## References

A record is **self-contained**. Its only followable links are to sibling records in this directory (backward in the reading-order layering — the foundations a decision builds on) and to external URLs (a tool's homepage, a spec, a source), and the `## References` section lists only those. Everything else — other internal Knowledge Islands artefacts (skills, guides, specifications, workflows, KB notes) and the standards a decision grounds in — is **named in the body prose**, not linked and not listed under References, so nothing depends on chasing a link that rots. External links are supplementary: the record must read completely without following them. A record also states the decision, not the enforcing skill's volatile identifiers — no `SHAPE-N`/`SCRIPT-N` criterion IDs or `§N` section numbers; name the concept or standard.

- [ADR-KI-HARNESS-NNN](ADR-KI-HARNESS-NNN-title.md) — the foundational decision this record builds on.
```
