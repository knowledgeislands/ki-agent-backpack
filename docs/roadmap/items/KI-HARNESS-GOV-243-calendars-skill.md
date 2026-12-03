---
ki-id: KI-HARNESS-GOV-243
ki-area: GOV
title: Calendars skill
ki-kind: deliver
ki-purpose: capability
ki-project: timelines
ki-component: acquire
ki-priority: medium
ki-size: m
ki-assignee: work/ki.guilds
ki-horizon: now
ki-status: draft
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: null
ki-created-at: 2026-12-02T08:11:00Z
ki-updated-at: 2026-12-03T11:07:18Z
---

# Calendars skill

## Goal

The `ki-calendars` skill exists in the backpack: it governs how a knowledge base keeps its dated items, one editable source per date, and gathers them from the base's declared sources into the calendar set Stoa's Calendar renders and publishes, Google first through mcp-gsuite when account sync comes, and private calendars unpublished in version 1.

## Context

ki.prj.timelines designed `ki-calendars` and never built it, and the skill had no record, so the [decided design](https://github.com/krisb/ki-cairn-store/blob/f33596aac4c57832f21003fa03a59a88826bc122/work-legacy/batch-01-initial/ki/ki.sop.tools/folded/ki.prj.stoa/folded/ki.prj.timelines/skill/timelines-skill-design.md) had no home but its parked folder. ki.tools' Stoa sub-package holds the Timelines rollout, whose first step waits on this record (its change Timelines' legacy (11), gap 1 and consequence 1, in the Cairn store at `work/ki/ki.tools/stoa/11-timelines.change.md`). Ferris asked for it through Loreward on 26 November 2026, and ki.guilds held it until its release on 2 December 2026 ([ki.guilds' Held](https://github.com/krisb/ki-cairn-store/blob/97b6748506411a3fb5f7dbbe481d3a93a52b733e/work/ki/ki.guilds/_index.md#held)).

**Confirmed by Kris on 3 December 2026 (OVERNIGHT-CONFIRM a, medium confidence), in the form Loreward's blind review left it.** That review read Stoa's current code and narrowed the question from the design's nine points to three, because Stoa's Calendar now owns dated entries, their checks and the `.ics` feeds, and 5G Emerge already uses it; confirming all nine would have handed the skill jobs Stoa already does. Kris confirms the three:

1. **The name** is `ki-calendars`, its description separating milestone-centred dated sets from a base's `Calendar/` period notes and from appointment management.
2. **Google first**, through mcp-gsuite: the first provider adapter is Google's, with Microsoft through mcp-m365 only if Kris's scheduling tool or the acceptance matrix later needs it.
3. **Private calendars stay unpublished in version 1**: no private set reaches a feed, a public target or a provider account.

The design's other six points, the dated-item model, busy and firmness, precision and time, identity, the feed projection and the view data format, are not confirmed as written. Kris left them for Gilder and Ferris to settle when this record is planned, since most now fall to Stoa; the boundary below is that settlement as far as Stoa's code and decisions show it. CAPTURE-ADOPTION came off Kris's list with Loreward's review: the 5G Emerge steps of the rollout need rethinking now that 5G uses Stoa, and nothing in the other territories starts before the skill exists.

The rollout has seven steps. Step 1, the skill, is this record's. Step 5, the adapter proof, is a later backpack record, after mcp-gsuite's connector work (step 4, ki.tools') and Kris's grant for remote calls, since private sets stay unpublished in version 1. Step 6, the personal set, is personal-principal's; steps 2, 3a, 3b and 7 fall in 5G Emerge and the True North territory. Stoa's side is on packages-stoa's own roadmap: cancelled entries and unknown status in STOA-CAL-002, revision sequence in STOA-CAL-003.

## Boundary

**`ki-calendars` owns** (the backpack, ki.guilds): the standard for how a knowledge base keeps dated items: one editable source per date, sources declared and never prose scanned, a declared manifest of sources, field map, sets, zone, audience and publication targets, no invented date, time or duration, and a failed or partial read producing no output; the privacy rules Stoa leaves to its consumer (Stoa's `calendar-feeds.md`: the consumer owns payload approval, field allowlisting and forbidden-content checks), that is audience declared apart from target visibility, a private set never on a public target, a public-field allowlist, private items naming a note title and item id and never a path, and version 1 publishing no private set; the source readers, a registry file and dated frontmatter, that build the hand-off set for Stoa; the skill's rubric and audit, which regenerate from the manifest and compare, with synthetic fixtures; and the description boundary against `Calendar/` period notes (`ki-repo-kb`) and appointment management (the provider and its connectors).

**Stoa owns** (packages-stoa, Ferris), and the skill neither restates nor reimplements: the dated entry's shape (`StoaCalendarSet`, and later the item model of ADR-STOA-062); its validation (`validateSet`: dates, precision, timing, recurrence, feed uuids); the `.ics` projection (UID, `DTSTAMP`, `STATUS`, `TRANSP`, busy status, folding, `VTIMEZONE`); feed addresses, the per-calendar uuid of ADR-STOA-063 and the bearer root; the feed route and its headers; and every view, from the Calendar's List, Months and Runway to the Timeline and Today board. The design's model, feed and view sections and its view format `ki-calendars-view/1` are therefore dropped from the skill.

**Out:** mcp-gsuite's connector work; any provider call or account sync, which is rollout step 5's later record; Stoa's code; any territory's rollout records; recurrence; npm publication and any `tools-ki` command.

## Pull

### Approach

Write the skill as the design's step 1 narrowed to the boundary above, its guild set from `ki-keystone`'s guild map when it is built: a SKILL.md, a standard for dated sources, the manifest and the privacy rules, rubric items with fixture-backed checks, and source readers in the skill's `scripts/` that turn a declared registry or dated frontmatter into the hand-off set and refuse a private set on a public target. The design moves into the skill's `references/` with its Stoa-owned sections cut. The readers' output contract and how the audit validates it wait on open questions 1 and 2.

### Acceptance

The skill exists with its standard, rubric and generated pages; every check has a synthetic fixture that passes offline, including a failed read yielding no output, a private set refused on a public target and an allowlist breach; nothing in it duplicates a Stoa check, feed rule or view; `bun run test`, `bunx tsc --noEmit` and `ki repo audit` pass with no failures.

### Dependencies

Open questions 1 and 2, which Gilder settles with Ferris for Stoa. Nothing else: Stoa's Calendar is released, and the connector work is not needed for version 1.

### Open questions

These block the first step and are for Gilder to settle with Ferris.

1. **STOA-HANDOFF: which Stoa shape do the readers emit?** Stoa's Calendar reads the released `StoaCalendarSet` and is to read ADR-STOA-062 item sets only after its convergence release. a) The `StoaCalendarSet` now, moving with Stoa when the Calendar converges; b) the item set, waiting for the convergence release; c) no Stoa shape: the skill governs sources and privacy only, and each site's own Calendar Adapter keeps mapping them.
2. **STOA-VALIDATE: how does the skill check its output against Stoa?** Stoa is vendored whole by each site and published nowhere else (ADR-STOA-001), and its Calendar has no standalone schema. a) Vendor Stoa's calendar contract into the skill's `scripts/` with a drift check; b) the skill emits plain data and the consuming site validates with its own vendored `validateSet`; c) Stoa publishes a schema for the Calendar set, as ADR-STOA-062 does for the item set.
3. **STOA-RULES: does Stoa take the design's feed rules it does not apply today?** None blocks the first step, but each is Stoa's to take or drop, never the skill's: a UID domain fixed per base rather than taken from the site's address; a busy timed item needing a real end; a span type never busy and kept off feeds; a local time that does not exist, or is ambiguous without an offset, rejected. Unknown status and cancelled entries are already STOA-CAL-002's.
4. **BASE-VIEW: where does a base without a site show its private set in version 1?** The design said the base's generated view; Stoa's units are for sites. Not blocking the first step: a) Stoa's Calendar vendored into the base's live artifact, under `ki-repo-kb-live-artifacts`; b) the skill hands data only, and the view is the live-artifact skill's.

### Repositories

`ki-agent-backpack`.

### Package

`work/ki.guilds`, its keeper ki.guilds.

## Discussion

Adopted at `now` on 3 December 2026 on Kris's OVERNIGHT-CONFIRM a, in the Cairn store's ki.guilds Overnight decisions (70), row 11, and ki.summit's Sign-off route (36). Size narrowed from `l` to `m`: Stoa's Calendar now carries the model, checks, feeds and views the design sized the skill for. The record stays `draft` until open questions 1 and 2 are settled; it is not ready to pull before then.
