---
name: ki-env-binding-chezmoi
ki-document-type: skill@2026-11-17T00:55:00Z
ki-kind: governance
ki-applicability: declaration-only
ki-guild: environment
ki-shared-dependencies: [ki-env-binding:binding, ki-skills:rubric]
ki-depends-on: [ki-env-binding, ki-repo-dotfiles-chezmoi]
description: >
  Audit or conform what chezmoi renders into runtime settings for KI: MCP servers from canonical
  `mcp-servers.yaml` through a renderer partial, and backpack hook registrations for Claude Code and Codex,
  through `chezmoi apply`. Use for that source-to-dotfiles pipeline; `ki-env-binding` owns the MCP source
  contract and `ki-repo-dotfiles-chezmoi` owns general chezmoi structure.
argument-hint: 'audit <target> | conform <target> | help | educate <target> | refresh'
---

# The chezmoi render path for KI bindings

You govern **one render path**: how the canonical MCP single source becomes the file-editable surfaces that run the servers, through chezmoi. Its own part is the render contract: the `mcp-servers-json` template, its source-data wiring and the `chezmoi apply` that generates the surfaces [`ki-env-binding`](../ki-env-binding/SKILL.md) audits. The model is in [the standard](references/standard-chezmoi-mcp-rendering.md), the criteria in [the generated rubric](references/rubric.md) and provenance in [the sources list](references/sources.md).

It is also the one owner of **hook registration**: how chezmoi registers a selected backpack hook payload in Claude Code's and Codex's settings, through the `.chezmoitemplates/*-hook-registrations-json` partials, from the `ki`-installed path, and the outside hooks those partials also carry, such as the Cairn presence hook and Headroom's. The backpack keeps its payloads, under [`ki-repo-backpack`](../../repository/ki-repo-backpack/SKILL.md)'s three-part hook model. The rules are in [the hook registration standard](references/standard-chezmoi-hook-registration.md); the rubric does not yet check them, so AUDIT reads them by hand.

## Operating modes

### Mode HELP

Explain the skill (name, purpose, invocation, modes, off-ramps) and stop without changing anything. With no mode, do the same, then, in an interactive session only, offer the mode choice and prompt for the target the chosen mode requires.

### Mode AUDIT

A composition, run in sequence; never fork or re-implement the sibling criteria:

1. Run `ki repo audit --repo <chezmoi-repo> --skill ki-repo-dotfiles-chezmoi` for generic chezmoi repository shape.
2. Run `ki repo audit --repo <chezmoi-repo> --skill ki-env-binding` for the canonical source and mcporter evidence.
3. Run `ki repo audit --repo <chezmoi-repo> --skill ki-env-binding-chezmoi` for this skill's delta: the target is safely inspectable (`BINDCHEZ-1`), source structure is distinguished from rendered and applied state (`BINDCHEZ-2`), valid MCP render data exists (`BINDCHEZ-3`), the exact `mcp-servers-json` partial exists (`BINDCHEZ-4`), and at least one target template uses it (`BINDCHEZ-5`).
4. Judge the [J] criteria by reading: does separately authorised, secret-safe evidence establish render parity (`BINDCHEZ-6`), and do the standard, rubric, provenance and sibling boundaries remain coherent (`BINDCHEZ-7`)?
5. Read the hook registrations against [the hook registration standard](references/standard-chezmoi-hook-registration.md): one partial for each hook or hook group, a backpack hook registered from its installed path, a Codex hook trusted by hash where Claude Code needs none, a disabled hook removed.
6. Report sibling findings under their owning skill and BINDCHEZ findings under this one. Its mechanical violations are WARN-level because the external render choice requires an operator decision.

### Mode CONFORM

1. Run AUDIT.
2. Run [`ki-repo-dotfiles-chezmoi`](../../repository/ki-repo-dotfiles-chezmoi/SKILL.md) CONFORM on the chezmoi repo, then `ki-env-binding` for the canonical source, in sequence, never forked.
3. Resolve the report-only choices. This skill proposes no writes or commands: choose the repository's existing data pattern, template location and target set from the findings; they are external chezmoi policy decisions the rubric cannot infer safely.
4. Edit the chosen MCP source, or a hook's data or registration partial, preview with `chezmoi diff`, then run `chezmoi apply`. The render path regenerates a surface from the source; it never blesses a hand-edited rendered config.
5. Re-run AUDIT until clean.

### Mode EDUCATE

Scaffold no artifact. Run `ki repo educate --skill ki-env-binding-chezmoi --repo <target>` to explain the render contract once the repository declares this skill and its `ki-env-binding` and `ki-repo-dotfiles-chezmoi` dependencies.

### Mode REFRESH

REFRESH edits files that exist only in `ki-agent-backpack`; from an installed copy, stop and name the backpack as where to run it, or, for a pattern recurring across bases, route it through [`ki-repo-kb`](../../repository/ki-repo-kb/SKILL.md)'s IMPROVE mode. Re-anchor when the render contract changes (the `mcp-servers-json` template shape, the `.chezmoidata` wiring or `chezmoi apply` behaviour), when Claude Code's or Codex's hook settings shape changes, or when a composed sibling's contract moves. Read [the sources list](references/sources.md), confirm the standard still matches the render template and each surface's real config, propose a diff and bump the dates.

## Composition

This skill sits on two siblings and adds the render contract over them. It is separate from `ki-env-binding` because that skill is renderer-neutral by design, and folding chezmoi in would couple every surface audit to one renderer. [The standard](references/standard-chezmoi-mcp-rendering.md#41-what-each-layer-owns) sets what each layer owns. Two further skills sit alongside:

- `ki-repo-backpack` owns the hook payloads this skill registers, and the three-part hook model.
- [`ki-repo-mcp`](../../repository/ki-repo-mcp/SKILL.md) owns each MCP server's own code and the cross-surface-enablement design record; route a single server's layout there.

Install this skill only where the chezmoi render path is in use; a plain setup runs `ki-env-binding` alone.
