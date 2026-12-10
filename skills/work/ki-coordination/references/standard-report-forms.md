---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-10T01:44:54Z
ki-status: in force
---

# Coordinating-work standard: reply format and banner

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Coordinator reply format](#41-coordinator-reply-format)
    - [4.1.1 Blocks, parts and layouts](#411-blocks-parts-and-layouts)
    - [4.1.2 Triggers](#412-triggers)
    - [4.1.3 Structure–part matrix](#413-structurepart-matrix)
    - [4.1.4 Part content](#414-part-content)
    - [4.1.5 Templates](#415-templates)
    - [4.1.6 Verbs](#416-verbs)
    - [4.1.7 The Summary](#417-the-summary)
  - [4.2 Banner detail](#42-banner-detail)
- [5. Reference](#5-reference)
  - [5.1 The structure–part matrix](#51-the-structurepart-matrix)
  - [5.2 The forms of the parts](#52-the-forms-of-the-parts)
  - [5.3 Templates](#53-templates)
  - [5.4 Banner examples](#54-banner-examples)

## 1. Introduction

A coordinator session talks to its owner all day, across many pieces of work and several reading surfaces. This standard fixes the shape of that talk so that the owner can read any reply at a glance: which work it is about, what happened, what is being asked, and, at the bottom, where the work stands and whose move it is. Each reply uses the parts its form needs, in a fixed order, and ends with a footer showing where the work stands. That footer is a banner or a single line, depending on the reply, and a tool can check it as well as a person read it.

This file holds that format: its scope, the triggers that decide each reply's structure and layout, the blocks and parts each structure carries and what each part is for, the verbs, the Summary with its status table and footer, and the banner detail. It extends [the core](standard-coordination.md), which holds the banner layout and the one table of states. The sources behind its rules are in [the sources file](sources.md).

Sections 1 to 4 explain the model and the reasons. The exact material that tools and builders work to, the structure–part matrix, the literal form of each part, the templates and the marked banner examples, is in [section 5](#5-reference); the rules point to it where they need it. The coordinator-footer hook (`hooks/coordinator-footer/`) and the `ki work banner` tool check what section 5 prints.

[Back to contents](#contents)

## 2. Scope

The coordinator reply format: how every reply in a coordinator session, and a run report, is built and closed with its banner.

### 2.1 In scope

- What the coordinator reply format governs, and what it does not.
- Blocks, parts and layouts, the reply id and times.
- The triggers that set each reply's structure, and the structure–part matrix.
- What each part holds, and one template per structure.
- The verbs.
- The Summary, its status table and its footer.
- The banner detail: the report heading, mode lines, the restart suggestion and the marked banner examples.

[Back to contents](#contents)

### 2.2 Out of scope

- The reply forms of a conversational session and the owner report: [reporting](standard-reporting.md).
- What each state's banner shows, the table of glyphs and the thread line: [the core](standard-coordination.md).
- The query cap, the interactive pass and query review: [queries](standard-queries.md).
- Draining and a session's rest: [holds](standard-holds.md).

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Coordinator reply format** | The format of every reply in a coordinator session, and of a run report a run the coordinator launched writes into its run packet, `$TMPDIR/ki-agents/<run>/`, never into the package. **Standard:** this one, [4.1](#41-coordinator-reply-format) |
| **Reply structure** | What a reply is, such as Summary, Status, Bootstrap, run report, Stop, Position, Update or Answer, each with one layout. **Standard:** this one, [4.1.1](#411-blocks-parts-and-layouts) |
| **Trigger** | What a reply meets that sets its one reply structure, tried from T1 down, the first met winning; each is matched on a signal, a phrase, the state, the time or a move. **Standard:** this one, [4.1.2](#412-triggers) |
| **Status table** | The Summary's and Status's full board of live items: one row per change document or sub-package holding one, then a catch-all row, Other live work. **Standard:** this one, [4.1.7](#417-the-summary) |
| **Report heading** | The heading block: one `#` heading, the package's name linked whole to its `_index.md` in the Cairn store, one bold form line, an optional opening note and one rule. **Standard:** this one, [4.2](#42-banner-detail) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 Coordinator reply format

The **coordinator reply format** governs every reply in a coordinator session: reports, ordinary answers, timed one-line updates and wake lines. It also governs a **run report**, the final report a run the coordinator launched writes into its [run packet](../../../agentic-ecosystems/ki-delegation/references/standard-background-runs.md#44-run-packet), `$TMPDIR/ki-agents/<run>/`, never into the work package. The run writes it itself, in the Medium layout, and no trigger chooses it.

It does not govern:

- a conversational session, with no coordinating opener, which uses the plain conversational reply and, when a unit of work ends, the owner report without heading block or footer, under [Reply forms](standard-reporting.md#41-reply-forms);
- a background agent's own replies while it works, which follow its brief; only its final run report is in scope;
- what each state's banner shows, which the [one table of states](standard-coordination.md#46-banner) sets;
- the **communication level**, quiet, standard or detailed, which never changes the layout and governs only the wording inside B1, the Answer. No Knowledge Islands standard defines the levels; the owner's personal communication preferences set them.

#### 4.1.1 Blocks, parts and layouts

A reply is built from up to three **blocks**, always in this order, each left out where none of its parts appear:

- **Heading block**, H1 to H4: which work this is and which reply.
- **Body block**, B1 to B6: what the reply says, what happened and what the owner needs to decide. B1, the Answer, holds whatever the reply says that no other part covers; the parts after it are the report's own.
- **Footer block**, F1 to F9: where the work stands and whose move it is, read from the bottom up. Its **banner** is F2 to F9.

Each block is a run of coded **parts**. Each reply has one **reply structure**, saying what the reply is, such as Summary, Status or Stop, and each structure has one **layout**, its depth: **Full**, **Medium**, **Short** or **Minimal**, deepest to shallowest. The structure decides which parts appear and how each part is shaped. Minimal has no heading block. It closes with the one-line footer, and gives the short banner, as Short does, only where the state, the counts or the items have changed since the session's previous reply.

**Reply id.** Every reply to the owner, in every layout, opens with its [reply id](standard-reporting.md#41-reply-forms), `**Reply HH:MM**`, the UTC time from `date -u +%H:%M` as the reply is written, then a blank line and the first block: in Full and Medium the heading block, so the `#` heading follows the id with no rule between them; in Short the Answer, or the banner where there is none; in Minimal the Answer or the update, then the one-line footer. The id stands outside the blocks and their parts, and the form line and banner keep their local times. A run report, saved into the package, carries none.

**Time.** Every time is the owner's local time, in one of two forms, each part choosing which in its entry under [Part content](#414-part-content): a **friendly time**, naming the day where it is not today, as in `10:30 GMT`, `yesterday 18:05 GMT` or `Thu 5 Nov 09:12 GMT`; or a **timestamp**, ISO 8601 with its offset, as in `2026-11-07T10:30+00:00`, the fallback wherever a friendly time does not fit. A part that names no form keeps the form its template shows.

#### 4.1.2 Triggers

The coordinator does not choose the shape of a reply. What the reply meets does: a **trigger** matches on something the owner said, the time that has passed, the state of the work or a move the coordinator has just made, and sets exactly one reply structure. That structure enables the parts in the [structure–part matrix](#413-structurepart-matrix), and each part then reacts to the structure, the state and the mark under [Part content](#414-part-content). A reply tries the triggers from T1 down and the first met wins, so an owner returning after a long gap is always brought up to date, whatever else they asked.

| Trigger | Signal | When | Structure |
| --- | --- | --- | --- |
| T1 | Time | **Gap:**<br>Either the owner's message arrives `USER_LAST_MESSAGE` minutes or more after their previous one, while at least one query is with the owner; or no Full reply has been given for `SINCE_LAST_SUMMARY` minutes, met by the next reply | Summary |
| T2 | Move | **Session start:**<br>The first reply after the coordinating opener, or after a compaction once re-anchored | Bootstrap |
| T3 | Move | **Work finishes:**<br>The coordinator commits the Project's close | Stop |
| T4 | Phrase | **Short phrases:**<br>`mark only`, `where are we`, `where does it stand` or `what's the state` | Position |
| T5 | Phrase | **Status phrases:**<br>`status` or `mark, status only` | Status |
| T6 | Phrase, Move or State | **Summary asks and events:**<br>The owner's phrase `mark`, `summary`, `summary since <time>`, `recap` or `full summary`; or the coordinator commits a send of the work to the owner or another target, or the last running or queued run the work dispatched finishes; the latter is met until a reply it wins | Summary |
| T7 | Move | **Other change of state:**<br>The coordinator commits any other change of state: a receive such as `with me`, the start of a drain | Position |
| T8 | Move | **Update:**<br>A timed update falls due under the update [cadence](standard-coordination.md#43-coordinator-responsiveness), or a wake, by timer or inbox | Update |
| T9 | Phrase | **Anything else:**<br>The owner's message, when it meets no other trigger | Answer |

Each trigger is matched on a **signal**, or for T6 on any of three:

- **Phrase:** a line of the owner's message that is exactly the phrase, ignoring case, spaces and a trailing full stop; `<time>` matches any time. T4's phrases are a finite list, grown as wordings that miss are noticed.
- **State:** the work's runs, from the agent host's view of its agents and the package.
- **Time:** the times of the owner's messages and of the last Full reply.
- **Move:** something the coordinator commits, or a wake.

**The gaps.** `USER_LAST_MESSAGE` is 30 minutes and `SINCE_LAST_SUMMARY` is 120 minutes by default. They change only when the owner asks in the session; a process such as setting up an [unattended window](standard-unattended.md#42-unattended-windows) may ask the owner what they should be.

Two things sit outside the triggers. [The mark](standard-mark.md#41-the-mark) belongs to the standard: it moves on `mark`, `mark only` and `mark, status only`, and shows only in H2 and B2. A run report is written by the run itself, in Medium.

#### 4.1.3 Structure–part matrix

Not every structure carries every part. The matrix in [5.1](#51-the-structurepart-matrix) gives, for each structure and its layout, which parts it carries: required, optional on a condition under [Part content](#414-part-content), or not used. The codes in the matrix are for tools and builders; the prose here uses the parts' names.

**The reading sequence.** Every reply reads the same way, top to bottom, in three steps: which work this is; then the answer and any report or decisions; then where the work stands and whose move it is. The heading block does the first, the body block the second and the footer block the third. The structures differ only in how much of each step they carry.

**Which work this is.** Summary, Status, Bootstrap, run report and Stop carry the heading block: the heading, the form line and the rule, with an opening note where there is context worth putting high up. The Position, the Update and the Answer carry none.

**The answer, report and decisions.**

- The Answer is optional in the five heading-block structures and in the Position, and it is the whole reply in an Update or Answer.
- The Summary part, the report of what changed, is carried by the Summary, Bootstrap, run report and Stop. The Status leaves it out, which is why it is the Summary without that part.
- The status board and the queries are carried by all five heading-block structures.
- Findings are optional in those five and in an Update or Answer.
- The reply block is optional in every structure.

**Where the work stands.**

- Every structure carries the banner heading and the thread line.
- The art is optional in the Summary and Status alone, and the roadmap line and package line appear in those two alone.
- The counts and the item list are required in every structure except the Update and the Answer, where both are optional, and the Stop, where the item list is required and only the counts are optional. A Stop leaves out its counts only when the work is Finished.
- The heading-for line and the mode lines are optional everywhere but the run report, which has neither.

Two of these are fixed by the structure, never by judgement of whether they apply: the counts and the roadmap line show always or never according to the reply structure. The meeting line, one of the mode lines, shows exactly while the session is in a meeting, and the reading line exactly while the owner reads anywhere but the session's rig, whatever the structure.

**The footer.** Every structure closes with its thread line, and the footer hook enforces it. The Update and the Answer normally close with a **one-line footer**: the banner heading's glyph state and the thread line on one line, with the reading line between them while it shows. Only where the state, the counts or the items have changed since the session's previous reply do they close with the **short banner** instead: the banner heading, the counts, the item list, the heading-for line, the mode lines and the thread line. The Position, as a Short structure, gives the short banner, and every other structure closes with its full banner.

#### 4.1.4 Part content

This section says what each part is for, when it appears and how the structure, the state and the mark shape it. The literal form of each part, with the field-by-field rules the footer hook and `ki work banner` check, is in [5.2](#52-the-forms-of-the-parts).

**Heading block.** It says which work this is and which reply, and it closes with a rule.

- **H1 Heading:** the package's name, linked whole to its `_index.md` in the Cairn store, as the **Report heading** under [Banner detail](#42-banner-detail) describes. A run report adds `› <run name>` after the link.
- **H2 Form line:** which reply structure this is, when it was given and the mark: the structure `Summary`, `Status`, `Bootstrap`, `Run report` or `Stop`, the time now, and `last mark <mark time>`. The mark time is the mark the reply's window opens at: after `mark`, the mark before the one just struck; otherwise the last mark struck, or the session's start where there is none. A Stop closes Finished work with the same `last mark <mark time>`. Both times are friendly times, so `last mark` names the day where it is not today, as in `last mark yesterday 18:05 GMT`. The work's state is not in H2; it shows only in F2.
- **H3 Opening note:** context worth putting high up, ahead of the body, such as an outline of the Answer or anything unusual that nothing else shows, in one or two lines; the rest of the Answer stays in B1. It appears only where the reply has such context.
- **H4 Rule:** one `---`, with a blank line either side, closing the heading block.

**Body block.** It holds what the reply says, what happened, and what the owner has to decide.

- **B1 Answer:** anything the reply says that no other part covers, in its own words and with any normal sections: an answer to the owner's message, an explanation, a short table. It comes first in the body, straight after the heading block, and only where there is such content: a reply to a bare `summary` may have none, its Summary being B2. In Minimal it is the whole reply.
- **B2 Summary:** what changed since the window opened. In a Summary it is `## Summary`, with no time. It is one bold headline saying what the window came to, in plain words, then one line per item that changed, delivered, decided, started, stopped, blocked or newly captured. Material failures, corrections and limitations sit beside the items they qualify, and commits and a recovered session are among the items. With nothing changed, one line says so. In every Medium structure it is `## Done`, one completed outcome per line: in a Bootstrap the coordinator's role and where the work stands, ending with the `Rename thread:` line under [Opening work](standard-opening.md#43-opening-work); in a run report its outcomes with commit identifiers and each check's outcome; in a Stop one line per close-out step at Finished.
- **B3 Status:** the full board of live items. In a Summary or Status it is `## Status`, the [status table](#417-the-summary). In every Medium structure it is `## In Progress`: what is running and what is waiting, each with its owner or dependency, or `Nothing is running`, then `Outstanding - no action requested now`. In the Stop, Left over comes here: another session's uncommitted file, or `Nothing`.
- **B4 Findings:** `## Findings`, only while a finding the owner asked for is open. Each is given in full the first time and in one line after, until the owner acknowledges it, under the owner report's **Findings**. In an Update or Answer it is one line closing the Answer instead, counting the findings still open and naming their tags, as `Findings open: 1, THEME-FIELD.`
- **B5 Queries:** `## Queries`, each decision the owner needs to make, in full, under the [owner report](standard-reporting.md#42-owner-report). At most three are given, the most critical first, then one line says how many more are open and where they are held, under the [query cap](standard-queries.md#42-query-cap), with a proposed work transfer last. With none, it reads `None.` in a Summary or Status and `No outstanding queries` in a Medium structure. In a Summary whose `## Summary` runs past ten lines or has any sub-heading, it gives only the count of open queries and where they are held, under **Summary first** in [The Summary](#417-the-summary).
- **B6 Reply block:** the tags, letters and confidences, ready to copy. It is one fenced `text` block after the last query, holding exactly the text the owner can copy, change and send back. It covers the queries in B5, the same three at most and no others, grouped by priority under numbered headings, the most pressing first, with a blank line between groups. Each group heading reads `<n> · <what the group is>`, adding `, can run while you're away` where the group's work can go ahead while the owner is away. Under each heading, one line per query gives its tag, the recommended option's letter and that option's confidence in brackets, then a short plain-English gloss after a colon, as `<TAG> a (high): what it does`, the tag being only the handle the owner answers with. Each tag is on one line only and never carries an alternative's letter, under the owner report's **Reply block**. It appears whenever the reply asks the owner to decide anything, closing the body before any footer: whenever B5 carries at least one query in full, and after the Answer of a Position, Update or Answer that asks for a decision.

**Footer block.** It says where the work stands and whose move it is. F2 to F9 together are the **banner**; each line has a literal form in [5.2](#52-the-forms-of-the-parts).

- **F1 Art:** the Knowledge Islands drawing, a scroll titled KNOWLEDGE ISLANDS with four centred lines beneath it: the host and state in capitals, the counts in words, and the day, date and local time. `ki work banner` (KI-TOOL-KI-CLI-182 in `tools-ki`) renders it, under **The footer** in [The Summary](#417-the-summary). It shows unless the owner asked for `no art`.
- **F2 Banner heading:** the work's state, with the time the work entered it, from the [one table of states](standard-coordination.md#46-banner). It is the only place the work's state appears, with the one-line footer, which carries its glyph state without the time.
- **F3 Counts line:** how many items each actor has to do, how many are deferred and how many are blocked, every count written even when zero. Each count covers every line listed under it, from the files or passed in, so a count and its list never disagree. Its form and the rules for what each count counts are in 5.2, under **Glyph banner** in [the core](standard-coordination.md#46-banner). It is left out only when the work is Finished.
- **F4 Roadmap line:** counts of the roadmap records the package concerns, under **Roadmap and package lines** in [Banner detail](#42-banner-detail).
- **F5 Package line:** counts of the package's own changes, open queries, held items and meetings, under the same.
- **F6 Item list:** one line per live item, in the counts line's order, each with what it is, who holds it, and the time it took its place or, for a deferred item, what releases it. Each of the four piles lists at most three items, then one rest line counts the others. Each line opens with its agreed glyph alone, never with a bracketed state word, under **Glyph banner** in [the core](standard-coordination.md#46-banner); where no agreed glyph names its state, a provisional glyph with its state word in brackets, or the bracketed word alone, is used, under **Provisional glyphs and bracketed words** there. Every glyph is in the core's [table of glyphs](standard-coordination.md#46-banner). The list carries no awaiting-ACK items. Finished lists `🏁`.
- **F7 Heading-for line:** shown only while the work is heading for a handoff, naming whether it is draining or finishing and the target, under **Heading for a handoff** in [the core](standard-coordination.md#46-banner).
- **F8 Mode lines:** the lines that describe how the session is running, each shown only on its condition and each after a blank line: the meeting line, the rest line, the quiet-seat line, the reading line and the account line. A session is in a meeting while it is a participant of an open meeting with a sitting under way, `ki-status: open` in the meeting's entry file under `ki-meeting`'s [meeting standard](../../ki-meeting/references/standard-meeting.md#45-the-entry-file). The rest line is the session's: it shows only while the session rests under [a session rest](standard-holds.md#41-draining-and-resting-a-session). The quiet-seat line is the package's: it shows only while the seat is With worker with no work in hand, nothing running and nothing for the owner, counts at zero, under TRIGGER-KEEP a in [States and moves](standard-coordination.md#45-states-and-moves), and goes the moment work arrives; it never shows in any other state. The reading line shows while the owner reads anywhere but the session's rig, under **Where the owner is reading** in [the core](standard-coordination.md#46-banner); at the default nothing shows. The account line comes last, where the hook has given the account, under **Which account the session runs on** in [the core](standard-coordination.md#46-banner); the footer hook accepts it present or absent. The [inbox watcher](standard-listening.md#41-inbox-watch) has no line.
- **F9 Thread line:** the line that names the work and the seat, always last, under **Thread line** in [the core](standard-coordination.md#46-banner). Where the seat's actor is named, the name comes first, with the seat's form in brackets. In the one-line footer it follows the glyph state after ` · `, after the reading line and its own ` · ` while that shows, and after the account and its own ` · ` while that shows.

#### 4.1.5 Templates

Each structure has one complete template, in [5.3](#53-templates). A line in angle brackets says what goes there, and a part marked _only when there is some_ is left out otherwise. Each template starts at its first block; in a reply the [reply id](#411-blocks-parts-and-layouts) stands above it. The [Banner](standard-coordination.md#46-banner) examples show finished banners.

In outline, and in the order of the blocks:

- **Summary**, Full, carries every part. The template marks each part with its code in the right margin; the codes are not part of a reply.
- **Status**, Full, is the Summary's template with the form line `**Status at <now> · last mark <mark time>**` and no `## Summary`, so the Answer, where there is one, or `## Status` follows the rule; the footer is the same.
- **Bootstrap**, Medium, under [Bootstrap](standard-bootstrap.md#41-bootstrap), opens a session and tells the owner the role and where the work stands.
- **Run report**, Medium, is written by the run under the [owner report](standard-reporting.md#42-owner-report). It is the Bootstrap's template with `› <run name>` added to the heading, the form line `**Run report at <now> · last mark <mark time>**`, and `## Done` holding its outcomes, commits and checks and closing with its one-line `**Lessons:**`. It has no `Rename thread:` line and a banner of F2, F3, F6 and F9 alone, closing with `🧵 <work-id>` of the work it reports to.
- **Stop**, Medium, at [Finishing Project work](standard-mark.md#45-finishing-project-work), closes Finished work with its close-out steps and a Finished banner.
- **Position**, Short, answers `mark only`, the other short phrases and any other change of state: no heading block, an optional Answer of a line or two, then the banner without F1, F4 and F5.
- **Update** and **Answer**, Minimal, are the Answer with no heading block, then the one-line footer: the banner heading's glyph state without its time, then ` · ` and the thread line, so a short reply does not repeat the footer's information every time. Where the state, the counts or the items have changed since the session's previous reply, the reply gives the banner as the Position carries it instead, without F1, F4 and F5. Either way it closes with its thread line. A timed update or wake line is one or two timestamped lines under the [cadence](standard-coordination.md#43-coordinator-responsiveness), above the footer. The forms the one-line footer takes are in [5.3](#53-templates).

#### 4.1.6 Verbs

The owner steers the coordinator with a few verbs, which the same plain words in chat also do:

```text
/ki-coordination mark                  strike the mark, then summarise since the previous one
/ki-coordination mark only             strike the mark, then the Position
/ki-coordination summary               summarise since the last mark (or the session's start)
/ki-coordination summary since 14:00   summarise from any point you name
/ki-coordination mark, status only     strike the mark, then the Status
/ki-coordination status                the Status; the mark stays
```

- Adding `no art` to any of them leaves the art out of the footer.
- Only `mark`, `mark only` and `mark, status only` move the mark; a Summary and a Status never move it.
- The Status is the Summary without its `## Summary`.
- `/ki-coordination drain`: stop launching while the work stays With worker, let what is running finish, then give a Summary whose `## Summary` carries the drain check's result, `DRAINED`, or `NOT DRAINED` with what remains.
- `/ki-coordination resume`: end a session's rest under **A session rest** in [Draining and resting a session](standard-holds.md#41-draining-and-resting-a-session), as the word `resume` does; no package moves.
- `/ki-coordination send`: make the send under [States and moves](standard-coordination.md#45-states-and-moves): commit and sync the package and give the Summary whose banner names the handoff.
- `/ki-coordination goals`: walk `_index.md`'s Goals section in a [goal-setting pass](standard-queries.md#44-goal-setting-pass), as the word `goals` does, closing with a Status.
- `/ki-coordination receive`: take the owner's receive under [States and moves](standard-coordination.md#45-states-and-moves), as `with me` does, and commit it with the next send.
- Every reply that sends is followed by [committing and pushing the package](standard-coordination.md#481-committing-the-package).

`ki-work recap` keeps only the ordinary session recap; every summary while coordinating is the Summary.

#### 4.1.7 The Summary

The **Summary** is the coordinator's one summary form, a Full reply. It runs from the last mark, from the session's start where there is none, or from any time the owner names, laid out for about 90 columns unless the owner asks for another width. Where the owner named the window's start, B2's headline names it. It holds, in order, the parts the [structure–part matrix](#413-structurepart-matrix) gives: the heading block, the Answer where there is one, `## Summary`, `## Status`, `## Findings` while one is open, and `## Queries` with the open queries in full, at most three under the [query cap](standard-queries.md#42-query-cap), and the reply block, then the footer, the art unless `no art` was asked for, and the banner with its roadmap and package lines and its thread line. The [interactive pass](standard-queries.md#43-interactive-pass) follows `## Queries`, keeping each query's tag, Context, Query and Options.

**Summary first.** A long summary is read and discussed before its queries, so that the owner is not overloaded; the queries follow once the summary has become short.

- **When:** the Summary's `## Summary` runs past ten lines or has any sub-heading.
- **Queries:** `## Queries` then gives only the count of open queries and where they are held, in one line, as in `5 open queries are held in the package's change documents, to take once we have agreed where things stand.`, with no query in full and no reply block. F3 still counts every open query with the owner, do and defer, and F6 gives the do queries one rest line, as `- 👤 5 more in the change documents · owner`, and the deferred ones their `👤 defer` lines.
- **Then:** once the owner has taken stock, agreeing where things stand or asking for the queries, the next reply offers the pass, the queries inline one by one or the [interactive pass](standard-queries.md#43-interactive-pass) with context, and the queries come in full then, at most three under the [query cap](standard-queries.md#42-query-cap), with their reply block.
- **Otherwise:** a Summary whose `## Summary` is ten lines or fewer with no sub-heading gives its queries in full, as above.

**The status table** is the full board of what is live, not a delta: every live item appears whether or not it changed. It has two columns, **Change** and **Where it stands**, and one row per change document or sub-package that holds a live item, in the order `_index.md`'s Changes section lists them. A last catch-all row, **Other live work**, holds the live items no change document holds: other bots' work, runs, and the owner's own tasks. An example follows.

- **Change cell:** line one names the change document in plain words in bold, as in `**Skills review**`, its link on those words, with no number shown and never a number or tag alone, and a record or form it names carries its full code in brackets after its title, never alone and never shortened; the sub-package is named the same way, and the catch-all row's is `**Other live work**`. The order still follows `_index.md`'s Changes section. Under it, at normal size, a short phrase says what the change or sub-package is, taken from its line in `_index.md`'s Changes section; for the catch-all row it is the gloss `Live items no change document holds: other bots' work, runs, and your own tasks`. The Change column takes at most a third of the table's width; a longer line is shortened in `_index.md`, never reworded in the Summary.
- **Where it stands:** a bold headline giving the row's state in a few words, then one line per item. Each line opens with its **holder**: 👤 the owner, 🤖 a worker or run, 🧵 another session or 🌐 the outside world, glyphs the core's [table of glyphs](standard-coordination.md#46-banner) holds, then, for 🤖 and 👤, `do` or `defer`, then what the item is, in plain words and led by them, and its next step; a deferred line names its release in place of its next step, as `👤 defer · what a Capital takes in and gives out (CAPITAL-INOUT) · after the repository shapes work`. The owner's items come last, do before defer, and carry their query's tag after the plain words as the handle to answer with, so no waiting column is needed; a tag or number never leads a line or stands alone. Uncommitted work, unlogged decisions and repositories behind their remote, under the [repository level check](standard-sync.md#43-repository-level-check), are 🤖 lines in the row of the change they belong to, or the catch-all row.
- **No row** is given to a change document or sub-package with nothing live, and the catch-all row is left out when it has no item.
- **Rendering:** a plain Markdown table with `<br>` between the lines of a cell. The owner wants top-aligned cells, which Markdown cannot ask for; Orca's chat view is asked for them under [PERSONAL-DOTFILES-UE-107 (pruned)](https://github.com/krisb/dotfiles/blob/7f5a625/docs/roadmap/PERSONAL-DOTFILES-UE-107-decide-orca-adoption.md). Until then cells centre.

```markdown
## Status

| Change | Where it stands |
| --- | --- |
| **Reporting**<br>Status-led reports every session can read cold | **Landing in the standard**<br>🤖 do · a worker is writing the Summary into the standard; next: checks<br>👤 do · whether 90 columns suits every surface (STATUS-WIDTH)<br>👤 defer · whether the art can go (STATUS-ART) · after the reporting checks are done |
| **Other live work**<br>Live items no change document holds: other bots' work, runs, and your own tasks | **Waiting outside**<br>🌐 Orca top-aligned table cells; next: Orca's answer |
```

**The footer** is the Knowledge Islands art, then the banner. The art shows on every Summary and Status unless the owner added `no art`, and on no other reply. What the art and the footer lines carry is for Knowledge Islands Cairn, `ki.cairn`, to decide, liaising with `ki.apex` as the keeper of this standard. Until Cairn publishes its own, the art is the 88-column Knowledge Islands drawing in the [summary-model design note](https://github.com/krisb/dotfiles/blob/29dc51c/+/_WORK/personal.reg.household-terra/_emerging/summary-model.design.md): a scroll titled KNOWLEDGE ISLANDS with four lines beneath it, set out in [5.2](#52-the-forms-of-the-parts). `ki work banner` (KI-TOOL-KI-CLI-182 in `tools-ki`) renders it. The art stays as a visible marker and can go later without touching anything else.

**Sources of a Summary:** the package's change documents; every report received since the mark, from its run packet or, once a [tidy](standard-mark.md#43-pruning-the-package) has removed the packet, from the change documents and records its outcome reached; the open tags in the change documents; the agent host's view of its agents; record transitions in the work's scope from the Git history of the roadmap paths; and `git log -- work/<territory>/<id>/` in the Cairn store, the logbook. The mark bounds them all. Where a report can no longer be read and its outcome was not homed, the Summary says what it could not read rather than reconstructing it from memory.

[Back to contents](#contents)

### 4.2 Banner detail

This section sets out the parts of the banner and heading block that need more than a line: how the report heading is built, the roadmap and package lines, the mode lines, when to suggest a restart, and the banner of a run report. Marked examples of each are in [5.4](#54-banner-examples).

**Rendered glyphs.** The emoji stay the written notation in reports, terminals and commits, each with the meaning the core's [table of glyphs](standard-coordination.md#46-banner) gives it. A rendered surface, such as the Observatory's Work tab, may draw the four glyphs, 🤖, 👤, 🎯 and 🏁, with the matching line glyphs from `@knowledgeislands/icons`, always with the state's words beside them. The words, arrows and banner shape do not change, and the package owns the mapping from state to glyph.

**Report heading.** The heading block is one `#` heading, one bold form line, an optional opening note and one horizontal rule, then the body. It is plain Markdown, not a fenced block, so that the heading can carry links.

- **Heading:** the package's name, linked whole. It is the territory's display name under [Work naming](standard-opening.md#42-work-naming), then the rest of the work id's dot-separated parts as they stand, joined by ` › `, the whole text one link to the package's entry file in the Cairn store by absolute local path, `<store>/work/<territory>/<id>/_index.md`. So `cairn.apex` is `# [Cairn › apex](<store>/work/cairn/cairn.apex/_index.md)` and `personal.tower` is `# [Personal › tower](<store>/work/personal/personal.tower/_index.md)`, each with `<store>` written out.
  - **Where `<store>` comes from.** It is the absolute path of the rig's clone of the store. The `ki` CLI finds it from `--store`, then the `MCP_CAIRN_STORE` environment variable, then `[store] path` in the rig's Cairn configuration, `$XDG_CONFIG_HOME/cairn/config.toml` (`~/.config/cairn/config.toml` by default); the Cairn app reads the same file's `[repositories.store]` path, or the older `[store] path`.
  - **The package is the work a session is in,** and the heading names no State of play; it replaces the earlier forms, territory work's `› State of play`, Project work's `<Theme> › [<Project>]` and regular work's `[<title>]`.
  - **One link, the whole heading.** Nothing stands outside the link, and the link is the package's `_index.md`; it never links a repository, a README, a folder, a theme page or a Project note.
  - **Every level alike.** An apex, a node, a Project and regular or ad hoc work take the same form; the heading adds no theme, title or `State of play`, and never mixes ` > ` with ` › `.
  - No rule stands before the heading, so it is the first line and H1 of every saved report.
  - **The heading is the page title.** Where the Wayfinder shows a saved report, this H1 is the title in its page header, alone with the button bank. The form line, the times and the state stay in the body and the status bar, never as a line under the title, under Page chrome (PAGE-CHROME a) in [Page chrome (82)](https://github.com/knowledgeislands/ki-cairn-store/blob/main/work/cairn/cairn.apex/82-page-chrome.change.md).
- **Form line:** a blank line, then H2 under [Part content](#414-part-content), with no state.
- **Times:** each time has its own words. `<Structure> at <time>` is when the reply was given. `last mark <time>` is the mark the reply's window opens at; `mark <time>` is not used, and a Stop gives `last mark <mark time>`. In the banner, the heading's `at <time>` is when the work entered the state shown, and each item's `at <time>` is when it took its place.
- **Rule after:** a blank line, one `---`, a blank line, then the body.

**Roadmap and package lines.** Directly beneath the counts line, each after a blank line, a Full reply's footer carries one line of roadmap counts and one of package counts, so that the owner sees at once how much forward work there is and how much of it sits in this package. Both are counted afresh for each Full reply and write their zeros, held excepted, which writes `none`; they are counts, never items. Medium and Short replies carry neither. Their literal forms are in [5.2](#52-the-forms-of-the-parts).

- **Roadmap line:** counts come from `ki repo roadmap summary` in each repository the package's `ki-repositories` names, or, where it names none, in the repository homing the package. Counting one repository, the bracket names it as the work tree does, the repository part of its `<territory folder>/<repository>` entry, as `(ki-agent-backpack)`; counting several, the line is the sum over all of them, labelled by the package's territory folder, as `(hnr)`. Records is the total, done awaiting prune the done and cancelled records, and open every other record, `triage` included. Ideas counts the idea notes waiting in the territory's ideation, the Capital's Harbour area `+/_harbour/`, under `ki-work`'s [Rooting](../../../keystone/ki-work/references/standard-project-registry.md#48-rooting) (IDEAS-HOME a, 3 December 2026): never records, and counted once for the territory, never per repository. A count of one takes the singular, as in `1 record` or `1 idea`. A repository without a roadmap adds nothing to the sum, and where none of those counted has one the line is `🗺️ roadmap · none`, with no bracket.
- **Package line:** counts come from the package: changes counts its change documents, its sub-packages' included; open counts the open queries across their Open sections; held counts the items under `_index.md`'s `## Held`, named by what they are, and meetings counts the open meetings in the Cairn store's `meetings/` that the work sits in. Held names its kind, `held <n> records` where they are roadmap records, otherwise what they are, as `held 1 step` or `held 2 changes`; two kinds are joined by `, `, as `held 2 records, 1 step`; `held none` is written where Held lists nothing; a count of one takes the singular, as `held 1 record`. a bare `held <n>` is never written, since it would read as packages.

**Mode lines.** The mode lines, F8, sit below the list and any heading-for line and above the thread line, each with a blank line before it. They say how the session is running, and each shows only on its condition: the meeting line, in any reply that closes with the banner while the session is in a meeting, and nowhere else; then the reading line, while the owner reads anywhere but the session's rig; then the account line, where the hook has given the account. The rest line and the quiet-seat line come under the same conditions as in [Part content](#414-part-content). Their literal forms are in [5.2](#52-the-forms-of-the-parts).

- **Meeting line:** names each meeting the session is in by its folder's name and, after `· with`, the other participants it works with there by their roster names, or a seat's id where it has none. The owner is not named, and with no other participant the `· with <names>` part is left off. Two or more meetings are joined by `, `, each with its own list. It is a meeting line, not a listening line. In no meeting the line is left off and nothing shows in its place. The [inbox watcher](standard-listening.md#41-inbox-watch) has no line; the earlier `👂 listening`, `🔇 not listening` and `👂 in <meeting>` are gone, and the `ki-listening-enabled` and `ki-listening-status` fields still record the watcher.
- **Reading line:** the place is `phone`, `sol` or `terra`, read from the Cairn store's `roster/reading.md`, under **Where the owner is reading** in [the core](standard-coordination.md#46-banner); its links follow that place. At the default, the owner on the session's rig, it is left off and nothing shows in its place.
- **Quiet-seat line:** shown while the seat is a quiet seat: With worker with no work in hand, nothing running and nothing for the owner, so the counts read zero. The package stays open, and the line goes the moment work arrives. It follows the rest line where both show, and is not `💤 waiting for a message`, which only a resting session shows. The footer hook accepts it in a banner, and in a one-line footer after the glyph state, and warns on it under any other state.
- **Account line:** the alias of the account the session runs on, from `cswap status --json` through the hook's context, `unknown` where there is none, last of the mode lines, after a blank line; under **Which account the session runs on** in [the core](standard-coordination.md#46-banner). The footer hook accepts it present or absent.
- There is no sync line.
- A run report's banner carries no mode lines and no heading-for line, because a run neither sits in a meeting nor drains.

**Restart suggestion.** A session keeps the style and opener it loaded at start, so some changes can only be put right by a fresh session. Suggest restarting a session only when one of three triggers holds, and for nothing else:

- **Identity changed:** the work's id, level, label or run name changed in this session, as when a package moves from `hnr.email-routing` to `personal.email-routing`. The session's name, run and opener no longer match `_index.md`, and only a fresh opener sets all three again.
- **Repeated compaction:** the session has been compacted twice or more. Each [re-anchoring](standard-bootstrap.md#43-re-anchoring-after-compaction) rebuilds from a summary of a summary, and a fresh bootstrap from the package is more faithful.
- **Method moved on:** since the session opened, the method changed its opener, the hook line or the output style, checked under [Refreshing this guidance](standard-coordination.md#482-refreshing-this-guidance). A session keeps the style and opener it loaded at start; only a fresh session loads the current ones.

The suggestion is a single closing item placed directly before F2, the banner's `###` heading, after `## Queries` and its reply block, or after the Answer in a Position, so the banner and thread line stay last. It is one bold line naming the trigger and saying plainly that the session would be better restarted, then the work's opener, filled from its `_index.md` under [Opening work](standard-opening.md#43-opening-work), in one fenced block:

````text
**Restart suggested:** the work moved from hnr.email-routing to personal.email-routing in this session, so its id, label, run name and opener changed; this work would be better restarted in a fresh session with this opener.

```text
Bootstrap as personal.email-routing regular work under ki-coordination.
...
```
````

- It is the second named exception to the rule that a report carries no send, resume or paste line, beside the bootstrap `Rename thread:` line under [Opening work](standard-opening.md#43-opening-work).
- Never for length, age, a change of state or a model switch alone.
- Give it in each reply closing with the banner while the trigger holds; once the owner declines it, not again until a new trigger arises.
- A Stop, run report or conversational reply never carries it. Picking work up still follows the package, and the owner closes the old session.

Send and receive remain the work model's moves. To pick work up, follow [Picking work up](standard-bootstrap.md#44-picking-work-up) from the package; the thread line identifies work and is not a restart prompt.

**In an agent's report.** A background agent's run report takes the same heading block and banner, under the [owner report](standard-reporting.md#42-owner-report): the heading of the work it reports to with `› <run name>` added after the link and the structure `Run report`, so its form line reads `**Run report at <local time> · last mark <local time>**`, the mark being that work's. Its banner gives the run's state and items, `### 🤖 → 👤 Handoff to supervisor · at <time>`, or `### 🤖 → 👤 Handoff to supervisor · blocked · at <time>` where it sends back with a blocking query, closing with the thread line of the work it reports to. An example of its opening is in [5.4](#54-banner-examples).

[Back to contents](#contents)

## 5. Reference

Precise detail the rules in section 4 point to. Nothing here adds a rule; it gives the exact forms that the coordinator-footer hook, `ki work banner` and the builders of replies work to.

### 5.1 The structure–part matrix

Which parts each reply structure carries, one column per structure with its layout beneath its name: ● required, ○ optional, on its condition under [Part content](#414-part-content), and empty where the part is not used. The rules that go with it are in [4.1.3](#413-structurepart-matrix).

| Part | Summary<br>_Full_ | Status<br>_Full_ | Bootstrap<br>_Medium_ | Run report<br>_Medium_ | Stop<br>_Medium_ | Position<br>_Short_ | Update<br>_Minimal_ | Answer<br>_Minimal_ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **Heading block** |  |  |  |  |  |  |  |  |
| **H1** · Heading | ● | ● | ● | ● | ● |  |  |  |
| **H2** · Form line | ● | ● | ● | ● | ● |  |  |  |
| **H3** · Opening note | ○ | ○ | ○ | ○ | ○ |  |  |  |
| **H4** · Rule | ● | ● | ● | ● | ● |  |  |  |
| **Body block** |  |  |  |  |  |  |  |  |
| **B1** · Answer | ○ | ○ | ○ | ○ | ○ | ○ | ● | ● |
| **B2** · Summary | ● |  | ● | ● | ● |  |  |  |
| **B3** · Status | ● | ● | ● | ● | ● |  |  |  |
| **B4** · Findings | ○ | ○ | ○ | ○ | ○ |  | ○ | ○ |
| **B5** · Queries | ● | ● | ● | ● | ● |  |  |  |
| **B6** · Reply block | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ |
| **Footer block** |  |  |  |  |  |  |  |  |
| **F1** · Art | ○ | ○ |  |  |  |  |  |  |
| **F2** · Banner heading | ● | ● | ● | ● | ● | ● | ● | ● |
| **F3** · Counts line | ● | ● | ● | ● | ○ | ● | ○ | ○ |
| **F4** · Roadmap line | ● | ● |  |  |  |  |  |  |
| **F5** · Package line | ● | ● |  |  |  |  |  |  |
| **F6** · Item list | ● | ● | ● | ● | ● | ● | ○ | ○ |
| **F7** · Heading-for line | ○ | ○ | ○ |  | ○ | ○ | ○ | ○ |
| **F8** · Mode lines | ○ | ○ | ○ |  | ○ | ○ | ○ | ○ |
| **F9** · Thread line | ● | ● | ● | ● | ● | ● | ● | ● |

● required · ○ optional, on its condition under [Part content](#414-part-content) · empty: not used.

[Back to contents](#contents)

### 5.2 The forms of the parts

The literal form of each part, with the rules for what it counts. [Part content](#414-part-content) and [Banner detail](#42-banner-detail) say what each is for.

**Heading block.**

- **H1 Heading:** `# [<Territory> › <rest of the id>](<package _index.md>)`, as `# [Cairn › apex](<package _index.md>)`. A run report adds `› <run name>` after the link.
- **H2 Form line:** `**<Structure> at <now> · last mark <mark time>**`, the structure `Summary`, `Status`, `Bootstrap`, `Run report` or `Stop`. A Stop closes Finished work with `· last mark <mark time>`. Both times are friendly times.
- **H4 Rule:** one `---`, with a blank line either side.

**Body block.**

- **B2 Summary:** in a Summary `## Summary`, with no time; in every Medium structure `## Done`. A Bootstrap's `## Done` ends with the `Rename thread:` line.
- **B3 Status:** in a Summary or Status `## Status`, the status table; in every Medium structure `## In Progress`, then `Outstanding - no action requested now`.
- **B4 Findings:** `## Findings`. In an Update or Answer, one closing line, as `Findings open: 1, THEME-FIELD.`
- **B5 Queries:** `## Queries`, with `None.` in a Summary or Status and `No outstanding queries` in a Medium structure.
- **B6 Reply block:** one fenced `text` block after the last query. Group headings read `<n> · <what the group is>`, adding `, can run while you're away` where it applies, with a blank line between groups; each line is `<TAG> a (<high, medium or low>): <gloss>`.

**Footer block.**

- **F1 Art:** the Knowledge Islands drawing, whose scroll's title is KNOWLEDGE ISLANDS with four lines beneath it, each centred in the 54-character space between the scroll's `|` marks with any odd space to the right: the host and state in capitals, as `SOL  ·  WITH YOU`, or `ALL CLEAR` when nothing waits, a blank line, the counts in words, and the day, date and local time, under **The footer** in [The Summary](#417-the-summary); `ki work banner` (KI-TOOL-KI-CLI-182 in `tools-ki`) renders it. Unless the owner asked for `no art`.
- **F2 Banner heading:** `### <glyph state> · at <time the work entered this state>`, from the [one table of states](standard-coordination.md#46-banner).
- **F3 Counts line:** `🤖 <n> do · <n> defer · 👤 <n> do · <n> defer · ⛔ <n> blocked`, every count written even when zero, each actor's glyph once before its do count and its defer count after it, adding `· 📥 <n> to accept` last in Project work only while 1 or more records await the owner's acceptance. For a robot do replaces running, for the owner do replaces with you, and queued is no longer a view.
  - `👤 <n> do · <n> defer` counts every open query with the owner, not only the three at most that B5 shows, a query carrying a Defer clause under `ki-work-package`'s [Defer clause](../../ki-work-package/references/standard-work-package.md#defer-clause) counting as defer.
  - `🤖 <n> do` counts the unticked steps with no Defer or Blocked clause, read from the change documents, and each running run the coordinator passes in; `<n> defer` counts the unticked steps carrying a Defer clause and each deferred item the session holds.
  - `⛔ <n> blocked` counts the open questions and unticked steps carrying a Blocked clause under `ki-work-package`'s [Blocked clause](../../ki-work-package/references/standard-work-package.md#blocked-clause), none of them counted do or defer, and each stuck item the coordinator passes in.
  - Each count covers every line listed under it, from the files or passed in, a passed line that repeats a file item counted once, so a count and its list never disagree, under **Glyph banner** in [the core](standard-coordination.md#46-banner). Left out only when the work is Finished.
- **F4 Roadmap line:** `🗺️ roadmap (<name>) · <n> records · <n> open · <n> done awaiting prune · <n> ideas`, the bracket naming the roadmap it counts, the repository where it counts one, as `🗺️ roadmap (ki-agent-backpack)`, or the territory where it adds up several, as `🗺️ roadmap (hnr)`; or `🗺️ roadmap · none` where no repository it counts has a roadmap; under **Roadmap and package lines** in [Banner detail](#42-banner-detail).
- **F5 Package line:** `📦 package · changes <n> · open <n> · held <n> <kind> · meetings <n>`, held naming what it counts, as `held 2 records` or `held 1 step`, or `held none`, under the same.
- **F6 Item list:** one line per live item, in the counts line's order:
  - `- 🤖 do · <what> · <holder> · at <time>`
  - `- 🤖 defer · <what> · <holder> · <release>`
  - `- 👤 do · <what> · owner · at <time>`
  - `- 👤 defer · <what> · owner · <release>`
  - then `- <glyph> <what> · <holder> · at <time>` for every other item, a blocked item's holder and time read from its Blocked clause, its time the clause's `since`.
  - **Plain words:** `<what>` is plain English that says the thing itself, never a tag, number or bot shorthand alone; the mechanical tokens around it, the glyph, `do` or `defer`, the holder, `at <time>` and the release forms below, stay exactly as written, the release's `(<n>)` being the change's number kept for the check beside its plain title.
  - Each of the four piles lists at most three items: runs and then the oldest steps for `🤖 do`, and the queries B5 shows for `👤 do` with the steps carrying a `**Do:** owner` clause. Then one rest line counts the others with their holders, as `- 🤖 15 more in the change documents · Kitteth` or `- 👤 7 more in the change documents · owner`, the counts staying full.
  - Each deferred item names its release: `after <change title> (<n>)`, a change outside the package named `after <package id> <change title> (<n>)`, a wait outside the store `after <plain text>`, a dated release written as a plain date, `after Saturday 12 December 2026`, or the legacy `until <date>` for a clause written before `ki-work-package`'s [dated waits](../../ki-work-package/references/standard-work-package.md#dated-waits), as `- 👤 defer · CAPITAL-INOUT · owner · after Repository shapes (11)`.
  - Each line opens with its agreed glyph alone, never with a bracketed state word, under **Glyph banner** in [the core](standard-coordination.md#46-banner); where no agreed glyph names its state, a provisional glyph with its state word in brackets, or the bracketed word alone, under **Provisional glyphs and bracketed words** there. Every glyph is in the core's [table of glyphs](standard-coordination.md#46-banner). It carries no awaiting-ACK items. Finished lists `🏁`.
- **F7 Heading-for line:** `↪️ <draining or finishing> → <target>`, only while the work is heading for a handoff, under **Heading for a handoff** in [the core](standard-coordination.md#46-banner).
- **F8 Mode lines:** the meeting line, the rest line, the quiet-seat line, then the reading line, each only on its condition and each after a blank line.
  - The meeting line is `🤝 in <meeting> · with <names>` while the session is in a meeting, naming each meeting it is in by its folder's name, the id its entry file's `ki-id` carries after `meeting:`, and, after `· with`, who the session works with there: the other participants under the entry file's `ki-participants`, each by the name its roster file gives, or its seat's id where it has none, joined by `, `, as in `🤝 in cairn.wayfinder.designs · with Quire, Limner`. The owner, who is at every meeting, is not named, and with no other participant the `· with <names>` part is left off. Two or more meetings are joined by `, `, each with its own list, as in `🤝 in cairn.apex.voice · with Kitteth, cairn.wayfinder.designs · with Quire, Limner`.
  - The rest line is `💤 waiting for a message`. The quiet-seat line is `💤 waiting for work`. The two 💤 lines differ: the rest line is the session's, the quiet-seat line the package's.
  - The reading line is `📍 reading on <where>`, `phone`, `sol` or `terra`, read from the Cairn store's `roster/reading.md`.
  - The account line, `💳 <alias>`, comes last of them, after a blank line, where the hook has given the account.
- **F9 Thread line:** `<role glyph> 🔑 <work-id>`, `<role glyph> <package>@<role>` for a seat without the keys, each written `<Name> (<that form>)` where the seat's actor is named, as in `Kitteth (🪨 🔑 cairn.apex)`, or `🧵 <work-id>`, always last, under **Thread line** in [the core](standard-coordination.md#46-banner). In the one-line footer it follows the glyph state after ` · `, after `📍 reading on <where>` and its own ` · ` while the reading line shows, and after `💳 <alias>` and its own ` · ` while the account shows, as `🤖 With worker · 💳 work · Gilder (⚖️ 🔑 ki.guilds)`.

[Back to contents](#contents)

### 5.3 Templates

Each structure has one complete template. A line in angle brackets says what goes there; a part marked _only when there is some_ is left out otherwise. Each template starts at its first block; in a reply the [reply id](#411-blocks-parts-and-layouts) stands above it. The [Banner](standard-coordination.md#46-banner) examples show finished banners.

**Summary**, Full, with each part's code in the right margin; the codes are not part of a reply:

````text
# [<Territory> › <rest of the id>](<package _index.md>)                      H1

**Summary at <now> · last mark <mark time>**                                 H2

<one or two lines of context; only when there is some>                       H3

---                                                                          H4

<anything the reply says that no other part covers; only when there is some>  B1

## Summary                                                                   B2

**<bold headline: what the window came to>**

- <one line per thing that changed since the last mark, or: Nothing changed.>

## Status                                                                    B3

| Change | Where it stands |
| --- | --- |
| **<plain name of the change>**<br><what it is, from _index.md's Changes> | **<state in a few words>**<br>🤖 do · <run work>; next: <step><br>🧵 <other package>: <what>; next: <step><br>🌐 <waiting on whom><br>👤 do · <what> (<TAG>)<br>👤 defer · <what> (<TAG>) · <release> |

## Findings                                                                  B4

## Queries                                                                   B5

### <TAG> - <plain title>

**Context:** <enough to decide without reading anything else>

**Query:** <one sentence>

**Options:**

a) (recommended, confidence <level> - <reason>) <the course>

b) <the alternative>

```text                                                                       B6
1 · <what the most pressing group is>, can run while you're away
<TAG> a (<high, medium or low>): <gloss>

2 · <what the next group is>
<TAG> a (<high, medium or low>): <gloss>
```

<Knowledge Islands art; scroll: KNOWLEDGE ISLANDS, then four lines>            F1

### <glyph state> · at <time the work entered this state>                    F2

🤖 <n> do · <n> defer · 👤 <n> do · <n> defer · ⛔ <n> blocked   F3

🗺️ roadmap (<name>) · <n> records · <n> open · <n> done awaiting prune · <n> ideas   F4

📦 package · changes <n> · open <n> · held <n> <kind> · meetings <n>          F5

- <glyph> do · <what> · <holder> · at <time>, or <glyph> defer · <what> · <holder> · <release>   F6

↪️ <draining or finishing> → <target>                                        F7

<🤝 in <meeting> · with <names>; only while in a meeting>                     F8

<📍 reading on <where>; only while the owner reads off the session's rig>

<thread line>                                                                F9
````

**Status**, Full: the Summary's template with the form line `**Status at <now> · last mark <mark time>**` and no `## Summary`, so the Answer, where there is one, or `## Status` follows the rule; the same footer.

**Bootstrap**, Medium, under [Bootstrap](standard-bootstrap.md#41-bootstrap):

```text
# [<Territory> › <rest of the id>](<package _index.md>)

**Bootstrap at <now> · last mark <mark time>**

---

## Done

- <the coordinator's role and where the work stands>

Rename thread: /rename <thread line>

## In Progress

<what is running and waiting, or Nothing is running>

## Findings

<each open finding: in full the first time, then one line, tag · answer in brief · first given in Reply HH:MM; only when there is some>

## Queries

<every open query in full, then the reply block, or No outstanding queries>

### <glyph state> · at <time the work entered this state>

🤖 <n> do · <n> defer · 👤 <n> do · <n> defer · ⛔ <n> blocked

- <glyph> do · <what> · <holder> · at <time>, or <glyph> defer · <what> · <holder> · <release>

<🤝 in <meeting> · with <names>; only while in a meeting>

<thread line>
```

**Run report**, Medium: the Bootstrap's template with `› <run name>` added to the heading, the form line `**Run report at <now> · last mark <mark time>**`, `## Done` holding its outcomes, commits and checks and closing with its one-line `**Lessons:**`, under the [owner report](standard-reporting.md#42-owner-report), no `Rename thread:` line, and a banner of F2, F3, F6 and F9 alone, closing with `🧵 <work-id>` of the work it reports to.

**Stop**, Medium, at [Finishing Project work](standard-mark.md#45-finishing-project-work):

```text
# [<Territory> › <rest of the id>](<package _index.md>)

**Stop at <now> · last mark <mark time>**

---

## Done

- <one line per close-out step>

## In Progress

Nothing is running

## Queries

No outstanding queries

### 🏁 Finished · <work label> closed at <time>

- 🏁 <what closed>

<thread line>
```

**Position**, Short, for `mark only`, the other short phrases and any other change of state: no heading block, an optional Answer of a line or two, then the banner without F1, F4 and F5:

```text
<one or two plain lines saying what moved or where the work stands; only when there is some>

### <glyph state> · at <time the work entered this state>

🤖 <n> do · <n> defer · 👤 <n> do · <n> defer · ⛔ <n> blocked

- <glyph> do · <what> · <holder> · at <time>, or <glyph> defer · <what> · <holder> · <release>

<↪️ heading-for line; only when there is one>

<🤝 in <meeting> · with <names>; only while in a meeting>

<📍 reading on <where>; only while the owner reads off the session's rig>

<thread line>
```

**Update** and **Answer**, Minimal: the Answer, with no heading block, then the **one-line footer**. A timed update or wake line is one or two timestamped lines under the [cadence](standard-coordination.md#43-coordinator-responsiveness), above the footer:

```text
<the Answer, or one or two timestamped lines for an update>

Findings open: <n>, <TAG>, <TAG>.   (only while a finding is open)

<glyph state> · <thread line>
```

As `🤖 With worker · Kitteth (🪨 🔑 cairn.apex)`, `👤 With supervisor · Wayland (⚒️ 🔑 ki.cairn)`, or `🤖 With worker · 🧵 <work-id>` for a session with no role yet, each other state written as its banner heading writes it. While the owner reads anywhere but the session's rig, `📍 reading on <where>` stands between the two, as `👤 With supervisor · 📍 reading on phone · Wayland (⚒️ 🔑 ki.cairn)`. A quiet seat writes `💤 waiting for work` after the glyph state, and the account part follows it where the hook gives one, as `🤖 With worker · 💤 waiting for work · 💳 <account> · <thread line>`.

[Back to contents](#contents)

### 5.4 Banner examples

The examples [Banner detail](#42-banner-detail) refers to, each marked where a test reads it.

Opening a Summary:

<!-- ki-coordination:block heading-example -->

```markdown
# [KI › ways-of-working](/Users/me/cairn-store/work/ki/ki.ways-of-working/_index.md)

**Summary at 23:52 BST · last mark 22:34 BST**

---

## Summary
```

An apex opening a Bootstrap whose last mark was the day before:

```markdown
# [<Territory> › apex](<store>/work/<territory>/<territory>.apex/_index.md)

**Bootstrap at 09:13 BST · last mark yesterday 18:05 BST**

---

## Done
```

A host sync thread on sol, whose seat Hob Sol holds, sitting in one meeting while the owner reads on the phone, closes its banner with the mode lines:

```text
🤝 in cairn.apex.voice · with Kitteth

📍 reading on phone

Hob Sol (🏠 🔑 personal.rig.sol)
```

With worker, closing a Summary while runs are out:

<!-- ki-coordination:block with-worker-banner -->

```markdown
### 🤖 With worker · at 23:41 BST

🤖 7 do · 1 defer · 👤 1 do · 1 defer · ⛔ 1 blocked

🗺️ roadmap (ki) · 6 records · 4 open · 1 done awaiting prune · 1 idea

📦 package · changes 3 · open 2 · held none · meetings 0

- 🤖 do · work-model · run/work-model · at 23:20
- 🤖 do · tools-burndown fix · run/tools-burndown · at 23:05
- 🤖 do · Name the work routes · Kitteth · at 21:30
- 🤖 4 more in the change documents · Kitteth
- 🤖 defer · Bump rumdl to 0.3.5 · Kitteth · after Rumdl release (12)
- 👤 do · WORK-HOME · owner · at 22:58
- 👤 defer · WORK-ROUTES · owner · after Work model (20)
- ⛔ Name the store's owner · Kitteth · at 22:40

⚒️ 🔑 ki.ways-of-working
```

Handoff to supervisor, closing a Summary that sends the work to the owner:

<!-- ki-coordination:block handoff-banner -->

```markdown
### 🤖 → 👤 Handoff to supervisor · at 23:52 BST

🤖 0 do · 0 defer · 👤 2 do · 0 defer · ⛔ 0 blocked

🗺️ roadmap (ki-agent-backpack) · 6 records · 3 open · 2 done awaiting prune · 1 idea

📦 package · changes 3 · open 2 · held 1 record · meetings 1

- 👤 do · WORK-MODEL · owner · at 23:52
- 👤 do · WORK-HOME · owner · at 22:58

🤝 in cairn.wayfinder.designs · with Quire, Limner

⚒️ 🔑 ki.ways-of-working
```

With worker, a Position while draining towards a handoff after `drain`, with one run still finishing:

<!-- ki-coordination:block draining-banner -->

```markdown
### 🤖 With worker · at 23:41 BST

🤖 2 do · 0 defer · 👤 1 do · 0 defer · ⛔ 0 blocked

- 🤖 do · work-model · run/work-model · at 23:20
- 🤖 do · work-model step 3 · Kitteth · at 22:10
- 👤 do · WORK-HOME · owner · at 22:58

↪️ draining → 👤 Handoff to supervisor

⚒️ 🔑 ki.ways-of-working
```

A session at rest, waiting for a message, shows the work's own state, counts and items and the rest line among the mode lines:

<!-- ki-coordination:block rest-banner -->

```markdown
### 👤 With supervisor · at 23:58 GMT

🤖 0 do · 0 defer · 👤 1 do · 0 defer · ⛔ 0 blocked

- 👤 do · WORK-HOME · owner · at 22:58

💤 waiting for a message

⚒️ 🔑 ki.ways-of-working
```

A quiet seat, With worker with no work in hand, nothing running and nothing for the owner, shows the quiet-seat line instead, its counts at zero:

```markdown
### 🤖 With worker · at 23:58 GMT

🤖 0 do · 0 defer · 👤 0 do · 0 defer · ⛔ 0 blocked

💤 waiting for work

⚒️ 🔑 ki.ways-of-working
```

Finished, closing the Stop at [Finishing Project work](standard-mark.md#45-finishing-project-work):

```markdown
### 🏁 Finished · Ways of working closed at 18:00 BST

- 🏁 14 work items accepted, decisions landed, package pruned

⚒️ 🔑 ki.ways-of-working
```

Opening a run report:

```markdown
# [KI › ways-of-working](/Users/me/cairn-store/work/ki/ki.ways-of-working/_index.md) › migrate-phase1

**Run report at 20:40 BST · last mark 14:54 BST**

---

## Done
```

[Back to contents](#contents)
