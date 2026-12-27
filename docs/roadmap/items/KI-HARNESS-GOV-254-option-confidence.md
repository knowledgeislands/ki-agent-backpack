---
ki-id: KI-HARNESS-GOV-254
ki-area: GOV
title: Option confidence
ki-theme: foundations
ki-component: work
ki-priority: low
ki-size: s
ki-assignee: work/ki.guilds
ki-status: cancelled
ki-resolution: rejected
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-02T08:11:00Z
ki-updated-at: 2026-12-27T11:55:00Z
---

# Option confidence

## Goal

Every lettered option in a query carries its own confidence and one-line reason, not only the recommended one.

## Context

Kris, 1 November 2026: "if something's confidence medium … then something else must have a different confidence, right? … they might have two options, which are confidence medium, and you recommend one of them. Maybe all options should be given a confidence indicator." The change touches the query format in `ki-coordination`, the output style, the run prompt's Report paragraph and blind-review handling. It is one of the coordination and Git set, parked for the coordination guild's turn in the skills review.

Parked in ki.reg.guilds' legacy and carried into ki.guilds; on 26 November 2026 Loreward settled that all fourteen parked legacy questions come to this roadmap as triage records with their parked recommendations, dropping none, once ki.guilds was released (PARKED-TURNS). Kris released ki.guilds on 2 December 2026. The question's full text is in the [legacy discussions](https://github.com/krisb/ki-cairn-store/blob/52f61601eaa0cb3cadc635c31207050579c5ef65/work-legacy/batch-01-initial/ki/ki.reg.guilds/discussions.md). Since then `ki-coordination`'s queries standard gives every option its own case, a `Why:` line, while confidence stays on the recommended option's label; the check is whether that already answers it.

## Boundary

The query format's option lines and the places that repeat them. It does not change how a recommendation is chosen.

## Cancelled

Cancelled on 27 December 2026 as rejected, on Kris's cancellation list in cairn.apex change 10, step 2. The queries standard keeps confidence on the recommended option, with every option carrying its own `Why:` line. Nothing is left outstanding.

## Discussion

### OPTION-CONFIDENCE: Give every option its own confidence

- a) Every option carries `(confidence <level> - <reason>)`; the recommended one stays first and also says recommended. Recommended, high confidence: it is Kris's own proposal, shows how close a call is, and changes only wording.
- b) Keep confidence on the recommended option only.
