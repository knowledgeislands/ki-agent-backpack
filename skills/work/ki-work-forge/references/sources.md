---
ki-document-type: sources@2026-11-24T04:52:17Z
ki-revised: 2026-12-02T09:00:00Z
ki-refresh: canonical · on-change
---

# Sources — where the forge standard comes from

## Contents

- [1. Introduction](#1-introduction)
- [2. Outside sources](#2-outside-sources)
  - [2.1 Authoritative](#21-authoritative)
  - [2.2 Advisory](#22-advisory)
- [3. Last review](#3-last-review)

## 1. Introduction

The sources behind [the forge standard](standard-forge.md). The standard is owned in house, so its source is the house's own design and the first forge reboot it was written from, rather than an outside specification. It was agreed in the Cairn summit's [change 01, Forge][c01], whose outline it carries, and whose first run began with a hard shutdown on 24 November 2026 and brought the forge back online on 1 December 2026.

[Back to contents](#contents)

## 2. Outside sources

The change and the store files the standard draws on.

### 2.1 Authoritative

| Source | Governs | Last reviewed |
| --- | --- | --- |
| [Change 01, Forge][c01], the Cairn summit's, §1 to §4 | Every rule in the standard: what the forge is and its parts, the reboot, the hard and soft shutdowns, the startup's order, the housekeepers' baseline, the readiness checks, the territories one at a time, reconciling each package and the forge back online | 2026-12-02 |
| [The Cairn store's roster, Statuses][roster] | What Sleeping and Paused mean, that bots sleep and agents pause, and that the stand-down mark shows Paused | 2026-12-02 |

[Back to contents](#contents)

### 2.2 Advisory

| Source | Informs | Last reviewed |
| --- | --- | --- |
| [Change 01, Forge][c01], the Cairn summit's, §5 | The first run's Steps: a worked example of a hard shutdown, the machines brought level, each package reconciled and marked, the estate's own actors back, territories returning on the owner's word, and the readiness check that brought the forge back online | 2026-12-01 |

[Back to contents](#contents)

## 3. Last review

On 1 December 2026 the standard was written from change 01's outline as it stood once its first run ended, and brought into line with the outline at store commit `e562b17f`, after the owner settled every hold parking, the reset's sizes, the shelf and the returning hold. On 2 December 2026 it was brought into line with the outline at store commit `7e62169b`, after the owner settled the skill's kind, the stand-down mark, who chooses hard or soft, and the drill's cadence (FORGE-SKILL-KIND, STAND-DOWN-MARK, REBOOT-CHOOSER and DRILL-CADENCE, each option a). The skill follows no outside specification.

**Watching:**

- Change 01's open question ESCALATIONS-DETAIL.
- The next reboot or drill, the first run under this standard, for anything the first run did not exercise, such as a soft shutdown.

[Back to contents](#contents)

[c01]: https://github.com/krisb/ki-cairn-store/blob/7e62169b/work/cairn/cairn.summit/01-forge.change.md
[roster]: https://github.com/krisb/ki-cairn-store/blob/0fb8804e/roster/_index.md#statuses
