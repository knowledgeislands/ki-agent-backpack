---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-27T09:47:48Z
ki-status: in force
---

# Chezmoi MCP rendering standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 What each layer owns](#41-what-each-layer-owns)
  - [4.2 The render contract](#42-the-render-contract)
  - [4.3 External policy](#43-external-policy)
  - [4.4 Invariants](#44-invariants)

## 1. Introduction

The normative standard behind [the generated rubric](rubric.md); the sources behind it are in [the sources file](sources.md). It governs one thing only: **rendering the canonical MCP single source through chezmoi**. MCP servers are declared once, in one canonical source, and chezmoi generates from it the configuration files that clients read; a hand-written copy drifts from the source (4.4).

The render path sits on two others, [the chezmoi dotfiles standard](standard-chezmoi-dotfiles.md) beside it in this skill and the [`ki-env-binding`](../../../environment/ki-env-binding/SKILL.md) skill it depends on, and adds only the renderer-specific part: the link from the render data, through the partial and a target template, to the reviewed apply. It does not import or re-implement either.

[Back to contents](#contents)

## 2. Scope

Rendering the canonical MCP source through chezmoi.

### 2.1 In scope

- The connection between MCP render data, the `mcp-servers-json` partial, target templates and the reviewed `chezmoi apply` result.
- The two supported data patterns and the evidence the rubric reads.

[Back to contents](#contents)

### 2.2 Out of scope

- The portable MCP source, its client tokens and mcporter comparison: `ki-env-binding`; native vendor surfaces: its runtime references.
- Generic chezmoi repository shape, naming, templating, apply and reverse-merge: [the chezmoi dotfiles standard](standard-chezmoi-dotfiles.md).
- Choosing a data pattern, a partial location or target surfaces, and running `chezmoi apply`: the repository's own policy.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Data-merge pattern** | MCP render data held as one YAML input in `.chezmoidata/`, merged into template data by chezmoi. **Standard:** this one, [4.2](#42-the-render-contract) |
| **Managed-source pattern** | A plain, non-templated `mcp-servers.yaml` applied to the canonical XDG path and read from the chezmoi source tree by the render partial. **Standard:** this one, [4.2](#42-the-render-contract) |
| **`mcp_render`** | The boolean key in `[skills.ki-repo-dotfiles-chezmoi]` by which a repository declares that it renders MCP servers through chezmoi. **Standard:** this one, [4.4](#44-invariants) |
| **Render partial** | The sole `.chezmoitemplates/mcp-servers-json` template, which expands client-targeted data into a surface's `mcpServers` representation. **Standard:** this one, [4.2](#42-the-render-contract) |

[Back to contents](#contents)

## 4. Rules

What each layer owns, the render contract, what stays external policy, and the invariants.

### 4.1 What each layer owns

- **`ki-env-binding`** owns the portable MCP source, its client tokens, and mcporter comparison. Its runtime references own native vendor surface comparison.
- **[The chezmoi dotfiles standard](standard-chezmoi-dotfiles.md)** governs generic chezmoi repository shape, naming, templating, apply, and reverse-merge practices. It has no MCP-specific policy.
- **This standard**, the render path of `ki-repo-dotfiles-chezmoi`, owns the connection between MCP render data, the `mcp-servers-json` partial, target templates, and the reviewed `chezmoi apply` result.

Findings remain under their owning skill, and under their owning rubric family within this skill.

[Back to contents](#contents)

### 4.2 The render contract

1. **The source repository is inspectable.** Rubric evidence comes only from a physical repository directory and physical files within it. Symlinked or non-regular evidence is reported and not traversed.
2. **MCP render data is present and valid.** The repository uses one of two supported patterns:
   - **Data-merge pattern:** `.chezmoidata/` contains one MCP YAML input with the portable canonical schema, merged into template data by chezmoi.
   - **Managed-source pattern:** a plain, non-templated `mcp-servers.yaml` is applied to the canonical XDG path and read from the chezmoi source tree by the render partial.
3. **The render partial exists.** The sole `.chezmoitemplates/mcp-servers-json` partial (optionally suffixed `.tmpl`) expands client-targeted data into a surface's `mcpServers` representation. It renders an entry carrying a `rigs:` list only where the list names the rendering rig, and fails where the calling target gives no host name.
4. **At least one target is wired.** A physical target `.tmpl` calls the chosen partial by its exact name with `template`, or includes the selected managed source; substrings and comments do not count, because a mention of the name does not show that the target renders from the partial.
5. **Render, apply, activation, and health remain separate.** `chezmoi diff` is reviewed before `chezmoi apply`, but source structure cannot claim a render, applied target, client activation, or runtime health. Those require separately authorised, secret-safe evidence.

[Back to contents](#contents)

### 4.3 External policy

Both data patterns are valid. Choosing between them, selecting a partial location, deciding which targets to render, and executing `chezmoi apply` are external repository policy. The rubric reports the available evidence and missing links but deliberately proposes no files or commands.

When the data-merge pattern is used, the render must also produce the canonical source consumed by `ki-env-binding`, or the operator must bind that audit to the intended source explicitly. A private `.chezmoidata` input is not itself a second canonical source.

[Back to contents](#contents)

### 4.4 Invariants

- **Composition stays explicit.** `ki-env-binding` runs first, as this skill's declared dependency, then the chezmoi dotfiles criteria and the render criteria; the BINDCHEZ criteria check only the renderer-specific delta.
- **The render criteria apply wherever rendering is declared or found.** A repository that renders MCP servers declares it with `mcp_render = true` in `[skills.ki-repo-dotfiles-chezmoi]`, a fixed boolean key and never a subtable, under [`ki-repo`](../../../keystone/ki-repo/SKILL.md)'s configuration standard; `false` is the default. The declaration keeps the data, partial and wiring criteria in force when every piece of render evidence is missing. Without it, any one of MCP render data, the render partial or a target template that calls `template "mcp-servers-json"` brings all three into force, so a partial a target calls but the repository lacks is reported as missing. Only where none of these holds are the three not applicable.
- **Edits flow through the selected source.** A hand-written rendered surface is drift; CONFORM changes the source or template and then applies chezmoi.
- **External choices remain report-only.** The skill does not infer a data pattern, author a template, choose target surfaces, or launch chezmoi.
- **Renderer scope stays local.** A non-chezmoi setup uses `ki-env-binding` with another renderer and does not install this skill. Do not invent a renderer skill for every vendor/client combination.

[Back to contents](#contents)
