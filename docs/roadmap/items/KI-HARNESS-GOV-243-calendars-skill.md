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
ki-status: done
ki-blocks: []
ki-blocked-by: []
ki-baseline-ref: 9d213cbda27238b0dca8ba3c0fefb89827deba37
ki-created-at: 2026-12-02T08:11:00Z
ki-updated-at: 2026-12-06T02:52:00Z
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

Write the skill as the design's step 1 narrowed to the boundary above, its guild set from `ki-keystone`'s guild map: a SKILL.md; a standard for dated sources, the source declaration and the privacy rules; rubric items with synthetic fixtures; and pure readers in the skill's `scripts/` that turn a declared registry or dated frontmatter into plain `StoaCalendarSet` data, refuse a private set on a public target, keep a private set out of every output, and produce nothing on a failed or partial read. The design's surviving parts move into the skill's `references/`; its Stoa-owned sections are cut. The skill copies no Stoa contract and does not run `validateSet`: each consuming site checks the hand-off with its own copy of Stoa.

### Acceptance

The skill exists with its standard, rubric and generated pages; every check has a synthetic fixture that passes offline, including a failed read yielding no output, a private set refused on a public target and an allowlist breach; nothing in it duplicates a Stoa check, feed rule or view, and it adds no span rule; `bun run test`, `bunx tsc --noEmit` and `ki repo audit` pass with no failures.

### Dependencies

None outstanding. Stoa's Calendar is released and reads `StoaCalendarSet`; the connector work is not needed for version 1.

### Open questions

None. The four planning questions were settled by Gilder with Ferris, Stoa's keeper, on 3 December 2026:

1. **STOA-HANDOFF:** the readers emit `StoaCalendarSet` as it stands. When Stoa's Calendar reads the ADR-STOA-062 item format, the skill's writer moves in the same release window, which Ferris announces.
2. **STOA-VALIDATE:** plain data, checked by each site with its own copy of Stoa through `validateSet`; Stoa stays the only owner of the contract and the skill copies none of it. A published Calendar schema is the fallback if drift becomes a problem, not in version 1.
3. **STOA-RULES:** Stoa takes three of the design's rules as its own roadmap records, outside 0.44.0: a UID domain fixed per knowledge base (an optional configured domain falling back to the site's address), a real end for a busy timed item, and rejection of a local time that does not exist or is ambiguous at a clock change. Keeping spans off feeds is dropped, and the skill must not add it. The skill may declare the per-base UID domain in its source declaration for Stoa to read, but enforces none of the three itself.
4. **BASE-VIEW:** Gilder's decision for version 1: a knowledge base with no website keeps its private set in its own files only, and version 1 gives it no view.

### Repositories

`ki-agent-backpack`.

### Package

`work/ki.guilds`, its keeper ki.guilds.

## Review

### Delivered

The approved boundary: the `ki-calendars` skill in the Repository guild, at `skills/repository/ki-calendars/`, owning the dated sources, the declaration, the readers, the privacy rules Stoa leaves to its consumer and the committed hand-off, and nothing Stoa owns. Excluded, as the Boundary sets: any provider call or account sync, Stoa's code, the territories' rollout records and recurrence. Baseline `9d213cbda27238b0dca8ba3c0fefb89827deba37`; result `23e467696`.

### Change Summary

- `skills/repository/ki-calendars/`: `SKILL.md`; `references/standard-calendars.md` (the boundary with Stoa, one home per date, the declaration, the registry and dated-frontmatter sources, audience, targets and the hand-off, privacy, failed reads, the checks, moving with Stoa, later adapters); `references/sources.md`; the generated `references/rubric.md`; the readers in `scripts/calendars/` (`declaration.ts`, `handoff.ts`); and the rubric in `scripts/rubric/` with CONFIG-1, CAL-1 to CAL-5, the judgment items CAL-J1 and CAL-J2, and the publication family. The skill has no generated surfaces.
- `scripts/rubric/items/index.test.ts`: nine tests on synthetic temporary-folder fixtures, run offline: conforming passes, the hand-off's shape and field projection, a missing or stale hand-off, eight failed reads each building nothing, a private set refused on a public and on a private target, an allowlist breach, the contact backstop, and the declaration's shape.
- Registries: `ki-repo`'s member list, `ki-keystone`'s guild map, the capability catalogue and README counts, the repository types area (a new Dated items group) and the skill map, their viewers and SVGs republished with Archify 3.2.0, and `ki-skills`' remediation inventory counts.

Decisions:

- The declaration lives in the repository's `.ki.toml`, as `[skills.ki-calendars]`, rather than a separate manifest file, so activation and declaration are one table.
- The hand-off is a committed `.json` file the site's Calendar Adapter reads, so no site vendors the skill's code, and CAL-3 compares it with its regeneration rather than trusting a stamp.
- Guild: Repository, since the skill governs a repository's own dated files for a knowledge base or a site alike.
- A private set reaches no target, public or private, in version 1; the declared `uid_domain` is recorded for Stoa and neither written nor enforced.

### Verification

In a clean detached worktree of `23e467696`: `bun install`; `bun run test` passed 1791, failed 0; `bunx tsc --noEmit` clean; `ki repo audit` PASS=31 WARN=4 FAIL=0, findings FAIL=0 WARN=50, none on the skill but the standing diagram-freshness warnings (DIAG-4) every area diagram carries. Outside the tests, `ki repo audit --skill ki-calendars` on a synthetic scratch repository reported the missing hand-off as CAL-3 and nothing else. No provider was called.

### Outstanding concerns

- **The name and the guild's prefix.** The guilds standard gives new Repository members the `ki-repo-` prefix; `ki-calendars` keeps Kris's confirmed name, now as a named exception in `ki-skills`' guilds standard, 4.3, added at review.
- **No package change document.** The plan lived in this record's Pull section, as KI-HARNESS-GOV-245's did; `work/ki.guilds` holds no change document for this build.
- **The Timelines rollout.** Its 5G Emerge steps need rethinking now that 5G uses Stoa's Calendar directly, and the rollout change in ki.tools' Stoa sub-package still names the design's nine points; step 1 is now this skill.
- **Waiting on Stoa.** The writer moves to the ADR-STOA-062 item format when Ferris announces the release window, and the UID domain reaches feeds only once Stoa's own record takes it.
- The test run once registered the scratch repository in the machine's KI registry through `ki repo conform`; it was removed straight away with `ki registry remove`.

### Post-change review

The goal holds: the skill governs one home per date and hands plain `StoaCalendarSet` data to Stoa, with private sets unpublished. Scope stayed inside the boundary; nothing restates a Stoa check, feed rule or view, and no span rule was added. Regression risk is low: a new declaration-only skill no repository yet declares, with the registries regenerated. Ready for acceptance; the first knowledge base or site to declare it is the rollout's next step.

### Mini recap

`ki-calendars` now exists in the Repository guild: a standard, a rubric with offline fixtures, and readers that build each target's hand-off for Stoa's Calendar from a registry or dated frontmatter, failing closed and keeping private sets unpublished. Tests, types and audit pass. Learning route: the watch in `references/sources.md` covers Stoa's convergence release and its three records.

## Done

Accepted 6 December 2026 by Kris, about 02:51 UTC, in chat to Loreward (CAL-SIGNOFF a, high confidence), on the review packet above: 1,791 tests passing, type check clean and no audit failure; low risk, since no repository declares the skill yet; and the named exception to the `ki-repo-` prefix.

## Discussion

Adopted at `now` on 3 December 2026 on Kris's OVERNIGHT-CONFIRM a, in the Cairn store's ki.guilds Overnight decisions (70), row 11, and ki.summit's Sign-off route (36). Size narrowed from `l` to `m`: Stoa's Calendar now carries the model, checks, feeds and views the design sized the skill for. Marked `ready` on 3 December 2026 once Gilder settled the four planning questions with Ferris. Delivered to review on 3 December 2026 at `23e467696`.
