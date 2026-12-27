---
ki-document-type: mode@2026-11-17T00:55:00Z
---

# Accept

`ki-work accept` reviews the delivery or cancellation evidence, records approved closure, retains terminal records and prunes selected or due terminal records. It is the only subcommand that closes a work-record lifecycle.

Read [the review-closure procedure](standard-acceptance.md), which holds every rule below in full, and [the local authority notes](sources.md) before acting.

## What this subcommand does

1. Resolve the selected adapter and confirm one exact canonical local record at its physical root that is either `awaiting-review` with the roadmap-owned four-heading review packet and passing governing audits, or any open record, including triage, with an exact proposed cancellation `ki-resolution`: obsolete, rejected, duplicate, merged, superseded or returned. Remote adapters stop.
2. Present the delivery review packet or proposed cancellation and require human approval. Only an acceptance bundle answer, a recorded window grant naming closure for a frozen wave (delivery only, never a cancellation) or the owner's recorded [quick lane](standard-acceptance.md#421-the-quick-lane) (delivery only, all seven conditions holding and the lane not paused) stands in for the owner's exact approval. Every cancellation, and every closure outside those three, needs the owner's exact approval. [Obtaining closure authority](standard-acceptance.md#42-obtain-closure-authority) sets how each is recorded.
3. Record approved closure as `done` or `cancelled`, removing the horizon, retain the terminal record and land that state before any later pruning. A failed review, one that finds a fault the [review standard](../../ki-authoring/references/standard-review.md#45-the-outcome) holds a change back for, returns the record to `in-progress` instead, and so does the owner's reopen of a quick-lane record within its [reopen window](standard-acceptance.md#431-reopen-a-quick-lane-record); after the window, or once the record is pruned, a fix or a revert is a new record accepted like any other delivery.
4. Prune only fully resolved regular `done` or `cancelled` records selected beneath the exact adapter root; selection is deletion authority. A record terminal for 7 days with its commits landed is due under [the standing prune](standard-acceptance.md#443-the-standing-prune) and is pruned without asking the owner; a quick-lane record waits, for either kind of prune, until its reopen window has also closed. A prune-only commit may remove several eligible records together, contains no lifecycle transition or unrelated work and carries the standardised message: subject `chore(roadmap): prune <N> done work record(s)`, singular for one record, and one `- <ID>` body line per record in identifier order.

It never chooses work, starts implementation, edits plan scope, reconstructs missing verification, or treats a recap or passing command as human approval.

## Relationship boundary

- `ki-work recap` and `ki-work next` surface records awaiting review, approved cancellations or records due under the standing prune and route them here; neither closes or deletes a record.
- `ki-work plan` owns plan shape; terminal closure and selected pruning belong here.
- Runtime subagents may help prepare a review only when separately authorised; they cannot approve or delete. [`ki-delegation`](../../../agentic-ecosystems/ki-delegation/SKILL.md), when active, supplies the durable packet standard.
- `ki-coordination` may close a frozen wave's records only when the window grant logged in its change document names that closure; a grant never grants pruning authority. Its [acceptance bundles](../../../work/ki-coordination/references/standard-queries.md#48-acceptance-bundles) carry the territory's sign-offs to the owner through the governor, and the governor accepts a record itself only in the owner's quick lane; the owning repository still closes its own record here.
- [The recurring-work template standard](standard-recurring-work.md) owns template shape and `ki-work next` owns spawning. After a linked run is accepted, this subcommand alone advances the evidenced completion date `last-run` and reviewed revision `last-run-ref`, then clears `active-run`. Failed, abandoned and superseded runs retain the active link until an explicit disposition clears it or a replacement atomically substitutes a new linked identity; neither advances successful-run evidence.

## Invocation

`help` / `-h` / `?` explains this subcommand and stops, taking no action.

`accept <work>` resolves the selected adapter, then reviews one canonical local work record. Delivery closure requires `awaiting-review` and stops for human authority unless a recorded window grant or the quick lane covers it. Cancellation requires exact human approval of its `ki-resolution`, with a same-repository `ki-resolution-target` for duplicate, merged or superseded, or, where the replacing work lives in another repository, that repository named in plain words in `## Cancelled`; only the owning repository closes its own record. A grant never substitutes for a cancellation's approval. Remote execution stops.

`accept prune <work-record-or-glob>...` resolves each explicit pathname or glob only under the selected local adapter's canonical root (`docs/roadmap/items/`), rejects traversal, symlinks and incomplete resolution, verifies every resolved regular work record is `done` or `cancelled`, then deletes exactly that set. Quote shell globs. The invocation is the deletion authority: do not ask for a second confirmation. Either form refuses a quick-lane record whose reopen window is still open or not yet started. With no record or glob, `prune` selects the records due under the standing prune, runs the same checks and preflight, and names each record it pruned in its report; the standing rule is the deletion authority. Remote execution stops. Use `ki repo roadmap prune` only for the non-KB deterministic repository-roadmap sweep; it commits its deletions by default under the standardised message, and `--no-commit` leaves them for a manual commit under the same message.

With no target, identify the required exact accepted item or terminal records and stop.

## Notes

- Human approval is the default for closure and cancellation; it is never inferred from a clean gate, a commit, a recap or silence. The quick lane is the owner's own recorded decision: it covers delivery closure only, within its seven conditions, and the owner sees each acceptance in the next sign-off digest. Pruning a record due under the standing prune needs none.
- Pruning is explicit destructive cleanup, and sanctioned: native roadmap pruning (`ki repo roadmap prune`) is an explicit non-KB sweep, not a standing selection.
- Terminal records are retained until their committed `done` or `cancelled` state precedes a dedicated prune-only commit. Git history is the archive; pruned records are not restored.
- No KI CLI command, wrapper script, runtime-specific mechanism, push or release belongs here.
