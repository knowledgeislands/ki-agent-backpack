---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-09T00:36:00Z
ki-status: in force
---

# Live Artifact standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Placement and pairing](#41-placement-and-pairing)
  - [4.2 Frontmatter](#42-frontmatter)
  - [4.3 Index](#43-index)
  - [4.4 Render freshness](#44-render-freshness)
  - [4.5 What the checker may change](#45-what-the-checker-may-change)

## 1. Introduction

A Live Artifact is an intentionally mutable operational document. Its Markdown source is the authoritative text and its HTML render is the readable page paired with it, so the two are kept together and the render is kept current within a freshness threshold. This is the contract for Live Artifacts in a Knowledge Islands base: where they live, their Markdown source and HTML render, their frontmatter and index, how fresh a render must be, and what the checker may repair. The sources behind it are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

A base's Live Artifacts collection.

### 2.1 In scope

- The collection's location and the pairing of each source with its render.
- A source's required frontmatter.
- The collection's folder page and its descriptions.
- The render freshness threshold.
- The checker's safe repairs and what it must not do.

[Back to contents](#contents)

### 2.2 Out of scope

- The `admin/operations/` zone that hosts the collection: the [knowledge-base standard](standard-knowledge-base.md).
- The Markdown style of a source: [`ki-authoring`](../../../keystone/ki-authoring/SKILL.md).
- Generating renders.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Live Artifact** | An intentionally mutable operational document held below `admin/operations/live-artifacts/`, with a Markdown source and an HTML render. **Standard:** this one, [4.1](#41-placement-and-pairing) |
| **Source** | An artifact's authoritative Markdown file. **Standard:** this one, [4.1](#41-placement-and-pairing) |
| **Render** | An artifact's co-located HTML file with the same stem as its source. **Standard:** this one, [4.1](#41-placement-and-pairing) |
| **Index** | The collection's `_index.md` folder page, which lists the sources with a useful one-line description. **Standard:** this one, [4.3](#43-index) |

[Back to contents](#contents)

## 4. Rules

Placement, frontmatter, the index, render freshness and the checker's repairs.

### 4.1 Placement and pairing

Live Artifacts are intentionally mutable operational documents held below `admin/operations/live-artifacts/` in a Knowledge Islands base. A base may declare a different relative folder with `artifacts_dir` under `[skills.ki-repo-kb]`; the retired `[skills.ki-repo-kb-live-artifacts]` table is no longer read.

Each artifact has a Markdown source and a co-located HTML render with the same stem.

[Back to contents](#contents)

### 4.2 Frontmatter

The Markdown source is authoritative and carries frontmatter with `ki-status`, `ki-renders`, and `ki-author`, so that the source itself says whether it is in use and which renders accompany it.

- `ki-status` is `active` or `archived`.
- `ki-renders` includes `html`.
- A field in an old form, such as `status` or `renders`, warns once and is not read.

[Back to contents](#contents)

### 4.3 Index

When artifact sources exist, the collection's `_index.md` indexes them with a useful one-line description, so a reader can find each artifact from the folder page.

- A same-name `Live Artifacts.md` is the old form of that page: LA-S-1 warns on it and it is not read as a source.
- Index presence is a warning-level mechanical requirement.
- A source name omitted from an existing index is informational mechanical evidence that may be repaired with a placeholder entry.
- Whether each description is useful remains a judgment check.

[Back to contents](#contents)

### 4.4 Render freshness

The HTML render must not lag its Markdown source by more than the configured threshold, which limits how long text the source has since changed stays visible to readers of the render. The threshold is `sync_threshold_hours` under `[skills.ki-repo-kb]`, which defaults to 24 hours.

[Back to contents](#contents)

### 4.5 What the checker may change

The checker may propose creating or appending unambiguous index entries and adding a missing `ki-renders: html` value to an existing frontmatter block. It creates no `_index.md` beside an old same-name `Live Artifacts.md`. The host validates and publishes the resulting shared-session proposal.

It must not generate renders, delete orphaned files, choose an artifact status, or write judgmental descriptions.

[Back to contents](#contents)
