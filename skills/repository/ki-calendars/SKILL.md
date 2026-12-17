---
name: ki-calendars
ki-document-type: skill@2026-11-17T00:55:00Z
ki-kind: governance
ki-applicability: declaration-only
ki-guild: repository
ki-depends-on: []
ki-shared-dependencies: [ki-skills:rubric]
description: >
  Govern a repository's dated items (key dates, due dates, milestones): one editable home per date, calendar sets with
  an audience, and the committed hand-off Stoa's Calendar renders, private sets unpublished. Use to declare, audit or
  regenerate calendar sets; Stoa owns entries, feeds and views, `ki-repo-kb` the `journal/` period notes, and booking
  meetings is the provider's.
argument-hint: 'audit <repo> | conform <repo> | educate <repo> | help | refresh'
---

# Calendars

You are helping a repository keep its **dated items**, its key dates, due dates and milestones, in one editable home each, and hand them to [Stoa's Calendar](https://github.com/knowledgeislands/packages-stoa) as subscribable calendar sets. Read [the calendars standard](references/standard-calendars.md) before acting, [the generated rubric](references/rubric.md) for the checkable criteria and [the sources](references/sources.md) for what the rules rest on.

## The model at a glance

- **Two owners, nothing duplicated.** This skill owns where dates live, the declaration, the readers, privacy and the hand-off file. Stoa owns the entry's shape and checks, the `.ics` feeds and their addresses, and every view. The skill copies no Stoa contract: each consuming site checks the hand-off with its own copy of Stoa's `validateSet`.
- **One home per date.** A date lives in a declared **registry** file (JSON5, entries by set) or in **dated frontmatter** on notes, each mapped field naming its milestone key. Nothing is read from prose, and no date, time or duration is invented.
- **The declaration.** `[skills.ki-calendars]` in `.ki.toml` names the time zone, the sets with their audience, the sources and the targets, and may declare the repository's UID domain for Stoa to read.
- **The hand-off.** Each target is a committed `.json` file of plain `StoaCalendarSet` data, regenerated from the declaration and carrying only the fields the target allows. The site passes it to Stoa unchanged.
- **Privacy.** A set is `public` or `private`, and a target is declared `public` or `private` apart from it. In version 1 a private set reaches no target at all: it stays in the repository's own files, with no view.
- **Fail closed.** A source that does not read whole stops every target from being built, so a failed read never publishes an empty calendar.

## Operating modes

Every governance skill carries the universal four **AUDIT · CONFORM · EDUCATE · REFRESH**.

### Mode HELP

Invoked as `help`, `-h` or `?`, explain the model, the declaration, the modes and the off-ramps, then stop. With no recognisable mode, do the same, and offer a mode choice only in an interactive session.

### Mode AUDIT

Run `ki repo audit --skill ki-calendars --repo <repo>`. It checks the declaration's shape, that every source reads whole, that no private set reaches a target, that each committed hand-off is exactly its regeneration and carries only allowed fields, and, as a backstop, that a public hand-off holds no contact details. Then apply the judgment criteria in [the rubric](references/rubric.md): one editable home per date, and Stoa left as the only owner of entries, feeds and views. Report by location, criterion and fix, failures first.

### Mode CONFORM

Run AUDIT, then `ki repo conform --skill ki-calendars --repo <repo> --dry-run`. CONFORM writes only what the declaration determines: each target's regenerated hand-off and the generated rubric. It never edits a source, moves a set between audiences, adds a private set to a target, contacts a provider or publishes anywhere.

### Mode EDUCATE

Help a repository declare its sets: find where each date already lives, choose a registry or a frontmatter field map, name each set's audience, and point each target's output where the site's Calendar Adapter reads it. Explain what Stoa then does with the hand-off, and that a private set stays unpublished in version 1. Repository activation stays with the `ki` command line.

### Mode REFRESH

**Precondition:** REFRESH writes only this skill's canonical files in `ki-agent-backpack`. From an installed copy, stop and name the backpack as where to run it.

Re-read Stoa's Calendar contract and decisions and [the sources](references/sources.md), propose a diff to the standard, rubric and readers, and confirm before writing. When Stoa's Calendar reads the item format of its ADR-STOA-062, move the hand-off writer to it in the same release window.

## Coverage and off-ramps

- Stoa's Calendar, in `packages-stoa`, owns the entry and its validation, recurrence, the `.ics` projection, feed addresses and routes, and the List, Months, Runway, Timeline and Today views; [`ki-repo-packages`](../ki-repo-packages/SKILL.md) governs how Stoa is packaged and vendored.
- [`ki-repo-kb`](../ki-repo-kb/SKILL.md) owns a knowledge base's `journal/` period notes, its daily, weekly, monthly and meeting notes, which are not dated sets.
- [`ki-repo-website-content`](../ki-repo-website-content/SKILL.md) owns how a site renders its pages; the site's Calendar Adapter only reads the hand-off.
- Booking, inviting, accepting or moving meetings in a provider's calendar stays with the provider and its connectors. Account sync, Google first through mcp-gsuite, is a later adapter that needs the owner's explicit approval for each repository and each run that calls a provider.
- No `exemplars.md` is bundled: the standard's declaration example already shows the reusable shape.
