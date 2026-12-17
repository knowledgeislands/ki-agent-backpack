---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-08T22:52:09Z
ki-status: in force
---

# Calendars standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 What this skill owns and what Stoa owns](#41-what-this-skill-owns-and-what-stoa-owns)
  - [4.2 Dated items and one home](#42-dated-items-and-one-home)
  - [4.3 The declaration](#43-the-declaration)
  - [4.4 Sources](#44-sources)
  - [4.5 Sets and audience](#45-sets-and-audience)
  - [4.6 Targets and the hand-off](#46-targets-and-the-hand-off)
  - [4.7 Privacy](#47-privacy)
  - [4.8 Failed reads](#48-failed-reads)
  - [4.9 Checks](#49-checks)
  - [4.10 Moving with Stoa](#410-moving-with-stoa)
  - [4.11 Later adapters](#411-later-adapters)
- [5. Reference](#5-reference)
  - [5.1 An example declaration](#51-an-example-declaration)
  - [5.2 The optional entry fields](#52-the-optional-entry-fields)

## 1. Introduction

This standard governs how a repository keeps its **dated items**, its key dates, due dates and milestones, and hands them to Stoa's Calendar as calendar sets people can subscribe to. The calendar carries milestones, not elapsed time. It applies to a repository that declares `[skills.ki-calendars]` in `.ki.toml`, a knowledge base or a site alike. The [generated rubric](rubric.md) holds the checkable criteria, and [the sources](sources.md) record what these rules rest on.

A repository tends to keep its important dates in several places: a table in a page, a list in a note, a date in a note's frontmatter. When each place keeps its own copy they drift apart, and a feed or calendar built from one of them is wrong. The model here is that each date is written once, in a source the repository declares, and anything that shows the date, whether a page, a feed or a subscriber's calendar, reads it from the hand-off or the source. The generated hand-off file goes to Stoa's Calendar, which owns what a calendar entry is and how it is shown, and this skill owns only what comes before it.

The remaining rules follow from that. Dates are read from declared places and never guessed, and nothing is invented to fill a gap. A set is public or private by its content, and a private set is not published in version 1. A source that cannot be read whole produces nothing rather than a partial calendar, because a subscriber's calendar would follow a partial feed by deleting events. An example declaration and the optional entry fields are in [section 5](#5-reference).

[Back to contents](#contents)

## 2. Scope

A repository's dated sources, its calendar sets and the hand-off it commits for Stoa's Calendar.

### 2.1 In scope

- The boundary between this skill and Stoa's Calendar.
- One editable home per date, and the two source shapes, a registry file and dated frontmatter.
- The `[skills.ki-calendars]` declaration: the time zone, the optional UID domain, sets, sources and targets.
- Each set's audience, each target's visibility and field allowlist, and the committed hand-off.
- Privacy in version 1, failed reads, and the checks.

[Back to contents](#contents)

### 2.2 Out of scope

- The entry's shape, its validation, recurrence, the `.ics` feeds, their addresses and routes, and every calendar view: Stoa's Calendar, in `packages-stoa`.
- How Stoa is packaged and vendored: [`ki-repo-packages`](../../ki-repo-packages/SKILL.md).
- A knowledge base's `journal/` period notes, its daily, weekly, monthly and meeting notes: [`ki-repo-kb`](../../ki-repo-kb/SKILL.md).
- How a site renders its pages: [`ki-repo-website-content`](../../ki-repo-website-content/SKILL.md).
- Booking, inviting, accepting or moving meetings in a provider's calendar: the provider and its connectors.
- Account sync and any provider call: a later adapter, [4.11](#411-later-adapters).

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Dated item** | A key date, due date, deadline, milestone or event a repository keeps, written once in a declared source. **Standard:** this one, [4.2](#42-dated-items-and-one-home) |
| **Source** | A declared place dated items are read from: a registry file or a folder of notes with dated frontmatter. **Standard:** this one, [4.4](#44-sources) |
| **Calendar set** | One calendar people may subscribe to, with its title, code, colour, default availability, audience and source; a Stoa calendar once handed off. **Standard:** this one, [4.5](#45-sets-and-audience) |
| **Audience** | Whom a set is for, `public` or `private`, declared apart from where it goes. **Standard:** this one, [4.5](#45-sets-and-audience) |
| **Target** | A place a hand-off is written, with its visibility, its sets and the entry fields it allows. **Standard:** this one, [4.6](#46-targets-and-the-hand-off) |
| **Hand-off** | A target's committed `.json` file of plain `StoaCalendarSet` data, regenerated from the declaration, which the consuming site passes to Stoa's Calendar unchanged. **Standard:** this one, [4.6](#46-targets-and-the-hand-off) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 What this skill owns and what Stoa owns

Stoa's Calendar already owns the dated entry and everything done with it, and many sites use it. This skill does not repeat any of that. It owns what comes before Stoa: where each date lives, how a repository declares its sets, the readers that gather them, the privacy rules Stoa leaves to its consumer, and the hand-off file.

- **This skill owns** one editable home per date ([4.2](#42-dated-items-and-one-home)), the declaration ([4.3](#43-the-declaration)), the source readers ([4.4](#44-sources)), audience and target visibility ([4.5](#45-sets-and-audience), [4.6](#46-targets-and-the-hand-off)), the field allowlist and the other privacy rules ([4.7](#47-privacy)), failing closed ([4.8](#48-failed-reads)) and the regeneration check ([4.9](#49-checks)).
- **Stoa owns** the shape of a calendar set and its entries, and their validation through `validateSet`: dates and precision, times and durations, availability, recurrence, kinds, statuses and feed uuids. It also owns the `.ics` projection, feed addresses, the feed route and its headers, and every view, the List, Months and Runway, the Timeline and the Today board.
- **Nothing is copied.** The skill holds no copy of Stoa's contract and runs no Stoa check. Each consuming site checks the hand-off with its own vendored copy of Stoa's `validateSet`, so Stoa stays the only owner of the contract. A rule about an entry or a feed belongs in Stoa, and this skill never adds one, a rule about spans included.

[Back to contents](#contents)

### 4.2 Dated items and one home

1. **One editable home per date.** Each date is written once, in a declared source. No page, table or second list keeps its own copy; a view that shows the date reads it from the hand-off or the source.
2. **Declared, never inferred.** A date is read only from a declared registry entry or a declared frontmatter field. Prose is never scanned for dates.
3. **Nothing invented.** No date, time of day or duration is made up to fill a gap. A source that gives only a month or a year keeps that precision, and Stoa decides how to show it.
4. **Milestones, not elapsed time.** A set carries key dates, due dates, milestones and events. Work that takes time is shown by its milestones, and an end that matters is its own dated item.

[Back to contents](#contents)

### 4.3 The declaration

A repository declares its calendar sets in one table, `[skills.ki-calendars]` in its `.ki.toml`. An example is in [5.1](#51-an-example-declaration). It names a time zone, an optional UID domain, and then the sets, sources and targets:

- **`time_zone`** is required: the IANA zone every time of day is written in, which becomes the set's `timeZone`.
- **`uid_domain`** is optional: the repository's own domain for the identity of each feed event, so that moving a site to another address does not change every event. It is declared here for Stoa to read once Stoa takes a fixed UID domain. This skill neither writes it into the hand-off nor enforces it.
- **`sets`** each name an `id`, `title`, `description`, `code`, `colour`, `availability` and `source`, and may name a `group`.
  - `availability` is `busy` or `free`.
  - `audience` is declared too ([4.5](#45-sets-and-audience)).
  - Stoa decides which codes, colours and ids are valid.
- **`sources`** each name an `id`, a `shape` and a `path` inside the repository ([4.4](#44-sources)).
- **`targets`** each name an `id`, a `visibility`, a `.json` `output` inside the repository and the `sets` it carries, and may list the optional entry `fields` it allows ([4.6](#46-targets-and-the-hand-off)).

Only the declaration's own shape is checked: required keys, no unknown key, ids that are lower-case slugs and used once, every set naming a declared source, every target naming declared sets, no two frontmatter folders overlapping, and no two targets writing one output.

[Back to contents](#contents)

### 4.4 Sources

Two source shapes serve the dates a repository keeps.

- **Registry.** `shape = "registry"`: a JSON5 file holding, for each set that names it, a list of that set's entries under the set's id. An empty set is written as an empty list, never left out. Each entry is already a Stoa entry, written in Stoa's words, and passes through as written. A registry suits dates with no other home, such as a programme's milestones.
- **Dated frontmatter.** `shape = "frontmatter"`: a folder of Markdown notes, read recursively, where each date belongs to a note about its subject. `fields` maps each date field.
  - Each mapping gives its frontmatter `field`, its logical milestone `key` (such as `due`, `event`, `decision` or `review`), the Stoa `kind` and `status` it carries, and an optional `label` added to the note's title.
  - Each dated note names its permanent item id in `id_field`, `item_id` by default, and its title in `title_field`, `title` by default, falling back to its file name.

For a frontmatter date:

1. Each mapped field on each note becomes one entry, with the id `<item id>-<milestone key>`. A logical key keeps the id when a field is renamed.
2. A value is written as a string, quoted or bare: a day, a month or a year, or a day and a time as `YYYY-MM-DDTHH:MM`, which is split into Stoa's `start` and `time`. A bare YAML date such as `2026-10-19`, or a bare timestamp, that a parser hands back as a date is read by its UTC parts, never the local time zone, as the same string a quoted value gives: midnight UTC as `YYYY-MM-DD`, a time with no seconds as `YYYY-MM-DDTHH:MM`, and the time zone rules are those for strings. Any other non-string value fails the read.
3. The entry names its source by the note's title and the source's id, never by a file path.
4. A frontmatter source serves one set, and no frontmatter folder lies inside another, so each date has one home and a private set's notes never reach a public set. A note with no mapped field is not a dated item and is skipped.

[Back to contents](#contents)

### 4.5 Sets and audience

Each set declares its **audience**: `public`, for anyone it is shared with, or `private`, for the repository's owner alone. Audience is about the set's content and is declared apart from where the set is written. A target's path alone can never show who may read it: a preview address and a production address may differ in who can open them.

[Back to contents](#contents)

### 4.6 Targets and the hand-off

1. **A target** is one place a hand-off is written: its `output` file, its `visibility`, `public` or `private`, and the sets it carries in order.
2. **The hand-off** is the target's committed `.json` file: plain `StoaCalendarSet` data, the set's `timeZone` and one Stoa calendar per set, with its entries in source order. The consuming site's Calendar Adapter reads it and passes it to Stoa unchanged.
3. **Fields.**
   - Every entry carries Stoa's required fields, `id`, `title`, `description`, `start`, `kind`, `status` and `sources`, with `description` written empty when the source gives none.
   - Beyond them it carries only the optional fields its target lists in `fields`, chosen from those in [5.2](#52-the-optional-entry-fields). A target that lists none carries `end`, `time`, `duration` and `availability`.
   - Series, links and tags are not handed off in version 1, since they need the set's series and tag groups.
4. **Regenerated, not edited.** A hand-off is always the exact regeneration of the declaration and its sources. It is never edited by hand; CONFORM writes it.

[Back to contents](#contents)

### 4.7 Privacy

1. **Private sets stay unpublished in version 1.** A private set reaches no target, public or private, so no feed, site or provider account carries it. It stays in the repository's own files only, and version 1 gives a repository without a site no view of it.
2. **Allowlisted fields.** A hand-off carries only the fields its target allows ([4.6](#46-targets-and-the-hand-off)), so a description or link meant for one place cannot reach another.
3. **No paths.** A frontmatter entry names its note by title, never by filesystem path.
4. **A backstop, not a proof.** A public hand-off is checked for anything that looks like an email address or a telephone number. Passing it does not prove that no private narrative is present; what a public set holds remains its owner's judgement.
5. **Feed addresses are Stoa's.** Whether a public calendar's feed has an unguessable address, and how it is served, is set in the site's Stoa configuration under Stoa's rules, not here.

[Back to contents](#contents)

### 4.8 Failed reads

A source that does not read whole produces no output. A missing or unparseable registry, a registry without a list for a set it serves, a missing notes folder, a dated note without its item id, broken or unclosed frontmatter or a date that is neither a string nor a YAML date stops every target from being built. A failed read never yields an empty calendar or a partial one, which a subscriber's calendar would follow by deleting events.

[Back to contents](#contents)

### 4.9 Checks

The audit checks, each with a synthetic fixture that runs offline:

| Check | Fails when |
| --- | --- |
| Declaration | The declaration's shape is wrong, [4.3](#43-the-declaration). |
| Whole read | A source does not read whole, [4.8](#48-failed-reads). |
| Private set | A target names a private set, [4.7](#47-privacy). |
| One source | A committed hand-off is not exactly its regeneration, [4.6](#46-targets-and-the-hand-off). |
| Allowlist | A committed hand-off carries a field its target does not allow, [4.7](#47-privacy). |
| Contact details | A public hand-off holds what looks like an email address or a telephone number; a warning only. |

The regeneration check compares the hand-off with what the declaration builds now; it never trusts a stamp in the file. Whether each date has one home, and whether the site leaves Stoa as the only owner of entries, feeds and views, are judged by review.

[Back to contents](#contents)

### 4.10 Moving with Stoa

The hand-off follows Stoa's Calendar contract as it stands, the `StoaCalendarSet`. When Stoa's Calendar reads the item format of Stoa's ADR-STOA-062, the hand-off writer moves to it in the same release window, as Stoa announces. Should the sites' copies of Stoa drift apart, a published Calendar schema is the fallback, owned by Stoa. When Stoa takes the declared UID domain, the hand-off carries it in the form Stoa sets.

[Back to contents](#contents)

### 4.11 Later adapters

Account sync, writing a set's dates into a provider's calendar, is a later adapter with its own record, Google first through mcp-gsuite, and Microsoft through mcp-m365 only if the owner's own scheduling tool or the adapter's acceptance tests need it. Before it is promised, it is proved on a test calendar, then on a few personal dates, with private subscription, refresh and revocation verified. Sync discloses a set to the provider, so it needs the owner's explicit approval for each repository, and any run that calls a provider needs the owner's explicit grant. A provider's secret address is a credential, kept in a proper secret store and never in a repository, a finding or a report.

[Back to contents](#contents)

## 5. Reference

Exact values the rules in section 4 point to.

[Back to contents](#contents)

### 5.1 An example declaration

A declaration of the form [the declaration](#43-the-declaration) describes:

```toml
[skills.ki-calendars]
time_zone = "Europe/London"
uid_domain = "dates.example.org"

[[skills.ki-calendars.sets]]
id = "programme"
title = "Programme"
description = "The programme's key dates"
code = "PRG"
colour = 1
availability = "free"
audience = "public"
source = "dates"

[[skills.ki-calendars.sources]]
id = "dates"
shape = "registry"
path = "calendars/dates.json5"

[[skills.ki-calendars.targets]]
id = "site"
visibility = "public"
output = "site/_data/calendars.json"
sets = ["programme"]
```

[Back to contents](#contents)

### 5.2 The optional entry fields

The optional fields a target may list in `fields`, under [targets and the hand-off](#46-targets-and-the-hand-off): `url`, `end`, `time`, `duration`, `exdates`, `repeat`, `until`, `availability`, `sourceStatus`, `startAt`, `endAt`, `rendering` and `type`.

[Back to contents](#contents)
