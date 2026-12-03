---
ki-document-type: sources@2026-11-24T04:52:17Z
ki-revised: 2026-12-03T13:00:54Z
ki-refresh: canonical · on-change
---

# Sources

## Contents

- [1. Introduction](#1-introduction)
- [2. Outside sources](#2-outside-sources)
  - [2.1 Authoritative](#21-authoritative)
    - [2.1.1 In-house repositories and records](#211-in-house-repositories-and-records)
  - [2.2 Advisory](#22-advisory)
- [3. Last review](#3-last-review)

## 1. Introduction

The sources behind [the calendars standard](standard-calendars.md) and [the generated rubric](rubric.md).

Review alongside a change to Stoa's Calendar contract, its `validateSet` or its feed rules, when Stoa's Calendar moves to the item format of ADR-STOA-062, when Stoa takes a fixed UID domain, or when the account-sync adapter is built.

[Back to contents](#contents)

## 2. Outside sources

The standard follows the house's own calendar package and the design the house drew for this skill, and one outside specification for what the feeds mean.

### 2.1 Authoritative

The in-house repositories and records the standard is drawn from.

#### 2.1.1 In-house repositories and records

| Source | Governs | Last reviewed |
| --- | --- | --- |
| STOA-CAL — [`packages-stoa`](https://github.com/knowledgeislands/packages-stoa)'s Calendar at `401c84c`: `packages/stoa/src/calendar/types.js`, `contract.js` and `ics.js`, and `calendar-feeds.md` | The `StoaCalendarSet` the hand-off follows, the checks `validateSet` makes and the consumer's duty to approve and allowlist a public payload, which this skill takes up | 2026-12-03 |
| ADR-STOA-059, ADR-STOA-062 and ADR-STOA-063 in `packages-stoa` | The Calendar's timeline model, the item model the hand-off will move to, and each calendar's feed under its own uuid | 2026-12-03 |
| TIMELINES — the Timelines Project's decided design for this skill, 20 October 2026, narrowed on 3 December 2026 to what Stoa's Calendar does not already own | One editable home per date, the two source shapes, audience apart from target visibility, private sets unpublished in version 1, failing closed on a read, the regeneration check and the later sync adapter | 2026-12-03 |
| KI-HARNESS-GOV-243 in this repository's roadmap | The skill's boundary against Stoa, settled with Stoa's keeper on 3 December 2026 | 2026-12-03 |

### 2.2 Advisory

| Source | Informs | Last reviewed |
| --- | --- | --- |
| RFC 5545 — [Internet Calendaring and Scheduling Core Object Specification](https://www.rfc-editor.org/rfc/rfc5545) | What a feed event's identity, status and transparency mean, which Stoa writes from the hand-off | 2026-12-03 |

[Back to contents](#contents)

## 3. Last review

3 December 2026, when the skill was first written against Stoa's Calendar at `401c84c`: the hand-off follows `StoaCalendarSet`, and nothing in the skill repeats a Stoa check.

**Watching:**

- Stoa's Calendar convergence release, when the Calendar reads the item format and the hand-off writer moves with it.
- Stoa's records for a fixed UID domain, a real end for a busy timed item, and rejecting a local time that does not exist or is ambiguous at a clock change.

[Back to contents](#contents)
