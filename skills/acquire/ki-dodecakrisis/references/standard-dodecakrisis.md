---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-08T23:20:17Z
ki-status: in force
---

# D12 standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 The ten rules](#41-the-ten-rules)
  - [4.2 Configuration](#42-configuration)
  - [4.3 The rules file](#43-the-rules-file)
  - [4.4 Writes and approvals](#44-writes-and-approvals)
- [5. Reference](#5-reference)
  - [5.1 Guard fields](#51-guard-fields)
  - [5.2 Deposit route fields](#52-deposit-route-fields)
  - [5.3 Rule fields](#53-rule-fields)
  - [5.4 An example rules file](#54-an-example-rules-file)

## 1. Introduction

How D12, the Dodecakrisis, runs: the ten rules, the rules file and its guards, the configuration a declaring repository supplies, and the approval every write needs. The concept, the twelve Ds, their names and why, is the Knowledge Islands D12 card's; this standard holds the rules and how they run. The [mailbox standard](standard-mailbox.md) binds D12 to a mailbox and the [learning standard](standard-learning.md) improves its rules.

The sources behind these rules are in [the sources file](sources.md).

The rules start with the model: a sorter that every delivery enters and every item leaves only through its rules ([4.1](#41-the-ten-rules)). They then say what a repository declares to use it ([4.2](#42-configuration)), what the rules file holds and the protections built into it ([4.3](#43-the-rules-file)), and the conditions every write to a mailbox, the rules file or the corrections log must meet ([4.4](#44-writes-and-approvals)). The exact fields of the rules file and an example are in [section 5](#5-reference).

[Back to contents](#contents)

## 2. Scope

The sorter's rules and how they run; the concept and the execution belong elsewhere.

### 2.1 In scope

- The ten rules, and the outcomes a rule can name.
- The configuration a declaring repository supplies.
- The rules file, its guards, Deposit routes and rules.
- The conditions every write must meet.

[Back to contents](#contents)

### 2.2 Out of scope

- The D12 card owns the concept: the twelve Ds, their names and why.
- `mcp-gsuite` and `mcp-m365` own the protected list and its enforcement, and the tools D12 calls.
- Harbour's `ki-muninn` owns execution: `ki-muninn d12 sweep`, `ki-muninn d12 learn` and the mail import that reads each Deposit route.
- [`ki-acquire`](../../../keystone/ki-acquire/SKILL.md) owns capture, curation and dispatch after Deposit; the evidential owner, such as Legal, owns naming, filing and verifying evidential copies.
- Scheduling belongs to the scheduler and is approved separately each time.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Outcome** | One of the seven queues or the two exits a rule can name, each with its D number. **Standard:** this one, [4.1](#41-the-ten-rules) |
| **Queue** | An outcome worked to a conclusion, after which the item goes back through the rules. **Standard:** this one, [4.1](#41-the-ten-rules) |
| **Exit** | Deposit or Delete, reached only from the sorting rules. **Standard:** this one, [4.1](#41-the-ten-rules) |
| **Guard** | A query fragment that a rule's query excludes; each mailbox has one evidential guard. **Standard:** this one, [4.3](#43-the-rules-file) |
| **Deposit route** | Where a deposited item is captured, in what form, to where and for whom. **Standard:** this one, [4.3](#43-the-rules-file) |
| **Write** | Anything that changes a mailbox, the rules file or the corrections log. **Standard:** this one, [4.4](#44-writes-and-approvals) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

[Back to contents](#contents)

### 4.1 The ten rules

D12 is a sorter. Everything delivered drops into Do; the sorting rules place it in a queue by what it looks like; each queue is worked to a conclusion; a concluded item goes back through the rules, until the rules send it out to Deposit or Delete.

![D12, the Dodecakrisis: deliveries drop into Do, whose sorting rules place each item in one of the seven queues, Determine to Digest, or send it out to Deposit or Delete; concluded items go back through the rules, and the Docket keeps the actions the queues make](../assets/d12-dodecakrisis.svg)

1. **The sorting rules are Do's top.** They place each delivery in a queue, or send it straight to Deposit or Delete. Sorting by hand is the same step done by a person.
2. **The cycle.** Concluded items come off the bottom of the queues and go back through the sorting rules, which place them again or send them out. The loop is the same whether a step was automatic or by hand.
3. **Only the rules send items out.** Deposit and Delete are reached from the sorting rules, never directly from a queue.
4. **Two exits.** Everything ends in Deposit or Delete; nothing stays in Do for good.
5. **Delete carries a reason, not a sub-state.** Junk is a reason, not a special case, and "junk" is the reason that teaches the rules. The rule that sent an item to Delete is its reason.
6. **Everything has a timeline.** Defer carries a wake-up date. Deposit carries a retention period, and when it ends the item is pruned to Delete. Evidential material is kept word for word for as long as its owner requires; the rest keeps only its gist for a period. A Deposit may carry a reminder without keeping the item in a queue.
7. **Determine teaches.** Every item placed by hand from Determine is a candidate for a new sorting rule, so Determine shrinks over time. Determine shrinking is the measure that the rules are learning.
8. **The Docket keeps actions.** A queue's conclusion may make an action that outlives its item, while the item itself goes back through the rules.
9. **Deposit is a handoff.** What happens to a deposit next, its capture, curation and dispatch, belongs to the knowledge capture funnel, which starts at Deposit and which `ki-acquire` governs.
10. **The sorter comes before the funnel.** Not everything enters the funnel: the sorter is where things are held back or dropped.

The outcomes a rule can name are the seven queues and the two exits, each with its D number:

| # | Outcome | Kind | Meaning |
| --- | --- | --- | --- |
| 3 | Determine | queue | The rules cannot place it, so a person does |
| 4 | Decide | queue | The owner acts |
| 5 | Discuss | queue | Talk it through at the next contact |
| 6 | Delegate | queue | Someone else acts |
| 7 | Defer | queue | Back into the rules on a date |
| 8 | Dormant | queue | Someday, with no date |
| 9 | Digest | queue | Read over time, then let go |
| 10 | Deposit | exit | Kept, with a retention period, through a Deposit route |
| 11 | Delete | exit | Let go, with the rule as its reason |

[Back to contents](#contents)

### 4.2 Configuration

The declaring repository's `.ki.toml` holds one `[skills.ki-dodecakrisis]` table with three properties and no others:

| Property | Shape | Meaning |
| --- | --- | --- |
| `mailboxes` | Table of named mailboxes, each its own `[skills.ki-dodecakrisis.mailboxes.<name>]` table | Each entry has `provider` (`gmail` or `m365`), `server` (the mail server's name in the MCP inventory, such as `kb-mcp-gsuite`) and `root` (the label or folder root, normally `D12`) |
| `rules` | Repository-relative path | The rules file |
| `corrections` | Repository-relative path | The corrections log |

```toml
[skills.ki-dodecakrisis]
rules = "d12/rules.toml"
corrections = "d12/corrections.jsonl"

[skills.ki-dodecakrisis.mailboxes.gmail]
provider = "gmail"
server = "kb-mcp-gsuite"
root = "D12"
```

An empty table declares the skill with no mailbox, and then nothing else is required. Once a mailbox is declared, `rules` and `corrections` are required and both files exist. The protected-label list is never configured here: it belongs to the mail server's per-account configuration, as the [mailbox standard](standard-mailbox.md#42-protected-labels) sets out.

[Back to contents](#contents)

### 4.3 The rules file

The rules file is TOML in the declaring repository, holding three arrays of tables: guards, Deposit routes and rules. Every identifier is unique within its array. The fields each array's entries carry are listed in [5.1](#51-guard-fields), [5.2](#52-deposit-route-fields) and [5.3](#53-rule-fields), and [5.4](#54-an-example-rules-file) shows one of each; this section says what each array is for and the conditions that bind it.

**Guards.** A guard is a query fragment that a rule's query excludes. Each declared mailbox has exactly one evidential guard, `evidential = true`: the senders, threads and subjects that may be evidence, so no Delete or Digest rule, and no rule that sets age, can ever match them. A guard names a declared mailbox and holds its fragment in the provider's search syntax ([5.1](#51-guard-fields)).

**Deposit routes.** A Deposit route says where a deposited item is captured, in what form, to where and for whom. An item leaves the mailbox only once its route's owner has verified the stored copy. A route names a declared mailbox, the capture label or folder that the importer reads, the form (`capture` for a faithful Markdown capture, or `eml.txt` for the raw message, unchanged), the destination where the importer writes it, and the owner who verifies the stored copy ([5.2](#52-deposit-route-fields)).

**Rules.** A rule places what its query matches. Its query is written in the provider's search syntax and matches from headers only. Every rule names a declared mailbox, one of the nine outcomes above, a mode, a confidence, an origin and the approval that put it live ([5.3](#53-rule-fields)). Three conditions bind particular rules:

- A Delete rule, a Digest rule and any rule that sets `age` carry `guards`, the guard ids its query excludes, and the list must include the mailbox's evidential guard.
- A Deposit rule names a declared Deposit route.
- A short-lived rule sets `age`, in whole days, after which the Short-lived sweep places what the rule matched in Delete; a rule without `age` is not short-lived.

The mode decides how far a rule acts alone: `automatic` takes the item out of the inbox, while `suggest` labels it and leaves it for the owner to confirm or move. The origin records where a rule came from: `stated` (the owner said it), `learnt` (drafted from corrections) or `decision` (from a decision in a work package).

Rules:

- **Only rules send items out.** Deposit and Delete come only from a rule in this file or a sweep the [mailbox standard](standard-mailbox.md#43-sweeps) sets; a person working a queue concludes the item and it goes back through the rules.
- **Delete only labels.** A Delete rule adds the Delete outcome; the Delete sweep moves it to Trash after its grace period. No rule trashes at once.
- **Every Delete or Digest rule, and every rule that sets age, carries the evidential guard.** Gmail runs every matching filter and Outlook stops at the first, so order never protects anything; the guard does. Age leads straight to deletion through the Short-lived sweep, so a rule that sets it is guarded as a Delete rule is.
- **A stated rule outranks a learnt one.** Where two rules match, `stated` wins over `learnt`, and both are reported.
- **Every rule is dry-run with a count before it goes live.** The count is shown with the approval, and the rule goes in once it matches what was expected.

[Back to contents](#contents)

### 4.4 Writes and approvals

Every mode reads first. A write is anything that changes a mailbox (a label, folder, category, filter, rule or message) or the rules file or corrections log. A write happens only when all of these hold:

- **It cites its approval.** The approval is the owner's answer or a logged decision that names the run, the rule, the sweep or its schedule. Silence and a recommended option are never approval. Scheduling a sweep or the learning loop is its own approval each time.
- **It was dry-run first.** The dry run reports the count for each rule, sweep or label, and a run whose live count differs from the approved one stops.
- **It is D12's own.** D12 manages only what carries its prefix: labels or folders under the root, and filters or rules whose name begins with `D12`. It adds or deletes those as needed and never changes an unprefixed filter, rule or label, which belong to whoever made them. Platform filters and rules are optional helpers: D12 runs without them.
- **It touches nothing protected.** The run reads the protected list from the server before it starts, never targets a protected label, folder or category, and stops at the first refusal, reporting it. A refusal is never worked around.
- **It reads headers only.** Rules, sweeps and corrections use senders, subjects, dates, labels and thread membership. No message body is read.

[Back to contents](#contents)

## 5. Reference

Precise detail that the rules in section 4 point to. It adds no rule; each part is read with the rule that cites it.

### 5.1 Guard fields

The guards array of [4.3](#43-the-rules-file) takes these fields.

| Field | Required | Meaning |
| --- | --- | --- |
| `id` | yes | Such as `G` |
| `mailbox` | yes | A declared mailbox |
| `query` | yes | The fragment the rule excludes, in the provider's search syntax |
| `evidential` | no | `true` for the mailbox's evidential guard |

### 5.2 Deposit route fields

The Deposit routes array of [4.3](#43-the-rules-file) takes these fields.

| Field | Required | Meaning |
| --- | --- | --- |
| `id` | yes | Such as `inbox-capture` |
| `mailbox` | yes | A declared mailbox |
| `folder` | yes | The capture label or folder that the importer reads |
| `form` | yes | `capture` for a faithful Markdown capture, or `eml.txt` for the raw message, unchanged |
| `destination` | yes | Where the importer writes it |
| `owner` | yes | Who verifies the stored copy, such as `inbox` or `legal` |

### 5.3 Rule fields

The rules array of [4.3](#43-the-rules-file) takes these fields.

| Field | Required | Meaning |
| --- | --- | --- |
| `id` | yes | Such as `R07`; the provenance label `<root>/Rules/<id>` follows it |
| `mailbox` | yes | A declared mailbox |
| `query` | yes | The match, in the provider's search syntax, from headers only |
| `outcome` | yes | One of the nine outcomes above |
| `mode` | yes | `automatic` takes the item out of the inbox; `suggest` labels it and leaves it for the owner to confirm or move |
| `confidence` | yes | `high`, `medium` or `low` |
| `origin` | yes | `stated` (the owner said it), `learnt` (drafted from corrections) or `decision` (from a decision in a work package) |
| `approval` | yes | The decision or answer that put it live, such as a `D12-RULE` line or a query tag |
| `guards` | for Delete, Digest and any rule that sets `age` | The guard ids the query excludes; must include the mailbox's evidential guard |
| `route` | for Deposit | A declared Deposit route |
| `filter` | no | The name of the platform filter or rule that helps it, which begins with `D12` |
| `age` | for a short-lived rule | Whole days after which the Short-lived sweep places what the rule matched in Delete, such as `7` for sign-in codes or `3` for parcel tracking; a rule without it is not short-lived |

### 5.4 An example rules file

One guard, one Deposit route and one rule, as the rules file holds them.

```toml
[[guard]]
id = "G"
mailbox = "gmail"
evidential = true
query = "-from:(solicitor.example) -label:_INBOUND-Legal"

[[route]]
id = "inbox-capture"
mailbox = "gmail"
folder = "Inbox Capture"
form = "capture"
destination = "knowledge/intake/captured"
owner = "inbox"

[[rule]]
id = "R07"
mailbox = "gmail"
query = "from:(substack.com OR medium.com)"
outcome = "Digest"
mode = "automatic"
confidence = "high"
origin = "decision"
approval = "GD12-AUTO a"
guards = ["G"]
filter = "D12 R07 newsletters to Digest"
```

[Back to contents](#contents)
