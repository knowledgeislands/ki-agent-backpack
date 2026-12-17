---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-11T00:38:12Z
ki-status: in force
---

# Next-work procedure

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Ground](#41-ground)
  - [4.2 Triage inbound handoffs](#42-triage-inbound-handoffs)
  - [4.3 Review relevance and capture](#43-review-relevance-and-capture)
    - [4.3.1 Review relevance](#431-review-relevance)
    - [4.3.2 Capture substantive prospective work](#432-capture-substantive-prospective-work)
  - [4.4 Select candidates](#44-select-candidates)
    - [4.4.1 Non-KB repositories](#441-non-kb-repositories)
    - [4.4.2 Knowledge Bases](#442-knowledge-bases)
    - [4.4.3 Roadmap wave screen](#443-roadmap-wave-screen)
    - [4.4.4 The two gates](#444-the-two-gates)
  - [4.5 Defer](#45-defer)
    - [4.5.1 Defer a record](#451-defer-a-record)
    - [4.5.2 Hold and release](#452-hold-and-release)
  - [4.6 Compare, rank, and confirm](#46-compare-rank-and-confirm)
    - [4.6.1 The change-value profile](#461-the-change-value-profile)
    - [4.6.2 Worked trade-off](#462-worked-trade-off)
  - [4.7 Spawn due housekeeping work](#47-spawn-due-housekeeping-work)
    - [4.7.1 Spawn a due run](#471-spawn-a-due-run)
    - [4.7.2 Timestamp ownership](#472-timestamp-ownership)
  - [4.8 Finish](#48-finish)

## 1. Introduction

`ki-work next` applies the transition rules of the adapter selected by `ki-work`.

The procedure answers one question: what should be worked on next, and what else is due. It runs in order. It grounds itself in the repository and its adapter ([4.1](#41-ground)), triages inbound handoffs ([4.2](#42-triage-inbound-handoffs)), reviews relevance and captures new prospective work ([4.3](#43-review-relevance-and-capture)), selects candidates ([4.4](#44-select-candidates)), defers or holds work ([4.5](#45-defer)), compares, ranks and confirms ([4.6](#46-compare-rank-and-confirm)), spawns due housekeeping work ([4.7](#47-spawn-due-housekeeping-work)) and finishes with a report ([4.8](#48-finish)). Choosing work is the user's decision, so selection, adoption, promotion and deferral require confirmation ([4.6.2](#462-worked-trade-off)). Bounded triage intake and enrichment follow [4.3.2](#432-capture-substantive-prospective-work); due housekeeping runs may be spawned automatically only where the template expressly permits it under [4.7.1](#471-spawn-a-due-run).

Its responsibility ends at selecting, promoting, deferring, or spawning due work and handing confirmed immediate work to `ki-work plan` for shaping. The sources behind these rules are in the [sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

How the next work is chosen, captured, deferred or spawned.

### 2.1 In scope

- Grounding in the repository and its selected adapter.
- Triage of inbound handoffs.
- Relevance review and the capture of substantive prospective work.
- Candidate selection and the roadmap wave screen.
- Deferral, hold and release.
- Comparing, ranking and confirming candidates.
- Spawning due housekeeping work, and timestamp ownership.
- Finishing a cycle.

[Back to contents](#contents)

### 2.2 Out of scope

- Readiness: [the readiness procedure](standard-plan-lifecycle.md).
- Delivery: [the implementation procedure](standard-implementation.md).
- Closure, cancellation and pruning: [the acceptance procedure](standard-acceptance.md).
- Record shape, the status and horizon table and identifier reservation: `ki-work-roadmap`.
- How a handoff travels between packages: `ki-coordination`.
- Housekeeping eligibility: [`ki-work-recurring`](../../../work/ki-work-recurring/SKILL.md).

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Capture** | Creating one `ki-status: triage` record with no horizon for substantive prospective work that passes the graduation test, within the capture gate. **Standard:** this one, [4.3.2](#432-capture-substantive-prospective-work) |
| **Adoption gate** | The check work passes to go onto a roadmap: the owner's yes, a home, a known next step, not `xl`, at `now` or `next`. **Standard:** this one, [4.4.4](#444-the-two-gates) |
| **Start gate** | The check upcoming work passes to become active: Ready, nothing it needs missing, and room in its package and territory. **Standard:** this one, [4.4.4](#444-the-two-gates) |
| **Wave** | A confirmed group of distinct records with a safe delivery synergy, delivered frozen once every member is Ready, only within an unattended window's grant. **Standard:** this one, [4.4.3](#443-roadmap-wave-screen) |
| **Hold** | A record set to `ki-horizon: hold` with a reason, a named condition and, where release cannot be observed, a review date. **Standard:** this one, [4.5.2](#452-hold-and-release) |
| **Change-value profile** | The dimensions made visible when comparing viable material candidates, never scored. **Standard:** this one, [4.6.1](#461-the-change-value-profile) |

[Back to contents](#contents)

## 4. Rules

The steps run in order. `ki-work next` never treats a recap, handoff, or historic transcript as authority to write.

### 4.1 Ground

When a `ki-work recap` precedes this cycle, require its bounded handoff to be complete before starting a new selection cycle. Treat its digest as orientation only and re-ground every repository fact below.

1. Resolve the current git repository physically and read `.ki.toml`.
2. Run `ki repo audit --skill ki-work --repo <git-root>` and stop on any failure. Read its selected adapter literal and require the matching declared owner table. This process does not reimplement the base selector's semantic validation and never infers an adapter from repository shape.
3. For `roadmap`, run `ki repo audit --skill ki-work-roadmap --repo <git-root>` and stop on any FAIL or WARN. Read `ROADMAP.md`, every canonical item in `docs/roadmap/items/`, and active `docs/housekeeping/` templates; derive lifecycle status and dependencies from frontmatter.
4. In a Knowledge Base, also read fresh the active recurring Activity notes in the Activity collection that [`ki-repo-kb`](../../../repository/ki-repo-kb/SKILL.md)'s Activity standard configures.
5. For `linear`, stop before reading or writing records: remote process execution is not implemented. Do not fall back to local paths or a compatibility representation.

[Back to contents](#contents)

### 4.2 Triage inbound handoffs

A handoff from another repository or package arrives as a message along the work tree under `ki-coordination`'s [Work between packages](../../../work/ki-coordination/references/standard-messages.md#messages-between-work), never as a record or a copied file. Present each one that still needs the receiver's judgment with its sender, ask and constraints. Only deferred work the receiver owns becomes the receiver's record, captured under [4.3.2](#432-capture-substantive-prospective-work); the rest is done, answered or declined in reply. Never infer adoption, priority, implementation or acceptance from the handoff, its sender or silence.

[Back to contents](#contents)

### 4.3 Review relevance and capture

#### 4.3.1 Review relevance

Run this pass for `--review`, or briefly when grounded evidence shows a material concern.

Identify only evidence-backed proposals: stale or obsolete work, duplicates, changed hold conditions, changed dependencies, or an item at the wrong horizon.

Do not change adopted content until the user confirms exact wording and placement. Bounded triage capture follows the exception below.

[Back to contents](#contents)

#### 4.3.2 Capture substantive prospective work

Any identifier named before publication is provisional. Immediately before allocating, re-read the applicable ledger scope in `docs/roadmap/_index.md`; if its high-water mark differs from the inspected value or the proposed serial is not exactly one greater, discard the proposed serial and reallocate from the latest value. Then commit the ledger advance on its own, in the repository's designated roadmap writing checkout, before writing the record it reserves. Never treat a plan, recap, approval, warm session context, or an uncommitted working copy as an identifier reservation. The [roadmap standard](../../../work/ki-work-roadmap/references/standard-repository-roadmaps.md#411-number-reservation) owns that ordering and the write locus it depends on.

When to capture, what is not captured and where it goes instead:

- During the current interaction, capture a distinct prospective outcome, concern, dependency, or decision once it is substantive enough to state a plain-language Goal, Context, Boundary, and decision-useful Discussion, and it passes the [graduation test](../../../work/ki-work-roadmap/references/standard-repository-roadmaps.md#46-ideas-and-graduation): it is actionable, a decision with an owner and a needed-by date, or must survive the session. Goal, Context, and Boundary alone are not enough.
- An idea that does not yet graduate goes to the [territory's ideation](standard-project-registry.md#48-rooting), naming the Project or theme it would serve, never to a Project note, as the owner set on 3 December 2026 (IDEAS-HOME a), under the roadmap standard's [ideas rule](../../../work/ki-work-roadmap/references/standard-repository-roadmaps.md#46-ideas-and-graduation); roadmaps no longer keep `_IDEAS.md`.
- Capture follows the shelf rule the owner set on 26 November 2026 (ROADMAP-ENTRY a): `triage` holds only records that pass the graduation test, and any keeper may add one; work not yet ready waits in the territory's ideation; `now` and `next` keep their own entry rules under the roadmap standard's [Triage](../../../work/ki-work-roadmap/references/standard-repository-roadmaps.md#44-triage).
- A background run never creates a record: an idea it finds it captures into the [territory's ideation](standard-project-registry.md#48-rooting), naming the Project or theme it would serve, never as a `triage` record, as the owner set on 2 December 2026 (TRIAGE-GATE a), and it names any other candidate in its report; in coordinating work the owning work's coordinator captures.
- The standing burn-down focus still applies to all Knowledge Islands work and every agent brief: prefer closing, merging or rejecting existing work to opening new.
- A handoff or a rollout is never captured as a record in the receiving repository: it goes along the tree under `ki-coordination`'s [Work between packages](../../../work/ki-coordination/references/standard-messages.md#messages-between-work), and a rollout that needs people to make its changes soon goes as a message; only work genuinely deferred, which the receiver owns, may become a record, captured by the receiver's own coordinator under this rule.
- Anything else that does not graduate goes to the territory's ideation as above, a small audit fix needs no record, and closing, merging or rejecting existing work is preferred to opening new.
- Within this rule no further prior approval is required.

The rules for existing records and for what follows capture apply first. Before allocating an identity or creating a record, search the selected adapter for an existing owner, and take the outcome that fits:

- If no existing owner applies, continue to the steps below.
- Do not capture rhetorical examples, already-resolved observations, or duplicates.
- If an existing triage record owns the same Goal and Boundary, new decision-useful detail within that boundary may enrich it automatically and must advance its timestamp; allocate and create nothing.
- If an adopted record owns the concern, report that owner and require confirmation before changing it, and allocate and create nothing.
- Adoption requires explicit human approval and the [adoption gate](#444-the-two-gates), and remains here: it sets `ki-status: draft`, `ki-horizon: now` or `next`, and `ki-kind`, and may set `ki-purpose`, `ki-project` or `ki-theme`, and `ki-component`, and revisit `ki-priority` and `ki-size`.
- Cancellation as obsolete, rejected, duplicate, merged, superseded, or returned requires exact human approval and routes to `ki-work accept`, which records `ki-status: cancelled` before any later prune; it is never a direct deletion.
- Approval alone never bypasses the lifecycle or done-before-prune rules.

How to capture, only when the search finds no existing owner:

1. Allocate the next canonical identity. Allocation includes the separate ledger commit required above, made before the record is created.
2. Create one `ki-status: triage` record with no horizon, with:
   - a [title of at most four words](../../../work/ki-work-roadmap/references/standard-work-item-format.md#42-frontmatter), which the audit enforces;
   - a [`ki-priority` and `ki-size`](../../../work/ki-work-roadmap/references/standard-work-item-format.md#43-priority-and-size) set by judgement as the [migration tolerance](../../../work/ki-work-roadmap/references/standard-repository-roadmaps.md#47-migration-tolerance) allows; and
   - matching timestamps.
3. Report the capture after writing it.

Capture creates durable intake only; it does not adopt, plan, implement, batch, accept, or prune work.

Deferred work is the other route into capture. Deliverable work that the run or session producing it did not deliver, and that outlives that session, becomes an unadopted triage record in its home repository, captured there through `ki-work next`; a background run still only names it in its report, and the coordinator of the work that owns that repository captures it at receive. A work package's `## Held` list keeps only items waiting on a named decision or event, never deferred deliverable work.

Nothing is set aside, so parked work is not a route: a change in a package is only ever open, done or cancelled, and work no longer wanted closes as cancelled there, under `ki-work-package`'s [no setting aside](../../../work/ki-work-package/references/standard-work-package.md#no-setting-aside) (SETASIDE-NONE a). A hold on a package moves no work to the roadmaps. Prospective work that was never in a package is captured as above, and a record that already owns the work is enriched rather than duplicated.

[Back to contents](#contents)

### 4.4 Select candidates

#### 4.4.1 Non-KB repositories

Selection follows one order, as the [work-item format](../../../work/ki-work-roadmap/references/standard-work-item-format.md#43-priority-and-size) states:

1. adoption, holds and dependencies first;
2. horizon;
3. `ki-priority` (`high` a material cost from deferral, `medium` useful planned progress, `low` a discretionary benefit, an absent one reading as `medium`);
4. `ki-size`, smallest first.

Priority never crosses horizons: a `high` record at a later horizon is not selected ahead of earlier work, but prompts a proposal to move its horizon through the steps below.

1. Gather dependency-ready `now` and `next` records, ordered within each horizon by `ki-priority` and then by `ki-size`, smallest first. Reuse their canonical record; if several are independently ready, recommend a small ranked set only when each retains its own lifecycle and the user confirms the set and order.
2. Every run also brings one waiting record up for a decision. Say how many `soon`, `future` and held `draft` records wait and, after the `now` and `next` candidates, offer one of them for review: a held `draft` whose review date has passed first, otherwise the oldest by `ki-updated-at`. It moves to `next` or leaves the roadmap as an idea, as the next two steps set out, and nothing moves until the user confirms. Records leave steadily this way, one each run, without a sweep.
3. Only when none is eligible, review the existing `soon` and then `future` records, one at a time, under the roadmap standard's **Upcoming only** in [Status and horizon](../../../work/ki-work-roadmap/references/standard-repository-roadmaps.md#43-status-and-horizon): propose moving a record that meets the Next entry rule to `next`, and otherwise its leaving the roadmap, cancelled with `ki-resolution: returned` and its idea placed where it now waits. After confirmation, make the move, run the adapter audit, and re-evaluate at the destination. No record moves to `soon` or `future`.
4. Review a held `draft` the same way when it comes up: it leaves the roadmap as `returned`, with its release condition. A held `ready`, `in-progress` or `awaiting-review` record stays.
5. Review triage separately from candidate selection. Present the exact destination horizon, `now` or `next`, the `ki-kind`, and how the record passes the [adoption gate](#444-the-two-gates); adopt only after explicit human confirmation, then re-evaluate at the destination.
6. Exclude held records from selection. Propose a release only when their named condition changed or their review date has passed.

[Back to contents](#contents)

#### 4.4.2 Knowledge Bases

Use the same horizon vocabulary on a Knowledge Base's records in `docs/roadmap/items/`. A recurring Activity is the standing definition, not a delivery destination; due runs become linked roadmap records at the profile's declared horizon.

[Back to contents](#contents)

#### 4.4.3 Roadmap wave screen

Before selecting one viable non-KB item, compare the whole dependency-ready candidate set for a **safe delivery synergy**. Do not promote a later-horizon item merely to create a wave: every candidate must first satisfy its normal route into immediate work. A group is a wave candidate only when all of the following are true:

- every record remains distinct with its own lifecycle, verification, and review packet;
- the items share a concrete delivery advantage, such as one bounded source surface, setup or verification pass, external coordination window, or coherent user outcome;
- their planned changes can be sequenced without conflicting writes, concealed dependencies, or one item's result changing another item's honest scope; and
- each item is independently executable at its position, with satisfied dependencies and no unapproved decision required.

Do not treat a shared Project or component, adjacent numbering, the same repository, or a desire for throughput as synergy. Related work that changes the same uncertain contract, needs a new decision, or would make a failure hard to isolate stays separate.

For each safe candidate group, present the named items in proposed order, the concrete advantage, the evidence that keeps them independent, the shared verification where relevant, and the mandatory stops the wave keeps. Also state why any superficially related candidate was excluded.

Require confirmation of the exact candidate set and order before planning each member through `ki-work plan`. Once every selected record is Ready, offer the set as a wave to the coordinating package whose unattended window will deliver it, under `ki-coordination`. This is a preparation handoff, not implementation authority: the wave is frozen and delivered only within the window's recorded grant, which re-validates scope, readiness, verification, and stops before any `ki-work implement` cycle begins. Work outside a coordinating package that needs such delivery opens a package and a window first.

If no group meets every condition, say so briefly and use the ordinary single-item selection path.

[Back to contents](#contents)

#### 4.4.4 The two gates

Work passes two gates, one when it is adopted and one when it starts; the gates leave the size rules aside. `ki-work next` applies both, and checks each afresh whenever its answer may have changed.

The **adoption gate**, from an idea or a triage record to upcoming work, passes when:

1. the owner says yes, by explicit approval;
2. the work has a home: the repository whose code it changes, under [Records and work packages](../../../work/ki-work-roadmap/references/standard-repository-roadmaps.md#49-records-and-work-packages), and its Project or theme where one is known;
3. its next step is known, a bounded investigation whose purpose is to settle an open question counting as a known next step;
4. it is not `ki-size: xl`, which is split before adoption under the work-item format's [priority and size](../../../work/ki-work-roadmap/references/standard-work-item-format.md#43-priority-and-size); and
5. it goes on at `now` or `next`, under the roadmap standard's **Upcoming only** in [Status and horizon](../../../work/ki-work-roadmap/references/standard-repository-roadmaps.md#43-status-and-horizon).

The adoption gate admits `s`, `m` and `l` alike and has no small-only test: the size rules stand, and a unit is never a bundle of separate changes, which keeps the work small. It checks for no room either: upcoming records have no cap until a cap is needed.

The **start gate**, from upcoming work to active work, passes when:

1. the record is ready to pull, `ready` under [the readiness procedure](standard-plan-lifecycle.md#ready-to-pull), or a `draft` that passes the test and is approved at the pull;
2. nothing it needs is missing: every `ki-blocked-by` record is done, and it is not held; and
3. there is room, where the work runs in a work package: the unit touches no file another unit in flight in the package touches, under `ki-coordination`'s [Coordinator responsiveness](../../../work/ki-coordination/references/standard-coordination.md#43-coordinator-responsiveness), and the package is within its territory's cap of three active packages, the trial `ki-coordination` sets in [Territory work](../../../work/ki-coordination/references/standard-territory.md#411-territory-work).

Work starts only through the pull, under `ki-work-package`'s [pull](../../../work/ki-work-package/references/standard-work-package.md#the-pull), and only on a record that passes the start gate.

[Back to contents](#contents)

### 4.5 Defer

#### 4.5.1 Defer a record

`defer <item> <horizon>` is an explicit user-confirmed move.

Resolve the exact record and identify linked dependencies before proposing it.

A defer changes horizon and keeps status, so the destination must admit that status under the [status and horizon table](../../../work/ki-work-roadmap/references/standard-repository-roadmaps.md#43-status-and-horizon). A defer moves a record only between `now` and `next`: no record moves to `soon` or `future` under the roadmap standard's **Upcoming only**, and work no longer upcoming leaves the roadmap instead, or goes on hold if it is already `ready`, `in-progress` or `awaiting-review`. Status `triage` is not a deferral destination: moving adopted work back into intake requires an explicit human disposition.

[Back to contents](#contents)

#### 4.5.2 Hold and release

- Hold a `ready`, `in-progress` or `awaiting-review` record when it deliberately stops progressing until a named condition is met; a draft that must wait leaves the roadmap with its release condition instead, under the roadmap standard's **Upcoming only**, unless it waits on a date: work that can only move from a date, a draft or a triage record included, holds `waiting-for` with that date as its `review`, as a [dated roadmap checkpoint](../../../work/ki-work-roadmap/references/standard-repository-roadmaps.md#dated-roadmap-checkpoint).
- Set `ki-horizon: hold` and a `ki-hold` mapping with:
  - `reason`: `waiting-for` an external condition or `pre-empted` for work pushed aside so more critical work could pass, an unwanted state that stays visible until it is dealt with;
  - the named `condition`; and
  - a `review` date where release cannot be observed.
- Keep status, `ki-baseline-ref`, and review evidence; a review may wait on Hold for an unavailable reviewer.
- An in-progress hold older than a month should be reconsidered, because a stale baseline turns resuming into a rebase.

Release requires evidence that the condition changed, or a review date that prompts a fresh decision. Choose the destination horizon afresh rather than restoring the previous one, remove the `ki-hold` mapping, and revalidate scope and dependencies at the destination.

Never silently delete, reopen, or detach a canonical execution record.

[Back to contents](#contents)

### 4.6 Compare, rank, and confirm

#### 4.6.1 The change-value profile

Use the **change-value profile** only when comparing viable material candidates or when a human asks for a material engineering-change comparison.

For a focused single-step fix, retain the lightweight selection path: explain the immediate reason and confirmation boundary without manufacturing a profile.

The profile makes these dimensions visible, with short evidence only for the dimensions that materially distinguish the candidates:

- **Capability** — user or system outcome enabled.
- **Comprehensibility** — reduction in ambiguity, indirection, or cognitive load.
- **Maintenance reduction** — obsolete code, duplication, or recurring manual work removed.
- **Reliability** — failure mode, verification, or recovery improved.
- **Leverage** — downstream work or users enabled by the result.
- **Delivery cost** — bounded implementation and verification effort.
- **Reversibility** — ease and safety of changing course after delivery.
- **Readiness** — decision, scope, and evidence are sufficient to begin.
- **Dependency availability** — required prerequisites, people, repositories, or services are available.

Do not calculate a composite score, store profile metadata on a work item, or imply that the profile chooses work automatically.

[Back to contents](#contents)

#### 4.6.2 Worked trade-off

Two ready candidates can both be worthwhile: a narrow local repair may have low delivery cost and high reversibility, while a compatibility improvement has higher leverage and reliability but depends on another repository.

Present those facts directly, choose only after the human confirms the order, and record neither candidate as objectively "higher value" once the unavailable dependency or chosen sequencing changes the decision.

Before a selection, adoption, promotion, or deferral write, show selected items, any proposed wave and its order, exact frontmatter or wording changes, and dependency effects. Apart from the bounded triage capture rule above and template-authorised spawning under [4.7.1](#471-spawn-a-due-run), neither of which selects, adopts, promotes or defers work, no write is exempt from prior confirmation.

When an owner answer is needed, use the runtime's structured ask-user-questions interface if available. Put the item's current state, proposed change, consequence, and canonical record link in the question; use a clickable link only where that interface supports one, and otherwise place the link in adjacent prose. Offer the evidence-backed recommendation as the first selectable response with its reason in the option description where supported. For example, recommend moving a dependency-ready Soon item to Next when its scope is actionable, while offering to let it leave the roadmap as an idea. If evidence does not support a recommendation, say so. A preselected response is not an answer or approval. Use the same content in a concise prose question when no structured interface is available.

Require explicit confirmation, then run the applicable adapter audit.

Invoke `ki-work plan` only after a selected record is Now or Next.

It shapes the same item through the stage-detail contract and stops for review before marking it Ready.

`ki-coordination` may deliver a confirmed synergistic group as a frozen wave only when every member is Ready and only within an unattended window's recorded grant.

That handoff does not permit `ki-work next` to infer wave, selection, or implementation authority.

[Back to contents](#contents)

### 4.7 Spawn due housekeeping work

#### 4.7.1 Spawn a due run

Use the repository-native definition governed by `ki-work-recurring`: Project template fields are flat and hyphenated; KB Activity schedule fields are snake_case inside `ki-housekeeping`, with `ki-id`, `title`, and `ki-status` at the Activity's top level. Ignore ordinary Activities without a profile and never evaluate retired Activities. Run the focused housekeeping audit before spawning; stop on invalid profiles, ambiguous identities, retained duplicate definitions, or unsafe placement. Every caller, including an external routine, uses this same admission and serialised active-run reservation rather than creating an independent run. KB profile writes also require the base's canonical-change authority.

A due-run identity is provisional until publication. Re-read the applicable issue ledger immediately before spawning and reallocate if it advanced. Commit the ledger advance on its own first, then write the spawned record and the template `active-run` linkage as one coherent change.

After grounding and before ordinary candidate selection, evaluate each active housekeeping template under the adapter's template horizon. Use `ki-work-recurring`'s read-only `evaluateHousekeepingSchedule({ repository, schedule, today })` capability with freshly read template fields and an explicit UTC date. Its owner standard defines calendar-or-commit eligibility, first-parent evidence, missing-history diagnostics, initial runs, and grace. Do not reimplement that calculation or treat unknown volume as zero; preserve manual confirmation, paused, and active-run guards.

For each due template, present the exact proposed work record, destination (normally Now or Next), template link, and policy effect. Spawn automatically only when the template expressly permits automatic spawning; otherwise require confirmation. The spawned record enters as `draft` and follows the ordinary shared lifecycle. In the same coherent change, set only `active-run` to the linked record identity; never change `last-run` or `last-run-ref` at spawn. `ki-work accept` records successful completion by recording the actual successful completion date in `last-run`, the evidenced reviewed revision in `last-run-ref`, and clearing `active-run` only after the linked run is accepted as `done`.

Never implement a definition directly, spawn a duplicate active run, or leave a due work record in the Activity collection.

[Back to contents](#contents)

#### 4.7.2 Timestamp ownership

For a newly captured local record, write one canonical UTC-second instant to both `ki-created-at` and `ki-updated-at`. For any confirmed promotion, deferral, spawned-run linkage, or other semantic work-item mutation, preserve `ki-created-at` and advance `ki-updated-at` to the later of the current UTC second or one second after its observed value. Stop before publication when either timestamp is absent or malformed, or when the source revision changed after inspection. Read-only inventory never advances a timestamp. Remote adapters project provider-native timestamps and do not duplicate them into remote bodies.

[Back to contents](#contents)

### 4.8 Finish

Report each confirmed handoff disposition, synergy decision (including excluded near-matches), files changed, selected work, and audit result.

Identify `done` and `cancelled` records that are eligible for pruning when useful, but do not delete them; path- or glob-selected pruning belongs to `ki-work accept`, while `ki repo roadmap prune` is the separate deterministic selected-repository sweep, which commits its deletions by default under the standardised prune message unless run with `--no-commit`. Pruning `done` and `cancelled` records is sanctioned cleanup whose archive is Git history.

If no work is eligible, identify the missing condition or scoping decision plainly.

End after reporting the confirmed selection, handoff, and audit result. Runtime context management is not a `ki-work next` action or completion condition.

[Back to contents](#contents)
