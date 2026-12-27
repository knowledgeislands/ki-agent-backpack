---
ki-id: ADR-KI-HARNESS-001
title: 'The ki- naming model and the backpack as source'
date: 2026-12-27
ki-status: current
ki-decision-type-url: https://knowledgeislands.info/specifications/decision-records/adr
ki-decision-type: architecture
---

# ADR-KI-HARNESS-001: The ki- naming model and the backpack as source

## Context

Two structural facts about this backpack need a stated home so that later decisions can reason against them rather than re-derive them.

The first is naming. The `knowledgeislands` GitHub organisation holds several repositories, and their names carry meaning: they signal what governs what. **Knowledge Islands** is the portable model — the framework: the organisation itself, the family of `ki-*` skills, and the `KI-` decision-record scope. **Knowledge Islands Principal** is the Capital of the Knowledge Islands territory, the canonical knowledge base that proves the model in practice. A repository or skill name that does not align to this distinction leaves a reader guessing what it governs.

The second is packaging. This repository is the agent backpack: a dev-time source bundle that co-locates skills, subagents, evals and hooks, each reaching its surface by its own native mechanism. A host's packaging format, such as a Claude plugin marketplace, is a different thing at a different point in the lifecycle, and conflating the two misstates how the source reaches each surface.

## Decision

**Repository names.** The `ki-` namespace runs through the framework's core repositories. The organisation's other repositories take the prefix of their kind, under `ki-repo`'s repository naming and the repository-shape skills: `apps-` for a site, `mcp-` for an MCP server, `tools-` for a standalone tool, `packages-` for a package repository, and `homebrew-tap` for the one Homebrew tap, whose `homebrew-` prefix Homebrew requires. Repository names align to their governance scope:

- **`ki-principal`** is Knowledge Islands Principal, the territory's Capital. The `-principal` role marker is used archipelago-wide.
- **`ki-agent-backpack`** is the framework's general tooling, the capabilities any island adopts. It is framework-level (scope `KI-HARNESS`), not Capital content.
- **`ki-specifications`** is the framework's home for Knowledge Islands-wide specifications, while repository-level specifications stay with their repositories.
- **`apps-knowledgeislands.info`** is the framework's public site, a site repository and so `apps-` rather than `ki-`.

**Skill names.** Skills follow the grammar **`ki-<concern>[-<technology>]`**: the concern leads, and a technology qualifier is added only where the skill realises the concern in a named technology with vendor-owned rules, as `ki-repo-website-cloudflare` or `ki-repo-dotfiles-chezmoi`. A runtime's own rules live in the runtime references of the one concern skill, as `ki-env-binding`, `ki-env-housekeeping`, `ki-env-tokenomics` and `ki-subagents` hold theirs, never in an empty symmetric counterpart skill. The concern is plural for a collection or repeated unit (`ki-skills`, `ki-subagents`, `ki-decision-records`) and singular for a discipline, lifecycle action or repository-structure concern (`ki-authoring`, `ki-work`, `ki-repo-mcp`). Every compatible harness has one common skill-name prefix, declared and auditable through `ki-repo-backpack`; `ki` is this harness's prefix.

**The backpack is the source.** Any surface packaging is a lossy, per-surface projection of this one source, never something the backpack becomes and never a fork. Knowledge Islands maintains no plugin projection: the `ki` CLI installs and activates the harness, and the skills-only `npx skills add` route serves people outside a Knowledge Islands setup. Adding a plugin or other packaged projection needs a new decision that names its drift check and its consumers.

## Consequences

- Repository names are self-describing: a `ki-` repository is framework-level unless its name marks a territory's Capital, any other repository names its kind by its prefix, and the framework and base split is legible from the organisation listing alone.
- A skill name says what it governs, wherever in the bundle it sits, and runtime variation adds references to a concern skill rather than new skills.
- The bundle stays the single source of truth. A surface that receives fewer parts is expected, not a defect, and no generated copy exists to drift.
- Claude Cowork has no supported Knowledge Islands packaging, and host-local MCP servers have no delivery route to a sandboxed surface.
