---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-08T23:00:00Z
ki-status: in force
---

# Optional derived KB search

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Provisioning](#41-provisioning)
  - [4.2 Authority and ingestion](#42-authority-and-ingestion)
  - [4.3 Derived configuration schema](#43-derived-configuration-schema)
  - [4.4 Pinned engine protocol](#44-pinned-engine-protocol)
  - [4.5 KI response and mirror labels](#45-ki-response-and-mirror-labels)
- [5. Reference](#5-reference)
  - [5.1 The mapping fields](#51-the-mapping-fields)
  - [5.2 Invoking the engine](#52-invoking-the-engine)
  - [5.3 The pinned engine's requests and responses](#53-the-pinned-engines-requests-and-responses)
  - [5.4 The KI response fields](#54-the-ki-response-fields)

## 1. Introduction

A Knowledge Islands base can be searched by keyword and by meaning, not only by reading folders. That search is optional and bounded: it runs on a private index built from one base alone. Each base has its own owner-approved search index, with no cross-base sharing by default. When search is unavailable the notes can still be read directly. This standard governs how the index is provisioned, what may be put into it, how the configuration that describes it is shaped, how the pinned search engine is called, and what a search returns to the person or agent asking.

Three ideas run through the rules. Each base has its own index, assigned by its owner and never inferred. Text the engine produces is treated as untrusted, so what a reader sees is rebuilt from the current local notes after access has been checked. And a failed or stale search is reported as unavailable or in error, never as an empty successful result. The exact mapping fields, the engine commands and requests, and the response fields are in [section 5](#5-reference). The sources behind these rules are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

Optional derived search behind `kb_search`, `ki kb search` and QUERY.

### 2.1 In scope

- Provisioning, and the fallback when search is unavailable.
- Per-KB search boundaries, private generations and what may be ingested.
- The `ki/kb-search/v1` mapping and the pinned qmd 2.8.3 protocol.
- The `ki/kb-search-result/v1` response and its mirror fields.

[Back to contents](#contents)

### 2.2 Out of scope

- Native mechanics: `docs/specs/kb-search.md` in `tools-ki`.
- Recognised mirror declarations, the eligibility check and labels: [the source mirror standard](standard-source-mirrors.md).

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Search boundary** | An explicit owner-approved assignment of one registry KB ID to its own `ki-kb-<registry_id>` index. **Standard:** this one, [4.2](#42-authority-and-ingestion) |
| **Generation** | A private derived cache built afresh from an isolated Markdown projection. **Standard:** this one, [4.2](#42-authority-and-ingestion) |
| **Mapping** | The `mapping.json` with `schema: ki/kb-search/v1`, the shared consumer boundary. **Standard:** this one, [4.3](#43-derived-configuration-schema) |

[Back to contents](#contents)

## 4. Rules

Provisioning first, then the rules, part by part.

### 4.1 Provisioning

This contract governs optional retrieval behind `kb_search`, `ki kb search` and [QUERY](mode-query.md). The [adoption decision](../../../../docs/decisions/ADR-KI-HARNESS-TOOLCHAIN-006-qmd-derived-kb-search-index.md) records the bounded functional go and the synthetic pilot's measured costs.

Search is explicitly provisioned. When search is unavailable, the fallback is literal grep and targeted reads.

[Back to contents](#contents)

### 4.2 Authority and ingestion

Search is only safe if the index holds exactly what the base's owner has approved and nothing more, so the rules start with who decides what goes in.

**One index per base.**

- Each stable registry KB ID receives one explicit owner-approved unique `search_boundary` assignment and an independent `ki-kb-<registry_id>` index.
- Reject absent, unsafe or duplicate assignments. Do not infer them from a path, basename, visibility, company or repository selection.
- No default cross-KB sharing is allowed. Shared model weights are distinct from private content caches.

**What goes into a generation.** Each generation is a private derived cache, built afresh from an isolated Markdown projection after declaration, zone, access and protected-path checks.

- Exclude symlinked files and directories, protected paths, undeclared zones, nested repositories and source-store binaries before the engine sees content. A later output filter cannot repair earlier ingestion or expansion.
- Refresh into a fresh database rather than carrying content or embeddings from removed or newly private notes.
- Retention or disposal of old private generations belongs to the owning implementation, never an unmanaged sweep.

**What a search returns.**

- Search binds an alias to an explicit registry ID and matching physical root, then applies current gateway access rules before expansion and snippets.
- It confirms the current declaration and source hashes, validates the returned document against the generation mapping, and reconstructs title, snippets and provenance from authorised current local Markdown.
- Engine text is treated as untrusted. A docid is only a corroborating content fingerprint.
- Cite repository-relative paths and line ranges.

[Back to contents](#contents)

### 4.3 Derived configuration schema

Each generation carries a mapping, `mapping.json` with `schema: ki/kb-search/v1`, which says which base the index belongs to, which engine built it, which zones it covers and which documents it holds. The `tools-ki` `docs/specs/kb-search.md` owns native mechanics; the mapping's exact fields are the shared consumer boundary and are listed in [5.1](#51-the-mapping-fields). In outline:

- **Identity.** The registry id, repository, physical absolute root, an explicit trust boundary, the index and a generation. The `index` is exactly `ki-kb-<registry_id>`, and the strings are safe and opaque.
- **Engine.** The pinned engine, name, version and revision, with exactly one collection, the index itself.
- **Declaration.** The base's purpose, the declared local folder for each zone, and a full SHA-256 of the relevant declaration.
- **Generation files.** Absolute owned paths for the projection, config, database and model cache.
- **Endpoint.** `daemon_url` is null or an explicitly assigned strict loopback HTTP URL. It is a trusted operator binding, not an identity attestation from qmd.
- **Source declaration.** Two separate booleans, `source_store_declared` and `source_store_binding_declared`; neither asserts private source existence, availability or completeness.
- **Documents.** A map from a hashed projection name to the document's original relative path and full raw-content SHA-256, so projection names cannot convey an unapproved source path to the engine.

The zone keys follow the settled layout, and a base not yet on it is still read:

- Each zone's default folder matches its key (`admin/`, `journal/`, `pillars/`, `resources/`).
- An old key on its own (`Calendar` for `journal`, `Pillars`, `Resources`, `Admin`) is read as its new key with a warning; both forms for one zone is an error.
- Where a zone's default folder is missing but its old Title Case folder exists (`Calendar/` for journal, `Pillars/`, `Resources/`, `Admin/`), the old folder is read with a warning, for a Knowledge Base not yet on the settled layout.

**Invoking the engine.** Use explicit `--index`, `QMD_CONFIG_DIR`, `INDEX_PATH` and `XDG_CACHE_HOME` when invoking qmd, because the engine otherwise looks for its configuration and database in places that depend on the machine; how each is read is in [5.2](#52-invoking-the-engine). An explicit index prevents project-local `.qmd/index.yaml` discovery.

The generated config names its models as absolute, already-provisioned local GGUF paths rather than lazy-download aliases. What each search mode needs:

- Lexical mode needs no model.
- Vector mode needs embedding.
- CLI hybrid needs all three models.
- REST typed hybrid needs embedding and reranking.

Missing files fail clearly; a search read never downloads models or provisions runtime state.

[Back to contents](#contents)

### 4.4 Pinned engine protocol

This standard is written against one version of the engine, so that what it says about requests and responses can be checked rather than guessed. The [inspected qmd 2.8.3 source](https://github.com/tobi/qmd/tree/facd35e01359e59d938bc9418e93fb9318addee3) and captured pilot JSON are authoritative for this version. Do not infer an endpoint from an older proposal or the moving main branch.

**The command line.** The commands, in [5.2](#52-invoking-the-engine), give three modes, and `-n <limit>` bounds the results.

- `query` uses native expansion and reranking.
- Lexical `search` preserves exact-identifier intent.
- Vector `vsearch` supplies semantic retrieval.
- The return value is a JSON array of results, whose fields are in [5.3](#53-the-pinned-engines-requests-and-responses). The captured special path is `qmd://alpha/Mixed Case Note.md?index=ki-kb-alpha`.

**The auxiliary process.** Each operator-managed auxiliary process is started with the command in [5.2](#52-invoking-the-engine). It owns one store and index, with no request-level index selector.

**REST requests.** HTTP `POST /query` (alias `/search`) accepts the body shown in [5.3](#53-the-pinned-engines-requests-and-responses).

- `searches` is required; each type is `lex`, `vec` or `hyde`.
- The gateway validates a non-empty bounded array, exact names and types, and explicit collection scoping before the request.
- REST does not accept a plain `query`; the actual plain-query probe returns 400.
- `collections` is plural. qmd silently ignores unknown fields, including the singular `collection`.
- Do not send KB aliases, zones, access controls, paths, a REST index selector or a metadata filter and assume the engine enforces them. The pinned tag has no metadata-filter REST contract.
- Lexical REST uses one `lex` search with `rerank: false`; vector uses one `vec` search with `rerank: false`; hybrid uses `lex` plus `vec` with reranking.

**REST responses.** The HTTP response is `{results: [...]}`, with the fields listed in [5.3](#53-the-pinned-engines-requests-and-responses).

- REST URI escaping differs from the command line: the captured special file is `qmd://alpha/Mixed%20Case%20Note.md`, with no named-index suffix.
- Validate and decode the known collection and path shape against the mapping; reject malformed paths, foreign collections and mismatched hashes.
- Engine line values are bounded structural hints and may be ignored; they are never canonical offsets. Captured snippets contain synthetic diff-hunk headers and numbering that differs from source lines.
- Reconstruct and validate the exposed line ranges against authorised current local Markdown. Inaccurate engine coordinates alone do not reject an otherwise validated document.
- Never reuse backend title, snippet or context as trusted text.

**Health and failure.** `GET /health` returns only `status` and `uptime`.

- Expose `index_attested: false`: reachable does not mean the expected index, fresh data or complete coverage. A wrongly assigned daemon may produce an indistinguishable empty result.
- Connection, timeout, malformed-response, missing-model, stale-generation or mapping failures must remain explicit unavailable or error states rather than empty successful retrieval.

**Transport is not authentication.** Loopback and qmd's Origin and Host checks are useful transport limits, not KB authentication, and other local clients may reach the unauthenticated auxiliary daemon.

- Do not bind raw qmd directly to agents, expose it off-host, enable wildcard origin or host exemptions, or treat liveness as authorisation.
- The KI gateway and private generation handling supply the actual approved boundary.

[Back to contents](#contents)

### 4.5 KI response and mirror labels

What a person or agent receives is the KI response, not the engine's: the shared response has `schema: ki/kb-search-result/v1`, and its fields, including the fixed `candidate_limit` and `exhaustive: false`, are in [5.4](#54-the-ki-response-fields). Each result carries an authorised repository path, a local title and a bounded snippet, a finite score, a corroborating docid and an ordered line range, and the note's declared mirror fields.

- The [source mirror contract](standard-source-mirrors.md) owns recognized mirror declarations, the shared raw-frontmatter eligibility check, labels and fixtures.
- Invalid declarations project to null in the KI response, with `mirror_content: unknown`. Do not imply a usable private source from a malformed declaration.
- `extract` means only a valid mirror declaration and a non-empty body under a non-`indexed` `ki-mirror-type`. It cannot prove fidelity, freshness, binary existence or source authorisation.
- `pointer` and `unknown` results remain incomplete evidence.
- Engine snippets never expand to a binary source store, and bounded search never claims exhaustive inventory or source coverage.

[Back to contents](#contents)

## 5. Reference

Exact values the rules in section 4 point to.

[Back to contents](#contents)

### 5.1 The mapping fields

The fields of `mapping.json` with `schema: ki/kb-search/v1`, outlined under [the derived configuration schema](#43-derived-configuration-schema):

- **Identity:** `registry_id`, `repository`, physical absolute `root`, explicit `trust_boundary`, `index`, and safe opaque `generation` strings. `index` is exactly `ki-kb-<registry_id>`.
- **Engine:** `engine: {name: "qmd", version: "2.8.3", revision: "facd35e01359e59d938bc9418e93fb9318addee3"}`; `collections: [index]` contains exactly that one collection.
- **Declaration:** `purpose: {title, description}`, `zones: {admin, journal, pillars, resources, inbound, outbound}` with declared local folder strings, and `declaration_sha256`, a full SHA-256 of the relevant declaration.
- **Generation files:** absolute owned `projection`, `config`, `database`, and `model_cache`. The generated config is `<owned-generation>/config/<index>.yml`, the database `<owned-generation>/index.sqlite`, and projection `<owned-generation>/projection`.
- **Endpoint:** `daemon_url` is null or an explicitly assigned strict loopback HTTP URL. It is a trusted operator binding, not an identity attestation from qmd.
- **Source declaration:** separate boolean `source_store_declared` and `source_store_binding_declared`; neither asserts private source existence, availability or completeness.
- **Documents:** `documents` maps `documents/<sha256(original-relative-path)>.md` to `{path: original-relative-path, sha256: full-raw-content-sha256}`. Projection names cannot convey an unapproved source path to the engine.

[Back to contents](#contents)

### 5.2 Invoking the engine

What [the derived configuration schema](#43-derived-configuration-schema) and [the pinned engine protocol](#44-pinned-engine-protocol) rely on:

- The pinned engine reads `<QMD_CONFIG_DIR>/<index>.yml`; absent that override it uses `XDG_CONFIG_HOME/qmd/<index>.yml`.
- `INDEX_PATH` explicitly overrides the SQLite path.
- The generated config sets `models.embed`, `models.rerank` and `models.generate`.
- The command-line commands are `qmd --index <index> search <query> --json`, `vsearch <query> --json`, and `query <query> --json`; `-n <limit>` bounds the results.
- Each operator-managed auxiliary process starts with `qmd --index <index> mcp --http --host 127.0.0.1 --port <assigned-port>`.

[Back to contents](#contents)

### 5.3 The pinned engine's requests and responses

The command-line return value is a JSON array of results with `docid`, `score`, `file`, `line`, `title`, optional `context`, and `snippet`.

An HTTP `POST /query` (alias `/search`) body:

```json
{
  "searches": [{"type": "lex", "query": "literal terms"}, {"type": "vec", "query": "natural language"}],
  "collections": ["ki-kb-example"],
  "limit": 5,
  "minScore": 0,
  "candidateLimit": 40,
  "intent": "optional disambiguation",
  "rerank": true
}
```

The HTTP response is `{results: [...]}`, each result with `docid`, `file`, `title`, finite `score`, optional `context`, positive `line` and numbered `snippet`.

[Back to contents](#contents)

### 5.4 The KI response fields

The shared response, under [KI response and mirror labels](#45-ki-response-and-mirror-labels), uses `schema: ki/kb-search-result/v1` with `registry_id`, `trust_boundary`, `index`, `generation`, `mode` (`query`, `search`, or `vsearch`), `profile`, `candidate_limit: 200`, `exhaustive: false`, boolean `truncated`, both source-store declaration booleans, and `results`.

Each result carries authorised repository `path`, local `title` and bounded `snippet`, finite `score`, corroborating `docid` (`#` plus the first six raw-content SHA-256 characters), positive `line_start` and ordered `line_end`, and `mirror_content`, `mirrors`, `mirror_type`, `mirror_sha256`, the last three carrying a note's declared `ki-mirrors`, `ki-mirror-type` and `ki-mirror-sha256`.

[Back to contents](#contents)
