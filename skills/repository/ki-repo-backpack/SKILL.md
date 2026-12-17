---
name: ki-repo-backpack
ki-document-type: skill@2026-11-17T00:55:00Z
ki-kind: governance
ki-applicability: declaration-only
ki-guild: repository
ki-runtime-binding: true
ki-depends-on: [ki-skills, ki-subagents, ki-decision-records, ki-work-roadmap]
ki-optional-depends-on: [ki-diagrams]
ki-shared-dependencies: [ki-skills:rubric, ki-diagrams:diagram-receipts, ki-diagrams:staged-diagram-receipts]
ki-contributes: [skills/_index.md, '.githooks/pre-commit']
description: >
  Audit or design a KI-compatible backpack that publishes skills, subagents, evals, and hooks as a
  verified installed payload. Use for source layout, prefix identity, declarations, or catalogue publication;
  each capability skill owns content quality.
argument-hint: 'audit [path] | conform [path] | educate <name> | help | refresh'
---

# Knowledge Islands compatible backpacks

This skill governs two related shapes: the four-part **source backpack** where capabilities are authored together, and the smaller verified **compatible payload** installed from it. MCP servers remain independently released repositories outside that source backpack. The installed payload, never a checkout or repository-local executor, is the source used by the `ki` host.

The complete contract is in [the compatible backpack standard](references/standard-compatible-backpack.md). Its structured TypeScript catalogue under `scripts/rubric/items/` is canonical; [the generated rubric](references/rubric.md) is the readable publication. [Sources](references/sources.md) record provenance, and [exemplars](references/exemplars.md) illustrate the source-versus-installed distinction.

## Operating modes

The universal modes are **AUDIT · CONFORM · EDUCATE · REFRESH**.

### Mode AUDIT — check a source backpack and publication boundary

- Run `ki repo audit --skill ki-repo-backpack --repo <path>`. The host executes declared dependencies before the backpack delta and reports mechanical results.
- Review the generated rubric's judgment criteria, especially capability and payload boundaries. Source layout does not establish a verified payload, local-development selection, activation, resolved capability, component result, or execution; obtain those states from `tools-ki` or report them unavailable.
- Run separately coverage-detected owning audits where applicable: [`ki-engineering`](../ki-engineering/SKILL.md) for the development toolchain and [`ki-repo`](../../keystone/ki-repo/SKILL.md) for repository governance. Audit each independent MCP repository with [`ki-repo-mcp`](../ki-repo-mcp/SKILL.md).
- Report sibling findings under their owning skill and backpack findings under this skill.

### Mode CONFORM — apply safe backpack repairs

1. Run AUDIT first.
2. Run `ki repo conform --skill ki-repo-backpack --repo <path>`. If a physical readable `.ki.toml` lacks `[skills.ki-repo-backpack]`, the item requests one append. If the generated capability catalogue on `skills/_index.md` is missing or stale, the item requests one exact marker-bounded replacement from validated `SKILL.md` frontmatter. If the backpack adopts [`ki-diagrams`](../../authoring/ki-diagrams/SKILL.md) and a generated skill diagram source, `docs/diagrams/skill-map.architecture.json` or a `docs/diagrams/skill-area-<area>.architecture.json`, is missing or stale, the item requests one rewrite of each derived from the same frontmatter; finalize and re-export their SVGs afterwards as `ki-diagrams` describes. The session coalesces the resulting host proposal.
3. Missing shelves, shelf pages, root files, unsafe paths, identity conflicts, and orientation changes remain report-only because their content or replacement intent cannot be inferred safely.
4. Re-run AUDIT and apply the judgment criteria.

### Mode EDUCATE — explain or design a compatible backpack

Run `ki repo educate --skill ki-repo-backpack --repo <path>` to explain the source layout, current installed payload, identity rules, marker, and ownership boundaries. When designing a new backpack, use the standard and exemplars to author the four source shelves and root files; installation and runtime activation remain direct `ki` host operations, not skill scripts or package aliases.

### Mode REFRESH — re-anchor the source and installed contracts

**Precondition:** REFRESH edits this skill's canonical files only in `ki-agent-backpack`. In an installed copy, stop and redirect to that source repository.

1. Read [the source list](references/sources.md) and its review cadence.
2. Re-check the Agent Skills and agent-definition sources for changes affecting capability source shape.
3. Reconcile [the compatible backpack standard](references/standard-compatible-backpack.md) with the repository's current source shelves and the installed-payload contract.
4. Update the structured rubric, regenerate it with `ki dev skill rubric ki-repo-backpack --write`, and update source review dates after confirmation.

### Mode HELP — orient without changing anything

Invoked as `help`, `-h`, or `?`, explain the skill, invocation, modes, source-versus-installed boundary, and off-ramps, then stop. With no recognisable mode, provide the same explanation and only offer a mode choice in an interactive session.

## Ownership summary

- This skill owns source-container shape, compatible-payload semantics, the `[skills.ki-repo-backpack]` prefix declaration, the safe missing-table marker append, and the generated capability section contributed to `skills/_index.md`.
- `tools-ki` owns backpack acquisition, verification, registry state, installation paths, activation links, public commands, and generic rubric execution.
- A top-level skill script is not an activation escape hatch. This skill intentionally carries no public command: all governed execution is hosted directly by `ki`.
