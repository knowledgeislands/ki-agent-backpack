---
ki-id: GDR-KI-HARNESS-006
title: 'Document metadata and principal authority'
date: 2026-09-16
ki-status: current
ki-decision-type: governance
ki-decision-type-url: https://knowledgeislands.info/specifications/decision-records/gdr
ki-decision-depends-on: ['GDR-KI-HARNESS-004']
---

# GDR-KI-HARNESS-006: Document metadata and principal authority

## Context

Knowledge Base documents and Decision Records need one unambiguous meaning for each metadata field. Generic document classification and decision classification serve different concerns. Principal repositories also need an explicit authority source without adding a second configuration schema.

## Decision

`ki-repo` owns repository `repo_type`. `ki-repo-kb` owns shared Knowledge Base document metadata, including `note_type`. `ki-decision-records` owns Decision Record metadata: `decision_type` and `decision_type_url`; a Decision Record does not use generic `type` or `type_url` fields.

Principal authority is represented by one canonical governance Decision Record in the principal repository. It is not represented by a portable principal-authority configuration schema.

## Consequences

Each metadata field has one owner and a meaningful prefix, so generic document classification cannot conflict with decision classification. Decision Records remain readable as stand-alone current-state records. Principal checks can name and read the canonical authority record without treating local configuration as a competing authority source.

## References

- [GDR-KI-HARNESS-004](GDR-KI-HARNESS-004-four-doc-repository-documentation-ownership.md) — the durable documentation ownership model.
