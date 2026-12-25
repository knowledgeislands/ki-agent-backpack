---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-23T09:02:50Z
ki-version: 0.x.x
ki-status: in force
---

# Change format

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Front matter](#41-front-matter)
  - [4.2 Inputs and outputs](#42-inputs-and-outputs)
  - [4.3 Shape](#43-shape)
  - [4.4 Naming](#44-naming)
  - [4.5 Landing](#45-landing)
  - [4.6 Validation](#46-validation)
  - [4.7 Size and the template](#47-size-and-the-template)

## 1. Introduction

What a change document is: a proposal to change one or more standards, or how work is done, with its design outline and a planning section. It is where the proposal is worked out and the decisions needed for rollout are settled, with remaining gaps and consequences handled as [4.5](#45-landing) requires; what it agrees lands in the outputs it names. It follows the [format format](standard-formats-format.md). The sources behind these rules are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

The format of a change document, from its front matter to its last section, and what happens to it when it lands.

### 2.1 In scope

- A change document's front matter, status values, inputs and outputs.
- Its shape, Deltas call-outs, links and Changes table.
- How it is named, how it lands, and what a validator checks.

[Back to contents](#contents)

### 2.2 Out of scope

- What every type of document shares: the [format format](standard-formats-format.md).
- A change document's life cycle, from draft to deletion: `ki-work-package`'s [change documents](../../../work/ki-work-package/references/standard-work-package.md#46-change-documents), with [`ki-work design`](../../ki-work/SKILL.md) for the design loop.
- Where a change document is kept: whoever keeps it says.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Change document** | A proposal to change one or more standards, or how work is done: its design outline and a planning section. **Standard:** this one, [1](#1-introduction) |
| **Deltas call-out** | A quote block at the end of a section listing what the section changes, leaves open or causes, each linking forward. **Standard:** this one, [4.3](#43-shape) |
| **Question** | A point for the owner to settle before the work it touches goes ahead. **Standard:** this one, [4.5](#45-landing) |
| **Gap** | Something the change knowingly leaves uncovered, accepted by the time it is agreed. **Standard:** this one, [4.5](#45-landing) |
| **Consequence** | Work the change causes beyond its own outputs. **Standard:** this one, [4.5](#45-landing) |
| **Benefit** | How much a question's answer or a step helps or opens things up: high, medium or low. **Standard:** this one, [4.3](#43-shape) |
| **Cascade** | How far a step's effects spread and how hard they are to put back: contained, within its package and easily put back, or wide, reaching other packages, a standard, shared data, credentials or anything published. **Standard:** this one, [4.3](#43-shape) |
| **Confidence** | How sure we are a recommendation is the right direction: high, medium or low, with a one-line reason. **Standard:** this one, [4.3](#43-shape) |
| **Landing** | Carrying an agreed change's content into its outputs, with each gap and consequence given a home outside them. **Standard:** this one, [4.5](#45-landing) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 Front matter

```yaml
---
ki-document-type: change@<version ref of standard-formats-change.md>
ki-revised: 2026-12-10T22:45:27Z
ki-status: <one of the values below>
ki-inputs:
  - <organisation>/<repository>@<version ref>
  - <organisation>/<repository>:<path>@<version ref>
  - <file>@<version ref>
ki-outputs:
  - <organisation>/<repository>:<path, wildcards allowed>
---
```

`ki-status` takes one of these values. A change is only ever open (`draft`, `review`, `agreed` or `rolling out`), `done` or `cancelled`; none is paused or set aside, and a change waiting on something stays open and says what it waits on:

| Status | Meaning |
| --- | --- |
| `draft` | Being written; not ready for anyone to review. |
| `review` | Ready for its owner to go through, section by section. |
| `agreed` | Accepted by its owner; nothing is acted on until rollout starts. |
| `rolling out` | Its steps are being carried out. |
| `done` | Its steps are carried out and its changes landed. |
| `cancelled` | Closed without its work landing: no longer wanted, or overtaken by another change. A closing note under its Introduction names what replaced it, if anything, linked, and its open questions are withdrawn with it. `replaced`, the earlier spelling, is read as `cancelled` and warned on. |

A short status line may open the Introduction where it helps a reader, but the front matter is the record.

**A change in `review` is reviewed as the [review standard](standard-review.md) sets:** findings in its shape, the blocking ones becoming the change's questions, and its owner's outcome, Approve or Accept with changes, moving it to `agreed`.

[Back to contents](#contents)

### 4.2 Inputs and outputs

- **`ki-inputs`** lists what the change was written against, each with its version ref: a whole repository, `<organisation>/<repository>@<version ref>`, meaning it was considered as a whole; a file within one, `<organisation>/<repository>:<path>@<version ref>`, pointing out something that specifically informs the change; or another change document, `<file>@<version ref>`, the ref being its `ki-revised` when read. An input outside Git takes a date as its version ref, or its URL where it has one.
- **`ki-outputs`** lists every file the change writes, standards or code, as `<organisation>/<repository>:<path>`; a path may use wildcards, such as `knowledgeislands/tools-ki:src/agent/**`. A file the change edits is also an input; a file it creates is an output only.
- **A moved input does not block.** If an input has moved on by the time the change is acted on, what changed since its ref is taken into account, each Before in Changes is checked against the new version and corrected, and the ref moves up to it.
- **Out of date.** A change whose input names an older version than its current one is out of date, as for `ki-document-type` in the format format; it is brought into line when next acted on.

[Back to contents](#contents)

### 4.3 Shape

The items below run from the sections themselves, through the links and tables that tie them together, to how Steps, Questions and the Introduction's context are kept.

1. **Sections:** 1 Introduction, 2 Scope (2.1 In scope, 2.2 Out of scope), 3 Terms and definitions, 4 Outline, 5 Steps, 6 Changes, 7 Open (7.1 Questions, 7.2 Gaps, 7.3 Consequences).
2. **A section with subsections** may also hold the call-out for a change to the section as a whole, straight after its lead-in.
3. **Deltas call-out** at the end of each lowest-level section that changes, leaves open or causes something: a quote block of bullets, each opening **Change** (its row in Changes), **Open** (its question), **Gap** (its item in Gaps) or **Consequence** (its item in Consequences), naming the item's number and linking to its list, not the single item.
4. **Links back:** each row in Changes names in Where the output file and section it changes, and links to the section of this document it comes from; each question, gap and consequence ends with a **From:** link.
5. **Terms and definitions** is a two-column table of concepts, not front matter fields, each definition ending with a **Standard:** line naming the standard that defines it, or saying none yet.
6. **Changes** is a numbered table: number, Where, Before, After. Each row is a change to an output: Before is what the output says at its input ref, After what it will say once the change lands. Rows carry no status: the table may change during review like the rest, and is agreed with the whole. For an output that is code, Where names the repository and the component, Before and After say the behaviour or interface a user or caller meets, never the code, and the commits that carry it go in Steps.
7. **New and changed outputs.** For a new document, Steps say where it will live and what it takes to put it there, and Changes has one row: Before is None, After is the new document at its path. For a changed document, Steps say where it lives and what happens to it, such as edits, a move, a split or a rename, and Changes has a row for each change.
8. **Refinements are edits, not changes.** Improving the document's own wording or ideas during review leaves no trace in it; Git history keeps it.
9. **No history:** the change holds the current state only, under [4.9](standard-authoring.md#49-no-history-in-documents). It has no decisions list, and no name, date or option letter on any agreement; Git records the rest. A date stays only where it is itself content.
10. **Scope and Gaps do not repeat each other.** Out of scope sets the boundary and may link to a gap; Gaps holds the detail.
11. **Questions are weighed.** Questions in 7.1 are numbered.
    - Each carries, one line after its recommendation, `Benefit: high · Cascade: contained · Confidence: high (reason) · Waits on: none`; below high confidence, the line adds what would settle it.
    - Each step says what it waits on, if anything, and a step waiting on an unsettled question is not put forward.
    - Benefit and waits on between them say what comes first, so there is no separate priority.
    - A question or step its holder has put after a time or another change instead ends with a Defer clause, under `ki-work-package`'s [Defer clause](../../../work/ki-work-package/references/standard-work-package.md#defer-clause), which makes it defer rather than do.
    - An older change takes the line when it is next worked on.
12. **Steps are the change's plan.** They are a numbered list in the order taken, each saying what is done, where, and what it waits on.
    - There is no separate plan document: a change's Steps and a Ready work record's steps are the two places a plan is kept.
    - Step numbers are plain integers: a step added later takes a number of its own, never one like `31a.`, which `rumdl fmt` silently joins to the step before it.
    - Each step carries a GitHub task checkbox straight after its number, `1. [x]` once carried out and `1. [ ]` until then.
    - A ticked step names its proof, as "(`9b6d36c6`)", and no time, date or doer.
    - An open step may name what it waits on, such as an open question; it carries no date of when it began.
    - **Optional evidence clauses** sit on the step after its plain-language lead and before any trailing Defer, Blocked or Do clause. Each occurs at most once on an outcome, with the bold label and colon exactly as shown. The separator inside a clause is the middle dot, ` · `; it is not a new table or a second status store:
      - `**Outcome:** <id>`: a document-local lower-case kebab-case id, such as `theme-picker`. It is unique in that change and stays the same when the step is renumbered or its title changes. A reference names both the change document and this id; the step number alone is not the identity. Do not reuse a retired id for different work.
      - `**Who:** <holder>`: one accountable holder, using the store's actor id (`actor:<id>`), `work/<package-id>`, or `owner` for the human owner. Other contributors belong in the prose. Missing Who means unknown, not the last person mentioned.
      - `**Check:** <name> · <result> · <evidence>`: a named check, result `running`, `passed` or `failed`, and a link to its evidence. Passed means only that check passed; it never means approved. An explicit approval remains a separate linked decision naming its decider and scope.
      - `**Landed:** <app-or-output> · <repository> · <full-commit>`: the exact source outcome and its repository commit, not an assertion of delivery. Match this identity against each host's own receipt to say installed or running, retaining the receipt time, outcome, mismatches and failures. Source acceptance never proves installation.
      - `**Released:** <app-or-output> · <version> · <evidence>`: the version actually released and a link to its release evidence. A delivery tag is optional metadata, never required proof; absence of this clause does not prove unreleased.
    - **Split only where holders or states differ.** Keep one step for one outcome until its outcomes have different accountable holders or states. Then replace it with separate, normally numbered steps, each with its own Outcome id, checkbox and applicable clauses. Record the old-to-new identity mapping in the change; keep an existing id for an unchanged outcome and give new outcomes new ids. Never split a step's sentences automatically, introduce lettered step numbers or maintain a parallel hand-written table.
    - Clauses are optional, not permission to guess missing data. Preserve older steps without these clauses until their author works them; a reader shows unknown or unclassified rather than manufacturing a holder, activity, approval, release or installed state.

13. **The Introduction carries the context, once.** It says why the change matters and links to fuller context, such as the work, record or discussion behind it; Scope then bounds it, and nothing else in the document says it again. An older change takes this up when it is next worked on.
14. **Questions and gaps inherit that context.** Each question's Context and each gap adds only the facts it needs to stand alone, such as addresses, revisions, current values and links, so it can be discussed without a round trip; it never restates why the change matters. Each question also carries the five labelled parts of [a question for the owner](standard-authoring.md#48-a-question-for-the-owner), Context, Recommendation, Confidence, Reasoning and Confidence checks, and one missing a part is not asked. An older change takes this up when it is next worked on.
15. **Plain words lead.** A change document is written for its owner, so each title, lead-in, question and step opens in plain English under the [plain English rule](standard-authoring.md#47-plain-english-for-readers), and a tag or number is a handle or a link target, never the lead and never alone. A record is named by its title with its full code in brackets after it, never by the code alone or a shortened one. This changes none of the mechanical structure above: the section numbers, call-out openers and Changes numbers stay as they are, and a bare question tag stays only while its question is open, under [4.9](standard-authoring.md#49-no-history-in-documents).

[Back to contents](#contents)

### 4.4 Naming

A change document uses the suffix pattern, `[<name>.]change.md`. Where several are taken in order, their names are prefixed `NN-`, numbered in tens by group with gaps for new ones; a change split in two keeps its name, the second phase adding `-2`.

[Back to contents](#contents)

### 4.5 Landing

- **Open fills** while a change is in `draft` and `review`, and empties as it moves on. A real surprise met in rollout reopens it, under `ki-work-package`'s [plan first](../../../work/ki-work-package/references/standard-work-package.md#plan-first). A gap may be raised as a question and answered: either the change comes to cover it, or it is accepted as a known gap.
- **An answered question leaves Open** in the same commit its answer is applied to the Scope, Terms and definitions or Outline, with the work in Steps, as [4.9](standard-authoring.md#49-no-history-in-documents) sets. Nothing marks it, and its tag goes with it.
- **A question overtaken before it is asked** is deleted from 7.1, with its call-out.
- **By `agreed`,** Questions is None, and every gap left is accepted by that status, with no marker.
- **Before `done`,** each consequence and gap gets a home outside the standard, chosen by whatever manages the change: a step in this change if it is done in the rollout, or otherwise a record or a new change wherever that work keeps them. A home may lie ahead, and the item links forward to it. A link to its home then replaces the item, so by `done`, Gaps and Consequences are None too.
- **A new standard may stand first as a draft.** A change that creates a standard may put it at its final path with `ki-status: draft` before it lands, where something must name or link it first, as documents of a new type name their format standard; it need not, and otherwise the standard lands with the change.
- **Record once, when a step lands.** One commit per landed step, or per completed batch of steps, written by whoever did the work, holds the result, its evidence and the commit id, ticking the step as the Steps rules set. What is running now stays in the host's run and the package's Now line, never in the change. A review verdict or an install confirmation is one line on that step in the next landing commit, not a commit of its own. A choice made on the way is acted on, and written in plain words into the Scope, Outline or Steps it changes, in no list. A step is sized at about half a day of work. Where the order of events may matter, such as legal case proceedings, a deployment may declare that a named kind of record keeps every event, in `chronology_paths` under [4.9](standard-authoring.md#49-no-history-in-documents); that is the one exception, and it does not extend to other work.
- **Nothing from Open is written into a standard,** which stands complete within its scope.

[Back to contents](#contents)

### 4.6 Validation

Beyond the format format's checks, a validator checks:

1. **Front matter:** every field is present, and `ki-status` is one of the six values; `replaced` is warned on and any other value, `on hold` included, fails.
2. **Open against status:** an `agreed` change has no questions left; a `done` change has Gaps and Consequences of None. A question left in Open after its answer is applied, with a note or marker beside it, is reported.
3. **Inputs:** an input that has moved past its version ref is reported, asking for each Before to be checked against the new version; it does not block.
4. **Shape:** the seven sections and Deltas call-outs are present, and links run both ways.
5. **Small and clean:** the change is within the limits of [4.7](#47-size-and-the-template) and carries no decisions section, tag with an option letter, decider or date of agreement.
6. **Portable:** the parts that land, the Outline and each After, refer to no other change document, nothing still to come, and no particular package, session, person or process, unless the change is about that thing; such references belong in the Introduction, Steps and Open.

[Back to contents](#contents)

### 4.7 Size and the template

A change document is small, and the limits are hard: the audit of `ki-work-package` fails a change document over about 1,500 prose words or 30 KB, an `_index.md` over about 15 KB or a Now of more than three lines, and a change document with a Decided, Decisions or Decision log heading. A change that outgrows them is pruned, the part that is done going to Git, and its remaining work moves into a new change, named under [4.4](#44-naming). A change in progress is therefore never a place to keep what was done: its Outline says what the change is to do, its Steps what remains.

The [template](../assets/templates/change-document.md) is the skeleton of every section, and the [worked example](../assets/templates/change-document-example.md) shows one small change with a question asked and a question answered, the answer standing in its Scope and Outline and nowhere else.

[Back to contents](#contents)
