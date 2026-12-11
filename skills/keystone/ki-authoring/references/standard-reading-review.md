---
ki-document-type: standard@2026-12-10T00:30:00Z
ki-revised: 2026-12-11T12:00:00Z
ki-status: in force
---

# Markdown reading and review conventions

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 One base, with profiles](#41-one-base-with-profiles)
  - [4.2 Reading and review are two modes](#42-reading-and-review-are-two-modes)
  - [4.3 The review sidecar](#43-the-review-sidecar)
  - [4.4 Numbers, IDs and links](#44-numbers-ids-and-links)
  - [4.5 Tables and wide blocks](#45-tables-and-wide-blocks)
  - [4.6 Structured questions, actions and completed forms](#46-structured-questions-actions-and-completed-forms)

## 1. Introduction

This standard sets how a Markdown page is read and reviewed in an app. The owner set the model on 9 December 2026 (MD-MODEL a). Every page uses one shared base rendering. A document type adds structure on top. Reading and review are two modes, not two renderers. It is its own standard because it governs how a document is shown, which the [Markdown authoring conventions](standard-markdown.md) do not. The sources behind it are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

How a viewer draws a Markdown document, and what an author can rely on it keeping.

### 2.1 In scope

- The base rendering, the profiles, the two modes and the sidecar.
- Numbers, IDs, notes and links, tables and wide blocks.
- The forms for questions, actions and completed records.

[Back to contents](#contents)

### 2.2 Out of scope

- The renderer and its API: `packages-atrium` and each app's own record.
- Page chrome and capture speed: Cairn change documents 82 and 84.
- The sidecar's files and answers: the [review record standard](../../../work/ki-coordination/references/standard-review-record.md#413-review-on-any-ordinary-document).
- How a question is written: the [queries standard](../../../work/ki-coordination/references/standard-queries.md#412-questions-actions-and-completed-forms).

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Profile** | A document type, such as a change record, that adds its own structure to the shared base rendering. **Standard:** this one, [4.1](#41-one-base-with-profiles) |
| **Reading mode** | Normal reading, with no generated block numbers and no review layer. **Standard:** this one, [4.2](#42-reading-and-review-are-two-modes) |
| **Review mode** | A mode apart from reading in which notes and block references show. **Standard:** this one, [4.2](#42-reading-and-review-are-two-modes) |
| **Review sidecar** | An optional file beside any ordinary document that holds its review notes. **Standard:** the [review record](../../../work/ki-coordination/references/standard-review-record.md#413-review-on-any-ordinary-document) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 One base, with profiles

- Every Markdown page uses the one shared base rendering. A profile adds structure to it and never replaces it.
- A change record is a profile. Its sections, Steps and Open points are drawn from the [change format](standard-formats-change.md).
- A document with no profile is ordinary Markdown and reads well on the base alone.
- A viewer never needs a profile to show a document. An unknown profile falls back to the base.

[Back to contents](#contents)

### 4.2 Reading and review are two modes

- **Reading is the default.** Review is chosen, never forced on a record by its type.
- Once review is chosen, the document is drawn on the [review page](../../../work/ki-coordination/references/standard-review-record.md#412-reading-the-record-modes-and-toggles).
- The two modes are independent of the profile. A change record can be read or reviewed. So can an ordinary document.
- Entering review does not rewrite the source.
- Reading mode has no generated block numbers and no review marks.

[Back to contents](#contents)

### 4.3 The review sidecar

- Any ordinary document may have a review sidecar, and review mode opens on it. The rules are in the [review record standard](../../../work/ki-coordination/references/standard-review-record.md#413-review-on-any-ordinary-document).
- There is one note store. A viewer adds no second, conflicting store.
- Binding and provenance are kept, and existing notes carry over.

[Back to contents](#contents)

### 4.4 Numbers, IDs and links

- **No generated numbers in reading.** Block numbers made by the viewer do not show in normal reading (MD-NUMBERS a).
- **Authored numbering stays.** Section, list and table numbers the author wrote are source text and are always kept.
- **Stable IDs.** A heading anchor, a note anchor and a question tag keep the same ID when the viewer changes mode, and an edit elsewhere in the document does not change them.
- **Links survive.** A link to a section, a record or a note still works in both modes.
- **Keyboard behaviour** is the same in both modes.

[Back to contents](#contents)

### 4.5 Tables and wide blocks

Set by the owner on 9 December 2026 (MD-TABLES a).

- Columns are balanced by their content.
- A heading, a short term, an identifier or a number never breaks mid-word.
- A wide table or code block may use spare width up to the Sections rail. Prose keeps a readable line length.
- On a narrow screen a wide table scrolls inside itself. The page does not scroll sideways.
- This holds for the summary table, Terms and definitions, and the Changes table with Before and After.

[Back to contents](#contents)

### 4.6 Structured questions, actions and completed forms

- Questions, actions and completed records are three separate forms, shown like Steps. The forms are in the [queries standard](../../../work/ki-coordination/references/standard-queries.md#412-questions-actions-and-completed-forms).
- Where each lives, and when an answered question leaves Open, is in the [work package standard](../../../work/ki-work-package/references/standard-work-package.md).
- A viewer keeps every word the author wrote: context, recommendation, confidence, reasoning, wording and provenance.
- A viewer never invents a recommendation or a state.

[Back to contents](#contents)
