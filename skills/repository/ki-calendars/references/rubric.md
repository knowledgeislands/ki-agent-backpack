---
ki-document-type: rubric@2026-11-17T00:55:00Z
---

<!-- GENERATED FILE: produced by `ki dev skill rubric`. Do not hand-edit; edit scripts/rubric/items/, then rerun `ki dev skill rubric <skill> --write`. -->

# Generated rubric — Knowledge Islands dated sources and their calendar hand-off

> **Generated publication.** The TypeScript rubric items under `scripts/rubric/items/` are canonical. Edit those definitions, then rerun `ki dev skill rubric ki-calendars --write`.

Line-by-line criteria for auditing ki-calendars. Classifications are derived from item aspects: **[M]** mechanical, **[J]** judgment, **[M + J]** hybrid, and **[M-heuristic + J]** hybrid with heuristic mechanical evidence. Sources are cited as declared by each canonical item.

## Contents

- [CONFIG — Calendars declaration](#config--calendars-declaration)
- [CAL — Dated sources and their hand-off](#cal--dated-sources-and-their-hand-off)
- [RUBRIC — Generated rubric publication](#rubric--generated-rubric-publication)

## CONFIG — Calendars declaration

→ [standard](standard-calendars.md)

The declaration that names where a repository’s dates live, its sets and its hand-off targets.

- **CONFIG-1 [M] — the declaration is well formed** — `[skills.ki-calendars]` names its time zone and its sets, sources and targets, each with its required keys and no unknown one; every set names a declared source, every target only declared sets and a `.json` output inside the repository, a frontmatter source serves one set and no frontmatter folder lies inside another, and no id or output is used twice. Only the declaration is checked: an entry’s own rules are Stoa’s. (standard-calendars.md#43-the-declaration)
  - _Remediation:_ diagnostic — Correct `[skills.ki-calendars]` in `.ki.toml` as the finding says, then rerun the audit.

## CAL — Dated sources and their hand-off

→ [standard](standard-calendars.md)

Each source reads whole, private sets stay unpublished, and each hand-off is its exact regeneration.

- **CAL-1 [M] — every declared source reads whole** — Each source reads completely: a registry file parses and holds a list for every set it serves, and every dated note in a frontmatter folder parses with its frontmatter closed, names its item id and writes each mapped date as a string or a bare YAML date. A source that fails to read stops every target from being built, so a failed read never yields an empty calendar. (standard-calendars.md#44-sources, standard-calendars.md#48-failed-reads)
  - _Remediation:_ diagnostic — Repair the source the finding names; nothing is built until every source reads whole.
- **CAL-2 [M] — no private set reaches a target** — In version 1 a private set stays unpublished: it reaches no target, public or private, so no feed, site or account ever carries it. It lives only in the repository’s own files. (standard-calendars.md#47-privacy)
  - _Remediation:_ diagnostic — Remove the private set from the target’s `sets`; publishing it waits on a later, separately approved adapter.
- **CAL-3 [M] — each committed hand-off is exactly its regeneration** — Regenerating a target from the declaration reproduces its committed output byte for byte, so the declared sources are the one home of every date and nobody edits the hand-off by hand. Not applicable while a source fails to read or the target names a private set; CONFORM writes the regenerated file. (standard-calendars.md#46-targets-and-the-hand-off, standard-calendars.md#49-checks)
  - _Remediation:_ automatic
- **CAL-4 [M] — a hand-off carries only the fields its target allows** — Every entry in a committed hand-off carries only Stoa’s required fields and the optional fields its target lists in `fields`, so a description, source or link meant for one place cannot leak into another. (standard-calendars.md#47-privacy)
  - _Remediation:_ diagnostic — Regenerate the hand-off with CONFORM, or allow the field in the target’s `fields` if it belongs there.
- **CAL-5 [M-heuristic] — a public hand-off holds no contact details** — A backstop only: a public target’s committed hand-off holds nothing that looks like an email address or a telephone number. Passing it does not prove that no private narrative is present. (standard-calendars.md#47-privacy)
  - _Remediation:_ diagnostic — Remove the detail from the source, or keep the entry out of the public set.
- **CAL-J1 [J] — each date has one editable home** — Each date is written once, in a declared source; no page, table or list keeps its own copy of the same dates, and no date is taken from prose or invented. (standard-calendars.md#42-dated-items-and-one-home)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Is every date the repository shows or publishes written once, in a declared source, with no undeclared copy and none inferred from prose?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **CAL-J2 [J] — Stoa stays the only owner of the entry and the feed** — The consuming site hands each hand-off to Stoa’s Calendar unchanged and checks it with its own copy of `validateSet`; nothing in the repository re-implements an entry rule, a feed rule or a view that Stoa owns. (standard-calendars.md#41-what-this-skill-owns-and-what-stoa-owns)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Does the site pass the hand-off to Stoa unchanged and validate it with its own copy of Stoa, with no local copy of a Stoa check, feed rule or view?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.

## RUBRIC — Generated rubric publication

→ [standard](../../../keystone/ki-skills/references/standard-rubric-authoring.md)

The tracked readable rubric is the exact publication of the structured catalogue.

- **RUBRIC-1 [M] — structured catalogue publication is exact** — A structured catalogue tracks `references/rubric.md` as its exact generated publication. The host supplies only validated publication evidence: a missing or differing file is a FAIL; during CONFORM this item requests the host-owned derived write without choosing its path or bytes. (../../../keystone/ki-skills/references/standard-rubric-authoring.md#414-generated-rubric-publication)
  - _Remediation:_ automatic
