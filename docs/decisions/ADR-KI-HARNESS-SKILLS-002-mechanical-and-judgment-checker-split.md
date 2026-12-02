---
ki-id: ADR-KI-HARNESS-SKILLS-002
title: 'Mechanical and judgment checker split'
date: 2026-06-23
ki-status: current
ki-decision-type-url: https://knowledgeislands.info/specifications/decision-records/adr
ki-decision-type: architecture
---

# ADR-KI-HARNESS-SKILLS-002: Mechanical and judgment checker split

## Context

Governance audits required both deterministic checks (file exists, field is non-empty, naming pattern matches) and non-deterministic judgment (is the description trigger-rich, is the altitude right, is a prose section covering the right ground). Mixing these in a single prose-driven AUDIT pass meant re-deriving deterministic facts on every run, burning model context on work a script could do, and risking inconsistency between runs. Equally, hard-coding all checks into a script discarded the judgment value a model brings to qualitative criteria.

## Decision

Every governance skill's AUDIT is split into two layers:

- **Mechanical [M]** — a TypeScript/Bun checker in `scripts/audit-<concern>.ts` runs all deterministic criteria, emits findings on the unified severity ladder, and exits non-zero on any FAIL. The AUDIT mode runs the checker first and captures its output verbatim — never re-derives what the checker already found.
- **Judgment [J]** — an agent — human or LLM — applies criteria the checker cannot decide deterministically (prose quality, altitude, collision assessment). These are surfaced inline in the checker output as ADVISORY where the checker can point at the specific criterion.

A criterion starts in the checker unless it genuinely requires judgment. A criterion that is scriptable but left to prose is a finding.

## Consequences

- Model context is spent only on judgment criteria that genuinely need it.
- Mechanical findings are reproducible and not subject to per-run variance.
- The rubric's `[M]`/`[J]` tags make the split visible and auditable.
- The skills rubric enforces that [M] criteria without a checker are flagged as findings.
- Checkers depend only on Node/Bun builtins — no npm dependencies; skills are symlinked individually so cross-skill imports would break.

## References

- [ADR-KI-HARNESS-003](ADR-KI-HARNESS-003-mechanical-first-agent-judgment-progressively-enhances.md) — the mechanical-first, progressive-enhancement foundation this per-skill split realises.
