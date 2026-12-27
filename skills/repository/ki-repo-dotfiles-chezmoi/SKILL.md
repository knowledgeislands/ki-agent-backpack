---
name: ki-repo-dotfiles-chezmoi
ki-document-type: skill@2026-11-17T00:55:00Z
ki-kind: governance
ki-applicability: declaration-only
ki-guild: repository
ki-shared-dependencies: [ki-env-binding:binding, ki-skills:rubric]
ki-depends-on: [ki-authoring, ki-env-binding]
description: >
  Audit or conform KI chezmoi source repositories: source-versus-target editing, app-mutated configuration,
  shell and `bin/` layout, prefixes, fragments, comments, and reverse merges; and what chezmoi renders into
  runtime settings: MCP servers from canonical `mcp-servers.yaml` through the `mcp-servers-json` partial, and
  backpack hook registrations for Claude Code and Codex. Use for dotfiles structure and that render path, not a
  repository's personal tool choices; `ki-env-binding` owns the MCP source contract.
argument-hint: 'audit <repo> | conform <repo> | help | educate <repo> | refresh'
---

# The chezmoi dotfiles-management standard

You are applying the **chezmoi dotfiles-management standard**: house conventions for structuring and operating a [chezmoi](https://www.chezmoi.io/) source-state repository, on top of what chezmoi itself enforces. Only a physical `[skills.ki-repo-dotfiles-chezmoi]` declaration selects this optional standard. A chezmoi-managed repo can be detected by `.chezmoiroot`, `.chezmoi.toml.tmpl`, a `.chezmoidata/` directory, or any `dot_*`/`private_*`/`executable_*`-prefixed file at the tree root, but detection is coverage evidence for [`ki-repo`](../../keystone/ki-repo/SKILL.md), not a local audit result. The rationale is in [the standard](references/standard-chezmoi-dotfiles.md), the checkable criteria in [the generated rubric](references/rubric.md) and the provenance in [the sources list](references/sources.md).

It also governs **the chezmoi render path for KI bindings**, in two references loaded only when that work is in hand:

- [The MCP rendering standard](references/standard-chezmoi-mcp-rendering.md): how the canonical MCP single source becomes the file-editable surfaces that run the servers. Its part is the render contract: the `mcp-servers-json` template, its source-data wiring and the `chezmoi apply` that generates the surfaces [`ki-env-binding`](../../environment/ki-env-binding/SKILL.md) audits. The BINDCHEZ criteria check it wherever the repository declares rendering with `mcp_render = true` or shows it through render data, the partial or a target calling the partial.
- [The hook registration standard](references/standard-chezmoi-hook-registration.md): the one owner of **hook registration**, how chezmoi registers a selected backpack hook payload in Claude Code's and Codex's settings, through the `.chezmoitemplates/*-hook-registrations-json` partials, from the `ki`-installed path, and the outside hooks those partials also carry, such as the Cairn presence hook and Headroom's. The backpack keeps its payloads, under [`ki-repo-backpack`](../ki-repo-backpack/SKILL.md)'s three-part hook model. The rubric does not yet check these rules, so AUDIT reads them by hand.

The skill is repo- and application-agnostic: it hard-codes no dotfiles content and assumes no particular managed applications. It names general-purpose format editors where a reusable default is justified; a repo's exact scripts and package choices stay local.

**Evidence base:** the standard was reverse-engineered from one real chezmoi repo (n=1). Treat the mechanical criteria as solid, since they check chezmoi's own documented behaviour, and the judgment criteria as provisional until more repos have been audited. No `exemplars.md` is bundled: add exemplars only after the patterns recur across independently reviewed chezmoi repositories.

## The standard at a glance

Each topic is a section of [the standard](references/standard-chezmoi-dotfiles.md):

- **Layout and naming (4.1)**: the prefix system and its fixed order, the `bin/` convention, `.chezmoiignore` negation, the `chezmoi doctor/status/managed/unmanaged` health checks.
- **Edit discipline (4.2)**: edit the source, never the rendered target; resolve paths with `chezmoi source-path` and `target-path`.
- **Shell configuration (4.3)**: rc files as thin loaders over numbered config files; idempotent, guarded paths and generated completions.
- **Script headers (4.4)**: a plain-English five-part header on every script.
- **`bin/` dispatcher (4.5)**: one entrypoint dispatching `{install|update|cleanup|backup}` across independent subsystem scripts.
- **App-mutated config (4.6)**: Pattern A, B or C by a decision rule, with format-preserving editors for writes.
- **Single-source, multi-target templating (4.7)**, **agent-instruction layering (4.8)**, **OS gotchas (4.9)**, **Git boundary (4.10)** and **repo-shape expectations (4.11)**.
- **Audit etiquette (ETIQ-J1)**: audit via skills, not hand-rolled shell; report the file, the problem and the options before any change.
- **MCP render path (BINDCHEZ)**: render data, the `mcp-servers-json` partial and a wired target, with render parity judged from a reviewed preview; [its own standard](references/standard-chezmoi-mcp-rendering.md).

## Operating modes

The universal **AUDIT · CONFORM · EDUCATE · REFRESH**.

### Mode HELP — orient without changing anything

Invoked as `help` / `-h` / `?`, explain the name, purpose, invocation, modes and off-ramps, take no action, and stop. With no mode, do the same, then, in an interactive session only, offer the mode choice and prompt for the target path it requires.

### Mode AUDIT — check a chezmoi repo against the standard

1. **Run the hosted rubric** — `ki repo audit --repo <repo-path> --skill ki-repo-dotfiles-chezmoi`. It checks the **[M]** criteria in [the rubric](references/rubric.md), among them a physical `.chezmoiignore`, template support when `.tmpl` files exist, `bin/` source-prefix conformance, physical Git lock-file hygiene, and a header on every script. The result also counts the unevaluated **[J]** criteria, which a reader must apply separately. Exit code is non-zero on any FAIL.
2. Apply the **judgment** (`[J]`) criteria in [the rubric](references/rubric.md): Pattern A/B correctness for a given app config, format-preserving editor selection and evidence for every surgical writer, reusable-guidance ownership and independence from personal files, shell-path and completion handling, plain-English script headers whose Runs and Created lines match the repository, `.chezmoiignore` negation intent, and whether audit-reporting etiquette was followed.
3. **The render path.** The host runs `ki-env-binding` first, as a declared dependency, for the canonical source and mcporter evidence; never fork or re-implement its criteria. The BINDCHEZ criteria then check this skill's render delta: the target is safely inspectable (`BINDCHEZ-1`), source structure is distinguished from rendered and applied state (`BINDCHEZ-2`), valid MCP render data exists (`BINDCHEZ-3`), the exact `mcp-servers-json` partial exists (`BINDCHEZ-4`), and at least one target template uses it (`BINDCHEZ-5`); those three apply where `mcp_render = true` declares rendering or render data, the partial or a target calling it is found, and are not applicable elsewhere. `CHEZMOI-0` warns on a key the skill's table does not document and on an `mcp_render` that is not a boolean. Judge whether separately authorised, secret-safe evidence establishes render parity (`BINDCHEZ-6`), and whether the standard, rubric, provenance and sibling boundaries remain coherent (`BINDCHEZ-7`). Their mechanical violations are WARN-level because the external render choice requires an operator decision.
4. **Hook registrations.** Read them against [the hook registration standard](references/standard-chezmoi-hook-registration.md): one partial for each hook or hook group, a backpack hook registered from its installed path, a Codex hook trusted by hash where Claude Code needs none, a disabled hook removed.
5. **Report** by location, criterion and fix; lead with FAIL findings, then judgment findings; present options and never silently fix. Report `ki-env-binding` findings under that skill.

### Mode CONFORM — bring a repo into house shape

1. `ki repo conform --repo <repo-path> --skill ki-repo-dotfiles-chezmoi` explicitly creates `.chezmoiignore` only when the path is absent. The host publishes one create-only proposal; an existing file, directory, or symlink is never replaced.
2. Everything else in the standard remains report-only: restructuring shell config, choosing Pattern A/B/C, selecting and proving a format-preserving editor, moving agent guidance between layers, renaming source files, deleting locks, and running chezmoi all require repository-specific intent.
3. **The render path** proposes no writes or commands. Run `ki-env-binding` CONFORM for the canonical source, never forked. Choose the repository's existing data pattern, template location and target set from the findings; they are external chezmoi policy decisions the rubric cannot infer safely. Edit the chosen MCP source, or a hook's data or registration partial, preview with `chezmoi diff`, then run `chezmoi apply`. The render path regenerates a surface from the source; it never blesses a hand-edited rendered config.
4. Re-audit until `ki repo audit --repo <repo-path> --skill ki-repo-dotfiles-chezmoi` is clean and the judgment criteria are satisfied.

### Mode EDUCATE — add the capability to a target repo

Run `ki repo educate --skill ki-repo-dotfiles-chezmoi --repo <target>` to explain the standard, the render contract and its mechanical footprint once the capability and its `ki-env-binding` dependency are declared. Repository activation stays with the KI CLI.

### Mode REFRESH — re-anchor the standard to its sources

**Precondition:** REFRESH edits this skill's own canonical files, which exist only in `ki-agent-backpack`. Invoked from an installed copy, it stops here and names the backpack as where to run it.

chezmoi's documented behaviour and the selected format editors' documented APIs are the authoritative tool-behaviour layer; the house conventions above them are this skill's own judgment, re-anchored as tools change and more repos are audited. Run on the cadence in [the sources list](references/sources.md), or when asked "is the chezmoi standard current". Re-anchor the render path too when the render contract changes (the `mcp-servers-json` template shape, the `.chezmoidata` wiring or `chezmoi apply` behaviour), when Claude Code's or Codex's hook settings shape changes, or when `ki-env-binding`'s contract moves.

1. **Read [the source list](references/sources.md)**, each source with its `last reviewed` date.
2. **Re-fetch each** (WebFetch; WebSearch if a host is blocked or returns non-200) and diff against [the standard](references/standard-chezmoi-dotfiles.md): changed naming or templating behaviour, a new `run_onchange_` capability, a changed format-editor preservation contract, or a pattern the standard has not captured.
3. **Propose a diff** to the standard and rubric; confirm before writing.
4. **Update [the source list](references/sources.md)**: bump each `last reviewed` date and refresh the Last review block.

## Out of scope, with natural homes

- **A repo's own personal tool choices** (its managed dotfiles, bin scripts, Homebrew taps, MCP/app server list) stay in that repo's own guidance files; this skill only generalises.
- **Generic repo shape** (README, LICENSE, `.gitignore`, GitHub settings) belongs to `ki-repo`; this skill adds only the chezmoi files (`.chezmoiignore`, `.chezmoidata/`, `.chezmoitemplates/`).
- **Markdown and TOML authoring style** belongs to [`ki-authoring`](../../keystone/ki-authoring/SKILL.md).
- **The portable MCP source**, its client tokens, mcporter comparison and each runtime's native surfaces belong to `ki-env-binding`, which is renderer-neutral by design so that no surface audit couples to one renderer; this skill adds only the chezmoi render contract over it. [The MCP rendering standard](references/standard-chezmoi-mcp-rendering.md#41-what-each-layer-owns) sets what each layer owns. A setup with no chezmoi runs `ki-env-binding` alone.
- **Hook payloads** and the three-part hook model belong to `ki-repo-backpack`; this skill registers them.
- **A single MCP server's own code** and the cross-surface-enablement design record belong to [`ki-repo-mcp`](../ki-repo-mcp/SKILL.md).
