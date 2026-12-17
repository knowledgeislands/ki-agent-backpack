---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-09T21:51:53Z
ki-status: in force
---

# Token snapshot standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Authority and privacy](#41-authority-and-privacy)
  - [4.2 The window](#42-the-window)
  - [4.3 Components and cost weights](#43-components-and-cost-weights)
  - [4.4 Measures](#44-measures)
  - [4.5 Breakdowns](#45-breakdowns)
  - [4.6 Folder layout](#46-folder-layout)
  - [4.7 Data format](#47-data-format)
  - [4.8 A good snapshot](#48-a-good-snapshot)
  - [4.9 Findings and their owners](#49-findings-and-their-owners)
- [5. Reference](#5-reference)
  - [5.1 The data file's fields](#51-the-data-files-fields)

## 1. Introduction

A token snapshot measures what an estate of agents actually spent on model calls over one week, read from each runtime's own session logs: where the tokens went, what every wake reloads before it works, and which wakes carried nothing. It is the observed side of [the tokenomics standard](standard-tokenomics.md)'s declared policy, and the evidence `ki-radar`'s [model-tier standard](../../../agentic-ecosystems/ki-radar/references/standard-model-tiers.md) needs before a default model moves. This standard holds the portable method; each runtime adapter, [`ki-env-tokenomics-claude`](../../ki-env-tokenomics-claude/SKILL.md) or [`ki-env-tokenomics-chatgpt`](../../ki-env-tokenomics-chatgpt/SKILL.md), says how its own logs supply the figures. The `ki tokens` command applies the method: it implements these definitions, records the weights and the format version, and writes no findings; reading the figures into findings and routing them stays with this skill's SNAPSHOT mode. The sources behind it are in [the sources file](sources.md).

The rules run in the order a snapshot is made. They say when one may be taken and what it may hold ([4.1](#41-authority-and-privacy)), the window it covers ([4.2](#42-the-window)), the components and weights every figure is built from ([4.3](#43-components-and-cost-weights)) and the measures taken from them ([4.4](#44-measures)). They go on to the tables the report carries ([4.5](#45-breakdowns)), where the two files live ([4.6](#46-folder-layout)) and the format of the data file ([4.7](#47-data-format)), then how to tell a good snapshot ([4.8](#48-a-good-snapshot)) and where each finding goes ([4.9](#49-findings-and-their-owners)). The field-by-field description of the data file is in [section 5](#5-reference).

[Back to contents](#contents)

## 2. Scope

The method for measuring observed token use and reporting it.

### 2.1 In scope

- When a snapshot may be taken, and what it may hold.
- The window, the components, the cost weights and the measures.
- The breakdowns, the folder layout and the data format.
- What makes a snapshot good, and where each finding goes.

[Back to contents](#contents)

### 2.2 Out of scope

- Which runtime log files and fields supply each figure: the runtime adapters.
- The kinds of wake and what a bot does on each: `ki-agentic-bots`' [standard](../../../agentic-ecosystems/ki-agentic-bots/references/standard-bots.md#43-by-kind-of-wake).
- Plan or rate-limit window use per account, billing and money.
- Acting on a finding: each finding's owner, under [4.9](#49-findings-and-their-owners).

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Snapshot** | One dated, read-only measurement of an estate's token use over a seven-day window, as a data file and a report. **Standard:** this one, [4.6](#46-folder-layout) |
| **Weighted tokens** | Token counts multiplied by the snapshot's recorded cost weights and summed: a relative measure labelled `~`, not money. **Standard:** this one, [4.3](#43-components-and-cost-weights) |
| **Fixed reload** | The first model call of a wake: what the wake pays before it does any work. **Standard:** this one, [4.4](#44-measures) |
| **Cold wake** | A wake whose first call wrote more than half its context to the cache. **Standard:** this one, [4.4](#44-measures) |
| **NO_REPLY wake** | A wake whose last answer is exactly the host's quiet ending. **Standard:** this one, [4.4](#44-measures) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part, in the order a snapshot is made.

### 4.1 Authority and privacy

A snapshot is taken only when the owner asks for one, or on a standing cadence the owner has set, such as a weekly audit. That request is the separately authorised session evidence each runtime adapter's standard requires before it reads session state; nothing else authorises reading the logs.

- **Read-only:** the collection opens session logs for reading and changes nothing on the machine.
- **Totals only:** a snapshot holds counts, token totals, medians and call times. It never holds message text, prompts, tool input or output, file paths from the machine, or secrets. The command may read a message's opening to classify its wake, or an answer to compare it with the quiet ending, and keeps only the result.
- **Each machine collects its own:** the collection runs on the machine whose logs it reads, and only its totals file leaves that machine.
- **Short identifiers:** a session appears only by a short prefix of its identifier, an agent by its slug, and a machine and an account by the names the estate already uses for them.

[Back to contents](#contents)

### 4.2 The window

The window is seven days of 24 hours, ending at a stated UTC time, normally when the collection starts. A model call counts when its timestamp falls in the window, and a wake when its first prompt does. A log file last modified before the window starts is skipped.

[Back to contents](#contents)

### 4.3 Components and cost weights

Every token count splits into four components: fresh input `i`, cache write `cc`, cache read `cr` and output `o`, with the number of model calls. Weighted tokens are `1 × i + 1.25 × cc + 0.1 × cr + 5 × o`, so one weighted million costs about what a million fresh input tokens cost.

These weights were set on 3 December 2026 from one provider's published relative rates, in [the sources file](sources.md): a five-minute cache write at 1.25 times base input, a cache read at 0.1 times, and output at five times. They are a fixed convention that keeps snapshots comparable, not a price list: a one-hour cache write costs 2 times, some models read the cache at 0.05 or 0.025 times, and other runtimes price differently, so weighted figures are approximate and labelled `~`. Each snapshot records its weights and stores the raw components, so a reader can re-weight.

[Back to contents](#contents)

### 4.4 Measures

These definitions are what every figure in a snapshot is counted by.

- **Model call:** each billed call counted once, however many log entries repeat it; the adapter says how it deduplicates.
- **Context of a call:** fresh input plus cache write plus cache read.
- **Main chat and subagent:** a session's own chat is its main chat; the work it hands to subagents or runs is counted apart, and is not attributed back to the wake that started it.
- **Background run and its job:** each subagent run, counted by the model it ran on and by its job, `review`, `build`, `research` or `other`, so that a change of model for a kind of job, such as code review moving off the strongest model (ONE-REVIEW-LADDER a), shows in the weighted tokens. The collector sets the job locally from the run's recorded agent type and a keyword match on its description, and keeps only the class, never the description or any prompt text.
- **Wake:** a prompt that is not a tool result, arriving after the agent has answered, starts a wake; prompts with no answer between them are one wake. A wake's cost is every main-chat call until the next wake.
  - Wakes are counted under the kinds of wake [`ki-agentic-bots`](../../../agentic-ecosystems/ki-agentic-bots/references/standard-bots.md#43-by-kind-of-wake) sets, by [4.7](#47-data-format)'s keys, and only where the host runs bots; elsewhere a snapshot reports by session.
  - A merged wake takes the first of `owner`, `mail`, `notification`, `automation`, `other_hook`, `other_title` and `other` that it holds.
- **Fixed reload:** the first call of each wake. Its share of all wake cost shows how much the estate pays before any work.
- **First-turn context:** the context of the first call of a session that started inside the window.
- **Cold wake:** a wake whose first call wrote more than half its context to the cache.
- **NO_REPLY wake:** a wake whose last answer is exactly the host's quiet ending, `NO_REPLY` on Orca, under [`ki-agentic-bots`](../../../agentic-ecosystems/ki-agentic-bots/references/standard-bots.md#412-on-orca).
- **Compaction:** a compaction boundary the runtime records in the window, counted per session.

[Back to contents](#contents)

### 4.5 Breakdowns

A snapshot's report carries these tables, each from the data file alone:

1. **By agent:** each agent's machine, components, weighted total, share of the estate, subagent share and calls.
2. **By model:** components and weighted total per model.
3. **Wakes by kind:** count, weighted cost, mean per wake, NO_REPLY count and cost, for main chats.
4. **Wakes by agent:** each agent's wakes by kind, and its NO_REPLY count and cost.
5. **Fixed reload:** per agent, the median first-turn context, median context per call in main chats and in subagents, wakes, the median context of a wake's first call, cold wakes, and the first calls' weighted cost and share.
6. **Heaviest sessions:** the ten heaviest by weighted cost, with calls, compactions and first and last call.
7. **Other runtimes:** each other runtime's totals per machine and model.
8. **Background runs by model and job:** per job and model, runs, calls, components and weighted total, with each job's share on the strongest model, and the change since `previous`.

[Back to contents](#contents)

### 4.6 Folder layout

Snapshots live in one folder of the estate's store set aside for token-economics analysis, apart from work records. Each is one stem, `<YYYYMMDD>-<kind>`, where the date is the UTC day its window ends and the kind is `weekly`, `asked` or `baseline`, with two files:

- `<stem>.json`: the data file, [4.7](#47-data-format)'s format, and the only file a reader such as a dashboard reads.
- `<stem>.md`: the report for people, in this order: Since the last snapshot, Headline findings, Tables, Recommendations, Method.

A baseline may instead be a folder, `<stem>/`, holding `data.json` and `report.md`; a reader takes `<stem>/data.json` as its data file. The data file names the method that made it.

[Back to contents](#contents)

### 4.7 Data format

**Proposed, version `token-economics/1`:** the format awaits the owner's review, and its fields may still change before it is settled. The data file is the only file a reader such as a dashboard reads ([4.6](#46-folder-layout)). The data file is one JSON object. Every token block is `{i, cc, cr, o, calls, w}`: fresh input, cache write, cache read, output, model calls and weighted tokens. A wake's `tok` and a session's `t` carry no `w`, since their weighted figure sits beside them.

The data file's fields are in [5.1](#51-the-data-files-fields). They give the snapshot's identity (`schema`, `kind`, `taken`, `method` and `previous`), its window and weights, the totals for each machine, agent and account, the ten heaviest sessions, Codex totals kept apart from Claude's and the changes since `previous`. The remaining rules about the data follow.

- **Wake kinds** are `owner`, `mail`, `notification`, `automation`, `other_hook`, `other_title` and `other`: the owner in a chat; mail or a message from another actor; a task or run finishing; a scheduled or event run or the host's own injection; a hook's feedback; the host's chat-title request; and anything else. A new kind may be added, and a reader counts a kind it does not know under `other`.
- **Seats:** each session's seat is read from the estate's seat-launch records and seat history, then the account-switching record for which account the machine was on at the time, otherwise the machine's live login at collection. A reader treats `account` and `accounts` as optional, since a baseline may have neither.
- **Derived, never stored:** estate totals, the subagent share, the reload per wake, the cold-wake share and the change since `previous` are worked out by the reader, so the file carries each number once.
- **No content:** the file holds no message text, no paths from the machine and no secrets.
- **A new version** of the format changes `schema`; a reader that meets a version it does not know stops rather than guessing.

[Back to contents](#contents)

### 4.8 A good snapshot

Before a snapshot is placed, check that:

- [ ] the window is seven days to a stated UTC end, and the stem's date is the UTC day it ends;
- [ ] every machine running agents is collected, or its absence is stated, with files, calls and sessions for each;
- [ ] `schema`, `kind`, `taken`, `method`, `previous` and `weights` are present, and the weights are [4.3](#43-components-and-cost-weights)'s or the difference is stated;
- [ ] the data file and the report hold totals only: no message text, paths from the machine or secrets;
- [ ] the figures reconcile: each agent's models and its main and subagent kinds sum to its total, and wakes count main chats only;
- [ ] the report opens with what changed since the previous snapshot, from `changes` and the deltas;
- [ ] each headline finding carries its figures, and each recommendation its owner, an estimate labelled `~` and a confidence, with overlapping savings flagged rather than added;
- [ ] the gaps are stated: what the logs cannot separate, what was missing, and whose sessions the run itself added.

[Back to contents](#contents)

### 4.9 Findings and their owners

Read the tables from the largest cost down. Name each finding by the lever it points at, with its figures and the share of the estate it touches, and send it as a proposal to the lever's owner. The snapshot changes nothing itself.

| Lever | Signal in the snapshot | Owner |
| --- | --- | --- |
| Model mix | A frontier model's share of routine or subagent work; a high subagent share | `ki-delegation`'s model rule and lean brief in [the background-runs standard](../../../agentic-ecosystems/ki-delegation/references/standard-background-runs.md#45-prompt-shape), and `ki-radar`'s [model-tier standard](../../../agentic-ecosystems/ki-radar/references/standard-model-tiers.md) before a default moves |
| Reload size | A large fixed reload or first-turn context | The store's bootstrap file and each soul and memory, under `ki-agentic-bots`' [bootstrap](../../../agentic-ecosystems/ki-agentic-bots/references/standard-bots.md#42-the-bootstrap-on-every-wake); the standing surface through this skill's AUDIT with its runtime adapter, skill descriptions to [`ki-skills`](../../../keystone/ki-skills/SKILL.md) and MCP definitions to [`ki-repo-mcp`](../../../repository/ki-repo-mcp/SKILL.md) |
| Wakes | Many wakes of one kind; a high NO_REPLY share | What a bot does on each wake and its automations, under `ki-agentic-bots`' [wake rules](../../../agentic-ecosystems/ki-agentic-bots/references/standard-bots.md#49-wakes-and-automations); what the host itself wakes a bot for, to the host's owner |
| Chat length and cache | Long chats, many compactions, many cold wakes | The runtime adapter for runtime settings such as cache lifetime, and the host's owner for session policy |
| Account windows | Plan or rate-limit pressure | The estate's account-usage monitor, not the snapshot |

A finding for an owner outside the estate's own repositories, such as an agent host's issue tracker, is a query to the estate's owner with the exact text proposed; nothing is posted without their word.

[Back to contents](#contents)

## 5. Reference

The material below is for looking up. The rules in [4.7](#47-data-format) point here and carry the reasons.

### 5.1 The data file's fields

The fields of the data file, version `token-economics/1`, which [4.7](#47-data-format) describes. The token block `{i, cc, cr, o, calls, w}` and the rules about wake kinds, seats, derived figures, content and versions are in 4.7.

| Field | Holds |
| --- | --- |
| `schema` | `"token-economics/1"`, the format and its version. |
| `kind` | `weekly`, `asked` or `baseline`. |
| `taken` | When it was collected, in UTC. |
| `method` | One string naming the command and its version, `"ki tokens <version>"`, as `"ki tokens 0.19.0"`. |
| `previous` | The stem of the snapshot it compares with, or `null` for the first. |
| `window` | `{start, end}` in UTC. |
| `weights` | `{i, cc, cr, o}`, the weights of [4.3](#43-components-and-cost-weights). |
| `machines.<machine>` | `{files, api_calls, sessions}` scanned on that machine. |
| `bots.<slug>` | One agent: `machine`, `account`, `total` and the token blocks by `models.<model>` and by `kinds.main` and `kinds.sub`; `wakes.<kind>` as `{n, w, tok, noreply, noreply_w}`; `first_call` as `{n, cold, cache_write_tokens, ctx_median, weighted}`; `ctx_median`, `ctx_median_main`, `ctx_median_sub`, `ctx_p90`, `first_turn_ctx_median` and `first_turn_ctx_n`; `runs.<job>.<model>` as token blocks plus `n`, the background runs of [4.4](#44-measures); `daily`, weighted tokens per UTC day; and, optionally, `memory_lines`, the lines in its memory index at collection. `account` is the seat, by account alias, it was on at collection. |
| `top_sessions` | The ten heaviest sessions: `session` (a short prefix), `bot`, `machine`, `kind` (`main` or `sub`), `project_class` (`home` for an agent's own folder, otherwise the class of folder), `t` and `w`, `compactions`, `first` and `last` call, and calls by `models`. |
| `codex.<machine>` | Codex totals: `files`, token blocks by `by_model.<model>`, and its `sessions`, each `{session, model, t, w}`. Unlike Claude, Codex records no cache write, so `cc` is 0 and cached input is `cr`. |
| `changes` | What landed since `previous`, one `{at, what, ref}` each: the date, one line, and a reference in the store. |
| `accounts.<alias>` | `{total, bots}`: the window's tokens for each account as a token block, attributed by the seat each session ran on, and the slugs of every agent that drew on it. The account totals add up to the estate's total. |

[Back to contents](#contents)
