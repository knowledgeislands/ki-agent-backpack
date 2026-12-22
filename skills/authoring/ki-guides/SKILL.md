---
name: ki-guides
ki-document-type: skill@2026-11-17T00:55:00Z
ki-kind: governance
ki-applicability: detected
ki-guild: authoring
ki-depends-on: []
ki-shared-dependencies: [ki-skills:rubric]
description: >
  Create or audit repository-local guides for the practical how of using, operating, contributing to, or
  maintaining a system. Use `ki-decision-records` for why, `ki-specs` for accepted behaviour,
  `ki-work-roadmap` for future work, and `ki-authoring` for style.
argument-hint: 'audit [dir] | conform [dir] | help | educate [dir] | refresh'
---

# Knowledge Islands Guides standard

You are applying the **Knowledge Islands Guides standard** — the durable home for practical repository knowledge: how to use, operate, contribute to, or maintain a system. Read [the Guides standard](references/standard-guides.md) before authoring, auditing, or conforming a collection; [the rubric](references/rubric.md) publishes its checkable criteria, [exemplars](references/exemplars.md) illustrate representative shapes, and [sources](references/sources.md) records provenance.

## What this skill owns

The guide root `docs/guides/` with its `_index.md`, the guide shape (one H1, an opening outcome, an audience folder), the boundary between guides and the other three documentation concerns, and the mechanical checker: `ki repo audit --skill ki-guides` checks the controlled root and index, H1 presence, retired sibling roots and the generated rubric publication, and leaves placement quality and procedural truth to judgment. The standard carries every rule.

## Operating modes

Carries the universal **AUDIT · CONFORM · EDUCATE · REFRESH**. Invoked as `help` / `-h` / `?`, it explains itself and stops — the generated HELP block (name, purpose, invocation, modes, off-ramps), taking no action. With no mode it does the same, then, in an interactive session only, offers the mode choice through the host's question tool, prompting for any `argument-hint` target the chosen mode shows.

### Mode EDUCATE

→ Activate this skill with `ki repo skill add ki-guides`; establish `docs/guides/_index.md` from the exemplar before adding the first guide.

### Mode AUDIT

→ Read [references/mode-audit.md](references/mode-audit.md)

### Mode CONFORM

→ Read [references/mode-conform.md](references/mode-conform.md)

### Mode REFRESH

→ Read [references/mode-refresh.md](references/mode-refresh.md)

## Notes

- A guide is not a second specification: link the applicable existing Specification for stable behaviour and route a missing contract to [`ki-specs`](../ki-specs/SKILL.md); never create a speculative Specification corpus to make a guide look complete.
- A specialised structure skill may require exact developer-guide paths; `ki-guides` treats them as ordinary guides and does not standardise their procedures.
- The `ki` host owns findings, dry-run publication, reporting and post-conform verification; judgment aspects are counted as unevaluated, never emitted as synthetic mechanical findings.
