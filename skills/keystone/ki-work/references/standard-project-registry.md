---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-02T07:57:12Z
ki-status: in force
---

# Project registry standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Location](#41-location)
  - [4.2 Project note](#42-project-note)
  - [4.3 Idea-stage Project](#43-idea-stage-project)
  - [4.4 Paused Project](#44-paused-project)
  - [4.5 Close-out assessment](#45-close-out-assessment)
  - [4.6 Theme page](#46-theme-page)
  - [4.7 Attributes by level](#47-attributes-by-level)
  - [4.8 Rooting](#48-rooting)
  - [4.9 Links point upwards](#49-links-point-upwards)
  - [4.10 Index notes](#410-index-notes)
  - [4.11 Cross-territory references](#411-cross-territory-references)
  - [4.12 Membership and authority](#412-membership-and-authority)
  - [4.13 Tolerance window](#413-tolerance-window)
  - [4.14 Validation](#414-validation)

## 1. Introduction

This standard defines the portable shape of a territory's Project and theme registry, under the work model that [GDR-KI-PRINCIPAL-009](https://github.com/knowledgeislands/ki-principal/blob/main/Admin/Governance/Decisions/GDR-KI-PRINCIPAL-009-the-work-model.md) decides and the [Work Process](https://github.com/knowledgeislands/ki-principal/blob/main/Pillars/Philosophy/Model/Processes/Work%20Process/Work%20Process.md) note describes. A territory's Capital owns the registry instance; this harness owns only its schema. Discovering which checkout holds the registry is a runtime concern of the `ki` registry and the checker, not part of a work record.

"Project" here names a registry entry. The repository shape declared by `repo_type = "project"` is a "project repository"; the two never share a namespace.

The sources behind these rules are in the [sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

A territory's Project and theme registry.

### 2.1 In scope

- Where the registry lives, and its index notes.
- The Project note, its idea stage, its pause and its close-out assessment.
- The theme page.
- The attributes each level carries.
- Rooting, upward links and cross-territory references.
- Membership and authority, the tolerance window and validation.

[Back to contents](#contents)

### 2.2 Out of scope

- The registry instance: each territory's Capital owns it.
- Work records' own fields and lifecycle: `ki-work-roadmap`.
- Work packages and the state of work: `ki-work-package`.
- Keeping ideas before they become outline Projects: the estate Harbour (cairn.harbour) and each Capital's Harbour area, `+/_HARBOUR/`.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Project** | A finite outcome with a lead, a target and a lifecycle: a registry entry, never a project repository. **Standard:** this one, [4.2](#42-project-note) |
| **Idea-stage Project** | A `planned` Project whose outcome is a decision its lead takes, holding ideas before delivery is committed. **Standard:** this one, [4.3](#43-idea-stage-project) |
| **Outline Project** | A `planned` Project with a delivery outcome, holding a high-level outline and no roadmap yet: a territory's Initiative stage. **Standard:** this one, [4.2](#42-project-note) |
| **Full Project** | An `active` Project with its roadmap, its records in the Capital and member repositories each naming it. **Standard:** this one, [4.2](#42-project-note) |
| **Theme** | A label with its own page, not a level: it holds no work and has no holder. **Standard:** this one, [4.6](#46-theme-page) |
| **Close-out assessment** | A Project's plain statement, once its records have finished, of what was delivered against its outcome and what follow-up is needed. **Standard:** this one, [4.5](#45-close-out-assessment) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 Location

The registry lives in the territory Capital's Knowledge Base in two sibling folders:

```text
Streams/Projects/
  Projects.md          # index note for the folder
  <slug>.md            # one flat Project note per Project
Streams/Themes/
  Themes.md            # index note for the folder
  <slug>.md            # one theme page per theme
```

A work record's `ki-project` value is a Project slug, so it resolves to `Streams/Projects/<slug>.md`; a `ki-theme` value resolves to `Streams/Themes/<slug>.md`. Every registry note is flat: no folder note, and no `design/` folder anywhere under `Streams/`. A [`ki-work design`](mode-design.md) design is a change document in its work's package, `work/<territory>/<id>/` in the Cairn store. Slugs are lowercase kebab-case and scoped to the territory: each territory keeps its own registry and its own slugs. A record in another territory names an entry with a [cross-territory reference](#411-cross-territory-references).

[Back to contents](#contents)

### 4.2 Project note

A Project is a finite outcome with a lead, a target, and a lifecycle. Its note carries this frontmatter:

```yaml
---
ki-note-type: streams/project
ki-slug: baseline-rollout
title: Baseline rollout
ki-outcome: One sentence stating the finite outcome and its test.
ki-theme: platform-foundations
ki-lifecycle: active
ki-lead: Kris Brown
ki-target: 2026-12-31
---
```

- `ki-slug` matches the filename and never changes. It is never `regular` or `sop`, the second id segments the `ki-coordination` [Work naming](../../../work/ki-coordination/references/standard-opening.md#42-work-naming) reserves for regular work and secondary States of play.
- `ki-outcome` is one sentence naming the finite outcome.
- `ki-theme`, when present, is the slug of the theme the Project carries. A theme is a label: a Project may carry none, and relabelling it renames nothing, because no identifier carries a theme.
- `ki-lifecycle` is `planned`, `active`, `paused`, `completed`, or `cancelled`. A `planned` Project with a delivery outcome is an **outline Project**, holding a high-level outline and no roadmap yet; it becomes a **full Project**, `active`, as its roadmap fills. A `planned` Project whose `ki-outcome` is a decision is an [idea-stage Project](#43-idea-stage-project); a `paused` one states its [release condition](#44-paused-project). Completing or cancelling a Project is an accountable human decision taken after its [close-out assessment](#45-close-out-assessment); it is never inferred from its records' status.
- `ki-lead` names the accountable person.
- `ki-target` is an ISO date, or `null` when none is set.

A registry note is a Knowledge Base note, so every top-level field KI defines is `ki-` and kebab case, `title` keeping its name as a field an outside tool defines, on the one tracked list `ki-authoring:outside-fields`. A Project note or theme page whose top-level front matter carries an old form, such as `note_type` or `slug`, warns under PROJ-6 and is not read.

The body carries only two sections, in order:

- `## Outcome` expands the finite outcome and its test.
- `## Notes` holds ideas and context: untracked ideas under the [graduation test](../../../work/ki-work-roadmap/references/standard-repository-roadmaps.md#46-ideas-and-graduation), boundaries, and links to the Project's Decision Records or other durable knowledge.

The note tracks state with `ki-lifecycle` alone. It carries no dated `## Update`, health or status section and lists no work records; status lives only in each record, and the state of the Project work lives in its work file under [`ki-work-package`](../../../work/ki-work-package/SKILL.md).

[Back to contents](#contents)

### 4.3 Idea-stage Project

An idea-stage Project holds ideas, philosophies and approaches that are worth keeping before anyone is ready to commit to delivering them. It is an ordinary Project at its earliest stage, not a separate kind, so it takes no type field: inception is the idea-stage pattern, never a new kind of Project. It is a planned Project whose Outcome is a decision, with its ideas in Notes, no records and no Project work, at most one per theme and three across the territory.

- `ki-lifecycle` is `planned`.
- `ki-outcome` is a decision its lead takes. It opens with the lead's name, or their first name, followed by "decides", as in "Kris decides whether Delta earns a bounded trial ...", and its test is that the decision is taken and routed to its durable owner. This form is what marks the stage: a `planned` Project with a delivery outcome is an [outline Project](#42-project-note), delivery not yet started.
- `## Notes` holds the ideas. Captures that name the Project fold back into its Notes.
- No work record names it, and no Project work runs for it.
- A territory holds at most one idea-stage Project per theme and three in all, and the territory work reviews them at each mark. A further one waits until another graduates or folds, or its lead lifts the cap.

It leaves the stage in one of two ways. It **graduates** when its lead takes the decision and delivery follows: `ki-lifecycle` becomes `active`, `ki-outcome` is rewritten as a finite delivery outcome, and records may then name it. It **folds** when no delivery follows: it gets its [close-out assessment](#45-close-out-assessment), saying where the decision and any surviving ideas now live, and its lead cancels or completes it. A settled slice may leave before the whole does, by the [quotation rule](../../../work/ki-work-roadmap/references/standard-repository-roadmaps.md#46-ideas-and-graduation).

[Back to contents](#contents)

### 4.4 Paused Project

A `paused` Project says why it waits and until when. Its `## Notes` opens with one line giving its release condition and a review date; the territory work under [`ki-coordination`](../../../work/ki-coordination/SKILL.md) reviews it at its first mark after that date. The line is prose, and the note gains no frontmatter.

[Back to contents](#contents)

### 4.5 Close-out assessment

A Project outlives its records. When its records have all finished it does not close: its lead, or an agent for the lead, writes a close-out assessment under a `### Close-out assessment` heading in `## Notes`. The assessment states, in a few plain sentences, what was delivered against the Outcome, what was not, and whether follow-up or remedial work is needed. Any such work is captured as `triage` records in the owning repositories. A captured record that still serves the Outcome names the Project, which then stays open until that work finishes; other work names the Project or theme it serves. Only then does the lead decide to complete or cancel the Project.

The assessment names no work-record identifiers, because links point upwards. It states the current position, so a later assessment replaces an earlier one. A Project cancelled before delivery begins gets the same assessment, saying what is left undone and where any surviving need now lives.

Recurring work never closes and never waits for an assessment: its home is the territory's regular work, which never finishes, or the Project whose own checks it is.

[Back to contents](#contents)

### 4.6 Theme page

A theme is a label, not a level: regular work, Project work or an ad hoc piece of work may carry one, and it holds no work, has no holder and no session. Each theme has its own page, with frontmatter the checker reads:

```yaml
---
ki-note-type: streams/theme
ki-slug: platform-foundations
title: Platform foundations
ki-direction: One sentence stating the theme's general direction.
---
```

- `ki-slug` matches the filename and never changes.
- `ki-direction` is one sentence naming the theme's general direction.

A theme page takes the same field names as a Project note: `ki-` and kebab case, `title` keeping its name, and a page on old forms warns under PROJ-6 and is not read.

The body carries only two sections, in order:

- `## Direction` says why it is a theme, what matters about it, its general direction and the guidance common to the work under it.
- `## Notes` holds ideas and context.

A theme page lists neither its Projects nor its records, Activities or housekeeping templates, and carries no lifecycle, lead, dated review or status section.

Upkeep and other work that never finishes has no Project. Its records may name a `ki-theme` directly, usually with `ki-purpose: upkeep`, and recurring runs inherit any theme from their template or Activity.

A Project or theme shaped through [`ki-work design`](mode-design.md) links any resulting Decision Record once the design is consolidated. The note never copies the brief, reviews, report or decisions, and never points into a work package.

[Back to contents](#contents)

### 4.7 Attributes by level

Each level carries the attributes it needs and no more. The comparable attribute at each level is:

| | Theme | Project | Work record | Activity |
| --- | --- | --- | --- | --- |
| What it is | A label with its own page | A finite outcome | One unit of accepted work in one repository | A recurring obligation |
| Lifecycle | None | `ki-lifecycle`: `planned`, `active`, `paused`, `completed`, `cancelled` | `ki-status`: `triage` to `done` or `cancelled` | `ki-status`: `active`, `paused`, `retired` |
| Type | None | None | `ki-kind` and optional `ki-purpose` | `ki-realization`, how it runs |
| Idea stage | Ideas in its `## Notes` when no Project fits | An [idea-stage Project](#43-idea-stage-project) | None: an idea becomes a record only through the [graduation test](../../../work/ki-work-roadmap/references/standard-repository-roadmaps.md#46-ideas-and-graduation) | None |
| Priority signal | None | None | `ki-horizon` for when and `ki-priority` for how important | None |
| Size | None | None | `ki-size`, the relative end-to-end effort, guiding a split | None |
| Owner and parent | No holder; a label | `ki-lead`; an optional `ki-theme` | Its owning repository; one `ki-project`, which gives its theme, or for projectless work an optional `ki-theme` | Its owning base; regular work or a Project, with an optional `ki-theme` |

Projects and themes take no type field, and `ki-kind` and `ki-purpose` are record classification only. Only a work record carries `ki-priority` and `ki-size`, under the [work-item format](../../../work/ki-work-roadmap/references/standard-work-item-format.md#43-priority-and-size); the order of Projects is a judgement the territory work makes, never a stored value. A record's `ki-horizon` says when, and its `ki-priority` says how important. The [work-item format](../../../work/ki-work-roadmap/references/standard-work-item-format.md) owns the record fields and `ki-repo-kb`'s [Activity standard](../../../repository/ki-repo-kb/references/standard-activities.md) the Activity fields.

[Back to contents](#contents)

### 4.8 Rooting

Rooting decides where a new idea, philosophy or piece of work lives: first its territory and its route, then its Project or theme. It covers ideas, philosophies and approaches still under discussion as well as committed work.

Work moves through four stages at three scopes, as the owner set on 1 December 2026. The stages are **Ideation**, ideas waiting in the estate Harbour or a Capital's Harbour area, `+/_HARBOUR/`; **Initiative**, an outline Project; **Project**, a full Project with its roadmap; and **Work**, what is in hand, in work packages under [`ki-work-package`](../../../work/ki-work-package/SKILL.md). The scopes are **estate-wide**, the Harbour and the Cairn store; the **territory**, held in its Capital, the principal repository; and the **member repository**, keeping roadmap records under the territory's Projects. Estate-wide work has no Initiative or Project stage: it goes straight from the Harbour to the store's packages.

- **Two routes out of the estate Harbour.** Harbour's keeper keeps the estate Harbour (cairn.harbour) for every territory and proposes the route for each idea ready to leave it; the owner confirms. An idea rooted in one territory goes into that Capital's Harbour area, kept by the territory's leader, and becomes an outline Project there when it is ready. An idea that spans territories goes straight from the estate Harbour to an outline Project in each territory it touches. In either route the territory's governor creates the outline Project. Work that arises in a piece of work is rooted at that work's mark: the owner confirms the owning territory and the nearest Project or theme on that work's proposal, and an idea that arises there goes to the estate Harbour.
- **The owning territory** is the one whose Capital must accept it. The model and method root in Knowledge Islands, and the owner's own life and machine bindings root in Personal.
- **Outline and full Projects.** An idea, philosophy or approach not yet committed to becomes, once it leaves Ideation, an [outline Project](#42-project-note) in the Capital's `Streams/Projects/`, under [Location](#41-location), its note starting as a high-level outline in its `## Outcome` and `## Notes`. It becomes a full Project, `active`, as its roadmap fills, every record naming it under the work-item format's [classification](../../../work/ki-work-roadmap/references/standard-work-item-format.md#46-classification). There is no separate concepts note. Work not yet ready is held as an `Idea:` bullet in the `## Notes` of the nearest Project note or theme page, or in an [idea-stage Project](#43-idea-stage-project) when a decision must come first.
- **One home, never a mirror.** Another territory that must act gets one handoff, a message along the work tree under `ki-coordination`; otherwise it gets at most a one-line link to the owning home.
- **Graduation is slice by slice.** What settles leaves its idea home by the [quotation rule](../../../work/ki-work-roadmap/references/standard-repository-roadmaps.md#46-ideas-and-graduation), so the ideation behind it can carry on.

[Back to contents](#contents)

### 4.9 Links point upwards

A work record names its Project or theme, a Project names its theme, and a work file names its Project. No link points down: a Project note names no work record or work package, and a theme page names no Project or record. `ki` views derive the downward lists from the upward links, so the registry never holds a second copy of membership or status. `ki-repo-kb`'s Streams checks fail a registry note that names a work-record identifier or carries an `## Update` section; Decision Record identifiers are not work records.

[Back to contents](#contents)

### 4.10 Index notes

`Projects.md` and `Themes.md` are the folders' index notes and own no slugs of their own. Under the knowledge-base index-note rule each describes every child note in a line, by what the Project or theme is for; neither lists records nor restates status.

[Back to contents](#contents)

### 4.11 Cross-territory references

A record may serve a Project or theme owned by another territory. It then qualifies the value as `<territory>/<slug>`:

```yaml
ki-project: ki/agent-host
ki-theme: ki/rig
```

- `<territory>` is the handle defined by `ki-repo`: the Capital's explicit `territory_prefix`, or its local registry key when the prefix is absent. This is the same handle used by `-t, --territory`; registered Capital keys retain their separate role as local identity metadata. Resolve exactly one registered Capital and reject duplicate handles or prefix/fallback collisions rather than guessing.
- The named checkout must declare itself a Capital: its `ki-repo` `repository` equals its `capital`.
- An unqualified slug always means the repository's own Capital territory, so existing values keep their meaning.
- A qualified value resolves against the named territory's `Streams/Projects/` or `Streams/Themes/`; a Project's registered theme belongs to the Project's territory.

A territory missing from the local registry, a checkout that is not a Capital, or an unknown slug is a warning, never a failure. Resolution is local and read-only. A qualified reference is classification only: the referenced territory gains no plan, priority, or acceptance authority over the record.

[Back to contents](#contents)

### 4.12 Membership and authority

Membership is classification, not authority. A Project may count records from any repository in the territory, and tagging another repository's record with a Project never transfers its plan, priority, or acceptance; the owning repository decides whether its record joins.

[Back to contents](#contents)

### 4.13 Tolerance window

The thread-model registry stays readable, with a warning on each shape, until a later phase of the migration closes the window that [KI-HARNESS-GOV-210 (pruned)](https://github.com/knowledgeislands/ki-agent-backpack/blob/08468196/docs/roadmap/KI-HARNESS-GOV-210-work-model-write-in.md) opens:

- `Streams/Initiatives/<slug>.md`, read as the theme page of the same slug, and its `Initiatives.md` index;
- a Project folder note, `Streams/Projects/<slug>/<slug>.md`, read as the flat note;
- a Project note's `ki-initiative:`, read as its `ki-theme:`;
- a record's `ki-initiative`, read as its `ki-theme`.

The `Streams/Initiatives/` and `ki-initiative:` warnings become failures on 7 November 2026, or earlier once a scan finds no residue. The Project-folder tolerance is unchanged.

A `design/` folder under `Streams/` is not tolerated: `ki-repo-kb`'s Streams checks fail it, and its papers move into a change document in the work's package.

[Back to contents](#contents)

### 4.14 Validation

The roadmap checker resolves `ki-project` slugs against `Streams/Projects/` and `ki-theme` slugs against `Streams/Themes/` of the referenced territory when it can find the registry, reading the [tolerated](#413-tolerance-window) thread-model shapes with a warning. An unknown slug, or an unavailable registry, is a warning and never a failure or a silent ungrouping. A record naming both a `ki-project` and a `ki-theme` fails only when the registry gives that Project a different theme, including the same slug in a different territory. On the Capital, this skill's PROJ family checks the registry, as `ki-repo-kb-streams` did until it was folded in. PROJ-1 counts each Project's open records, those not `done` or `cancelled`, across the Capital and every checkout in the local ki registry: a bare `ki-project` slug counts from the Capital's members, and a `<territory>/<slug>` value counts from anywhere, whether it names the Capital's territory prefix or its registry key. It warns on an `active` or `paused` Project with no open record and no [close-out assessment](#45-close-out-assessment), and on a `completed` or `cancelled` Project with none; an assessed Project with no open record is reported as awaiting its lead's close decision. Without a readable registry, records outside the Capital are invisible, so a Project with no open record is reported only for information, and a `planned` Project is not assessed. PROJ-2 recognises an [idea-stage Project](#43-idea-stage-project) as a `planned` Project whose `ki-outcome` opens with its lead's name, or their first name, followed by "decides", and warns when an open record names one, when a theme has more than one, or when the territory has more than three. PROJ-3 warns on an [outline Project](#42-project-note) that a record past `triage` names, counted the same way, and conform moves its `ki-lifecycle` to `active`; without a readable registry it counts only the Capital's own records. PROJ-4 and PROJ-5 are judgement items: the territory's governor creating each outline Project, and the [two routes out of the estate Harbour](#48-rooting). PROJ-6 warns on a Project note or theme page whose top-level front matter carries an old form, such as `note_type` or `slug`, and the note is not read. A base that is not a Capital has none of these checks. A legacy `Streams/Projects/Initiatives.md` index stays readable with a warning during the [migration tolerance window](../../../work/ki-work-roadmap/references/standard-repository-roadmaps.md#47-migration-tolerance).

Views group by Project and theme without copying record lists into a second status source. Status lives in the records and each Project note's `ki-lifecycle`; the state of each piece of work lives in its work file, which `ki-work-package` owns.

[Back to contents](#contents)
