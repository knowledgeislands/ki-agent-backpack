---
ki-document-type: mode@2026-11-17T00:55:00Z
---

# Next

`ki-work next` is a subcommand of the Work guild's lead. It was the `ki-next` process skill until the guild folded it into `ki-work`, and keeps that skill's procedure and boundaries.

Selects and prepares forward work through the configured local adapter's canonical record. Linear remains configuration and safety guidance only, so this process stops without writes when it is selected.

The full procedure is in [the next-work standard](standard-next-work.md).

Capture follows the shelf rule: `triage` holds only records that pass the graduation test, and any keeper may add one; work that is definite but not ready to start is a roadmap record, while a bare idea waits in the [territory's ideation](standard-project-registry.md#48-rooting), naming the Project or theme it would serve, and neither ever waits in a Project note; `now` and `next` keep their own rules. A background run never creates a record: an idea it finds goes to the territory's ideation, the Capital's `docs/ideas/`, never to a `triage` record; in coordinating work the owning coordinator captures. A handoff or rollout to another repository goes along the tree under `ki-coordination`'s [Work between packages](../../../work/ki-coordination/references/standard-messages.md#messages-between-work), never as a record there; only deferred work the receiver owns may become the receiver's record. Within that rule, substantive prospective work is captured without further approval only after deduplication, only when it passes the graduation test, and only as `ki-status: triage` with no horizon; an idea that does not yet graduate goes to the territory's ideation; roadmaps no longer keep `_IDEAS.md`. Adoption to `draft` with a horizon and `ki-kind` requires explicit human approval. Cancelling intake requires exact human approval and routes to `ki-work accept`; capture never grants delivery authority.

## What this subcommand does

1. **Ground** the configured local adapter's canonical records and issue ledger, and active recurring-work templates under [the recurring-work template standard](standard-recurring-work.md).
2. **Review and capture** relevance: capture substantive, non-duplicate prospective work that passes the graduation test as triage automatically; require confirmation to change adopted work.
3. **Screen for synergy** across dependency-ready candidates: propose a delivery wave only when the items share a bounded delivery advantage and remain independently executable. A shared Project or component alone is not enough.
4. **Select or spawn** one dependency-ready immediate record, or a small, explicitly confirmed synergistic group to plan independently before it can join a frozen wave in a coordinating package's unattended window.
5. **Defer, hold, or release** an explicitly named record only after presenting its exact destination horizon, hold condition, wording, and affected lifecycle state.
6. **Hand off for planning** selected Now or Next drafts to `ki-work plan`; its adapter creates the right in-place execution detail.
7. **Recommend** eligible roadmap cleanup without deleting roadmap records.

`ki-work next` owns intake review and adoption. It does not cancel records; after exact human confirmation it hands a cancellation, with its resolution, to `ki-work accept`.

## Relationship map

```text
ki-work recap (optional current-session context)
  └─> ki-work next (capture, adoption, selection, promotion, and deferral)
        ├─> ki-work accept (human-approved cancellation with resolution)
        └─> ki-work plan (shape each selected repository item until it is ready to pull)
              ├─> ki-work implement (one pulled item through Awaiting review)
              │     └─> ki-work accept (Awaiting review through Done)
              └─> ki-coordination (a frozen wave of confirmed independent, synergistic pulled records)
                    └─> one window grant in its change document
                          └─> ki-work implement (each named pulled item through Awaiting review)

The base selector governs adapter choice; `ki-work-roadmap` governs the local record model and the roadmap folder, in a Knowledge Base too.
```

`ki-work recap` is optional.

`ki-work next` works without it and never mines historical transcripts.

When a recap precedes it, `ki-work next` begins only after its bounded handoff is complete. It re-grounds repository facts rather than trusting carry-forward context as current state. Runtime context management remains outside this process contract.

`ki-coordination` delivers a confirmed, independent Ready set as a frozen wave within an unattended window's recorded grant. It does not change `ki-work next` ownership of selection, priority, or an individual item's lifecycle.

A wave covers one repository and is frozen before delivery starts. It retains the same selection, readiness, acceptance, pruning, push, release, and repository-boundary stops.

The subcommands are invocation surfaces, not separate `.ki.toml` governance roots.

## Invocation

`help` / `-h` / `?` explains this subcommand and stops, taking no action.

With no argument or `next`, run the full procedure.

`--review` asks for the optional relevance pass before selection; it does not grant permission to change roadmap content.

`defer <item> <horizon>` identifies an exact proposed deferral; it still requires confirmation unless the governing promotion rule declares the move automatic.

## Notes

- A housekeeping template may create a due run only under its declared spawning policy. Bounded triage capture is automatic; adoption, selection, and every other queue transition follow the applicable confirmed rule.
- `ki-work next` does not start or authorise a wave from similarity alone. A confirmed candidate group proceeds only to a frozen wave under a recorded window grant; implementation still requires that skill's reviewed authorisation.
- Resolve `[skills.ki-work].adapter` and require its matching declared owner table before reading any local root. The base audit remains the authority for semantic selection validation; this process makes no shape fallback. `roadmap` uses `docs/roadmap/items/` in either shape; `linear` stops without writes until its remote execution is separately implemented.
- `ki-work next` may recommend `ki-status: done` records for pruning, but it never deletes them. `ki-work accept` owns explicit path or glob selection; `ki repo roadmap prune` is the separate deterministic selected-repository sweep, which commits its deletions by default under the standardised prune message unless run with `--no-commit`.
