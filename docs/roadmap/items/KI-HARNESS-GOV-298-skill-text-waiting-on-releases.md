---
ki-id: KI-HARNESS-GOV-298
ki-area: GOV
title: Skill text awaiting releases
ki-theme: foundations
ki-component: keystone
ki-priority: low
ki-size: s
ki-assignee: work/ki.guilds
ki-status: cancelled
ki-resolution: returned
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-09T22:40:57Z
ki-updated-at: 2026-12-27T11:55:00Z
---

# Skill text awaiting releases

## Goal

Two small skill edits that are drafted and wait on an outside event land when it happens, and not before, because each describes something that does not yet exist.

## Context

They sit here because a package does not wait on a trigger.

- **`ki-calendars` rule 5, a private calendar's feed address.** Once a first private calendar set is published, which version 1 does not do, add to the standard's 4.7 Privacy: "**Feed addresses are Stoa's.** A public calendar's unguessable feed address, and how it is served, is set in the site's Stoa configuration under Stoa's rules, not here. A private calendar's `uuid` is likewise given in the site's own Stoa configuration; the hand-off carries none and this skill writes none."
- **`ki-work-package` 4.9, the `ki work` writing commands.** Once tools-ki ships them (today `ki work` has only `banner`, `base`, `resolve` and `status`), add after the paragraph on readers that the commands are the keyholder's instrument: `ki work now set` and `now clear` rewrite `_index.md`'s Now, `held set` and `held clear` its Held, and `query raise`, `query answer` and `query clear` a change document's open points, while `ki work banner` only reads; they write text and nothing else, never committing, moving the package's `ki-state` or holder, or touching `ki-since`. Adjust the names to what ships.

## Boundary

These two edits only, each when its event has happened.

## Cancelled

Cancelled on 27 December 2026 as returned to ideas, in cairn.apex change 10, step 2, which returns work not ready to build to ideas: each edit waits on an outside event. Both drafted edits, word for word, now wait in Knowledge Islands Principal, at `+/_harbour/skill-text-awaiting-releases.md`. Nothing else is left outstanding.

## Discussion

### Triggers

The first edit waits on a first private calendar set being published; the second on tools-ki shipping the `ki work` writing commands, whose names the edit follows.
