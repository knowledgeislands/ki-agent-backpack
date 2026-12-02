---
ki-id: ADR-KI-HARNESS-SKILLS-005
title: 'Guild folders, explicit kind and implication graph'
date: 2026-12-02
ki-status: current
ki-decision-type-url: https://knowledgeislands.info/specifications/decision-records/adr
ki-decision-type: architecture
---

# ADR-KI-HARNESS-SKILLS-005: Guild folders, explicit kind and implication graph

## Context

The skill set needs a stable physical home for each skill and a separate, machine-readable classification for the contract each skill carries.

The skills group into guilds, each led by one lead skill, with Keystone as the guild of guilds; a reader finds a skill through its guild. A directory that implied a skill's guild or kind would let a move between folders silently change what the skill is.

A kind inferred from a directory or from incidental description wording misclassifies valid process and knowledge skills and produces false governance-mode findings.

## Decision

The skills are stored in guild folders and declare their guild and kind in frontmatter.

- **Explicit kind.** Every KI skill declares exactly one `ki-kind: governance`, `ki-kind: process` or `ki-kind: knowledge` frontmatter field. A **governance skill** holds a house standard, ships the four universal acting modes ([ADR-KI-HARNESS-SKILLS-001](ADR-KI-HARNESS-SKILLS-001-audit-conform-educate-refresh-canonical-modes-help.md)) plus the required non-acting HELP entry point, and carries a native rubric. A **process skill** drives an action or lifecycle and is exempt from that governance shape. A **knowledge skill** only equips a session with a body of knowledge, held as a knowledge graph in its `knowledge/` folder; it audits and conforms nothing, publishes no rubric, and its modes are EDUCATE and REFRESH with HELP. The `ki-skills` rubric reads the field, validates its vocabulary, and routes kind-gated checks from it; neither a directory nor prose establishes kind. Kind is orthogonal to install scope: process and knowledge skills may be global utilities, while a governance skill becomes repository-active only when the repository declares it.
- **Guild folders.** The backpack stores its skills in one folder per guild, named by the guild's machine name: `acquire`, `agentic-ecosystems`, `authoring`, `design`, `environment`, `keystone`, `repository` and `work`. Every guild's lead sits in `keystone/`, beside `ki-keystone` and the skills every guild rests on, `ki-skills` and `ki-knowledge-graph`; each other skill sits in its own guild's folder. Each skill declares its guild in `ki-guild:` frontmatter, and a lead also declares the guild it leads in `ki-leads:`. The folder is storage, not structure: tools and readers take membership, like kind, from frontmatter, never from the path. A guild folder may hold skills of any kind; no directory encodes kind. What a guild is, its lead and the rule for joining Keystone are set by the `ki-skills` guilds standard.
- **Delegation.** Background runs on the subagents of the session's own agent host provide the execution mechanism: a coordinating thread decides what to delegate, then retains review and integration. `ki-delegation` is the governance standard for background runs and the optional durable delegation packet: sources, a quality bar, and native audit/conform over the authority footers and the packet shape. `ki-coordination` is the governance standard for the coordinating work itself and depends on `ki-delegation`. Neither grants execution authority, and neither transfers work between repositories.
- **Canonical names.** Each skill's directory name is its canonical name. Names in `.ki.toml`, `ki-depends-on:`, package scripts, and references are bare `ki-<name>`, never a source path. A portable root keeps the unqualified family name; a runtime-bound capability uses the runtime suffix and declares its supported runtimes in frontmatter. `ki-specs` is a governance skill for feature specs; `ki-guides` governs repository-local practical documentation.
- **Dependency graph.** Each SKILL.md declares its necessary composition prerequisites in a `ki-depends-on:` frontmatter list; a dependency is not coverage detection, an off-ramp, or shared-module packaging. A dependency identifies a necessary governance prerequisite: selecting the dependent includes the prerequisite first, while independent skills receive a stable host-defined order. The list's textual order is never semantic; an additional edge expresses any further required partial order. A repo declaring a skill MUST explicitly declare each dependency in `.ki.toml`; activation and repository resolution reject a missing declaration before mutation or execution. `ki-optional-depends-on:` names an augmentation that is ordered and loaded only when independently active in the same scope; it never requires a declaration or installation. Separately coverage-detected governance adds no dependency edge.
- **Universal vs coverage-detected.** `ki-authoring` is a universal requirement of `ki-repo`, declared by its `ki-depends-on:` edge and explicitly present in each repo's configuration. `ki-engineering` governs the TS/Bun toolchain, which only exists where a `package.json` does — it remains **coverage-detected**: `ki-repo`'s coverage cascade expects a `[skills.ki-engineering]` table to be declared by any repo with a `package.json`, and only then does it get vendored/linked. A non-code repo (dotfiles, a KB, the homebrew tap) carries neither that table nor an inactive edge.
- **Mutual exclusion.** A repo carries exactly one primary structure, a Project or a Knowledge Base, matching its declared `repo_type`. Its `primary_shape` names one core shape: a Project's names one of its declared core shapes, or `ki-repo-project` for a general Project, which `ki-repo` itself owns; a Knowledge Base's is `ki-repo-kb`. Specialisations otherwise compose, with one explicit nested choice for websites: `ki-repo-website` is the neutral build/output seam and a website selects exactly one purpose-specific implementation, `ki-repo-website-content` or `ki-repo-website-interactive`. The former currently standardises Eleventy for Markdown/data page collections; the latter currently standardises React/Vite for one interactive application. Hosting adapters such as `ki-repo-website-cloudflare` are orthogonal and compose with either. `ki-repo` enforces both cardinalities mechanically.

## Consequences

- A new skill is stored in its guild's folder and declares its guild and kind in frontmatter, so a move between folders never changes its membership or its contract.
- Kind-gated audit, conform, and documentation logic has one explicit metadata source and cannot accidentally reclassify a process or knowledge skill from description wording.
- The delegation quality bar is reusable and auditable, and stays separate from the transfer of work between repositories.
- The canonical bare-name resolver and dependency graph continue to isolate consumers from source paths.
- A repository can adopt Cloudflare Workers Static Assets while legitimately declining Eleventy; coverage overrides and hosting decisions no longer disable unrelated website checks.

## References

- [ADR-KI-HARNESS-004](ADR-KI-HARNESS-004-composition-over-extension.md) — composition over extension, how skills relate within the graph.
