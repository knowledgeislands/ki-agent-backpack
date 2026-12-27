---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-27T13:09:33Z
ki-status: in force
---

# Knowledge Islands frontmatter standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Authority](#41-authority)
  - [4.2 Universal fields](#42-universal-fields)
  - [4.3 Field names](#43-field-names)
  - [4.4 Note-type taxonomy](#44-note-type-taxonomy)
    - [4.4.1 Admin branch (`admin/`)](#441-admin-branch-admin)
    - [4.4.2 Outbound working area (`-/`)](#442-outbound-working-area--)
    - [4.4.3 Journal branch (`calendar/`)](#443-journal-branch-calendar)
    - [4.4.4 Resources branch (`resources/`)](#444-resources-branch-resources)
    - [4.4.5 Roadmap notes (`docs/roadmap/`)](#445-roadmap-notes-docsroadmap)
    - [4.4.6 Pillars branch (`pillars/`)](#446-pillars-branch-pillars)
  - [4.5 Dependent fields](#45-dependent-fields)

## 1. Introduction

The frontmatter fields of the notes in a Knowledge Islands base: the universal fields, how field names are written, the `ki-note-type` taxonomy that pairs each note type with where it may live, and the fields some note types add. Its refresh is structure · annually. The sources behind these rules are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

The frontmatter of every note in a Knowledge Islands base.

### 2.1 In scope

- The universal fields and which are required.
- How top-level field names are written, and which fields keep an outside tool's name.
- The `ki-note-type` taxonomy, branch by branch, with the skill that defines each note type.
- The dependent fields a note type requires, and the optional fields some note types take.

[Back to contents](#contents)

### 2.2 Out of scope

- The fields of an instrument-specific note type, defined by the skill that introduces it.
- Records delegated to their owning skills under NOTE-1c, such as roadmap records, the Project registry and checkpoints.
- A typed document, whose front matter names the format it follows as `ki-document-type: <word>@<ref>`, such as a design or a presentation: it follows that format, which `ki-authoring`'s [format checks](../../../keystone/ki-authoring/references/standard-formats-format.md#42-front-matter) read.
- What a retired working-area folder holds: [the principal standard](standard-principal.md#42-managed-working-area-folders) warns on the folder, and no note check reads its contents.
- The zone model and routing: [the knowledge-base standard](standard-knowledge-base.md).

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Universal field** | A frontmatter field that applies to every note in a base, such as `ki-note-type`, `ki-updated` or `ki-reviewed`. **Standard:** this one, [4.2](#42-universal-fields) |
| **Stale** | A note whose `ki-reviewed` is absent or earlier than its `ki-updated`. **Standard:** this one, [4.2](#42-universal-fields) |
| **Outside field** | A top-level field an outside tool defines, which keeps that tool's name: `tags`, `aliases`, `cssclasses`, `title` and `date`. **Standard:** this one, [4.3](#43-field-names) |
| **Old form** | A top-level field KI defines written in any shape other than `ki-` kebab case, such as `note_type`, `updated` or `ki-created_at`. **Standard:** this one, [4.3](#43-field-names) |
| **Note type** | A note's sole kind classifier, `ki-note-type`, location-constrained and written `<zone>/<arm>/<leaf>`. **Standard:** this one, [4.4](#44-note-type-taxonomy) |
| **Dependent field** | A field a particular `ki-note-type` requires, defined by the skill that owns that note type. **Standard:** this one, [4.5](#45-dependent-fields) |

[Back to contents](#contents)

## 4. Rules

The authority of the standard, then the universal fields, the field names, the taxonomy and the dependent fields.

### 4.1 Authority

The authoritative definition of frontmatter fields for all notes in a Knowledge Islands base. Any skill that reads or writes KB notes follows this standard. Instrument-specific fields (e.g. `ki-decision-type` for DRs) are defined by the skills that introduce them and documented here only as dependent fields.

[Back to contents](#contents)

### 4.2 Universal fields

| Field | Required (KB repos) | Description |
| --- | --- | --- |
| `ki-note-type` | Yes for KB-owned notes† | The note's **kind** (sole classifier); location-constrained — see taxonomy below |
| `ki-updated` | Recommended | Timestamp of the last substantive change, `YYYY-MM-DDTHH:MM:SSZ` |
| `ki-reviewed` | Recommended | Timestamp of the last human review; a note is **stale** when `ki-reviewed` is absent or earlier than `ki-updated` |
| `ki-created` | Optional | Timestamp set once on creation; never changed |
| `ki-status` | Note-type-specific | Set by the note's `ki-note-type` where it has a lifecycle/state, not universal‡ |
| `tags` | Optional | Topical / temporal / source labels (`topic/*`, `date/*`, `source/*`) — retained, but never the **kind** classifier |
| `ki-author` | Recommended | On an ordinary note, how it was written: `AI-assisted` / `Manual` / `Mixed`. On an [Activity](standard-activities.md#42-frontmatter) or a [Live Artifact](standard-live-artifacts.md#42-frontmatter), the person who authored, adopted or owns it, as their standards set |

† NOTE-1c delegates metadata classification for `docs/roadmap/**`, whose records and registry are [`ki-work-roadmap`](../../../work/ki-work-roadmap/SKILL.md)'s and `ki-work`'s, and old `+/_CHECKPOINTS/<thread>.md` checkpoints to their owning skills. These records still undergo YAML, key-shape, and declared required-field checks. Nested checkpoint paths, including `_RETIRED`, are not delegated.

† (continued) No note check reads a file inside a retired working-area folder directly in `+/` or `-/`, such as `+/_acquired/` in any case, or the old `trades/` area; the folder's own warning covers it. Local session digests under `-/_digests/` remain governed here.

† (continued) A work package lives in the Cairn store, so a package file left directly under `+/_WORK/<id>/`, such as its `_index.md`, `state.md`, `queries.md`, `messages.md` or `decisions.md`, is no longer delegated: NOTE-1c fails it as an earlier copy, out of place, naming the store's `work/<territory>/<id>/`.

† (continued) A typed document, whose front matter names a format at a version as `ki-document-type: <word>@<ref>`, is not a note, wherever it sits: neither NOTE-1c nor a declared `required_frontmatter` applies to it, in the base's own notes and in a declared shared store alike, since its format may allow no other field. `ki-authoring`'s format checks read it under the format it names. A document still naming its format in the old-form `type` is not asked for `ki-note-type` either; the format checks ask it to rename `type` to `ki-document-type`. Only the `<word>@<ref>` form is handed over: a bare kind, such as `ki-document-type: actor`, or any other value leaves the file a note.

‡ Component-specific status values remain under their component owners while KB-wide metadata reconciliation is pending.

**Freshness** is carried by the timestamps, not by `ki-status`: a note is current while `ki-reviewed` is at or after its last `ki-updated`, and goes stale once `ki-updated` moves ahead of `ki-reviewed` (or `ki-reviewed` is absent). `ki-status` is reserved for a `ki-note-type`'s own lifecycle where it has one — for example the [Activity standard](standard-activities.md) uses `active`, `paused` and `retired`.

Every metadata field names its domain: `ki-note-type` classifies notes, and instrument-specific fields such as `ki-decision-type` remain owned by their instrument skill. A generic `type` is an old form of `ki-note-type`.

[Back to contents](#contents)

### 4.3 Field names

Every top-level frontmatter field KI defines is written `ki-` followed by kebab case: `ki-note-type`, `ki-updated`, `ki-retain-until`, `ki-mirror-sha256`. The rule holds for every field, including those a note type or an instrument skill adds.

A field an outside tool defines keeps that tool's name. The outside fields are one tracked list, [`ki-authoring:outside-fields`](../../../keystone/ki-authoring/SKILL.md): `tags`, `aliases`, `cssclasses`, `title` and `date`.

Keys nested inside a field's value take no prefix and keep their names, such as `last_run` in an Activity's `ki-housekeeping` mapping. The checks read only top-level fields.

Any other top-level field is an old form: unprefixed in snake or kebab case (`note_type`, `updated`, `retain_until`) or prefixed then snake (`ki-created_at`). NOTE-1b warns on each, naming its `ki-` kebab form, and no check reads its value. A required field present only in an old form draws that warning, not a missing-field failure.

[Back to contents](#contents)

### 4.4 Note-type taxonomy

`ki-note-type` is a note's sole **kind** classifier — what it _is_, not what it is _about_. `tags` carry the _about_ (topical, temporal, and source labels — `topic/*`, `date/*`, `source/*`) and never classify kind; where a base encoded kind in a `card/*` tag (a Collection Card — a person, organisation, concept, or index note), that `card/*` tag maps to `ki-note-type:`. `ki-note-type` is **location-constrained**: a registry pairs path-patterns with the note types valid at them, so a `ki-note-type` can be checked against — and often inferred from — where the note lives. The relationship is not strictly one-to-one: a note type may be valid at more than one location, and some locations admit more than one note type, so the registry expresses _which note types are valid where_ rather than a single forced mapping. The fixed contract is the **pattern** — `ki-note-type` is declared and location-constrained — not any particular slug or notation; the slug vocabulary below is the current taxonomy and may grow.

The slugs use slash-hierarchical notation: `<zone>/<arm>/<leaf>`. The zone prefix identifies the KI zone; subsequent segments identify the structural role within that zone.

The branches follow, zone by zone.

#### 4.4.1 Admin branch (`admin/`)

| Note type                     | Path context                                              | Defined by            |
| ----------------------------- | --------------------------------------------------------- | --------------------- |
| `admin/zone`                  | `admin/_index.md` (zone folder page)                      | `ki-repo-kb`               |
| `admin/index`                 | Area folder pages (`admin/governance/_index.md`, etc.)    | `ki-repo-kb`               |
| `admin/governance/decision`   | `admin/governance/decisions/*.md`                         | [`ki-decision-records`](../../../authoring/ki-decision-records/SKILL.md) |
| `admin/governance/convention` | `admin/governance/conventions/**/*`                       | TBD                   |
| `admin/governance/policy`     | `admin/governance/policies/**/*`                          | TBD                   |
| `admin/governance/template`   | `admin/governance/Templates/**/*`                         | TBD                   |
| `admin/operations/process`    | `admin/operations/processes/**/*`                         | TBD                   |
| `admin/operations/activity`   | `admin/operations/activities/**/*`                        | `ki-repo-kb`               |
| `admin/operations/skill`      | `admin/operations/Skills/**/*`                            | TBD                   |

`admin/operations/activities/` (or its configured collection) is governed by the [Activity standard](standard-activities.md): Activity notes retain `ki-note-type: admin/operations/activity`, with an optional nested `ki-housekeeping` profile governed by [`ki-work`'s recurring-work standard](../../../keystone/ki-work/references/standard-recurring-work.md). They are canonical notes, not delegated roadmap records. `admin/operations/live-artifacts/` is governed by the [Live Artifact standard](standard-live-artifacts.md); reconciliation of its component-specific and universal metadata remains separate. The remaining `TBD` rows have no governing skill yet.

[Back to contents](#contents)

#### 4.4.2 Outbound working area (`-/`)

Session digests are only valid under `-/`. Files carrying `ki-note-type: session-digest` elsewhere are a ZONE-5 FAIL (see the audit rubric). The former `ki-note-type: handoff` is rejected by NOTE-1c everywhere.

| Note type | Path context | Lifecycle | Defined by |
| --- | --- | --- | --- |
| `session-digest` | `-/_digests/*.md` | Delete after useful content is extracted or routed | `ki-repo-kb` |

[Back to contents](#contents)

#### 4.4.3 Journal branch (`calendar/`)

Time-stamped records in the `journal/` zone; the kind is the temporal grain. Governed by `ki-repo-kb`. The zone was once `Calendar/`, and its note types keep the `calendar/` prefix, which the notes already carry, so the zone's rename changes no `ki-note-type` value.

| Note type          | Path context                                          | Defined by |
| ------------------ | ----------------------------------------------------- | ---------- |
| `calendar/index`   | Year / month folder pages (`journal/<YYYY>/_index.md`, …) | `ki-repo-kb`    |
| `calendar/daily`   | A day note (`journal/<YYYY>/<month>/<YYYY-MM-DD> …`) | `ki-repo-kb`    |
| `calendar/weekly`  | A weekly review                                       | `ki-repo-kb`    |
| `calendar/monthly` | A monthly summary                                     | `ki-repo-kb`    |
| `calendar/meeting` | A meeting note                                        | `ki-repo-kb`    |
| `calendar/session` | An AI-assisted work-session note                      | `ki-repo-kb`    |

[Back to contents](#contents)

#### 4.4.4 Resources branch (`resources/`)

External reference material. The kinds below are the cross-base **core**; a base may declare finer entity kinds (`resources/book`, `resources/location`, …) under its own config. Governed by `ki-repo-kb`.

| Note type           | Path context                          | Defined by |
| ------------------- | ------------------------------------- | ---------- |
| `resources/index`   | Area folder pages (`resources/…/_index.md`) | `ki-repo-kb`    |
| `resources/note`    | A general reference note              | `ki-repo-kb`    |
| `resources/person`  | A person reference                    | `ki-repo-kb`    |
| `resources/org`     | An organisation reference             | `ki-repo-kb`    |
| `resources/concept` | A concept reference                   | `ki-repo-kb`    |

[Back to contents](#contents)

#### 4.4.5 Roadmap notes (`docs/roadmap/`)

The roadmap sits in `docs/roadmap/`, outside the zones. The notes in a Capital's `docs/roadmap/projects/` and `docs/roadmap/themes/` are `ki-work`'s, their folder making each a Project or a theme with no note type required, under its [Project registry standard](../../../keystone/ki-work/references/standard-project-registry.md); the records in `docs/roadmap/items/` carry `ki-work-roadmap`'s metadata.

[Back to contents](#contents)

#### 4.4.6 Pillars branch (`pillars/`)

Canonical internal knowledge. Governed by `ki-repo-kb`.

| Note type       | Path context                        | Defined by |
| --------------- | ----------------------------------- | ---------- |
| `pillars/index` | Pillar and area folder pages (`_index.md`) | `ki-repo-kb`    |
| `pillars/note`  | Canonical knowledge within a Pillar | `ki-repo-kb`    |

[Back to contents](#contents)

### 4.5 Dependent fields

Some `ki-note-type` values require additional fields, defined by the skill that owns that note type:

| `ki-note-type` | Additional required field | Valid values | Defined by |
| --- | --- | --- | --- |
| `admin/governance/decision` | `ki-decision-type` | nine decision domains‡ | `ki-decision-records` |
| `calendar/daily` | `ki-day-type` | work-day / weekend / bank-holiday / annual-leave (open enumeration) | `ki-repo-kb` |
| _adapter-owned_ | Roadmap dependent fields | adapter-defined | `ki-work-roadmap` |

‡ strategy, product, architecture, data, security, operations, governance, research, knowledge.

`ki-day-type` is set as follows, the first match winning:

1. Saturday or Sunday is `weekend`.
2. A date on the base's bank-holiday list, if it keeps one, is `bank-holiday`.
3. A date on its leave list, if it keeps one, is `annual-leave`.
4. Otherwise, `work-day`.

A base need not keep either list; one it keeps it names, as journal notes or as a calendar source [`ki-calendars`](../../ki-calendars/SKILL.md) declares. Scheduling needs neither: a recurring job, such as Tending, whose day is missed runs on the next available day.

Some note types also take optional fields, which a note carries only when it has the value:

| Field | Optional on | Value | Defined by |
| --- | --- | --- | --- |
| `ki-creator` | `resources/note` | The work's author, poet or maker | `ki-repo-kb` |
| `ki-url` | `pillars/note`, `resources/note`, `resources/org`, `resources/concept` | The subject's web address | `ki-repo-kb` |
| `ki-dob` | `pillars/note`, `resources/person` | A person's date of birth, `YYYY-MM-DD` | `ki-repo-kb` |
| `ki-relationship` | `pillars/note`, `resources/person` | The person's relationship to the island | `ki-repo-kb` |
| `ki-email` | `pillars/note`, `resources/person` | The person's email address | `ki-repo-kb` |
| `ki-phone` | `pillars/note`, `resources/person` | The person's phone number | `ki-repo-kb` |
| `ki-location` | `pillars/note`, `resources/note`, `resources/person`, `resources/org` | Where the person, organisation or place is | `ki-repo-kb` |
| `ki-rating` | `resources/note` | A free-text score with its scale, such as `7.0/10 IMDb` | `ki-repo-kb` |

[Back to contents](#contents)
