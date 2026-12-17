---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-05T09:01:30Z
ki-version: 0.x.x
ki-status: in force
---

# Record format

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Front matter](#41-front-matter)
  - [4.2 Review](#42-review)
  - [4.3 A batch record](#43-a-batch-record)
  - [4.4 A consolidated review](#44-a-consolidated-review)
  - [4.5 A theme record](#45-a-theme-record)
  - [4.6 Links](#46-links)
  - [4.7 Naming and shape](#47-naming-and-shape)
  - [4.8 Validation](#48-validation)
- [5. Reference](#5-reference)
  - [5.1 A record's front matter](#51-a-records-front-matter)
  - [5.2 Example ids and names](#52-example-ids-and-names)

## 1. Introduction

A record is the report of work that has landed, written by the session that did it, for the owner to review afterwards. Every record belongs to one theme: one of the few broad subjects a store keeps its records under.

A store keeps its records in one of two ways. A store that lists its themes keeps one theme record for each. That record says what stands on the theme today and what has landed since the owner last approved it, and it takes each piece of work in the same commit as the work; such a store writes no dated records. A store with no themes writes a dated record for each batch of work instead, later consolidated or pruned. Either way the owner reviews the records under the rules in [4.2](#42-review).

A record follows the [format format](standard-formats-format.md). The sources behind these rules are in [the sources file](sources.md).

The rules were set in the Cairn apex's [change 20, the record](https://github.com/krisb/ki-cairn-store/blob/7fb6be3/work/cairn/cairn.summit/20-learnings.change.md#42-the-record), its [decisions](https://github.com/krisb/ki-cairn-store/blob/635fcb2/work/cairn/cairn.summit/20-learnings.change.md#45-decided), [change 11](https://github.com/krisb/ki-cairn-store/blob/4bc5285/work/cairn/cairn.summit/11-keystone-guild.change.md#45-decided) and the Cairn store contract's [Records section](https://github.com/krisb/ki-cairn-store/blob/2eabbb0/STORE.md#records).

[Back to contents](#contents)

## 2. Scope

The format of a theme record, of a batch record and of a consolidated review, each of which is a record.

### 2.1 In scope

- A record's front matter, its theme, its `ki-review` values and what each asks of whom.
- The sections of a theme record, of a batch record and of a consolidated review, which a store keeps, and how records are consolidated.
- How a record links, how it is named, and what a validator checks beyond the format format.

[Back to contents](#contents)

### 2.2 Out of scope

- What every type of document shares: the [format format](standard-formats-format.md).
- Landing, then review, and when a batch of work is significant enough for a record: [`ki-coordination`](../../../work/ki-coordination/SKILL.md) and [`ki-delegation`](../../../agentic-ecosystems/ki-delegation/SKILL.md).
- Which themes there are: whoever keeps the records keeps the list, as the Cairn store's contract does.
- How long an approved dated record is kept, and who prunes it: whoever keeps the records says.
- The decisions a batch took and its open points: they stay in the change documents a record links.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Batch of work** | A significant piece of work taken through to where it lands, one thing or twenty: the unit a record reports. **Standard:** this one, [4.3](#43-a-batch-record) |
| **Record** | A file reporting landed work for the owner to review: a theme record, or a dated record. **Standard:** this one, [1](#1-introduction) |
| **Dated record** | A record named by the time its batch landed: a batch record, or a consolidated review, kept only by a store with no themes. **Standard:** this one, [4.7](#47-naming-and-shape) |
| **Consolidated review** | A record that takes the place of several records on one topic, saying what stands today. **Standard:** this one, [4.4](#44-a-consolidated-review) |
| **Theme** | One of the few broad subjects the records are kept under, each a lower-case word with a phrase for a title, from the list whoever keeps the records keeps. **Standard:** this one, [4.1](#41-front-matter) |
| **Themed store** | A store that lists its themes, as its contract does; it keeps a theme record for each and no dated records. **Standard:** this one, [4.5](#45-a-theme-record) |
| **Theme record** | A theme's one record: what stands today, what has landed since the owner last approved it, what is left open, and a pointer to its history in Git. **Standard:** this one, [4.5](#45-a-theme-record) |
| **Writer** | The session that did the work and wrote the record, which keeps its `ki-review` field; the Cairn app calls it the record's owner. **Standard:** this one, [4.2](#42-review) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 Front matter

A record's front matter has the fields below; [5.1](#51-a-records-front-matter) shows the block written out, and [5.2](#52-example-ids-and-names) gives example ids and names.

- **`ki-id` opens and `ki-document-type` follows,** as every resource opens with its typed id: `record:` and the file's name without `.md`. A reference to a record uses this id.
- **`ki-document-type`** names the kind of document the file is, `record`, and, since that kind has a format standard, adds `@` and the version of this format the record follows. As for every document, a reader takes the part before `@` as the kind, so a record's `ki-document-type` is the same field as a resource's.
- **`ki-revised`** means what it means on every KI document, as the [format format](standard-formats-format.md#42-front-matter) sets: the time the file was last written, its last change of substance. On a dated record it is therefore when the record was written, at or after its `ki-at`, and never taken to equal it. Setting `ki-review` or `ki-theme` is not a change of substance.
- **`ki-at`** is when the batch landed, in UTC to the second, the same time as the file name's; for a consolidated review, when it was consolidated. It stays there when the record is written or changed later; `ki-revised` moves instead. A theme record carries none: its `ki-revised` says when it last changed.
- **`title`** says what the batch was for in a few words, and is the record's H1; it is the one field meant for other tools, so it keeps its name. A theme record's title is its theme's phrase, as the list of themes gives it.
- **`ki-theme`** names the record's one theme, a word from the list of themes: for a theme record, its own, which is also its file's name; for a dated record, the theme its batch served most. Work that served two themes goes under the one its owner would look under first, and the other's theme record may still say what it changed.
- **`ki-packages`** lists the ids of the packages the batch served; a consolidated review lists every package its records served, and a theme record every package its theme's work served.
- **`ki-review`** takes one of the two values in [4.2](#42-review).
- **Older records** name `ki-document-type: record`, with no version, and may lack `ki-id` and `ki-revised`. They are read as they are written, and each comes into line when it is next changed or consolidated. A field in an old form, unprefixed or not in kebab case, is not read: the [format format](standard-formats-format.md#42-front-matter)'s check warns on it.

[Back to contents](#contents)

### 4.2 Review

The owner reviews a whole record, one at a time, and the record's `ki-review` field says where that review stands:

| Value | Meaning |
| --- | --- |
| `awaiting` | Written and not yet reviewed, or changed in substance since it was approved. Every record is written with it. |
| `approved` | Reviewed. Set when the owner approves the record, as it stands or with changes. |

These are the [review standard](standard-review.md)'s two outcomes for a record, Approve and Accept with changes, and any findings on a record take that standard's shape. **A record accepted with changes is set to `approved` at once,** and its note becomes new work in a change document. The note is that work and is kept nowhere else, never in the record: a record has nothing for the owner to do but review it, so changes ask for work, not for the record to be rewritten. The owner reviews records in the Wayfinder, and that is the review: no session walks the owner through the records at its start.

**An approval covers the version the owner saw.** A change of substance to an approved record, which moves its `ki-revised`, sets its `ki-review` back to `awaiting` in the same commit, and the owner reviews what changed since the version approved, which Git keeps and the Wayfinder shows. A theme record changes as its theme's work lands, so it goes back to `awaiting` each time, under [4.5](#45-a-theme-record); a dated record seldom changes once written.

[Back to contents](#contents)

### 4.3 A batch record

A store with no themes writes a batch record for each batch of work that lands. A themed store writes none: the work goes into its theme record's New since section in the same commit as the work, under [4.5](#45-a-theme-record).

1. **Sections:** **Purpose**, what the work is for, in a few sentences; **Goals**, what the batch aimed at, each with where it got to; **What changed**, each entry marked **Notable** or Minor and one or two sentences on what is now different; and **Lessons**, what the batch taught that the next one should know, one line each, or None.
2. **Purpose first, not a digest:** a record says what the work is for and how far each goal got. What changed is said from the owner's side, as release notes for users are, never as a developer's changelog.
3. **Goals, what changed and lessons only:** a record asks the owner for nothing, and an entry ends at the fact; a lesson says what was learnt, and the rule it may lead to goes to its owner, not into the record. What comes next belongs in the change documents' open points or the roadmaps.
4. **One record for each batch that lands,** not one a day; a session spent deciding writes none, since its decisions are in the change documents.
5. **Or the review's shape:** a record of a single batch may instead take a consolidated review's shape, as in [4.4](#44-a-consolidated-review), its opening line saying what the batch was for in place of the records it replaces.
6. **The records are the change log:** for the work a store tracks, the change log is, in a themed store, its theme records' New since sections plus Git, and in a store with no themes, its batch records through their What changed; it is read where the owner reads the records, and no package, meeting or store keeps a change log of its own. A code repository's `CHANGELOG.md` stays the release log of what that repository ships, and a record that lands such a release links to its entry rather than repeating it.

[Back to contents](#contents)

### 4.4 A consolidated review

In a store with no themes, several records on one topic may be consolidated into one review, so that what stands today is read in one place, compiled as a block and said in terms of its outputs, not its commits. A review has three parts:

1. **An opening line** under the H1 names the records the review takes the place of, each linked at its last revision.
2. **What stands today:** the full account of the topic as it now stands, in prose by area and in no time order, with `cairn://` links into the app that shows it where they help. Anything the records reported that is no longer true is folded into its area as no longer so, and only where it matters.
3. **Left open:** what is still to settle on the topic. A review may carry it, and so may a batch record in its shape, where a batch record in the sections of [4.3](#43-a-batch-record) may not, because it is read as the topic's current account.

A review carries no commit lists, no account of each original batch and no history of how the topic got where it stands: the linked originals and Git history keep those. **The originals are removed in the same commit** as the review is added. A review is itself a record: it carries the front matter above, starts at `ki-review: awaiting`, and may later be consolidated again.

[Back to contents](#contents)

### 4.5 A theme record

A themed store, one that lists its themes, as its contract does, keeps one theme record for each theme: the theme's one account, and the only place its landed work is recorded.

1. **Four sections.** An opening line under the H1 says what the theme covers. Then, in this order:
   - **What stands today:** the theme's current understanding, short and in plain language, by area and in no time order, as [4.4](#44-a-consolidated-review) sets it out.
   - **New since `<owner>` last approved:** everything landed since the owner's last approval, grouped by topic rather than by batch, a few lines each, said from the owner's side and linking to the change document or commit for depth. The heading names the owner as the store names them, by name or by role, as in New since the owner last approved. When nothing has landed since, it says so in one line.
   - **Left open:** what is still to settle on the theme.
   - **History:** a pointer to Git, not a list: this file's commits and, where dated records were folded in, the record folder pinned at the commit before they were removed.
2. **Written with the work.** A session whose work lands on a theme adds it to that theme's New since in the same commit as the work, brings Left open into step, and sets the record to `ki-review: awaiting`. No dated record is written.
3. **Folded in on approval.** The record stays `awaiting` while New since holds anything the owner has not approved. Once the owner approves it, as it stands or with changes, the next writer folds New since into What stands today, saying what is now so rather than what changed, and starts New since afresh. The fold is part of the approval, so the record stays `approved` until new work sets it back to `awaiting`.
4. **Never replaced:** a theme record is not consolidated or pruned, and Git keeps its earlier versions.

[Back to contents](#contents)

### 4.6 Links

- **Ids, file names and commits go only in links,** never as bare text in prose.
- **Links last:** they go to what has landed, never to a pull request or a branch that will go. A link within the store is relative and never leaves its root; a link to another repository is its web address on the default branch, or pinned at a commit where the target will be removed, as an original record linked from a review is.

[Back to contents](#contents)

### 4.7 Naming and shape

- **A theme record is named by its theme:** `<theme>.md`, in a `record/` folder at the top of the store.
- **A dated record, in a store with no themes, is named by time and slug:** `<YYYYMMDD>T<HHMM>Z-<slug>.md`, in the same folder. The time is when the batch landed, in UTC in ISO 8601's basic format, because a colon cannot go in a file name on Windows or OneDrive; the slug is five words at most, saying what the batch was for, and a consolidated review's opens `review-`. The name differs from both of the format format's patterns, since the folder names the type and a name that starts with its time sorts records in the order they landed.
- **No Contents, numbering or Back to contents:** a record replaces the format format's [shape](standard-formats-format.md#44-shape) with its H1 and the sections above, as `##` headings in that order, since it is short and read whole.

[Back to contents](#contents)

### 4.8 Validation

Beyond the format format's checks, as this standard replaces them, a validator checks:

1. **Front matter:**
   - `ki-id` is `record:` and the file's name, `ki-revised` is present, `ki-theme` is a lower-case word, `ki-packages` is a list, and `ki-review` is `awaiting` or `approved`;
   - a dated record's `ki-at` matches the file name's time and its `ki-revised` is at or after its `ki-at`;
   - a theme record's `ki-theme` is its file's name.
2. **Sections:** a batch record has Purpose, Goals, What changed and Lessons, in order, or a consolidated review's sections, and no other section, a batch record following an earlier version of this format passing without Lessons; a consolidated review has What stands today and Left open, in order, and no other section; a theme record has What stands today, New since `<owner>` last approved, under any name for the owner, Left open and History, in order, and no other section, one following an earlier version of this format passing without New since, and its History needs no list.
3. **Opening line:** a consolidated review's first paragraph under the H1 links at least one record, and each record it links is pinned at a commit.
4. **Name:** the file name is a time and a slug of five words at most, or a theme.
5. **No dated record in a themed store:** where the store's contract, a `STORE.md` at its root, lists its themes in a table whose first column is Theme, each dated record is warned on, so that none creeps back; it is still checked as above.

Three further points govern how these checks apply:

- **An older record,** whose `ki-document-type` has no version, is read as written: only its `ki-at`, its `ki-review` and any `ki-id` it carries are checked. A field is read under its `ki-` kebab name alone, and a required field missing beside its old form is left to the format format's warning.
- **How they run.** These checks are `ki-authoring`'s FMT-record rubric item, run mechanically by `ki repo audit --skill ki-authoring`, and a record that breaks one fails, save the fifth, which warns.
- **What is left to review.** Only the slug's length, whether a theme record's theme is on the list and whether its sections say what they should are left to review, since a hyphen may join one word, as in walk-through, or separate two, and the list is its keeper's.

[Back to contents](#contents)

## 5. Reference

Precise detail that the rules above point to.

### 5.1 A record's front matter

The block [4.1](#41-front-matter) describes:

```yaml
---
ki-id: record:<the file name, without .md>
ki-document-type: record@<version ref of standard-formats-record.md>
ki-revised: 2026-11-17T02:23:23Z
ki-at: 2026-11-16T15:53:00Z
title: <what the batch was for, in a few words>
ki-theme: <theme>
ki-packages:
  - <package id>
ki-review: awaiting
---
```

[Back to contents](#contents)

### 5.2 Example ids and names

- **Ids:** `record:20261116T1553Z-the-walk-through-ids-and-seats` for a dated record, and `record:wayfinder` for a theme record.
- **File names:** `wayfinder.md` for a theme record, and `20261116T1553Z-the-walk-through-ids-and-seats.md` for a dated record.

[Back to contents](#contents)
