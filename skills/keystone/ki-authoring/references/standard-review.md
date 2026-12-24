---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-24T09:23:43Z
ki-status: in force
---

# Review standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Who reviews](#41-who-reviews)
  - [4.2 What it is reviewed against](#42-what-it-is-reviewed-against)
  - [4.3 Anchors](#43-anchors)
  - [4.4 A finding's shape](#44-a-findings-shape)
  - [4.5 The outcome](#45-the-outcome)
  - [4.6 One review perspective](#46-one-review-perspective)
  - [4.7 What each kind adds](#47-what-each-kind-adds)
- [5. Reference](#5-reference)
  - [5.1 A finding written out](#51-a-finding-written-out)
  - [5.2 Review states by kind](#52-review-states-by-kind)

## 1. Introduction

This standard sets out how anything already made is reviewed in Knowledge Islands: records, change documents, designs, standards and skills alike. A review is one reader's assessment of something already made, made against what it was meant to meet; the person who owns the thing decides what follows from it.

Two things are held the same for every kind. Every review has one shape, so that a finding reads the same whatever it is about. And every review ends in one of the same two outcomes, so that everything awaiting its owner can be listed in one place and acted on in the same way. Each kind's own skill cites this standard and adds only its own anchors and what it is reviewed against. The sources behind these rules are in [the sources file](sources.md).

The rules were set in the Cairn apex's [change 16, the Design guild](https://github.com/krisb/ki-cairn-store/blob/9a7354a/work/cairn/cairn.summit/16-design-guild.change.md#46-one-design-review).

[Back to contents](#contents)

## 2. Scope

The review of any reviewable document or skill, from who reads it to where its outcome is recorded.

### 2.1 In scope

- Who reviews, and who decides.
- What a thing is reviewed against.
- How a finding is anchored, and its shape.
- The two outcomes, the four faults that hold a change back, and where each outcome is recorded.
- The one review perspective across every kind.
- What a kind's own skill may add.

[Back to contents](#contents)

### 2.2 Out of scope

- How a review held as a meeting runs: [`ki-meeting`](../../../work/ki-meeting/SKILL.md)'s review standard.
- Each kind's own anchors and governing standards: its skill, such as [`ki-design`](../../ki-design/SKILL.md) for a design.
- The format of what is reviewed, and the field that holds its review state: its format standard, such as the [record format](standard-formats-record.md) or the [change format](standard-formats-change.md).
- A consolidated review in the record format, which is a record and not a review in this standard's sense.
- Mechanical checks, such as a linter or an audit's rubric run; a review may cite their results.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Review** | A reader's assessment of something already made, against what it was meant to meet, whose outcome its owner decides. **Standard:** this one, [1](#1-introduction) |
| **Reviewer** | One who reads the thing under review and gives findings on it; never its maker. **Standard:** this one, [4.1](#41-who-reviews) |
| **Owner** | The one who decides a review's outcome, such as `ki-owner` on a design or the owner of a work package. **Standard:** this one, [4.1](#41-who-reviews) |
| **Finding** | One reviewer's point on one anchored thing, in the shape [4.4](#44-a-findings-shape) sets. **Standard:** this one, [4.4](#44-a-findings-shape) |
| **Anchor** | The one thing a finding names, exactly, which a reader can open. **Standard:** this one, [4.3](#43-anchors) |
| **Blocking finding** | A finding about one of the four faults in [4.5](#45-the-outcome), which holds the thing back until it is settled. **Standard:** this one, [4.4](#44-a-findings-shape) |
| **Outcome** | The owner's decision on a review, Approve or Accept with changes, recorded where the thing changes. **Standard:** this one, [4.5](#45-the-outcome) |
| **Review perspective** | One list of everything awaiting its owner's review, whatever its kind. **Standard:** this one, [4.6](#46-one-review-perspective) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 Who reviews

A review is only worth having if the reader is fresh and the decision is clearly someone's. These five rules keep the maker, the reviewers and the owner apart.

1. **The reviewer did not make it.** A session that made something does not review it: a different session, or the owner, does. A maker checks its own work before handing it over, but that check is not the review, because a fresh reader can spot a gap between what was intended and what is actually there.
2. **Each reviewer reads independently.** A reviewer writes its findings before it reads any other reviewer's, so the first view is its own; where findings differ, both stand and the owner decides.
3. **The reviewer reads; it does not change** the thing under review, so that every finding is about the same thing. What changes is asked for in a finding and made by the maker or through a change document.
4. **The owner decides.** A finding is a recommendation; only the owner gives the outcome. The owner may also be the reviewer, as when the owner reviews a session's record.
5. **One named reviewer, one pass.** The brief for each change names one reviewer, who makes one pass over the source. A second reviewer is added only for a named legal, privacy, data-integrity or installer concern that the brief names. A deployment may name specialist gates that always apply to a kind of work, such as a multi-viewpoint legal review or a blind review of a question to the owner, and keeps them with its own bindings; they stay exceptions to the one pass and do not widen it.

[Back to contents](#contents)

### 4.2 What it is reviewed against

A review is not a matter of taste: it measures a thing against what it was meant to be. These rules say what to measure against, and in what order.

1. **Fixed first.** What is under review is named exactly and fixed, as at a commit, so every finding is about the same thing.
2. **Its brief:** what the thing is for, what it must satisfy and what it leaves out, as its kind holds it: a design's or change's Introduction, a record's Purpose and Goals, a skill's description and scope.
3. **Its governing standards:** its format and the standards of the skill that owns its kind, each cited by section or rubric item.
4. **Precedent:** the agreed documents and decision records it sits beside. A departure from precedent is a finding unless the thing says why.
5. **Coarser first.** Where a kind is made at levels, a coarser level is reviewed and agreed before the finer one is.
6. **Not taste.** Every finding ties to the brief, a standard or precedent, and says which.
7. **A plain rewrite is checked against its original.** Text rewritten into plain English, legal text above all, is reviewed point by point against the original, and a point lost, softened or changed is a finding ([faithful, not fluffed](standard-authoring.md#47-plain-english-for-readers)).
8. **Less is more, for a rule.** Where the thing under review makes or changes a rule, ask three questions of each rule. Does it need this much precision? Does it add yet another element for its reader to cope with? Does it contradict or overlap another rule, here or in a skill? Each yes is a finding. The fix loosens, drops or merges the rule, and points to the one copy that stays live.

[Back to contents](#contents)

### 4.3 Anchors

A finding is useful only if its owner can go straight to the place it is about. So **each finding is anchored to one thing a reader can open,** named exactly enough that a link or a search lands on it, and linked where the place has a link. The general anchors:

- **A section,** by its number or heading, such as §2.3.
- **A line or range** in a file, as `path:line` at the fixed commit.
- **A front matter field,** by its name, such as `ki-status`.
- **A rubric item,** by its code, such as DESIGN-4.
- **An id:** a requirement's, a decision's or a resource's, such as `design:wayfinder` or ADR-KI-HARNESS-SKILLS-016.
- **The whole thing,** by its id or path, for a finding that is about no one part of it.

A finding about several places is several findings, unless it is about the whole. Each kind's skill adds the anchors its kind needs, as [4.7](#47-what-each-kind-adds) sets out.

[Back to contents](#contents)

### 4.4 A finding's shape

Every finding has the same five parts, in this order, so that an owner can scan a review and find the same thing in the same place each time. [5.1](#51-a-finding-written-out) shows one written out.

1. **Anchor,** as [4.3](#43-anchors) sets out.
2. **Kind,** one of five, in [Conventional Comments](https://conventionalcomments.org/)' sense:
   - `issue`: a problem with the thing as it stands, against its brief, a standard or precedent;
   - `suggestion`: an improvement the reviewer proposes;
   - `question`: something the reviewer cannot settle without the maker or the owner;
   - `note`: something to know, asking nothing;
   - `praise`: something to keep.
3. **Whether it blocks:** `blocking` or `non-blocking`. Only an issue or a question can block, and only for one of the four faults in [4.5](#45-the-outcome); a blocking finding must be settled before the thing is approved, and every other finding is non-blocking.
4. **What to change:** for an issue or a suggestion, the change asked for, concrete enough to act on; for a question, the answer needed. A note or praise may leave it out.
5. **Confidence:** high, medium or low, and, when below high, what would raise it, such as a check run, a source read, a render seen or the owner's word.

**The reviewer runs the check where it can before writing the finding,** rather than leaving it to the owner: it renders the board, runs the test, follows the link. **Every review ends by saying what it did not check,** in a closing line or list, so that a clean review is never read as more than it was.

A finding is written as one list item, as [5.1](#51-a-finding-written-out) shows. A review gives its findings in the order of their anchors, then its line of what was not checked.

**Screenshot evidence is light mode, at the width the change is for.** Dark mode and the other supported widths are added only when the change touches colours, theme or layout. Only widths the product supports are captured, as `ki-design-system`'s [supported form factors](../../../design/ki-design-system/references/standard-design-system.md#481-supported-form-factors) set: an Atrium app is desktop only, from 1280 px up. One spot check of dark mode across the apps is made each week.

[Back to contents](#contents)

### 4.5 The outcome

The outcome is where a review becomes a decision, and it is always the owner's.

1. **Two outcomes, both the owner's.** **Approve:** accepted as it stands. **Accept with changes:** accepted, with the open findings turned into new work in a change document, or wherever the kind's skill routes its work, and the thing approved at once rather than rewritten, as the record format sets for a record. There is no third outcome.
2. **A change lands on its first review.** The thing is approved or accepted with changes at once, and its findings go to its maker as the next change on top. A review holds a change back only for one of four faults: it loses or corrupts data; it gets legal text or figures wrong; it breaks an install or a running app; or it exposes something private. A thing held back for one of them stays awaiting review until it is put right.
3. **Recorded where the thing changes,** in the field its format already gives it: a record's `ki-review`; a change document's `ki-status`, from `review` to `agreed`; and a design or standard through the change document that moves it. No review field is added to a document that has none.
4. **Findings go to the change document.** Where a change document moves the thing, its review is that change's review: a blocking finding becomes its question, the other issues and suggestions its gaps or notes, and notes and praise need nothing.
5. **Setting a thing aside is not a review outcome.** Shelving, replacing or withdrawing goes through the thing's own life cycle, by a change document.
6. **An approval covers the version the owner saw.** A change of substance to an approved thing sets it back to awaiting review, and the owner reviews what changed since the version approved, as the record format sets for a record, whose theme record changes as its theme's work lands; a design or standard changes only through a change document, which takes its own review.

[Back to contents](#contents)

### 4.6 One review perspective

Everything reviewable is either awaiting its owner or approved, so one list shows everything awaiting review, of every kind, and each is acted on with the same two outcomes, as the Wayfinder's review perspective does. Each kind keeps its awaiting and approved states where its own format puts them: a record in its `ki-review` field, a change document in its `ki-status`, and a design, a standard or a skill through its change document, which for a standard is agreed and then landed. [5.2](#52-review-states-by-kind) lists the exact values and the format that sets each.

[Back to contents](#contents)

### 4.7 What each kind adds

**A kind's skill adds anchors, governing standards and fields to a finding; it keeps the finding's shape and the two outcomes,** and cites this standard rather than restating it.

- **`ki-design`** adds the design anchors, a board code and region, a component by its name and level, a C4 element, and an API resource or operation, and reviews a design against the design format, its kind's levels and, for a visual design, the design system's floor.
- **`ki-design-system`** reviews each board of a round against the brief's rules and its rubric before the round is posted.
- **[`ki-skills`](../../ki-skills/SKILL.md)**' REVIEW mode adds a candidate's disposition and roadmap treatment, and its Accept with changes routes the accepted candidates to the roadmap as the work it creates.
- **The [record format](standard-formats-record.md#42-review)** keeps a record's review state and turns an acceptance with changes into new work.
- **`ki-meeting`**'s review standard holds a review as a meeting: its brief, its verdicts on each part and how it closes.

[Back to contents](#contents)

## 5. Reference

Precise detail that the rules above point to.

### 5.1 A finding written out

The shape [4.4](#44-a-findings-shape) sets, as one list item:

```markdown
- **§2.3 · issue · non-blocking.** The empty state is not drawn for the list. **Change:** add it beside the loaded state. **Confidence:** medium; a render at the narrowest supported width would raise it.
```

[Back to contents](#contents)

### 5.2 Review states by kind

| Kind | Awaiting | Approved | Its review state is set by |
| --- | --- | --- | --- |
| Record | `ki-review: awaiting` | `ki-review: approved` | The [record format](standard-formats-record.md#42-review) |
| Change document | `ki-status: review` | `ki-status: agreed` | The [change format](standard-formats-change.md#41-front-matter) |
| Design | Its change in `review` | Its change `agreed`, moving the design's `ki-status` | The [design format](standard-formats-design.md#42-statuses) |
| Standard | Its change in `review` | Its change `agreed`, then landed | The [standard format](standard-formats-standard.md#44-how-a-change-lands) |
| Skill | Its guild change in `review` | Its guild change `agreed` | `ki-skills` |

[Back to contents](#contents)
