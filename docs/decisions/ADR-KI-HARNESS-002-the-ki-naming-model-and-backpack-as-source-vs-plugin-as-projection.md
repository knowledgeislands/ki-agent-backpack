---
ki-id: ADR-KI-HARNESS-002
title: 'The ki- naming model and backpack-as-source vs plugin-as-projection'
date: 2026-12-02
ki-status: current
ki-decision-type-url: https://knowledgeislands.info/specifications/decision-records/adr
ki-decision-type: architecture
---

# ADR-KI-HARNESS-002: The ki- naming model and backpack-as-source vs plugin-as-projection

## Context

Two structural facts about this backpack need a stated home so that later decisions can reason against them rather than re-derive them.

The first is naming. The `knowledgeislands` GitHub organisation holds several repositories, and their names carry meaning: they signal what governs what. **Knowledge Islands** is the portable model — the framework: the organisation itself, the family of `ki-*` skills, and the `KI-` decision-record scope. **Knowledge Islands Principal** is the Capital of the Knowledge Islands territory, the canonical knowledge base that proves the model in practice. A repository name that does not align to this distinction leaves a reader guessing whether a repo is framework-level infrastructure or territory-scoped island content.

The second is packaging. This repository is the agent backpack: a dev-time source bundle that co-locates its parts — `skills/`, `subagents/`, `mcp/`, `evals/`, `hooks/` (ADR-KI-HARNESS-001) — each installed by its own native mechanism. Separately, the Claude plugin/marketplace format (the Cowork packaging format) is a way to distribute skills, agents, and MCP servers to a host. These are two different things at two different points in the lifecycle, and conflating them — treating the plugin as something the backpack "becomes", or as a competitor to it — misstates how the source reaches each surface.

## Decision

**Naming.** The `ki-` namespace runs through the framework. It names the artefacts inside the backpack — skills, agents, and hooks are each named `ki-<concern>` (with a `-<technology>` suffix where the concern is stack-specific), so a name signals what it governs regardless of which part of the bundle it lives in — and the framework's core repositories. The `knowledgeislands` organisation's other repositories take the prefix of their kind, under `ki-repo`'s repository naming and the repository-shape skills: `apps-` for a site, `mcp-` for an MCP server, `tools-` for a standalone tool, `packages-` for a package repository, and `homebrew-tap` for the one Homebrew tap, whose `homebrew-` prefix Homebrew requires. Repository names align to their governance scope:

- **`ki-principal`** is Knowledge Islands Principal, the territory's Capital — the canonical knowledge base, the source of the KI model. The `-principal` role marker is retained, as used archipelago-wide (personal-principal, hnr-principal, and so on).
- **`ki-agent-backpack`** is the framework's general tooling — the skills, agents, MCP wrappers, evals, and hooks any island adopts. It is framework-level (scope `KI-HARNESS`), not Capital content.
- **`ki-specifications`** is the framework's home for Knowledge Islands-wide specifications, held pre-v1 while repository-level specifications stay with their repositories. It is framework-level, not Capital content.
- **`apps-knowledgeislands.info`** is the framework's own public site (knowledgeislands.info), a site repository and so `apps-` rather than `ki-`. It too is framework-level, not Capital content.

The per-artefact grammar (the `ki-<concern>[-<technology>]` form and how names relate) is fixed in its own decision; here the point is that the single `ki-` namespace spans the framework's core repositories and its artefacts alike.

**Backpack vs plugin.** An **agent backpack** is a dev-time source bundle co-locating those parts, each installed by its own native mechanism. A Claude **plugin/marketplace** — a GitHub repo carrying `.claude-plugin/marketplace.json`, per-plugin `.claude-plugin/plugin.json`, `.mcp.json`, and bundled `skills/`/`agents/` — is a **distributable, lossy, per-surface projection** of that source: skills and agents port into it as files; host-local MCP servers do not, because Cowork's gVisor sandbox cannot reach them. The backpack is the source; a plugin is one surface's packaging of it — produced by projecting that single source onto each surface, never something the backpack "becomes". Knowledge Islands currently maintains no plugin projection: the `ki` CLI and the skills-only `npx skills add` route distribute the backpack, and the former `ki-plugins` marketplace is retired.

## Consequences

- Repository names are self-describing: a `ki-` repo is framework-level unless its name marks a territory's Capital (`ki-principal`), any other repo names its kind by its prefix, and the framework/base split is legible from the org listing alone.
- The bundle stays the single source of truth. Distribution to any surface is a projection performed by binding, not a fork or a rewrite; nothing "becomes" a plugin.
- Any projection is understood to be lossy per surface: skills and agents travel as files, while host-local MCP servers need separate portability work before a sandboxed surface can reach them. A surface receiving fewer parts is expected, not a defect.
- Decisions about a given surface's enablement have one reasoning home — binding and the cross-surface design record — rather than being scattered across per-surface scripts.

## References

- [ADR-KI-HARNESS-001](ADR-KI-HARNESS-001-repository-structure-the-five-part-bundle.md) — the five-part bundle layout that is the source this decision projects.
