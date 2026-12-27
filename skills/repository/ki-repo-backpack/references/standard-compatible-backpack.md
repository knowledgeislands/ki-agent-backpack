---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-26T22:21:40Z
ki-status: in force
---

# Compatible backpack standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Source and installed boundaries](#41-source-and-installed-boundaries)
  - [4.2 Capability publication](#42-capability-publication)
    - [4.2.1 Generated skill diagrams](#421-generated-skill-diagrams)
  - [4.3 Source-backpack layout](#43-source-backpack-layout)
  - [4.4 Skill capability identity](#44-skill-capability-identity)
  - [4.5 Root orientation](#45-root-orientation)
  - [4.6 Root roadmap](#46-root-roadmap)
  - [4.7 Backpack declaration](#47-backpack-declaration)
  - [4.8 Commit gate](#48-commit-gate)
  - [4.9 Ownership boundaries](#49-ownership-boundaries)
  - [4.10 Bot skill reach](#410-bot-skill-reach)

## 1. Introduction

The normative reference for a Knowledge Islands source backpack and the verified compatible payload installed from it.

The [generated rubric](rubric.md) is its checkable publication, the [sources](sources.md) record its provenance and the [exemplars](exemplars.md) show representative shapes.

[Back to contents](#contents)

## 2. Scope

A Knowledge Islands source backpack, the container its skills, subagents, evals and hooks share, and the compatible payload installed from it.

### 2.1 In scope

- The source and installed boundaries, and what a source-backpack audit can prove.
- Capability publication: applicability, the generated capability catalogue, the generated skill diagrams and the authored skill counts.
- The source-backpack layout, skill capability identity, root orientation and root roadmap.
- The backpack declaration and its capability prefix, and the backpack commit gate.
- The ownership boundaries between this standard and the skills it selects.
- The bot skill reach the shared backpack checks on a machine holding bot homes.

[Back to contents](#contents)

### 2.2 Out of scope

- Skill quality and frontmatter semantics: [`ki-skills`](../../../keystone/ki-skills/SKILL.md); agent definition quality: [`ki-subagents`](../../../agentic-ecosystems/ki-subagents/SKILL.md).
- Roadmap content: [`ki-work-roadmap`](../../../work/ki-work-roadmap/SKILL.md); the engineering toolchain and package scripts: [`ki-engineering`](../../ki-engineering/SKILL.md).
- The repository declaration, GitHub settings and whether the commit hooks exist: [`ki-repo`](../../../keystone/ki-repo/SKILL.md).
- Backpack install, activation and CLI runtime: the `ki` host, `tools-ki`.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Source backpack** | One versioned repository that co-locates the four agentic shelves, `skills/`, `subagents/`, `evals/` and `hooks/`. **Standard:** this one, [4.1](#41-source-and-installed-boundaries) |
| **Compatible installed backpack** | A verified regular-file payload acquired and registered by the `ki` host, the operation source. **Standard:** this one, [4.1](#41-source-and-installed-boundaries) |
| **Capability catalogue** | The generated, marker-bounded list of a populated skills shelf on `skills/_index.md`, the shelf's own page, derived from canonical `SKILL.md` frontmatter. **Standard:** this one, [4.2](#42-capability-publication) |
| **Functional area** | The skills that serve one function, drawn in one generated skill-area diagram. **Standard:** this one, [4.2.1](#421-generated-skill-diagrams) |
| **Capability prefix** | The stable lowercase alphanumeric prefix a backpack declares in `[skills.ki-repo-backpack]`, which every skill name it publishes begins with. **Standard:** this one, [4.7](#47-backpack-declaration) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 Source and installed boundaries

A **source backpack** is one versioned repository that co-locates four agentic shelves:

| Directory    | Source concern                                            |
| ------------ | --------------------------------------------------------- |
| `skills/`    | Agent Skills, optionally grouped by semantic category     |
| `subagents/` | Agent definitions and their source organisation           |
| `evals/`     | Behavioural evaluation scenarios and results              |
| `hooks/`     | Runtime hook payloads and installation material           |

These shelves are authored and reviewed together, but not every shelf is in the installed payload.

A **compatible installed backpack** is a verified regular-file payload acquired and registered by the `ki` host. The current payload contains `skills/`, `subagents/`, and `hooks/`. Evals remain a source-backpack concern until the host publishes that capability kind. MCP servers are separate repositories and are not a backpack capability kind.

The installed payload, not a checkout, runtime projection, cache, or repository-local `.ki/` directory, is the operation source. A nearby checkout never becomes authoritative because a name matches or a symlink points to it.

For hooks, the publishing side's part is to ship each hook as `hooks/<hook>/<hook>.sh` and list it in the payload table on `hooks/_index.md`, the shelf's page; `ki` installs and checks the payload and the user-environment manager registers it from the installed path. The backpack hooks README's [How hooks are expected to work](../../../../hooks/_index.md#how-hooks-are-expected-to-work) sets out all three parts and what `ki` does today; on a chezmoi-managed machine the third part belongs to `ki-env-binding-chezmoi`'s [hook registration standard](../../../environment/ki-env-binding-chezmoi/references/standard-chezmoi-hook-registration.md).

A source-backpack audit proves only physical source layout and source capability identity. It cannot establish a verified installed payload, selected local-development source, runtime activation link, declared-capability resolution, component conformance, or executed runtime capability. Those evidence states are host-owned and must be reported separately as observed or unavailable.

The source repository defines capability semantics and carries their source files. The `ki` host owns acquisition evidence, installation layout, registry state, runtime activation links, repository activation, public CLI grammar, generic rubric execution, reporting, transactions, migration, and support diagnostics.

[Back to contents](#contents)

### 4.2 Capability publication

The collection pass requires every skill to carry a valid `ki-applicability` classification and publishes that classification for each capability. Every process and every knowledge skill is invocation-only, governance capabilities cannot be invocation-only, and `ki-repo` is the sole detector owner. For the source backpack declaring `prefix = "ki"`, the complete baseline is exactly `ki-repo`, [`ki-authoring`](../../../keystone/ki-authoring/SKILL.md) and [`ki-keystone`](../../../keystone/ki-keystone/SKILL.md); its non-empty `ki-detects` registry must resolve every target and agree bidirectionally with all skills classified as detected. Other provider prefixes do not own baseline skills and are not required to republish the KI baseline or detector registry. Missing or contradictory applicability metadata makes publication unsafe rather than silently omitting a capability.

A compatible backpack publishes typed capabilities. The current recognised capability kind is `skill`; the other source shelves reserve their kinds until host support lands.

The installed backpack identity derives from its verified `<owner>/<repository>` installation path. Its source declaration supplies one stable capability prefix. A valid local estate contains at most one installed backpack for each prefix, so repository capabilities use their names directly without a second qualified identity.

An installed skill's physical source directory and `SKILL.md` frontmatter are authoritative. A file does not become executable merely because it appears beneath the payload root. A governed skill contributes only its rubric definition, evidence builders, and declared safe repairs to the generic host.

Runtime activation is a separate managed projection. Only the host creates or verifies activation links to a verified installed source. A source-backpack script must not install a backpack, activate user or repository capabilities, or link runtime discovery directly to its checkout.

A populated skills shelf publishes one generated capability catalogue between the `ki-repo-backpack:capability-catalogue:start` and `ki-repo-backpack:capability-catalogue:end` markers on `skills/_index.md`, the shelf's own page. A `skills/` shelf still opening on `README.md` has the catalogue read and written there until the page is renamed, as [4.3](#43-source-backpack-layout) warns. The private backpack context parses canonical `SKILL.md` YAML frontmatter and derives exact governance, process and knowledge counts, source-domain groups, full descriptions, runtime-neutral argument hints, required dependencies, and runtime bindings. Per-skill dependency lists publish formal `ki-depends-on` facts; the catalogue itself carries no diagram.

AUDIT compares the marker-bounded bytes with the deterministic rendering. Missing, renamed, removed, or changed skills therefore stale the publication mechanically. CONFORM may add a missing generated section or replace one exact marker-bounded section while preserving authored content around it. It refuses malformed skill frontmatter, unknown dependencies, duplicate capability names, unsafe files, and missing, duplicate, partial, or reversed markers rather than guessing at a repair. `ki-skills` remains the owner of individual skill quality and frontmatter semantics; this standard uses those source facts only to publish the backpack inventory.

Editing a `SKILL.md` description is authoring against `ki-skills`, and auditing with `ki-skills` alone passes over a catalogue the edit has just staled, because no skill-scoped gate but this one reads `skills/_index.md`. A frontmatter change is therefore complete only when `ki repo conform --skill ki-repo-backpack` has regenerated the catalogue and, where the skill diagrams apply, their sources, or a whole-repository `ki repo audit` has confirmed CAP-2 and CAP-4 still pass.

[Back to contents](#contents)

#### 4.2.1 Generated skill diagrams

A backpack that adopts [`ki-diagrams`](../../../authoring/ki-diagrams/SKILL.md) also publishes a set of living Archify diagrams, each derived deterministically from canonical `SKILL.md` frontmatter: the skill map and one diagram per functional area. Each labels a skill by its full name, `ki-` prefix included, and draws its shape as one of five node types: governance that is `baseline`, `detected` or `declaration-only`, `invocation-only` processes, and knowledge skills, which are invocation-only but drawn by their kind. The sublabel and legend use plain words for the five: always on, automatic, opt-in, command and knowledge.

A functional area gathers the skills that serve one function, read from what each skill does and from the declared edges between skills, wherever their folders are. A small table in the generator, not `SKILL.md` frontmatter, holds the areas, because they are a reading aid for these diagrams rather than a published fact about a skill. An area may split into titled capability groups. A skill may serve more than one area; its first area in table order is its home. A test keeps every skill in at least one area, every listed skill real, and no skill in two groups of one area.

`docs/diagrams/skill-map.architecture.json` answers what the collection holds, where it lives and what it is for, and is the index to the functional-area diagrams. Each source concern under `skills/` is one region, ordered from the foundations through the lifecycle to the specialised concerns, and within a region governance that always applies comes first and processes last. The functional areas are overlaid in place: where a concern's skills have different homes, it nests a region per home area and group, titled `<Area> · <Group>`, and each sublabel names every area the skill serves, by a short name, before its shape word. The map draws no edges, so every skill appears on it whatever its relationships.

`docs/diagrams/skill-area-<area>.architecture.json` answers, for one functional area, what its skills rely on outside it and what relies on them. The area's skills, every one of them, sit in one region titled by the area, its capability groups nested inside it; the outside skills they rely on are grouped by home area and group in regions below it, and the outside skills that rely on them in regions above it. A member whose home is another area keeps only its edges within this area, so a skill that serves several areas does not dominate each of them; its home diagram draws the rest. A solid edge is a `ki-depends-on` entry and a dashed edge a `ki-optional-depends-on` entry, and every edge points downward from the dependent to its prerequisite, including an edge between two of the area's own skills, because `ki-skills` guarantees the declared graph is acyclic. Within the region, skills that outside skills rely on sit nearest the tier above and skills that rely on outside skills nearest the tier below. Archify routes the edges within its showcase gates; a crossing remains a readability matter for review. No single all-skills dependency graph is published: the area map is the index.

Nothing in any drawing is hand-placed; regeneration repairs a renamed or moved skill.

AUDIT compares each committed source with its deterministic rendering, ignoring only the traced repository revision, and CONFORM rewrites a missing or stale source in full. The committed SVGs beside them are not compared here: finalizing at showcase quality and re-exporting it is the `ki-diagrams` refresh procedure, and that skill's manifest names the regeneration step. A backpack that has not adopted `ki-diagrams` has none of these diagrams and the criterion does not apply.

The root `README.md` does not have to repeat a numeric skill summary. When it uses the recognised complete claim — total Agent Skills followed by governance and process counts, and a knowledge count once the backpack publishes a knowledge skill — AUDIT compares those values with the same canonical frontmatter inventory. CONFORM replaces only those numeric tokens, adding or dropping the knowledge clause as the count requires, when exactly one complete claim is present and stale, preserving its links and surrounding authored prose. An absent claim is not applicable; incomplete or multiple numeric claims, unreadable source evidence, and malformed canonical frontmatter remain diagnostic because a safe replacement cannot be inferred.

[Back to contents](#contents)

### 4.3 Source-backpack layout

Every source backpack has all four directories at its physical repository root, each opening on a physical page explaining its purpose and status. A shelf's page is `_index.md`, the folder's own page, as every folder opens on it. On `skills/` the page also carries the generated [capability catalogue](#42-capability-publication):

```text
skills/       _index.md
subagents/    _index.md
evals/        _index.md
hooks/        _index.md
```

A shelf still opening on `README.md` in place of its `_index.md`, `skills/` included, is warned on until it is renamed. An empty shelf is valid. Its page distinguishes intentional reserved structure from accidental absence. MCP server source does not belong in a backpack shelf; each server remains in its independently governed `mcp-*` repository.

The source root also contains physical `CLAUDE.md`, `ROADMAP.md`, and `.ki.toml` files. Symlinked, dangling, directory-valued, device, or unreadable evidence is unsafe and does not satisfy a physical-file or physical-directory requirement.

The source backpack may have a `package.json` for its own development and verification. `ki:harness:eval`, which runs `bun evals/harness.ts`, is this standard's exact source-backpack evaluation claim and is neither an installation, activation, nor governance entry point. Other package-script ownership and complete-set validation belong to `ki-engineering`.

[Back to contents](#contents)

### 4.4 Skill capability identity

Every discovered skill root beneath `skills/` contains `SKILL.md`, and its directory name exactly matches the `name:` frontmatter.

A source backpack may group skill roots under semantic directories. Discovery therefore walks physical descendants of `skills/`, stops at a directory containing `SKILL.md`, and rejects unsafe or unreadable evidence rather than following it.

No two discovered skill roots in one source backpack share a frontmatter name. The `ki-skills` skill governs every other aspect of skill quality.

Every discovered skill name begins with the declared backpack prefix followed by `-`. A backpack declaring `prefix = "ki"` therefore publishes `ki-*` skills; one declaring `prefix = "hnr"` publishes `hnr-*` skills. The host refuses a second installed backpack claiming an existing prefix rather than asking repositories to qualify one of two competing providers.

[Back to contents](#contents)

### 4.5 Root orientation

The source-backpack `CLAUDE.md` is its runtime-bound orientation. It:

1. explains what the source backpack is and names all four shelves;
2. gives the current status of every shelf;
3. routes working conventions to the skill or document that owns each concern;
4. lists the direct `ki` audit, conform, and rubric-publication commands plus the repository test and TypeScript gates; and
5. keeps counts, statuses, payload boundaries, and command names current.

It must not present removed package aliases, repository-vendored runners, or checkout-dependent linkers as the public contract.

[Back to contents](#contents)

### 4.6 Root roadmap

A source backpack carries `ROADMAP.md` as its open-work register. The `ki-work-roadmap` skill owns roadmap profiles, horizon vocabulary, generated projections, and content discipline; this standard checks only the root file's physical presence.

[Back to contents](#contents)

### 4.7 Backpack declaration

The source root carries `.ki.toml` with `[skills.ki-repo-backpack]` declaring the backpack's stable lowercase alphanumeric capability prefix. It also declares `[skills.ki-repo]`, and a populated skills shelf declares `[skills.ki-skills]`.

```toml
[skills.ki-repo-backpack]
prefix = "ki"
```

The prefix is provider-authored metadata in the existing backpack-governance table, not a value inferred from repository identity or capability names. Changing it changes the published capability namespace and requires an explicit provider decision.

`ki-repo` separately owns the Capital's optional `territory_prefix` and territory-selection handle. The main KI backpack keeps its capability prefix `ki`, aligned with the Knowledge Islands territory handle. Specialist backpacks retain their own provider prefix: sharing the Knowledge Islands territory does not require a Techné backpack to rename its capabilities to `ki`. Territory selection resolves a Capital and its declared members, never capability-name prefixes.

The prefix `personal` is reserved for the owner's own personal backpack, which only that owner installs, so it never meets a competing provider. Other backpacks never declare it. A KI skill may refer to a `personal-*` skill, such as one that says who the owner is, as an optional augmentation under the `ki-skills` contract, used only when it is installed.

If a physical readable `.ki.toml` exists without `[skills.ki-repo-backpack]`, CONFORM may append exactly one keyless marker while preserving all existing bytes apart from normalising the trailing newline before the append:

```toml
[skills.ki-repo-backpack]
```

CONFORM does not invent a prefix, create a missing configuration, or replace or follow a symlink, directory, dangling link, special file, or unreadable path. The session coalesces repeated marker requests into one host-published proposal, but a newly appended keyless marker remains a failing declaration until the owner supplies its prefix. The host owns dry-run, transaction validation, atomic publication, rollback, and post-write re-audit.

[Back to contents](#contents)

### 4.8 Commit gate

A source backpack's committed `.githooks/pre-commit` is the canonical hook `ki-repo` composes for the backpack shape, published with its `commit-msg` as worked examples under [`assets/githooks/`](../assets/githooks/), one pair with a `package.json` and one without; copy them exactly, since `ki-repo` HOOK-4 compares each hook byte for byte.

It runs only check-only staged lints, `lint-staged` and the Syncpack check with a package and staged `rumdl check` without, and never `ki repo audit`, `ki repo conform`, `ki repo repair`, `--fix` or `--write` (`GATE-1`); the focused backpack audit runs in CI, where it refuses a commit that breaks the backpack's own container contract, so the commit hook stays simple.

The whole-project type check and `ki-skills` audit remain manual and CI gates.

The focused backpack audit also enforces `GATE-2`: when the `.ki.toml` in the index declares `ki-diagrams`, it reads the manifest, sources, viewers and receipts directly from index blobs and checks the shared receipt contract; in CI the index is the commit under test. A stale source or viewer, changed or missing receipt, missing required source or viewer, malformed manifest, unsafe file or unreadable snapshot fails closed.

Findings name staged diagram paths so the host's staged-path verdict filter cannot discard a receipt failure. A matching index snapshot passes even when unstaged working files differ: the host's `--staged` option scopes verdict paths, not evaluation bytes, so `GATE-2` gathers index evidence explicitly rather than treating working files as the snapshot. `ki-diagrams` owns the shared receipt reader; `ki-repo-backpack` materialises its declared shared modules and owns this audit integration.

Without a committed hook `GATE-1` is not applicable; `ki-repo` owns whether the hook exists, is bound and refuses when a tool it needs is missing ([ADR-KI-HARNESS-SKILLS-016](../../../../docs/decisions/ADR-KI-HARNESS-SKILLS-016-commit-gate-existence-and-content-are-owned-separately.md)). `GATE-1` reports as a warning until the hooks rollout completes.

[Back to contents](#contents)

### 4.9 Ownership boundaries

This standard governs the source container and compatible-payload boundary. Content and runtime semantics remain with their specific owners:

| Concern                                      | Owner            |
| -------------------------------------------- | ---------------- |
| Skill quality                                | `ki-skills`      |
| Agent definition quality                     | `ki-subagents`   |
| MCP server code                              | [`ki-repo-mcp`](../../ki-repo-mcp/SKILL.md)         |
| Repository roadmap content                   | `ki-work-roadmap`     |
| Engineering toolchain and package scripts    | `ki-engineering` |
| Repository declaration and GitHub settings   | `ki-repo`        |
| Backpack install, activation, and CLI runtime | `tools-ki`       |

Selecting `ki-repo-backpack` also selects its declared prerequisites: `ki-skills`, `ki-subagents`, [`ki-decision-records`](../../../authoring/ki-decision-records/SKILL.md), and `ki-work-roadmap`; coverage selects `ki-repo-mcp`, `ki-engineering`, and `ki-repo` separately when their concerns apply. This standard adds only the container and publication delta.

[Back to contents](#contents)

### 4.10 Bot skill reach

Every bot holds a minimal, computed skill set, and the shared backpack, the registered `ki-agent-backpack` checkout, checks that its skills reach each bot exactly so. A bot's computed set is the core skills, [`ki-agentic-bots`](../../../agentic-ecosystems/ki-agentic-bots/SKILL.md), [`ki-work-package`](../../../work/ki-work-package/SKILL.md), `ki-authoring` and [`ki-git`](../../ki-git/SKILL.md), plus the skills the store's `BOTS.md`, the bots' shared bootstrap, and its `BINDINGS.md`, the core local bindings, point to, plus the skills each of its work packages' primary repositories declares as `[skills.<name>]` tables: never every skill of a backpack, and nothing from a secondary repository. Each name resolves in the shared backpack, then in the backpacks the repository lists, then in the repository's own skills folder. Each bot home is matched to its roster actor in the store: the folder name, less a trailing Orca id suffix, equals the actor id exactly, and the home's Orca id agrees with the roster's. The check command can read another file in place of `BOTS.md` or `BINDINGS.md`, so a new bootstrap or core can be checked before it lands; a file the store lacks adds no pointers.

A store may keep local detail in binding topic files, `bindings/<topic>.md`, each read by path when a job touches its topic. Each opens with front matter giving when to read it (`ki-read-when`), the ids of the rows it holds (`ki-binding-ids`), and optionally its trigger words (`ki-triggers`) and the skills it serves (`ki-skills`). A topic's skills never join a bot's set: a topic is read by path, so a skill it names outside a set is reported, not failed. Where the store keeps topic-routing cases beside the topic files, the check command ranks each case against the topics' read-when text and trigger words with the same lexical ranking as `ki-skills`' description-trigger cases; the cases stay in the store because they name its own work.

`REACH-1` fails when a bot home matches no roster actor or shares one, when a bot misses a skill of its set, links a backpack or repository skill outside it, or declares a skill that resolves nowhere, where the store still holds its rule map, when a target of that map lies outside the set of a bot the rule applies to, and when a binding topic file lacks its front matter, holds an id another file holds, is missing from `BINDINGS.md` or named there without existing, names a skill that resolves nowhere, or is placed elsewhere by the core's id index, or when an id citation in `BOTS.md`, `BINDINGS.md` or a topic file points away from the file holding that id. A name on the `ki` command's retired-skill list, which the host hands every rubric, that the shared backpack no longer provides is not judged as missing, unresolved or outside a set: where a bot's set names it or its home still links it, `REACH-1` warns and names the retired skill's successor, or says it has none, so the declaring repository or the home can move to the successor. A retired name the shared backpack still provides is a live skill until its folder goes, as `ki` itself skips only a retired name no backpack provides, so it is judged like any other; so is every name without that list. It reads bot homes and the store read-only, through the local KI registry, and is not applicable where the registry, the store or the bot homes are absent, as in CI, or in any other repository. This is the one place a source-backpack audit reads a runtime home, as an observation alongside [4.1](#41-source-and-installed-boundaries), not as evidence of a verified installed payload.

The correction is diagnostic. `bun run ki:skill-reach:check` prints the per-bot table over the same engine. It reads the retired-skill list from `ki skill retired --format json`, so it reports the same retired-skill warnings, and where `ki` is missing or that command fails it says so and runs without the list. Its `--sync` relinks the matched bot homes to their sets, leaving an unmatched home alone; that writes outside the repository, so it is the owner's explicit step and never a conform action.

[Back to contents](#contents)
