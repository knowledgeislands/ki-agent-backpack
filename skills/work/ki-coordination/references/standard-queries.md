---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-09T00:40:00Z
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
  - [4.2 Query cap](#42-query-cap)
    - [4.2.1 Query re-check](#421-query-re-check)
  - [4.3 Interactive pass](#43-interactive-pass)
    - [4.3.1 Quick round](#431-quick-round)
    - [4.3.2 Step pass](#432-step-pass)
  - [4.4 Goal-setting pass](#44-goal-setting-pass)
  - [4.5 Query review](#45-query-review)
  - [4.6 Review independence source](#46-review-independence-source)
  - [4.7 Defaults query](#47-defaults-query)
  - [4.8 Acceptance bundles](#48-acceptance-bundles)

## 1. Introduction

This file holds how queries reach the owner: the interactive and goal-setting passes, blind query review, the defaults query and acceptance bundles. It extends [the core](standard-coordination.md). The sources behind its rules are in [the sources file](sources.md).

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

Queries reach the owner in the Summary by default, except that a Summary whose summary runs long gives only their count until the owner has taken stock, under **Summary first** in [The Summary](standard-report-forms.md#417-the-summary). After a Summary that lists open queries, or on the owner's request, use the [interactive pass](#43-interactive-pass), or its [quick round](#431-quick-round): one decision per turn, its context in chat Markdown, then a short question card, or plain chat Markdown alone where the runtime has no card, or, in a quick round, several answers at once, acted on together.

**Where a question lives.** Every question for the owner lives in the Open section of the change document it belongs to, and the owner's answer is applied there. An Orca item, or any host's equivalent, is only a pointer: a doorbell that links to one question or step in a change document, holds no question, answer or work of its own, and closes once answered, under `ki-work-package`'s [three places](../../ki-work-package/references/standard-work-package.md#three-places). A question card asks a question; it never holds one.

**Choosing the recommended option.** Do not recommend the cautious option only because it is cautious when its downside can be undone; recommend what the evidence favours. Protections go only where the owner has drawn a line: a new one, such as a further check, a hold or a gate, goes to the owner as a question first and is not added on the agent's own judgement.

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
- **Who:** a background run under `ki-delegation`, since the coordinator does no substantive work itself, reading the change documents, the record and the repositories as they now stand.
- **What it does:** it drops each query that is settled, done or not the owner's, the last sent to its holder; merges queries that overlap into one; re-rates each remaining query's confidence; and ranks the rest by the [query cap](#42-query-cap)'s order. It writes the result into the change documents' Open sections, and only then does the cap choose which three a reply shows.
- **Just before each card, whatever the count:** each question is checked against the current facts, the latest decisions included, just before it is carded or asked, and its context states the check time, as `Checked 17:40 GMT`. A question overtaken first is not asked: it is struck through in its change document as withdrawn, with its reason and date, under the change format's [landing rules](../../../keystone/ki-authoring/references/standard-formats-change.md#45-landing), and the pass's total drops by one.
- **Renames:** a rename is carried through every open card, its title, options and descriptions, and the question's record, the day it lands, so no card names a thing by a name it no longer has.
- **Beside the cap and the review:** the cap sets how many one reply shows and the re-check which are still worth asking. A query the re-check rates medium or low, or high with a destructive recommended course, still goes to its [query review](#45-query-review) before it reaches the owner.

[Back to contents](#contents)

### 4.3 Interactive pass

After a Summary that lists open queries, or on the owner's request, the coordinator takes the open queries in an interactive pass; either one alone starts it. After a Summary that gave only the count of its queries, under **Summary first** in [The Summary](standard-report-forms.md#417-the-summary), the reply after the owner has taken stock offers the pass, inline one by one or interactively with context, and the pass starts on the owner's word. The pass after the Summary that closes a pass asks only the queries that pass did not. Unless the owner takes a [quick round](#431-quick-round), the pass never batches: one decision at a time, two replies per query, so the owner sends nothing between questions.

1. **First reply.** Start a short background timer, about 5 seconds, such as a background `sleep 5` whose completion wakes the coordinator. End the reply with its last text: the [read-back](#the-read-back) of the previous answer, if any, then the next query's context as ordinary Markdown:

   ```markdown
   <read-back of the previous answer: what was chosen, then what it changes>

   Query <n> of <total>

   ## <TAG>: <plain title>

   **Where things stand**

   - **<Lead-in>:** <a short bullet, opening with a bold lead-in naming its part>
   - **<Lead-in>:** <a few more, only the parts that apply, enough to decide without scrolling back>
   - **<Lead-in>:** <for a field or a format: its real current value, quoted from its file, and what it would become>
   ```

2. **Second reply.** Woken by the timer, the reply holds only the card, through the runtime's question tool, such as `AskUserQuestion`:
   - **Title:** one line, the counter and the plain question, as in `Query 2 of 5: Release the held work now?`.
   - **Options:** each a short label, the real choices first with the recommended one leading, its label carrying `(recommended, <confidence> confidence)`, then the two [discussion options](#the-discussion-options). A card holds at most four options, so it carries at most two real choices; a query with more is asked in the plain fallback's chat form, or split into separately tagged parts.
   - **Descriptions:** one or two sentences for each real option: what it changes, then `Why:` and its justification, why someone would choose it, so every option carries its own case and not only the recommended one, whose label also carries its confidence.
   - **Own words:** the card's free-text box takes the owner's own words, so no option offers them.
   - **Pairs:** two related questions may share one card, each with a short header and its own two discussion options; otherwise one question per card.

3. **After the answer.** Apply a real choice to the change document it belongs to, under [Applying decisions](standard-decisions.md#411-applying-decisions), then go back to step 1, whose read-back, saying what was chosen and what it changes, opens the next query's first reply. A discussion option changes nothing; [the discussion options](#the-discussion-options) say what follows.

4. **Why.** Orca folds everything in a reply under "Worked for" except its last text, and does not show text written after a card's answer in the same reply. So the context is the first reply's last text, the card stands alone in its own reply, and the read-back, plain chat after the answer, breaks the run of tool calls so the next context renders on its own instead of folding away with them. Orca's card also drops line breaks in its title, as reported to Orca, while chat text renders in full above the card.

5. **At the end of the set.** Take again the queries deferred to the end, in the order they were deferred, each opening with a short discussion in plain chat before its first reply; each may then be left open for another day, as [the discussion options](#the-discussion-options) say. When the last query is answered and applied, the next reply reads it back, with what it changes, takes a mark and gives the Summary, for a clean baseline and a fresh view.

<a id="where-things-stand"></a>**Where things stand** is a few short bullets, enough to decide without scrolling back, each opening with a short bold lead-in naming its part, such as where things stand, why this comes to you, what the review found and what it unblocks.

- **The parts:** typically why it comes to the owner, where it stands, what was found, what a review found and what an answer unblocks. Only the parts that apply are used, each named in the owner's terms, such as **A second review tonight**, and none is padded out to fill a slot.
- **The options:** numbered, each with a bold name, what it changes and a one-line _Why:_ giving its justification, the recommended one first and also carrying its confidence, as the [plain fallback](#plain-fallback) sets.
- **In the written report:** a query's **Context** paragraph in [the owner report](standard-reporting.md#42-owner-report) may take the same lead-ins, as short bold-led sentences or bullets, where the matter has several parts.

For example, trimmed:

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

A step pass takes the owner through the changes a document review proposes, one decision at a time, each read in its place. It is the [interactive pass](#43-interactive-pass) in its form for a document review, where the owner is to judge wording and so needs the passage in front of them. It is not a separate route to approval: the pass's [read-back](#the-read-back), real example, [re-check](#421-query-re-check) and [discussion options](#the-discussion-options) all apply.

- **When:** a document review with several decisions on one document or set of papers, where each decision is a change to a passage. Standalone questions that change no passage, such as which course to take or whether to release work, stay in the plain interactive pass. The owner may also ask for a step pass, and a domain skill may require one for its own work.
- **Passes.** The step pass is iterative. In each pass the owner agrees, changes or comments on one or more items. An accepted change is applied to the working document when it is taken, and the whole document is re-analysed and its reception assessed again on the new text before the next pass is shown. Git keeps every earlier state, so the record holds the current state only. Re-analysis re-bases every open item on the new text, so an item is never answered against text it was not built from.
- **The record.** The pass record, its files, items, paragraph states, revisions, answer scopes, finalisation and the mapping of answers given before the first pass, is the [review record standard](standard-review-record.md), and this section does not restate it. A review declares the perspectives it reads each section from there; a domain skill names its own.
- **Two views, one record.** A pass is shown in either or both of two views, which carry the same items, ids and answers.
  - **The in-situ view** is the reading surface for a whole document or a form. It has three logical panes: contents; the document, as one reading surface; and call-outs, holding the key, the open items in paper order and the reception beside each section. The order of the panes is set by the surface or configured by the owner, and the standard fixes none. It is the default where the owner is to judge the document as a whole, and it takes the answers a pass collects. A form is reviewed as text, each section labelled with the part of the form it fills, not as a copy of the form's layout.
  - **The paged view** is the detail of one item, reached from the in-situ view or used alone for a short review. It is the page shape below. Where an item needs the diff, the options and the reception in full, or the owner asks to talk it through, it is taken as a page; the answer lands on the same item.
  - **Settled text.** Text the owner has agreed reads as settled in the in-situ view, shown green, not as a tracked change. It is settled for the wording agreed, and a later change to it or to what it depends on makes any answer to it stale. The owner can ask to see what changed since any earlier state, which Git gives; the view never hides that a change was made, only stops marking it once the owner cuts a release.
- **Response and resolution.** A response is not a resolution. A comment, a change of text or an unanswered sub-choice is a response: it is recorded and returned to re-analysis, and the item stays open until the owner agrees it or settles it by a decision on the item. Finalisation never relies on a count of answered items that includes responses of that kind; it counts items resolved.
- **Candidate snapshot.** The working document shown between passes is a candidate: it carries every change accepted so far, and it is not a filed or signed document. Re-analysis applies to it, and stale analysis stays visibly stale until re-analysis finishes. Approval of any external action stays its own decision. Every submitted answer keeps the Git commit and path the owner was shown and the fingerprint of the exact wording answered. This binds any consumer, whether a view or a tool: answers stored or exported without those bindings do not meet this standard.
- **One page per decision.** Each decision is one page, independently answerable, shown inline in the chat, in the host's chat visual where it has one and otherwise as chat Markdown, and headed `point <n> of <N>` with its tag and a plain title. A change that needs two decisions is two pages, and a grouped choice is split or each sub-decision recorded separately; a placeholder not yet settled stays visibly unresolved. The owner is sent to each page in turn and is never handed a list of questions. The read-back of the previous answer opens the reply that shows the next page. The page gives its context first, as **Where things stand** does: what the point is, where it sits in the document and why it matters.
- **Four boxes.** Each page holds these, in this order:
  1. **What changes:** the passage in its place, as a diff with the deleted and inserted text marked, and enough of the surrounding text to read it.
  2. **Final version:** the same passage read through clean. The diff and the clean text are built from one source, the proposed text, so they cannot disagree.
  3. **How it will be received, and how to deal with it:** a labelled assessment for the relevant reader: the likeliest supportive reading, the strongest adverse reading, what is uncertain and the response. It keeps apart what a source establishes, what the owner says, what is disputed, what the rule supports and what the reviewer only infers, and a confidence apart from a premise nobody has checked. The general standard names only the relevant reader; a domain skill defines the readers and the box and keeps its reader-specific analysis there, as `lgl-track-review` in `tn-agent-backpack` does for legal work with its five-track view.
  4. **Options:** the real choices with the recommended one first, carrying its confidence and a one-line _Why:_, then the two discussion options; keep, revise and defer are offered where each is a real choice. A figure, date or quotation not yet checked is named as a condition beside the option it affects. Where nothing in the text changes, the page says "no textual change".
- **Stable ids.** Each page is bound to a stable question id, the document's path, the Git commit it was built at, the passage's anchor and the fingerprint of the proposal it was built from. The id does not change when the `n of N` numbering does. An answer applies to that page and that wording and to no other, and is tied to what the owner saw.
- **Built ahead.** A background run under `ki-delegation` builds the pages before the pass reaches them, so the pass goes from page to page without waiting. An index file lists the pages in order, each with its id, tag and title and the total, and is the order the pass follows. Each page is checked against the current facts just before it is shown, under the query re-check's just-in-time rule. An answer or an edit that changes the baseline or a proposal invalidates every page that depends on it, and each is rebuilt, or withdrawn, before it is shown.
- **Answers and additions.** The owner answers in their own words and often adds points. Each answer is recorded in the turn it arrives, verbatim, in a running answers file kept beside the pages, then in the change document the point belongs to, under [Applying decisions](standard-decisions.md#411-applying-decisions). The answers file keeps the owner's words beside the formal wording of the decision, so nothing the owner said is lost; the change document takes the decision as what is to change, as that standard sets. The read-back states the precise scope the answer authorises: this page, this revision, this option. An unanswered sub-choice stays open and is asked. A substantive addition goes to a background drafting run, which returns a new page in the same shape; it joins the index, raises the total and is said to have done so. Formal wording that is materially new, whether from an addition or a redraft, returns as its own revised page and is agreed before it is applied.
- **Applied when accepted.** Accepting a change edits the working document when the answer is taken, after checking that the words it replaces are still there; if they are not, nothing is forced and the change goes back to the owner. This replaces applying the answers together at the end. Accepting edits the working document only and never approves signing, sending or filing, each its own decision. Once the owner says the last pass is final and every open item is resolved, the owner is shown the final clean document and the accepted changes, and the repository's own gate is run, before any separate approval to send or file. The pass closes as the interactive pass does, with a mark and the Summary.
- **Consent is narrow.** One answer is never taken to approve a different revision, an unanswered sub-choice or a later action outside the working document. Settled text is no approval of the document as a whole. Approving an edit never implies signing, sending or filing the document; each of those is its own decision.
- **Durable and accessible.** The visual presents a durable question record and is never the only record: the index, the pages and the answers file are kept as durable files in the work's working folder, and each page is also given as plain chat Markdown where the host has no visual or the owner cannot use it. Inserted and deleted text carries labels that do not rely on colour alone, the owner can go back to earlier points, and an interrupted pass resumes from the recorded decisions. A host without background runs or visuals still has its pages prepared and checked in advance, with the same decision meaning. A scratch HTML page is never the only home of a page or an answer.

[Back to contents](#contents)

### 4.4 Goal-setting pass

The owner asks for a goal-setting pass with "goals" or `/ki-coordination goals`. The coordinator walks the Goals section of `_index.md` in order, one goal at a time, in the [interactive pass](#43-interactive-pass)'s two-reply shape: it reads back the goal and its place in the order, and asks the owner to confirm, reword, reorder, add or retire it. At the end it writes the Goals section of the steward's own `_index.md` in one commit, applying the goals the owner agreed, and closes with a Status. It strikes no mark and launches nothing.

[Back to contents](#contents)

### 4.5 Query review

Before a query reaches the owner, it goes to one blind review run if it is medium- or low-confidence, or high-confidence with a destructive recommended course.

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

Records awaiting acceptance reach the owner as one bundle per work, and the State of play brings them first.

- **When:** at bootstrap and resume, the State of play's first call on the owner, before any other query, is the territory's `awaiting-review` records. Project work brings its own at each handoff to the owner.
- **Through the governor:** a territory's delivery sign-offs reach the owner bundled by its governor, never directly from the seat that keeps the record. That seat brings its `awaiting-review` records to the governor, who puts them in the territory's bundle, and only the owning repository then writes `done` or `cancelled`, on the recorded sign-off.
- **Shape:** one `ACCEPT` query per work, tagged with the work's name, listing each record oldest first, linked under [Linking records](standard-reporting.md#44-linking-records), with its outcome, its recommendation, its confidence and its risk in one line: what could go wrong, how far it reaches and whether Git can undo it, and any concern. The owner answers `ACCEPT`, or `ACCEPT` with the exceptions named.
- **Fast lane:** while the owner's quick lane is not in force or is paused, the lines that would qualify for it lead the bundle as a fast lane, which the owner may clear with one word.
- **Grant:** the coordinator records the answer in the change document it belongs to by its scope, its date and where it was given, such as the reply id or message, with no quoted words, and lists the exact records it covers. That is the standing human grant the `ki-work accept` [closure authority](../../../keystone/ki-work/references/standard-acceptance.md#42-obtain-closure-authority) recognises. A named exception stays `awaiting-review` and keeps its own query.
- **Quick lane:** where the owner has recorded a [quick lane](../../../keystone/ki-work/references/standard-acceptance.md#421-the-quick-lane) for the territory, its governor accepts for the owner, without a bundle line, each delivered record meeting all seven of its conditions, and lists each in one daily sign-off digest to the owner, each with its identifier, outcome and path-test result. The owner may reopen any within 7 days of the digest that lists it, and any reopen pauses the lane until the owner says it resumes. Everything outside the lane stays in the bundle, cancellations above all, which always need the owner's exact approval.
- **Closure:** one `ki-work accept` run per repository closes the accepted records against that recorded scope or the lane, and prunes them in the next prune-only commit, save that a quick-lane record waits until its reopen window has closed. The coordinator never accepts a record in its own turn, save as the territory's governor within the owner's quick lane.

[Back to contents](#contents)
