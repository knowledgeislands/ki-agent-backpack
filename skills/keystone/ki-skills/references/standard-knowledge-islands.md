---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-19T08:38:00Z
ki-status: in force
---

# Knowledge Islands skill standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Linking and portability](#41-linking-and-portability)
  - [4.2 Skill shape](#42-skill-shape)
  - [4.3 Cross-skill collision](#43-cross-skill-collision)
  - [4.4 Runtime portability](#44-runtime-portability)
  - [4.5 General method only](#45-general-method-only)
  - [4.6 Rules stay hard](#46-rules-stay-hard)
  - [4.7 Skills stand alone](#47-skills-stand-alone)
- [5. Reference](#5-reference)
  - [5.1 Frontmatter keys](#51-frontmatter-keys)

## 1. Introduction

The portable [Agent Skills standard](standard-agent-skills.md) says what any skill is. This standard adds what a skill must also do to belong to the Knowledge Islands set: survive being moved or symlinked; say plainly what kind of skill it is and when it applies; compose with its sibling skills in a way the tooling can read; be installable by any contributor, not only its author; and not compete with its siblings for the same request. Each rule below exists to keep one of those promises.

The rules run in four parts. [4.1](#41-linking-and-portability) covers how a skill links to its own files and to other skills. [4.2](#42-skill-shape), the largest part, covers the shape of a skill: when it applies, what kind it is, how it relates to other skills, which files it holds and where. [4.3](#43-cross-skill-collision) checks a skill against its siblings, and [4.4](#44-runtime-portability) says when a skill may name an agent runtime. The [rubric](rubric.md) turns the rules into executable checks, in the KI-LINK, PORT, KI-SHAPE, KI-INVOKE and COLL families, derived from this standard and the decision records the rules cite. The frontmatter keys the rules set are tabulated in [5.1](#51-frontmatter-keys). The sources behind these rules are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

The conventions a Knowledge Islands skill follows beyond the portable contract.

### 2.1 In scope

- Linking and portability across relocation and symlinking.
- Skill shape: applicability, kind, the knowledge graph a skill holds, composition and dependencies, shared modules, runtime compatibility, `.ki.toml` tables, governance modes, the reference vocabulary, `.ki-meta/` and the repository-local `ki-self`.
- Collision between sibling skills.
- Runtime portability of a portable contract.

[Back to contents](#contents)

### 2.2 Out of scope

- The portable Agent Skills contract and established practice: [the Agent Skills standard](standard-agent-skills.md).
- The `.ki.toml` contract: [`ki-repo`](../../ki-repo/SKILL.md).
- The standard and sources formats: `ki-authoring`.
- The formats of a skill's own files, `SKILL.md`, a mode file, `exemplars.md` and `rubric.md`: the [skill](standard-formats-skill.md), [mode](standard-formats-mode.md), [exemplars](standard-formats-exemplars.md) and [rubric](standard-formats-rubric.md) formats.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Governance skill** | A skill that holds a house standard, declared `ki-kind: governance`. **Standard:** this one, [4.2](#42-skill-shape) |
| **Process skill** | A skill carrying an operational procedure, declared `ki-kind: process`. **Standard:** this one, [4.2](#42-skill-shape) |
| **Knowledge skill** | A skill that only equips a session with a body of knowledge, held as a knowledge graph, declared `ki-kind: knowledge`. **Standard:** this one, [4.2](#42-skill-shape) |
| **Composition** | Selecting one skill necessarily selects and runs another governance capability before adding its own delta, declared in `ki-depends-on:`. **Standard:** this one, [4.2](#42-skill-shape) |
| **Optional augmentation** | A capability used only when it is active in the same scope, declared in `ki-optional-depends-on:`. **Standard:** this one, [4.2](#42-skill-shape) |
| **Off-ramp** | A description or sentence routing the reader to an adjacent skill, which declares no dependency. **Standard:** this one, [4.2](#42-skill-shape), [4.3](#43-cross-skill-collision) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 Linking and portability

Knowledge Islands skills survive relocation and symlinking, and a skill's on-disk location is not stable. So:

- Internal links are **standard relative markdown links, not Obsidian wikilinks**, and every relative target resolves on disk. Use the CommonMark angle-bracket form for paths with spaces.
- Reference **another skill by its `name`** ("the [`ki-repo-kb`](../../../repository/ki-repo-kb/SKILL.md) skill") and link it: a file that names another skill of the repository, in backticks or plain, links it once, ideally at the first mention, by a relative link to that skill's `SKILL.md`. Deliberate links between skills pass; front matter, fenced code, the skill's own name and generated files are not read.
- The house toolchain passes: Biome (TS/JSON), rumdl (markdown).

(ADR-KI-HARNESS-SKILLS-004; `ki-authoring`; [`ki-engineering`](../../../repository/ki-engineering/SKILL.md))

[Back to contents](#contents)

### 4.2 Skill shape

This part sets what a skill declares about itself and how it is laid out: when it applies to a repository, what kind it is, how it relates to other skills and shares code with them, which runtimes and guild it names, how it reads repository configuration, which modes it offers, which files it may hold and where, and the one repository-local exception. The keys it names are listed in [5.1](#51-frontmatter-keys).

**Applicability.** Every KI skill declares one orthogonal repository-applicability value in exact frontmatter: `ki-applicability: baseline | detected | declaration-only | invocation-only`. It says when the skill is brought into play for a repository, and it is separate from kind, from dependency composition, from runtime compatibility and from host activation, none of which it replaces. (ADR-KI-HARNESS-SKILLS-013)

- The complete baseline is exactly `ki-repo`, `ki-authoring` and [`ki-keystone`](../../ki-keystone/SKILL.md), the guild map every session starts from.
- Every process skill and every knowledge skill is `invocation-only`; a governance skill must not be `invocation-only`.
- `detected` means `ki-repo` has executable repository evidence for the capability.
- `declaration-only` requires explicit selection without repository-shape inference.
- Only `ki-repo` may declare `ki-detects`, and every other skill must omit it.

**Kind.** Every KI skill declares its kind in exact frontmatter: `ki-kind: governance` for a standard, `ki-kind: process` for an operational procedure, or `ki-kind: knowledge` for a body of knowledge. Kind is never inferred from its directory or prose. A **standard** Knowledge Islands skill carries reusable mode logic and resolves base-level bindings (store aliases, scope, writing standards) at runtime: base-specific **data** from the host repo's `.ki.toml` table, base-specific **prose** from its `CLAUDE.md` and memory index. It therefore hard-codes **no single base**. (ADR-KI-HARNESS-SKILLS-005)

**Knowledge skills.** A **knowledge skill** only equips a session with a body of knowledge: terms, definitions, examples and how they relate, held as a knowledge graph in the [`ki-knowledge-graph`](../../ki-knowledge-graph/SKILL.md) skill's format, so a session can follow the links between ideas. It audits and conforms nothing and publishes no rubric. Its modes are **EDUCATE**, which explains a card and the cards it builds on, and **REFRESH**, which keeps the knowledge current from the outside sources its `sources.md` records, with the non-acting **HELP** entry point; it has no AUDIT or CONFORM. Other skills link to its cards rather than define its terms again: a standard's Terms table points to the card.

**Relationships between skills are composition or optional augmentation.** Skills often build on one another, and the declared relationships are what let tooling work out which skills a selection pulls in. (ADR-KI-HARNESS-SKILLS-004; ADR-KI-HARNESS-SKILLS-005)

- Formal composition means selecting one skill necessarily selects and runs another governance capability before adding its own delta. The composing skill declares that prerequisite in its single-line `ki-depends-on:` list and names the relationship in its AUDIT mode.
- An optional augmentation is declared in `ki-optional-depends-on:`. It is used only when that named capability is active in the same scope, never makes a declaration or installation mandatory, and cannot be described as composition.
- Dependency edges define only prerequisite partial order: list order has no meaning, and the host chooses a stable order among otherwise independent skills.
- Both lists name only sibling skills of the same collection, never the skill itself, and together they form a directed acyclic graph.
- A body sentence that composes, follows, applies or consults a sibling's standard names a declared dependency, whereas a sentence that merely routes the reader to a sibling is an off-ramp and declares nothing.
- Three things are not composition. A separately applicable standard discovered from repository shape is **coverage-detected and audited alongside**. An off-ramp is not a dependency. A `ki-shared-dependencies:` module is packaging, not governance.
- **Delegation between two standards**, a parent handing one of its sub-scopes to a sibling's standard, is composition at sub-scope and is declared by the delegating parent.
- The declared edges are the single source of the backpack's published skill graph, regenerated by the backpack repository standard rather than drawn by hand.

**Bases declare, they do not fork.** There is **no base-coupled extension skill**: a base never ships a `<base>-kb`-style skill that takes the shared modes by name. What a base needs differently is **declared, not forked**: data in its own `.ki.toml` table (read validate-down by the standard) and prose guidance in its `CLAUDE.md`, so base-specificity stays auditable rather than hidden in a drift-prone coupled skill. A genuinely base-specific _behaviour_ that no declaration can express is a signal to **generalise it into the standard** (a REFRESH candidate), not to fork a skill. (ADR-KI-HARNESS-SKILLS-004; ADR-KI-HARNESS-SKILLS-005)

**Shared modules are the narrow implementation exception.** Skills share code through declared modules, not by reaching into one another's files, because a skill's location is not stable ([4.1](#41-linking-and-portability)). (ADR-KI-HARNESS-SKILLS-011, ADR-KI-HARNESS-012)

- A provider exposes modules with `ki-shared-modules:`; a dependent names each exact `provider:module` reference with `ki-shared-dependencies:`.
- The extension-free module name resolves to one safe provider file at `scripts/shared/<module>.ts`, and the dependency materialiser places a regular-file copy at the same `scripts/shared/<module>.ts` path in the consumer. A skill imports only that local module, never a sibling skill source path or a checkout-relative path.
- Published and materialised module names share one namespace and must not collide.
- The declaration creates no governance coverage or composition edge.
- `ki-skills` provides the canonical compile-time `rubric` contract; generic execution, validation, progress, transactions, and reporting belong to `ki`.

**Runtime compatibility is installation metadata, not prose classification.** A skill that is useful only from specific agent runtimes declares `ki-supported-runtimes: [<runtime>...]` as a non-empty, duplicate-free single-line flow list using the same `claude-code` and `chatgpt-codex` identifiers as `[skills.ki-repo].supported_runtimes`. It also declares `ki-runtime-binding: true`, which separately marks its prose as intentionally runtime-specific. Absence of `ki-supported-runtimes` means the skill is portable across the runtimes an installed backpack and host support. Activation uses the list to create only compatible runtime-discovery links; it never infers compatibility from a suffix or duplicates a restricted skill into every configured agent.

**Guild membership is declared, never foldered.** (rubric **KI-SHAPE-22**)

- Every Knowledge Islands skill names the guild it belongs to in exact frontmatter, `ki-guild: <guild>`, and a lead skill also names the guild it leads, `ki-leads: <guild>`. Each key carries the `ki-` prefix every Knowledge Islands key carries, so none collides with the Agent Skills specification's.
- A lead is a member of Keystone, `ki-guild: keystone`, and only `ki-keystone` leads Keystone.
- The folder a skill sits in is storage, not structure: membership is read from the frontmatter, never from the path.
- A repository-local `ki-self` belongs to no guild.
- What a guild and its lead are, and how Keystone is joined, is set by [the guilds standard](standard-guilds.md).

**Repository configuration.** A skill that reads declared repo config does so through the shared **`.ki.toml`**, the file whose presence marks a Knowledge Islands–compliant repo and whose contract is defined by `ki-repo`, and only through **its own `[<skill-name>]` table**. It **validates that table**: it warns on a key it doesn't recognise (a typo or stale option should surface, not silently do nothing) and advises dropping one that merely restates a default, while leaving every other skill's table untouched, even keys it can't interpret. Validate down, ignore across. (`ki-repo` is the reference implementation.)

**Installable by anyone.** A Knowledge Islands skill is installed by any contributor, not only its author. It must not assume the user carries any particular personal runtime configuration or imported conventions (plan-mode rules, house footnote style, workflow preferences) that the open spec does not guarantee. Any convention the skill relies on must be anchored in always-loaded repo context (a `CLAUDE.md` or `AGENTS.md` alongside the skill, or a KI-SHAPE-7 companion) so it applies for every user. Degrading gracefully when personal config is absent is the minimum; anchoring the requirement explicitly is the standard. (rubric **KI-SHAPE-10**)

**Modes.** A **governance skill**, one that holds a house standard, exposes a common mode set so a reader moves between skills without relearning. (ki-agent-backpack README, ADR-KI-HARNESS-SKILLS-001, ADR-KI-HARNESS-007, ADR-KI-HARNESS-012)

- The four universal acting modes are **AUDIT** (check an artifact against the standard), **CONFORM** (bring an existing artifact into line), **EDUCATE** (render the catalogue's guidance), and **REFRESH** (re-anchor the standard to its sources).
- It separately exposes a required non-acting **HELP** entry point, derived from its metadata and operating-mode prose, which explains the skill and stops.
- Modes beyond the four are fixed in meaning where they appear. **NEW** authors one new instance into a collection the skill governs (present only in collection skills, presupposing EDUCATE, never a substitute for it). **OPTIMISE** pushes a compliant artifact toward excellent. Operational modes serve a skill's own domain (the `ki-repo-kb` note-ops: DIGEST / EXTRACT / QUERY / SAVE / UPDATE).
- The modes live under a single `## Operating modes` H2, each as a `### Mode <NAME>` H3 or, for router skills, rows of a `| Mode | … |` dispatch table. That section also describes HELP, and every `argument-hint` verb is present there (rubric **KI-SHAPE-12**, **KI-SHAPE-13**).
- A governance skill publishes its complete rubric from `scripts/rubric/items/index.ts`; `ki` resolves and hosts it from a verified installed compatible backpack, and REFRESH remains backpack-only. Legacy `scripts/govern.ts`, `scripts/educate.ts`, `scripts/audit.ts`, and `scripts/conform.ts` runners are retired.
- Process and scoped skills use only the modes and entry points appropriate to their own contract, and knowledge skills the modes set out above.

**What a skill's `references/` directory may hold.** Every top-level Markdown file in a Knowledge Islands skill's `references/` directory belongs to this closed vocabulary, so that a reader knows from a file's name what kind of document it is:

- `standard-<topic>.md` holds a normative standard, process doctrine, artifact format, or shared mode contract, and follows the [standard format](../../ki-authoring/references/standard-formats-standard.md). The plural, `standards-<topic>.md`, is retired.
- `rubric.md` is the generated readable publication of executable pass/fail criteria, in the [rubric format](standard-formats-rubric.md).
- `sources.md` tracks provenance and refresh state, and follows the [sources format](../../ki-authoring/references/standard-formats-sources.md).
- `exemplars.md` holds optional worked examples, in the [exemplars format](standard-formats-exemplars.md).
- `mode-<verb>.md` holds exactly one independently invoked procedure, in the [mode format](standard-formats-mode.md); combined names such as `mode-audit-conform.md` are split, and each procedure states its own preconditions.
- `migration-<topic>.md` holds a migration overlay: the transition a standard leaves out, so that the standard describes only the final state. It follows no format of its own beyond that rule: it says which standard it adjusts, the standard wins wherever the two differ, and it is deleted line by line as each condition is met and whole once empty.
- `report-<YYYYMMDD>-<topic>.md` holds a dated finding a standard rests on, such as an inventory of the estate, named by the day it was made. It sets no rule and is not kept current: a standard points at it rather than holding it, and a later report replaces it.
- `<topic>-proposal.md` holds a proposal awaiting a decision, such as a naming proposal; it settles nothing, and goes once its decisions are applied.

**The knowledge graph.** A skill that holds a knowledge graph keeps it in `knowledge/` at the skill's top level, its own area outside `references/`: the graph's root definition, `knowledge/_graph.md`, and its cards, each named `<id>.md` with its front-matter `id` equal to that name, as the `ki-knowledge-graph` standard sets. A knowledge skill always holds such a graph; any other skill may hold one, as `ki-knowledge-graph` holds the concepts its own standard relies on.

- The root definition opens the graph, and a file is one of its cards only when its id matches its name.
- Only the graph sits in `knowledge/`; the skill's standards, sources, rubric, proposals and everything else stay in `references/` under the vocabulary above.
- Inside `knowledge/` there is a folder for each subgraph the root definition declares, as `knowledge/industry/industry.session.md`, and a graph without subgraphs sits flat. Ids and front-matter links never change with a card's folder, and only relative Markdown links follow it.

The rubric checks a graph mechanically. The root definition is a card of type `graph` that declares the graph's card types; every other card's front-matter `id` equals its file name, its `type` is one the root definition declares, and its `status` is `proposal`, `future-concept` or `agreed`; and every relative link in the graph, outside code, resolves to a file (rubric **KI-SHAPE-23**). A card with a `## Next` section is read in order and links the next card there; the last card of a chain, which another card's Next section reaches, may end it without a link, and this check only warns (rubric **KI-SHAPE-24**).

A standard or sources file that does not yet follow its format is out of date: AUDIT reports it, and it is brought into line when next changed. A skill includes only the classes it needs. A bare `standards.md`, `<topic>-standards.md`, nested `references/` content, and ad hoc `guide`, `contract`, or `format` filenames are not alternate classes. Templates and other reusable output material live under `assets/`. The executable catalogue remains `scripts/rubric/items/index.ts`; domain-specific executable helpers remain under `scripts/`. Graph cards are named by their ids rather than by these classes. This is a convention of the `ki-*` set rather than a requirement on every Agent Skill, so a skill outside a Knowledge Islands repo is exempt for now (rubric **KI-SHAPE-6**). (ki-agent-backpack README)

**Generated local state.** When a KI-governed skill needs durable, generated local state that is neither a source script nor a reference, it stores it in a root `.ki-meta/` directory; it remains local implementation state, not a second skill root. With `knowledge/`, which holds a skill's knowledge graph as set out above, it is one of the two KI-specific additions to the portable `references/` / `scripts/` / `assets/` support-directory vocabulary, which the Agent Skills specification allows, since a skill may hold any files and directories beyond `SKILL.md`. (rubric **LAY-3**)

**The repository-local exception.** A committed repository-local `.agents/skills/ki-self/` source is the one direct-governance exception to installed-backpack resolution. It still publishes `scripts/rubric/items/index.ts`, is executable only when the repository explicitly declares `[skills.ki-self]`, and remains subject to the retired-runner prohibition. Its REFRESH mode names the repository-owned source rather than a backpack owner.

[Back to contents](#contents)

### 4.3 Cross-skill collision

Most conventions audit one `SKILL.md` in isolation; these check it against its **siblings**, so an audit runs the linter over the whole set, not one skill. Two skills that fire on the same request compete at selection time, so:

- No two descriptions in a set should declare the **same quoted trigger phrase**.
- Beyond exact strings, where two skills could plausibly fire on one request, **each** description names the other as the off-ramp, the reciprocal [`ki-repo-mcp`](../../../repository/ki-repo-mcp/SKILL.md) ↔ `ki-skills` pattern. A one-directional guard is a half-fix.

This promotes the per-skill _option_ of naming non-triggers into a **set-level requirement** wherever real overlap exists. (COMMUNITY, ki-agent-backpack README)

A repository may also keep lexical trigger cases at `evals/description-trigger.toml`: one table per skill, with `yes` prompts the skill should win and `no` near-miss prompts a sibling should win. Each prompt is ranked against every skill's `name` and `description` by inverse-document-frequency term overlap; a `yes` prompt ranks its skill in the top three and a `no` prompt does not rank its skill first (rubric **COLL-3**, heuristic). A near miss only meaning can route is listed under `known_lexical_misses`, reported rather than failed. A lexical pass is necessary evidence, not proof, of correct triggering.

[Back to contents](#contents)

### 4.4 Runtime portability

A portable contract describes behaviour without assuming one vendor, agent runtime, runtime-specific home, or interaction model. Name a runtime only when the text makes its boundary explicit, in one of these ways:

- A skill whose entire purpose is runtime binding declares `ki-runtime-binding: true` in its frontmatter.
- A mixed contract puts the bounded material beneath a `##`–`###### Runtime binding` heading.
- Tracked `references/sources.md` material is attribution rather than instruction, and so are a knowledge skill's graph cards in `knowledge/` and its proposals for them, which record outside usage with its sources.
- A same-line comparison may name two or more runtimes to describe their difference.

Do not use these boundaries to preserve incidental historical wording: move or rewrite a genuine portable rule until it has no vendor-specific premise. (KI)

[Back to contents](#contents)

### 4.5 General method only

A skill holds only the general method. Anything that names one owner's setup stays in the Cairn store, in `BOTS.md` or a roster soul, and never in `skills/**`: a home or repository path, a machine name, an actor from the store's roster, or dated state. So:

- A location resolves through the local KI registry; a skill names a repository by its registered name and says to resolve it with `ki repo path <name>`, never by a literal path, home folder or repositories root. A product's own documented paths are product facts and stay.
- Use role words in prose (the owner, the coordinator, the machine housekeeper) and placeholders in examples (`<bot>`, `<machine>`); test fixtures use neutral sample names.
- Rule and guidance text carries no provenance at all: no decision id, date, name of who decided or relayed it, or "replacing" or "amends" history. History lives in Git and in a change document's own decision list, and the only other place a decision's id appears is a link to its record by title. [`ki-authoring` 4.9](../../ki-authoring/references/standard-authoring.md#49-no-provenance-in-rule-text) owns the rule for every Knowledge Islands document, and its rubric item PROV-tags checks it.
- The names are the repository's own, never a skill's: its `[skills.ki-skills] private_names` table in `.ki.toml` declares `actors`, `owners`, `machines` (matched exactly as written, so a vendor's capitalised model family of the same word stays) and `roots`, and the Cairn store roster's actor folders join them where the local KI registry holds the store. Rubric **GEN-1** fails each line of a skill's files that names one, and a home path wherever the check runs; the backpack's `tests/private-names.test.ts` applies the same scan to the whole `skills/` tree. A model id is set aside, and a genuine product fact is allowed by its file and exact text in `private_names.allowed`.

[Back to contents](#contents)

### 4.6 Rules stay hard

Rules live in skills and stay hard. A check's finding is fixed in the repository, or the rule is changed by its skill's owner on the owner's word. A rule is never made to pass by an exception, an opt-out or softened wording, and a rubric item is never weakened to clear a finding.

[Back to contents](#contents)

### 4.7 Skills stand alone

A skill stands on its own. Everything an agent needs to apply it, including what it checks, can be read in the skill itself, so its readable `references/rubric.md` stays. A tool may check or automate a skill, but is never the only place its rules or checks live.

[Back to contents](#contents)

## 5. Reference

Precise detail that the rules in section 4 point to. It adds no rule; each part is read with the rule that cites it.

### 5.1 Frontmatter keys

The frontmatter keys this standard sets, with the values each takes. The rules that govern them are in [4.2](#42-skill-shape).

| Key | Value | Declared by |
| --- | --- | --- |
| `ki-applicability` | `baseline`, `detected`, `declaration-only` or `invocation-only` | Every skill |
| `ki-kind` | `governance`, `process` or `knowledge` | Every skill |
| `ki-detects` | As `ki-repo` defines | Only `ki-repo`; every other skill omits it |
| `ki-depends-on` | Single-line list of sibling skills that are composed | A composing skill |
| `ki-optional-depends-on` | Single-line list of sibling skills used when active in the same scope | A skill with an optional augmentation |
| `ki-shared-modules` | Modules the provider exposes | A provider skill |
| `ki-shared-dependencies` | Exact `provider:module` references | A dependent skill |
| `ki-supported-runtimes` | Non-empty, duplicate-free single-line flow list of `claude-code` and `chatgpt-codex` | A skill useful only from specific runtimes |
| `ki-runtime-binding` | `true` | A skill whose prose is intentionally runtime-specific |
| `ki-guild` | The guild the skill belongs to | Every skill except a repository-local `ki-self` |
| `ki-leads` | The guild the skill leads | A lead skill |

[Back to contents](#contents)
