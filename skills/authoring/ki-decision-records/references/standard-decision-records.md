---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-08T22:59:14Z
ki-status: in force
---

# Decision Records standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Naming convention](#41-naming-convention)
  - [4.2 Prefix table](#42-prefix-table)
  - [4.3 Placement](#43-placement)
  - [4.4 Self-contained collection](#44-self-contained-collection)
  - [4.5 Frontmatter](#45-frontmatter)
  - [4.6 Sections](#46-sections)
    - [4.6.1 Title (heading)](#461-title-heading)
    - [4.6.2 Frontmatter (before the heading)](#462-frontmatter-before-the-heading)
    - [4.6.3 `## Context`](#463--context)
    - [4.6.4 `## Decision`](#464--decision)
    - [4.6.5 `## Consequences`](#465--consequences)
    - [4.6.6 `## References` (optional)](#466--references-optional)
  - [4.7 Templates](#47-templates)
    - [4.7.1 Universal template](#471-universal-template)
  - [4.8 Collection root](#48-collection-root)
  - [4.9 Index](#49-index)
  - [4.10 Dependency graph](#410-dependency-graph)
  - [4.11 Writing guidance](#411-writing-guidance)
- [5. Reference](#5-reference)
  - [5.1 The universal template](#51-the-universal-template)

## 1. Introduction

The normative standard behind [the generated rubric](rubric.md). Grounded in Michael Nygard's original 2011 ADR format (see [the source list](sources.md)) with house additions: decision-specific metadata, type-specific prefixes, and `## References`. Unified from the former `ki-adrs` and `ki-kdrs` instruments. A DR is a concise, self-contained **living present-state record**: it states the decision as it stands now and is edited in place, without historical narrative, a supersession chain, or changelog (see [Writing guidance](#411-writing-guidance)). Mode REFRESH re-reads the sources and proposes diffs here.

A Decision Record is a short note that says what was decided, in the words of today, so that a reader who opens it needs nothing else to understand the decision as it now stands; when the decision changes, the record is edited, and no history is added. The rules below set out how a record is named so that its code is a lasting identity, where the collection lives and that it holds nothing but records and an index, what the front matter and the sections of a record hold, how the index orders the records as a build narrative, how the dependencies one record declares on another are kept acyclic, and how a record is written. The complete template is in [5.1](#51-the-universal-template).

[Back to contents](#contents)

## 2. Scope

How Decision Records are named, placed, written, indexed and linked in any Knowledge Islands repository.

### 2.1 In scope

- A record's name, prefix and scope, and the nine decision types.
- Where the collection lives, and its being self-contained.
- A record's front matter, sections and template.
- The collection's root record, its index and its dependency graph.
- How a record is written and kept.

[Back to contents](#contents)

### 2.2 Out of scope

- What is required of a system: Specifications, [`ki-specs`](../../ki-specs/SKILL.md).
- How to do something: guides, [`ki-guides`](../../ki-guides/SKILL.md).
- A repository's `repo_code` and documentation topology: [`ki-repo`](../../../keystone/ki-repo/SKILL.md).
- Working material a design loop keeps in its run packet and its work package's change document, under `ki-work design`.
- Generic note metadata: the KI-wide front matter format, `ki-authoring`; this standard owns only decision-specific metadata.
- How the checker runs and reports: its output follows the JSONL response and reporter contract [`ki-skills`](../../../keystone/ki-skills/SKILL.md) owns, run by the `ki` host, and judgment criteria are counted as unevaluated rather than emitted as synthetic findings.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Decision Record (DR)** | A concise, self-contained living present-state record of one decision, edited in place. **Standard:** this one, [1](#1-introduction) |
| **DR code** | A record's prefix, scope and serial together, as `GDR-KI-PRINCIPAL-001`: its globally unique identifier. **Standard:** this one, [4.1](#41-naming-convention) |
| **Prefix** | One of nine type-specific prefixes, encoding `ki-decision-type`. **Standard:** this one, [4.2](#42-prefix-table) |
| **Scope** | The repository's `repo_code`, optionally followed by a sub-domain segment. **Standard:** this one, [4.1](#41-naming-convention) |
| **Collection** | The decisions directory: its records and their index, `_index.md`, and nothing else. **Standard:** this one, [4.4](#44-self-contained-collection) |
| **Reveal order** | The index's curated build narrative, roots before dependents. **Standard:** this one, [4.9](#49-index) |
| **Dependency graph** | The directed acyclic graph the records' `ki-decision-depends-on` edges form. **Standard:** this one, [4.10](#410-dependency-graph) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 Naming convention

```text
<ID>-slugify(<title>).md
```

- The filename is **`<ID>-<title-slug>.md`**: the canonical uppercase ID, a dash, then the title lowercased with every run of non-ASCII-alphanumeric characters replaced by one `-`, and leading or trailing dashes removed.
- The H1 is **`<ID>: <title>`**. **`<PREFIX>`** is one of nine type-specific prefixes (see the prefix table below); it begins the ID and encodes `ki-decision-type` at the filename level.
- **`<SCOPE>`** is the repository's `[skills.ki-repo].repo_code` (e.g. `KI-PRINCIPAL`), one or more uppercase alphanumeric segments separated by `-`.
  - There is no separate Decision Record scope setting: `.ki.toml` never declares `[skills.ki-decision-records].scope`, and AUDIT fails one that does (ROOT-2).
  - A scope segment matches `[A-Z0-9]*[A-Z][A-Z0-9]*`: it may lead with a digit, so a repository whose `repo_code` does (e.g. `5GE-P2`) uses that code unchanged as its scope, and it must carry at least one letter, because a digit-only segment could not be told apart from `NNN`.
  - A sub-domain segment may follow the code for sub-domain decisions (e.g. `KI-HARNESS-AGENTS`).
  - Every record's scope equals `repo_code` or begins with `<repo_code>-`, with no exception: a decision owned by another repository is cited by its canonical URL, never copied under that repository's scope, and AUDIT fails any other scope, naming the expected one (ROOT-3).
- **A record code is an identity, not a copy of the repository's name,** so it survives a rename: renaming a repository leaves its `repo_code`, and every record scope built on it, unchanged.
- **`NNN`** is a zero-padded decimal serial (≥ 3 digits).
  - Serials in each prefix+scope series **start at `001` and are contiguous** — no gaps, whatever the cause. Decision Records are living documents: refine, merge or supersede an existing record in place so every key decision stays visible, rather than adding a record beside it, which keeps removals rare.
  - Numbering is **per prefix within the `<SCOPE>` namespace** — `GDR-KI-PRINCIPAL-001` and `SDR-KI-PRINCIPAL-001` may share the integer `001` because they carry different prefixes, and each prefix runs its own unbroken `001…NNN` sequence. The full DR code (prefix + scope + serial) is the globally unique identifier.
  - A pending DR not yet assigned a real serial uses the literal string `XXX` in place of `NNN` (e.g. `GDR-KI-PRINCIPAL-XXX-pending-decision.md`); it is renamed to the next available per-prefix serial once it is numbered.
  - When a record really is **removed** — merged into another or retired — or **reclassified** to a different prefix (e.g. an ADR that is really a governance decision becomes a GDR, taking the next serial in its new series), its old serial is **not** left vacant: the remaining records in the old series renumber to close the gap, and every citation of the moved and shifted codes — index, `ki-decision-depends-on`, prose, roadmap records and peer repositories — is swept in the same change. Git history and commit messages that mention the old codes are accepted staleness.
  - Examples: `GDR-KI-PRINCIPAL-001-adopting-decision-records.md`, `SDR-KI-PRINCIPAL-001-knowledge-islands-strategy.md`, `ADR-KI-HARNESS-001-repository-structure-the-five-part-bundle.md`.

[Back to contents](#contents)

### 4.2 Prefix table

Each type maps to a fixed prefix and a house reference URL. Required decision-specific metadata duplicates the canonical values encoded by the H1 prefix (FAIL check). The URL is identifier metadata, not evidence that a public type page is available or authoritative. Whether that prefix actually fits the decision is a human judgement, not a value the checker can derive.

| Prefix | `ki-decision-type` | `ki-decision-type-url` | Covers |
| --- | --- | --- | --- |
| `SDR-` | `strategy` | `.../sdr` | Direction, goals, positioning, scope |
| `PDR-` | `product` | `.../pdr` | Purpose, outputs, scope of the repo or island |
| `ADR-` | `architecture` | `.../adr` | Structure, topology, component relationships |
| `DDR-` | `data` | `.../ddr` | Schemas, data governance, storage choices |
| `XDR-` | `security` | `.../xdr` | Security posture, trust boundaries, access |
| `ODR-` | `operations` | `.../odr` | Operational procedures, deployment, maintenance |
| `GDR-` | `governance` | `.../gdr` | Processes, authority, change mechanisms |
| `RDR-` | `research` | `.../rdr` | Methodology choices, investigation frameworks |
| `KDR-` | `knowledge` | `.../kdr` | Taxonomy, naming, classification, vocabularies |

Each `ki-decision-type-url` expands from `https://knowledgeislands.info/specifications/decision-records/{prefix-lowercase}`. These house reference URLs are not a claim that public type pages are currently published; publishing or verifying them is an external-site owner concern. `ADR-` aligns with the established ADR ecosystem (Nygard, adr.github.io). `KDR-` reclaims the former Knowledge Decision Records prefix with a precise `knowledge` scope.

[Back to contents](#contents)

### 4.3 Placement

| Repo type          | Default decisions directory   | Index file  | Frontmatter          |
| ------------------ | ----------------------------- | ----------- | -------------------- |
| `repo_type = "kb"` | `admin/governance/decisions/` | `_index.md` | Required (see below) |
| code / unset       | `docs/decisions/`             | `_index.md` | Required (see below) |

The repo type is declared in `.ki.toml` under `[skills.ki-repo]`. The checker auto-detects the decisions directory (`docs/decisions/` then `admin/governance/decisions/`, the other way round in a KB, reading a base not yet migrated at its old `Admin/Governance/Decisions/`); the index is the folder's page, `_index.md`, in both; pass an explicit path to override.

[Back to contents](#contents)

### 4.4 Self-contained collection

The decisions directory holds Decision Records and their index, and nothing else: no `references/` or other subdirectory, and no supporting file of any kind. A subdirectory or a non-record file in the collection is a finding (mechanical - FILENAME-4).

A record MUST read completely without following any link. It states the decision as it now stands in its own words, rather than pointing at the material that informed it. Briefs, reviews, reports, surveys and evidence tables are working material: a design loop keeps them in its run packet and the change document of the work package it serves, under `ki-work design`'s [artefact home](../../../keystone/ki-work/references/standard-work-design.md#41-artefact-home), and they go once their outcome is consolidated, so a record never depends on them. Reference material that outlives its decision, such as a survey or an evidence table other readers keep consulting, belongs in the repository's own `docs/reference/` folder, never in the decisions folder; a record still names it in prose, never links it. Skills, guides, workflows, standards and notes the decision grounds in are named in the body, never linked.

A record links only to sibling Decision Records and to external URLs. A relative link or wikilink from a record to any other file - a supporting file, a note, a guide or a work record - is a finding (mechanical - BODY-11). Cross-repository provenance uses a canonical source reference: an external URL to the source at a known revision, such as a pinned GitHub blob URL.

[Back to contents](#contents)

### 4.5 Frontmatter

Every Decision Record begins with YAML frontmatter. `ki-id`, `title`, `date`, `ki-status`, `ki-decision-type`, and `ki-decision-type-url` are required in every repository. Each field this standard defines is `ki-` and kebab case, as `ki-authoring`'s [format standard](../../../keystone/ki-authoring/references/standard-formats-format.md#42-front-matter) sets for every top-level field KI defines; `title` and `date` are on its one tracked list of outside tools' fields and keep their names. A generic type field is not decision-record metadata: the decision's kind is `ki-decision-type`, which keeps the decision classification explicit without creating a competing generic type taxonomy.

**Universal template:**

```yaml
---
ki-id: GDR-<SCOPE>-NNN
title: '<Title>'
date: YYYY-MM-DD
ki-status: current
ki-decision-type: governance
ki-decision-type-url: https://knowledgeislands.info/specifications/decision-records/gdr
---
```

- `ki-id` exactly repeats the H1 identifier and its canonical prefix/scope/serial value.
- `title` exactly repeats the H1 title after `:`.
- `date` uses `YYYY-MM-DD` and records the decision's current as-of date.
- `ki-status` tracks the note's maintenance state (for example `draft`, `current`, `outdated`, or `archive`) — never a decision lifecycle.
- `ki-decision-type` must exactly match the canonical value encoded by the filename prefix in the table above.
- `ki-decision-type-url` exactly matches the house reference URL in the table above.
- Choose the prefix by what the decision is actually about. If the filename and metadata disagree, a human resolves whether the canonical ID or the metadata is wrong; CONFORM never chooses by overwriting either side.
- A field in an old form, unprefixed, as `id`, `status`, `decision_type` or a generic `type` or `type_url`, or `ki-` and not kebab case, warns and is never read; a required field missing beside its old form is left to that warning. The one-time migration script renames the old forms.
- CONFORM may make only one source-preserving metadata repair, on a parseable, regular, non-symlink record whose filename is already canonical and which carries no old-form field: add a missing `ki-decision-type` or `ki-decision-type-url`, derived from the existing prefix. It refuses malformed, ambiguous, conflicting, or non-canonical sources.
- `ki-decision-depends-on` is an optional YAML list of full DR codes that this decision logically depends on (e.g. `["GDR-KI-PRINCIPAL-001"]`). Cross-scope (cross-repo) references are permitted. Those edges form one directed acyclic graph across the whole collection, and body prose cites only backward, both under [Dependency graph](#410-dependency-graph). Omit the field when there are no dependencies.

[Back to contents](#contents)

### 4.6 Sections

Every DR has exactly these sections, in this order:

#### 4.6.1 Title (heading)

```markdown
# <PREFIX>-<SCOPE>-NNN: <Short noun phrase>
```

The title is a short noun phrase — not a question, not a full sentence. The heading reproduces the full DR ID so a reader can identify the record from the heading alone.

[Back to contents](#contents)

#### 4.6.2 Frontmatter (before the heading)

The required frontmatter carries the ID, title, date, maintenance status, and decision-specific classification. There is deliberately **no bold `Date`, `Status`, or `Mutability` line**: a DR is kept true by **editing it in place**. A change of direction edits the live record; historical wording is removed so the record reads as if written today.

[Back to contents](#contents)

#### 4.6.3 `## Context`

The forces at play — structural, operational, relational, temporal — that made a decision necessary. Value-neutral: state facts, not advocacy. Avoid "we need to" or "the problem is"; prefer "the island currently..." or "two approaches exist...". One to three paragraphs.

[Back to contents](#contents)

#### 4.6.4 `## Decision`

The team's response to those forces. One paragraph or a short bulleted list. Active voice: "This island adopts..." or "We will...". Not rationale — just what was decided. Rationale belongs in Context and Consequences.

[Back to contents](#contents)

#### 4.6.5 `## Consequences`

The resulting context after the decision is applied — positive outcomes, trade-offs, and neutral follow-on constraints. Consequences from one DR frequently become the Context of the next.

[Back to contents](#contents)

#### 4.6.6 `## References` (optional)

```markdown
## References

- [DR-CODE](DR-CODE-title-slug.md) -- the foundational decision this record builds on.
```

The `## References` section is a list of **followable links only**, of exactly two kinds: **sibling DRs in the same decisions set** (backward in the reading-order layering — the foundations a decision builds on) and **external URLs** (a tool's homepage, a spec, a source). It is not a place for prose or for named internal artefacts. Skills, guides, feature definitions, workflows, KB notes, and the standards a decision grounds in are **named in the body**, where the reader meets them — never listed here — so the record stays self-contained and nothing depends on chasing a link that rots. External links are supplementary: the record must read completely without following them. Omit the section entirely when a record has no such links.

[Back to contents](#contents)

### 4.7 Templates

#### 4.7.1 Universal template

The universal template, a complete record with its front matter and every section, is in [5.1](#51-the-universal-template). The front matter it shows is the one described in [4.5](#45-frontmatter), and each section is as [4.6](#46-sections) sets out.

[Back to contents](#contents)

### 4.8 Collection root

Every collection begins by adopting the instrument itself: **`GDR-<SCOPE>-001: Adopting Decision Records`** is the first indexed record. A compound title that contains the adoption — e.g. "Adopt decision records and documentation instruments" — satisfies the rule, for a collection whose founding decision covers more than the instrument:

```markdown
1. [GDR-<SCOPE>-001](GDR-<SCOPE>-001-adopting-decision-records.md) — adopting Decision Records.
```

The rule is unconditional: an established collection whose first record does not adopt the instrument is non-compliant, and is brought into line by retitling (or writing) its root record — not by renumbering or repositioning the rest.

[Back to contents](#contents)

### 4.9 Index

The index file is `_index.md`, the decisions folder's page in a KB and a code repo alike, with no other page beside it, under `ki-authoring`'s [folder-page rule](../../../keystone/ki-authoring/references/standard-readme.md#46-folder-pages); a `README.md` or a same-name `Decisions.md` there is a page in an old position, which warns and is never read. It must carry an **ordered list**, one item per DR, each item linking the record by its ID. A list, not a table: a table earns its overhead only for tabular data or comparison across columns, and an index is neither — it is a single ordered sequence, so a list carries it with less markup.

Order the items by **reveal order** — a curated **build narrative**: the records read as if written from scratch, before anything was created, each building on the ones before it, so a concept is introduced at its record and later records may name it explicitly. Weave the sub-scopes into this one sequence where they belong rather than grouping them apart. The order is authorial — a record's dependence on earlier ones is often stated in prose, not only in the `ki-decision-depends-on` field, so the sequence is not mechanically derived. Two constraints hold:

- roots precede dependents across the whole set (judgment — INDEX-6);
- **within any one prefix the serials ascend in reveal order** — a `PREFIX-NNN` never appears before a lower-numbered `PREFIX-MMM`. If the build narrative wants a record earlier than its serial allows, that is a drafting issue fixed by renumbering the affected records and sweeping their citations, not by placing it out of sequence (mechanical — INDEX-8).

An index looks like this:

```markdown
1. [GDR-KI-PRINCIPAL-001](GDR-KI-PRINCIPAL-001-adopting-decision-records.md) — adopting Decision Records (the format these records follow).
2. [GDR-KI-PRINCIPAL-002](GDR-KI-PRINCIPAL-002-next-decision.md) — the next decision in the build sequence.
```

Each item links the record by its ID and gives a short gloss of what it decides. Per-record dates and maintenance status live in each record's frontmatter, not in the index. There is no decision lifecycle marker — records are living and present-state.

CONFORM may append a missing entry or restore a link target only for a recognised, regular, non-symlink record whose canonical filename is deterministically known. It preserves existing entry order, numbering markers, and unrelated index prose; stale links, duplicates, ordering, unordered links, and entries for non-canonical records remain human review.

[Back to contents](#contents)

### 4.10 Dependency graph

`ki-decision-depends-on` states which records a decision rests on. Taken together those edges form one directed graph over the whole collection, and it MUST be acyclic. This is a property of the collection rather than of any one record, so it is checked across every prefix at once: the ascending-serial rule constrains order only within a single prefix, and in a mature collection most dependency edges cross prefixes, where nothing else constrains them at all.

**Every target in a scope this collection owns must exist.** A dependency on a record the collection does not hold is either a typo or a citation of something renumbered or removed, and either way it is a dead end for the reader who follows it. Cross-scope (cross-repo) targets are permitted and are not resolved here, because the collection holding them is not the collection being checked (mechanical — DEPENDS-1).

**No record may depend on itself, directly or through a chain.** A cycle asserts that each record in it must be read before the others, which no reading order satisfies. It usually means one edge is not a dependency at all but a cross-reference: two records share a subject, so each names the other, and only one of them actually rests on the other. Fix it by dropping the weaker edge, or — where the two genuinely cannot be reconsidered independently — by merging them into the one record that owns the concern (mechanical — DEPENDS-2).

**A dependency appears before its dependent in the index.** Reveal order exists so that reading top to bottom never asks for a decision on trust, and an edge pointing back up the list contradicts that. The usual fix is to move the dependent later; where the edge itself is wrong, the field changes instead (mechanical — DEPENDS-3).

**Body prose cites only backward.** A record names a lower-numbered record of its own type, never a higher-numbered one. The declared edges are a reader's map; the prose is the argument, and an argument that points at a decision taken later is one a future author has to come back and edit every time something downstream lands — which is how a record acquires the running commentary a living present-state record is supposed to be free of. Where a later record extends, narrows or settles something, the later record says so, because it is the one that knows (mechanical — DEPENDS-4).

Reclassifying a record — changing its prefix because it turned out to be about product rather than architecture, say — moves every edge it carries from inside one prefix to across two, so that is the moment the graph most needs rechecking. Renumbering a series moves the field's codes along with every other citation of the shifted records, in the same change.

[Back to contents](#contents)

### 4.11 Writing guidance

- **Length**: one to two pages (roughly 200-500 words of body). A DR is a decision record, not a design document.
- **Voice**: active, present tense. "This island adopts X" not "X was adopted".
- **Scope**: one decision per DR. If a decision has multiple independently-reconsidered parts, split them.
- **Edit in place**: a DR is a living record — clarifications, realignments, and changes of direction all **edit the existing record** so it always reads as written today. Before authoring a new record, locate the record that owns the concern; refine or change that record unless the proposed decision is genuinely independent and has standalone durable value. There is no supersession chain, changelog, or historical account; obsolete wording simply goes. A significant change of direction is worth flagging to the human before applying, but it still lands as an in-place edit. Routine content additions, typo fixes and minor configuration changes do not warrant a new record.
- **What is, not what was**: a record states the consolidated current decision. It carries no history of how the decision was reached or what it replaced, and no narrative of rejected alternatives or options considered; where a constraint matters, state it as part of the present Context. Sections titled for history, changelog, supersession, alternatives or options considered are a finding (mechanical - BODY-12); prose that narrates them is a judgment finding (BODY-10).
- **No roadmap or TODO inside a DR**: a record states the decision as it currently stands. Forward-looking, still-to-do, or "revisit later" work is lifted to the repo's ROADMAP (code repo) or a stream (KB) — never narrated in the record as an "open roadmap item", "parked", or "not yet started".
- **State the decision, not the enforcement detail**: a DR records what was decided and names the concept or standard that carries it — never the volatile identifiers the enforcing skill owns. Do not cite rubric or checker criterion IDs (a `SHAPE-N`, `SCRIPT-N`, `MEM-N` tag) or a standard's section numbers (`§4`): the enforcing skill renumbers them without the decision changing, silently staling the record. Say "the skills rubric enforces this" or "the [ki-env-tokenomics](../../../environment/ki-env-tokenomics/SKILL.md) standard covers model-tier selection", and let the skill own the specifics.
- **Enactment**: a DR is the formal artefact for an Enactment Process proposal whose `Decision` output warrants a standalone record.
- **Chaining**: the Consequences of one DR become the Context of the next. Write each as if handing off to a future author.
- **Language**: follow the island's language convention (British English for KI islands).
- **Prefix choice**: if you are uncertain which `ki-decision-type` fits, prefer the broader category. A governance DR is about how the island is run; an architecture DR is about how it is structured.

[Back to contents](#contents)

## 5. Reference

The material below is what a tool reads and a person only looks up. The rule in section 4 that needs it names the part it points to.

### 5.1 The universal template

A complete Decision Record, as [4.7.1](#471-universal-template) refers to it:

```markdown
---
ki-id: GDR-<SCOPE>-NNN
title: '<Title>'
date: YYYY-MM-DD
ki-status: current
ki-decision-type: governance
ki-decision-type-url: https://knowledgeislands.info/specifications/decision-records/gdr
---

# GDR-<SCOPE>-NNN: <Title>

## Context

<The forces at play. Value-neutral. One to three paragraphs.>

## Decision

<What was decided. Active voice. One paragraph or short list.>

## Consequences

<Positive outcomes, trade-offs, and follow-on constraints.>

## References

- [Source title](https://example.org/source) -- why cited.
```

[Back to contents](#contents)
