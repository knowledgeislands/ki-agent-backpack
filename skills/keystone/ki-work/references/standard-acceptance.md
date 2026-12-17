---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-09T21:17:12Z
ki-status: in force
---

# Review closure and pruning procedure

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Resolve the record and closure evidence](#41-resolve-the-record-and-closure-evidence)
  - [4.2 Obtain closure authority](#42-obtain-closure-authority)
    - [4.2.1 The quick lane](#421-the-quick-lane)
  - [4.3 Record, retain, and reconcile completion](#43-record-retain-and-reconcile-completion)
    - [4.3.1 Reopen a quick-lane record](#431-reopen-a-quick-lane-record)
  - [4.4 Prune explicitly selected terminal records](#44-prune-explicitly-selected-terminal-records)
    - [4.4.1 Select and delete](#441-select-and-delete)
    - [4.4.2 Cross-repository reference preflight](#442-cross-repository-reference-preflight)
    - [4.4.3 The standing prune](#443-the-standing-prune)
  - [4.5 Controlled acceptance models](#45-controlled-acceptance-models)
- [5. Reference](#5-reference)
  - [5.1 What the models' fixtures cover](#51-what-the-models-fixtures-cover)

## 1. Introduction

This is the on-demand procedure for `ki-work accept`: closing a reviewed record, cancelling an open one and pruning terminal records. The kind, authority boundary, and relationship map live in [the mode](mode-accept.md). The sources behind these rules are in the [sources file](sources.md).

The rules take a record from the evidence that it can be closed to its removal. They first resolve the record and check its closure evidence ([4.1](#41-resolve-the-record-and-closure-evidence)), then say whose approval closes it, including the owner's quick lane ([4.2](#42-obtain-closure-authority)). Next they say how closure is recorded and how a linked housekeeping run is reconciled ([4.3](#43-record-retain-and-reconcile-completion)) and how a quick-lane acceptance can be reopened. The last parts say how terminal records are pruned, when a record is due under the standing prune ([4.4](#44-prune-explicitly-selected-terminal-records)) and what the controlled acceptance models cover ([4.5](#45-controlled-acceptance-models)). The fixtures those models are tested with are listed in [section 5](#5-reference).

[Back to contents](#contents)

## 2. Scope

How a record is closed, cancelled and pruned.

### 2.1 In scope

- Resolving the record and its closure evidence.
- Closure authority: the owner's approval, acceptance bundles, recorded grants and the owner's quick lane for the territory's governor.
- Recording, retaining and reconciling completion, linked housekeeping runs included, and reopening a quick-lane record.
- Pruning explicitly selected terminal records, and the cross-repository reference preflight.
- The controlled acceptance models.

[Back to contents](#contents)

### 2.2 Out of scope

- Capture, adoption and selection: [the next-work procedure](standard-next-work.md).
- Readiness: [the readiness procedure](standard-plan-lifecycle.md).
- Delivery and the review packet's production: [the implementation procedure](standard-implementation.md).
- The review packet's schema and the local record lifecycle: [`ki-work-roadmap`](../../../work/ki-work-roadmap/SKILL.md).
- Housekeeping anchor validity: [`ki-work-recurring`](../../../work/ki-work-recurring/SKILL.md).

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Delivery acceptance** | Closing an `awaiting-review` record as `done` against its six-part review packet, with the owner's approval or within the owner's quick lane. **Standard:** this one, [4.1](#41-resolve-the-record-and-closure-evidence) |
| **Cancellation** | Closing an open record as `cancelled` with exactly one `ki-resolution`, approved by a human. **Standard:** this one, [4.1](#41-resolve-the-record-and-closure-evidence) |
| **Acceptance bundle** | A coordinating work's `awaiting-review` records brought to the owner as one `ACCEPT` query, whose answer approves delivery closure for each listed record not named as an exception. **Standard:** this one, [4.2](#42-obtain-closure-authority) |
| **Quick lane** | The owner's recorded delegation letting the territory's governor accept a delivered record for the owner when all seven conditions hold, each acceptance listed in the sign-off digest and open to the owner's reopen. **Standard:** this one, [4.2.1](#421-the-quick-lane) |
| **Path test** | The quick-lane condition that a delivery touches no file carrying a rule, so it is tooling, checks, tests, plain documentation or record housekeeping. **Standard:** this one, [4.2.1](#421-the-quick-lane) |
| **Sign-off digest** | The governor's one daily list to the owner of every record accepted in the quick lane since the last. **Standard:** this one, [4.2.1](#421-the-quick-lane) |
| **Reopen window** | The 7 days from the sign-off digest listing a quick-lane record, within which the owner may reopen it and no prune removes it. **Standard:** this one, [4.3.1](#431-reopen-a-quick-lane-record) |
| **Prune** | Deleting explicitly selected `done` or `cancelled` records, or those due under the standing prune, in a prune-only commit, Git history being the archive. **Standard:** this one, [4.4](#44-prune-explicitly-selected-terminal-records) |

[Back to contents](#contents)

## 4. Rules

The steps run in order.

### 4.1 Resolve the record and closure evidence

1. Resolve the physical Git root and the selected adapter through `ki-work`; never infer an adapter from a filesystem shape.

2. Stop before reading or writing an operational record when the adapter is unresolved or remote. Remote discovery, stale-read checks, and every mutation remain unavailable.

3. Resolve one canonical regular local record under the selected adapter's exact root. `roadmap` uses `docs/roadmap/items/` in either shape.

4. Classify the proposed closure as delivery acceptance, failed review, or cancellation.

5. For delivery, confirm each of these:
   - The record is `awaiting-review`, the steps of its package's change document for it are done, and its immutable delivery evidence is present.
   - `## Review` occurs immediately before `## Discussion` and contains, exactly once and in order, these six parts:
     1. `### Delivered`
     2. `### Change Summary`
     3. `### Verification`
     4. `### Outstanding concerns`
     5. `### Post-change review`
     6. `### Mini recap`
   - The governing audits pass on the record as it will be committed: the selected adapter's record audit (`ki-work-roadmap` for `roadmap`), `ki-authoring`, and every check the Acceptance in the record's Pull section names, judged by its stated criterion.

   A failing governing audit blocks closure, and there is no waiver: repair the failure and re-run, or return the record to `in-progress` under a failed review.

6. For cancellation:
   - Confirm that the record is open: `triage`, `draft`, `ready`, `in-progress`, or `awaiting-review`.
   - Present exactly one proposed `ki-resolution` - `obsolete`, `rejected`, `duplicate`, `merged`, `superseded`, or `returned` - and its rationale. Whether a resolution names a target depends on which it is:
     - Duplicate, merged, and superseded name a `ki-resolution-target` when the replacing record is in this repository: another canonical work-item identifier of this repository, which must resolve in the selected roadmap.
     - When the replacing work lives in another repository, they name no target, and `## Cancelled` names that repository and describes the work in plain words, with no identifier or link.
     - Obsolete, rejected, and returned name no target; a returned record's `## Cancelled` names where its idea now waits.
   - Do not require execution Steps, delivery evidence, or a Review packet.
   - Only the owning repository closes its own record: never close or edit the target, or a record in another repository, from here.

7. Re-check current repository evidence that materially affects the proposed closure decision.

Do not repair missing delivery or review evidence by inference. Return a record to implementation only through an explicit new decision; this procedure does not silently reopen or reshape it.

[Back to contents](#contents)

### 4.2 Obtain closure authority

Present the exact canonical record, its six-part delivery review packet or exact proposed cancellation, known concerns, and proposed terminal state.

When the owner must decide, use the runtime's structured ask-user-questions interface if available. Include the canonical record link, the proposed disposition, material evidence or concern, and what approval would close. Put a reasoned recommendation first among selectable responses: recommend closure only when the evidence supports it, otherwise recommend retaining the current state. Use adjacent prose for the link if the interface cannot render it, or a prose question with the same context if no question tool exists. A preselected response is not approval.

Require explicit human approval before writing `done` or `cancelled`. A standing human grant, the quick lane included, counts only when it is recorded by its scope, its date and where it was given, such as the reply id or message, and that scope covers the exact record.

An acceptance bundle is such a grant. Accepting finished work is the first point of call at each mark: coordinating work brings its `awaiting-review` records as one `ACCEPT` query, oldest first, each line naming the record, its outcome and any concern, under the `ki-coordination` [acceptance bundles](../../../work/ki-coordination/references/standard-queries.md#48-acceptance-bundles) rule. The owner's one-word answer, `ACCEPT` or `ACCEPT` with exceptions named, recorded in the work's change document by its scope, its date and where it was given, with no quoted words, and the exact list of records it covers, approves delivery closure for each listed record that is not an exception. It never approves a cancellation, a record outside the list or a record whose review packet has changed since the list was written; those still need their own approval.

A recorded grant is another source of delivery closure. An unattended window's grant, recorded in the Steps of the change document the window works from, approves delivery closure only where it names closure for a frozen wave under `ki-coordination`'s [unattended window](../../../work/ki-coordination/references/standard-unattended.md#42-unattended-windows) rule, and only for a record of that wave whose membership is unchanged since it was frozen and whose current review packet and evidence are rechecked first. A grant never cancels or prunes a record, and a grant that merely permits planning, delivery, delegation or reporting, or that names a different record, is not closure authority.

The owner's [quick lane](#421-the-quick-lane) is the third source of delivery closure, and the only one in which an agent, the territory's governor, gives the acceptance for the owner.

Everything outside an acceptance bundle, a recorded grant and the quick lane needs the owner's exact approval of that record, and every cancellation needs it whatever else is in force.

#### 4.2.1 The quick lane

The owner may record a quick lane for a territory: a decision on a stated scope, recorded by its scope, its date and where it was given, letting the territory's governor accept a delivered record for the owner. The lane is in force only from the day its rule text is in place, never while it is paused, and only as the owner recorded it; it has no automatic expiry unless the owner set one, and stands until the owner changes it. A look-back the owner set, such as after a month's sign-off digests, is the governor's to bring, with those digests, and the boundary then stands, widens or narrows on the owner's word.

1. **What the governor may accept.** An `awaiting-review` record of the territory, only when every one of these holds, each checked afresh against the record as it will be committed:
   1. **Evidence:** its done-means is met, with the evidence in its six-part review packet, as [4.1](#41-resolve-the-record-and-closure-evidence) requires.
   2. **Checks:** every governing check and audit passes.
   3. **Independent review:** a review by an agent that did not deliver it agreed, finding none of the four faults that [hold a change back](../../ki-authoring/references/standard-review.md#45-the-outcome); its other findings go to the builder as the next change.
   4. **Git can undo it:** nothing was published, released, sent or deleted outside Git.
   5. **The path test:** it touches no `SKILL.md`, nothing under a skill's `references/`, `assets/`, `templates/` or `knowledge/`, no `AGENTS.md`, `CLAUDE.md` or other agent instructions, no agent roster or authority file, no Charter, governance note or Decision Record, no CI, release or site-publishing setup, and no check change that fails work which passed before; so it is tooling, checks, tests, plain documentation or record housekeeping, and never skill or standard text.
   6. **No risk flag:** nothing public-facing beyond documentation, no security, secrets or credentials, no money, accounts, legal matter or outside party, nothing crossing territories, and no other seat's open objection.
   7. **Not the governor's own:** the governor did not deliver it.
2. **What still goes to the owner,** bundled under `ki-coordination`'s [acceptance bundles](../../../work/ki-coordination/references/standard-queries.md#48-acceptance-bundles), each line with its recommendation, confidence and risk: cancellations and returns to ideas, adoptions and horizon moves, designs, deliveries that change a skill, a standard or any rule text, Project completions, anything the governor holds at medium or low confidence, and anything carrying a risk flag. The lane never cancels, adopts, moves a horizon or prunes.
3. **How it is recorded.** The owning repository closes its own record through `ki-work accept`, under [4.3](#43-record-retain-and-reconcile-completion), naming the governor, the lane by its recorded scope and date, the date, and the path-test result.
4. **The sign-off digest.** The governor lists every record accepted in the lane since the last digest in one daily digest to the owner, each with its identifier, its outcome and its path-test result. A record's [reopen window](#431-reopen-a-quick-lane-record) runs from the digest that lists it.
5. **The trip-wire.** Any reopen pauses the lane until the owner has looked at what happened and says it resumes. While the lane is paused or not yet in force, the records that would qualify lead their acceptance bundle as a fast lane, which the owner may clear with one word.

[Back to contents](#contents)

### 4.3 Record, retain, and reconcile completion

Append the terminal closure evidence required by the selected local adapter and set the approved record to `done` or `cancelled` in one coherent change, removing its horizon and any `ki-hold` mapping.

For delivery, append `## Done` against the six-part Review packet. For a quick-lane acceptance, `## Done` names the governor as the one who accepted, for the owner, under the lane by its recorded scope and date, and `Discussion` records the path-test result and that the other six conditions held. For cancellation, set `ki-status: cancelled`, the approved `ki-resolution` and any required `ki-resolution-target`, and insert `## Cancelled` immediately before `## Discussion`: who approved it and when, why, and any outstanding changes it leaves. Where the replacing work lives in another repository, name that repository and describe the work in plain words, with no identifier or link, so the evidence survives pruning. Keep `ki-baseline-ref` as it stands and do not fabricate delivery evidence or adoption.

A failed review is one that finds a fault the [review standard](../../ki-authoring/references/standard-review.md#45-the-outcome) holds a change back for, and no other finding fails it. It sets an `awaiting-review` record back to `in-progress` with the findings recorded in `Discussion`; it is not a terminal transition.

Retain the terminal record as recoverable history. Do not delete it as part of closure.

The closure transition does not require a standalone commit and may land with its coherent acceptance evidence or directly coupled reconciliation. It must, however, land as a committed `done` or `cancelled` record before any later prune commit.

For a linked housekeeping run, verify that the template's `active-run` names this exact work-record identity and that the run's `ki-housekeeping-template` and `ki-scheduled-for` evidence agree. Only after the accepted completion is recorded, atomically set the template's `last-run` to the evidenced actual successful completion date, set `last-run-ref` to the verified full commit covered by that review, and clear `active-run`. Keep the original `ki-scheduled-for` unchanged. This intentionally replaces the former scheduled-date advancement rule; do not backfill old dates. Follow `ki-work-recurring` for anchor validity: a commit-triggered template requires verified reviewed-revision evidence, not an inferred implementation baseline, current HEAD, or closure commit. Calendar-only templates may retain a null anchor.

Resolve the definition by its stable identity under the placement owned by `ki-work-recurring`. In a KB this is the Activity note: write only `housekeeping.last_run`, `housekeeping.last_run_ref`, and `housekeeping.active_run` for successful closure, preserving all other Activity metadata and narrative. The base's canonical-change authority must cover these bounded evidence updates. Project definitions retain their flat hyphenated fields. The same field mapping applies to explicit non-success dispositions below; an external task's completion is not KI acceptance.

Failed, abandoned, and superseded runs do not advance successful-run evidence and retain their `active-run` link until a separate explicit template disposition or replacement. A disposition clears the old link without changing `last-run` or `last-run-ref`. A replacement atomically substitutes the already-created, verified new linked identity without changing `last-run` or `last-run-ref`; `ki-work next` alone creates that new linked draft. Never infer a disposition or replacement from a failed gate, missing evidence, or silence.

When recording local acceptance, preserve `ki-created-at` and advance `ki-updated-at` to the later of the current UTC second or one second after its observed value. Compare the observed source revision immediately before publication and stop on source drift, a absent or malformed timestamps. Review and prune-only reads do not advance timestamps; remote adapters project provider-native values.

#### 4.3.1 Reopen a quick-lane record

The owner overturns a quick-lane acceptance by saying "reopen" with the record's identifier within its reopen window: 7 days from the sign-off digest that listed it. The reopen is the owner's explicit new decision, so [4.1](#41-resolve-the-record-and-closure-evidence)'s bar on silent reopening does not stand in its way.

1. **The owning repository reopens it.** The record returns from `done` to `in-progress`, with a horizon and a holder as an open record needs under the selected adapter, its `## Done` removed and the owner's reason recorded in `Discussion`; it goes back to implementation from there.
2. **The lane pauses,** under the [trip-wire](#421-the-quick-lane), until the owner says it resumes.
3. **No prune removes a quick-lane record within its window,** neither the [standing prune](#443-the-standing-prune) nor an explicit selection, and a record accepted in the lane but not yet listed in a digest has not started its window.

After the window has closed, or once the record has been pruned, the closed record is not reopened: a fix or a revert goes the ordinary way, as a new record accepted like any other delivery.

[Back to contents](#contents)

### 4.4 Prune explicitly selected terminal records

Pruning a `done` or `cancelled` record is sanctioned cleanup. Git history is the archive: the parent of the prune commit holds each record, and pruned records are not restored. A record terminal for seven days with its commits landed is pruned without asking the owner, under [the standing prune](#443-the-standing-prune); every other prune is selected explicitly. A record accepted in the [quick lane](#421-the-quick-lane) is never pruned, either way, before its [reopen window](#431-reopen-a-quick-lane-record) has closed.

#### 4.4.1 Select and delete

1. Accept one or more explicit canonical work-record paths or filename globs. Resolve their complete matching set only beneath the selected local adapter root: `docs/roadmap/items/` for `roadmap`. Reject absolute paths, parent traversal, an empty or incomplete match, symlinks, directories, and files outside the canonical work-record shape. The caller should quote a shell glob so the procedure receives it.
2. Resolve the full matching set before deleting anything. Confirm every result is a regular canonical record with `ki-status: done` or `ki-status: cancelled`, and that none is a quick-lane record whose reopen window is still open or not yet started; such a record stops the selection.
3. The explicit paths or globs are the deletion authority. Do not ask for a second confirmation merely because the complete resolved set contains more than one done item.
4. Before deleting anything, apply the cross-repository reference preflight below to every record in the set. Repair orphaning references and statements that depended on the record to stay true in a separate commit ahead of the prune. That keeps the prune-only commit to deletions and preserves inspectable evidence.
5. Confirm repository history contains every selected record in its terminal state in a commit earlier than the proposed deletion. Delete only the complete resolved regular eligible set, then run the applicable repository gates. Commit the removal of one or more eligible records as a dedicated prune-only commit containing no lifecycle transition or unrelated work. Do not broaden the supplied glob, prune an accepted-but-not-done item, follow a symlink, or delete a record merely because it looks old. Use the standardised message: subject `chore(roadmap): prune <N> done work record(s)`, singular for one record, and a body of one `- <ID>` line per record in identifier order.

[Back to contents](#contents)

#### 4.4.2 Cross-repository reference preflight

Search the owning repository and relevant accessible peers identified by the selected registry or territory scope, declared relationships, and known inbound references. Include an identified archived or deregistered peer: removal from discovery does not remove its links. Report the roots searched and any relevant unavailable source; a local-only scan is not evidence that peer references are absent. Do not silently widen access to unrelated repositories or fetch private sources.

Use mechanical searches for each candidate's canonical path, filename and identifier, then resolve matches as relative Markdown links, wikilinks or repository URLs. Distinguish references removed by the same approved prune from surviving references. A bare historical identifier is not automatically a dangling link; a commit-pinned reference survives only when the named committed record is verified. Review whether surviving prose still depends on the candidate for rationale, authority or correction, rather than treating every search hit as a blocker. `ki repo audit` reports a prune's dangling links only within the roadmap's own records, where `ki-work-roadmap`'s ITEM-7 warns on a relative link to a pruned record; it does not report a link from another repository, so for those these searches are the only check: a prune on 22 November 2026 left relative links broken in the records that pointed at it (Tower step 46).

Preserve useful references by linking to the appropriate durable current document or a verified immutable Git-history copy. Verify that the chosen history locator is available to its intended readers; a local Git object alone does not prove a hosted URL resolves. A link to a pruned record can break twice, by a wrong prefix as well as by the deleted file: read the record's real file name in the prune commit's parent before repointing the link to that revision (Tower step 49). Repair only within the authorised repository scope, committing repairs before deletion. Prune approval does not authorise peer edits, unarchiving or publication. If an orphaning reference cannot be repaired within that authority, or relevant reference evidence is unavailable, retain the affected Done record and report the exact blocker. Continue pruning only independently safe candidates; never claim exhaustive cross-repository coverage from an incomplete scan.

`ki repo roadmap prune` is a separate native non-KB host operation: it sweeps every selected repository's canonical regular `done` roadmap items after validating the complete selected set. It does not approve closure, choose records by inference, delete a non-terminal record, or replace this procedure when an explicit path or glob selection is required. Complete the reference preflight before invoking it; the command does not supply that evidence. It runs in one of three ways:

- By default it commits each repository's deletions itself as one prune-only commit under the standardised message, staging exactly the deleted record paths and running the repository's hooks; it refuses before deleting anything when the repository is not a Git work tree, already has staged changes, or holds an untracked or modified selected record, and a rejected commit restores the deleted records.
- `--dry-run` makes the same selection and checks and reports the records and planned commit without changing anything.
- `--no-commit` only deletes the records and skips those Git checks, so confirm each record's committed `done` state and commit the deletions alone under the same message.

[Back to contents](#contents)

#### 4.4.3 The standing prune

A `done` or `cancelled` record is due for pruning, without asking the owner, once the commit that first recorded its terminal state is at least 7 days old and that commit, with the delivery commits the record names, has landed on the upstream default branch: terminal records are not kept around. A record accepted in the quick lane is due only once both have passed: those 7 days, and its [reopen window](#431-reopen-a-quick-lane-record), 7 days from the sign-off digest that listed it, so it waits for whichever closes later. Closure and cancellation still need the owner's approval, or the quick lane for a delivery, under [4.2](#42-obtain-closure-authority); the standing prune never closes a record.

1. **Who prunes.** `ki-work accept prune` selects the due records itself, and the rule is the deletion authority for each; `ki-work next` and `ki-work recap` surface due records and route them there, and never delete one.
2. **The same procedure.** The selection checks of [4.4.1](#441-select-and-delete), the [reference preflight](#442-cross-repository-reference-preflight) and the prune-only commit under the standardised message all apply; a record whose preflight finds a reference it cannot repair stays, and the blocker is reported.
3. **The report names them.** The session lists each record it pruned under the standing prune in its report, so the owner sees what went without being asked.

`scripts/internal/prune-selection.ts`'s `evaluateStandingPrune` models when a record is due, the quick-lane reopen window included.

[Back to contents](#contents)

### 4.5 Controlled acceptance models

`scripts/internal/acceptance-cycle.ts` and `scripts/internal/prune-selection.ts` expose pure no-write models, and focused fixtures cover them; [5.1](#51-what-the-models-fixtures-cover) lists what the fixtures cover. The models do not read a live adapter, alter lifecycle state, update a template, delete a file, run a command, or contact an external system.

[Back to contents](#contents)

## 5. Reference

Precise detail that the rules in section 4 point to. It adds no rule; each part is read with the rule that cites it.

### 5.1 What the models' fixtures cover

The focused fixtures of the two models in [4.5](#45-controlled-acceptance-models) cover:

- adapter resolution and remote refusal;
- canonical-root lifecycle evidence and exact review headings;
- a recorded grant naming a frozen wave's closure;
- a quick-lane acceptance with its seven conditions, its recorded boundary, its pause and the path test's mechanical part, `failsPathTest`, which refuses any `SKILL.md`, `AGENTS.md` or `CLAUDE.md` and anything under a skill's text folders;
- cancellation resolution evidence and human-only authority, and a same-repository target or a cross-repository replacement named in plain words with no identifier or link;
- housekeeping success and non-success dispositions;
- traversal, symlink, incomplete-set, non-terminal, prior committed-`done` and open quick-lane reopen window cases;
- eligible selected-prune paths with a prune-only commit boundary and its standardised commit message.

[Back to contents](#contents)
