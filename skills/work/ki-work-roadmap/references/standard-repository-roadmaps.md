---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-24T15:42:12Z
ki-status: in force
---

# Repository roadmap standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Repositories it applies to](#41-repositories-it-applies-to)
  - [4.2 Canonical shape](#42-canonical-shape)
  - [4.3 Status and horizon](#43-status-and-horizon)
  - [4.4 Triage](#44-triage)
  - [4.5 Lifecycle moves](#45-lifecycle-moves)
  - [4.6 Ideas and graduation](#46-ideas-and-graduation)
  - [4.7 Migration tolerance](#47-migration-tolerance)
  - [4.8 Work-item discipline](#48-work-item-discipline)
  - [4.9 Records and work packages](#49-records-and-work-packages)
  - [4.10 Lifecycle commit boundaries](#410-lifecycle-commit-boundaries)
  - [4.11 Number reservation](#411-number-reservation)
  - [4.12 Roadmap write locus](#412-roadmap-write-locus)
  - [4.13 Conform and educate](#413-conform-and-educate)
- [5. Reference](#5-reference)
  - [5.1 The roadmap layout](#51-the-roadmap-layout)
  - [5.2 An example declaration](#52-an-example-declaration)

## 1. Introduction

How a repository keeps its roadmap: one canonical shape of flat work-item records under `docs/roadmap/items/`, their identity, status and horizon, the lifecycle moves between them, how ideas graduate into records, and the commit boundaries that keep identifiers and pruning safe. The record's own fields and sections are in [the work-item format](standard-work-item-format.md). The sources behind these rules are in the [sources file](sources.md).

A roadmap is where a repository keeps the work it means to do. The model is simple: one folder, one file per piece of work, and an identity that never changes once issued. How far a piece of work has got (its status) and when it is intended (its horizon) are kept apart, so that neither is inferred from the other. Work that is only an idea waits outside the roadmap until it passes a test. An adopted record is not built from the roadmap itself: it is pulled into a work package in the Cairn store, and only then worked, so the roadmap holds high-level, long-lived items and never a plan.

Most of the other rules protect two things that go wrong when several people or runs write to one roadmap: identifiers and deletions. A number is reserved by committing the ledger advance before the record exists, every roadmap write goes through one designated checkout, and a record is committed as done or cancelled before a separate commit prunes it. The folder layout and an example declaration are in [section 5](#5-reference).

[Back to contents](#contents)

## 2. Scope

The repository-roadmap adapter's shape and lifecycle, for project repositories and Knowledge Bases alike.

### 2.1 In scope

- Which repositories the standard applies to.
- The canonical roadmap shape, record identity, issuing modes, areas, components and the allocation ledger.
- Status and horizon, triage and the lifecycle moves.
- Ideas, where they wait, the graduation test and the migration windows.
- Work-item discipline, records and work packages, and the lifecycle commit boundaries, number reservation and write locus.
- What CONFORM and EDUCATE do.

[Back to contents](#contents)

### 2.2 Out of scope

- A work item's fields, body and detail by stage: [the work-item format](standard-work-item-format.md).
- The rest of a repository's top-level layout: [`ki-repo`](../../../keystone/ki-repo/SKILL.md) and [`ki-repo-kb`](../../../repository/ki-repo-kb/SKILL.md).
- Adapter selection and the abstract record vocabulary: `ki-work`'s [change-management adapter standard](../../../keystone/ki-work/references/standard-change-management-adapters.md).
- Projects, themes and the rooting of ideas: `ki-work`'s [Project registry](../../../keystone/ki-work/references/standard-project-registry.md).
- Capture, planning, delivery and acceptance procedures: the `ki-work` subcommands.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Work item** | One canonical Markdown record directly under `docs/roadmap/items/`, owning its full authored detail. **Standard:** this one, [4.2](#42-canonical-shape) |
| **Issuing mode** | How a repository allocates identifiers: repository-wide `<REPO>-<NNN>` or fixed-area `<REPO>-<AREA>-<NNN>`. **Standard:** this one, [4.2](#42-canonical-shape) |
| **Issue-allocation ledger** | `docs/roadmap/_index.md`, the roadmap folder's page, which is also the durable high-water mark that keeps a pruned identifier from reuse. **Standard:** this one, [4.2](#42-canonical-shape) |
| **Status** | How far work has got: `triage`, `draft`, `ready`, `in-progress`, `awaiting-review`, `done` or `cancelled`. **Standard:** this one, [4.3](#43-status-and-horizon) |
| **Horizon** | When adopted, open work is intended: `now`, `next`, `soon`, `future` or `hold`. **Standard:** this one, [4.3](#43-status-and-horizon) |
| **Triage** | A record not yet taken on: captured but unadopted, under its Project or theme, with no horizon unless it is held as a dated roadmap checkpoint. **Standard:** this one, [4.4](#44-triage) |
| **Idea** | Prospective work that has no identifier, horizon or status and waits outside the record queue, one file each in its Capital's `docs/ideas/`. **Standard:** this one, [4.6](#46-ideas-and-graduation) |
| **Graduation test** | When an idea becomes a `ki-status: triage` record: actionable, a decision with an owner and a needed-by date, or must survive the session. **Standard:** this one, [4.6](#46-ideas-and-graduation) |
| **Dated roadmap checkpoint** | A held record whose `ki-hold` review date brings work that can only move from that date back into play then, where `ki-work-package`'s dated waits send it. **Standard:** this one, [4.3](#43-status-and-horizon) |
| **Prune** | The removal of explicitly selected terminal records, or those due under the standing prune after 7 days, in a commit of its own. **Standard:** this one, [4.10](#410-lifecycle-commit-boundaries) |
| **Write locus** | The one designated writing checkout through which every roadmap write in a repository is serialised. **Standard:** this one, [4.12](#412-roadmap-write-locus) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 Repositories it applies to

This standard applies to every repository, project repository and Knowledge Base alike. Both keep their roadmap in the one shape below, select the one `roadmap` adapter, and declare `[skills.ki-work-roadmap]` to configure the record model, issuing areas and components. This skill checks every repository's records the same way: identity under ITEM-1, front matter and fields under ITEM-2, issuing areas under ROAD-6 and the ledger under ROAD-7. `ki-work` owns a Project's close-out.

A Knowledge Base's `Streams/Roadmap/` is the old position of its roadmap: SCOPE-1 warns on it once, naming `docs/roadmap/items/` as its place, says the one-time migration moves it, and reads nothing in it.

[Back to contents](#contents)

### 4.2 Canonical shape

Every repository uses one shape, shown in [5.1](#51-the-roadmap-layout).

**The folder.**

- `ROADMAP.md` is a concise stable orientation that points to `docs/roadmap/` and explicitly does not duplicate the work-item queue.
- `docs/roadmap/` holds only `_index.md`, `items/` and, in a Capital, `projects/` and `themes/`, each a folder; ROAD-1 fails on anything else and on a folder inside `items/`.
- Records sit flat in `items/`, one file each, and `items/_index.md` is that folder's page: ROAD-1 warns when it is missing.
- `projects/` and `themes/` hold the [Project registry](../../../keystone/ki-work/references/standard-project-registry.md), which `ki-work` owns and checks.

**Old positions.** These are old positions, and the checks warn on each once, name its forward position, say the one-time migration moves it, and read nothing in it:

- a record directly under `docs/roadmap/`, `docs/roadmap/README.md` and `docs/roadmap/_IDEAS.md`, under ROAD-1;
- `docs/roadmap/_ISSUES.md`, under ROAD-7; and
- `Streams/Roadmap/`, under SCOPE-1.

**The records.**

- CLI tooling reports and filters the canonical items.
- Each work-item file is canonical and owns its full authored detail.
- Its frontmatter `title` is a compact label of at most four words. The file slug remains a stable identifier aid and need not repeat or constrain the title.
- There are no simple or thematic profiles, theme `ROADMAP.md` files, `plans/` directories, item locators, or standalone plan records.
- The filename repeats the identifier followed by a lowercase kebab-case slug.
- `ki-area` declares only the issuing namespace. Grouping lives in the classification fields of [the work-item format](standard-work-item-format.md#46-classification): `ki-kind`, `ki-purpose`, `ki-project`, `ki-theme`, and `ki-component`.

**Structural validity.** A roadmap container is structurally valid when every Markdown record in `docs/roadmap/items/` other than its `_index.md` page begins with valid canonical frontmatter whose `ki-id` matches its filename identifier, and no two retained records share a `ki-id`. Any command that claims structural validation of a roadmap container reports each violation with a stable diagnostic and a non-zero result; one inspection path must not pass or silently skip what another rejects. This invariant is the shared floor, not the full record format, which this standard and the work-item format own.

**Identity.** The item identifier is globally unique within its repository. A repository chooses one issuing mode: repository-wide `<REPO>-<NNN>`, or fixed-area `<REPO>-<AREA>-<NNN>`.

- `<REPO>` is the stable uppercase alphanumeric `repo_code` in the `ki-repo` table and matches `[A-Z0-9][A-Z0-9-]{1,23}`, so it may lead with a digit. `scripts/shared/work-identifiers.ts` is the single executable definition of the `<REPO>`, `<AREA>` and serial grammar. Every skill that checks a roadmap, housekeeping, batch, Decision Record or requirement identifier declares `ki-work-roadmap:work-identifiers` and imports its materialised copy rather than restating the pattern, and a conformance test fails when a copy diverges from this provider or a restating skill spells the grammar by hand.
- `<AREA>` is an uppercase alphanumeric code for a fixed issuing namespace. It matches the Decision Record scope-segment grammar `[A-Z0-9]*[A-Z][A-Z0-9]*`, so it may lead with a digit, as in `5GE`, but must contain at least one letter. It is selected when the item opens, recorded as `ki-area:` frontmatter, and never changes. It is not a mutable theme or group.
- `<NNN>` is a zero-padded serial allocated from `001`. In repository-wide mode it is one repository sequence. In fixed-area mode it is one sequence per area. Never lower a high-water mark, fill a gap, or reuse a number after pruning.

**Allocating a serial.** An identifier proposed during planning is provisional, not reserved. The writer re-reads the applicable ledger high-water mark immediately before allocating, allocates one greater than the current value, reallocates from the latest value if the ledger changed since inspection, and commits the advance before the record exists, as [number reservation](#411-number-reservation) orders.

**The ledger.** `docs/roadmap/_index.md` is the roadmap folder's page and the canonical durable allocation ledger, the only one.

- Repository-wide mode uses `ki-last-id`; fixed-area mode uses a code-sorted `ki-areas: { AREA: N }` map.
- Its front matter may also carry `ki-work: <package id>` on the line after the allocation, naming the work package in the Cairn store that does the roadmap's work, since work packages moved to the store. The checker accepts it under ROAD-7, requires only that it is a work id, lower-case kebab-case segments joined by dots, or a sub-package's `<parent id>+<slug>`, as `ki.tools+stoa`, and CONFORM keeps it.
- The checker verifies that the ledger matches the configured issuing mode and no retained item exceeds its applicable high-water mark.
- A ledger whose front matter still uses `last_id`, `areas` or `work` is in an old form: ROAD-7 warns once, the one-time migration renames the fields, and the ledger is not read until then.
- CONFORM scaffolds `_index.md` only when it is absent and no old position of the roadmap or its ledger stands.

**Declaration.** A repository in repository-wide mode declares no issuing vocabulary. A fixed-area repository declares its durable area codes as a map from code to title, as in the example in [5.2](#52-an-example-declaration).

- In fixed-area mode every item's `ki-area` must be one of the declared codes. A repository must not mix issuing modes.
- The title is the area's definition, so the checks stay mechanical: a short noun phrase that starts with a capital letter and names the work the area issues. No separate `## Areas` section is required. The roadmap's `docs/roadmap/_index.md` page may still expand on an area's meaning and its boundary with neighbouring areas. A retired code keeps its entry while retained records use it.
- A bare list of codes (`areas = ["FND", "GOV"]`) is an old form. The checker fails it in a repository listed in Knowledge Islands Principal's canonical `territory_members`, resolved through the repository's Capital, and warns elsewhere.
- The optional `components` list is the repository's kebab-case vocabulary for which part of the repository a record touches. An item's `ki-component`, when present, must be declared there. Components are repository-owned; Projects and themes are territory-owned and live in the [Project registry](../../../keystone/ki-work/references/standard-project-registry.md).
- The optional `project_required` switch, `true` or `false` and off when absent, says the territory's Project rollout is done for this repository. While it is off, an open record naming neither a `ki-project` nor a `ki-theme` warns; once it is `true`, such a record fails, under the work-item format's [classification](standard-work-item-format.md#46-classification). A value other than a boolean fails. The switch stays off until the territory's leader confirms the rollout is done.
- The optional `assignee_renames` table records holder renames, each from an old holder value to the new one, as in `assignee_renames = { "work/ki.pilot" = "work/ki.trial" }`. Under the [assignee lock](standard-work-item-format.md#44-assignee), a rename recorded there carries an in-progress record's assignee across, so the record may name the new holder; a rename of a package, `work/<id>`, carries its sub-packages, `work/<id>+<slug>`, too. Each side must be a holder value and the two must differ, or the declaration fails. A rename is declared by the repository whose records it carries, and only once the rename it records is agreed and written down where its owner keeps renames, such as the change document in the Cairn store that made it; nothing else explains a changed assignee.
- Keep statuses, horizons, lifecycle moves, work-item location, and reporting behaviour universal rather than per-repository configuration.
- A repository keeps no `theme` grouping: the checker fails a `themes = [...]` list and an area-to-theme map, whose values are theme slugs (`FND = "foundation-tooling"`) rather than titles. A record's `ki-theme` field is a different thing: it names a territory theme from the Project registry.

[Back to contents](#contents)

### 4.3 Status and horizon

`ki-status` says how far work has got; `ki-horizon` says when it is intended. They are independent axes.

`ki-status` is one of `triage`, `draft`, `ready`, `in-progress`, `awaiting-review`, `done`, or `cancelled`. `triage` is a record not yet taken on, captured but unadopted under its Project or theme; `done` and `cancelled` are the two terminal endings.

Every adopted, open record carries exactly one `ki-horizon`. In selection order:

1. `now` - receiving current delivery attention; plans permitted.
2. `next` - the next bounded work to prepare or begin; plans permitted.
3. `soon` - understood but not yet started; it takes no new record, under **Upcoming only** below.
4. `future` - adopted long-term work that still needs re-scoping before it becomes actionable; it takes no new record either.
5. `hold` - deliberately not progressing until a named release condition is met.

The horizon rule is one line: `ki-horizon` is present if and only if the record is adopted and open, or is a triage record held as a [dated roadmap checkpoint](#dated-roadmap-checkpoint). Other triage records, and done and cancelled ones, omit the field rather than carrying `null`.

| Status | Allowed horizon |
| --- | --- |
| `triage` | none; `hold` only as a [dated roadmap checkpoint](#dated-roadmap-checkpoint) |
| `draft` | `now`, `next`; `hold` as a [dated roadmap checkpoint](#dated-roadmap-checkpoint); `soon`, `future` and any other `hold` only until the record's next review, under **Upcoming only** below |
| `ready` | `now`, `next`, `hold` |
| `in-progress`, `awaiting-review` | `now`, `hold` |
| `done`, `cancelled` | none; deleted at prune, and Git keeps it |

Starting implementation moves the record to Now in the same change, so Now holds work in flight and Next holds work prepared to follow. Views may report the Now and Next counts as signals; there is no cap on upcoming records, per repository, on work awaiting review or per territory, until a cap is needed.

**Upcoming only.** A roadmap holds work ready to build, under [Records and work packages](#49-records-and-work-packages), so new work goes onto it only at `now` or `next`. No record enters `soon` or `future`, whether by adoption, defer or release, and adoption passes `ki-work next`'s [adoption gate](../../../keystone/ki-work/references/standard-next-work.md#444-the-two-gates). The records already off those horizons are settled one at a time, never by a sweep:

- **Soon and Future:** an existing `soon` or `future` record leaves its horizon when it next comes up for review. It moves to `next` where it meets the Next entry rule, and otherwise leaves the roadmap: it is cancelled under `ki-work accept` with `ki-resolution: returned`, its `## Cancelled` naming where its idea now waits, in the [territory's ideation](../../../keystone/ki-work/references/standard-project-registry.md#48-rooting) under [Ideas and graduation](#46-ideas-and-graduation), or as an outstanding item in its owning package.
- **Held planned work stays:** a held record that is `ready`, `in-progress` or `awaiting-review` stays on the roadmap with its plan and review evidence, so work already done is not lost.
- **Held drafts leave:** a held `draft` leaves the roadmap the same way as other unready work when it next comes up for review, taking its release condition with it to where its idea now waits. A draft that must wait therefore leaves the roadmap rather than going on hold, unless what it waits on is a date: then it holds as a [dated roadmap checkpoint](#dated-roadmap-checkpoint) and stays.

The checker still admits `soon`, `future` and a held draft, so no existing record fails while it waits for its review.

**Audit scope.** ITEM-2 leaves upcoming drafts, a `draft` at `soon` or `future` with no `ki-assignee`, out of its warnings; an upcoming draft that breaks the format still fails. Every other record keeps its warnings, so that assigned work and what still needs triaging stay visible: an upcoming draft with an assignee, a held record, work waiting on someone, and triage. An upcoming draft is work deliberately planned for later, so it stays quiet. A held draft whose `hold.reason` is `pre-empted` is different: pre-empted work is an unwanted state, so it keeps warning until it is dealt with.

Hold is the one horizon for waiting work; there is no Waiting for or Parked horizon. The record's `ki-hold` mapping gives its `reason`: `waiting-for` an external condition, or `pre-empted` when the work was pushed aside so more critical work could pass. Pre-emption is never wanted, so a pre-empted hold keeps its warnings and stays visible until it is dealt with; work deliberately planned for later is not pre-empted. A held record keeps its status, `ki-baseline-ref`, and review evidence, so a review may also wait on Hold for an unavailable reviewer. The checker warns on an in-progress hold whose `ki-updated-at` is more than 31 days old, because a stale baseline turns resuming into a rebase.

<a id="dated-roadmap-checkpoint"></a>**Dated roadmap checkpoint.** Work that can only move from a later date waits on the roadmap, never in a work package, under `ki-work-package`'s [dated waits](../../ki-work-package/references/standard-work-package.md#dated-waits).

- **Test.** Work, or a question for the owner, becomes a dated checkpoint only if it needs something that will not exist until that date, such as a meeting, the end of a trial or a release. Otherwise the date is a stand-in: remove it and keep the work or question open in its change, where it can move or be answered now, because moving a stand-in date to a checkpoint hides work that could move today.
- **Where it is written.** The checkpoint is written in the roadmap of the repository the work belongs to, or in the Cairn store's roadmap when that repository has none, which holds the dated checkpoints of store packages whose own repository has no roadmap.
- **Form.** Its checkpoint is a held record: `ki-horizon: hold`, with a `ki-hold` whose `reason` is `waiting-for`, whose `condition` names the date and what then moves, and whose `review` is that date, under the work-item format's [Hold](standard-work-item-format.md#48-hold).
- **Return.** The review brings the work back into play on that date, release chooses `now` or `next` afresh, and the work is pulled into a package again. The record is the one the work was pulled from, where all its remaining work waits on the date, or a record of its own for that work.
- **Work not yet ready** holds the same way, so that it too comes back on its date. A `draft` holds and stays on the roadmap, and new work is captured as `triage` under `ki-work next`'s [capture rule](../../../keystone/ki-work/references/standard-next-work.md#432-capture-substantive-prospective-work) and held, the one form in which a triage record carries a horizon. Its release drops the hold, and a triage checkpoint then stands for triage review, adoption staying an explicit human decision.
- **Closing.** A checkpoint waiting only for a date may close from `triage` to `done` or `cancelled` without a pull. `done` takes `ki-resolution: fired`, a null `ki-baseline-ref`, no Review, `ki-kind: checkpoint`, a `ki-target` of kind `milestone` whose `date` is a real ISO calendar date, and a short `## Done` naming that date, the outcome and where the work landed; `cancelled` takes its usual resolution and `## Cancelled`. A `done` record without the checkpoint kind and that `ki-target` is no checkpoint, whatever else it carries: it needs a baseline and a Review like any delivered record, and `fired` fails on it.
- **What is not a checkpoint.** A hold that is not `waiting-for` with a `review` date is no checkpoint, and ITEM-2 fails a triage record that carries one.

The root orientation holds no horizon headings or item list.

Terminal work is removed only through the lifecycle and pruning commit boundary below.

Continuous practices belong in a standard or orientation file, not among finite work items. Recurring obligations stay as templates under [`ki-work`'s recurring-work standard](../../../keystone/ki-work/references/standard-recurring-work.md) or KB Activities whose runs are ordinary records.

[Back to contents](#contents)

### 4.4 Triage

A substantive prospective outcome, concern, dependency, or decision that passes the [graduation test](#46-ideas-and-graduation) may be captured as `ki-status: triage` without prior approval after checking for an existing owner, under the `ki-work next` [capture rule](../../../keystone/ki-work/references/standard-next-work.md#432-capture-substantive-prospective-work).

- `triage` is the shelf: it holds only records that pass the graduation test, and any keeper may add such a record there.
- A background run never captures a `triage` record. An idea it finds it captures into the [territory's ideation](../../../keystone/ki-work/references/standard-project-registry.md#48-rooting), naming the Project or theme it would serve, and it names any other candidate in its report.
- Work not yet ready, which does not pass the test, waits in the territory's ideation, naming the Project or theme it would serve, under [Ideas and graduation](#46-ideas-and-graduation), never at `triage` and never in a Project note.
- `now` and `next` keep their own entry rules under [Status and horizon](#43-status-and-horizon), and the weekly work-tree check watches for a shelf growing unread.
- Creating one does not adopt, prioritise, plan, implement, or accept the work. A human must explicitly approve every exit from triage: adoption to `draft`, or cancellation. Approval does not bypass the terminal-before-prune rule, and triage has no direct discard path.

A `triage` record stays in the Project stage as a record not yet taken on, each under its Project or theme like every record. One that is really an idea, with no outcome yet to take on, fails the graduation test and moves to the territory's ideation, naming the Project or theme it would serve: the idea goes there under [Ideas and graduation](#46-ideas-and-graduation), and the record is cancelled with `ki-resolution: returned`, its `## Cancelled` naming where the idea now waits, under the human-approved Cancel move.

[Back to contents](#contents)

### 4.5 Lifecycle moves

Moves are authored, judgment-led decisions. CONFORM never chooses a move; it only repairs the concise root orientation. Every destination must satisfy the status and horizon table.

| Move | Rule | Owner |
| --- | --- | --- |
| Adopt | `triage` -> `draft` at `now` or `next`, setting `ki-kind`, with explicit human approval through the adoption gate | `ki-work next` |
| Defer | move between `now` and `next` and keep status | `ki-work next` |
| Hold | a `ready`, `in-progress` or `awaiting-review` record's horizon -> `hold` with a reason, a named release condition, and a review date where release cannot be observed; status, `ki-baseline-ref`, and review evidence are kept | `ki-work next` |
| Release | evidence that the hold condition changed; choose `now` or `next` afresh and revalidate scope and dependencies | `ki-work next` |
| Replan | `ready` -> `draft`, its Pull section reworked under renewed approval; in-progress work is replanned in its package's change documents | `ki-work plan` |
| Pull | an adopted `draft` or `ready` record taken into a work package, the only way work starts, -> `in-progress` at `now`, recording `ki-baseline-ref` and setting `ki-assignee` to that package, `work/<id>`, in the same change, under [Records and work packages](#49-records-and-work-packages) | the package's holder, under `ki-work-package` |
| Accept | `awaiting-review` -> `done`, removing the horizon in the closure change | `ki-work accept` |
| Failed review | `awaiting-review` -> `in-progress` | `ki-work accept` |
| Cancel | any open record, including triage, -> `cancelled` with a `ki-resolution` and a `## Cancelled` section, with explicit human approval; the horizon is removed | `ki-work accept` |
| Duplicate across repositories | cancel with `ki-resolution: duplicate` or `merged` and no `ki-resolution-target`, naming the other repository and its work in plain words in `## Cancelled`; only the owning repository closes its own record | `ki-work accept` |

A defer keeps status, so its destination must admit that status: ready work moves only among Now, Next, and Hold, and in-progress or awaiting-review work leaves Now only for Hold. Moving lifecycle work to an earlier horizon than the table admits is a replan or a cancellation, not a defer.

- **Soon or Future -> Next**, at the record's review, requires actionable scope, understood dependencies, and readiness to start; a record that does not meet it leaves the roadmap under **Upcoming only** in [Status and horizon](#43-status-and-horizon).
- **Hold -> another horizon** is a release. It requires evidence that the named condition changed, or a review date that prompts a fresh decision, and the destination is chosen afresh rather than restored.
- A move to **Hold** must preserve honest wording and any linked item lifecycle state.

`now` and `next` are the only horizons in which an item may be planned or enter implementation, and only once the user confirms the work. An immediate item may remain `ki-status: draft` while `ki-work plan` shapes its Pull section, and becomes `ki-status: ready` only after its Approach, Acceptance and verification are reviewable, its dependencies are satisfied and the user approves it for pull. A held ready or in-progress record keeps its Pull section and resumes only after release.

When no immediate work is eligible, `ki-work next` evaluates Now and Next first, then reviews the existing Soon and then Future records one at a time under **Upcoming only**. Held records are excluded from selection until released. Triage review is a separate intake activity and never makes a record selection-eligible without explicit adoption.

Every confirmed move is re-evaluated at its destination.

[Back to contents](#contents)

### 4.6 Ideas and graduation

An idea has no identifier, horizon, or status, and never owns state. The Project registry's [rooting rule](../../../keystone/ki-work/references/standard-project-registry.md#48-rooting) first settles its territory and its route. An idea, and work not yet ready, waits outside the record queue only in ideation, with one exception while ki.apex Ideas and Initiatives (34) gap 1 settles:

- **Where it waits:** an idea rooted in a territory waits in the [territory's ideation](../../../keystone/ki-work/references/standard-project-registry.md#48-rooting), its Capital's `docs/ideas/`, under **The ideas folder** below, and one not yet rooted waits in the estate Harbour; each goes through capture, intake and maturation until it becomes a Project or is ready to become a record.
- **What it names:** the Project where one exists, as `ki-project: <slug>` in the form a record uses, otherwise the theme where one fits, as `ki-theme`, never a plain `project:` field; an idea that would become a Project of its own names neither. The link points upwards, so a Project's waiting ideas are read from ideation and never listed in its note.
- **Where it never waits:** in a Project note or theme page, whose `## Notes` keep context, boundaries and links only.
- **The exception:** an [idea-stage Project](../../../keystone/ki-work/references/standard-project-registry.md#43-idea-stage-project), when a decision must be taken before any delivery, keeps the ideas bearing on that decision in its `## Notes` until gap 1 settles; an idea already in ideation is never pulled back into it.

**The ideas folder.** A Capital keeps its territory's ideas in `docs/ideas/`, made when the first idea goes in:

- **One file per idea.** Each idea is one Markdown file, flat in the folder and named in lowercase kebab-case. Its front matter carries its `title` and what it names, `ki-project` or `ki-theme`, and may name the member repository it would land in as `ki-repository`; it needs no other field, because the folder makes it an idea and the Capital names its territory. Its body, plain GFM under a heading that repeats the title, says what the idea is, where it came from and why it waits.
- **The list.** The folder page, `_index.md`, lists every idea, one line each, linking its file with a short line on what it is.
- **No record fields.** An idea carries no `ki-id`, `ki-horizon` or `ki-status`: those make a roadmap record, which the idea becomes only when it graduates.
- **The Capital only.** A territory's ideas stand only in its Capital. A member repository keeps no `docs/ideas/`, and an idea that arises in its work goes to the Capital's folder.
- **Leaving.** An idea that graduates whole is deleted in the commit that makes its `triage` record, or the `planned` Project it becomes, and its line leaves `_index.md` in the same commit; Git keeps it, and useful research moves into the record or the Project note. Where the record is made in a member repository, the Capital's commit that deletes the idea follows it and names that repository.
- **Deliveries stay in the Harbour.** The Capital's `+/_harbour/` keeps deliveries only, under `ki-repo-kb`'s [Harbour area](../../../repository/ki-repo-kb/references/standard-principal.md#45-harbour-area), and no idea is added there.
- **Ideas not yet moved.** An idea a Capital still keeps in `+/_harbour/`, or that still waits in the estate Harbour's ideas area under its territory, is read where it stands until the territory's leader moves it into `docs/ideas/`, and nothing warns on it for standing there.
- **The check.** ROAD-10 reads only `docs/ideas/` and applies once it exists, and reports a held folder or file as held. It warns on a folder or a misnamed file there, on an idea with no `title`, naming its Project in a plain `project:` field or carrying a record field, on an `_index.md` that is missing, misses an idea or links a file that is not there, and on a `docs/ideas/` in a repository whose `.ki.toml` names another repository as its Capital, where `ki-repo-kb`'s ZONE-1 also warns.

```markdown
---
title: Lantern views
ki-project: cairn
ki-repository: apps-cairn.local
---

# Lantern views

The Cairn Lantern on the phone shows the Wayfinder's views that matter away from the desk. It came from the owner's notes on reading away from the desk, and waits until the Wayfinder's own views settle.
```

A roadmap keeps no `docs/roadmap/_IDEAS.md`, and no idea is added to one. ROAD-1 warns on one as an old position: it is not a record and is not read, and CONFORM never creates or rewrites it. A Project note or theme page never names a record identifier, because [links point upwards](../../../keystone/ki-work/references/standard-project-registry.md#49-links-point-upwards). No record names an idea-stage Project: the Project graduates to `active` first.

An idea often settles in part while ideation carries on behind it. That part graduates **by quotation**: the settled slice is quoted into its new home, a record, a standard, a Decision Record or a delivering Project, and the idea's file gains one line, "built as" or "settled in", naming that home and otherwise stays as it was. In an idea-stage Project's note the line names the durable home, never a record identifier.

Goal, Context, and Boundary alone are not enough to make a record. After checking for an existing owner, an idea graduates to a `ki-status: triage` record only when:

- (a) it is **actionable**: the next step is known and no unmade decision blocks it;
- (b) it is a **decision** with an owner and a needed-by date, adopted as `ki-kind: decide`; or
- (c) it must **survive the session**: it is deferred, delegated, multi-step, or reviewed by someone else.

Unknown implementation is fine for an investigation or decision, and a missing prerequisite alone does not make capture premature. `ki-work next` places an idea that does not yet graduate in the territory's ideation, naming the Project or theme it would serve. This test governs record capture only; it does not change any repository's Enactment threshold. Where coordinating work runs under [`ki-coordination`](../../ki-coordination/SKILL.md), that standard's record threshold decides first whether a record is due at all: a record opens only for a product or standard change that needs the owner's acceptance, and operational work, however many steps or agents it takes, runs on its change document's entries, the brief, the report and Git without one.

[Back to contents](#contents)

### 4.7 Migration tolerance

The model stays at v1: new fields and statuses entered v1 directly. The migration window has closed, and done records were pruned rather than migrated. The checker now fails these retired shapes in any record or configuration:

- a `themes` list or area-to-theme map in `.ki.toml`;
- `ki-horizon: waiting-for` or `ki-horizon: parked`, which `ki-horizon: hold` with a `ki-hold` mapping replaces, a parked record failing with a message telling its keeper to unpark it;
- `hold.reason: parked`, failing the same way;
- `ki-horizon: triage`, which `ki-status: triage` without a horizon replaces;
- `ki-intake-disposition` and `ki-intake-disposition-target`, which a cancellation with a `ki-resolution` replaces.

A few residual shapes still only warn: a `done` record carrying Now or Next, and an open record at a horizon the former rule allowed but the table above does not.

The field migration window, set on 2026-10-19, covers the [priority and size](standard-work-item-format.md#43-priority-and-size) fields, a theme named beside a Project under [Classification](standard-work-item-format.md#46-classification), and the [retired fields and values](standard-work-item-format.md#45-retired-fields-and-values).

- During it the checker warns on an open record without `ki-size`, an adopted open record without `ki-kind`, a record naming `ki-theme` or `ki-initiative` beside `ki-project`, a record naming `ki-initiative`, and `ki-purpose: adoption`; `ki work` lists the same gaps.
- A closed record, done or cancelled, is exempt from a retrospective `ki-size` and `ki-kind`.
- An absent `ki-priority` never warns or fails: it reads as `medium`.

The window's inventory is every repository in the `ki` repository registry that holds roadmap records. The window closes at whichever comes first:

- a complete scan of that inventory showing no gaps, in which an unavailable repository counts as unknown, so a scan with one is not complete; or
- a date backstop 60 days after the `ki` release that accepts the fields.

The backpack's checker then fails each of these shapes, as `ki` does. Migration runs one repository at a time, each with the owner's approval.

- Mechanical changes need no judgement: a retired horizon becomes `ki-status: triage` or `ki-horizon: hold`, `ki-initiative` becomes `ki-theme`, and a `ki-theme` beside a Project is dropped.
- `ki-kind` and `ki-size` need judgement: the run proposes them and the owner confirms them.
- Writers adopt the two fields with the first `ki` release that accepts them; until then a roadmap record leaves out any field the installed `ki` rejects, and the checker's size warning stands.

The assignee window, opened with [Assignee](standard-work-item-format.md#44-assignee), covers the `ki-assignee` field alone: during it the checker warns on an open record without one, and once it closes it fails. It closes on the same terms as the field migration window, measured from the first `ki` release that accepts the field. A value outside the holder vocabulary, and a changed assignee on an in-progress record, fail from the start.

The thread-model classification warns: a record's `ki-initiative`, read as its theme; and, in the record's own territory, a Project note's `ki-initiative:`, read the same way. This section is the one place these rules are defined.

[Back to contents](#contents)

### 4.8 Work-item discipline

Delivery that changes a repository happens under a governing work item, or under the owner's explicit, scoped direct instruction as its only alternative basis.

When an item has verified tasks in another task system, keep their qualified, provider-keyed `ki-task-links` on that item using the [work-item format](standard-work-item-format.md#410-task-links). This is an association record, not a second lifecycle, a live ownership claim, or a central task registry. Write and reconcile it only through the repository's [designated primary checkout](#412-roadmap-write-locus).

Every item conforms to [the work-item format](standard-work-item-format.md), including the final topic-oriented `Discussion` section and the detail required at its current horizon and lifecycle state.

An item begins with a mandatory plain-language Goal, then its outcome evidence, boundary, current context, and enough discussion to preserve decision-useful reasoning.

A record selected for immediate work is made ready to pull: `ki-work plan` writes its `## Pull` section, Approach, Acceptance, Dependencies, Open questions, Repositories and Package, under the work-item format's [detail by stage](standard-work-item-format.md#4134-next-or-now--draft-to-ready), and the section seeds the first change document of the package it is pulled into. A record never carries a plan or tracks progress: the package's change documents hold both.

This adapter owns the concrete local record lifecycle independently of `ki-horizon`; the base selector owns only abstract lifecycle vocabulary:

`triage` → `draft` → `ready` → `in-progress` → `awaiting-review` → `done`, with `cancelled` reachable from any open state.

`triage` is a record not yet taken on, under its Project or theme; `draft` covers adopted work that is captured or actively shaped. The [status and horizon table](#43-status-and-horizon) governs where each state may sit.

The transitions between those states are the moves in [4.5](#45-lifecycle-moves). Cancelling triage intake does not adopt or implement the work. `ki-work recap` and `ki-work next` may identify or recommend eligible pruning, but they never delete a work-item record; `ki-work accept` prunes under [4.10](#410-lifecycle-commit-boundaries), and acceptance still comes to the owner.

`ki-blocks` and `ki-blocked-by` use work-item identifiers, must be reverse-consistent and acyclic, and cannot permit execution while a blocker is not done. Because that check gates execution on the blocker's lifecycle, only genuine build order belongs in the field: declare it when the work cannot be built without something that does not exist yet, and withdraw it once that thing exists. A declaration standing on a related record's approval state, rather than on missing work, makes the audit fail for a reason that is not true and holds executable work behind a review queue.

Recurring-work templates under `ki-work` may spawn linked ordinary work records; their cadence does not create a second delivery lifecycle.

Every process-owned lifecycle or semantic work-item mutation preserves `ki-created-at`, advances `ki-updated-at` monotonically, and refuses to replace a changed source revision. Remote adapters project provider-native timestamps rather than duplicating them into remote bodies. The work-item format owns the precise timestamp contract.

[Back to contents](#contents)

### 4.9 Records and work packages

Roadmap records stay with their code. Each lives in the repository whose code it changes and is closed against that code by the record chain. A roadmap holds high-level, long-lived items: an understanding of what may be needed, which can sit there a long time. When an item is actually taken up, it is pulled into a work package in the Cairn store and only then worked, as change documents with an outline, steps and open questions, under `ki-work-package`'s [three homes](../../ki-work-package/references/standard-work-package.md#three-homes). Everything in hand has a work package, however small, so no record is worked straight from the queue without one.

Work traces back. A work package names the records it was pulled from, so the Wayfinder can follow them, and never holds a record's state. A pulled record is marked in progress and points to its package under the Pull move in [Lifecycle moves](#45-lifecycle-moves): `ki-status: in-progress` at `now`, its `ki-assignee` naming the package as `work/<id>`, which the [assignee lock](standard-work-item-format.md#44-assignee) then keeps fixed while it is in progress; the package's change documents carry its plan. Work started without a record gets one written afterwards in the repository whose code it changes, marked and named in the same way. Every open record names its Project or theme, under the work-item format's [classification](standard-work-item-format.md#46-classification), so the trail runs from the work in hand through its record to its Project or theme; a record need not link back to the idea it came from.

Nothing in a package is set aside: a change is only ever open, done or cancelled, under `ki-work-package`'s [no setting aside](../../ki-work-package/references/standard-work-package.md#no-setting-aside), and a hold on a package moves no work or question onto a roadmap. New prospective work that was never in a package comes onto the roadmap as high-level items, Git keeping the detail. Such an item comes back at `triage`, the shelf, only where it passes the [graduation test](#46-ideas-and-graduation), any keeper adding it there under [Triage](#44-triage); work not yet ready waits in the territory's ideation instead, naming the Project or theme it would serve.

**Held paths.** A path a repository declares held, in `[skills.ki-repo] held_paths` ([held paths](../../../keystone/ki-repo/references/standard-repository.md#415-held-paths)), is never stat'd, listed or opened by a roadmap check: not a held record, ledger, registry note or `ROADMAP.md`, not a link target a record names, and, in the Cairn store the roadmap reads to trace a record to its package, not a package the store holds in its own `.ki.toml`. The checks that would have read held scope report `held, not evaluated`, never clean or not-applicable: a record's holder naming a package the store holds is neither found nor missing. A roadmap with any held path is audited but not conformed. A repository that declares nothing holds nothing.

[Back to contents](#contents)

### 4.10 Lifecycle commit boundaries

Lifecycle states record operational truth; a transition does not create a mandatory standalone Git commit. Commit a status update with the coherent planning, implementation, review, or closure changes it describes. Git history need not contain every intermediate lifecycle state: an item's first committed form may already be `ready` when capture, shaping, and readiness approval form one coherent operation, and implementation may take a committed `ready` item to `awaiting-review` with its delivery changes after passing through `in-progress` operationally. The state that lands must satisfy its own evidence and authority gates.

Pruning is the exception. Repository history must contain the selected item as `done` or `cancelled` in a commit earlier than the commit that deletes it. A prune commit contains only the removal of one or more eligible terminal work records, selected explicitly or due under the standing prune; it does not combine a lifecycle transition, implementation, acceptance, or unrelated change. This preserves an inspectable accepted record before its later cleanup without forcing every earlier transition into a separate commit.

A prune removes only resolved `done` or `cancelled` records: an explicit path or glob, or the standing rule, is the deletion authority and needs no second confirmation, and a record terminal for 7 days with its terminal-state and delivery commits landed on the upstream default branch is pruned without asking the owner, by `ki-work accept`'s [standing prune](../../../keystone/ki-work/references/standard-acceptance.md#443-the-standing-prune). Pruning a terminal record, `done` or `cancelled`, is sanctioned cleanup. Git history is the archive: the parent of the prune commit holds the record, and pruned records are not restored. The prune commit uses one standardised message so every cleanup is recognisable in the log: the subject `chore(roadmap): prune <N> done work record(s)`, singular for one record, and a body with one `- <ID>` line per record in identifier order.

- `ki repo roadmap prune` writes this commit itself by default, staging exactly the deleted record paths and running the repository's hooks. It refuses before deleting anything when the repository is not a Git work tree, already has staged changes, or holds a selected record that is untracked or modified, and a rejected commit restores the deleted records.
- `--dry-run` makes the same selection and checks and reports the records and planned commit without changing anything.
- `--no-commit` only deletes the records and skips those Git checks, so the caller confirms each record's committed `done` state and commits the deletions alone under the same message.

A relative link to a record breaks once that record is pruned. A record links a pruned one only at a commit, in the form `[<ID> (pruned)](…/blob/<last revision>/…)` that `ki link <ID>` prints, and ITEM-7 warns on each relative link whose target is a work record no longer on disc, skipping URLs, commit-pinned ones included.

[Back to contents](#contents)

### 4.11 Number reservation

Number reservation is the other exception, and it orders two commits rather than separating them. Advance the applicable ledger high-water mark and commit that advance on its own, then write the record. The ledger advance may not wait for the record it reserves.

The ordering, not the coupling, is what makes a reservation real. Publishing a record together with its advance is safe against one writer and unsafe against two: two writers that read the same high-water mark both believe they own the next serial, and neither discovers the collision until the second record is written. Re-reading the ledger immediately before publication does not close that window, because the window is between the read and the commit. A committed advance is observable to every other writer at the moment the reservation is taken, which is the earliest point at which it can be observed at all.

The reservation commit contains only the ledger advance. It is not a lifecycle transition and carries no work-item evidence, so it does not weaken the rule that a state which lands must satisfy its own gates. Nothing else reserves a number: a plan, an approval, a warm session, a branch name, or an uncommitted working copy is not a reservation.

[Back to contents](#contents)

### 4.12 Roadmap write locus

A committed advance only reserves a number if every writer commits to the same history. Two isolated checkouts that each commit an advance on their own branch reproduce the collision exactly, one merge later.

Every write under the roadmap directory — capture, shaping, a lifecycle transition, acceptance, or a prune — is therefore serialised through one designated writing checkout per repository, and concurrent writers queue there rather than each holding their own. A run that works in an isolated checkout for delivery does not use it for roadmap records; it takes its number and writes its record in the designated checkout. Where a coordination plane schedules those runs, its own standard names which checkout is designated; this standard requires only that exactly one is.

[Back to contents](#contents)

### 4.13 Conform and educate

`ki repo conform --skill ki-work-roadmap --repo <repo> --dry-run` shows the exact root-orientation replacement.

CONFORM repairs that orientation and creates a missing issue-allocation ledger, `docs/roadmap/_index.md`, only when every canonical item is valid and no old position of the roadmap or its ledger stands.

It never invents an item, changes a horizon, changes lifecycle status, removes authored prose, reallocates an identifier, or edits an item body.

`ki repo educate --skill ki-work-roadmap --repo <repo>` scaffolds the root orientation only when the repository has no roadmap artefacts.

It does not create speculative work-item files.

[Back to contents](#contents)

## 5. Reference

Exact values the rules in section 4 point to.

[Back to contents](#contents)

### 5.1 The roadmap layout

The folder shape [canonical shape](#42-canonical-shape) requires:

```text
ROADMAP.md                              # concise orientation
docs/roadmap/
  _index.md                             # the folder's page and the issue-allocation ledger
  items/
    _index.md                           # the records folder's page, never a record
    <REPO>-<NNN>-<slug>.md              # repository-wide issuing mode
    <REPO>-<AREA>-<NNN>-<slug>.md       # fixed-area issuing mode
  projects/                             # a Capital only: the Project registry
    _index.md
  themes/                               # a Capital only: the theme registry
    _index.md
docs/ideas/                             # a Capital only: the territory's ideas, under Ideas and graduation
  _index.md                             # lists every idea
  <slug>.md                             # one file per idea
```

[Back to contents](#contents)

### 5.2 An example declaration

The declaration of a fixed-area repository, under [canonical shape](#42-canonical-shape):

```toml
[skills.ki-repo]
repo_code = "KI-HARNESS"

[skills.ki-work-roadmap]
components = ["skills", "checker"]

[skills.ki-work-roadmap.areas]
FND = "Foundations and tooling"
GOV = "Governance and operating model"
```

[Back to contents](#contents)
