---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-02T08:27:33Z
ki-status: in force
---

# Source mirror content and derived labels

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Applicability](#41-applicability)
  - [4.2 Mirrors and source provenance](#42-mirrors-and-source-provenance)
  - [4.3 Authored mirror contract](#43-authored-mirror-contract)
  - [4.4 Source provenance contract](#44-source-provenance-contract)
  - [4.5 Derived search label schema](#45-derived-search-label-schema)
  - [4.6 Per-base enrichment work](#46-per-base-enrichment-work)

## 1. Introduction

How a note in a base relates to a file in its source store: the mirror and source-provenance relationships, the authored mirror contract, the derived search labels, and the per-base enrichment work. The sources behind these rules are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

Notes that mirror or derive from source-store files, in any repository declaring the `sources` store role, a Knowledge Base or a project repository.

### 2.1 In scope

- When the contract applies.
- The mirror and source-provenance relationships and their fields.
- The authored mirror contract and the source provenance contract.
- The derived `mirror_content` label schema and its classifier.
- The receiving base's enrichment work.

[Back to contents](#contents)

### 2.2 Out of scope

- The rest of the base's structure: [the knowledge-base standard](standard-knowledge-base.md).
- Search itself: [the derived search standard](standard-search.md).
- An acquisition adapter's own upstream provenance, kept in that adapter's fields.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Sources store** | Material kept as it came: originals, binaries, caches, exports and verbatim text such as `.eml.txt`, bound locally as `sources-<territory code>/<repository>/` or `sources-<purpose>/`. **Standard:** [repository standard](../../../keystone/ki-repo/references/standard-repository.md#421-kind-and-stores) |
| **Mirror** | A note that stands in for exactly one source file, declared by `ki-mirrors`, `ki-mirror-type` and `ki-mirror-sha256`. **Standard:** this one, [4.2](#42-mirrors-and-source-provenance) |
| **Source provenance** | A note's record of the source it was produced from, by `ki-source-path` and `ki-source-sha256`. **Standard:** this one, [4.2](#42-mirrors-and-source-provenance) |
| **`mirror_content`** | Derived response metadata labelling a note `null`, `extract`, `pointer` or `unknown`. **Standard:** this one, [4.5](#45-derived-search-label-schema) |

[Back to contents](#contents)

## 4. Rules

Applicability first, then the rules, part by part.

### 4.1 Applicability

This is the normative source-mirror contract referenced by the [knowledge-base standard](standard-knowledge-base.md#45-source-mirrors). It applies wherever `[skills.ki-repo].store_roles` includes `sources`, in a Knowledge Base or in a project repository, which `ki-repo` lets declare `store_roles = ["sources"]`, and `NOTE-4` reads its mirrors wherever this skill audits. It does not bind a repository merely because an external directory exists. [DDR-KI-HARNESS-001](../../../../docs/decisions/DDR-KI-HARNESS-001-mirrors-and-source-provenance-are-separate-relationships.md) records the rationale.

[Back to contents](#contents)

### 4.2 Mirrors and source provenance

A base can relate a note to a source-store file in two distinct ways. Each has its own fields, and neither implies the other.

| Relationship | Meaning | Fields |
| --- | --- | --- |
| Mirror | The note stands in for exactly one source file: what the file is and the durable facts a reader would otherwise open it for. | `ki-mirrors`, `ki-mirror-type`, `ki-mirror-sha256` |
| Source provenance | The note was produced from a source, often as one of many notes derived from it, such as one day of a message export. | `ki-source-path`, `ki-source-sha256` |

Only `ki-mirrors`, `ki-mirror-type` and `ki-mirror-sha256` make a note a mirror. A mirror carries no `ki-source-*` fields for the file it mirrors. A derived note carries no `ki-mirror*` fields. An acquisition adapter's own upstream provenance, such as a meeting identifier, is a third relationship; preserve it in that adapter's fields rather than turning it into either of these.

[Back to contents](#contents)

### 4.3 Authored mirror contract

A mirror keeps its zone's appropriate `ki-note-type`. Its frontmatter carries:

- `ki-mirrors` — one file, written as the store alias followed by the store-relative POSIX path, such as `kit-legal-sources/Pillars/Matter/Correspondence/2026-01-05 Letter.pdf`. The alias is the first segment and ends in `-sources`. The path has no absolute root, empty segment, `.` or `..` segment, backslash, colon or control character, and it never names a directory or a list of files. A note with several files to cover is several mirrors, or one mirror with the others named in its body.
- `ki-mirror-type` — one of `verbatim` (faithful transcription), `annotated` (source content followed by author additions under a horizontal rule and a single `## Notes` heading), `summarised` (a digest of the key facts) or `indexed` (verified provenance and classification only; contents remain unanalysed).
- `ki-mirror-sha256` — exactly 64 hexadecimal characters identifying the file's content when the mirror was written. Quote numeric-looking hashes to preserve their string type.

None of these fields proves that a private source exists or is currently available.

The body states what the file is and records the durable facts a reader would otherwise open it for. Link canonical knowledge rather than duplicating private detail with no enduring use. Do not copy or Git-track the binary. `ki-mirror-type` is the author's claim about the body: a short source warrants a short summary, so no length is required. Except for `indexed` mirrors, the body must contain some text beyond frontmatter, headings, inline Markdown links, wikilinks, link definitions, bare HTTP URLs, inline code, label-only lines such as `Source:` and HTML comments; an empty body is a pointer under the wrong type. The `NOTE-4` judgment assesses actual usefulness and fidelity.

A coverage or index note that lists many source files is an ordinary note, not a mirror, and carries no mirror fields.

[Back to contents](#contents)

### 4.4 Source provenance contract

A derived note may carry `ki-source-path`, in the same `<store-alias>-sources/<store-relative path>` form, and `ki-source-sha256`, the 64-hexadecimal-character digest of the source it was derived from. Many notes may share one `ki-source-path`. These fields record origin only; mirror labels and `NOTE-4` ignore them.

[Back to contents](#contents)

### 4.5 Derived search label schema

The pure [classifier](../scripts/internal/source-mirrors.ts) accepts parsed top-level YAML fields, body text after frontmatter and an explicit malformed-frontmatter flag. Callers reject duplicate YAML keys and unterminated, malformed or non-mapping frontmatter before classification; a last-wins parser alone is insufficient. Pass `malformed: true` for ambiguous declarations, even when one parsed value looks valid. Pass the raw YAML payload as `frontmatter` to the same pure classifier in every caller, including `NOTE-4`, so parsing differences cannot confer an extract label. The shared `ambiguousMirrorFrontmatter` check accepts plain, unquoted top-level keys in lowercase kebab or snake case and plain or quoted scalar mirror values; duplicate keys, quoted or escaped keys, merges, flow documents, indented mirror keys, aliases, anchors, tags, block scalars and scalar escape sequences are conservatively unknown. Ordinary nested metadata may remain; this is a mirror eligibility grammar, not a general YAML parser. The [synthetic fixtures](../scripts/internal/source-mirrors.test.ts) and [native audit fixtures](../scripts/rubric/items/index.test.ts) are the executable examples. Search consumers may vendor the canonical helper with a byte-drift check; there is no public package requirement.

A mirror field in an old form, `mirrors`, `mirror_type` or `mirror_sha256`, is not read: the note is labelled `unknown`, with one issue for each such field naming its `ki-` form, and `NOTE-4` warns on it.

`mirror_content` is derived response metadata, never required authored frontmatter:

- **null** — no mirror field is present in a well-formed note; it is an ordinary or derived note.
- **extract** — all three mirror fields pass the declaration checks, `ki-mirror-type` is not `indexed`, and the body has content.
- **pointer** — all three mirror fields pass, but the mirror is `indexed` or its body has no content.
- **unknown** — YAML cannot be assessed, or a mirror field is present but the path, type or checksum declaration is missing, wrongly typed or invalid.

Responses also carry the declared `ki-mirrors`, `ki-mirror-type` and `ki-mirror-sha256` values, or null, in the response fields `mirrors`, `mirror_type` and `mirror_sha256`. Invalid declarations remain `unknown`; consumers must not present them as a verified source location. The classifier exposes `word_count` and `issues` for diagnostics. The label cannot attest source existence, authorisation, checksum match or freshness, substantive accuracy, or complete coverage of unlabelled legacy mirrors. Owner review remains necessary. A valid-looking forged checksum passes syntax only.

Labels operate only over authorised Markdown, after zone and access checks and before snippets or engine expansion. No label reader opens, hashes, follows, crawls or resolves a source store. A selected-checkout audit must skip symlinked note files and directories. `NOTE-4` warns on declared mirrors with invalid declarations or, except for `indexed` mirrors, an empty body, and reports not applicable where the sources role is absent; it never fails merely for mirror quality.

[Back to contents](#contents)

### 4.6 Per-base enrichment work

The receiving base owns a separate enrichment record: inventory the declared source store against its mirrors under that base's access authority; record controlled groups and missing mirrors; add or extend extracts and checksums; verify freshness where authorised; and report remaining unknown or pointer coverage. No shared backpack audit or search-label delivery grants access to that store or writes these records. Legacy notes lacking recognized metadata remain unclassified until their owner reconciles them.

[Back to contents](#contents)
