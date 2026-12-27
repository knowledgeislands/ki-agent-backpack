# Decision Records — Knowledge Islands Harness

This directory holds the Decision Records for the **ki-agent-backpack** and the Knowledge Islands governance skill set it houses, under the prefix table in the `ki-decision-records` skill: Strategy (`SDR-`), Product (`PDR-`), Architecture (`ADR-`), Data (`DDR-`), Security (`XDR-`), Operations (`ODR-`), Governance (`GDR-`), Research (`RDR-`) and Knowledge (`KDR-`) Decision Records. A record is kept only for a rare, high-level choice that no skill standard already holds.

The directory holds only Decision Records and this index; each record states its decision in its own words. The ecosystem fundamentals these records build on - routing responsibility, repository structures and boundaries, and ecosystem coordination - are Arcadia's [Knowledge Islands ecosystem fundamentals](https://github.com/knowledgeislands/ki-principal/blob/main/admin/governance/decisions/GDR-KI-PRINCIPAL-006-knowledge-islands-ecosystem-fundamentals.md) (GDR-KI-PRINCIPAL-006), cited by URL rather than copied.

## Naming convention

```text
<PREFIX>-<SCOPE>-NNN
```

`<PREFIX>` encodes the decision type (`SDR-` strategy, `PDR-` product, `ADR-` architecture, `DDR-` data, `XDR-` security, `ODR-` operations, `GDR-` governance, `RDR-` research, `KDR-` knowledge). `<SCOPE>` is one or more uppercase alphanumeric segments separated by hyphens — e.g. `KI-HARNESS`, `KI-HARNESS-SKILLS`. `NNN` is a zero-padded integer (minimum three digits), contiguous from `001` per prefix within the scope. Foundational harness records use the bare scope `<PREFIX>-KI-HARNESS-NNN`; domain-specific ADRs append a sub-scope: `ADR-KI-HARNESS-<SUB-SCOPE>-NNN`. A filename is `<ID>-<title-slug>.md`: the canonical uppercase ID followed by the title lowercased with non-alphanumeric runs compressed to one dash.

Sub-scopes used in this harness:

| Sub-scope   | Purpose                                               |
| ----------- | ----------------------------------------------------- |
| _(none)_    | Foundational paradigms and repository-level decisions |
| `SKILLS`    | The skill model: modes, kind, guild and applicability |

## Reading order

The records are living, compact, and independent. The order below is a **curated build sequence** — it reads as if the harness were being constructed from scratch, each record building on the ones before it, weaving the `SKILLS` sub-scope in where it belongs rather than grouping them apart. Numbering stays per-scope for identity; this order is the pedagogical path, and a concept is introduced at its record so later records may name it. A newcomer can read top to bottom; this list is the index (per-record dates live in each record's frontmatter).

## Harness construction reading order

1. [SDR-KI-HARNESS-001](SDR-KI-HARNESS-001-purpose-and-scope-of-the-agentic-harness.md) — the purpose and scope of the harness (what it is for, and not for).
2. [ADR-KI-HARNESS-001](ADR-KI-HARNESS-001-the-ki-naming-model-and-the-backpack-as-source.md) — the `ki-` naming model for repositories and skills, and the backpack as the one source every surface projects.
3. [ADR-KI-HARNESS-SKILLS-001](ADR-KI-HARNESS-SKILLS-001-the-skill-model-canonical-modes-kind-guild-and-applicability.md) — the skill model: declared kind, guild and applicability, and the universal AUDIT / CONFORM / EDUCATE / REFRESH modes with HELP.
4. [ADR-KI-HARNESS-002](ADR-KI-HARNESS-002-mechanical-first-agent-judgment-progressively-enhances.md) — mechanical-first: every deterministic criterion lives in the checker, and agent judgment progressively enhances.
5. [SDR-KI-HARNESS-002](SDR-KI-HARNESS-002-runtime-portable-contracts-and-executor-positioning.md) — runtime-portable contracts and executor positioning: subagent meaning defined once with runtime projections, and portable model types each runtime binds.
6. [ADR-KI-HARNESS-003](ADR-KI-HARNESS-003-composition-over-extension.md) — composition over extension: standalone payloads, declared dependencies, and shared code only as a declared whole-module copy.
7. [ADR-KI-HARNESS-004](ADR-KI-HARNESS-004-validate-down-ki-toml-contract.md) — the validate-down `.ki.toml` contract, the repo-to-skill binding every skill reads.
8. [ADR-KI-HARNESS-005](ADR-KI-HARNESS-005-installation-activation-and-lifecycle-scopes.md) — separate installation, activation and repository-operation scopes, hook payloads without settings writes, and scoped CLEAN, UNINSTALL and DOCTOR.
9. [GDR-KI-HARNESS-001](GDR-KI-HARNESS-001-public-repos-and-a-declared-license-decoupled-from-visibility.md) — public repos and a declared license, decoupled from visibility.
10. [ADR-KI-HARNESS-006](ADR-KI-HARNESS-006-compatible-harness-publication-and-governed-rubric-boundary.md) — compatible harness publication and the governed-rubric boundary.
11. [GDR-KI-HARNESS-002](GDR-KI-HARNESS-002-four-doc-repository-documentation-ownership.md) — four-doc repository documentation ownership.
12. [ADR-KI-HARNESS-007](ADR-KI-HARNESS-007-route-state-by-authority-and-durability.md) — route Harness state by canonical authority, durability, sensitivity, regeneration, and recovery.
13. [GDR-KI-HARNESS-003](GDR-KI-HARNESS-003-versioned-source-installation-for-mcp-servers.md) — versioned Git source installation for MCP servers without mandatory package publication.
14. [ADR-KI-HARNESS-008](ADR-KI-HARNESS-008-engineering-principles.md) — engineering principles: the Bun, Biome, tsc and knip toolchain, and shared code vendored whole from one owner, digest-checked.
15. [XDR-KI-HARNESS-001](XDR-KI-HARNESS-001-dependabot-security-updates-without-auto-merge.md) — Dependabot alerts and security updates everywhere; no version-update configuration and no dependency auto-merge; released `ki` pins move in the owner's local post-release sweep.

## Template

Each record is a **living present-state record** — it states the decision as it stands now and is edited in place; there is no bold Status, Mutability, supersession, or Changelog line. Required frontmatter carries the ID, title, date, maintenance status, decision type and type URL. The filename is its uppercase ID followed by the slugified title. The full rules live in the `ki-decision-records` skill ([its standard](../../skills/authoring/ki-decision-records/references/standard-decision-records.md)).

```markdown
---
ki-id: <PREFIX>-KI-<SCOPE>-NNN
title: '<Title>'
date: YYYY-MM-DD
ki-status: current
ki-decision-type: <machine-decision-type>
ki-decision-type-url: https://knowledgeislands.info/specifications/decision-records/<prefix-lowercase>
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
