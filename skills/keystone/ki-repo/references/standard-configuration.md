---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-27T10:34:25Z
ki-status: in force
---

# The `.ki.toml` contract

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 The shared file & the compliance marker](#41-the-shared-file--the-compliance-marker)
  - [4.2 Presentation neighbourhoods](#42-presentation-neighbourhoods)
    - [4.2.1 Neighbourhood banners](#421-neighbourhood-banners)
    - [4.2.2 Layout rules](#422-layout-rules)
  - [4.3 Backpacks and the skills namespace](#43-backpacks-and-the-skills-namespace)
    - [4.3.1 Declaring backpacks and skills](#431-declaring-backpacks-and-skills)
    - [4.3.2 Resolution](#432-resolution)
    - [4.3.3 The out-of-list exception](#433-the-out-of-list-exception)
    - [4.3.4 Vendored skills](#434-vendored-skills)
  - [4.4 Marker vs config tables](#44-marker-vs-config-tables)
  - [4.5 Validate your own table](#45-validate-your-own-table)
  - [4.6 Declared divergences](#46-declared-divergences)
  - [4.7 Overridable vs fixed](#47-overridable-vs-fixed)
  - [4.8 Territory and Capital](#48-territory-and-capital)
  - [4.9 Territory selection](#49-territory-selection)
  - [4.10 Coverage enforcement](#410-coverage-enforcement)
  - [4.11 Repository kind](#411-repository-kind)
  - [4.12 Scaffolding & ownership](#412-scaffolding--ownership)
  - [4.13 Local registry](#413-local-registry)
- [5. Reference](#5-reference)
  - [5.1 The repository table, annotated](#51-the-repository-table-annotated)
  - [5.2 The coverage detection signals](#52-the-coverage-detection-signals)

## 1. Introduction

Every Knowledge Islands repo carries one shared configuration file, `.ki.toml`, and this standard says what that file means and how the skills that read it share it. `ki-repo` owns the contract because **a Knowledge Islands repo is defined by carrying this file**: its presence is the compliance marker, and `ki-repo` governs the repo's compliance. Every other standard-holding skill reads its own table within it.

The look of the TOML, its key case, quoting and comments, is the `ki-authoring` skill's; see its `standard-toml.md` reference. This document governs the _contract_: the file's meaning and the cross-skill protocol. The sources behind these rules are in [the sources file](sources.md).

Sections 1 to 4 explain the contract and the reason for each rule. The precise material, an annotated example of the repository table and the table of coverage detection signals, is in [section 5](#5-reference), and the rules point to it where they need it.

[Back to contents](#contents)

## 2. Scope

The meaning of `.ki.toml` and the protocol between the skills that read it.

### 2.1 In scope

- The shared file, its conformance header and its role as the compliance marker.
- Presentation neighbourhoods and the layout rules `ki-repo` checks.
- The `[repo]` backpack list, the `[skills]` namespace, how a bare skill name resolves, and how a repository declares a vendored skill.
- Marker and config tables, validating a skill's own table, declared divergences, and what is overridable.
- Territory and Capital, territory selection, and coverage enforcement.
- The repository kind fields, scaffolding and ownership of tables, and the local registry.

[Back to contents](#contents)

### 2.2 Out of scope

- The TOML formatting style: `ki-authoring`'s [TOML formatting standard](../../ki-authoring/references/standard-toml.md).
- The schema of any other skill's table: the skill that owns it.
- The rest of the repository standard: [the repository standard](standard-repository.md).

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Compliance marker** | The presence of `.ki.toml` at a repository's root, which declares it a Knowledge Islands–compliant repo and gates the coverage cascade. **Standard:** this one, [4.1](#41-the-shared-file--the-compliance-marker) |
| **Neighbourhood banner** | The exact three-line comment introducing one of the stable `.ki.toml` neighbourhoods: Foundation, Repository shape, Governance and runtime, Change management, Relationships. **Standard:** this one, [4.2.1](#421-neighbourhood-banners) |
| **Bare name** | A skill's declaration key under `[skills]`, bound to exactly one provider among the declared `backpacks`. **Standard:** this one, [4.3.2](#432-resolution) |
| **Skill mode** | A `[skills.<name>]` table's host-owned `mode`: `"current"`, the default, links the skill from its backpack; `"vendored"` keeps a committed copy that the host leaves alone. **Standard:** this one, [4.3.4](#434-vendored-skills) |
| **Marker table** | A `[skills.<name>]` table whose presence declares that the skill governs the repo. **Standard:** this one, [4.4](#44-marker-vs-config-tables) |
| **Config table** | A `[skills.<name>]` table carrying per-repo declarations the skill reads. **Standard:** this one, [4.4](#44-marker-vs-config-tables) |
| **Declared divergence** | A recorded departure from a skill's default, kept in that skill's own table so it reads as a choice, not drift. **Standard:** this one, [4.6](#46-declared-divergences) |
| **Capital** | The repository governing a territory: the one whose `capital` equals its own `repository`. **Standard:** this one, [4.8](#48-territory-and-capital) |
| **Territory handle** | A Capital's explicit `territory_prefix`, or its local registry key when the prefix is absent. **Standard:** this one, [4.9](#49-territory-selection) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 The shared file & the compliance marker

A repo declares its configuration in **one** `.ki.toml` at its root — not one file per concern. It is shared: several skills may read it, each from its own section. This keeps a repo's declared config in a single reviewable place and lets a skill discover what it needs without a bespoke file.

Its **presence is the marker of a Knowledge Islands–compliant repo**, and the **gate of the coverage cascade** (below): a repo that carries `.ki.toml` has opted into the house standards, and the standard-holding skills are what hold it to them, each reading its own table where it needs declared config. Onboarding a repo (adding the file) is the act of making it compliant; `ki-repo` requires it as a Layer-1 root file, is the skill that audits it, and — because it is the gate — is also the skill that checks the repo declares the other standards that govern it (_Coverage enforcement_, below).

Every file opens with this exact lightweight declaration:

```toml
# Knowledge Islands repository configuration.
# Its presence declares conformance with the Knowledge Islands repository standard.
```

The header makes the marker legible without requiring a reader to know the filename contract. A future specification may replace the second line with a stable reference, but repositories use this exact wording until that reference exists.

[Back to contents](#contents)

### 4.2 Presentation neighbourhoods

The neighbourhood banners, and the layout rules `ki-repo` checks.

#### 4.2.1 Neighbourhood banners

A compact `.ki.toml` with at most two declared skill roots beyond the required `ki-repo` and `ki-authoring` foundation MAY omit neighbourhood banners, although `ki-authoring` asks every file to use them. A substantial file with three or more additional skill roots MUST use the exact three-line `Foundation` banner and at least one other needed banner from this stable sequence:

- **Foundation** — `[repo]`, `[skills.ki-repo]`, `[skills.ki-authoring]`, and their immediate configuration.
- **Repository shape** — the primary repository kind and its structural adapters.
- **Governance and runtime** — general governance capabilities, bindings, runtime-specific adapters, and their owner configuration.
- **Change management** — the work selector, selected adapter, housekeeping, and related delivery capabilities.
- **Relationships** — adopted relationship capabilities.

Use only the neighbourhoods the repository needs. Foundation stays first: `[repo]` remains the first table, `[skills.ki-repo]` the first skill root, and `[skills.ki-authoring]` follows the repository contract it presents. After that, owner affinity takes precedence over a global alphabetic sort. Within a neighbourhood, keep a skill's explicit root and all of its subordinate configuration contiguous, with the root before any child table or dotted child assignment. Otherwise retain a stable local order; alphabetic order is useful only where it does not separate an owner from its adapters or configuration.

Neighbourhood comments are navigational and carry no consumer-visible semantics. The exact conformance header and its following blank line remain the first bytes of the file; the neighbourhood banners follow them, with no other decorative rule. `ki-authoring` owns their TOML presentation, including the strong preference for compact dotted child keys when a complete entry remains readable on one line and the nested-table escape for complex records.

Each used banner MUST use the exact three-line comment form, appear at most once, introduce a non-empty declaration group, and follow the sequence above. An owner block MUST NOT cross a neighbourhood banner. `ki-repo` mechanically diagnoses these source-level rules without reserialising TOML or assigning every skill to a hard-coded neighbourhood. `ki-authoring` retains the judgment of whether a non-foundation declaration is placed under the most meaningful banner.

[Back to contents](#contents)

#### 4.2.2 Layout rules

Every `.ki.toml` follows the `ki-authoring` TOML layout rules. `ki-repo` checks three of them mechanically as `FILES-10`, on the source text rather than the parsed data:

- Exactly one blank line precedes every table heading and every neighbourhood banner. A comment attached directly above a heading belongs to it, so the blank line comes before the comment.
- Every array is multiline: the opening bracket ends its line, each element sits on its own line with a trailing comma, and the closing bracket has a line of its own.
- An ordinary skill subtable such as `[skills.<skill>.<key>]` is a data map whose keys are data: roadmap `areas`, [`ki-dodecakrisis`](../../../acquire/ki-dodecakrisis/SKILL.md)' `mailboxes`, client names, check names, served-URL prefixes ([`ki-engineering`](../../../repository/ki-engineering/SKILL.md)'s `served_urls`), the working-area keeps of `[skills.ki-repo.working-areas]`, whose `keep` array names the `+/` and `-/` entries a repository holds past their limit (`WORK-3`, `WORK-4`), zones, sites, templates, client names, model tiers, budget surfaces and lifecycle states. A subtable that groups fixed fields fails; those keys belong in the skill table, as [`ki-repo-dotfiles-chezmoi`](../../../repository/ki-repo-dotfiles-chezmoi/SKILL.md)'s boolean `mcp_render` sits in `[skills.ki-repo-dotfiles-chezmoi]`, never as a `[skills.ki-repo-dotfiles-chezmoi.mcp_render]` subtable. An array-of-tables heading such as `[[skills.ki-repo-tools.assembled]]` declares an element of a schema-defined record array and is permitted; the owning skill validates that array and its records. A retired skill's leftover tables, such as `[skills.ki-trades]`, are `STRUCT-2`'s to report, so this rule does not read them; the retired `[skills.ki-repo.territory]` is not exempt.

`FILES-10` fails in the Knowledge Islands territory and warns elsewhere, as the roadmap's bare-area-list check does. Its enforcing Capital is the canonical identity `https://github.com/knowledgeislands/ki-principal`, resolved through the local registry as [Territory and Capital](#48-territory-and-capital) describes. Only repositories listed in that Capital's `territory_members`, including the Capital itself, receive strict enforcement. Short territory or backpack prefixes do not determine this policy. An unavailable or ambiguous Capital reads as outside the enforcing territory, so the check warns rather than fails.

[Back to contents](#contents)

### 4.3 Backpacks and the skills namespace

How a repository names its backpacks and declares its skills, how a bare name resolves, and the one exception.

#### 4.3.1 Declaring backpacks and skills

A repository names the backpacks that provide its skills once, in `[repo]`, and declares each governing skill by its **bare name** under the `[skills]` namespace. A skill that needs declared config owns **exactly one** table there, named for the skill, and may nest sub-tables under it (e.g. `[skills.<name>.checks]`). An annotated example of the `[repo]` table and a `[skills.ki-repo]` table is in [5.1](#51-the-repository-table-annotated).

`[skills]` is a namespace, not a skill: it makes "this key is a declaration" structural rather than a guess about how the key is spelled. A repository-level setting that belongs to no skill lives in `[repo]` and is never mistaken for one.

`[skills.ki-repo]` carries repository identity and declared facts the auditor checks:

- `repository` is mandatory and is the canonical HTTPS GitHub home (`https://github.com/<owner>/<repository>`), checked against GitHub's repository identity.
- `title` and `description` are mandatory: title exactly matches the README H1, while description exactly matches GitHub and package.json where those surfaces exist.
- `visibility` (`"public"` | `"private"`, matched against GitHub) and `license` (an [SPDX License List](https://spdx.org/licenses/) identifier, default MIT when unset, matched against the live GitHub license, the `LICENSE` file, and `package.json` `"license"`) are independent: a private repo may be MIT, a public repo proprietary. Use [Choose a License](https://choosealicense.com/) as selection guidance; use `"UNLICENSED"` for all-rights-reserved proprietary.
- `capital` is mandatory and names the repository's territory Capital as a full canonical HTTPS GitHub URL with the same grammar as `repository`; a Capital names itself. [Territory and Capital](#48-territory-and-capital) defines how it is checked.

Another required key, `supported_runtimes`, is a **repo-wide** fact — the agent runtimes this repo supports. It lives on `[skills.ki-repo]` rather than `[skills.ki-repo-backpack]` because it drives orientation and runtime-bound capabilities across the whole repo, not just the four-part backpack; a non-backpack KI repo can support runtimes too. Native activation resolves it to each runtime's discovery path (Claude Code → `.claude/`, ChatGPT Codex → `.agents/`; see the runtime feature-coverage matrix in `SDR-KI-HARNESS-002`). The key is required: support is a stable repository capability, never inferred from the directories present at a moment in time.

Values must name a recognised runtime (`claude-code`, `claude-desktop`, or `chatgpt-codex`), must be non-empty, and must not repeat — the auditor's `RUNTIMES-1` FAILs otherwise. The retired `codex` identifier is rejected with recovery guidance; it is not a compatibility alias.

**Working-area keeps.** A repository may keep a working-area entry past the age limits of `WORK-3` and `WORK-4` by listing it under `keep` in `[skills.ki-repo.working-areas]`, each entry as `"+/name"` or `"-/name"` with its reason in a TOML comment. A keep naming nothing is reported as information, so that stale keeps are cleared.

```toml
[skills.ki-repo.working-areas]
keep = [
  "+/reference-pack", # standing reference the team still reads
]
```

**Housekeeping.** A repository declares its own recurring upkeep under `jobs` in `[skills.ki-repo.housekeeping]`, each entry the id of its row in the chezmoi jobs register, a row that names the repository in its `repository` field; `HOUSE-1` and `HOUSE-2` check the rows and each job's last run under [4.16](standard-repository.md#416-repository-housekeeping).

```toml
[skills.ki-repo.housekeeping]
jobs = ["ki-cairn-store-layout-check"]
```

**Every repository declares every runtime.** A Knowledge Islands repository lists all three recognised runtimes and keeps the folders and ignores each needs; a narrower list is an evidenced exception, never the default. The repository records the exception as the declared divergence `all-runtimes = false` in `[skills.ki-repo.checks]`, commented with the evidence for it, and `RUNTIMES-7` warns on a narrower list that records none. A runtime-specific skill is linked only into its own runtime's folder, the `-claude` skills into `.claude/skills/` and their ChatGPT counterparts into `.agents/skills/`, as its `ki-supported-runtimes` declares under [`ki-skills`](../../ki-skills/SKILL.md).

Runtime environment coverage follows that declaration rather than being opt-in. Every repository declares portable [`[skills.ki-env-binding]`](../../../environment/ki-env-binding/SKILL.md) and [`[skills.ki-env-tokenomics]`](../../../environment/ki-env-tokenomics/SKILL.md), each of which also covers every declared runtime through its runtime references. A runtime family's checks in either skill also run where that skill's table sets the family's own fixed key, `claude_binding = true` or `chatgpt_binding = true` on the binding table and `claude_evidence = true` or `chatgpt_evidence = true` on the tokenomics table, as each skill sets, even where `supported_runtimes` leaves the family out. Beyond those:

- A repository supporting `claude-code` or `chatgpt-codex` also declares [`[skills.ki-env-housekeeping]`](../../../environment/ki-env-housekeeping/SKILL.md).

The housekeeping skill's `chatgpt` runtime reference audits local Codex memory but never automatically deletes sessions; its app-server remains experimental and requires separate reviewed acquisition and deletion.

The housekeeping table explicitly declares `auto_memory` once for every supported runtime, or overrides it for one runtime family with that family's own fixed key on the same table, `claude_auto_memory` or `chatgpt_auto_memory`, as `ki-env-housekeeping` sets, as `disabled`, `transition`, or a human-approved, project-scoped `enabled` opt-in. `RUNTIMES-2` derives the mandatory set and checks both local declarations and host-resolved repository activation. Its CONFORM action requests one native host proposal for missing capabilities; it never writes a sibling-owned table, creates a runtime link, selects a provider, or changes user configuration itself. Missing, ambiguous, incompatible, unavailable, untrusted, or altered activation evidence fails closed under the host's ownership.

- The table name **matches the skill's `name`** exactly, so the owner is unambiguous and the file reads as a map of skill → its settings.
- A skill reads **only its own table** and never reaches into another skill's — the table boundary is the schema ownership boundary. If two skills need the same fact, it still lives under whichever skill owns it, and the other resolves it from there. `ki-repo` owns the shared file-level contract and required foundation scaffold; each skill may conform its own table while preserving every other table.

[Back to contents](#contents)

#### 4.3.2 Resolution

A bare name binds to exactly one provider, resolved against the declared `backpacks` list rather than against whichever backpacks happen to be installed — so a version-controlled file means the same thing on every machine.

- Exactly one declared backpack provides the skill → it binds, and its qualified identity is derived rather than written.
- No declared backpack provides it → an error naming the skill and the declared list.
- More than one provides it → an error requiring explicit qualification.

A table for a skill merged away or retired is stale. The `ki` command resolves every declared skill table first and stops on a name no declared backpack provides unless that name is on its retired list, the one source of retired skill names, each with the skill that takes in its settings; a skill merged away or retired joins that list in a release by tools-ki's owner. The `ki` command skips each such table and hands it to `ki-repo`, which WARNs on it (`STRUCT-2`), naming the skill that takes in its settings, as [the repository standard](standard-repository.md#412-coverage-cascade) sets.

Declaring a skill is separate from configuring it. `[skills.ki-guides]` with no keys is a marker; a skill is never declared as a side effect of one of its sub-tables. State the root table explicitly even where TOML would create it implicitly, so a declaration never depends on whether the skill happens to carry configuration.

[Back to contents](#contents)

#### 4.3.3 The out-of-list exception

A skill drawn from a backpack outside the declared list keeps a quoted, fully-qualified key, so the exception stays visibly exceptional:

```toml
[skills."otherowner/other-backpack:ki-example"]
```

This is the only place a qualified key appears in the file.

[Back to contents](#contents)

#### 4.3.4 Vendored skills

A repository may hold a skill as a committed copy rather than as a link to its backpack, so the copy stays fixed while the backpack moves on. It declares this with the host-owned `mode` key in the skill's own table, and records the backpack commit the copy came from in `commit`:

```toml
[skills.ki-meeting]
mode = "vendored"
commit = "063b2195c53dbb002aa7281dadc23a4f96abfa3e"
```

- **`mode`** is `"current"` or `"vendored"`. `"current"`, or no `mode`, is the ordinary declaration: the skill resolves to its backpack and the host links it. Any other value makes the declaration invalid.
- **A vendored skill** keeps its copy as a physical directory at `.agents/skills/<name>/` with a `SKILL.md` naming it, and, where `claude-code` is a supported runtime, a relative `.claude/skills/<name>` link to that directory. Both are committed, so the repository's own ignore rules re-include them.
- **`commit`**, optional and read only for a vendored skill, is the full lower-case hash of the backpack commit the copy was taken from.

The host resolves a vendored skill to no backpack. It runs none of the skill's operations, never activates or links it from a backpack, never replaces or removes its copy or links, and refuses to add or remove it; the skill still satisfies another declared skill's dependency on its name. Where `commit` is recorded, the host's audit compares the copy with the skill's directory at that commit and reports drift as a warning on the `ki-repo` report, for the owner to resolve by refreshing the copy or recording the commit it now matches; no repair or conform action rewrites the copy. A copy the audit cannot check, because the commit or the backpack's history is out of its reach, is reported as information, not a warning, since a copy that cannot be checked is not thereby wrong. Where the backpack's current version of the skill differs from the one at `commit`, the audit adds an information-level note that the backpack has moved on past the copy, so the owner can choose when to refresh it; the copy is not wrong for being behind. The repository-local `ki-self` is never vendored, nor is `ki-repo`, which checks the vendored copies. Where `claude-code` is not a supported runtime, the repository keeps no `.claude/skills/<name>` link for a vendored skill.

`mode` and `commit` belong to this contract, not to the skill: the host keeps them from the configuration it hands the skill, so a skill validating its own table never sees them. `RUNTIMES-6` checks the copy's shape and the two keys' values, and every other reader of the file, the Wayfinder among them, uses the same names and rules.

[Back to contents](#contents)

### 4.4 Marker vs config tables

A `[skills.<name>]` table plays one or both of two roles:

- **Marker (opt-in)** — its _presence_ declares "this skill governs this repo." The bare header is enough; it needs no keys.
- **Config** — it carries per-repo declarations the skill reads (data the standard fits to, or `[…checks]` divergences).

The two are separable: a base on the canonical zone names declares a bare `[skills.ki-repo-kb]` (marker only, no keys); a base that renames a zone adds a `[skills.ki-repo-kb.zones]` alias (config). The marker/opt-in skills include `ki-engineering`, [`ki-decision-records`](../../../authoring/ki-decision-records/SKILL.md), [`ki-specs`](../../../authoring/ki-specs/SKILL.md), [`ki-guides`](../../../authoring/ki-guides/SKILL.md), [`ki-repo-kb`](../../../repository/ki-repo-kb/SKILL.md), the website family, MCP, skills, and subagents. `ki-repo` is the **bedrock marker** — the file's very presence is what makes the repo a ki-repo. `ki-authoring` governs every markdown repo, but it is **declared, not assumed**: every repo carries a bare `[skills.ki-authoring]` table like any other coverage (a missing one is a FAIL — `authoring-baseline`, [ADR-KI-HARNESS-005](../../../../docs/decisions/ADR-KI-HARNESS-005-validate-down-ki-toml-contract.md)). There is no injected/cascade-exempt baseline: coverage is purely what the config declares (ADR-KI-HARNESS-007).

So **what an absent table means is per-skill**, and that is exactly what _Coverage enforcement_ (below) checks:

| Table absent | Means |
| --- | --- |
| `[skills.ki-repo]` (the file) | not a ki-repo — the marker itself (bedrock; missing file is a FAIL) |
| any other marker skill's table | not opted into that standard — a coverage WARN _if_ the repo shows that skill's artifacts |
| `ki-authoring` | a bare `[skills.ki-authoring]` marker — declared like any coverage, not assumed (FAIL if missing) |

Every declared governance root also commits the repository to a complete **resolvable native capability**: `ki repo audit` and `ki repo conform` must resolve its compatible registered operations only from the verified active installed collection before any operation runs. A declaration is not a request to vendor a manifest or payload into the repository.

Process skills (`ki-work next`, `ki-work plan`, `ki-work implement`, `ki-work accept`, and `ki-work recap`) remain global process tooling, not target-local governance contracts, and are not declared in `.ki.toml` as process skills. The one exception is `[skills.ki-work]`, which carries the repository's forward-work adapter selector, `adapter`, under `ki-work`'s [selection rule](../../ki-work/references/standard-change-management-adapters.md#41-selection); it declares which adapter the repository uses, not the process modes. Human-led repository review is a mode of the declared `ki-repo` capability, not a separate configuration table.

[Back to contents](#contents)

### 4.5 Validate your own table

A skill **validates its own table and only its own**: it warns on a key (or sub-table entry) under its table that it doesn't recognise — a typo or a stale option should surface, not silently do nothing — and advises dropping one that merely restates a default. It leaves every other skill's table untouched, even keys it can't interpret. **Validate down, ignore across.** (`ki-repo` is the reference: it warns on a key in `[skills.ki-repo]` that no standard documents for that table, its own or [`ki-work-roadmap`](../../../work/ki-work-roadmap/SKILL.md)'s for `repo_code`, and on an unknown `[…checks]` entry, notes a redundant one, and never inspects another skill's table.) The same boundary governs conformers: a skill may change its own table, never another's.

[Back to contents](#contents)

### 4.6 Declared divergences

Where a skill's standard allows a repo to diverge from a default, record that **in the skill's own table** so it reads as a declared choice, not drift. The _shape_ is the owning skill's business — `ki-repo`, for instance, carries a `[…checks]` sub-table of booleans where any check set against its org default is the divergence:

```toml
[skills.ki-repo.checks]
wiki = false   # this repo keeps a Wiki — deliberate, not drift
```

The owning skill's auditor then reports the divergence as an acknowledged note rather than a failure. Adopt the same principle for any skill that needs declared, reviewable per-repo overrides: the divergence lives under that skill's table, is commented with its _why_, and is validated by that skill (an unrecognised key warns).

For a wholly owned file that needs a safety exception, the owning skill may use a nested map of exact filenames to non-empty reasons. The declaration protects only the named destructive conform write; it remains a warning and never supplies a second local template or arbitrary configuration delta.

[Back to contents](#contents)

### 4.7 Overridable vs fixed

A skill's standard fixes its model; a base or repo may declare **only** the keys that skill documents as overridable, and nothing else is a config knob. Two kinds of declaration are overridable: **data** the standard reads to fit a target (e.g. `ki-repo-kb`'s zone aliases, `required_frontmatter`, and `preflight`), and **divergences** from a default (the `[…checks]` booleans above). Everything not so documented is **fixed** by the standard — a target does not redefine it in config. This split is what keeps target-specificity declared-and-auditable rather than forked into a coupled skill: where a target differs, it differs through a documented key, not a bespoke `<target>-*` extension skill.

So the option set is **authored, not implicit**: each skill with declarable keys defines and can emit or conform its commented schema/default fragment, so an author sees exactly what may be set and an undocumented key warns (validate-down). `ki-repo` separately owns the file-level contract and required foundation markers. A target-specific need that no documented key can express is a signal to **generalise it into the standard** (a REFRESH candidate), not to invent an ad-hoc key or fork a skill.

[Back to contents](#contents)

### 4.8 Territory and Capital

Every repository belongs to exactly one territory, governed by its Capital. `[skills.ki-repo].capital` is required in every `.ki.toml`: a full canonical HTTPS GitHub URL (`https://github.com/<owner>/<repository>`, lower-case owner and name drawn from `[a-z0-9._-]`), compared as an exact string with the Capital's own `[skills.ki-repo].repository`. A Capital is the repository whose `capital` equals its own `repository`. There is no default, alias, or inference at read time; a missing or malformed declaration FAILs.

Only a Capital declares territory membership, and it must, directly in `[skills.ki-repo]`:

```toml
[skills.ki-repo]
repository = "https://github.com/owner/capital"
capital = "https://github.com/owner/capital"
territory_name = "Example territory"
territory_members = [
  "https://github.com/owner/capital",
  "https://github.com/owner/member",
]
```

`territory_name` is a non-empty string. `territory_members` is a non-empty array of canonical HTTPS GitHub URLs, without duplicates, sorted in ascending string order, and including the Capital itself. An optional `territory_prefix` is a lower-case slug matching `^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$`. Only a Capital may declare any of these three keys. The retired `[skills.ki-repo.territory]` table, with `name` and `members`, is never read: it FAILs with the remediation to move them to `territory_name` and `territory_members` and remove the table.

Agreement between a declaration and its Capital is checked only through the local registry (`$KI_STATE_HOME/registry.toml` when `KI_STATE_HOME` is set, otherwise `$XDG_STATE_HOME/ki/registry.toml`, otherwise `~/.local/state/ki/registry.toml`). The auditor reads each registered checkout's own `.ki.toml` and identifies it by the `[skills.ki-repo].repository` declared there, never by the registry entry; two registered checkouts declaring one URL are ambiguous. It never scans the filesystem.

- **A member** WARNs `territory policy lives in <capital>, not available here` when its Capital is not registered locally, FAILs when the Capital is registered more than once, is not a Capital, or does not list the member, and passes otherwise. A registered checkout whose `.ki.toml` cannot be read or parsed declares nothing; when the registry entry's own `repository` claims the Capital and no readable checkout declares it, the member FAILs with `registered checkout at <path> has an unreadable .ki.toml` instead of the unavailable WARN.
- **A Capital** FAILs when a member it lists is registered locally but declares a different or missing `capital`; a member not checked out here is reported as information only.

The `TERR` rubric family carries these rules: `TERR-1` (capital declared), `TERR-2` (territory declaration shape) and `TERR-3` (registry-backed agreement). CONFORM inserts `capital` directly after the `title` line of `[skills.ki-repo]`, or after `repository` when there is no title, but only when the value is inferable: a repository declaring a territory is its own Capital, and otherwise exactly one registered Capital must list the repository. Any other case is left for the owner to declare.

[Back to contents](#contents)

### 4.9 Territory selection

The accepted [territory-selection decision](https://github.com/knowledgeislands/ki-principal/blob/main/admin/governance/decisions/ADR-KI-PRINCIPAL-002-territory-derived-repository-selection.md) derives working-set selection from the Capital's authoritative `territory_members`. This selection grants no jurisdiction, cross-repository write permission or acceptance authority.

A territory's handle is its Capital's explicit `territory_prefix`, or its Capital's local registry key when the prefix is absent. An explicit prefix selects the Capital itself, never repositories whose names begin with that prefix. A prefixed Capital's registry key remains local identity metadata and is not a second territory alias. Resolve handles across registered Capitals, reject malformed naming metadata and duplicate handles, and reject a registry-key fallback that collides with another Capital's explicit prefix. Canonical repository URLs identify membership; the registry resolves their local checkout paths. Knowledge Islands Principal's chosen handle is `ki`.

The handle `personal` is reserved for an estate owner's own territory. It is the one word that territory uses everywhere: its Capital's `territory_prefix`, its alias, the territory segment of its work ids, any territory code it declares and, in capitals, the stem of its members' roadmap `repo_code` values, as in `PERSONAL-PRINCIPAL`. No other territory takes it, and it never names a public brand or organisation, so a `PERSONAL-` identifier in a public repository says only that the work is the owner's own. A territory code may therefore equal a one-word handle. The reserved word replaced the earlier `KB` prefix across the board.

KI and mgit share these selection rules:

- `-t, --territory <handle>` selects exactly the named Capital's declared territory; `--estate` selects the caller's registered estate. These scopes are mutually exclusive and cannot accompany an explicit repository selection. Each caller retains its native default when neither scope nor explicit repository selection is given.
- Repeated `--filter <prefix>` values match the repository checkout directory's basename, literally and case-sensitively, with OR semantics. Prefixes must be non-empty. A filter only narrows the selected scope, including a caller's native default, and is applied before Git worktree expansion. Glob syntax has no special meaning; there is no legacy glob option or Cairn alias.
- Validate scope, Capital and membership metadata, complete member registration, identity ambiguity and the naming metadata needed for every candidate before filtering. A missing registration or ambiguous member is a failure even when a filter would exclude it. Then validate the selected physical roots and each caller's runtime requirements. An unavailable selected checkout, empty selection or zero filter matches fails before any operation; an unavailable checkout excluded by the filter does not prevent the remaining selected operations.
- Caller-specific command eligibility and native defaults remain owned by that caller. Neither filtering nor worktree expansion changes membership or the scope's authority.

The read-only machine endpoint is `ki territory roots --null --territory <handle> [--filter <prefix>...]`, or `ki territory roots --null --estate [--filter <prefix>...]`; the short flag `-t` has the same meaning, and `--filter` has no short letter. It returns deterministic, deduplicated registered primary checkout roots as NUL-delimited absolute paths. Resolve and validate the complete request before writing any stdout bytes. Failure emits diagnostics on stderr and a non-zero exit status, with no partial roots. Other tooling may consume this endpoint as a buffered selection interface without importing KI runtime or authority rules.

[Back to contents](#contents)

### 4.10 Coverage enforcement

The file's presence is the **gate of an audit cascade**. Once a repo is confirmed a ki-repo (it carries `.ki.toml`), `ki-repo`'s auditor checks that the repo **declares an opt-in table for every governance skill whose applicability is detectable in it**. A detected-but-undeclared signal FAILs ("looks governed by `ki-<skill>` but declares no `[skills.ki-<skill>]`"); a declared-but-undetected table WARNs as a possibly stale opt-in, unless the `ki-depends-on` closure of another declared skill requires it, as [`ki-repo-backpack`](../../../repository/ki-repo-backpack/SKILL.md) requires [`ki-subagents`](../../../agentic-ecosystems/ki-subagents/SKILL.md), because the host will not run that skill without it.

Documentation is mechanically owned:

- content under `docs/decisions/` (or a Knowledge Base's `admin/governance/decisions/`) requires `ki-decision-records`;
- content under `docs/specs/` requires `ki-specs`;
- content under `docs/guides/` requires `ki-guides`;
- content under `docs/design/` requires [`ki-design`](../../ki-design/SKILL.md).

The gate is what prevents a **false positive**: a plain git repo that has, say, an `eleventy.config` but **no `.ki.toml`** is not a ki-repo, so it is never told to declare a website table. It simply takes the `ki-config` required-file FAIL. Coverage is only ever considered _after_ the marker confirms a ki-repo.

The detection signals `ki-repo` uses, from one recursive tree read and `package.json`, are in the table in [5.2](#52-the-coverage-detection-signals), each with the opt-in table it expects.

For the work model's tolerance window the old `+/_CHECKPOINTS/` subarea still satisfies the `ki-work-package` signal, and each thread-model area present, `+/_CHECKPOINTS/` or `+/_THREADS/`, adds one COV-1 warning naming its new home, the Cairn store's `work/<territory>/<id>/`, until its territory's migration moves it. A `+/_WORK/` folder is not a signal: a work package lives in the Cairn store, so a `+/_WORK/` left in a repository adds one COV-1 warning that it is out of place, naming the same home. A declared `[skills.ki-work-package]` is backed, and not warned as a stale opt-in, when the repository's root `AGENTS.md` carries the orientation section of `ki-work-package`'s [standard](../../../work/ki-work-package/references/standard-work-package.md#418-a-repository-stands-on-its-own), naming the Cairn store work package it serves, read only within that section. A declaration without it warns to add the orientation section or remove the opt-in, rather than asking whether it is stale. The orientation backs a declaration without requiring one, so a repository that serves a store package and leaves the capability undeclared takes no finding.

This is the **one place** `ki-repo` reads across skill tables. It normally reads only table **presence**; app discovery also consumes the core-owned `site-root` solely to locate the selected Vite config and package manifest, and each website implementation signal reads the core's `implementation` and `stack` values solely to see whether that implementation, or the static stack, is selected. The website core still owns and validates those values, preserving _validate down, ignore across_ for its contents. It is an **audit-time enforcement** run by `repo`'s auditor, not behaviour baked into the regular use of each skill. A repo opts out of a single signal with a `coverage-<skill> = false` entry under `[skills.ki-repo.checks]`; the auditor emits an informational note so that deliberate non-activation remains explicit. Website keys are independent: `coverage-website`, `coverage-website-content`, `coverage-website-interactive`, and `coverage-website-cloudflare` do not disable one another.

No marker table is decorative — each is read by code. Most are read by their **owning** skill's auditor too (`-engineering`/`-kb`/`-website`/`-website-cloudflare`/`-mcp` each read their own table when run). `ki-skills` and `ki-subagents` are the documented exception: their checkers lint artifact sets (`SKILL.md` files or native agent projections), not a repo's config, so their opt-in tables are read only by `ki-repo`'s coverage check and carry no keys. `ki-subagents` reads one value across, `supported_runtimes` under `[skills.ki-repo]`, solely to decide which runtime reference's checks apply, leaving its validation to `ki-repo`.

[Back to contents](#contents)

### 4.11 Repository kind

`[skills.ki-repo]` owns the mandatory `repo_type` and `primary_shape` fields.

- `repo_type` is exactly `project` or `kb`.
- A Project names a declared core shape in `primary_shape`, using `ki-repo-project` for a general Project, which needs no table of its own.
- A Knowledge Base writes `primary_shape = "ki-repo-kb"` and a duplicate-free `store_roles` array containing `notes`, optionally `shared`, `sources` and `legacy`. `shared` names the partial knowledge base a host links into its zones, its [shared store](standard-repository.md#421-kind-and-stores), declared only in the host.

A Project may write `store_roles = ["sources"]`, the `sources` role only. These are role names, not paths or local-machine bindings: `KIND-1` fails any other value, a path included. A principal repository, one whose `capital` names itself or whose name ends `-principal`, is a Knowledge Base, under [the repository standard's 4.2.1](standard-repository.md#421-kind-and-stores).

Both fields must be present even when the repository has only one possible shape. The [Project shape rules](standard-repository.md#422-project-shapes) define supported core shapes and adapters. A missing, unsupported, undeclared, or kind-incompatible shape is invalid. Neither kind nor primary shape is accepted in another skill's table.

[Back to contents](#contents)

### 4.12 Scaffolding & ownership

The **schema and conformer** inside a table belong to the skill that owns it: that skill documents the allowed keys and may emit or update its canonical fragment while preserving unrelated content. `ki-repo` owns the shared file-level contract and the two required foundation markers. No operation embeds another skill's TOML template or edits that skill's table directly. This retains one shared `.ki.toml`, one table per skill, read-only access across table boundaries, and validate-down/conform-down ownership.

`ki-repo`'s own foundation action establishes the opening declaration and required markers. For a missing file it writes the exact header, one canonical `[skills.ki-repo]` general-Project block, and one bare `[skills.ki-authoring]` marker. For a partial file it prepends only the missing header and appends only whichever foundation root marker is absent; `[skills.ki-repo.checks]` alone is not an exact `[skills.ki-repo]` marker. Apart from that bounded prepend and append, existing content remains byte-for-byte unchanged — including values, comments, ordering, and existing newline bytes — repeat runs are idempotent, and dry-run writes nothing. CONFORM applies the local repair while live GitHub changes remain separately confirmed work.

The native configuration and activation flow runs this owner leg without embedding a TOML template or writing another skill's table. It re-reads the result before resolving the declared operations from the verified installed collection; it does not vendor an executor. No-seed/no-config activation remains an empty-set operation, so this flow does not recreate an injected baseline. Activation stays separate from configuration: `ki repo skill add <skill>` and `ki skill add <skill>` create only managed runtime discovery links, after ownership and containment checks, and never turn a declaration into an execution payload or vendor an executor into `.ki/` (ADR-KI-HARNESS-012).

The native resolver validates declaration names. Exact and dotted `[skills.ki-*]` headers both resolve to their root owner; bare and simply quoted TOML keys are equivalent, header-looking text inside multiline strings is ignored, and noncanonical ki-like roots remain visible so they fail rather than disappear. Repeated roots collapse. If any declared root is unresolvable, native audit, activation, dry-run, and the repository-mutating portion of CONFORM fail and report each name once in sorted order. Rename reconciliation stays human because no mechanical mapping can establish intent.

[Back to contents](#contents)

### 4.13 Local registry

The local user configuration separately records physical roots that have been addressed as KI repositories. It is an inventory for audit, repair, and future bulk operations — not a record of successful conformance. `ki repo register` adds explicitly selected physical roots without resolving declarations or applying repository repairs. `ki repo init`, direct-CWD `ki repair`, and a local non-dry-run `ki repo conform` each attempt the same registration before their later work, so a malformed or failing `.ki.toml` remains discoverable. Registration preserves existing entries, never removes an entry, and does not search the filesystem beyond the caller's explicit target selection. Without a bootstrapped local user configuration, CONFORM remains portable and does not create one; the standalone registration command requires it. When run in a local KI installation, AUDIT also checks that the resolved physical repository root is present in the registry; it never searches for or infers other repositories. Cloud-account registry and reconciliation are outside this local contract.

[Back to contents](#contents)

## 5. Reference

The material below is what a tool reads and a person only looks up. Each rule in section 4 that needs it names the part it points to.

### 5.1 The repository table, annotated

The `[repo]` table and a `[skills.ki-repo]` table, as [4.3.1](#431-declaring-backpacks-and-skills) describes them:

```toml
[repo]
backpacks = [
  "knowledgeislands/ki-agent-backpack",
]

[skills.ki-repo]
repo_type = "project"
primary_shape = "ki-repo-project"
# Canonical GitHub home
repository = "https://github.com/owner/repository"
# Exact README.md H1
title = "Example repository"
# Territory Capital; a Capital names itself
capital = "https://github.com/owner/capital"
# Exact GitHub and package.json description where present
description = "One sentence describing the repository."
visibility = "public"
# SPDX id; default MIT when unset. "UNLICENSED" for proprietary.
license = "MIT"
# Required agent-runtime support surface
supported_runtimes = [
  "claude-code",
  "claude-desktop",
  "chatgpt-codex",
]

checks.branch-protection = true
```

[Back to contents](#contents)

### 5.2 The coverage detection signals

The signals [4.10](#410-coverage-enforcement) describes, each with the opt-in table it expects:

| Skill | Detection signal | Opt-in table |
| --- | --- | --- |
| `ki-decision-records` | `docs/decisions/**` or `admin/governance/decisions/**` | `[skills.ki-decision-records]` |
| `ki-specs` | `docs/specs/**` | `[skills.ki-specs]` |
| `ki-guides` | `docs/guides/**` | `[skills.ki-guides]` |
| `ki-design` | `docs/design/**` | `[skills.ki-design]` |
| `ki-engineering` | `package.json` present | `[skills.ki-engineering]` |
| `ki-repo-kb` | canonical zones (`pillars/` + `resources/`, or their old names `Pillars/` + `Resources/`) | `[skills.ki-repo-kb]` |
| [`ki-repo-website`](../../../repository/ki-repo-website/SKILL.md) | either website implementation signal below | `[skills.ki-repo-website]` |
| `ki-repo-website`, content implementation | `eleventy.config.*` | `implementation = "content"` under `[skills.ki-repo-website]`, or its `stack = "static"` |
| `ki-repo-website`, interactive implementation | Vite config plus React and Vite dependencies at the core-selected site root | `implementation = "interactive"` under `[skills.ki-repo-website]`, or its `stack = "static"` |
| [`ki-repo-website-cloudflare`](../../../repository/ki-repo-website-cloudflare/SKILL.md) | a `wrangler.*` config, or an existing file named by its `wrangler-configs` | `[skills.ki-repo-website-cloudflare]` |
| [`ki-repo-mcp`](../../../repository/ki-repo-mcp/SKILL.md) | `@modelcontextprotocol/sdk` or `@modelcontextprotocol/server` dependency | `[skills.ki-repo-mcp]` |
| [`ki-repo-tools`](../../../repository/ki-repo-tools/SKILL.md) | `install.sh` + a `bin/<exe>`, or a tap's `Formula/*.rb` | `[skills.ki-repo-tools]` |
| [`ki-repo-packages`](../../../repository/ki-repo-packages/SKILL.md) | a `packages/<name>/` folder with its own lock tool, and no `<name>-lock.json` at the root; or a root `<name>-lock.json` beside a `packages/<name>/` folder, a consumer | `[skills.ki-repo-packages]` |
| `ki-skills` | `skills/*/SKILL.md` | `[skills.ki-skills]` |
| [`ki-subagents`](../../../agentic-ecosystems/ki-subagents/SKILL.md) | `subagents/**/*.md` other than a folder's page, `_index.md` or `README.md`, or `.codex/agents/**/*.toml` | `[skills.ki-subagents]` |
| `ki-work-package` | the old `+/_CHECKPOINTS/` subarea | `[skills.ki-work-package]` |

[Back to contents](#contents)
