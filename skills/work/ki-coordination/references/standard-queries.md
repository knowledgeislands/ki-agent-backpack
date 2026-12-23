---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-23T09:02:50Z
ki-status: in force
---

# Coordinating-work standard: queries

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Questions](#41-questions)
    - [4.1.1 A good question](#411-a-good-question)
    - [4.1.2 Questions, actions and completed forms](#412-questions-actions-and-completed-forms)
  - [4.2 Query cap](#42-query-cap)
    - [4.2.1 Query re-check](#421-query-re-check)
    - [4.2.2 Questions converge](#422-questions-converge)
    - [4.2.3 Pacing questions](#423-pacing-questions)
    - [4.2.4 An answer settles it](#424-an-answer-settles-it)
    - [4.2.5 Keeping Open live](#425-keeping-open-live)
  - [4.3 Interactive pass](#43-interactive-pass)
    - [4.3.1 Quick round](#431-quick-round)
    - [4.3.2 Step pass](#432-step-pass)
  - [4.4 Goal-setting pass](#44-goal-setting-pass)
  - [4.5 Query review](#45-query-review)
  - [4.6 Review independence source](#46-review-independence-source)
  - [4.7 Defaults query](#47-defaults-query)
  - [4.8 Acceptance bundles](#48-acceptance-bundles)
- [5. Reference](#5-reference)
  - [5.1 The page](#51-the-page)
  - [5.2 Identifiers and bindings](#52-identifiers-and-bindings)
  - [5.3 Files of a pass](#53-files-of-a-pass)
  - [5.4 Applying an accepted change](#54-applying-an-accepted-change)
  - [5.5 The first-reply template](#55-the-first-reply-template)
  - [5.6 A trimmed example](#56-a-trimmed-example)
  - [5.7 A good and a bad question](#57-a-good-and-a-bad-question)

## 1. Introduction

This file holds how queries reach the owner: the interactive and goal-setting passes, blind query review, the defaults query and acceptance bundles. It extends [the core](standard-coordination.md). The sources behind its rules are in [the sources file](sources.md).

It is about how the owner is asked to decide things once a report has listed them or the owner asks for them directly, so that each decision is put briefly, one at a time, and is applied where the work lives. The rules run in this order:

1. **Questions and the cap ([4.1](#41-questions), [4.2](#42-query-cap)).** Every question lives in the Open section of its change document, and queries reach the owner in the Summary by default. A reply puts at most three, and a run re-checks them first while more than ten are open ([4.2.1](#421-query-re-check)).
2. **The passes ([4.3](#43-interactive-pass), [4.4](#44-goal-setting-pass)).** The interactive pass takes the open queries one decision at a time, two replies to a query, so the owner sends nothing between questions. Its quick round answers several at once, and its step pass is the form for reviewing changes to a document. The goal-setting pass walks the work's goals.
3. **Review and defaults ([4.5](#45-query-review), [4.6](#46-review-independence-source), [4.7](#47-defaults-query)).** A query that is medium or low confidence, or high with a destructive recommended course, goes to a blind review before it reaches the owner. Low-stakes choices already made go in one defaults query.
4. **Acceptance ([4.8](#48-acceptance-bundles)).** Records awaiting acceptance reach the owner as one bundle per work.

Section 5 holds the exact forms of the step pass and the first-reply template and example of the interactive pass. It adds no rule.

[Back to contents](#contents)

## 2. Scope

How queries reach the owner, and how many one reply puts to them.

### 2.1 In scope

- Where queries reach the owner, the query cap and the query re-check.
- The interactive pass: its two replies, the read-back, the real example, the discussion options, the plain fallback, its quick round and the step pass for reviewing changes to a document.
- The goal-setting pass.
- Blind query review and the marked review-independence source.
- The defaults query and acceptance bundles.

[Back to contents](#contents)

### 2.2 Out of scope

- A query's shape, its confidence, the reply block and tags: [reporting](standard-reporting.md).
- Unattended windows, before which packed queries are unpacked: [unattended windows](standard-unattended.md).
- Closing accepted records: `ki-work accept`'s [closure authority](../../../keystone/ki-work/references/standard-acceptance.md#42-obtain-closure-authority).

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Query cap** | At most three queries in one reply, the most critical first, then one line saying how many more are open and where they are held. **Standard:** this one, [4.2](#42-query-cap) |
| **Query re-check** | The run that, while more than ten queries are open, checks every one against where things stand before any is put to the owner, dropping, merging, re-rating and ranking them. **Standard:** this one, [4.2.1](#421-query-re-check) |
| **Interactive pass** | Taking the open queries one decision at a time, in two replies per query: the context in chat, then a short question card, or plain chat alone where the runtime has no card. **Standard:** this one, [4.3](#43-interactive-pass) |
| **Quick round** | The interactive pass's faster form, taken on the owner's word: the owner answers several queries at once, and the coordinator reads every answer back, then acts on them together. **Standard:** this one, [4.3.1](#431-quick-round) |
| **Step pass** | The interactive pass's form for a document review: one decision to a page, shown inline and numbered, each page holding the passage as a diff, its final version, how it will be received and the options, built ahead, answered in the owner's own words and applied to the working document when accepted. **Standard:** this one, [4.3.2](#432-step-pass) |
| **Discussion options** | The two options closing every query in a pass, Talk it through now and Come back at the end, so the owner can defer without typing. **Standard:** this one, [4.3](#43-interactive-pass) |
| **Query review** | One masked, blind review run a query goes to before it reaches the owner when it is medium or low confidence, or high with a destructive recommended course. **Standard:** this one, [4.5](#45-query-review) |
| **Acceptance bundle** | One `ACCEPT` query per work listing its records awaiting acceptance, oldest first, each with its recommendation, confidence and risk, brought by the territory's governor and by the State of play before any other query. **Standard:** this one, [4.8](#48-acceptance-bundles) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 Questions

Queries reach the owner in the Summary by default, except that a Summary whose summary runs long gives only their count until the owner has taken stock, under **Summary first** in [The Summary](standard-report-forms.md#417-the-summary). After a Summary that lists open queries, or on the owner's request, use the [interactive pass](#43-interactive-pass), or its [quick round](#431-quick-round):

- in the interactive pass: one decision per turn, its context in chat Markdown, then a short question card, or plain chat Markdown alone where the runtime has no card;
- in a quick round: several answers at once, acted on together.

**Where a question lives.** Every question for the owner lives in the Open section of the change document it belongs to, and the owner's answer is applied there. An Orca item, or any host's equivalent, is only a pointer: a doorbell that links to one question or step in a change document, holds no question, answer or work of its own, and closes once answered, under `ki-work-package`'s [three places](../../ki-work-package/references/standard-work-package.md#three-places). A question card asks a question; it never holds one.

**Choosing the recommended option.** Do not recommend the cautious option only because it is cautious when its downside can be undone; recommend what the evidence favours. Protections go only where the owner has drawn a line: a new one, such as a further check, a hold or a gate, goes to the owner as a question first and is not added on the agent's own judgement.

[Back to contents](#contents)

#### 4.1.1 A good question

Every recommendation, suggestion or proposed next step for the owner, in any channel or app, carries the five labelled parts, the marked wording-change form and the visual-question rule that `ki-authoring` owns in [A question for the owner](../../../keystone/ki-authoring/references/standard-authoring.md#48-a-question-for-the-owner); a worked pair is in [its 5.1](../../../keystone/ki-authoring/references/standard-authoring.md#51-a-good-and-a-bad-question). This file adds only the coordination flow:

- Where a question is delivered: a change document's Open section, the Wayfinder's Outbox, Compass. The Wayfinder's delivery of a visual question and the board checks are in [Visual choices in `ki-design-system`](https://github.com/knowledgeislands/ki-agent-backpack/blob/main/skills/design/ki-design-system/references/standard-design-levels.md#441-visual-choices). Compass's To review step marks a wording change with `diffOf` in `src/renderer/dom/to-review-step.ts`.
- A question missing a part goes back to its writer, and the query cap, query review and interactive pass below apply to every question.
- The Stop hook warns on a reply that gives a `medium` or `low` confidence with no Confidence checks. It also accepts the labels `To raise confidence` and `What would raise it` for that part.

[Back to contents](#contents)

### 4.1.2 Questions, actions and completed forms

A page that shows a change document draws each open point in one of three forms. The three are told apart at a glance, as Steps are, and the viewer invents none of them. The reading rules for the page are in the [reading and review standard](../../../keystone/ki-authoring/references/standard-reading-review.md#46-structured-questions-actions-and-completed-forms).

- **Question.** A point still to be settled, held in Open. It shows all five parts of [a good question](../../../keystone/ki-authoring/references/standard-authoring.md#48-a-question-for-the-owner) as written: Context, the recommendation, its confidence, its reasoning and its confidence checks, with the options and their wording. A viewer never adds a recommendation the author did not write.
- **Action.** Work to be done, held in Steps. It shows what is done, where, and what it waits on. Only a ticked step, or a line whose labelled state is Done or Executed, counts as complete. Agreed, proposed and answered do not.
- **Completed or answered.** A settled record shows its answer, the wording agreed and where it came from, beside the question it settled. A question that is still open never shows as answered, and its answer controls stay.
- **Where state is read from.** Only from a tick or a labelled state field that opens a line. Words inside a code fence or a quote, a heading that asks "answered?", and an example in the text never set a state.
- **Nothing is dropped.** The page keeps the author's context, recommendation, confidence, reasoning, wording and provenance, and never invents a state.

[Back to contents](#contents)

### 4.2 Query cap

A reply puts at most three queries to the owner, so each reply stays short enough to deal with.

- **Which three:** the most critical first: a query whose due date is close, or that blocks other work or another territory. Within the same criticality, the highest confidence first. The three come from the owner's do queries: a query whose question carries a Defer clause, under `ki-work-package`'s [Defer clause](../../ki-work-package/references/standard-work-package.md#defer-clause), is deferred, counted and listed in the banner as `👤 defer` with its release, and put in full only once released or when the owner asks for it.
- **The rest:** where more are open, one line after the last query says how many more there are and where they are held, as in `A further 7 are held in the package's change documents.`
- **Reply block:** it carries the same three queries and no others.
- **Where it applies:** to what one reply shows, in `## Queries` and the reply block: the Summary, the Status, the Bootstrap, a run report and every other form that carries queries in full. A Summary or Bootstrap that restates the open queries shows the top three in full and the further-queries line; a Summary under **Summary first** in [The Summary](standard-report-forms.md#417-the-summary) shows only their count until the owner has taken stock.
- **Where it does not:** the queries file and the change documents keep every open query in their Open sections.

[Back to contents](#contents)

#### 4.2.1 Query re-check

While more than ten queries are open with the owner, a run re-checks every one against where things stand before any is put to the owner, so no query asks about something, or contradicts something, that has moved on since the query was captured.

- **When:** before a reply, a Summary, a Bootstrap or an [interactive pass](#43-interactive-pass) puts any query to the owner, while more than ten are open across the package's change documents.
- **Who:** a background run under [`ki-delegation`](../../../agentic-ecosystems/ki-delegation/SKILL.md), since the coordinator does no substantive work itself, reading the change documents, the record and the repositories as they now stand.
- **What it does:** it drops each query that is settled, done or not the owner's, the last sent to its holder; merges queries that overlap into one; re-rates each remaining query's confidence; and ranks the rest by the [query cap](#42-query-cap)'s order. It writes the result into the change documents' Open sections, and only then does the cap choose which three a reply shows.
- **Just before each card, whatever the count:** each question is checked against the current facts, the latest decisions included, just before it is carded or asked, and its context states the check time, as `Checked 17:40 GMT`. A question overtaken first is not asked: it is struck through in its change document as withdrawn, with its reason and date, under the change format's [landing rules](../../../keystone/ki-authoring/references/standard-formats-change.md#45-landing), and the pass's total drops by one.
- **Renames:** a rename is carried through every open card, its title, options and descriptions, and the question's record, the day it lands, so no card names a thing by a name it no longer has.
- **Beside the cap and the review:** the cap sets how many one reply shows and the re-check which are still worth asking. A query the re-check rates medium or low, or high with a destructive recommended course, still goes to its [query review](#45-query-review) before it reaches the owner.

[Back to contents](#contents)

#### 4.2.2 Questions converge

Questions converge and never multiply.

- **Check before asking.** Before a question reaches the owner it is checked for being done, overtaken or already answered by one of the owner's decisions.
- **Apply, do not ask.** Where an existing decision answers it, the bot applies that decision and names it; it does not ask again.
- **One short batch a day.** The owner gets at most one short batch of questions a day, the quickest to answer first. A later relaxation needs the owner's decision.

[Back to contents](#contents)

#### 4.2.3 Pacing questions

- **Every question lives in the store first.** It is written in its change document's Open section, as `ki-work-package`'s [change documents](../../ki-work-package/references/standard-work-package.md#46-change-documents) rule sets, with its tag, Context, Query and Options, before it goes into a chat. Just before it goes, it is rechecked against the decisions and facts as they stand, and the time checked is given; one the check finds overtaken is not asked but struck through there as withdrawn, with its reason and date, under the [re-check](#421-query-re-check).
- **Where a question stands.** The change document holds every question for the owner. Chat is where they talk it through, one at a time, as open discussion with its context, not as closed choices: a question there may come as an option card, its background first in plain chat, and a card always leaves room for the owner's own answer, so the talk stays open. Away from chat they answer in the Wayfinder's Outbox.
- **A card is for a question that is due soon, blocks work, or comes up in the change document the owner is taking now.** In chat, ask only such a question. Every other open question stays in its change document, and the owner works through them change by change, bit by bit; a package's questions are never brought to them in bulk or moved onto cards in bulk.
- **A carded question keeps the reply block's form:** its context, the query and its options, the recommended one first with its confidence, so it can be answered from the card alone.
- **Before the owner goes away,** ask enough to run without them for that time: what blocks the work planned for their absence and what keeps it busy through it, most blocking first and paced across replies rather than in one pile. Leave the rest in their change documents.

[Back to contents](#contents)

#### 4.2.4 An answer settles it

- **The owner's answer counts once, wherever it is given:** on a card, in a reply block, in any chat to any bot or session, or in the Outbox. It settles the question it answers. The one the owner told relays it at once to the one that owns the question, which applies the decision to the work and records the result in its change document in the same turn, and closes or updates the card in that turn too, so nobody asks the owner again.
- **Once asked, wait.** Once a question or change has gone to the owner, nobody acts on its matter before they answer, however reversible, inside a window or out.
- **"Needs more thinking" settles it too** and is not asked again; nothing is parked, under `ki-work-package`'s [no setting aside](../../ki-work-package/references/standard-work-package.md#no-setting-aside).
- **The answer's time stays in the chat,** where each reply's id lets the owner say which reply they are answering. A change document never carries it, since change records keep no history, only what is true now. In the commit that applies the answer, point the question's link at its final home, and send one note to the owner of any standing rule it changes.
- **Where an ask could mean two things,** say how you read it in the reply's first line.

[Back to contents](#contents)

#### 4.2.5 Keeping Open live

Each keeper clears its own packages' noise as it works, and at least weekly.

- **An answered question leaves Open** once its answer is in the Steps.
- **A question held twice keeps one home.**
- **A finished package holds no live question,** and nothing is put on hold.
- **A question untouched for a week** is brought back or dropped.
- **A question that waits carries its Defer or Blocked clause,** as `ki-work-package`'s [waiting work](../../ki-work-package/references/standard-work-package.md#waiting-work) and [clauses on open items](../../ki-work-package/references/standard-work-package.md#55-the-clauses-on-open-items) set, so it leaves the owner's do pile until its release.
- **When the owner says `defer <thing> after <work>`,** write that clause and read it back. `defer <thing> until <time>` first takes `ki-work-package`'s [dated-waits](../../ki-work-package/references/standard-work-package.md#dated-waits) test, then the resulting disposition is recorded and read back.

[Back to contents](#contents)

### 4.3 Interactive pass

After a Summary that lists open queries, or on the owner's request, the coordinator takes the open queries in an interactive pass; either one alone starts it.

- After a Summary that gave only the count of its queries, under **Summary first** in [The Summary](standard-report-forms.md#417-the-summary), the reply after the owner has taken stock offers the pass, inline one by one or interactively with context, and the pass starts on the owner's word.
- The pass after the Summary that closes a pass asks only the queries that pass did not.
- Unless the owner takes a [quick round](#431-quick-round), the pass never batches: one decision at a time, two replies per query, so the owner sends nothing between questions.

**Why two replies.** Orca folds everything in a reply under "Worked for" except its last text, and does not show text written after a card's answer in the same reply. So the context is the first reply's last text, the card stands alone in its own reply, and the read-back, plain chat after the answer, breaks the run of tool calls so the next context renders on its own instead of folding away with them. Orca's card also drops line breaks in its title, as reported to Orca, while chat text renders in full above the card.

The steps:

1. **First reply.** Start a short background timer, about 5 seconds, such as a background `sleep 5` whose completion wakes the coordinator. End the reply with its last text: the [read-back](#the-read-back) of the previous answer, if any, then the next query's context as ordinary Markdown, in the template at [5.5](#55-the-first-reply-template).

2. **Second reply.** Woken by the timer, the reply holds only the card, through the runtime's question tool, such as `AskUserQuestion`:
   - **Title:** one line, the counter and the plain question, as in `Query 2 of 5: Release the held work now?`.
   - **Options:** each a short label, the real choices first with the recommended one leading, its label carrying `(recommended, <confidence> confidence)`, then the two [discussion options](#the-discussion-options). A card holds at most four options, so it carries at most two real choices; a query with more is asked in the plain fallback's chat form, or split into separately tagged parts.
   - **Descriptions:** one or two sentences for each real option: what it changes, then `Why:` and its justification, why someone would choose it, so every option carries its own case and not only the recommended one, whose label also carries its confidence and whose description, below `high`, ends with `Confidence checks:` and what would raise it.
   - **Own words:** the card's free-text box takes the owner's own words, so no option offers them.
   - **Pairs:** two related questions may share one card, each with a short header and its own two discussion options; otherwise one question per card.

3. **After the answer.** Apply a real choice to the change document it belongs to, under [Applying decisions](standard-decisions.md#411-applying-decisions), then go back to step 1, whose read-back, saying what was chosen and what it changes, opens the next query's first reply. A discussion option changes nothing; [the discussion options](#the-discussion-options) say what follows.

4. **At the end of the set.** Take again the queries deferred to the end, in the order they were deferred, each opening with a short discussion in plain chat before its first reply; each may then be left open for another day, as [the discussion options](#the-discussion-options) say. When the last query is answered and applied, the next reply reads it back, with what it changes, takes a mark and gives the Summary, for a clean baseline and a fresh view.

<a id="where-things-stand"></a>**Where things stand** is a few short bullets, enough to decide without scrolling back, each opening with a short bold lead-in naming its part, such as where things stand, why this comes to you, what the review found and what it unblocks.

- **The parts:** typically why it comes to the owner, where it stands, what was found, what a review found and what an answer unblocks. Only the parts that apply are used, each named in the owner's terms, such as **A second review tonight**, and none is padded out to fill a slot.
- **The options:** numbered, each with a bold name, what it changes and a one-line _Why:_ giving its justification, the recommended one first and also carrying its confidence, as the [plain fallback](#plain-fallback) sets, then a **Confidence checks:** line below `high`.
- **In the written report:** a query's **Context** paragraph in [the owner report](standard-reporting.md#42-owner-report) may take the same lead-ins, as short bold-led sentences or bullets, where the matter has several parts.

A trimmed example of a query in the pass is at [5.6](#56-a-trimmed-example).

<a id="the-real-example"></a>**The real example.** A query about a field or a format shows the real thing in its context, from the store or the repository it concerns: the actual current value, quoted from its file and named by its path, and what it would become under the recommended choice, and under another where they differ, so the owner decides on the thing itself rather than a description of it.

<a id="the-read-back"></a>**The read-back** is a short line or two in plain chat: what the owner chose, then what it changes, naming what gets recorded, what gets built and what is left alone. It reads the same in card mode and in the plain fallback. For a discussion option it says which was chosen and that nothing is recorded yet.

<a id="the-discussion-options"></a>**The discussion options** close every query's options, on a card and in the plain fallback alike, after the real choices, so the owner can say "not yet, let's talk" without typing into the free-text box:

- **Talk it through now:** the pass pauses on this query, a short discussion of it follows in plain chat, then the query is asked again, its options revised where the talk changed them, and the pass carries on.
- **Come back at the end:** the query moves to the end of this set and is taken again there, before the closing mark and Summary; it is not left open beyond the set. Taken again at the end, it adds no new card button: its options offer one plain choice beside the real ones, to leave the question open for another day, kept in its change document, and that choice changes nothing.

A quick first run through the set thus decides what it can. While a query is talked through or waits for the end, work on queries already decided may launch in the background, each decision applied to its change document first, as [the decisions practice](standard-coordination.md#44-coordinating-practices) allows, so the decided work starts while the rest are discussed.

<a id="plain-fallback"></a>**Plain fallback.** Where the runtime has no question card, or no way for a timer to wake the coordinator, ask in plain chat Markdown alone: one reply with the read-back of the previous answer and what it changes, the context and **The options**, numbered, each with a bold name, what it changes and a one-line _Why:_ giving its justification, the recommended one first and also carrying _(recommended, <confidence> confidence)_, then the two discussion options, closing with "Reply with a number, or your own words.". Then stop and wait. An unattended window asks in plain text, never through a card, because a card blocks the session.

- Never put the next query's card in the same reply as an answer's read-back.
- The total is the number of open queries when the pass starts. When an answer raises a new query, add it to the total and say so. A query deferred to the end keeps its number when it is taken again.
- Nothing is shortened because it is asked interactively, and each query keeps its [tag](standard-reporting.md#needs-tags).

[Back to contents](#contents)

#### 4.3.1 Quick round

A quick round gets through a set of queries quickly and acts on them once the answers are in. The owner takes one by asking for it or by answering several queries at once.

- **Asking:** the queries go in the owner report's shape, at most three a reply under the [query cap](#42-query-cap), each with its one recommended option, confidence and justification, and the reply block; the next three follow each set of answers until the set is through.
- **Answering:** the owner answers several at once, by sending back the reply block, as it stands or changed, or by answering in a list, by tag or in order.
- **Read-back:** the coordinator reads every answer back in one list, each with what was chosen and what it changes, as [the read-back](#the-read-back) does, and asks one line where an answer is unclear.
- **Acting:** each answer is applied to its change document in the turn it arrives, under [Answers](standard-reporting.md#421-answers), and the decided work launches together once the round's answers are in, rather than after each one.
- **Discussion:** a query that needs talking through leaves the round for the one-at-a-time pass above.
- **Closing:** the round closes as that pass does, with a mark and the Summary.

[Back to contents](#contents)

#### 4.3.2 Step pass

A step pass is how the owner reviews a document that someone has proposed changes to. Judging wording means seeing the words, so instead of a list of questions the owner is taken through the proposed changes one at a time, each read in its place in the document. It is the [interactive pass](#43-interactive-pass) in the form a document review needs, and everything that pass promises still holds: the [read-back](#the-read-back), the real example, the [re-check](#421-query-re-check) and the [discussion options](#the-discussion-options). It is a way of putting decisions to the owner and is never a route to approval on its own.

- **When it is used.** A step pass fits a review with several decisions on one document or set of papers, where each decision changes a passage. A question that changes no passage, such as which course to take or whether to release work, stays in the plain interactive pass. The owner may ask for a step pass at any time, and a domain skill may require one for its own work.
- **How the passes run.** The review goes round in passes. In each, the owner agrees, changes or comments on one or more items. An agreed change is made to the working document straight away, the whole document is then re-read and its reception assessed again on the new text, and only then is the next pass shown. Git keeps every earlier state, so the review record holds the current state and nothing more. After each re-reading, every open item is checked against the changed document and updated or withdrawn before it is shown again, so that an item is never answered against wording it was not built from.
- **Where the record lives.** What a pass records, and how items, paragraph states, answer scopes and finalisation work, belongs to the [review record standard](standard-review-record.md), and this section does not repeat it. A review declares there the perspectives it reads each section from, and a domain skill names its own.
- **Two ways to see the same review.** A pass can be shown in an in-situ view, a paged view or both. They carry the same items, ids and answers, so the owner can move between them freely.
  - The in-situ view is for reading a whole document or a form as one piece. It has three logical panes: the contents; the document itself; and call-outs holding the key, the open items in the order they fall in the paper, and the reception beside each section. The standard fixes no order for the panes; the surface or the owner sets it. This is the default where the owner is judging the document as a whole, and it is where the answers a pass collects are taken. A form is reviewed as text, each section labelled with the part of the form it fills, and never as a copy of the form's layout.
  - The paged view is the detail of a single item. It is reached from the in-situ view, or used on its own for a short review, and its shape is set out in [5.1](#51-the-page). An item that needs its diff, its options and its reception in full, or that the owner wants to talk through, is taken as a page; the answer lands on the same item either way.
  - Text the owner has agreed reads as settled in the in-situ view, shown green, rather than as a tracked change. It is settled only for the wording agreed: a later change to it, or to something it depends on, makes any answer to it stale. The owner can always ask what has changed since an earlier state, which Git answers. A view may fold content, but it never conceals that an accepted change was made: that fact stays visible until the owner cuts a release.
- **A response is not a resolution.** A comment, an edit to the text and an unanswered sub-choice are all responses. Each is recorded and fed back into re-reading, and the item stays open until the owner agrees it or settles it by a decision on that item. Finalisation counts items resolved, never answers given, so responses of that kind cannot close a review by being counted.
- **The working document is a candidate.** What the owner sees between passes is the working document with every change accepted so far. It is a candidate and not a filed or signed document. Re-reading applies to it, and analysis that has fallen behind stays visibly marked as stale until re-reading finishes. Approving any action outside the document stays its own decision. Every answer must remain tied to exactly what the owner was shown and what they answered, as [5.2](#52-identifiers-and-bindings) lists; this binds any view or tool that stores or exports answers, and one that drops those ties does not meet this standard.
- **One decision to a page.** Each decision is its own page, answerable independently, shown inline in the chat: in the host's chat visual where it has one, and otherwise as chat Markdown. A change that needs two decisions is two pages, and a grouped choice is either split or has each part recorded separately. A placeholder not yet settled stays visibly unresolved. The owner is sent to one page at a time and is never handed a list. The read-back of the previous answer opens the reply that shows the next page, and each page begins with its context, as **Where things stand** does: what the point is, where it sits in the document and why it matters. The exact heading is in [5.1](#51-the-page).
- **What a page holds.** Four things, always in this order, set out exactly in [5.1](#51-the-page).
  - First the passage in its place, as a diff, so the owner sees what is proposed.
  - Second the same passage read through clean. Both are built from one source, the proposed text, so they cannot disagree.
  - Third an assessment of how the change will be received by the reader who matters: the likeliest supportive reading, the strongest adverse reading, what is uncertain and how to respond. It keeps apart what a source establishes, what the owner has said, what is disputed, what the rule supports and what the reviewer merely infers, and it keeps a confidence apart from any premise nobody has checked. This standard names only the relevant reader; a domain skill defines the readers and the assessment and keeps its reader-specific analysis, as `lgl-track-review` in `tn-agent-backpack` does for legal work with its five-track view.
  - Fourth the real choices, the recommended one first with its confidence and reason, then the two discussion options.
- **Pages keep their identity.** A page is tied to a stable question id and to the version of the document and of the proposal it was built from, listed in [5.2](#52-identifiers-and-bindings). The id does not change when the numbering of the pass does. An answer applies to that page and that wording and to no other, and is tied to what the owner saw.
- **Pages are built ahead.** A background run under `ki-delegation` builds the pages before the pass reaches them, so the owner moves from page to page without waiting. An index lists the pages in the order the pass follows ([5.3](#53-files-of-a-pass)). Each page is checked against the current facts just before it is shown, under the query re-check's just-in-time rule. An answer or an edit that changes the baseline or a proposal makes every page that depended on it out of date, and each is rebuilt, or withdrawn, before it is shown.
- **Answers and additions.** The owner answers in their own words and often adds points.
  - Each answer is written down verbatim in the turn it arrives, in a running answers file kept beside the pages, and then in the change document the point belongs to, under [Applying decisions](standard-decisions.md#411-applying-decisions). The two serve different readers: the answers file keeps the owner's exact words beside the formal wording of the decision, so nothing the owner said is lost, while the change document takes the decision as what is to change, as that standard sets.
  - The read-back states exactly what the answer authorises: this page, this wording, this option.
  - A sub-choice left unanswered stays open and is asked.
  - A substantive addition goes to a background drafting run, which returns a new page in the same shape; it joins the index, raises the total and is said to have done so.
  - Formal wording that is materially new, whether it came from an addition or a redraft, comes back as its own revised page and is agreed before it is applied.
- **Applied when accepted.** Accepting a change edits the working document at the moment the answer is taken, after checking that the words it replaces are still there ([5.4](#54-applying-an-accepted-change)). Where they are not, nothing is forced and the change goes back to the owner. This replaces applying all the answers together at the end. Accepting edits the working document only; it never approves signing, sending or filing, each of which is its own decision. When the owner says the last pass is final and every open item is resolved, the owner is shown the final clean document and the accepted changes, and the repository's own gate is run, before any separate approval to send or file. The pass closes as the interactive pass does, with a mark and the Summary.
- **Consent is narrow.** One answer is never taken to approve different wording, a sub-choice left unanswered, or a later action outside the working document. Settled text is no approval of the document as a whole, and approving an edit never implies signing, sending or filing it.
- **Durable and accessible.** The visual is a view of a durable record and never the only copy. The index, the pages and the answers file are kept as files in the work's working folder, and each page is also given as plain chat Markdown where the host has no visual or the owner cannot use it. Inserted and deleted text is labelled in a way that does not rely on colour alone, the owner can go back to earlier points, and an interrupted pass resumes from the recorded decisions. A host without background runs or visuals still has its pages prepared and checked in advance, with the same meaning for each decision. A scratch HTML page is never the only home of a page or an answer.

[Back to contents](#contents)

### 4.4 Goal-setting pass

The owner asks for a goal-setting pass with "goals" or `/ki-coordination goals`. The coordinator walks the Goals section of `_index.md` in order, one goal at a time, in the [interactive pass](#43-interactive-pass)'s two-reply shape: it reads back the goal and its place in the order, and asks the owner to confirm, reword, reorder, add or retire it. At the end it writes the Goals section of the steward's own `_index.md` in one commit, applying the goals the owner agreed, and closes with a Status. It strikes no mark and launches nothing.

[Back to contents](#contents)

### 4.5 Query review

Before a query reaches the owner, it goes to one blind review run if it is medium- or low-confidence, or high-confidence with a destructive recommended course. The review gives the owner a second view on the queries least certain or most consequential, from a reviewer who has not seen the recommendation: the brief is masked, as the first part of **The review** below sets.

- **Which queries:** each query whose option a) carries `medium` or `low` confidence, and each `high` one whose recommended course destroys, deletes or publishes, including queries drafted and not yet sent.
- **The review:** one blind review run, a background agent on the strongest model at high effort, under Codex rather than Claude Code where independence from the session's own model matters.
  - It is masked: the brief carries the query's Context and Query only, with the options in no ranked order and no recommendation, confidence or reason.
  - The reviewer never reads the work's change documents or any report, where the recommendation is written.
  - It checks what it can directly and returns its own recommended option with a confidence and a one-line reason.
- **Independence:** the brief carries the [review-independence sentence](#46-review-independence-source) word for word. Its Context states each earlier decision as a dated fact, what was decided, by whom and when, never as a premise the question takes for granted.
- **Agreement:** where the review recommends the same course, the confidence rises one level, `low` to `medium` or `medium` to `high`, and its reason begins `reviewed`, as in `a) (recommended, confidence high - reviewed, the patch is already on main) push it`. A `high` query keeps `high` and is marked `reviewed` the same way.
  - The lift never takes to `high` a destructive course resting on claims not verified directly.
  - Precedent alone earns no lift: agreement resting only on an earlier decision, or only on the coordinator's framing, leaves the confidence where it was, its reason beginning `reviewed, precedent only`.
- **Disagreement:** the confidence stays, its reason begins `review disagrees`, and the query shows both views: **Context** ends with the reviewer's view and reason in one sentence, and the reviewer's course joins the **Options** where it is not already one.
- **Challenge:** where the review questions an earlier decision the query rests on, whether or not it agrees with the recommended course, **Context** ends, after any disagreement, with the challenge in one sentence, naming the decision by what it decided and its date and giving the reviewer's reason. The **Options** gain one to revisit that decision. A challenge is shown even when the confidence is unchanged, and nothing acts on it until the owner answers.
- **Run reports:** the coordinator reviews the queries a run report raises when it receives the report, before they reach the owner. The background agent that raised them does not launch the review itself.
- **Split rule:** a query still below `high` after review is split into separately tagged parts, each one decision the owner can answer with one instruction and each with its own confidence. Packed queries are unpacked before an [unattended window](standard-unattended.md#42-unattended-windows) starts, so nothing waiting on the owner bundles decisions while they are away.

[Back to contents](#contents)

### 4.6 Review independence source

<!-- ki-coordination:source review-independence -->

```markdown
**Independence**, in a review run: form your own view from the evidence before you weigh anything the brief says was decided. Earlier decisions are dated facts, not premises, and you may challenge any of them: where the evidence suggests one was wrong, name it by what it decided and its date and give your reason, as well as answering what was asked. A challenge goes to the owner and is never acted on without them.
```

[Back to contents](#contents)

### 4.7 Defaults query

Low-stakes choices the coordinator has already made, where the owner's silence is consent, go in one query headed `DEFAULTS - defaults unless you say otherwise`:

- Context: one line per choice.
- Query: `keep these defaults?`
- Options: `a) (recommended, confidence high - each choice is low-stakes and reversible) keep the defaults` and `b) object to the ones you name`.

A choice the owner objects to becomes its own tagged query. A decision that is not low-stakes never goes there. No other query bundles more than one decision: a query the owner cannot answer with one instruction is two queries.

[Back to contents](#contents)

### 4.8 Acceptance bundles

Records awaiting acceptance reach the owner as one bundle per work, and the State of play brings them first. This is how delivered work reaches the owner to be accepted: where owner acceptance is required, the recorded answer to the bundle provides that authority, under `ki-work accept`'s [closure authority](../../../keystone/ki-work/references/standard-acceptance.md#42-obtain-closure-authority).

- **When:** at bootstrap and resume, the State of play's first call on the owner, before any other query, is the territory's `awaiting-review` records. Project work brings its own at each handoff to the owner.
- **Through the governor:** a territory's delivery sign-offs reach the owner bundled by its governor, never directly from the seat that keeps the record. That seat brings its `awaiting-review` records to the governor, who puts them in the territory's bundle, and only the owning repository then writes `done` or `cancelled`, on the recorded sign-off.
- **Shape:** one `ACCEPT` query per work, tagged with the work's name, listing each record oldest first, linked under [Linking records](standard-reporting.md#44-linking-records), with its outcome, its recommendation, its confidence and its risk in one line: what could go wrong, how far it reaches and whether Git can undo it, and any concern. The owner answers `ACCEPT`, or `ACCEPT` with the exceptions named.
- **Fast lane:** while the owner's quick lane is not in force or is paused, the lines that would qualify for it lead the bundle as a fast lane, which the owner may clear with one word.
- **Grant:** the coordinator records the answer in the change document it belongs to by its scope, its date and where it was given, such as the reply id or message, with no quoted words, and lists the exact records it covers. That is the standing human grant the `ki-work accept` [closure authority](../../../keystone/ki-work/references/standard-acceptance.md#42-obtain-closure-authority) recognises. A named exception stays `awaiting-review` and keeps its own query.
- **Quick lane:** where the owner has recorded a [quick lane](../../../keystone/ki-work/references/standard-acceptance.md#421-the-quick-lane) for the territory:
  - its governor accepts for the owner, without a bundle line, each delivered record meeting all seven of its conditions, and lists each in one daily sign-off digest to the owner, each with its identifier, outcome and path-test result.
  - The owner may reopen any within 7 days of the digest that lists it, and any reopen pauses the lane until the owner says it resumes.
  - Everything outside the lane stays in the bundle, cancellations above all, which always need the owner's exact approval.
- **Closure:** one `ki-work accept` run per repository closes the accepted records against that recorded scope or the lane, and prunes them in the next prune-only commit, save that a quick-lane record waits until its reopen window has closed. The coordinator never accepts a record in its own turn, save as the territory's governor within the owner's quick lane.

[Back to contents](#contents)

## 5. Reference

Precise detail for the [interactive pass](#43-interactive-pass) and the [step pass](#432-step-pass), which the rules in section 4 point to. Nothing here adds a rule; it gives the exact forms that tools and builders work to.

### 5.1 The page

Each page of a step pass is headed `point <n> of <N>`, followed by its tag and a plain title. It then gives its context, as **Where things stand** does, and holds four boxes in this order:

1. **What changes:** the passage in its place as a diff, the deleted and inserted text marked, with enough of the surrounding text to read it.
2. **Final version:** the same passage read through clean, built from the same proposed text as the diff.
3. **How it will be received, and how to deal with it:** the labelled assessment for the relevant reader, as 4.3.2 describes.
4. **Options:** the real choices with the recommended one first, carrying its confidence and a one-line _Why:_, then the two discussion options. Keep, revise and defer are offered where each is a real choice. A figure, date or quotation not yet checked is named as a condition beside the option it affects. Where nothing in the text changes, the page says "no textual change".

[Back to contents](#contents)

### 5.2 Identifiers and bindings

A page is bound to five things: a stable question id, the document's path, the Git commit it was built at, the passage's anchor, and the fingerprint of the proposal it was built from. The question id does not change when the `n of N` numbering does.

Every submitted answer keeps the Git commit and path the owner was shown, and the fingerprint of the exact wording answered. A view or tool that stores or exports answers without those three does not meet this standard.

[Back to contents](#contents)

### 5.3 Files of a pass

Kept as durable files in the work's working folder:

- **The index:** lists the pages in the order the pass follows, each with its id, tag and title, and the total.
- **The pages:** one per decision, each also available as plain chat Markdown.
- **The answers file:** the running record of the owner's answers, keeping their exact words beside the formal wording of each decision, in a file beside the pages, written in the turn each answer arrives.

[Back to contents](#contents)

### 5.4 Applying an accepted change

Accepting a change edits the working document when the answer is taken. Before editing, check that the words the change replaces are still in the document at that place. If they are, apply the change and record it. If they are not, change nothing and return the change to the owner as a page.

### 5.5 The first-reply template

The context [4.3](#43-interactive-pass) ends a query's first reply with, as ordinary Markdown.

```markdown
<read-back of the previous answer: what was chosen, then what it changes>

Query <n> of <total>

## <TAG>: <plain title>

**Where things stand**

- **<Lead-in>:** <a short bullet, opening with a bold lead-in naming its part>
- **<Lead-in>:** <a few more, only the parts that apply, enough to decide without scrolling back>
- **<Lead-in>:** <for a field or a format: its real current value, quoted from its file, and what it would become>
```

### 5.6 A trimmed example

A query as [4.3](#43-interactive-pass) asks it, trimmed.

```markdown
Query 4 of 10 · SPEC-AGREE: agree the specification cards

**Where things stand**

- **Why this comes to you:** on 17 November you asked for a blind review of …
- **What the review found:** every card can be agreed with small factual corrections …
- **A second review tonight** checked those facts against the protocols' own sites …
- **What it unblocks:** agreeing the cards frees the diagram redraw …

**The options**

1. **Make every correction, and agree the MCP, ACP and A2A cards now** _(recommended, high confidence, reviewed)_. … _Why:_ the facts are checked, and an agreed card is easy to revise.
2. **Make the corrections, but leave the cards as proposals.** _Why:_ the facts are fixed now while agreement waits for the redraw.
3. **Leave them as they are.** _Why:_ nothing changes until you have read the cards yourself.
```

### 5.7 A good and a bad question

The worked pair is in `ki-authoring`'s [A good and a bad question](../../../keystone/ki-authoring/references/standard-authoring.md#51-a-good-and-a-bad-question).

[Back to contents](#contents)
