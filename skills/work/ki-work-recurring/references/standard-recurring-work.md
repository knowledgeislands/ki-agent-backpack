---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-08T22:47:57Z
ki-status: in force
---

# Recurring-work template standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 What a template is](#41-what-a-template-is)
  - [4.2 Placement and identity](#42-placement-and-identity)
  - [4.3 Stock repository review](#43-stock-repository-review)
  - [4.4 Frontmatter](#44-frontmatter)
  - [4.5 KB recurring-work profile](#45-kb-recurring-work-profile)
  - [4.6 Optional execution environments](#46-optional-execution-environments)
  - [4.7 Due-run procedure](#47-due-run-procedure)
  - [4.8 Runs from a KB Activity](#48-runs-from-a-kb-activity)
  - [4.9 Retention](#49-retention)
- [5. Reference](#5-reference)
  - [5.1 A Project template's front matter](#51-a-project-templates-front-matter)
  - [5.2 A KB Activity's recurring-work profile](#52-a-kb-activitys-recurring-work-profile)
  - [5.3 The schedule evaluator](#53-the-schedule-evaluator)

## 1. Introduction

Some work comes round again: a weekly look at whether a repository still fits its purpose, a monthly alignment check, a review after a certain amount of change. A recurring-work template is the durable definition of such an obligation. It says what the work is, how often it is due and what counts as having done it successfully. It does not itself carry out any work; when the template is eligible and admission is authorised, `ki-work next` may create one ordinary roadmap record from it, a run, and that run is delivered and closed like any other work.

This standard says how a template is kept: where it lives and how it is identified, the stock repository review every repository is expected to consider, the fields a template carries in a Project and in a Knowledge Base Activity, how a due run is spawned, reconciled and closed, and how finished runs are kept. The reasons run through the rules. A template holds the schedule and the evidence in one place that a person or any scheduler can read, so that no scheduler becomes a second backlog; one run at a time may be active, so that nothing is done twice; and only the approved `ki-work accept` reconciliation of a successful run advances the successful-run evidence (disposing of or replacing a failed run does not), so that a template does not record a review that was not approved. The exact field forms and the schedule evaluator's inputs and results are in [section 5](#5-reference). The decisions and sources behind it are in the [sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

Durable recurring-work templates and the template side of their runs.

### 2.1 In scope

- What a template is, where it lives and how it is identified.
- The stock repository review obligation.
- A Project template's front matter and body, and the KB recurring-work profile.
- Optional execution environments.
- The due-run procedure, by calendar and by change volume, and its schedule evaluator.
- Runs from a KB Activity, and retention.

[Back to contents](#contents)

### 2.2 Out of scope

- The shared forward-work lifecycle of a run: `ki-work-roadmap`.
- Spawning and closing a run: `ki-work next` and `ki-work accept`.
- An Activity's identity, indexing, realisation and location: [`ki-repo-kb`](../../../repository/ki-repo-kb/SKILL.md).
- Where a run's record sits, `docs/roadmap/items/` in both shapes: `ki-work-roadmap`.
- The repository review's checklist, invocation and evidence: [`ki-repo`](../../../keystone/ki-repo/SKILL.md) REVIEW.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Template** | A durable recurring-work definition, the source from which `ki-work next` may spawn one due run; not a roadmap item. **Standard:** this one, [4.1](#41-what-a-template-is) |
| **Due run** | The ordinary roadmap record spawned from a template, carrying the template identifier and its scheduled date. **Standard:** this one, [4.7](#47-due-run-procedure) |
| **Active run** | The one unfinished run a template's `active-run` links, which prevents another spawn. **Standard:** this one, [4.7](#47-due-run-procedure) |

[Back to contents](#contents)

## 4. Rules

The template first, then its fields, then how its runs are spawned, closed and kept.

### 4.1 What a template is

A template is not a roadmap item. It is the source from which `ki-work next` may spawn one due run. The run uses the common forward-work lifecycle and carries the template identifier plus its scheduled date. Partition templates by independently runnable purpose and cost, not by every artifact type.

This standard was published under the skill name `ki-work-housekeeping` until 14 October 2026, when the skill became `ki-work-recurring`, because "housekeeping" reads as cleanup while the skill governs recurring work. Repositories declaring `[skills.ki-work-housekeeping]` in `.ki.toml` rename the table to `[skills.ki-work-recurring]`.

[Back to contents](#contents)

### 4.2 Placement and identity

A Project repository keeps its templates in one flat directory, `docs/housekeeping/`, in files named `<REPO>-HK-<NNN>-<slug>.md`. A Knowledge Base keeps one canonical Activity note in the collection owned by `ki-repo-kb`, by default `admin/operations/activities/` or its configured `activities_dir`. A Knowledge Base keeps no second template beside its Activity.

Every recurring definition has a stable identity, `ki-id`, in `<REPO>-HK-<NNN>` form, unique within its collection. A Project filename repeats that identifier followed by a lowercase kebab-case slug. A KB filename follows the Activity note convention, and the same note holds both the adopted behaviour and its recurring-work profile.

[Back to contents](#contents)

### 4.3 Stock repository review

Repository review is a stock recurring obligation for both Projects and Knowledge Bases, offered so that every repository has a periodic, bounded look at whether it still fits its purpose. Use the [Project template](../assets/repository-review-project.md) or the [KB Activity template](../assets/repository-review-activity.md) when adopting it. The master checklist, invocation, assessment output and review-evidence retention remain owned by `ki-repo` REVIEW; do not copy the checklist into the definition or into an execution routine.

Adopting it:

- The proposed cadence is weekly (`P1W`), with ad-hoc review through the same definition and the same active-run guard.
- Templates start paused with manual admission. Availability in the stock set is not adoption or activation.
- Before adoption, reconcile existing engineering, knowledge and repository reviews. Reuse an equivalent definition, with its identity, evidence and active run, rather than creating a duplicate. A weekly bounded review may reference deeper periodic reviews without repeating them.
- Record an explicit reason if repository review is not applicable.
- Replace the example identity with an allocated repository-local ID only when no equivalent definition exists. Place a Project template under its identity-bearing filename, or a KB Activity in its configured collection with the actual author, required KB metadata and index entry.
- Preserve established successful-run evidence; do not populate it from the current date or revision.
- Before enabling the obligation, declare the applicable skills and agree the review's purpose, scope, depth or budget, and repository-owned evidence destination.
- Keep scheduler day and time, IANA timezone and approved dispatch settings in the execution binding, not in invented housekeeping fields.

Running it:

- Each run uses `ki-repo` REVIEW to examine purpose and ecosystem fit, consolidation, drift, learning, and possible repositioning, redirection or retirement, applying only the relevant checklist sections.
- Compare with the evidenced last-reviewed revision where available; a missing baseline remains an explicit gap.
- This is judgement-led assessment, not a substitute for mechanical audit and conform.
- Existing findings and work are reconciled before recommending new work.
- Findings propose routes. They do not authorise repository repairs, direction changes, work adoption, acceptance, pruning or publication.

What may be written:

- The assessment itself is read-only. Admission and approved evidence return are separate bounded lifecycle writes: agree the exact retained output before dispatch, use the normal run record and the `ki-repo` review-retention contract, and keep durable conclusions in their owning repository records.
- Only approved `ki-work accept` closure updates the definition's successful-run fields.
- An external routine points to this canonical definition and uses the same admission guard as an ad-hoc caller. It is not another checklist or backlog.

[Back to contents](#contents)

### 4.4 Frontmatter

A Project template is a Markdown file whose front matter carries its schedule and evidence and whose body carries the procedure. A complete example is in [5.1](#51-a-project-templates-front-matter). Its top-level fields are `ki-` prefixed and in kebab case, with `title` keeping its name as a field an outside tool defines, on the one tracked list [`ki-authoring:outside-fields`](../../../keystone/ki-authoring/SKILL.md). A template carrying an old form, an unprefixed field such as `cadence` or `last-run`, warns once, naming its old fields, and is not otherwise read; the one-time migration renames them. The rules below name each field by its stem, as `cadence` for the template's `ki-cadence` and the KB profile's nested `cadence`.

**Status.** `status` is `active` or `paused` for Project templates. Retiring a Project template means explicitly ending its schedule and disposing any active run before deleting the template. KB Activities also permit a retained `retired` status in `ki-status`, with a rationale and `ki-housekeeping.active_run: null`; retired Activities never enter schedule evaluation.

**Schedule fields.**

- `cadence` and `grace` are ISO-8601 calendar durations using one positive unit: `P<n>D`, `P<n>W` or `P<n>M`.
- `last-run` is the evidenced ISO date of the last successfully completed review, or `null` for a template without successful-run evidence. A future `last-run` is invalid completion evidence and blocks evaluation; it cannot postpone calendar review or enable volume-triggered work.
- `active-run` is `null` or the linked run identity.
- `spawn-policy` is `manual`, `when-due` or `when-overdue`.
- `spawn-horizon` is one of `now`, `next`, `soon` or `future`.
- The former `waiting-for` and `parked` values warn during the roadmap [migration tolerance window](../../ki-work-roadmap/references/standard-repository-roadmaps.md#47-migration-tolerance).

**Classification.** Recurring work is classified like any other record, under the [work-item classification](../../ki-work-roadmap/references/standard-work-item-format.md#46-classification):

- **`theme`** optionally labels the obligation with a territory theme. A theme is a label, not a home: under the [Work Process](https://github.com/knowledgeislands/ki-principal/blob/main/pillars/Philosophy/Model/Processes/Work%20Process/_index.md) recurring work belongs to the territory's regular work, `<territory>.regular`, which is self-coordinating, and a Project's own recurring checks stay with that Project. The former `initiative` is the thread-model name for `theme` and warns during the migration window.
- **`component`** optionally names the repository component the run touches, from the `.ki.toml` vocabulary.
- **`purpose`** optionally says why the obligation exists, usually `upkeep`.
- **`kind`** optionally overrides the runs' default `audit`.

Each spawned run inherits `theme`, `component` and `purpose`, takes `kind: audit` unless the template sets another kind, and never carries `project`.

**Change-volume scheduling.** Two optional fields enable it without changing calendar-only templates:

- **`commit-threshold`** is a positive safe integer selected for this particular obligation. The example's 100 is not a global default. Omission disables the volume trigger.
- **`last-run-ref`** is the full lowercase 40- or 64-hexadecimal commit identity actually covered by the last successful review, or `null` when no verified anchor exists. A non-null value requires a non-null `last-run`. It is not the housekeeping run's implementation baseline, current HEAD or acceptance commit unless the review evidence explicitly establishes that exact revision as reviewed. It may be retained on a calendar-only template for a later opt-in.

An opted-in threshold with an absent or null anchor is valid but its volume is unknown. Do not infer an anchor from a date, silently use current HEAD, or backfill a historical date. Existing `last-run` values recorded under the former scheduled-date convention remain historical evidence; future accepted runs record the actual successful completion date. A broadened template discloses the narrower scope of any retained prior review.

**Body.** The body has non-empty `## Goal`, `## Procedure`, `## Successful-run evidence` and `## Obsolescence` sections. It is a concise source record, not a history log.

**What the audit accepts.** AUDIT accepts only safe regular Markdown files below the selected root, without following symbolic links. Project templates admit only the required and optional fields above. A KB Activity keeps its normal Activity and KB metadata; only its nested `ki-housekeeping` mapping has a closed scheduling schema. The audit checks identity, dates, body sections and linkage. A non-null active-run must resolve to exactly one unfinished roadmap record in `docs/roadmap/items/`, read only in its `ki-` kebab fields, naming this definition in `ki-housekeeping-template` and carrying a valid `ki-scheduled-for` date. No two definitions may name the same active run.

[Back to contents](#contents)

### 4.5 KB recurring-work profile

An Activity opts into this lifecycle by declaring a `ki-housekeeping` mapping; an example is in [5.2](#52-a-kb-activitys-recurring-work-profile). Declare and activate `ki-work-recurring` alongside `ki-repo-kb`: the latter owns Activity identity, indexing, realization and the location binding, while this skill owns the recurring profile. An ordinary Activity without the mapping is not a housekeeping template, even if it has a scheduled realization.

Keep `ki-id`, `title` and `ki-status` at the Activity's top level, where `ki-id` and `ki-status` carry the template's `id` and `status`. There is one status, not a second nested lifecycle. The keys nested inside the mapping keep their snake_case names:

- required: `cadence`, `last_run`, `grace`, `spawn_policy`, `spawn_horizon` and `active_run`;
- optional: `commit_threshold`, `last_run_ref`, `theme`, `component`, `purpose` and `kind`, with the former `initiative` accepted with a warning.

These map one-to-one to the Project template's `ki-` kebab fields, as `last_run` to `ki-last-run`. All schedule and acceptance rules below apply to those mapped fields.

Use the normal Activity body plus the four recurring-work sections above. The example is a manually admitted obligation, not permission to create or activate a schedule. An external scheduler's name and environment remain realization metadata, not the authority for cadence, procedure or successful-run evidence.

[Back to contents](#contents)

### 4.6 Optional execution environments

Recurring definitions are repository-owned and remain usable by a person or another execution environment with the declared skills and tooling. A scheduler may trigger evaluation and coordinate a run, but does not own another backlog or successful-run state.

- Before spawning, every caller re-reads the same definition and uses the same serialised reservation. An existing active run is reused or reported, never duplicated.
- Schedule activation, repairs, acceptance and pruning retain their separate authority gates.
- Capture durable outcomes and learning in their repository-owned destinations rather than only in scheduler history.

Recurring work is self-coordinating. It needs no coordinating session: an occurrence starts by its schedule or by whoever needs it, and rests between occurrences, its package staying in the state its work lies in with nothing set aside. The territory's state of play may discuss regular work but does not necessarily dispatch it.

[Back to contents](#contents)

### 4.7 Due-run procedure

**When a template is due.** The calendar boundary is `last-run + cadence`; the overdue boundary adds `grace`. Calendar-month arithmetic clamps to the last valid day of the destination month. A template without any successful `last-run` is due immediately: either automatic policy may spawn its initial run, while `manual` still requires confirmation. Do not slide its initial grace window forward on every evaluation.

The optional volume boundary is reached when the number of first-parent integration commits after `last-run-ref` is at least `commit-threshold`. A merge counts once, not once for every commit on its merged branch; linear or fast-forward commits each count once. Either calendar or volume can make a template due. Reached volume bypasses calendar grace, including for `when-overdue`, but never bypasses `manual`, `paused` or `active-run`.

**Volume evidence.** It requires the exact anchor on the current HEAD's first-parent history in the selected working-copy root. Missing, divergent, rewritten, grafted, shallow, incomplete, moving or unavailable history remains unknown, never zero. Reads use fixed argument arrays, disable optional Git locks, replacement objects and lazy fetch, and never fetch or mutate repository state. An independently reached calendar boundary remains actionable when volume is unknown; report the uncertainty separately.

**The evaluator.** A read-only callable [schedule evaluator](../scripts/rubric/contexts/schedule.ts) is the owner implementation, used by hosted `HOUSE-2` diagnostics and by the `ki-work next` process caller. It takes an explicit UTC ISO `today`, and it writes nothing. It is a domain capability, not another command, scheduler or private CLI. Its call, input mapping and result are in [5.3](#53-the-schedule-evaluator). It decides one of five ways:

- **Ignore** (`ignore`): neither trigger permits spawning yet, including an unelapsed calendar grace period.
- **Propose** (`propose`): a due manual template requires exact human confirmation.
- **Spawn** (`spawn`): the declared automatic policy permits one draft; this evaluator itself writes nothing.
- **Blocked** (`blocked`): paused, already reserved by an active run, or invalid schedule input.
- **Unknown** (`unknown`): unavailable volume evidence prevents deciding eligibility, with no independently actionable calendar boundary.

**Spawning.** After fresh grounding, `ki-work next` consumes this result and rechecks the active reservation before any write. For a calendar-due run, the run's `ki-scheduled-for` is the calendar due date; for volume-only or initial runs it is the evaluation date. A non-null `active-run` prevents another spawn. Spawning atomically creates the linked ordinary `draft` at `spawn-horizon`, with the inherited classification and `kind: audit` unless the template sets another kind, and sets `active-run`, without changing either successful-run field. Manual confirmation authorises only that draft, not implementation or acceptance.

**Closing.** Only `ki-work accept`, as part of one coherent approved closure and template-reconciliation commit, changes the run to `done`, records the evidenced actual completion date in `last-run`, records the verified reviewed revision in `last-run-ref`, and clears `active-run`. Do not first commit a `done` run with a stale active reservation; a prior committed `done` state is required only before later pruning. For a commit-triggered template, unavailable reviewed-revision evidence blocks that success reconciliation; never manufacture the anchor. Calendar-only templates may retain a null anchor. The run's original `ki-scheduled-for` remains unchanged and is no longer copied into `last-run`.

**When a run does not succeed.** Failed, abandoned or superseded runs do not advance either successful-run field and retain `active-run` until an explicit disposition or replacement. Disposition clears only the link; replacement atomically substitutes a verified linked identity without changing successful-run evidence. This skill owns the template-side state machine; it performs neither process transition.

[Back to contents](#contents)

### 4.8 Runs from a KB Activity

The Activity note is the sole standing definition; a due run becomes a linked record in `docs/roadmap/items/`, with its horizon in frontmatter. The base's canonical-change gate applies to adopted behaviour and profile changes. Approval of a run and its closure must explicitly cover the bounded profile reservation and evidence updates; canonical placement is not permission for arbitrary Admin edits.

A `Streams/Housekeeping/` folder is an old position: the audit warns on it and reads nothing in it, since `Streams/` retires. Conflicting or duplicate definitions block scheduling pending an owner-approved reconciliation; audits and conform do not move or delete them.

[Back to contents](#contents)

### 4.9 Retention

A finished run is an ordinary `done` or `cancelled` record in both shapes, and is pruned like any other: seven days after its terminal state lands, under `ki-work accept`'s [standing prune](../../../keystone/ki-work/references/standard-acceptance.md#443-the-standing-prune), or sooner by an explicit selection. A template retains date and immutable review evidence, not a dependency on the continued presence of an unpruned run file. Lightweight working-area tidying remains subject to each specialist area's retention policy; recurring review does not confer general deletion authority.

[Back to contents](#contents)

## 5. Reference

The material below is what a tool reads and a person only looks up. Each rule in section 4 that needs it names the part it points to.

### 5.1 A Project template's front matter

A complete Project template's front matter, as [4.4](#44-frontmatter) describes its fields:

```yaml
---
ki-id: KI-HARNESS-HK-001
title: Engineering alignment
ki-status: active
ki-cadence: P1M
ki-last-run: null
ki-commit-threshold: 100
ki-last-run-ref: null
ki-grace: P7D
ki-spawn-policy: when-overdue
ki-spawn-horizon: now
ki-active-run: null
ki-theme: foundations
ki-component: skills
ki-purpose: upkeep
---
```

[Back to contents](#contents)

### 5.2 A KB Activity's recurring-work profile

An Activity carrying the `ki-housekeeping` mapping, as [4.5](#45-kb-recurring-work-profile) describes it:

```yaml
---
ki-note-type: admin/operations/activity
ki-id: EXAMPLE-HK-001
title: Weekly review
ki-status: active
ki-realization: manual
ki-author: Repository owner
ki-housekeeping:
  cadence: P1W
  last_run: null
  last_run_ref: null
  grace: P1D
  spawn_policy: manual
  spawn_horizon: next
  active_run: null
  theme: foundations
  purpose: upkeep
---
```

[Back to contents](#contents)

### 5.3 The schedule evaluator

The evaluator is called as `evaluateHousekeepingSchedule({ repository, schedule, today })`, as [4.7](#47-due-run-procedure) describes. `today` is an explicit UTC ISO date. In its typed schedule input, the template keys map to `lastRun`, `commitThreshold`, `lastRunRef`, `spawnPolicy` and `activeRun`; status, cadence and grace retain their names. The result carries `action`, `due`, the calendar boundaries, `scheduledFor`, the contributing `triggers`, structured `commits` evidence and `writes: false`.

[Back to contents](#contents)
