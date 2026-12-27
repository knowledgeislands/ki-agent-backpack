---
ki-document-type: sources@2026-11-24T04:52:17Z
ki-revised: 2026-12-27T09:47:48Z
ki-refresh: external-spec · quarterly
---

# Sources — where the chezmoi dotfiles standard comes from

## Contents

- [1. Introduction](#1-introduction)
- [2. Outside sources](#2-outside-sources)
  - [2.1 Authoritative](#21-authoritative)
    - [2.1.1 chezmoi.io](#211-chezmoiio)
    - [2.1.2 Format tooling](#212-format-tooling)
    - [2.1.3 House convention](#213-house-convention)
    - [2.1.4 Direct observation](#214-direct-observation)
    - [2.1.5 Render path and hook registration](#215-render-path-and-hook-registration)
- [3. Last review](#3-last-review)

## 1. Introduction

The sources behind [the standard](standard-chezmoi-dotfiles.md), the [chezmoi MCP rendering standard](standard-chezmoi-mcp-rendering.md), the [chezmoi hook registration standard](standard-chezmoi-hook-registration.md), [the generated rubric](rubric.md) and its [rubric catalogue](../scripts/rubric/items/index.ts). Mode REFRESH re-fetches each source, diffs it against the standard and catalogue, bumps the `last reviewed` dates and refreshes the Last review block.

Three kinds of claim carry different confidence:

- **Tool-behaviour claims** (chezmoi behaviour and format-editor APIs) rest on the tools' official documentation: authoritative for the documented capability, not a guarantee that every real input round-trips byte-for-byte.
- **House-convention claims** (the shell-loader and bin/env dispatcher patterns, the Pattern A/B decision rule, editor selection and verification policy, single-source multi-target templating, the agent-instruction layering split, audit-reporting etiquette) come from a **single anonymized case-study repo** (n=1), not a corpus as [`ki-repo`](../../../keystone/ki-repo/SKILL.md)'s standard was. Treat every `[J]` criterion in the rubric as provisional until more repos are audited and the pattern is confirmed to generalise.
- **Render-path and hook-registration claims** rest on the house's own skills and the chezmoi source, listed in [2.1.5](#215-render-path-and-hook-registration). They track no external spec on a clock: they are re-anchored when the chezmoi render contract changes (the `mcp-servers-json` template shape, the `.chezmoidata` wiring, or the `chezmoi apply` behaviour), or when `ki-env-binding`'s contract moves.
- **Directly observed claims** (that `chezmoi apply` replaces a target rather than editing it in place) rest on one measurement on one chezmoi version and platform, because the behaviour is undocumented. They are load-bearing for diagnosis, not correctness, and REFRESH re-measures them rather than re-fetching a page.

[Back to contents](#contents)

## 2. Outside sources

### 2.1 Authoritative

Tool documentation, then the case study and measurements, each at the confidence the Introduction gives it.

#### 2.1.1 chezmoi.io

| Source | Governs | Last reviewed |
| --- | --- | --- |
| [Reference: source state attributes][attributes] | the `dot_`/`executable_`/`private_`/`.tmpl` naming-prefix system and the fixed prefix order | 2026-11-23 |
| [Reference: `.chezmoiignore`][chezmoiignore] | ignore-file syntax, including negation-through-ignored-parents | 2026-11-23 |
| [User guide: use scripts to perform actions][scripts] | `run_onchange_` script semantics — when chezmoi re-runs a script | 2026-11-23 |
| [Reference: templating][templating] | `.chezmoidata`/`.chezmoitemplates`, Go-template rendering, and the template, data and partial semantics the render path rests on | 2026-11-23 |
| [User guide: usage FAQ][apply] | the explicit preview and apply distinction | 2026-11-23 |
| [CLI: `chezmoi doctor`][doctor] | built-in diagnostics | 2026-11-23 |
| [CLI: `chezmoi status` / `managed` / `unmanaged`][status] | drift-checking commands | 2026-11-23 |
| [CLI: `source-path` / `target-path`][source-path] | resolving between source and target paths | 2026-11-23 |

[attributes]: https://www.chezmoi.io/reference/source-state-attributes/
[chezmoiignore]: https://www.chezmoi.io/reference/special-files/chezmoiignore/
[scripts]: https://www.chezmoi.io/user-guide/use-scripts-to-perform-actions/
[templating]: https://www.chezmoi.io/user-guide/templating/
[doctor]: https://www.chezmoi.io/reference/commands/doctor/
[status]: https://www.chezmoi.io/reference/commands/status/
[source-path]: https://www.chezmoi.io/reference/commands/source-path/
[apply]: https://www.chezmoi.io/user-guide/frequently-asked-questions/usage/

[Back to contents](#contents)

#### 2.1.2 Format tooling

| Source | Governs | Last reviewed |
| --- | --- | --- |
| [TOMLKit README and limitations][tomlkit] | style-preserving TOML document model and its known ordering limitation | 2026-11-23 |
| [ruamel.yaml round-trip details][ruamel-round-trip] | comment, anchor, merge, and blank-line preservation in the round-trip API | 2026-11-23 |
| [ruamel.yaml indentation details][ruamel-indentation] | normalization limits for inconsistently indented YAML | 2026-11-23 |
| [Microsoft `jsonc-parser` utilities][jsonc-parser] | localized path edits, missing-property creation, and applying text edits | 2026-11-23 |
| [uv: running a script with dependencies][uv-script-dependencies] | `uv run --with` and `--no-project` dependency execution | 2026-11-23 |

[tomlkit]: https://github.com/python-poetry/tomlkit
[ruamel-round-trip]: https://yaml.dev/doc/ruamel.yaml/detail/#Round_trip_including_comments
[ruamel-indentation]: https://yaml.dev/doc/ruamel.yaml/detail/#Inconsistently_indented_YAML
[jsonc-parser]: https://github.com/microsoft/node-jsonc-parser#utilities
[uv-script-dependencies]: https://docs.astral.sh/uv/guides/scripts/#running-a-script-with-dependencies

[Back to contents](#contents)

#### 2.1.3 House convention

The n=1 case study, not chezmoi.io-sourced.

| Source                                                          | Governs                   | Last reviewed |
| --------------------------------------------------------------- | ------------------------- | ------------- |
| One anonymized personal chezmoi dotfiles repo, audited directly | House patterns†           | 2026-11-23    |
| A surgical TOML patch in the same repo, reviewed directly       | Config-editing heuristic‡ | 2026-11-23    |
| The owner's agreed script-header shape, applied across the same repo | Script headers‖ | 2026-11-23 |

† Shell-loader and bin/env dispatcher patterns; Pattern A/B decision rule; single-source multi-target templating; agent-instruction layering; audit etiquette.

‡ Editor selection, missing-key handling, preservation fixtures, and idempotence.

‖ The house's five-part script header; HEADER-1 found every one of the source's 44 scripts in scope carrying it on 7 November 2026.

[Back to contents](#contents)

#### 2.1.4 Direct observation

Measured, not documented.

| Source                                                    | Governs                      | Last reviewed |
| --------------------------------------------------------- | ---------------------------- | ------------- |
| Inode comparison across a forced `chezmoi apply`, v2.74.1 | Apply-replaces-target claim§ | 2026-11-15    |
| `rg -a` / `nm -a` over one shipped GUI application binary | Config-surface discovery¶    | 2026-11-15    |

§ That `chezmoi apply` replaces a target rather than editing it in place, and the consequence for an application watching its own config file. Measured on one target on macOS; chezmoi.io does not document the write mechanism, so re-measure before relying on it for another platform or a materially newer chezmoi.

¶ Reading an application's own configuration surface — setting names, help text, and the defaults block — out of its shipped executable when vendor documentation does not cover it. Derived from one case (a Rust/`gpui` application on macOS, n=1); the technique's yield depends on the binary retaining readable strings and symbols, so treat a stripped or heavily optimized binary as a negative result rather than evidence the setting does not exist.

[Back to contents](#contents)

#### 2.1.5 Render path and hook registration

The house's own skills and source behind the [MCP rendering](standard-chezmoi-mcp-rendering.md) and [hook registration](standard-chezmoi-hook-registration.md) standards.

| Source | Governs | Last reviewed |
| --- | --- | --- |
| BIND — [`ki-env-binding`](../../../environment/ki-env-binding/SKILL.md) skill | The renderer-neutral surface audit the render path composes (surfaces agree with the single source) | 2026-11-23 |
| HOOKS — the backpack's `hooks/README.md` payload table and [`ki-repo-backpack`](../../ki-repo-backpack/SKILL.md)'s three-part hook model | The payloads this skill registers, each hook's runtime, event, matcher and timeout | 2026-11-23 |
| PARTIALS — the chezmoi source's `.chezmoitemplates/*-hook-registrations-json`, their `.chezmoidata` hook entries and the Claude Code and Codex settings targets | The registration shape the hook standard describes, the Cairn presence and Headroom outside hooks among them | 2026-12-02 |
| SRC — `~/.config/ki/mcp-servers.yaml` (canonical) + either `.chezmoidata/*mcp*` (data-merge pattern) or a plain managed source file applied verbatim to the canonical path (managed-source pattern) | The single source and the chezmoi data the render path reads | 2026-11-23 |
| [ADR-KI-HARNESS-SKILLS-004](../../../../docs/decisions/ADR-KI-HARNESS-SKILLS-004-skills-must-be-valid-standalone.md) | Skills valid standalone: composition is declared in `ki-depends-on`, and a backend-specific variant of a concern is a composition skill that depends on the universal concern and the backend mechanism and adds only the backend delta, never a fork of the shared modes and never a config flag in the universal skill. It names the chezmoi render path as its first instance, `ki-env-binding-chezmoi`, depending on `ki-env-binding` and `ki-repo-dotfiles-chezmoi` | 2026-12-27 |

[Back to contents](#contents)

## 3. Last review

23 November 2026: every documentation source and the case-study repository were re-read. The measured claims were not re-measured, since the installed chezmoi is still v2.74.1, the version measured. The chezmoi.io pages read as the standard says, releases up to v2.74.2 change no rule here, and the loader, `bin/`, templating and layering patterns stand. All 46 scripts in HEADER-1's scope carry the five-part header. HEADER-1 also covers `modify_` sources (§4.4 of the standard), and the five fragment bindings in the case-study repository carry the header too.

The render path and hook registration sources stand as reviewed on 23 November 2026. chezmoi's releases up to 2.74.2, with 2.74.1 installed, touch no `.chezmoitemplates` partial, `.chezmoidata` merging or the `diff`-then-`apply` split, so the templating and usage pages say what the standards rest on. The chezmoi source uses the data-merge pattern, with `KI_MCP_SOURCE` set to the `.chezmoidata` file as the rendering standard's explicit binding allows, and its client tokens and hook partials match `ki-env-binding`'s four tokens and the backpack's payload table. The hook standard covers the outside hooks the partials register, the Cairn presence hook (`presence-hook-registrations-json`, `presenceHook` data) and Headroom's (`headroom-hook-registrations-json`, `headroomHook` data), both Claude Code only, under its rules 1, 4 and 6.

**Watching:**

- **Case-study breadth** — a second and third chezmoi repository audited against the skill, to confirm or narrow every `[J]` criterion; and the measured claims on another platform or a materially newer chezmoi.
- **Render-template shape** — the `mcp-servers-json` partial and the target `.tmpl` files it feeds. Re-anchor when chezmoi's templating contract or the per-surface `mcpServers` config shape changes.
- **Source location** — the canonical XDG home, a `.chezmoidata/*mcp*` render input, or a managed-source-file pattern, the two repository shapes the standard recognises. Re-anchor if the resolution order in `ki-env-binding` moves, or if a third source shape emerges.
- **Composed sibling** — if `ki-env-binding`'s recognised surfaces/`clients` tokens change, confirm the render criteria still sit cleanly on top rather than duplicating a `ki-env-binding` criterion.

[Back to contents](#contents)
