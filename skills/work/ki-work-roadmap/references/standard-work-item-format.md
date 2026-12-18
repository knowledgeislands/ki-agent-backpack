---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-16T10:21:18Z
ki-status: in force
---

# Repository work-item format

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Placement and identity](#41-placement-and-identity)
  - [4.2 Frontmatter](#42-frontmatter)
  - [4.3 Priority and size](#43-priority-and-size)
  - [4.4 Assignee](#44-assignee)
  - [4.5 Retired fields and values](#45-retired-fields-and-values)
  - [4.6 Classification](#46-classification)
  - [4.7 Target dates](#47-target-dates)
  - [4.8 Hold](#48-hold)
  - [4.9 Cancellation and resolution](#49-cancellation-and-resolution)
  - [4.10 Task links](#410-task-links)
  - [4.11 Timestamps](#411-timestamps)
  - [4.12 Body](#412-body)
  - [4.13 Detail by stage](#413-detail-by-stage)
    - [4.13.1 Triage, or Future / draft](#4131-triage-or-future--draft)
    - [4.13.2 Cancelled](#4132-cancelled)
    - [4.13.3 Soon / draft](#4133-soon--draft)
    - [4.13.4 Next or Now / draft to ready](#4134-next-or-now--draft-to-ready)
    - [4.13.5 In progress](#4135-in-progress)
    - [4.13.6 Awaiting review](#4136-awaiting-review)
    - [4.13.7 Done](#4137-done)
- [5. Reference](#5-reference)
  - [5.1 Paths and identifiers](#51-paths-and-identifiers)
  - [5.2 Front matter examples](#52-front-matter-examples)
  - [5.3 Field forms](#53-field-forms)
  - [5.4 A task link](#54-a-task-link)
  - [5.5 The body skeleton](#55-the-body-skeleton)
  - [5.6 The Pull section](#56-the-pull-section)

## 1. Introduction

A work item is the single file that holds one piece of forward work in a repository's roadmap, from the moment it is captured to the moment it is closed. This standard says how that file is laid out: where it sits, what its front matter says and what values the fields take, how its timestamps behave, which sections its body has, and what each stage of its life adds. The point of fixing the layout is that people, the roadmap checker and the `ki-work` procedures all read a record the same way. The exact skeletons and field forms are gathered in the [reference part](#5-reference) at the end; the rules below explain what they are for.

[The repository-roadmap standard](standard-repository-roadmaps.md) owns the roadmap's shape and lifecycle. The sources behind these rules are in the [sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

One work item's file, fields and sections, in any repository's roadmap.

### 2.1 In scope

- Placement, identity and slug.
- Front matter fields, including priority and size, assignee, classification, target dates, hold, cancellation and resolution, and task links, and the retired fields.
- Timestamps.
- The body sections and the detail each stage adds, including the review packet and closure.

[Back to contents](#contents)

### 2.2 Out of scope

- The roadmap's shape, identifiers, statuses, horizons and lifecycle moves: [the repository-roadmap standard](standard-repository-roadmaps.md).
- Projects and themes themselves: `ki-work`'s [Project registry](../../../keystone/ki-work/references/standard-project-registry.md).
- The procedures that write each stage: the `ki-work` subcommands.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Priority** | How important a record is among records at the same horizon: `high`, `medium` or `low`. **Standard:** this one, [4.3](#43-priority-and-size) |
| **Size** | The relative end-to-end effort a record involves: `s`, `m`, `l` or `xl`. **Standard:** this one, [4.3](#43-priority-and-size) |
| **Assignee** | Who holds a record, whose it is to take forward, as one of the work model's holder values. **Standard:** this one, [4.4](#44-assignee) |
| **Classification** | The fields saying what sort of work a record is and what it serves: `ki-kind`, `ki-purpose`, `ki-project`, `ki-theme` and `ki-component`. **Standard:** this one, [4.6](#46-classification) |
| **Target** | An optional date the work aims towards, `due` or `milestone`, with its outcome. **Standard:** this one, [4.7](#47-target-dates) |
| **Resolution** | Why a cancelled record ended: `obsolete`, `rejected`, `duplicate`, `merged`, `superseded` or `returned`. **Standard:** this one, [4.9](#49-cancellation-and-resolution) |
| **Task link** | A verified, provider-keyed reference from a record to a task in another system. **Standard:** this one, [4.10](#410-task-links) |
| **Review packet** | The `## Review` section a record carries from `awaiting-review`, the evidence for one acceptance decision. **Standard:** this one, [4.13.6](#4136-awaiting-review) |

[Back to contents](#contents)

## 4. Rules

The rules come in three groups. Sections 4.1 and 4.2 say where a record lives and what its front matter carries, and 4.3 to 4.11 take the front matter's fields one topic at a time, with 4.11 on timestamps. Sections 4.12 and 4.13 cover the body: the sections every record has, and the detail each stage of a record's life adds. The skeletons and field forms that these rules cite are in section 5.

### 4.1 Placement and identity

Each work item is one regular Markdown file directly under `docs/roadmap/items/`, in a project repository and a Knowledge Base alike. Its name is its identifier followed by a slug, in one of the two patterns in [5.1](#51-paths-and-identifiers): with the repository code and a number, or with the repository code, an issuing area and a number.

The identifier, `<REPO>-<NNN>` or `<REPO>-<AREA>-<NNN>`, is the one [the repository-roadmap standard](standard-repository-roadmaps.md) describes. The ledger, `docs/roadmap/_index.md`, retains the applicable repository or area high-water mark so a pruned record never makes its identifier reusable.

The slug is lowercase kebab-case and no longer than 50 characters.

[Back to contents](#contents)

### 4.2 Frontmatter

A record's front matter holds the fields that say where it stands and what it depends on, so that tools and people can sort, select and check records without reading their bodies. [5.2](#52-front-matter-examples) shows a triage record and an adopted record as examples, and [5.3](#53-field-forms) lists the form each field takes. This section sets out which fields a record must carry and what the main ones mean.

**Names.** Every top-level field KI defines is `ki-` and then kebab case. `title` keeps its name, as a field an outside tool defines, on the one tracked list [`ki-authoring:outside-fields`](../../../keystone/ki-authoring/SKILL.md). Keys nested inside a field's value keep their names: `ki-hold`'s `reason`, `ki-target`'s `date`, and the six fields of a `ki-task-links` reference. A record carrying an old form, an unprefixed field such as `status` or a prefix-then-snake one such as `ki-blocked_by`, warns under the item-state check of the roadmap rubric (ITEM-2), in one finding naming its old fields, and is not otherwise read, so it never fails for a missing `ki-` field; the one-time migration renames them.

**Which fields a record must carry.** The common presence rules follow; what is required depends on the record's stage and on the repository, and the field-specific sections add their own (optional `ki-target` in [4.7](#47-target-dates), hold-only `ki-hold` in [4.8](#48-hold), and resolution-dependent fields in [4.9](#49-cancellation-and-resolution)):

- `ki-id`, `title`, `ki-status`, `ki-blocks`, `ki-blocked-by`, and `ki-baseline-ref` are required.
- `ki-size` is required on every open record from capture, whatever the horizon, under [Priority and size](#43-priority-and-size); during the [migration window](standard-repository-roadmaps.md#47-migration-tolerance) a missing `ki-size` warns, and a closed record never needs one.
- `ki-assignee` is required on every open record under [Assignee](#44-assignee); during the [assignee window](standard-repository-roadmaps.md#47-migration-tolerance) a missing one warns.
- `ki-priority` is written at capture, and an absent `ki-priority` reads as `medium`.
- `ki-horizon` is required exactly when the record is adopted and open.
- `ki-area` is required only when the repository configures fixed issuing areas, and prohibited otherwise. It is the immutable issuing code included in an area-qualified identifier, not a mutable group.
- An adopted record also carries `ki-kind`.
- `ki-created-at` and `ki-updated-at` are always required, as a pair, under [Timestamps](#411-timestamps).

**Title.** `title` contains at most four words. It is a compact human label for lists and reports; put scope and nuance in the Goal and Context rather than extending the title.

**Status.** `ki-status` is `triage`, `draft`, `ready`, `in-progress`, `awaiting-review`, `done`, or `cancelled`. `triage` is a record not yet taken on, captured but unadopted under its Project or theme.

**Horizon.** `ki-horizon` is one of `now`, `next`, `soon`, `future`, or `hold`, constrained by status as the [status and horizon table](standard-repository-roadmaps.md#43-status-and-horizon) states. Done and cancelled records omit it, and so does a triage record unless it is held as a [dated roadmap checkpoint](standard-repository-roadmaps.md#dated-roadmap-checkpoint).

**Dependencies.** `ki-blocks` and `ki-blocked-by` are arrays of item identifiers and use `[]` when empty. They name records in this repository only. Describe work another repository must deliver in `## Dependencies / blocks`: name that repository, state the need in plain terms and link only durable documentation, never its roadmap record or identifier, because records are pruned and such links break. Hand that need over along the tree under `ki-coordination`'s [Work between packages](../../ki-coordination/references/standard-messages.md#messages-between-work), never as a record written into the receiver's roadmap or triage: a handoff is not a roadmap item. The receiver captures a record only for work genuinely deferred that it owns, under the `ki-work next` [capture rule](../../../keystone/ki-work/references/standard-next-work.md#432-capture-substantive-prospective-work).

`ki-blocked-by` states **build order**: this item cannot be executed because something it must build on does not exist yet. It is discharged when that thing exists, not when the record that produced it reaches a particular lifecycle state. An item is therefore not blocked merely because a related record is unreviewed, unaccepted, or unpruned; a blocker whose work has landed is cleared even while its own record is still open. Recording a lifecycle wait as `ki-blocked-by` stalls executable work behind an approval queue and misreports the reason. Where the real constraint is sequencing preference rather than build order, say so in `## Dependencies / blocks` and leave the field empty.

**Baseline.** `ki-baseline-ref` is `null` until the record is pulled into a work package, then the immutable full lowercase commit ID.

**Retired fields.** `ki-candidate` is retired and must be absent. `ki-intake-disposition`, `ki-intake-disposition-target`, and `ki-waiting-on-trades` are retired. The [migration window](standard-repository-roadmaps.md#47-migration-tolerance) has closed, so the checker fails them. The former free-text `ki-theme` grouping is retired with them; `ki-theme` now names a territory theme under [Classification](#46-classification).

**Transfer.** An optional non-empty `ki-transferred-from` records a durable handoff origin.

[Back to contents](#contents)

### 4.3 Priority and size

Two fields help choose what to do first. `ki-horizon` says when the work is intended; `ki-priority` says how important it is among records at the same horizon. `ki-priority` is `high`, `medium`, or `low`:

- `high` - deferring it carries a material cost;
- `medium` - useful planned progress;
- `low` - a discretionary benefit.

It is written at capture, and an absent `ki-priority` reads as `medium`, so its absence never fails.

`ki-size` measures the relative end-to-end effort a record involves: implementation, verification, integration and owner review, but not time spent waiting on others. It is not a count of hours, and it guides splitting and capacity, never importance or dispatch. It is required on every open record from capture, whatever its horizon, in roadmap and Streams records alike. The delivery shapes below are worked examples, not definitions:

- `s` - one run, one repository, one commit;
- `m` - one run, several commits and a plan;
- `l` - several chained runs or repositories, with Delegation;
- `xl` - not one record: split it before it is adopted.

Reports and messages display a size as a T-shirt label, 👕 and the letter in capitals: `👕 S`, `👕 M`, `👕 L` or `👕 XL`. The field value stays the lower-case `s`, `m`, `l` or `xl`, and there is no XS.

A size set at capture is provisional, set by judgement, and is revisited at adoption and again before the record becomes Ready; a record whose size is uncertain warrants investigation rather than an invented estimate. XL work is split before adoption, since the roadmap holds only upcoming work that can become Ready; a short investigation to find the split counts as a known next step. A `ready` record with `ki-size: xl` fails, and an adopted `draft` one warns until it is split. During the [migration window](standard-repository-roadmaps.md#47-migration-tolerance) the checker warns on an open record without `ki-size`; once the window closes it fails. A closed record, done or cancelled, never needs a retrospective `ki-size` or `ki-kind`. A value outside either vocabulary fails at once.

Selection uses both fields, together with others, to order work in one sequence, which [`ki-work next`](../../../keystone/ki-work/references/standard-next-work.md#44-select-candidates) applies: adoption, holds and dependencies first, then horizon, then priority, then the nearer target date within that horizon and priority, then size, smallest first. An absent target has no date urgency. Priority never crosses horizons: a `high` record at a later horizon does not overtake a `medium` one at an earlier horizon, but prompts a proposal to move its horizon.

[Back to contents](#contents)

### 4.4 Assignee

`ki-assignee` names who holds the record: whose it is to take forward. It takes one of the work model's holder values, under the `ki-work-package` [state fields](../../ki-work-package/references/standard-work-package.md#45-the-state):

- `owner` - the owner, the supervisor;
- `work/<id>` - a piece of work, by its work id, such as `work/personal.reg.household`, or a sub-package's `<parent id>+<slug>`, such as `work/ki.tools+stoa`;
- `run/<name>` - a background run;
- `person/<handle>` - a named person;
- `repo/<name>` - a repository, for work its own sessions pick up.

Every open record carries one from capture, whatever its status or horizon, so that someone always holds it; a closed record, done or cancelled, never needs a retrospective one. A value outside the vocabulary fails at once; during the [assignee window](standard-repository-roadmaps.md#47-migration-tolerance) an open record without one warns.

Until work starts the assignee changes freely: whoever runs out of work may take a record, and a handover is an assignee change, with no other ceremony. A record pulled into a work package names that package, `work/<id>`, under the roadmap standard's [Records and work packages](standard-repository-roadmaps.md#49-records-and-work-packages).

Once a record is `in-progress`, which `ki-work implement` or a pull into a package sets together with `ki-baseline-ref`, its assignee is fixed: marking work in progress is what locks who holds it. The lock takes the assignee named in the earliest committed version of the record's current in-progress run, so a record that started with none may have one filled in once. The audit reads the record's Git history and fails an in-progress record whose assignee differs from that; where the history is unavailable it cannot check, and says nothing. A holder renamed in a recorded rename, such as a package whose id changed, is the same holder under its new name: where the repository declares that rename in `assignee_renames`, under the roadmap standard's [canonical shape](standard-repository-roadmaps.md#42-canonical-shape), the record may name the new holder, and the audit still fails any change no recorded rename explains. The assignee grants no authority: delivery still follows the record's lifecycle and the repository's gates.

[Back to contents](#contents)

### 4.5 Retired fields and values

Some shapes have been withdrawn. A record still carrying one is tolerated with a warning during the [migration window](standard-repository-roadmaps.md#47-migration-tolerance) and fails once it closes; new records never use them:

- `ki-initiative`, the thread-model name for `ki-theme`: name the theme in `ki-theme`, read meanwhile as the record's theme under the [Project registry tolerance window](../../../keystone/ki-work/references/standard-project-registry.md#413-old-positions-and-forms);
- `ki-purpose: adoption`, which no record has used: use `capability` or `upkeep`.

The same review on 2026-10-19 kept three sparsely used shapes: `ki-kind: decide`, which the [graduation test](standard-repository-roadmaps.md#46-ideas-and-graduation) names for decision records; `ki-resolution-target`, which a duplicate, merged or superseded cancellation needs to name its replacement; and [`ki-task-links`](#410-task-links), the durable link from a record to its tasks in another system.

[Back to contents](#contents)

### 4.6 Classification

Classification fields say what sort of work a record is and what it serves, so that work can be read at Project or theme level. Each field has one owner tier that defines its allowed values.

| Field | Owner | Values | Presence |
| --- | --- | --- | --- |
| `ki-kind` | this standard | `deliver`, `decide`, `investigate`, `audit`, `checkpoint` | once adopted |
| `ki-purpose` | this standard | `capability`, `corrective`, `debt`, `governance`, `learning`, `upkeep` | optional |
| `ki-project` | territory | a Project registry slug, optionally territory-qualified | every open record serving a Project |
| `ki-theme` | territory | a theme registry slug, optionally territory-qualified | projectless records only, and every open one |
| `ki-component` | repository | a `components` entry in `.ki.toml` | optional |

**Kind and purpose.** `ki-kind` classifies the controlling outcome, not every step. `deliver` produces a change; `decide` closes on an owned decision; `investigate` closes on a finding; `audit` checks an existing state, and is the default for recurring runs; `checkpoint` marks a dated roadmap checkpoint, a wait for a date that is never pulled or delivered. Kind-specific plan and review sections are a later change; today every kind carries the sections below. `ki-purpose` says why the work exists. Use `upkeep` for work that keeps something accurate and never finishes.

**Project or theme on every open record.** `ki-project` names the finite outcome the record serves; its theme is looked up in the [Project registry](../../../keystone/ki-work/references/standard-project-registry.md). Every open record names a Project or a theme: its Project where it serves one, so work reads at Project level, and otherwise its `ki-theme` directly, as upkeep and other work that never finishes does under the Project registry's [theme page](../../../keystone/ki-work/references/standard-project-registry.md#46-theme-page). It need not link back to the idea it came from. Until a territory's Project rollout is done, the roadmap check warns on each open record naming neither `ki-project` nor `ki-theme`. Once the rollout is done, the repository sets `project_required = true` under the roadmap standard's [configuration](standard-repository-roadmaps.md#42-canonical-shape), and the check then fails such a record; a `done` or `cancelled` record is never checked for it.

**A Project and its theme.** A record with a Project takes its theme from it and does not name `ki-theme` beside it: naming both warns during the [migration window](standard-repository-roadmaps.md#47-migration-tolerance) and fails once it closes, and a contradiction with the registry fails at once. Under the [work model](https://github.com/knowledgeislands/ki-principal/blob/main/admin/governance/decisions/GDR-KI-PRINCIPAL-009-the-work-model.md) a theme is a label only: it owns no work, and the work a record serves is the territory's regular work or a Project. A record still naming the [retired](#45-retired-fields-and-values) `ki-initiative` reads it as its theme with a warning; naming both `ki-theme` and `ki-initiative` fails.

**Slugs and other territories.** Project and theme slugs are territory-scoped kebab-case. A bare slug names an entry in the repository's own Capital territory; a record serving another territory's Project or theme qualifies it as `<territory>/<slug>`, such as `ki-principal/agent-host`, under the [Project registry standard](../../../keystone/ki-work/references/standard-project-registry.md#411-cross-territory-references). A record whose `ki-project` does not resolve in an available registry fails the roadmap check. An unavailable registry remains an explicit warning, not a successful resolution; unknown theme slugs retain their existing warning. Tagging another repository's record with a Project is classification, not authority: the owning repository keeps its plan, priority, and acceptance.

**Component.** `ki-component` names the part of the repository the record touches, from the repository's declared vocabulary.

**Who works a classified record.** A resolved Project's record is worked by the Project's package in the Cairn store, which names it in its [`ki-records`](../../ki-work-package/references/standard-work-package.md#44-the-entry-file); the `ki-project` tag is the link, never a transfer of authority or records. Selection into `now` neither opens work nor grants execution. A record without `ki-project` goes to the package that owns its repository, and up to the territory's leader only if ownership is unresolved, under `ki-work-package`'s rule that [work cascades down](../../ki-work-package/references/standard-work-package.md#cascade-down). Reclassification first reconciles runs in flight and their reporting package.

[Back to contents](#contents)

### 4.7 Target dates

A record may say when its work is aimed at, without authorising execution. An optional `ki-target` mapping records the date the work aims towards:

```yaml
ki-target:
  date: 2026-10-31
  kind: due
  what: Halloween activity planned
```

The mapping contains exactly `date`, a valid ISO calendar date (`YYYY-MM-DD`), `kind`, either `due` for a hard due date or `milestone` for an aim, and `what`, a non-empty single-line description of the outcome. Both kinds may be used at any lifecycle stage, and absence means no target. A target grants no authority and never moves work across horizons or priorities; within one horizon and priority the nearer date goes first, before size. Views flag approaching and past targets and show the date, kind and outcome rather than treating a date as permission to execute. `ki-hold.review` remains the date to reconsider a hold and does not stand in for a target.

[Back to contents](#contents)

### 4.8 Hold

A hold keeps a roadmap record out of current selection until its recorded release condition is met. It carries a stated reason and that condition. A record at `ki-horizon: hold` carries a `ki-hold` mapping; every other record omits it.

```yaml
ki-horizon: hold
ki-hold:
  reason: waiting-for
  condition: tools-ki releases the roadmap list grouping
  review: 2026-11-01
```

`reason` is `waiting-for` for an external condition or `pre-empted` for work pushed aside so more critical work could pass, an unwanted state that keeps its warnings until it is dealt with. The retired reason `parked` fails until the record's keeper unparks it. `condition` is the non-empty named release condition. `review` is an optional ISO date, required in substance where release cannot be observed. The body states the exact condition observed.

A held record keeps its status, `ki-baseline-ref`, and review evidence. Release chooses a horizon afresh.

[Back to contents](#contents)

### 4.9 Cancellation and resolution

Cancellation is the second way a record can end, beside `done`, and it always says why. `ki-status: cancelled` is the second terminal ending. It requires `ki-resolution`, one of:

- `obsolete` - the need has gone;
- `rejected` - the work was considered and declined;
- `duplicate` - another record already owns the same work;
- `merged` - the work was folded into another record;
- `superseded` - a later record replaces it;
- `returned` - the work went back to ideas, which is not the same as being declined: `## Cancelled` names where its idea now waits. A `soon` or `future` record, or a held draft, that leaves the roadmap under [Upcoming only](standard-repository-roadmaps.md#43-status-and-horizon) takes it, as does a `triage` record that is really an idea, moved to its Capital's Harbour area, `+/_harbour/`, under the roadmap standard's [Triage](standard-repository-roadmaps.md#44-triage).

`ki-resolution-target` names the replacing record for `duplicate`, `merged`, and `superseded` when it lives in the same repository, and is forbidden otherwise. It is a canonical work-item identifier of this repository, different from the record, and should resolve in the roadmap; a target with another repository's code fails, because records are pruned and cross-repository identifiers and links break. Where the replacing work lives in another repository, the record keeps its resolution with no `ki-resolution-target`, and `## Cancelled` names that repository and describes the work in plain words, with no identifier or link. Only the owning repository closes its own record: closing a duplicate here never closes or edits the target.

When a merged record's detail is folded into its target, rewrite any section on how it relates to the target from the target's side: copied as it stands, it describes the surviving record as another one.

`ki-resolution` and `ki-resolution-target` are forbidden on every other status, except that a `done` record may carry `ki-resolution: fired`, the close of a [dated roadmap checkpoint](standard-repository-roadmaps.md#dated-roadmap-checkpoint) on its date, only on a record of `ki-kind: checkpoint`, with a `ki-target` of kind `milestone` and a valid ISO calendar `date`, a null `ki-baseline-ref` and no `## Review`; its `## Done` names that target date, the outcome and where the work landed. Without that target the record is an ordinary `done` record, and `fired` fails.

[Back to contents](#contents)

### 4.10 Task links

Work often has tasks in other systems, such as a GitHub issue. A task link lets a record point at them without the two systems competing to be the truth. An item MAY carry `ki-task-links` in its own frontmatter. This is the only authoritative structured map from that item to tasks in other systems; do not create a shared writable lookup table or copy remote task status into the KI lifecycle. The field is absent when no link has been verified.

When present, it is a non-empty map from provider names matching `^[a-z][a-z0-9-]*$` to non-empty lists of reference objects. Each reference has exactly six non-empty string fields: `authority`, `scope`, `id`, `key`, `url`, and `relation`; [5.4](#54-a-task-link) shows one. Do not infer a URL scheme or provider-specific ID grammar from the portable field.

`relation` is one of `evaluation`, `implementation`, `review`, `integration`, `coordination`, or `related`. It describes why the item cites the task, not whether the task is active, complete, or assigned. A single item may cite several tasks from one provider and several providers. The qualified identity is provider + authority + scope + id; `key` and `url` are readable locators that may change without changing identity. A duplicate identity with the same relation within one item is invalid. A task may be referenced as context from several items, but a delivery task has at most one governing KI work item, recorded in the task-side locator.

These links preserve historical evaluation, implementation and integration evidence after task completion. They are neither a current claim nor a release. Before assigning work, reconcile the item's local claim or hold note against current task and worktree evidence and record the decision on the item through its designated writing checkout. Missing links, stale locators, paused agents and finished historical tasks do not establish availability. Offline structural validation cannot certify live task ownership. Map writes preserve `ki-created-at`, advance `ki-updated-at`, and follow the [roadmap write locus](standard-repository-roadmaps.md#412-roadmap-write-locus).

[Back to contents](#contents)

### 4.11 Timestamps

Two timestamps let reports tell how old a record is and when its lifecycle or substantive content last changed. `ki-created-at` and `ki-updated-at` are mandatory for every local work item. Local work-item timestamps use canonical RFC 3339 UTC at second precision: `YYYY-MM-DDTHH:MM:SSZ`. A new record writes the same instant to both fields. `ki-created-at` is immutable. A governed lifecycle or semantic body mutation preserves `ki-created-at` and advances `ki-updated-at` to the later of the current UTC second or one second after its previous value. Read-only inspection and formatting-only normalisation do not advance `ki-updated-at`.

Before publishing a local mutation, the writer compares the record revision it observed with the revision it will replace and stops on drift. Validation requires pair presence, canonical shape, and `created_at <= updated_at`. It deliberately does not compare either value with the auditor's wall clock, so clock skew or a previously recorded future value cannot make an otherwise monotonic record invalid.

Remote adapters project their provider-native creation and update timestamps into the portable work-item view. They do not duplicate those values into provider bodies. The repository-roadmap adapter owns validation and mutation of the local projection, under `docs/roadmap/items/`.

The timestamp pair supports age, inactivity, coverage, and stale-active reporting; it does not establish lifecycle event history, cycle time, throughput, or time-in-state evidence.

[Back to contents](#contents)

### 4.12 Body

The body is where a record explains itself to a person, so every record has the same few sections, and a reader always knows where to look. Every item begins with these sections in order and ends with `## Discussion`: `## Goal`, `## Context`, `## Boundary` and then `## Discussion`, whose topics sit under `###` headings. The skeleton is in [5.5](#55-the-body-skeleton).

- **`Goal`** is mandatory and non-empty. State the outcome in one to three plain-language sentences that a reader can understand without implementation detail. It names the change in the world, not a file, command, or internal mechanism.
- **`Context`** says why the work exists now, including current evidence and technical background. It supplies the supporting evidence and technical rationale; it does not substitute for the Goal.
- **`Boundary`** says what this item deliberately does not include.
- **`Discussion`** is topic-oriented rather than chronological, holding decision-useful reasoning, alternatives, or unresolved questions. Use descriptive `###` headings such as `### Authority model`, `### Source analysis`, `### Alternatives`, or `### Open questions`. Do not turn it into a session log. Material decisions that outlive the item still belong in a Decision Record.

An item may add concise structured sections between `## Boundary` and `## Discussion`, but never a plan or progress: those live in the work package it is pulled into, under [4.13](#413-detail-by-stage). A focused one-step item may remain brief.

When an item adopts a material handoff, process design, or architectural proposal, preserve the decision-useful detail rather than reducing it to a prompt: its operating model, sources, meaningful alternatives, authority and safety boundaries, unresolved questions, and intended first deliverable. Use structured sections where the material has a stable shape and retain exploratory reasoning under topic headings in `Discussion`. The roadmap item is the durable handoff record until it is pulled into a work package; external links alone are insufficient.

When delivery uses a pull request, record its link in the work-item body, under Context or the relevant Review evidence. Identify the repository and pull-request number unambiguously, for example `[owner/repository#123](https://github.com/owner/repository/pull/123)`. This is a body reference, not a new required frontmatter field or a substitute for the work record's lifecycle: a pull request opening, merging, or closing does not itself change the item's status. Keep local roadmap reading and listing available offline; refresh live pull-request state during an authorised connected review rather than requiring network access for every listing.

[Back to contents](#contents)

### 4.13 Detail by stage

A record gains detail as it moves from triage to done, and each stage asks for only what that stage needs. The subsections that follow take the stages in order.

[Back to contents](#contents)

#### 4.13.1 Triage, or Future / draft

`Goal`, `Context`, `Boundary`, and final `Discussion` are sufficient.

They preserve the intended outcome, why the item exists, its deliberate exclusion, and the reasoning needed to shape it later without pretending that it is planned. `ki-status: triage` means the item is captured but not yet taken on, under its Project or theme; Future means it has been adopted as long-term work.

[Back to contents](#contents)

#### 4.13.2 Cancelled

A human-approved cancellation may close any open record, including triage, without adopting or implementing the work. Insert terminal `## Cancelled` immediately before the final `Discussion`. It records who approved the cancellation and when, why, and any outstanding changes the cancellation leaves; for a target in another repository it also names that repository and the target's path, so the evidence survives pruning. A record cancelled before it started keeps `ki-baseline-ref: null` and gains no Review packet merely to close. A record cancelled after delivering a phase may keep that phase's `## Review`, with its six subsections in order and a non-empty Delivered, as evidence of what shipped, even with a null baseline; a Review with no delivered work on a record cancelled before it started still fails.

[Back to contents](#contents)

#### 4.13.3 Soon / draft

The record may begin its `## Pull` section, under [4.13.4](#4134-next-or-now--draft-to-ready), as its approach, dependencies and open questions become known. Nothing more is required at Soon.

[Back to contents](#contents)

#### 4.13.4 Next or Now / draft to ready

A record that is about to be pulled into a work package is shaped first, so that it is ready to pull, under `ki-work`'s [readiness procedure](../../../keystone/ki-work/references/standard-plan-lifecycle.md#ready-to-pull), which defines the test: its keeper could write the package's first change document from the record alone and start the first step this week. A `draft` at `now` or `next`, and every `ready` record, carries a `## Pull` section after `Boundary`, with these fields in order, each under its own `###` heading as [5.6](#56-the-pull-section) shows:

- **Approach**, the intended approach, in a paragraph;
- **Acceptance**, a checkable outcome the owner will recognise;
- **Dependencies**, each satisfied, or named with what releases it;
- **Open questions**, each with its options, or None; none blocks the first step;
- **Repositories**, each repository the work writes;
- **Package**, an existing package, or a new one under a named parent, and its keeper.

The Pull section seeds the package's first change document under `ki-work-package`'s [pull](../../ki-work-package/references/standard-work-package.md#the-pull): Approach its outline's first sketch, Acceptance its last step, Dependencies each step's Waits on, Open questions its questions word for word, Repositories its `ki-repositories` and `ki-outputs`, and Package where it goes. A missing section or field warns (EXEC-5) and never fails.

A record becomes `ki-status: ready` only once its Pull section passes the test and the owner approves it under `ki-work plan`.

A record carries no plan and no progress, which live in the package's change documents once it is pulled: no Shaping, Current state, Steps, Files touched, Verify, Dependencies / blocks, Documentation impact, Delegation, Status or Progress section, and no task-list item anywhere in its body. Each is warned on (EXEC-6).

[Back to contents](#contents)

#### 4.13.5 In progress

The Pull move takes the record to `ki-status: in-progress` at `now`, records the immutable full `HEAD` commit in `ki-baseline-ref`, and names the package as its `ki-assignee`, `work/<id>`, under the roadmap standard's [Lifecycle moves](standard-repository-roadmaps.md#45-lifecycle-moves). The record keeps its sections, its Pull section as written when it was pulled.

From then on nothing keeps the record in step with the package: the package moves past it and goes into far more detail, in its change documents. Anything useful may be reflected back into the record, such as a material decision under its topic in the final `Discussion`, but nothing ties the two, and the record's body never tracks the package's progress.

[Back to contents](#contents)

#### 4.13.6 Awaiting review

When the work is delivered, the record carries the evidence for one acceptance decision. Before setting `ki-status: awaiting-review`, insert `## Review` immediately before `Discussion` with `### Delivered`, `### Change Summary`, `### Verification`, `### Outstanding concerns`, `### Post-change review`, and `### Mini recap` in that exact order. The roadmap checker enforces this review-packet shape.

- **Delivered** states the approved boundary and exclusions, plus immutable baseline and resulting evidence.
- **Change Summary** names concrete changed files, material decisions, and approved deviations.
- **Verification** records exact gates and their outcomes.
- **Outstanding concerns** records unresolved, unchecked, or failing issues, or explicitly says none. A concern that names work somebody should still do needs its own identifier before acceptance, and this section cites it. This section is evidence for one acceptance decision, not a backlog: it is deleted with the record at the prune, and anything held only here is held nowhere.
- **Post-change review** freshly assesses goal, scope, regression risk, and acceptance readiness.
- **Mini recap** restates item-scoped delivery, verification, and concerns, then proposes learning routes without promoting them.

Later process skills reuse these producer/consumer semantics; they do not reinterpret heading names or insert parallel review sections.

This is the required evidence and review packet for an explicit acceptance decision. `ki-work accept` records the interactive review outcome here before closure.

[Back to contents](#contents)

#### 4.13.7 Done

After explicit acceptance, insert terminal `## Done` immediately before `Discussion` and set `ki-status: done`. Keep the reviewed record until an explicitly selected prune path or glob removes it.

`## Done` is required, not optional decoration: the checker rejects a `done` record without it, so a record cannot reach the terminal state by changing `ki-status` alone. It records who accepted the work and when, against the review packet above — `Accepted <date> by <name> on the review packet above.` — and nothing else. Evidence belongs in `## Review`, and anything learned during acceptance belongs in `Discussion`.

Retain the accepted or cancelled record until an explicitly selected prune path or glob.

Pruning destroys the record's contents along with the record. Before selecting an item, confirm that every concern its `### Outstanding concerns` still leaves open is carried by a live identifier elsewhere; a deferral that exists only inside the record being removed ceases to exist, and nothing reports that it did.

At every stage, `Discussion` remains the final top-level section.

[Back to contents](#contents)

## 5. Reference

The precise material that tools read and people look up. The rules in section 4 say what each part is for; this section holds its exact form.

### 5.1 Paths and identifiers

The two file-name patterns that [4.1](#41-placement-and-identity) describes, under `docs/roadmap/items/`:

```text
docs/roadmap/items/<REPO>-<NNN>-<slug>.md
docs/roadmap/items/<REPO>-<AREA>-<NNN>-<slug>.md
```

[Back to contents](#contents)

### 5.2 Front matter examples

Two examples of the front matter that [4.2](#42-frontmatter) explains. The first is a record as captured, at triage.

```yaml
---
ki-id: KI-HARNESS-FND-001
ki-area: FND
title: Compact descriptive title
ki-priority: medium
ki-size: m
ki-assignee: owner
ki-status: triage
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-08-12T09:30:00Z
ki-updated-at: 2026-08-12T09:30:00Z
---
```

An adopted record looks like this:

```yaml
---
ki-id: KI-HARNESS-FND-002
ki-area: FND
title: Compact descriptive title
ki-kind: deliver
ki-purpose: capability
ki-project: baseline-rollout
ki-component: checker
ki-priority: high
ki-size: l
ki-assignee: work/ki.baseline-rollout
ki-horizon: next
ki-status: draft
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-08-12T09:30:00Z
ki-updated-at: 2026-08-12T09:30:00Z
---
```

[Back to contents](#contents)

### 5.3 Field forms

The form each front matter field takes, with the rule that explains it. Presence rules are in [4.2](#42-frontmatter) and in the linked field-specific sections.

| Field | Form | Explained in |
| --- | --- | --- |
| `ki-id` | the item identifier | [4.1](#41-placement-and-identity) |
| `ki-area` | the immutable issuing code in an area-qualified identifier | [4.2](#42-frontmatter) |
| `title` | at most four words | [4.2](#42-frontmatter) |
| `ki-status` | `triage`, `draft`, `ready`, `in-progress`, `awaiting-review`, `done` or `cancelled` | [4.2](#42-frontmatter) |
| `ki-horizon` | `now`, `next`, `soon`, `future` or `hold` | [4.2](#42-frontmatter) |
| `ki-blocks`, `ki-blocked-by` | arrays of identifiers of records in this repository, `[]` when empty | [4.2](#42-frontmatter) |
| `ki-baseline-ref` | `null` until pulled into a work package, then the immutable full lowercase commit ID | [4.2](#42-frontmatter) |
| `ki-transferred-from` | optional, non-empty: a durable handoff origin | [4.2](#42-frontmatter) |
| `ki-priority` | `high`, `medium` or `low` | [4.3](#43-priority-and-size) |
| `ki-size` | `s`, `m`, `l` or `xl` | [4.3](#43-priority-and-size) |
| `ki-assignee` | `owner`, `work/<id>`, `run/<name>`, `person/<handle>` or `repo/<name>` | [4.4](#44-assignee) |
| `ki-kind`, `ki-purpose`, `ki-project`, `ki-theme`, `ki-component` | as the table in [4.6](#46-classification) gives | [4.6](#46-classification) |
| `ki-target` | a mapping of exactly `date`, `kind` and `what` | [4.7](#47-target-dates) |
| `ki-hold` | a mapping of `reason`, `condition` and an optional `review` | [4.8](#48-hold) |
| `ki-resolution` | `obsolete`, `rejected`, `duplicate`, `merged`, `superseded` or `returned`; `fired` on a `done` `ki-kind: checkpoint` record with a `milestone` `ki-target` only | [4.9](#49-cancellation-and-resolution) |
| `ki-resolution-target` | a work-item identifier of this repository, for `duplicate`, `merged` and `superseded` only | [4.9](#49-cancellation-and-resolution) |
| `ki-task-links` | a non-empty map from provider name to a non-empty list of reference objects | [4.10](#410-task-links) |
| `ki-created-at`, `ki-updated-at` | RFC 3339 UTC at second precision, `YYYY-MM-DDTHH:MM:SSZ` | [4.11](#411-timestamps) |

[Back to contents](#contents)

### 5.4 A task link

One provider entry of `ki-task-links`, with the six fields that [4.10](#410-task-links) requires of each reference:

```yaml
ki-task-links:
  github:
    - authority: https://github.com
      scope: knowledgeislands/ki-agent-backpack
      id: I_kwDOexample5
      key: '#5'
      url: https://github.com/knowledgeislands/ki-agent-backpack/issues/5
      relation: implementation
```

[Back to contents](#contents)

### 5.5 The body skeleton

The sections that [4.12](#412-body) requires of every item, in order:

```markdown
## Goal

The plain-language user or system outcome this work should achieve.

## Context

Why the work exists now, including current evidence and technical background.

## Boundary

What this item deliberately does not include.

## Discussion

### Topic

Decision-useful reasoning, alternatives, or unresolved questions.
```

[Back to contents](#contents)

### 5.6 The Pull section

The section that [4.13.4](#4134-next-or-now--draft-to-ready) requires after `Boundary` on a `draft` at `now` or `next` and on every `ready` record, with its fields in order:

```markdown
## Pull

### Approach

The intended approach, in a paragraph.

### Acceptance

A checkable outcome the owner will recognise.

### Dependencies

Each satisfied, or named with what releases it.

### Open questions

Each with its options, or None; none blocks the first step.

### Repositories

Each repository the work writes.

### Package

An existing package, or a new one under a named parent, and its keeper.
```

[Back to contents](#contents)
