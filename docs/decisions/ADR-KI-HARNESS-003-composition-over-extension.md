---
ki-id: ADR-KI-HARNESS-003
title: 'Composition over extension'
date: 2026-12-27
ki-status: current
ki-decision-type-url: https://knowledgeislands.info/specifications/decision-records/adr
ki-decision-type: architecture
---

# ADR-KI-HARNESS-003: Composition over extension

## Context

Skills relate to one another, and the way they relate decides how tightly they couple. Base-coupled extension, a `<base>-kb` skill that inherits another skill's modes and overrides them, forces every derived skill to track each change to its base, cannot run without that base, and exposes the same governance mode twice under colliding names.

Skills are also installed as independent payloads and projected into runtime skill directories by the `ki` host. No shared source parent is guaranteed, and no two skills can be assumed to sit side by side, so a skill that imports a sibling's file or expects one at a known relative path breaks as soon as it is installed.

## Decision

Dependent skills relate through **composition**, and every skill payload stands alone.

- **Composition.** Selecting a skill selects and runs each prerequisite governance capability before adding its own delta. The composing skill declares every prerequisite in `ki-depends-on:` and names the relationship in AUDIT. The edges define a prerequisite partial order; their array order has no meaning, and the host orders otherwise independent capabilities stably by name. A standard that applies independently because repository shape detects it is audited alongside, not composed; off-ramps and shared-module packaging are separate relationships again.
- **Declared, not forked.** What a base or repository needs differently from the standard is data in its `.ki.toml` table and prose in its instructions, never a `<base>-*` skill that takes the shared modes. A technology-specific variant of a concern is a composition skill that depends on the neutral concern and adds only its delta, as `ki-repo-website-cloudflare` composes `ki-repo-website`; the neutral skill never bakes the technology in behind a configuration flag.
- **Standalone payloads.** A skill's scripts import no sibling source, and its `SKILL.md` names sibling skills by their `name:`, never by a file path. One skill never imports or launches another; the host resolves and runs prerequisites.
- **Shared modules, the one exception.** The only code skills share is a declared module copied in whole. A provider lists the modules it offers in `ki-shared-modules:`; a dependent lists the exact `provider:module` references it needs in `ki-shared-dependencies:`, and the materialiser places a regular-file copy at the same `scripts/shared/<module>.ts` path in the dependent, which imports only its local copy. A shared module uses builtins only beyond itself, and declaring one adds no `ki-depends-on:` edge and selects nothing for coverage. `ki-skills` owns the canonical `rubric` module and uses it directly.

## Consequences

- Every skill payload can be acquired, compiled and projected without a checkout-relative layout; selecting one for repository execution requires its declared dependencies to be installed and declared.
- A dependent changes only when its prerequisite's contract changes, not when its implementation does.
- Composition is explicit and auditable: frontmatter supplies the executable edges, AUDIT explains them, and the skills rubric enforces the rule mechanically, rejecting a direct or escaping import while allowing a declared local copy.
- Per-repository variance is visible in `.ki.toml` and instructions, not hidden in a derived skill's override.
- Shared code has one owned implementation, and its copies are attributable and checkable against their declarations; this is deliberately narrower than a shared runtime library or a general skill-dependency system.
