---
ki-id: KI-HARNESS-GOV-260
ki-area: GOV
title: Front-matter field review
ki-theme: foundations
ki-component: keystone
ki-priority: medium
ki-size: m
ki-assignee: work/ki.apex
ki-status: cancelled
ki-resolution: rejected
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-02T08:16:02Z
ki-updated-at: 2026-12-27T13:10:00Z
---

# Front-matter field review

## Goal

Review the front-matter fields `ki-note-type`, `ki-updated`, `ki-reviewed`, `ki-document-type` and `ki-revised`: what each is for, its allowed values, and how the skills read and use it.

## Context

The two front-matter field vocabularies do not merge. Knowledge Base notes take `ki-note-type`, `ki-updated` and `ki-reviewed`, renamed one to one from `note_type`, `updated` and `reviewed`; skill documents keep `ki-document-type` and `ki-revised`.

With the two vocabularies kept apart, each field needs a clear account of its purpose and values, and of where the skills read it: `ki-authoring`'s format standard owns `ki-document-type` and `ki-revised`, and `ki-repo-kb`'s front-matter standard owns the Knowledge Base's fields. Captured on Kris's decision, handed over by the Cairn summit's keeper to ki.summit on 2 December 2026.

## Boundary

The five fields named in the Goal only. It does not reopen that decision, rename any field, carry out the migration the change sets, or review the work-item format's own fields or `ki-status`.

## Cancelled

Cancelled as rejected, on Kris's agreed roadmap list: the front-matter fields are not reviewed as a set. Nothing is left outstanding.

## Discussion

Not yet discussed.
