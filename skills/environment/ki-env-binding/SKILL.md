---
name: ki-env-binding
ki-document-type: skill@2026-11-17T00:55:00Z
ki-kind: governance
ki-applicability: declaration-only
ki-guild: environment
ki-depends-on: []
ki-shared-modules: [binding]
ki-shared-dependencies: [ki-skills:rubric]
description: >
  Govern how agents reach KI tools and access: the portable MCP inventory in XDG `mcp-servers.yaml`, its
  schema, client targeting and mcporter drift; MCP drift on Claude Code, Claude Desktop and Codex `[mcp_servers]`
  surfaces, with Codex's merge-safe renderer, and claude.ai connector controls; and credential access through the
  1Password cached reader and Cloudflare's `cf-token`. Use `ki-env-binding-chezmoi` for chezmoi rendering.
argument-hint: 'audit [project] | conform [project] | help | educate [project] | refresh'
---

# Knowledge Islands tool and access binding

`ki-env-binding` owns the portable canonical MCP declaration: one source, resolved from `$KI_MCP_SOURCE` first, then `$XDG_CONFIG_HOME/ki/mcp-servers.yaml` (default `~/.config/ki/mcp-servers.yaml`), with a closed schema (including an optional `rigs` list limiting which machines render a server) and client tokens, and its vendor-neutral mcporter projection. Each runtime family's native surfaces and safe writer belong to a runtime reference in this skill, loaded only for that family. Host-bound runtimes reach these servers through their own host's mcporter bridge, and claude.ai connectors belong to cloud sessions. Read [the standard](references/standard-cross-surface-binding.md) for the schema, comparison and [host surface selection](references/standard-cross-surface-binding.md#44-host-surface-selection), the [generated rubric](references/rubric.md) and [sources](references/sources.md).

It also owns **credential access**: once a task has separately authorised a credential read, a 1Password read goes only through the managed cached reader, `~/bin/chezmoi/op-cache`, and a Cloudflare read only through `~/bin/cf-token`, minting a short-lived least-privilege token. [The credential access standard](references/standard-credential-access.md) holds both rules; whether a run may read at all stays with [`ki-delegation`](../../agentic-ecosystems/ki-delegation/SKILL.md)'s authority tiers. No rubric criterion checks it yet.

## Operating modes

### Mode AUDIT

Run `ki repo audit --skill ki-env-binding --repo <project>`. It checks source validity (`BIND-2`) and, only when `MCPORTER_CONFIG` selects a readable target, compares full non-secret mcporter definitions (`BIND-1`). It also compares a runtime family's native definitions (`CLAUDEBIND-1`, `CODEXBIND-1`) where the repository's `supported_runtimes` names one of the family's runtimes, where `[skills.ki-env-binding]` sets the family's own key, `claude_binding` or `chatgpt_binding`, or where `supported_runtimes` cannot be read; a family selected none of these ways is not applicable. Missing target evidence is unavailable, never a clean or health result, and configuration parity never proves registration, activation or runtime health. Judge whether each target set is intentional (`BIND-J1`) and each runtime boundary holds (`CLAUDEBIND-J1`, `CODEXBIND-J1`).

### Mode CONFORM

Run AUDIT first. Edit the canonical source, then use the renderer that owns the target: the runtime reference's native writer, or `ki-env-binding-chezmoi` for a chezmoi-rendered surface. The skill never hand-edits a rendered target, claims no package script and proposes no writes; registration, installation, activation and runtime health need separate authorised evidence, and hosted activation routes to the coordinator.

### Mode EDUCATE

Explain the canonical source and target separation, and each runtime family's surface contract, with `ki repo educate --skill ki-env-binding --repo <project>`; it scaffolds no duplicate source.

### Mode REFRESH

Refresh only in `ki-agent-backpack`, when the portable source/schema or mcporter contract changes, or when a runtime family's native configuration contract changes. From an installed copy, stop and redirect to the canonical backpack.

### Mode HELP

Explain the portable boundary and the runtime references, and stop without changing anything.

## Runtime bindings and renderer composition

Each runtime family's surfaces belong in a runtime reference in this skill, its text under a Runtime binding heading, as `ki-skills`' [guilds standard](../../keystone/ki-skills/references/standard-guilds.md#45-how-a-lead-discloses-its-guild) sets. Load a family's reference only for that family:

- **`claude`:** [the binding reference](references/standard-runtime-claude.md) for Claude Code and Claude Desktop JSON definition comparison, the claude.ai web convention, Cowork's place and the order of enablement; [the connector reference](references/standard-runtime-claude-connectors.md) for the manual, report-only claude.ai connector levers. Knowledge Islands maintains no Cowork plugin projection.
- **`chatgpt`:** [the binding reference](references/standard-runtime-chatgpt.md) for Codex TOML comparison, its merge boundary at `codex mcp add`, never a whole-file template or direct TOML rewrite, and the merge-safe renderer, `bun scripts/render-codex.ts --check [--source <path>]` to preview, then without `--check`.
- [`ki-env-binding-chezmoi`](../ki-env-binding-chezmoi/SKILL.md) composes this skill with [`ki-repo-dotfiles-chezmoi`](../../repository/ki-repo-dotfiles-chezmoi/SKILL.md) for a renderer-specific source-repository path.
