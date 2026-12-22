---
name: ki-repo-mcp
ki-document-type: skill@2026-11-17T00:55:00Z
ki-kind: governance
ki-applicability: detected
ki-guild: repository
ki-runtime-binding: true
ki-shared-dependencies: [ki-skills:rubric]
ki-depends-on: [ki-engineering]
description: >
  Audit or scaffold KI MCP server code for source-release readiness, workspace-MCP layout, dependency injection,
  tool naming, access gates, logging, and security. Use `ki-engineering` for common toolchains, `ki-skills` for SKILL.md, and
  `ki-repo` for repository settings.
argument-hint: 'audit <repo> | conform <repo> | educate <repo> | help | refresh'
---

# Knowledge Islands MCP standards

Audit, conform or scaffold a **workspace MCP server**: one of the stdio MCP servers in the `knowledgeislands/` workspace (`mcp-git-audit`, `mcp-ki-kb-fs`, `mcp-gsuite`, `mcp-m365`, `mcp-housekeeping-claude`, `mcp-housekeeping-chatgpt`, `mcp-acquire-whatsapp`). They share one canonical shape; a new server is scaffolded to it and an existing one is audited against it.

The skill audits declared **server source shape**: `src/` layout, config injection, tool declarations and tooling. A structural result is not evidence that a server was registered, loaded, secured or executed. The repository's GitHub configuration and standard files, and a `SKILL.md`'s prose, belong to other skills; the ki-agent-backpack `README.md` documents how the skills divide the work.

Detail lives in the references; this file is the operating procedure:

- [Workspace MCP Standard](references/standard-mcp-servers.md): the server-shape standard.
- [MCP shared code](references/standard-mcp-shared-code.md): optional vendored utility profiles.
- [MCP source distribution](references/standard-mcp-distribution.md): versioned source-release evidence and the installer hand-off.
- [Audit Rubric](references/rubric.md): the pass/fail items, whose contract is [`scripts/rubric/items/index.ts`](scripts/rubric/items/index.ts), enforced by `ki repo audit --skill ki-repo-mcp`.
- [Exemplars](references/exemplars.md): well-formed patterns to adapt when scaffolding or judging a server.

## The rules that carry most findings

Most audit findings violate one of these; the standard gives the full layout ([4.1](references/standard-mcp-servers.md#41-project-layout)).

1. **Config is injected, never ambient.** `loadConfig()` is called once (in `mcp-server/index.ts`, or by a `cli.ts` or script). No other module reads `process.env` at import time; every `main/` and `utils/` function takes the config, or the slice it needs, as its **first argument**.
2. **Layers have one job each.** `tools/` validates and envelopes only; `main/` holds the logic and runs without the MCP server; `cli/` only prints; `mcp-server/` only wires. `main/` is the single source of truth: logic that exists only in a tool handler or only in the CLI is a finding, and is pushed down into `main/`. Neither `tools/` nor `cli/` may be the only caller of a `main/` function. Decide where code lives by who needs to call it, not by what it does.
3. **The access-level gate is annotation-driven, never name-driven.** `makeAccessGatedRegister` registers a tool only if the level derived from its `annotations` is at most `config.accessLevel` (`MCP_<APP>_ACCESS_LEVEL`, default `read`; `read ⊂ write ⊂ destructive`). Every tool MUST set a preset from `utils/annotations.ts`; a missing or partial annotation counts as **destructive**. Never bypass the register proxy. The preset follows the tool class: **Read** only looks, **Write** is anything that can be undone, **Destructive** is anything that cannot, including sending anything in the operator's name. Annotations are hints a client may ignore, so the access level and the sign-in's scopes are the real guard ([4.4](references/standard-mcp-servers.md#44-access-level-gate-annotation-driven), [4.4.1](references/standard-mcp-servers.md#441-tool-classes)).

Tool names are `<app>_<resource>_<action>` in snake_case ([4.3](references/standard-mcp-servers.md#43-tool-naming)).

## Operating modes

Every governance skill carries the universal four **AUDIT · CONFORM · EDUCATE · REFRESH**; EDUCATE here scaffolds a new server. Invoked as `help`, `-h` or `?`, the skill explains itself and stops: the generated HELP block (name, purpose, invocation, modes, off-ramps), taking no action. With no mode it does the same, then, in an interactive session only, offers the mode choice via `AskUserQuestion`, prompting for any `argument-hint` target the chosen mode shows.

### Mode AUDIT

→ Read [references/mode-audit.md](references/mode-audit.md)

### Mode CONFORM

→ Read [references/mode-conform.md](references/mode-conform.md)

### Mode EDUCATE

→ Read [references/mode-educate.md](references/mode-educate.md)

### Mode REFRESH

→ Read [references/mode-refresh.md](references/mode-refresh.md)

## Boundaries

- **Bun and Node.** The Bun-install / Node-run split, the `bun test` trap and the `process.loadEnvFile()` parity call belong to [`ki-engineering`](../ki-engineering/SKILL.md), which checks them. The MCP consequence: `NODE_ENV=development` is set only by the `ki:server:mcp:dev` and `:inspect` scripts, so in production `.env.*` is ignored and config comes from the MCP client's `env` block.
- **Turning a server on in a client** is not this skill's: the Environment guild's [`ki-env-binding`](../../environment/ki-env-binding/SKILL.md) and [`ki-env-binding-claude`](../../environment/ki-env-binding-claude/SKILL.md) own the canonical MCP source, each client surface, the order surfaces are enabled in and claude.ai connector control. This skill keeps only what an MCP repository ships. Client registration, web or admin changes, remote deployment, generated clients and repository-defined commands are never hidden conform operations here.

## Notes

- The standard follows the sibling repos' own `AGENTS.md` files; where they disagree, the **majority shape** is the standard and the outlier is a finding, unless it is a deliberate, documented exception. When unsure whether a divergence is intentional, ask rather than "fix" it.
- Shared utilities stay aligned through the optional `legacy-v1-core` or `modern-v2-core` profile where a repository has deliberately adopted one. Undeclared utilities remain repository-owned; never copy a majority implementation over domain-specific audit or result behaviour.
- The standard sits on a moving spec. When citing a requirement, say whether it is **spec-driven** (traces to the official MCP spec in [the source list](references/sources.md)) or **house style**, and never present a workspace preference as a protocol "MUST". Run Mode REFRESH when in doubt.
