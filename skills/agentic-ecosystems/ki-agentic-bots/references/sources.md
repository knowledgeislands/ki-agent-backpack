---
ki-document-type: sources@2026-11-24T04:52:17Z
ki-revised: 2026-12-03T07:18:59Z
ki-refresh: external-spec · monthly
---

# Sources — where the bot practice standard comes from

## Contents

- [1. Introduction](#1-introduction)
- [2. Outside sources](#2-outside-sources)
  - [2.1 Authoritative](#21-authoritative)
  - [2.2 Advisory](#22-advisory)
- [3. Last review](#3-last-review)

## 1. Introduction

The sources behind [the bot practice standard](standard-bots.md). Its rules come from the Cairn summit's [change 70][c70] and the practice the first store's bootstrap file for its bots put in use from 22 November 2026; Orca's own documentation and command help govern only [4.12](standard-bots.md#412-on-orca).

[Back to contents](#contents)

## 2. Outside sources

Orca's own references govern what the standard says about Orca; the first store's bootstrap file informed the general practice.

### 2.1 Authoritative

| Source | Governs | Last reviewed |
| --- | --- | --- |
| [Orca][orca] 1.4.284, its bundled bot rules and `orca bot`, `orca orchestration` and `orca automations` command help, read on the primary workstation, with its release notes to 1.4.286 | A bot's folder, the files Orca owns, a fresh Home Chat, wakes, mail, automations, group rooms, the quiet ending and items | 2026-12-02 |

[Back to contents](#contents)

### 2.2 Advisory

| Source | Informs | Last reviewed |
| --- | --- | --- |
| The Cairn store's `BOTS.md`, at [`705a92dc`][bots] | The re-anchor, the kinds of wake, the working rules and the Orca section, generalised here from `50e99f45`; it stays that store's own instance | 2026-11-23 |
| The Cairn summit's [change 70][c70], [4.2](https://github.com/krisb/ki-cairn-store/blob/50e99f45/work/cairn/cairn.summit/70-bots.change.md#42-what-an-orca-bot-is) | What an Orca bot is, each fact marked verified or inferred, read on the primary workstation on 21 November 2026; unchanged to its close-out at `48d82993` before the change graduated | 2026-11-23 |
| The Cairn summit's [Forge (01)][c01], step 19, and `BOTS.md`'s browser-admin line at [`075cf478`][bots-browser] | Browser admin on agreed sites, decided by the owner on 29 November 2026 (BROWSER-ADMIN); the list stays in `BOTS.md` | 2026-12-01 |

[Back to contents](#contents)

## 3. Last review

A fact check on 2 December 2026 read Orca 1.4.284 on the primary workstation: its bundled bot rules, its `orca bot new-chat`, `orca orchestration send` and `orca automations create` help, `orca automations trigger-options`, its group-room prompts and the release notes from 1.4.268 to 1.4.284. It brought [4.12](standard-bots.md#412-on-orca) up to that release, adding `orca bot new-chat`, where an automation runs and reports (`--runs-in`, `--results-to`), event-started automations (`--on`, from Slack, GitHub, Linear, Gmail or Calendar), status mail between bots on one computer being recorded on an item, and @Name hand-offs in group rooms; every earlier fact in 4.12 still holds.

The full review, on 23 November 2026, re-read Orca 1.4.269 on the primary workstation, its bot rules and its `orca bot`, `orca orchestration send` and `orca automations create` help, and found every fact in [4.12](standard-bots.md#412-on-orca) still holding. It also found that the Cairn store's `BOTS.md` has moved on since the version the standard generalised, adding worktree, paced-check, drafts-only and card-answering rules.

**Watching:**

- Orca's bots are in beta and change from release to release; [4.12](standard-bots.md#412-on-orca) is re-read against each release the bots run on. The bots run 1.4.284 at the last check; 1.4.286 is out.
- Orca 1.4.271's memory journal of closed items, and its note that work state lives in Items and the journal, beside [4.6](standard-bots.md#46-memory-a-working-aid) and [4.7](standard-bots.md#47-the-work-package-counts-as-outstanding), which keep the package as the record.
- What `BOTS.md` still lists as not known: how long Orca keeps mail between bots, whether automations survive a restart, runs missed while the Mac sleeps, and how a Codex bot reads its files; and how group rooms' @mention hand-offs develop, with no convention adopted.

[Back to contents](#contents)

[c70]: https://github.com/krisb/ki-cairn-store/blob/50e99f45/work/cairn/cairn.summit/70-bots.change.md
[bots]: https://github.com/krisb/ki-cairn-store/blob/705a92dc/BOTS.md
[bots-browser]: https://github.com/krisb/ki-cairn-store/blob/075cf478/BOTS.md
[c01]: https://github.com/krisb/ki-cairn-store/blob/075cf478/work/cairn/cairn.summit/01-forge.change.md
[orca]: https://github.com/stablyai/orca
