---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-08T23:34:51Z
ki-status: in force
---

# README composition conventions

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Reader-first entry point](#41-reader-first-entry-point)
  - [4.2 Proportional structure](#42-proportional-structure)
  - [4.3 Credible examples](#43-credible-examples)
  - [4.4 Ownership boundaries](#44-ownership-boundaries)
  - [4.5 Deliberate exclusions](#45-deliberate-exclusions)
  - [4.6 Folder pages](#46-folder-pages)

## 1. Introduction

These judgment-layer conventions govern how a Knowledge Islands README helps a reader orient and act. They draw selectively on [Standard Readme][sr], an advisory specification designed primarily for open-source libraries. The local convention owns the interpretation; differences from that source are not audit findings. The sources behind these rules are in [the sources file](sources.md).

[sr]: https://github.com/RichardLitt/standard-readme

[Back to contents](#contents)

## 2. Scope

How a README is composed.

### 2.1 In scope

- Generic README composition, readability, proportional navigation, and progressive disclosure.
- Examples in a README.
- What is deliberately not adopted from Standard Readme.
- Which file is a folder's page.

[Back to contents](#contents)

### 2.2 Out of scope

- Whether a repository must have a README, and its baseline identity, purpose, and metadata expectations: [`ki-repo`](../../ki-repo/SKILL.md).
- Specialized content a repository's structure requires: the repository-kind skills.
- `SKILL.md`: [`ki-skills`](../../ki-skills/SKILL.md).

[Back to contents](#contents)

## 3. Terms and definitions

None.

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 Reader-first entry point

A README should establish the repository’s name, purpose, intended audience, and current status before asking the reader to navigate elsewhere. Prefer one concrete opening description over slogans, badges, or a history lesson.

Give the reader the shortest useful next route. Depending on repository purpose, that may be installation, usage, local development, the main knowledge index, capability catalogue, or operating guide. Do not make a reader infer the primary action from a directory tree.

[Back to contents](#contents)

### 4.2 Proportional structure

Include a section only when the repository’s purpose creates that reader need. Installation and usage are valuable for executable tools, but may be irrelevant to a documentation-only repository. Contribution, security, maintenance, and licence information should be easy to find where those concerns apply, without forcing every README into one template.

Use a table of contents only when it materially reduces navigation cost. Prefer descriptive links to durable guides or specifications over duplicating their detail into an ever-growing README.

[Back to contents](#contents)

### 4.3 Credible examples

Show the smallest realistic example that proves the advertised route works. Keep commands copyable, name prerequisites that are not obvious, and link to deeper guidance once the reader has enough context to choose it.

Examples are evidence, not decoration. Remove stale examples or update them with the contract they illustrate; do not preserve a large tutorial in the README when a maintained guide owns that workflow.

[Back to contents](#contents)

### 4.4 Ownership boundaries

`ki-authoring` owns generic README composition, readability, proportional navigation, and progressive disclosure.

`ki-repo` owns whether a repository must have a README plus its baseline identity, purpose, and metadata expectations. Repository-kind skills own specialized content their structures require. `ki-skills` owns `SKILL.md`; a skill README does not replace its portable entry point.

[Back to contents](#contents)

### 4.5 Deliberate exclusions

Do not adopt Standard Readme’s fixed section names or order, mandatory library install and usage sections, badge convention, 100-line navigation threshold, or licence-last rule as universal Knowledge Islands policy.

Do not optimize a README for template compliance at the expense of repository purpose. The test is whether the intended reader can identify the repository, understand why it exists, and reach the next useful action quickly.

[Back to contents](#contents)

### 4.6 Folder pages

Every folder below the repository root opens on `_index.md`, in project repositories and Knowledge Bases alike: `docs/` and each folder below it, each zone, each Pillar and its subfolders, Admin's subdivisions, the roadmap folder and each of its subfolders, and the decisions folder. The page keeps the index note's shape: a prose overview of what the folder is and how its contents fit together, then each child in its own section. No `README.md` pointer sits beside it, not even a one-line one for GitHub's sake: GitHub then draws no page below the folder's listing, and a reader there opens `_index.md` to read it; the Wayfinder opens a folder on its `_index.md`.

The repository root keeps its `README.md`, whose H1 `ki-repo` holds to the declared title, and the working areas, `+/` and `-/` and everything in them, keep their READMEs, as `-/_digests/README.md`, under their own contracts. Beyond those:

- A graph folder, any folder carrying a `_graph.md`, wherever it sits and whatever it is called, the repository root included, is not read, though a root graph leaves `docs/`, which is management, plain; a folder without one is plain Markdown and is read.
- Parked tn material, a folder named exactly `tn` and everything at and below it, is held: no `ki-authoring` check opens or audits it, and each check that would have read it reports the folder as held, not evaluated, never as a clean result, as `ki-repo` leaves it for `FOLDER-1` and `FOLDER-2` (standard 4.1.3); a `tn-*` folder elsewhere, `tnx` and `TN` are read. The exemption lifts when True North is unparked, in one pass (`ki-repo` standard 4.1.5). <!-- UNPARK-TN: remove when True North is unparked -->
- A package's `README.md`, beside its `package.json` or named by its `pyproject.toml` as `readme = "README.md"` or `readme = { file = "README.md" }` under `[project]`, is the package's own page, which its registry or build shows, not a folder page.
- A vendored package tree, `packages/<name>/` beside a root `<name>-lock.json`, is another repository's copy, never edited here, so its folder pages follow its upstream and are not read.
- Every other `README.md` that serves as a folder's page below the root, and a same-name folder note, `<Folder>/<Folder>.md`, is in an old position: `ki-authoring`'s PAGE-index warns on it, naming the `_index.md` it becomes, and has no automatic fix: `ki repo conform` has no operation that renames a folder page, so the owner renames it by hand, `git mv README.md _index.md` in its folder.

The docs skills' checks, [`ki-guides`](../../../authoring/ki-guides/SKILL.md), [`ki-diagrams`](../../../authoring/ki-diagrams/SKILL.md) and [`ki-decision-records`](../../../authoring/ki-decision-records/SKILL.md), read `_index.md`, and `ki-repo`'s DOC-2 reads `docs/` itself.

[Back to contents](#contents)
