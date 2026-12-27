---
ki-document-type: rubric@2026-11-17T00:55:00Z
---

<!-- GENERATED FILE: produced by `ki dev skill rubric`. Do not hand-edit; edit scripts/rubric/items/, then rerun `ki dev skill rubric <skill> --write`. -->

# Generated rubric — Knowledge Islands chezmoi dotfiles management

> **Generated publication.** The TypeScript rubric items under `scripts/rubric/items/` are canonical. Edit those definitions, then rerun `ki dev skill rubric ki-repo-dotfiles-chezmoi --write`.

Line-by-line criteria for auditing ki-repo-dotfiles-chezmoi. Classifications are derived from item aspects: **[M]** mechanical, **[J]** judgment, **[M + J]** hybrid, and **[M-heuristic + J]** hybrid with heuristic mechanical evidence. Sources are cited as declared by each canonical item.

## Contents

- [CHEZMOI — Chezmoi repository shape](#chezmoi--chezmoi-repository-shape)
- [BIN — Bin source naming](#bin--bin-source-naming)
- [GIT — Git hygiene](#git--git-hygiene)
- [HEADER — Script headers](#header--script-headers)
- [PATTERN — App-mutated configuration](#pattern--app-mutated-configuration)
- [CONFIG — Configuration editing](#config--configuration-editing)
- [LAYER — Instruction layering](#layer--instruction-layering)
- [SHELL — Shell paths and completions](#shell--shell-paths-and-completions)
- [ETIQ — Audit etiquette](#etiq--audit-etiquette)
- [SYNC — Standard synchronisation](#sync--standard-synchronisation)
- [BINDCHEZ — Chezmoi binding render path](#bindchez--chezmoi-binding-render-path)
- [RUBRIC — Generated rubric publication](#rubric--generated-rubric-publication)

## CHEZMOI — Chezmoi repository shape

→ [standard](standard-chezmoi-dotfiles.md)

Required repository-shape files and template support.

- **CHEZMOI-0 [M] — Repository declaration** — Only a physical `[skills.ki-repo-dotfiles-chezmoi]` declaration selects this optional standard; detected chezmoi shape is coverage evidence for ki-repo. The table carries only documented keys, and `mcp_render` is a boolean. (standard-chezmoi-dotfiles.md)
  - _Remediation:_ diagnostic — Declare the selected standard through the repository configuration owner, and keep its table to documented keys.
- **CHEZMOI-1 [M] — Managed ignore file** — A physical `.chezmoiignore` exists at the repository root. (standard-chezmoi-dotfiles.md)
  - _Remediation:_ automatic
- **CHEZMOI-2 [M] — Template support directory** — When `*.tmpl` files exist, a physical `.chezmoidata/` or `.chezmoitemplates/` also exists. (standard-chezmoi-dotfiles.md)
  - _Remediation:_ diagnostic — Add the appropriate physical template-support directory after confirming which data or template responsibility the repository needs.
- **CHEZMOI-J1 [J] — Chezmoiignore negation intent** — A `.chezmoiignore` negation is deliberate and documented rather than accidentally broad. (standard-chezmoi-dotfiles.md)
  - _Evidence scope:_ Every `.chezmoiignore` negation and the broad ignore it overrides.
  - _Review prompt:_ Are `.chezmoiignore` negations deliberate, documented exceptions to broad ignores?
  - _Outcomes:_ conforming; documentation required; negation revision required
  - _Conforming guidance:_ Document the intentional exception beside the negation, narrow or remove accidental patterns, and preserve only the intended managed path.

## BIN — Bin source naming

→ [standard](standard-chezmoi-dotfiles.md)

Chezmoi source-attribute naming for direct bin files.

- **BIN-1 [M] — Bin source-attribute prefix** — Every direct physical file in `bin/` carries a recognised chezmoi source-attribute prefix. (standard-chezmoi-dotfiles.md)
  - _Remediation:_ diagnostic — Choose and apply the recognised source-attribute prefix that expresses the file’s intended chezmoi behaviour.

## GIT — Git hygiene

→ [standard](standard-chezmoi-dotfiles.md)

Stray lock files that block Git operations, and what the commit gate runs.

- **GIT-1 [M] — Git lock hygiene** — No stray physical `.git/*.lock` files remain in the repository. (standard-chezmoi-dotfiles.md)
  - _Remediation:_ diagnostic — Inspect the lock’s owning process and repository boundary, then use the governed stale-lock recovery procedure; do not remove it blindly.
- **GIT-2 [M] — No commit gate** — The source declares no commit gate: no `.githooks/` path is committed and no `core.hooksPath` is bound. Its gate is the manual one its `AGENTS.md` names, and `ki-repo` HOOK-1 to HOOK-4 are not applicable. (standard-chezmoi-dotfiles.md)
  - _Remediation:_ diagnostic — Remove `.githooks/`, run `git config --unset core.hooksPath`, and keep the check commands in the AGENTS.md manual gate.

## HEADER — Script headers

→ [standard](standard-chezmoi-dotfiles.md)

The plain-English header comment each script opens with.

- **HEADER-1 [M] — Script header present** — Every script in scope opens, after its shebang, with a header comment carrying a `<name> - <purpose>` first line, a description and a `Runs:` line, and no `Created:` line. (standard-chezmoi-dotfiles.md#44-script-headers)
  - _Remediation:_ diagnostic — Add the missing header parts in plain English and delete any `Created:` line; change nothing but comments.
- **HEADER-J1 [J] — Script header in plain English** — Each header explains in plain English what the script is for, why it matters and what it touches; Runs names what actually runs it, and no line records when or in which work the script was made. (standard-chezmoi-dotfiles.md#44-script-headers)
  - _Evidence scope:_ Every script header in scope, with the callers of each script.
  - _Review prompt:_ Could a non-technical reader learn from each header the goal, why it matters and what it changes; does Runs name the real caller, and is the header free of a `Created:` line or a work or decision tag, which Git history holds?
  - _Outcomes:_ conforming; header revision required
  - _Conforming guidance:_ Rewrite the first line and description in plain English, keeping a good existing explanation below as notes; trace callers before writing `by hand`; delete a `Created:` line or a work or decision tag.

## PATTERN — App-mutated configuration

→ [standard](standard-chezmoi-dotfiles.md)

Judgment criteria for Pattern A, Pattern B, and Pattern C selection.

- **PATTERN-J1 [J] — App-mutated config pattern choice** — Pattern A, Pattern B, or Pattern C is chosen correctly for each app-mutated configuration file. (standard-chezmoi-dotfiles.md)
  - _Evidence scope:_ Each app-mutated configuration file and its selected Pattern A, B, or C ownership model.
  - _Review prompt:_ For each app-mutated configuration file, does the selected pattern match its template ownership, required native lifecycle visibility, and app-owned scope?
  - _Outcomes:_ conforming; pattern revision required; ownership decision required
  - _Conforming guidance:_ Select the pattern that matches the file’s template ownership, native lifecycle visibility, and app-owned scope, then document the ownership boundary.
- **PATTERN-J2 [J] — Native fragment-binding boundary** — Every Pattern C binding declares its ownership, removal, and adoption boundaries without importing secrets or undeclared application state. (standard-chezmoi-dotfiles.md)
  - _Evidence scope:_ Every Pattern C native fragment binding and its canonical source, target, selector, and lifecycle policy.
  - _Review prompt:_ Does every native fragment binding state its canonical source, target, selector, ownership and removal policy, and explicit safe-adoption boundary?
  - _Outcomes:_ conforming; binding declaration required; adoption boundary revision required
  - _Conforming guidance:_ Declare the canonical source, target, selector, ownership, removal policy, and safe-adoption boundary without importing secrets or undeclared application state.

## CONFIG — Configuration editing

→ [standard](standard-chezmoi-dotfiles.md)

Judgment criteria for format-preserving Pattern A and Pattern C editors.

- **CONFIG-J1 [J] — Format-preserving editor selection** — Every Pattern A or Pattern C writer uses an appropriate format-preserving edit API with safe absent-file and invalid-input behaviour. (standard-chezmoi-dotfiles.md)
  - _Evidence scope:_ Every Pattern A or Pattern C writer and the files it edits.
  - _Review prompt:_ Do Pattern A and Pattern C writers use a format-appropriate edit API, define absent-file and path behaviour, fail closed, and demonstrate syntax preservation and idempotence?
  - _Outcomes:_ conforming; writer revision required; test evidence required
  - _Conforming guidance:_ Use a format-preserving API, define safe absent-file and path behaviour, fail closed, and add evidence for syntax preservation and idempotence.

## LAYER — Instruction layering

→ [standard](standard-chezmoi-dotfiles.md)

Judgment criteria for skill, repository, user, and memory guidance.

- **LAYER-J1 [J] — Agent-instruction layering** — Reusable doctrine belongs in skills; repository and personal guidance use their own layers. (standard-chezmoi-dotfiles.md)
  - _Evidence scope:_ Managed agent guidance, its reusable-skill or repository or personal audience, and available portability evidence.
  - _Review prompt:_ Is reusable doctrine owned by a skill, shared repository guidance in root AGENTS.md, and personal runtime guidance free of hidden skill prerequisites?
  - _Outcomes:_ conforming; relocation required; scope decision required
  - _Conforming guidance:_ Move guidance to its skill, repository, or personal owner; remove duplicates and report when unavailable personal evidence prevents a portability conclusion.

## SHELL — Shell paths and completions

→ [standard](standard-chezmoi-dotfiles.md)

Judgment criteria for executable, manual, and completion-path handling.

- **SHELL-J1 [J] — Shell paths and completions** — Shell paths are intentional, idempotent, and optional-tool-safe; tracked completions are regenerated from their owning CLIs. (standard-chezmoi-dotfiles.md)
  - _Evidence scope:_ Every PATH, MANPATH, completion-path entry, optional integration, and tracked completion.
  - _Review prompt:_ Are PATH, MANPATH, and completion search-path entries idempotent and ordered as documented; are optional integrations guarded; and do tracked completions come from repeatable upstream CLI generators?
  - _Outcomes:_ conforming; shell configuration revision required; generator evidence required
  - _Conforming guidance:_ Make paths idempotent and ordered, guard optional integrations, and regenerate tracked completions through their documented upstream CLI generator.

## ETIQ — Audit etiquette

→ [standard](standard-chezmoi-dotfiles.md)

Judgment criteria for reporting before change.

- **ETIQ-J1 [J] — Audit etiquette** — Audits report a file, concise problem, and options before any change is applied. (standard-chezmoi-dotfiles.md)
  - _Evidence scope:_ Each audit finding and any subsequent proposed or applied change.
  - _Review prompt:_ Were findings reported with a file, concise problem statement, and options before a change was applied?
  - _Outcomes:_ conforming; reporting correction required; change deferral required
  - _Conforming guidance:_ Report the affected file, concise problem, and available options before proposing or applying a change; defer action where that evidence is absent.

## SYNC — Standard synchronisation

→ [standard](standard-chezmoi-dotfiles.md)

Judgment criteria for keeping the standard and implementation aligned.

- **SYNC-1 [J] — Standard and rubric synchronisation** — The standard, structured rubric, and mechanical behaviour remain aligned when the standard changes. (standard-chezmoi-dotfiles.md)
  - _Evidence scope:_ The chezmoi standard, structured rubric items, generated publication, tests, and mechanical behaviour.
  - _Review prompt:_ Do the standard, structured rubric items, and mechanical behaviour still agree?
  - _Outcomes:_ conforming; synchronisation required; standard review required
  - _Conforming guidance:_ Update the affected standard, item, test, and generated publication together, or record the unresolved standard-review question.

## BINDCHEZ — Chezmoi binding render path

→ [standard](standard-chezmoi-mcp-rendering.md)

The renderer-specific delta connecting MCP source data, a chezmoi partial, and rendered surface targets.

- **BINDCHEZ-1 [M] — Chezmoi source repository is inspectable** — The explicitly targeted chezmoi source repository is a physical directory that can supply render evidence. (standard-chezmoi-mcp-rendering.md)
  - _Remediation:_ diagnostic — Select a safe chezmoi source repository or remove unsafe evidence before re-running the audit.
- **BINDCHEZ-2 [M] — Render state is distinct from source structure** — Structure evidence does not claim a rendered target, applied state, activation, or runtime health. (standard-chezmoi-mcp-rendering.md)
  - _Remediation:_ diagnostic — Use authorised, secret-safe renderer evidence for render parity; configuration structure alone cannot prove it.
- **BINDCHEZ-3 [M] — MCP source data is present** — The chezmoi repository carries MCP source data through either supported, explicitly chosen render pattern. (standard-chezmoi-mcp-rendering.md)
  - _Remediation:_ diagnostic — Add or correct the explicitly chosen MCP data pattern through the repository owner.
- **BINDCHEZ-4 [M] — Render template is present** — An mcp-servers-json render template partial exists in the chezmoi source repository. (standard-chezmoi-mcp-rendering.md)
  - _Remediation:_ diagnostic — Add or correct the render partial through the repository owner.
- **BINDCHEZ-5 [M] — Render template is wired** — At least one surface target template references the mcp-servers-json partial. (standard-chezmoi-mcp-rendering.md)
  - _Remediation:_ diagnostic — Wire the render partial into an intended surface target through the repository owner.
- **BINDCHEZ-6 [J] — Render parity** — A previewed chezmoi apply reproduces the surfaces that ki-env-binding audits. (standard-chezmoi-mcp-rendering.md)
  - _Evidence scope:_ The reviewed chezmoi preview and the intended renderer-neutral surface state.
  - _Review prompt:_ Does a reviewed chezmoi diff reproduce exactly the intended renderer-neutral surface state?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Revise the source data or templates through the responsible owner, record a named gap, or record an explicit justified exclusion.
- **BINDCHEZ-7 [J] — Contract coherence** — The render standard, structured rubric, provenance, and sibling ownership boundaries remain coherent. (standard-chezmoi-mcp-rendering.md)
  - _Evidence scope:_ The render standard, structured rubric, source list, and sibling composition instructions.
  - _Review prompt:_ Do the standard, rubric, sources, and composition instructions describe the same render contract without duplicating sibling policy?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Reconcile the authoritative documents with their owners, record a named gap, or record an explicit justified exclusion.

## RUBRIC — Generated rubric publication

→ [standard](../../../keystone/ki-skills/references/standard-rubric-authoring.md)

The tracked readable rubric is the exact publication of the structured catalogue.

- **RUBRIC-1 [M] — structured catalogue publication is exact** — A structured catalogue tracks `references/rubric.md` as its exact generated publication. The host supplies only validated publication evidence: a missing or differing file is a FAIL; during CONFORM this item requests the host-owned derived write without choosing its path or bytes. (../../../keystone/ki-skills/references/standard-rubric-authoring.md#414-generated-rubric-publication)
  - _Remediation:_ automatic
