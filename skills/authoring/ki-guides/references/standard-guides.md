---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-11-24T04:26:02Z
ki-status: in force
---

# Guides standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 The four-doc split](#41-the-four-doc-split)
  - [4.2 A guide opens with its outcome](#42-a-guide-opens-with-its-outcome)
  - [4.3 A guide is self-contained](#43-a-guide-is-self-contained)
    - [4.3.1 Every guide](#431-every-guide)
    - [4.3.2 What a reader can be expected to reach](#432-what-a-reader-can-be-expected-to-reach)
  - [4.4 Guide root and index](#44-guide-root-and-index)
  - [4.5 Boundary and migration rules](#45-boundary-and-migration-rules)
  - [4.6 Judgment boundary](#46-judgment-boundary)

## 1. Introduction

This standard defines the home and minimum navigability of repository-local practical documentation. The hosted structured rubric enforces its mechanical criteria; the generated [rubric](rubric.md) publishes every criterion, and [exemplars](exemplars.md) illustrate representative outcomes. The decisions and sources behind it are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

The home and minimum navigability of a repository's practical guides.

### 2.1 In scope

- Where guides sit among a repository's four durable documentation concerns.
- How a guide opens, and what it may and may not link.
- The guide root, its index and audience folders.
- Retired documentation roots, and what review judges rather than the checker.

[Back to contents](#contents)

### 2.2 Out of scope

- Applying the repository-wide documentation topology: [`ki-repo`](../../../keystone/ki-repo/SKILL.md).
- Decision Records, Specifications and repository work items: [`ki-decision-records`](../../ki-decision-records/SKILL.md), [`ki-specs`](../../ki-specs/SKILL.md) and [`ki-work-roadmap`](../../../work/ki-work-roadmap/SKILL.md).
- A Knowledge Base's own documentation: [`ki-repo-kb`](../../../repository/ki-repo-kb/SKILL.md).

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Guide** | A practical document in `docs/guides/` saying how to use, operate, contribute to or maintain a system. **Standard:** this one, [4.1](#41-the-four-doc-split) |
| **Guide collection** | A repository's `docs/guides/` tree, movable as a unit, opened by its `_index.md`. **Standard:** this one, [4.3.1](#431-every-guide) |
| **Audience folder** | A folder under `docs/guides/` named for the reader its guides serve. **Standard:** this one, [4.4](#44-guide-root-and-index) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 The four-doc split

A non-Knowledge-Base repository uses four durable documentation concerns. `ki-repo` owns applying that repository-wide topology; this skill owns only the practical-guide concern:

| Location | Question | Instrument |
| --- | --- | --- |
| `docs/decisions/` | Why | Decision Records (`ki-decision-records`) |
| `docs/specs/` | What | Specifications (`ki-specs`) |
| `docs/guides/` | How | Guides (**this skill**) |
| `docs/roadmap/` | When | Repository work items (`ki-work-roadmap`) |

Each source has one job. A guide names a Decision Record, Specification, or roadmap item when that helps a reader act, but it does not link one and does not duplicate the source's authority. A guide that relies on stable system behaviour routes to the applicable existing Specification. Where no durable behaviour contract exists, identify the gap for `ki-specs`; do not manufacture speculative requirements or require an unrelated corpus before publishing the guide.

[Back to contents](#contents)

### 4.2 A guide opens with its outcome

A guide MUST open, before its first `##`, with prose saying what the reader will be able to do once they have read it, in at least 120 characters. Front matter, the H1, headings, and HTML blocks do not count towards that floor. A page that opens by describing itself - "this page summarises material in X" - has told the reader nothing they can act on and does not meet the rule, whatever its length.

[Back to contents](#contents)

### 4.3 A guide is self-contained

The floor every guide meets, then what its reader can be expected to reach.

#### 4.3.1 Every guide

A guide MUST read completely without following any link. The collection is therefore movable as a unit: a reader who has `docs/guides/` has everything its guides depend on, and the collection can be published, copied, or relocated without carrying a trail of documents behind it. This mirrors the same requirement on a Decision Record, and for the same reason.

The line is **prose documents against code**, not distance. A guide may link or name any code artefact — a file path, a directory, a script, a configuration key — because that artefact is the subject the guide explains rather than a place the explanation lives. A guide naming `src/_data/projects.json5` is pointing at the registry it is about; nothing is deferred.

A guide MUST NOT link any other Markdown document outside its own collection: a `README.md`, an `AGENTS.md`, a roadmap item, a changelog, or another repository's documentation. Sibling guides in the same collection are the exception and the point — they are how a collection is navigated.

Where a guide needs a document the collection does not contain, it names it in prose, exactly as a Decision Record names the guides and standards it grounds in. `ADR-KI-WEBSITE-003` identifies a record without depending on it, and the identifier survives a prune that would break a link. Supporting material a guide genuinely needs lives in `docs/guides/references/`, inside the tree, where a relative sibling path reaches it.

A vendored package's own adoption guide, such as `packages/<name>/ADOPTING.md`, belongs to that package's byte-locked tree and is not a guide of this collection: the audit reads only `docs/guides/`, and a guide that depends on it names its path in prose or code formatting rather than linking it, and states whatever the reader needs from it, because the collection must read completely without it. GUIDE-4 therefore stays as it is; there is no vendored-guide exception to claim.

External URLs are permitted as supplementary. The guide must still read completely without following them.

Link text carries a fact the guide has already stated; it is never the place the answer lives. Remove the link and the sentence should still say something true and useful. Link text such as "the full guide", "see the README", or a bare "here" fails that test because the content the guide owes is behind it. This is a review judgment about each sentence, not a phrase list: a list refuses honest sentences and passes dishonest ones.

[Back to contents](#contents)

#### 4.3.2 What a reader can be expected to reach

The rule above is the floor and applies to every guide. Above it, the obligation tightens with the reader's distance from the repository, which is a review judgment rather than a directory check.

A guide written for somebody working **in this repository** may name internal governance artefacts, because that reader has the tree and can open what is named. A Decision Record identifier is a real citation to them.

A guide written for somebody **using what the repository produces** may not. That reader has the product, not `docs/decisions/` and not `docs/roadmap/`, so naming a record cites something they cannot see and did not ask about — which is noise where a citation was intended, and a dead end where they take it seriously. Such a guide is bounded by the product: its commands, its configuration, the files it puts on that reader's machine, and its sibling guides.

Because every guide sits in an audience folder, the collection declares which guides are held to which standard. Folder names stay local information architecture — this standard does not mandate `user/` or any other name — and the review reads each folder as the author's own statement of its guides' audience.

[Back to contents](#contents)

### 4.4 Guide root and index

- Guides live in **`docs/guides/`**.
- **`docs/guides/_index.md`** is the collection entry point, the folder's page with no `README.md` beside it, under [`ki-authoring`](../../../keystone/ki-authoring/SKILL.md)'s docs-folder rule; an earlier `docs/guides/README.md` alone passes GUIDE-2 with a warning until renamed. It gives the reader a concise scope statement and links to each guide or guide area with enough description to choose one.
- Every guide lives in a folder named for its audience, such as `developer/`, `operator/`, or `user/`, so a guide's location declares its reader. Folder names are open, local information architecture, not a KI-wide taxonomy, but each names a reader rather than a topic. A collection with one audience has one folder. A guide that serves several readers sits with its primary reader, and the index may link it from other areas. Only the root `_index.md` sits directly under `docs/guides/`.
- `docs/guides/references/` holds supporting material that guides link to, not guides for an audience of its own.
- Developer guide roles such as `developer/definition-of-done.md` and `developer/releasing.md` are optional under this general standard. A specialised repository-kind overlay may require their presence or an exact role path. When the role has a stable audience, that exact path should preserve the collection's audience route rather than bypass it with a root-level filename. `ki-guides` continues to govern ordinary guide placement and form rather than imposing a universal completion checklist or release policy.
- AUDIT fails every guide directly below `docs/guides/` other than the root `_index.md`. CONFORM never moves an authored guide between folders. Whether a folder name truly names an audience, and whether each guide sits with its primary reader, remain review judgments.
- Each guide Markdown file other than the root `_index.md` has exactly one H1. It identifies the task, outcome, or operating context; its body gives the conditions, ordered work, verification, and recovery information appropriate to the topic.

[Back to contents](#contents)

### 4.5 Boundary and migration rules

- **`docs/spec/` is not a durable documentation category.** Behavioural, testable specifications migrate to `docs/specs/` and are governed by `ki-specs`. Other material is reclassified according to its actual concern.
- **`docs/developer/` is not a parallel root.** Contributor and maintainer instructions migrate to `docs/guides/developer/`.
- **`docs/logs/` requires an explicit specialised owner before it is classified.** This skill does not infer that a path is a generic log archive from its name. Keep ephemeral logs out of version control unless a specialised operational system owns and governs them; record any durable conclusion with its governing Decision Record, guide, Specification, or roadmap item.
- Diagram sources and other assets live beside the concern they explain or in a repository-specific asset location. This skill does not impose a graphics format or asset pipeline.

[Back to contents](#contents)

### 4.6 Judgment boundary

The checker can prove that a root, entry point, headings, audience folders, and retired roots are present or absent. It cannot truthfully prove that a procedure is safe, complete, current, or placed in the most useful category. During review, ask whether the index and audience folders give each intended reader a clear route, whether specialised exact-role paths preserve that route, and whether a reader can complete the guide's outcome without hidden context, verify success, and recover from known failure states. Ask too whether each link's text carries a fact the guide states rather than standing in for content it owes. The checker measures the length of a guide's opening prose; whether that opening says what the reader will be able to do is a review judgment.

[Back to contents](#contents)
