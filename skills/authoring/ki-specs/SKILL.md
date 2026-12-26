---
name: ki-specs
ki-document-type: skill@2026-11-17T00:55:00Z
ki-kind: governance
ki-applicability: detected
ki-guild: authoring
ki-depends-on: []
ki-shared-dependencies: [ki-skills:rubric, ki-work-roadmap:work-identifiers]
description: >
  Create or audit repository Specifications: accepted behaviour and quality requirements with conformance
  state, verification plans, and evidence. Use `ki-decision-records` for why, `ki-guides` for procedures, and
  `ki-work-roadmap` for future delivery.
argument-hint: 'audit [dir] | conform [dir] | help | educate [dir] | new <area> "<title>" | refresh'
---

# Knowledge Islands Specifications standard

You are applying the **Knowledge Islands Specifications standard** — how accepted behaviour and quality properties are written as a testable, append-only contract. A specification is the **what**: its conformance state says whether the built system meets it, and its verification plan and evidence make that claim reviewable. It sits between the **why** ([`ki-decision-records`](../ki-decision-records/SKILL.md)) and the **how** (guides).

Read [Specifications standard](references/standard-specs.md) completely before authoring, auditing, or conforming a corpus. The [rubric](references/rubric.md) publishes its checkable criteria, [exemplars](references/exemplars.md) illustrate representative shapes, and [sources](references/sources.md) records provenance.

## What this skill owns

[`ki-repo`](../../keystone/ki-repo/SKILL.md) owns the repository-wide documentation topology; this skill owns the `docs/specs/` concern within it: the flat layout and `_index.md` areas table, the `### <PREFIX>-NNN — <title>` requirement shape with its `_Conformance:_`, `_Verify:_` and `_Evidence:_` fields, append-only IDs, the Gaps backlog, the decision link, and the mechanical checker. `ki repo audit --skill ki-specs` validates registry shape, IDs, prefixes, serial continuity, normative keywords, conformance states, verification plans and evidence for conforming requirements; Gaps and the `## Reserved` list of retired IDs are exempt.

Applicability is declaration-led. Once a repository declares `ki-specs`, missing, malformed, or unsafe corpus evidence fails closed.

## Operating modes

The skill carries universal **AUDIT · CONFORM · EDUCATE · REFRESH**, plus **NEW** for drafting a requirement area.

When invoked as `help`, `-h`, or `?`, explain the skill and stop. With no mode, do the same and then, only in an interactive session, offer the mode choice with the host's question tool.

### Mode EDUCATE

Activate with `ki repo skill add ki-specs`; hosted EDUCATE renders the concern rubric. Use [NEW](references/mode-new.md) to author the first area and index from the exemplars.

### Mode AUDIT

Read [references/mode-audit.md](references/mode-audit.md).

### Mode CONFORM

Read [references/mode-conform.md](references/mode-conform.md).

### Mode NEW

Read [references/mode-new.md](references/mode-new.md).

### Mode REFRESH

Read [references/mode-refresh.md](references/mode-refresh.md).

## Notes

- A numbered requirement stays in the contract when pending or divergent. Gaps are unaccepted candidates, not a hiding place for unfinished accepted behaviour.
- Prefer one independently verifiable normative clause per requirement.
- The `ki` host owns findings, dry-run publication, rollback, reporting, and post-conform verification.
