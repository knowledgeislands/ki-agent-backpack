---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-16T08:00:00Z
ki-status: in force
---

# Rubric authoring standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Normative language](#41-normative-language)
  - [4.2 The knowledge chain](#42-the-knowledge-chain)
  - [4.3 Target layout](#43-target-layout)
  - [4.4 Reviewing structural consistency](#44-reviewing-structural-consistency)
  - [4.5 Rubric families and items](#45-rubric-families-and-items)
  - [4.6 Maintaining a rubric](#46-maintaining-a-rubric)
  - [4.7 Target type shape](#47-target-type-shape)
  - [4.8 Rubric execution and phasing](#48-rubric-execution-and-phasing)
  - [4.9 Generated publication and optional projections](#49-generated-publication-and-optional-projections)
  - [4.10 Context and evidence](#410-context-and-evidence)
  - [4.11 Host and session boundary](#411-host-and-session-boundary)
  - [4.12 Educate boundary](#412-educate-boundary)
  - [4.13 Host findings and reporting](#413-host-findings-and-reporting)
  - [4.14 Generated rubric publication](#414-generated-rubric-publication)
  - [4.15 Verification](#415-verification)
  - [4.16 Review boundary](#416-review-boundary)
  - [4.17 Implementation units](#417-implementation-units)
  - [4.18 Rollout checklist](#418-rollout-checklist)
- [5. Reference](#5-reference)
  - [5.1 The target layout](#51-the-target-layout)
  - [5.2 The rubric item and execution types](#52-the-rubric-item-and-execution-types)
  - [5.3 The outcome types](#53-the-outcome-types)
  - [5.4 The family and definition types](#54-the-family-and-definition-types)

## 1. Introduction

A governance skill says what good looks like in a standard, and then needs a way to check it. This standard is the target model for turning that standard into a rubric that a machine can run: a structured catalogue of criteria, each with a stable code, that the `ki` host loads, audits against and, where it is safe, conforms. The aim is that a skill's author writes only the rules and the evidence for them, while everything generic, such as running the checks in order, turning outcomes into findings, reporting progress and publishing changes safely, belongs to the host and is written once.

`ki-skills` proves the model as the self-governing root of the governance-skill system. Later skills adopt it one at a time, rather than each inventing its own checker architecture, so this standard is focused on the what, how and why, not the how-to-build. The rules follow the knowledge chain from sources to findings, then the layout, the parts of a rubric and their types, how a rubric runs, how a skill and the host divide the work, and how a skill is verified and rolled out. The exact layout tree and the TypeScript types are in [section 5](#5-reference).

Use this guide when creating or refactoring a governance skill's rubric implementation. The sources behind these rules are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

How a governance skill's standard becomes a structured, executable rubric hosted by `ki`.

### 2.1 In scope

- The knowledge chain from sources to host-owned findings, and the target layout.
- Rubric families and items, their maintenance, and the shared type shape.
- Execution and phasing, context and evidence, and the host and session boundary.
- The generated `rubric.md` publication and any optional projection.
- The EDUCATE boundary, host findings and reporting, verification, review, implementation units and rollout.

[Back to contents](#contents)

### 2.2 Out of scope

- What a good skill looks like: [the Agent Skills standard](standard-agent-skills.md) and [the Knowledge Islands skill standard](standard-knowledge-islands.md).
- The generic host runtime, its contract and its tests: `tools-ki`.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Rubric family** | A group of criteria assessing one coherent concern, such as `NAME`, exported as one complete `RubricFamily`. **Standard:** this one, [4.5](#45-rubric-families-and-items) |
| **Rubric item** | One criterion with a stable code, title, description, sources, and a mechanical aspect, a judgment aspect, or both. **Standard:** this one, [4.5](#45-rubric-families-and-items) |
| **Remediation class** | What the host may do after a mechanical violation: `automatic`, `diagnostic` or `guarded`. **Standard:** this one, [4.7](#47-target-type-shape) |
| **Phase** | A step of the shared ordered vocabulary `PREPARE → INSPECT → PRIMARY → DERIVED → NORMALISE`. **Standard:** this one, [4.8](#48-rubric-execution-and-phasing) |
| **Rubric host** | The `ki` host that validates the catalogue and session, executes actions, derives findings and owns safe publication. **Standard:** this one, [4.2](#42-the-knowledge-chain) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 Normative language

Uppercase normative terms such as `MUST`, `MUST NOT`, `SHOULD`, `SHOULD NOT`, and `MAY` use the BCP 14 meanings defined by [RFC 2119](https://www.rfc-editor.org/rfc/rfc2119) and [RFC 8174](https://www.rfc-editor.org/rfc/rfc8174).

Lowercase forms are ordinary prose.

[Back to contents](#contents)

### 4.2 The knowledge chain

```text
sources → standard → structured rubric
                          ├──────→ generated rubric.md
                          └──────→ ki rubric host
                                     ├─ AUDIT actions by phase
                                     └─ CONFORM actions by phase
                                                ↓
                                      host-owned findings
                                                ↓
                                      terminal presentation
```

Each layer has one responsibility:

- `sources.md` records the provenance behind the standard and when moving sources were last reviewed.
- `standard-<topic>.md` files state what good looks like and why, separating portable, house, and rubric-authoring concerns.
- Structured rubric families and items make the standard assessable. They are the sole authored source for criterion identity, classification, prose, source citations, mode phasing, and executable behaviour.
- The `ki` rubric host validates the catalogue and session, plans and executes mechanical AUDIT or audit-gated CONFORM actions, derives fixed findings, and owns safe publication. It MUST NOT define criteria of its own or pretend to evaluate judgment aspects.
- Host reporting renders the resulting findings without changing what was checked.
- `rubric.md` is a deterministic human-readable publication generated from the structured rubric. It is never a second authored source of truth. It contains a statement at the start of it to make this clear to readers and agents.
- `exemplars.md` shows representative good outcomes; it does not define requirements.

[Back to contents](#contents)

### 4.3 Target layout

A governed skill is laid out as follows; the full tree is in [5.1](#51-the-target-layout).

- Under `scripts/shared/`, the materialised compile-time rubric contract, `rubric.ts`, and its test.
- Under `scripts/rubric/`, the skill's private implementation: `items/`, holding `index.ts`, the sole default-exported skill catalogue, and one `<family>.ts` for each family, each a complete `RubricFamily`; and `contexts/`, holding the domain evidence and safe draft capabilities in `<evidence>.ts` files and the operation-scoped `RubricSession` in `subjects.ts`.
- `assets/` for templates.
- Under `references/`, one or more normative `standard-<topic>.md` files, the generated `rubric.md` publication, `sources.md` for provenance and refresh state, and, optionally, `exemplars.md` for worked examples and a `mode-<verb>.md` for an independently invoked procedure.

The host loads only `scripts/rubric/items/index.ts`; a governed skill does not ship its own AUDIT, CONFORM, checker, or reporter command surface.

Private reusable implementation lives in `scripts/internal/`. Modules published through `ki-shared-modules` and local copies materialised through `ki-shared-dependencies` live in `scripts/shared/`.

Every non-test TypeScript file directly under `scripts/` is a deliberate public skill command. Its leading documentation comment states `Purpose:`, the canonical `Run: bun scripts/<name> --help` invocation, and `Boundary:` (no-write or exact mutation scope). Retain one only when its capability sits outside governed rubric execution and it has useful `--help`, explicit error handling, and focused tests. Move private implementation to `scripts/internal/`, compile-time shared modules to `scripts/shared/`, and rubric behaviour to `scripts/rubric/`; remove wrappers, one-off migration helpers, and validators whose capability belongs to `ki` or to the rubric host.

Another skill receives a declared module at `scripts/shared/<module>.ts` and imports only that local copy. `ki-skills` uses its owned rubric module directly from the same location; it never materialises its own module back into itself.

The one target shared module is `scripts/shared/rubric.ts`. It is materialised only to let a skill's TypeScript catalogue compile and type-check without crossing the skill-root boundary. Generic execution, finding conversion, progress, ordering, guarded publication, and reporting belong to `tools-ki` and MUST NOT be copied into a skill.

A dependent governance skill declares `ki-shared-dependencies: [ki-skills:rubric]` and imports only its local `scripts/shared/rubric.ts` copy.

[Back to contents](#contents)

### 4.4 Reviewing structural consistency

When reviewing a governed skill beyond its policy content, compare it with the strongest relevant exemplar rather than mechanically copying a directory layout.

Assess these boundaries, recording whether each difference is intentional concern-specific design, harmless variation, or a contract, safety, testability, or ownership defect:

- **Governed entrypoint** — `scripts/rubric/items/index.ts` is the sole host-loaded entrypoint and default-exports one `SkillRubricDefinition`.
- **Rubric structure and publication** — contexts, family catalogues, generated `references/rubric.md`, provenance, citations, and exact publication-parity evidence remain aligned with the structured catalogue.
- **Reference set** — every top-level Markdown reference is a justified `standard-<topic>.md`, `rubric.md`, `sources.md`, `exemplars.md`, or one-mode-only `mode-<verb>.md`; templates live in `assets/`, and nested, combined-mode, or ad hoc guide, contract, and format names are absent.
- **Public script surface** — every `scripts/*.ts` file is still a necessary public command with help, error handling, and focused tests; private, shared, rubric, and host-owned behaviour lives at its proper boundary.
- **Host boundary and shared modules** — private domain code stays local; a consumer imports only the materialised rubric type contract; generic runtime behaviour remains in `tools-ki`.
- **Safe writes and external boundaries** — mutation scope, dry-run, idempotence, symlink handling, atomicity, and subprocess boundaries have evidence proportionate to their risk.
- **Generated publication** — the source catalogue and tracked `references/rubric.md` agree exactly.
- **Documentation, ownership, and evidence** — standards, provenance, implementation location, and focused tests identify the same owner; a test proving a private implementation contract normally lives with that implementation.

Do not make test-file count, context count, renderer style, or other cosmetic similarity a requirement. Promote a recurring pattern to a rubric item only when its policy is genuinely shared and its mechanical evidence can be made trustworthy; otherwise retain it as review guidance or a focused follow-up.

[Back to contents](#contents)

### 4.5 Rubric families and items

A family groups criteria that assess one coherent concern, such as `NAME`, `DESCRIPTION`, or `KI-SHAPE`.

The family catalogue owns its stable family code, readable title, standard section, explanatory introduction, ordered item list, and any presentation metadata needed to reproduce the readable rubric.

Before adding a criterion to an existing family, scan every criterion in that complete family and allocate the next unused numeric suffix. Never infer the next code from one item file, a partial search result, or the generated publication. The family source remains authoritative even when item constants are private and the readable rubric presents the same codes.

The files under `scripts/rubric/items/` MUST have one uniform responsibility:

- `index.ts` is catalogue wiring only. It imports each ordered family and default-exports the complete `SkillRubricDefinition`. It MUST NOT define rubric items, family metadata, execution callbacks, evidence builders, adapters, casts, or write capabilities.
- Each family lives in one semantic `<family>.ts` file and exports one complete `RubricFamily`, such as `NAME`. Its rubric-item constants are private implementation details unless a concrete external consumer requires a public item API.
- A family file owns that family's rule policy and pure item-level helpers. Constants, helpers, and types used only by that family remain private.
- Filesystem discovery, parsing shared by several families, target inspection, and CONFORM write capabilities belong under `scripts/rubric/contexts/`, not in an item file.
- A family collection is imported by `index.ts`; another family file MUST NOT import it as an implicit extension mechanism.

Tests select an item through the exported family by stable code or position. Exporting every item merely for tests expands the public module surface and is not required.

Each rubric item owns:

- a stable semantic `code`;
- a concise `title` suitable for `${code}: ${title}` presentation;
- the complete normative `description` needed by the generated rubric;
- its cited `sources`;
- a `MECHANICAL` aspect with its required AUDIT execution and optional safe conform action;
- a `JUDGMENT` aspect with its concrete review `prompt`; or
- both aspects when one stable rule genuinely has deterministic and judgment concerns.

A hybrid rule remains one item with one stable code rather than duplicating its shared identity and prose across separate entries.

Make a criterion mechanical only where there is high confidence that a deterministic check can decide it from trustworthy evidence and the criterion is critical enough to warrant one. Mechanical checks are a solid, quick, regular pass, and a noisy or marginal check costs every run more than it saves. Leave every other criterion as judgment, without spending time trying to mechanise it. A judgment aspect carries a concrete review prompt for a later agent or reviewer, and AUDIT and CONFORM MUST NOT claim to evaluate it mechanically.

Every judgment-only item records its `verdict`, so the decision is made once and kept: `judgment` where no deterministic check could ever decide the criterion, or `mechanical-unbuilt` where one could and its check is not built. A deterministic criterion stays deterministic before it is implemented: `mechanical-unbuilt` marks that work, deferred on criticality or waiting to be built, and is never a reason to call the criterion judgment. A hybrid or mechanical item carries no verdict. `ki-skills` KI-CHECKER-6 loads each catalogue and warns, never fails, on a judgment-only item with no verdict, so a later pass reviews only the unreviewed items and reads the `mechanical-unbuilt` backlog from the source.

The item module owns its rule policy. Helpers, item constants and types used only by one family remain private in that family module, and the module exports only its complete family. Helpers, constants and types used only by one item action or session builder remain private there. Skill-specific behaviour shared by both commands belongs in `scripts/rubric/contexts/`; only behaviour deliberately reusable across other skills belongs in `scripts/shared/`.

[Back to contents](#contents)

### 4.6 Maintaining a rubric

Once a skill conforms to this structure, ordinary maintenance SHOULD be isolated to the rule being changed:

1. Update the rubric item in its semantic family file.
2. Before changing what a criterion requires of a value, search the whole catalogue, including CONFORM writers and scaffolds, for every other place that reads or writes that value, and change them together in one change. Otherwise one criterion warns on what another requires, and CONFORM silently reverts the new requirement. The same holds when a standard's rule adds a file or folder: check the audit's file inventory, the paths it reads, lists and reports, in the same change, or the audit passes over the new file; a rule adding a dark variant's subfolder was missed by DIAG-1 until [`ki-diagrams`](../../../authoring/ki-diagrams/SKILL.md) `eaa85537e`.
3. Add or refine focused context evidence only when the rule needs information or a safe write capability that the existing context does not provide.
4. Regenerate `references/rubric.md` from the canonical TypeScript catalogue.
5. Run the skill's focused tests, then exercise its catalogue through the live `ki` host.
6. Do the work in a worktree, not the primary checkout, because an edited rubric is live to the installed `ki` for every session. A new or stricter audit rule MUST land only after a trial estate run shows which repositories it turns red, with each fix ready to land with it (RULE-PREVIEW a).

The catalogue wiring, session construction, and generic `ki` host SHOULD remain unchanged during an ordinary rule adjustment.

A change MAY cross those boundaries only when it introduces a genuinely new rubric family, requires a reusable context capability, or deliberately changes the shared rubric or host contract.

This boundary is the payoff from codifying the rubric: most future work becomes a local policy change with local evidence and tests rather than another edit to a large audit or conform program.

[Back to contents](#contents)

### 4.7 Target type shape

The shared rubric model should be small enough to understand from its public types.

The types are given in [5.2](#52-the-rubric-item-and-execution-types) as illustrative TypeScript; the names are illustrative, but their responsibilities are fixed.

An item carries its `code`, `title`, `description` and cited `sources`, and then a mechanical aspect, a judgment aspect or both. A mechanical aspect carries a default violation level, `FAIL` for a required criterion that blocks on failure or `WARN` for a recommended one that does not, and an AUDIT execution. It also carries a remediation class, described below, and may carry an `overrideLevels` list and a `heuristic` flag. The flag is presentation metadata for deterministic evidence with known limits. A mechanical aspect that is `automatic` also carries a conform execution and may carry `conformOn`. A judgment aspect carries only its review `prompt`. A judgment-only item also records its `verdict`, `judgment` or `mechanical-unbuilt` ([4.5](#45-rubric-families-and-items)); the type forbids a verdict on a hybrid or mechanical item, and the host loader ignores it.

Every item contains a mechanical aspect, a judgment aspect, or both; it MUST contain at least one.

Evaluation and remediation are independent axes. A mechanical aspect is evaluated by AUDIT regardless of whether CONFORM can act on it. Its remediation class states what the host may do after a violation:

- `automatic` means the desired local state is fully derivable and the item supplies a bounded, preserving, idempotent conform action;
- `diagnostic` means AUDIT is deterministic but correction still requires authorship, a local implementation choice, unavailable capability, or external state, so the item supplies specific guidance and no conform action; and
- `guarded` means correction requires explicit human judgment or authority, so the item is hybrid, supplies the decision boundary and specific guidance, and has no conform action.

The type and dynamically loaded catalogue validator MUST enforce the same combinations: `automatic` requires `conform`; `diagnostic` and `guarded` forbid `conform` and `conformOn`; `guarded` requires a judgment aspect; and every report-only class requires non-empty specific guidance. A safe deterministic, locally owned repair is `automatic` by default. Do not relabel unfinished automation as `diagnostic`, manufacture judgment to enable a write, or remove a useful audit merely because its repair is unavailable.

An item's published `RubricType` values are derived from the aspects it carries rather than repeated as authored metadata, and the type and catalogue validator rejects an item with neither aspect. The criterion's default violation level belongs to the mechanical item; callbacks do not repeat it alongside every result.

When one stable criterion intentionally distinguishes an exceptional violation from its ordinary severity, its mechanical aspect MAY declare the alternative in `overrideLevels`, and that `VIOLATION` outcome MAY select it. An undeclared override is invalid. Use this only to preserve one rule's established meaning; it is not a substitute for splitting unrelated rules.

Both modes return one common outcome shape, given in [5.3](#53-the-outcome-types). AUDIT outcomes are always read-only; the checker derives `FIXED` from a verified conform rather than accepting it from a rubric callback.

`VIOLATION` means the criterion remains unmet; the checker maps it to the outcome override or the item's default `ViolationLevel` in the canonical response. The other mechanical outcomes map directly to `PASS`, `NOT_APPLICABLE` or `INFO`, and `INFO` is neutral context rather than a violation, so it does not belong in `ViolationLevel`. An AUDIT execution returns an outcome array; one subject may legitimately yield no outcomes when it contains no applicable evidence.

During CONFORM, the host first audits every applicable subject. It then runs eligible conform actions in declared phase, family, and item order against the operation-scoped session. `VIOLATION` makes a conform eligible by default; `INFO` does so only when the item explicitly declares `conformOn: ['INFO']`. The conform action mutates only the session's private draft and returns nothing. The session emits one final proposal after all eligible actions, while the host alone publishes it and derives `FIXED` from a clean post-audit. An item with no conform action runs its required AUDIT execution read-only, so every mechanical item remains represented.

A judgment aspect has no executable callback. AUDIT and CONFORM MUST NOT emit a synthetic finding for it; the checker summary reports how many selected items carry a mechanically unevaluated judgment aspect. A hybrid item executes its mechanical aspect normally and also contributes one to that judgment count.

The family and definition layers, given in [5.4](#54-the-family-and-definition-types), carry metadata and connect each family to one focused context facet.

The concrete implementation may use a typed family helper to preserve heterogeneous context inference; it must not replace these focused contexts with `unknown` inside item callbacks.

The definition is the one object passed to host validation, execution, and rubric-publication rendering.

[Back to contents](#contents)

### 4.8 Rubric execution and phasing

A rubric execution is the executable side of a mechanical rubric aspect.

A mechanical item always declares an AUDIT execution and one remediation class. Only `automatic` adds a conform action; `diagnostic` and `guarded` remain report-only with specific guidance.

A judgment aspect declares its review prompt and has no execution or phase.

Each declared execution carries:

- its mode, derived from whether it is the item's `audit` or `conform` element;
- a phase from the shared ordered vocabulary;
- the callback that evaluates or changes the subject.

The shared phase order is `PREPARE → INSPECT → PRIMARY → DERIVED → NORMALISE`.

- `PREPARE` establishes prerequisites
- `INSPECT` evaluates evidence
- `PRIMARY` changes primary governed artifacts
- `DERIVED` rebuilds artifacts derived from primary state
- `NORMALISE` applies final formatting or canonical ordering.

AUDIT executions normally inspect, but the phase remains explicit so composed work has one planning model.

Conform actions declare where their safe action belongs rather than relying on wrapper order or incidental source order.

The `ki` host selects item actions for the requested mode and runs them deterministically by phase, then by stable family and item order.

Criterion codes remain finding identity; execution identity is derived from the criterion and mode rather than maintained as a second unrelated name.

The structured rubric is the authored source of phasing.

Several actions MAY touch the same file. They act in order on one session-owned draft, and the session emits one final write for that file. A skill MUST NOT dispatch or coalesce behaviour by inspecting criterion codes; any item-specific behaviour belongs on the item itself.

[Back to contents](#contents)

### 4.9 Generated publication and optional projections

The structured TypeScript definition is the authored source.

The required projection is the readable `references/rubric.md` publication.

It is generated from the structured catalogue, in the [rubric format](standard-formats-rubric.md), begins after its front matter with a conspicuous notice that the canonical definitions live under `scripts/rubric/`, and has an exact read-only parity check.

The `ki-skills` exemplar's `RUBRIC-1` makes missing or differing publication bytes a FAIL. During CONFORM, the item requests only a host-injected derived-publication capability; `ki` validates the catalogue, chooses the target and bytes, and publishes each derived write atomically through its guarded incremental publisher. A later failure retains earlier safe writes, then re-audits and reports the remaining state; the host does not roll those writes back.

A versioned machine projection of rubric metadata or an execution schedule MAY be added when a concrete consumer needs to load the catalogue without importing callback code.

Such a projection is generated, never authored, and its path and responsibility-based name are decided by that integration rather than fixed prematurely here.

It MUST contain no callbacks or filesystem paths to source modules, and it MUST have an exact parity gate against the structured catalogue.

No additional machine projection is a prerequisite for proving the root `ki-skills` catalogue unless a concrete consumer cannot use the loaded definition.

[Back to contents](#contents)

### 4.10 Context and evidence

Rubric items receive prepared domain evidence rather than reading files, parsing frontmatter, invoking the reporter, or knowing CLI arguments.

The skill's `createSession` implementation discovers subjects, prepares each subject's domain evidence once, and exposes a stable context function. The host selects only the subjects declaring the current family code.

Contexts are organised by audited granularity and responsibility rather than by creating one thin file for every item:

- skill-level evidence describes one skill and its parsed artifacts;
- document-level evidence describes a Markdown or frontmatter document;
- collection-level evidence describes relationships across several skills;
- conform capabilities expose the exact safe writes an item may request; and
- specialised evidence supports an active concern without inflating every item context.

The root context names the available facets, but each subject supplies only those required by its declared families. It MUST NOT construct a repository-wide object full of synthetic empty defaults merely to satisfy unrelated families.

Dispatch passes only the relevant facet to a family and fails closed when subject routing omitted it; a family does not accept a repository-wide optional mega-context.

Support modules define the neutral data types they produce and never import types back from the families that consume them.

Read and parse each immutable artifact once per session.

Audit context factories are read-only.

Conform retains one mutable working model and any raw form needed for faithful persistence.

The host may request a subject's context several times during audit and conform. The subject returns the same prepared context object and operation-scoped draft capabilities each time, so evidence is not reconstructed and ordered actions observe earlier changes. Post-publication verification creates a new session and re-reads persistent state.

Name an extracted function when it exposes a domain operation, defines a useful boundary, or removes repeated error-prone mechanics.

Keep a one-use expression inline when extracting it would only hide straightforward work.

[Back to contents](#contents)

### 4.11 Host and session boundary

The skill-owned boundary should read as a short construction sequence:

```text
receive host options
  → discover domain subjects
  → prepare each subject's focused context once
  → expose a stable context function
  → retain operation-scoped drafts for conform
  → return subjects plus one final proposal function
```

`tools-ki` owns command arguments, repository resolution, catalogue loading, contract validation, planning, progress, finding conversion, dry-run, guarded incremental publication, and post-conform re-audit.

The skill owns subject discovery, evidence, family selection, and draft capabilities. It contains no generic reporter, transaction, or progress implementation.

A conform item receives only the domain capability it needs and changes only the session draft. It MUST NOT write to disk, launch a process, return a write proposal, or select behaviour from its own criterion code.

The session proposal returns the final changed files and bounded commands once, after all item actions. Host validation and guarded-publication rules remain authoritative.

An audit callback returns typed outcomes.

A conform callback receives only the capabilities it needs, performs its declared safe draft action, and returns nothing; the host derives the final finding from the post-audit.

Judgment work is not emitted as synthetic findings or accumulated in a private TODO collection.

The response summary MUST report the number of selected rubric items carrying a judgment aspect that AUDIT or CONFORM did not mechanically evaluate.

[Back to contents](#contents)

### 4.12 Educate boundary

EDUCATE is a sibling universal mode, not a checker mode.

AUDIT evaluates governed state and CONFORM safely remediates existing governed state; EDUCATE provisions or scaffolds the subject and its mechanical footprint so those checker modes can operate.

An EDUCATE implementation may eventually consume rubric-derived templates or invoke `ki repo conform` after establishing a minimum subject, but it does not become a second rubric host merely to reuse orchestration.

The retired `scripts/educate.ts` wrapper MUST NOT be restored as a compatibility path. The active plan decides whether each former scaffolding concern belongs in bootstrap, a separate `ki` command, or deliberate retirement.

[Back to contents](#contents)

### 4.13 Host findings and reporting

Finding conversion and reporting are host infrastructure, not a policy engine.

`tools-ki` resolves criterion identity from the loaded catalogue, validates every audit outcome, converts outcomes to `FAIL`, `WARN`, `INFO`, `NOT_APPLICABLE`, or `PASS` findings, calculates summaries, derives `FIXED` findings after re-audit, and exits non-zero exactly when a `FAIL` remains.

The host does not parse `references/rubric.md`, invent criterion policy, read skill-specific evidence directly, or accept a skill-owned renderer.

Presentation may render `${code}: ${title}`, subjects, progress, totals, or another host-supported view, but display choices never change which items execute or whether a violation blocks.

A skill adopts the host contract atomically. There is no Markdown-policy fallback, legacy adapter, per-skill reporter, or dual execution path.

[Back to contents](#contents)

### 4.14 Generated rubric publication

The readable `references/rubric.md` remains useful for people and agents, but it is generated rather than maintained alongside the TypeScript catalogue.

Its front matter is the `ki-document-type` the [rubric format](standard-formats-rubric.md) sets, and its first content after it is a generated notice naming `scripts/rubric/` as the canonical definition and directing changes there.

The renderer uses family metadata and ordered item metadata to reproduce:

- family headings and introductions;
- criterion codes, titles, full descriptions, and classification;
- mechanical, judgment, hybrid, and heuristic presentation;
- source citations and standard links; and
- stable item ordering.

The generated file carries a clear generated marker.

`ki dev skill rubric <skill>` verifies the tracked publication against the catalogue; `ki dev skill rubric <skill> --write` writes it. The exemplar also exposes that exact parity through `ki repo audit --skill ki-skills`; `ki repo conform --skill ki-skills` schedules the same host-owned publication write when drift is found.

Runtime code never parses the generated Markdown back into policy.

An unmigrated skill remains broken against the new contract until it is cut directly to the final catalogue shape; compatibility execution is not retained.

[Back to contents](#contents)

### 4.15 Verification

Tests sit beside the domain module they cover, while generic host behaviour is tested in `tools-ki`.

At minimum, a structured rubric proves:

- every code is unique and belongs to the expected family;
- every item has complete identity, source, and classification metadata;
- every mechanical execution declares a valid phase;
- execution order is deterministic by phase and catalogue order;
- family modules expose only their complete family unless a non-test consumer proves another public export is needed;
- the index has one default export and contains no adapters, item policy, casts, or write planning;
- each session subject names only declared families and supplies focused evidence;
- audit is read-only; conform actions mutate only the session draft;
- multiple actions affecting one file produce one final proposal in deterministic order;
- the host refuses malformed sessions, outcomes, proposals, escaping writes, conflicts, and publication races;
- post-conform re-audit, not an item callback, determines which findings are fixed;
- generated `rubric.md` exactly matches the structured catalogue; and
- the materialised rubric type contract behaves the same as its source module.

[Back to contents](#contents)

### 4.16 Review boundary

The root exemplar refactor changes `skills/keystone/ki-skills/` and the generic contract/runtime in `tools-ki`.

It includes the shared rubric type module, the `ki-skills` domain catalogue, sessions and contexts, its generated rubric publication, and focused tests. `tools-ki` owns the corresponding host contract and generic runtime tests.

It does not migrate another skill.

Those consumers are addressed only after the root catalogue, family, session, context, and host boundaries pass review.

The target contains no legacy aliases, compatibility adapters, dual response names, or Markdown policy fallback.

[Back to contents](#contents)

### 4.17 Implementation units

Complete these units in order, keeping each independently reviewable.

1. **Self-contained families.** Make every semantic family module return a complete `RubricFamily`; keep individual item constants private.
2. **Single catalogue entrypoint.** Default-export one `SkillRubricDefinition` from `items/index.ts` with ordered families and `createSession`.
3. **Item-owned behaviour.** Put every rule's audit and optional conform behaviour on that item; remove code-based dispatch and adapter mappers.
4. **Session boundary.** Build focused subjects, retain one mutable conform draft per governed artifact, and return one final proposal.
5. **Host runtime.** Keep loading, validation, ordering, progress, reporting, guarded incremental publication, and re-audit in `tools-ki`.
6. **Generated publication.** Render and parity-check `references/rubric.md` from the default export.
7. **Exemplar verification.** Prove real `ki repo audit --skill ki-skills` and `ki repo conform --skill ki-skills --dry-run`, including two ordered items touching one file.

Do not migrate another skill until these seven units and the context review pass for `ki-skills`.

[Back to contents](#contents)

### 4.18 Rollout checklist

Apply the model to one governance skill at a time after `ki-skills` proves it.

Use an exemplar-first rollout. Finish and review `ki-skills`, record the per-skill defect inventory in the active plan, then cut each remaining skill directly to the final shape. Do not retain a transitional adapter merely to keep an intermediate state executable.

- Confirm the standard and source list are current enough to serve as inputs.
- Classify every Markdown reference into the closed Knowledge Islands vocabulary; remove or relocate anything outside it.
- Justify every top-level `scripts/*.ts` public command and remove or relocate wrappers, validators, and private helpers.
- Codify every criterion into ordered, self-contained families without changing its meaning or stable code.
- Export each complete family, not its individual item constants.
- Declare each mechanical item's AUDIT and optional conform action with their phases in the same catalogue.
- Add the family metadata needed to render the readable rubric exactly.
- Build operation-scoped subjects and focused contexts; keep policy in item modules.
- Use `createSession`; do not retain `createContext`, family mappers, `LegacyFamily` casts, catalogue barrels, or a separate execution wrapper.
- Move generic execution and reporting to `tools-ki`; vendor only the rubric type contract required for compilation.
- Make conform actions change only session-owned drafts and return one coalesced final proposal.
- Keep item-specific behaviour on the item; never branch on criterion codes elsewhere.
- Generate `rubric.md` and add an exact parity gate before retiring Markdown as an authored input.
- Test the source catalogue through `ki repo audit`, `ki repo conform --dry-run`, and the generated-publication command.
- Migrate one skill atomically; broken intermediate states are acceptable inside the commit sequence, but the committed unit contains no compatibility path.
- Record any reusable improvement in this guide before moving to the next skill.

[Back to contents](#contents)

## 5. Reference

The material below is what a tool reads and a person only looks up. Each rule in section 4 that needs it names the part it points to.

### 5.1 The target layout

The layout of a governed skill's `scripts/` and `references/`, as [4.3](#43-target-layout) describes it:

```text
scripts/
  shared/
    rubric.ts                  # materialised compile-time rubric contract
    rubric.test.ts
  rubric/                      # private implementation for this skill
    items/
      index.ts                 # sole default-exported skill catalogue
      <family>.ts              # one complete RubricFamily
    contexts/
      <evidence>.ts            # domain evidence and safe draft capabilities
      subjects.ts              # operation-scoped RubricSession
assets/
references/
  standard-<topic>.md          # one or more normative references
  rubric.md                    # generated readable publication
  sources.md                   # provenance and refresh state
  exemplars.md                 # optional worked examples
  mode-<verb>.md               # optional independently invoked procedure
```

[Back to contents](#contents)

### 5.2 The rubric item and execution types

The shared rubric model's item, aspect and execution types, as [4.7](#47-target-type-shape) describes them. The names are illustrative TypeScript; their responsibilities are fixed:

```ts
type RubricMode = 'audit' | 'conform'
type RubricPhase =
  | 'PREPARE' // establish prerequisites
  | 'INSPECT' // evaluate evidence
  | 'PRIMARY' // change primary governed artifacts
  | 'DERIVED' // rebuild artifacts derived from primary state
  | 'NORMALISE' // apply final formatting or canonical ordering

type ViolationLevel =
  | 'FAIL' // required criterion; blocks on failure
  | 'WARN' // recommended criterion; does not block

type RubricExecution<Context, Result> = {
  phase: RubricPhase
  run: (context: Context) => Result
}

type RubricType = 'MECHANICAL' | 'JUDGMENT'

type MechanicalRubricBase<Context> = {
  level: ViolationLevel // default for VIOLATION outcomes
  overrideLevels?: readonly ViolationLevel[] // exceptional alternatives this item explicitly permits
  heuristic?: boolean // presentation metadata for deterministic evidence with known limits
  audit: RubricExecution<Context, readonly AuditOutcome[]>
}

type MechanicalRubric<Context> =
  | (MechanicalRubricBase<Context> & {
      remediation: { class: 'automatic' }
      conform: RubricExecution<Context, void>
      conformOn?: readonly 'INFO'[]
    })
  | (MechanicalRubricBase<Context> & {
      remediation: { class: 'diagnostic'; guidance: string }
      conform?: never
      conformOn?: never
    })
  | (MechanicalRubricBase<Context> & {
      remediation: { class: 'guarded'; guidance: string }
      conform?: never
      conformOn?: never
    })

type JudgmentRubric = {
  prompt: string
}

type JudgmentVerdict = 'judgment' | 'mechanical-unbuilt'

type RubricItemBase = {
  code: string
  title: string
  description: string
  sources: readonly string[]
}

type RubricItem<Context> = RubricItemBase &
  (
    | {
        mechanical: Exclude<MechanicalRubric<Context>, { remediation: { class: 'guarded' } }>
        judgment?: JudgmentRubric
      }
    | {
        mechanical: Extract<MechanicalRubric<Context>, { remediation: { class: 'guarded' } }>
        judgment: JudgmentRubric
      }
    | { mechanical?: never; judgment: JudgmentRubric; verdict?: JudgmentVerdict }
  )
```

[Back to contents](#contents)

### 5.3 The outcome types

The common outcome shape both modes return, as [4.7](#47-target-type-shape) describes it:

```ts
type OutcomeStatus = 'PASS' | 'VIOLATION' | 'NOT_APPLICABLE' | 'INFO' | 'FIXED'

type RubricOutcome<Status extends OutcomeStatus> = {
  status: Status
  message: string
  subject?: string
} & (Status extends 'VIOLATION' ? { level?: ViolationLevel } : { level?: never })

type AuditOutcome = RubricOutcome<Exclude<OutcomeStatus, 'FIXED'>>
```

[Back to contents](#contents)

### 5.4 The family and definition types

The family, definition, subject and session types, as [4.7](#47-target-type-shape) describes them:

```ts
type RubricFamily<RootContext, FamilyContext> = {
  code: string
  title: string
  description: string
  standard: string
  selectContext: (root: RootContext) => FamilyContext
  items: readonly RubricItem<FamilyContext>[]
}

type RubricDefinition<RootContext> = {
  name: string
  concern: string
  families: readonly RubricFamily<RootContext, unknown>[]
}

type RubricSubject<RootContext> = {
  context: () => RootContext
  families: readonly string[]
  subject?: string
}

type RubricSession<RootContext> = {
  subjects: readonly RubricSubject<RootContext>[]
  proposal: () => ConformProposal
}

type SkillRubricDefinition<RootContext> = RubricDefinition<RootContext> & {
  contract: 1
  createSession: (options: RubricContextOptions) => RubricSession<RootContext>
}
```

[Back to contents](#contents)
