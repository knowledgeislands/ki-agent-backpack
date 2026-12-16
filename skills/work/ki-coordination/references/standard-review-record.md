---
ki-document-type: standard@2026-12-08T21:44:40Z
ki-revised: 2026-12-11T01:30:32Z
ki-status: in force
---

# Coordinating-work standard: review record

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 The sidecar and the main file](#41-the-sidecar-and-the-main-file)
  - [4.2 Anchors that live outside the file](#42-anchors-that-live-outside-the-file)
  - [4.3 Deltas and what a viewer shows](#43-deltas-and-what-a-viewer-shows)
  - [4.4 A round: answering and applying](#44-a-round-answering-and-applying)
  - [4.5 Cutting a release](#45-cutting-a-release)
  - [4.6 Perspectives and analysis](#46-perspectives-and-analysis)
  - [4.7 Answers and what each one means](#47-answers-and-what-each-one-means)
  - [4.8 Finalising](#48-finalising)
  - [4.9 Agreements made before the record](#49-agreements-made-before-the-record)
  - [4.10 How the step-pass safeguards are met](#410-how-the-step-pass-safeguards-are-met)
  - [4.11 Domain profile (optional)](#411-domain-profile-optional)
  - [4.12 Reading the record: modes and toggles](#412-reading-the-record-modes-and-toggles)
  - [4.13 Review on any ordinary document](#413-review-on-any-ordinary-document)
- [5. Reference](#5-reference)
  - [5.1 Files and fields](#51-files-and-fields)
  - [5.2 Fingerprints](#52-fingerprints)
  - [5.3 The answers file](#53-the-answers-file)
  - [5.4 Test vectors and examples](#54-test-vectors-and-examples)
  - [5.5 Binding, transactions and layers](#55-binding-transactions-and-layers)

## 1. Introduction

A review record is a sidecar that sits beside any Markdown file and adds to it: what has been agreed, what is still proposed, and an analysis of each section from each perspective the review declares. It may be one file or a collection of files, and every part is optional and additive: each part you add enhances what a review-aware viewer shows, and each part you remove takes away only that layer. Delete the whole sidecar and what is left is the current document, exactly as it stands, with nothing to strip out. The record keeps the current state only; Git keeps every earlier state, so the record has no versioning of its own.

**The main file is ordinary Markdown.** Any viewer, GitHub, an editor or a Markdown previewer, must render it correctly with no knowledge of the record. A review-aware viewer, such as Compass or the Wayfinder, layers the record on top. Nothing that belongs to the review is written inside the main file, so everything the record needs to find its place in the file is kept in the record, outside it.

**How the rules run.** Section 4 follows one review from the record's shape to its end:

- [4.1](#41-the-sidecar-and-the-main-file) and [4.2](#42-anchors-that-live-outside-the-file) say where the record lives and how its entries find their place in the file without marking it.
- [4.3](#43-deltas-and-what-a-viewer-shows) says what a change, decision or fact needed (a delta) is and what a viewer shows for each state.
- [4.4](#44-a-round-answering-and-applying) takes a round: the owner's answers are committed first, checked against what the owner saw and then applied, each with a receipt a reader can replay.
- [4.5](#45-cutting-a-release) to [4.8](#48-finalising) cover cutting a release, the perspectives, what each answer means and when the owner may declare the document final.
- [4.9](#49-agreements-made-before-the-record) to [4.11](#411-domain-profile-optional) cover earlier agreements, how the step-pass safeguards are met and the optional domain profile.
- [4.12](#412-reading-the-record-modes-and-toggles) sets the review page a viewer draws for a document under review. It adds nothing to the data.

Section 5 holds the precise detail a builder or reader needs: fields, fingerprints, the answers file, test vectors and replay. The rules cite it by number.

This file is what the [step pass](standard-queries.md#432-step-pass) keeps as its record. It extends [the core](standard-coordination.md). The sources behind its rules are in [the sources file](sources.md). It holds nothing specific to legal papers, court forms or any one application; a domain declares its own perspectives and extras ([4.11](#411-domain-profile-optional)).

[Back to contents](#contents)

## 2. Scope

The sidecar record of one reviewed Markdown file: what it holds, how its entries find their place in the file without markers, how answers become accepted changes, how a release is cut and how a review is finalised.

### 2.1 In scope

- The sidecar's files and how they sit beside the main file.
- Anchors that locate a paragraph or passage from outside the file.
- Deltas, accepted or proposed, and how each is applied, blocked or cut.
- The perspectives a review declares and the analysis of each section for each, the analysis of every paragraph and of the passages in it, and the strength each carries.
- Suggestions and the advice that comes with them: the move, the confidence and each perspective's reading.
- Fingerprints, answer scopes, the rules that keep answers from meaning more than they say, finalisation and agreements made in a step pass.
- Test vectors that let two implementations check each other.

[Back to contents](#contents)

### 2.2 Out of scope

- How the owner is taken through a pass: [Step pass](standard-queries.md#432-step-pass).
- What any one kind of document or reader needs: a domain skill declares its perspectives and readings, for example `lgl-track-review`'s legal set in `tn-agent-backpack`.
- How a surface lays out a document that is not under review: layout, panes, colour and controls. The review page for a document under review is set in [4.12](#412-reading-the-record-modes-and-toggles), and the shared chrome, cards and tokens it uses are the [design system standard](../../../design/ki-design-system/references/standard-design-system.md)'s.
- Git itself. Versions, history and earlier states are Git's.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Main file** | The ordinary Markdown document under review. It holds the current text with every accepted change applied. **Standard:** this one, [4.1](#41-the-sidecar-and-the-main-file) |
| **Sidecar** | The folder beside the main file that holds the review record. **Standard:** this one, [4.1](#41-the-sidecar-and-the-main-file) |
| **Delta** | One change, decision or fact needed, kept as its own file in the sidecar. **Standard:** this one, [4.3](#43-deltas-and-what-a-viewer-shows) |
| **Accepted, proposed** | An accepted delta is before to now, shown green. A proposed delta is now to after, shown as a tracked change. **Standard:** this one, [4.3](#43-deltas-and-what-a-viewer-shows) |
| **Cut** | Releasing the document as a clean baseline by deleting the accepted deltas. **Standard:** this one, [4.5](#45-cutting-a-release) |
| **Perspective** | One named way of reading the document, declared by the review. **Standard:** this one, [4.6](#46-perspectives-and-analysis) |
| **Fingerprint** | A SHA-256 that identifies exact wording. It is not a version number. **Standard:** this one, [5.2](#52-fingerprints) |
| **Passage** | A few words or a sentence inside a paragraph that its analysis points at. **Standard:** this one, [4.6](#46-perspectives-and-analysis) |
| **Strength** | How well a passage stands as it is now: Strong, Sound or Weak. **Standard:** this one, [4.6](#46-perspectives-and-analysis) |
| **Advice** | What comes with a suggestion: its move, its confidence with the reasons, and each perspective's reading. It is not part of what the owner agrees to. **Standard:** this one, [4.6](#46-perspectives-and-analysis) |
| **Answer scope** | What one answers line means: accept, select, accept-paragraph, accept-rest, sign-off, change, comment, reopen, confirm-account, accept-unverified, withdraw, choose-set, cut or final. **Standard:** this one, [4.7](#47-answers-and-what-each-one-means) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part. Section 4 is written to be read; the reference for a builder or reader is section 5.

### 4.1 The sidecar and the main file

For a main file `<name>.md` the sidecar is the folder `<name>.review/` beside it. The main file's own format never changes. A domain may name another location, but the sidecar is always outside the main file.

- **The main file** holds the text as it now stands. Accepting a change edits it, as any edit does.
- **The sidecar** may hold an index, one file for each delta, the current analysis and the answers being given. Deleting the sidecar leaves exactly the current document.
- **Every part is optional and additive.** A sidecar holding only analyses is valid, and so is one holding only proposed deltas. Each part stands on its own, and removing one never breaks the main file or another part. Nothing in these rules requires every part to be present.
- **What a viewer shows when parts are missing.** Each part adds one thing, and a part that is missing is simply not shown. A viewer never reports the others as broken because of it.
  - With no sidecar it shows the document.
  - Add the deltas and it layers on the accepted changes in green and the proposed ones as tracked changes.
  - Add the analysis and it shows each section's assessment for each perspective beside the section.
  - Add the index and it also knows the sections, perspectives and which paragraphs are reviewed.
  - Add the answers and it shows what the owner has said.
- **Without the index** a delta locates its paragraph by its context span, which must occur once in the file, or by its section heading and position (`target.heading` and `target.n`), and an analysis carries its own perspective labels and section headings. A review with no index can be answered and applied but not finalised, because finalising needs the record of which paragraphs have been reviewed ([4.8](#48-finalising)).
- **The record is the current state only.** A round rewrites the sidecar's files in place. Earlier states, including answers and deltas already cut, are read from Git. The sidecar names no history of its own: no log of releases, no chain of earlier passes, no copies kept side by side.
- **Nothing is written into the main file** that is not part of the document. Where an earlier design needed a marker in the text, the sidecar locates the place instead ([4.2](#42-anchors-that-live-outside-the-file)).
- **Accepting is not approving.** Accepting a delta edits the working document. It is never approval to sign, send, file or release the document, each of which is its own decision.
- **Already decided by the owner, and not reopened here:** accepting edits the working document at once; a cut clears the accepted display but is not final approval and not permission to send or file; deleting the sidecar keeps the text and removes only the review layer.
- **Layers are independent.** Removing a layer turns off only the claims and actions that need what it held. It never turns an unresolved item into a resolved one, and never produces a certified final ([4.8](#48-finalising)). What each form needs to identify its document and bind its answers is in [5.5](#55-binding-transactions-and-layers).

[Back to contents](#contents)

### 4.2 Anchors that live outside the file

The sidecar finds its place in the main file without markers, using three things it keeps itself.

- **Sections and paragraphs.** The index lists the document's headings as sections (`S01`, `S02`, and so on, each with its heading text) and its paragraphs as `P001` and so on. A paragraph is a block of Markdown separated by blank lines, a list item counting as one. Each entry records its section, its position in the section and the fingerprint of its text. A paragraph's id is stable and never reused; its number follows the document and may change.
- **Finding a paragraph again.** If the main file is edited outside the review, a viewer matches each paragraph by the fingerprint first and then by its section and position. A paragraph it cannot match is shown as changed outside the review, and its deltas are not applied until the owner has seen it.
- **Passages.** A delta locates its words by paragraph id, its context span and the core range inside it ([5.1](#51-files-and-fields)). A context span that no longer occurs once in the file, or no longer reads as the owner saw it, is stale ([4.4](#44-a-round-answering-and-applying)). The core is found by its range inside the span, never by searching for its words. Position in the file alone never locates a passage.

[Back to contents](#contents)

### 4.3 Deltas and what a viewer shows

Every change the review knows of is a delta, its own file in the sidecar. A delta is one of three kinds: a **change** to some words, a **decision** between options, or a **fact** the document needs.

- **Accepted:** the delta has been applied. The main file holds the "now", and the delta records the "before" it replaced. A review-aware viewer finds the "now" with its context and shows it green, as settled text. If the "now" cannot be proved to be where the receipt put it, by its checked post-application anchor (the context span with the "after" words in it), the viewer shows the delta as unplaced or unverified and paints nothing green. It never attaches to the first match of the "after" words, and never paints later words green as though they were the original acceptance.
- **Proposed:** the main file still holds the "before". A viewer shows the "after" beside it as a tracked proposal.
- **Open:** a fact that is still needed. A viewer shows it as a gap beside the passage it concerns.
- **A missing fact delta says nothing.** In this standard it means only that this layer holds no fact record. It establishes nothing as unsupported, false, checked or verified, and the sidecar is not a complete inventory of evidence. A domain profile may require complete fact coverage and define an unsupported label, but only as an explicit profile rule with known coverage, never inferred from absence. A viewer shows missing information as missing and keeps the ordinary text.
- **Superseded:** an accepted delta of an alternative set that the owner has replaced by another set ([4.4](#44-a-round-answering-and-applying), step 10). It is history, shown as such, never green, and its original acceptance is kept as it was.
- **Blocked or withdrawn:** blocked is a delta that could not be applied, with its reason; withdrawn is one the owner deliberately dropped ([4.7](#47-answers-and-what-each-one-means)).
- **A paragraph's state is derived from its deltas, never chosen.**
  - With no delta it is as is.
  - With only accepted deltas it is changes agreed, a label that says only that those changes were agreed and claims nothing about the rest of the paragraph.
  - With only proposed ones it is proposed, and with an open fact it is open.
  - While accepted deltas sit beside proposed, open or blocked ones it is mixed, and a viewer shows each item in its own state.
  - One accepted delta never makes the whole paragraph agreed. A paragraph is called reviewed only when its current text has complete reviewed coverage ([5.5](#55-binding-transactions-and-layers)).
- **Every delta has two spans.** The context span is the stretch of text the change is read in, because a word is only right within its context. It has a start and an end and can be any size: a word, a phrase, a sentence, a paragraph or a section. The sizes are not named and get no special handling. The core change is the actual change inside that span, with its own start and end.
- **Accepting attests the whole context span as shown.** The span counts as reviewed, and nothing outside it does. A paragraph is fully reviewed only when its spans cover it, or through an accept-paragraph answer, or by being listed as unreviewed in the final answer ([4.8](#48-finalising)); the list is never bypassed.
- **Successive acceptances on one passage.** If one delta changes A to B and a later one changes B to C, the viewer shows the composed result: C in green, with the passage's chain A, B, C available. The first delta is shown as superseded by the second, never as broken. Each delta keeps its own receipt and still means exactly what its answer said. Two accepted deltas on different words of one paragraph are both shown green, each in its own place.
- **Alternatives for one point are one decision delta.** A viewer may call it a "Choose one" box: its options are the decision's options (A, B and so on, the recommended one first) and the owner picks one with `select`. This is the explicit set model already here, not a second one: independent points are separate deltas (a "Separate point"), and alternatives are never written as several change deltas over the same words. The document-wide alternative sets of [4.4](#44-a-round-answering-and-applying) step 10 are a different thing, a choice between two whole readings of the document.
- **Every proposal is its own delta.** A grouped choice is split. A delta may depend on another; its fingerprint then includes the other's, so a change to what it depends on makes every answer to it stale.

[Back to contents](#contents)

### 4.4 A round: answering and applying

A round shows the owner the proposed deltas, takes the owner's answers, and applies them. Acceptance is a durable transaction, so that an interruption can never leave an answer half done.

1. **Commit the answer first.** The owner's answers are committed in the answers file ([5.3](#53-the-answers-file)). Each line names the delta and its fingerprint, and the file names the Git commit and path the owner was shown. Before anything changes, the whole submitted answer unit is checked for conflicts ([4.7](#47-answers-and-what-each-one-means)); lines in a conflict apply nothing.
2. **Bind to what the owner saw.** An accept or select applies only if the whole context span still reads exactly as the owner saw it, and occurs once. If any word of the context span has changed, or it occurs more than once, the delta is stale: nothing is applied, it is marked blocked with the reason, and it goes back to the owner showing the original and the current text. An anchor is never repaired by position alone, and a core change that survives in changed surroundings is still stale.
3. **Each form of change has its own operation.** The core range is applied to the context span, found once in the file.
    - A replacement swaps the words in the range for the "after" words.
    - An insertion has an empty "before" and a range of zero width; the range marks the point, since the empty core has no words to find.
    - A deletion has an empty "after" and removes the words in the range.
    - A decision option that carries no text records the choice and edits nothing, and its receipt has a base equal to its result.
    - For a change delta the words in the range must equal "before".
    - For a decision the bound context and range are checked, the selected option and its fingerprint are validated, and that option's "after" is applied, a null "after" leaving the text unchanged.
4. **Apply as one write per review unit.**
    - The new main file, the deltas and the review status for the acceptances the owner made together in one review unit, such as a section or a set, are written together and committed together.
    - The unit is every effective accept or select line in the answers file whose delta was not yet resolved at the parent commit, an `accept-rest` line counting as the lines in its list, in list order; in a set replacement it is instead the steps of the plan.
    - Each ends the commit accepted with a receipt, or blocked with its reason; none is left over.
    - One commit may carry several acceptances; each keeps its own receipt inside it, so it stays attributable though it is not separately revertible.
    - No acceptance is left uncommitted at the end of a review unit or a session.
    - Per-change rollback is not a goal: rollback is per commit, through Git.
    - One writer works at a time, and the write is made only if the main file is still the one the plan was worked out against; otherwise the plan is made again.
    - **A bulk line is simulated first.** Before any member of an `accept-rest` line applies, the tool runs the whole expanded list, in list order, on a copy of the main file: each member's binding, context, set, "before" words and dependencies are checked against the copy as the earlier members left it, so chained contexts and dependency order are covered, and a dependency must already be resolved or be listed earlier. If any member fails, or one is listed twice, the whole line is ineffective ([4.7](#47-answers-and-what-each-one-means)): nothing is applied, no member is blocked, none gets a receipt, and each stays as it was.
5. **Leave a receipt.** The accepted delta records the answer's commit and line, the fingerprints of the main file before and after, and its `step`, its place in the commit's order. The receipt names the answer's commit, which comes first, so it never needs the hash of its own commit. Within one commit the acceptances are applied in `step` order, 1 upwards with no gap or repeat, each one's base being the previous one's result. A reader verifies a commit by replaying its receipts from the parent commit's actual main file ([5.5](#55-binding-transactions-and-layers)), never by trusting the recorded hashes alone.
6. **Recover after an interruption.** A committed effective answer whose delta shows neither a receipt nor a block is pending. An `accept-rest` line is pending as a whole: when any of its `accept` or `select` members lacks a receipt, none of them is trusted, and the next run repeats the simulation of step 4 and then applies every member or none. If the text has changed so that the simulation fails, the line becomes ineffective and nothing is applied. A line with receipts for only some members is `bulk-partial`: its members are shown unverified and nothing is painted green. Any later run finishes it from step 2, whole or not at all. Every answer therefore ends either unapplied and blocked with a reason, or applied with a verifiable receipt; pending is only a passing state and never counts as resolved.
7. **Applied stays applied.** A later line, conflicting or not, never undoes an applied answer. Reversing it is an explicit new operation: a new proposal that puts the earlier words back, accepted in its own round.
8. **A change answer** puts the owner's exact words in as a new proposal, which comes back for the owner's yes; the delta stays unresolved. A comment keeps the delta unresolved and is kept verbatim. A proposed delta whose words another accepted delta has just changed is stale in the same way.
9. **Dependants go stale.** A delta that depends on one that was accepted, replaced or re-proposed has a new fingerprint, so an answer given to its earlier wording no longer applies. It is shown as stale, with the original quotation, and never silently applied or dropped.
10. **Alternative sets are gated, and switching is an explicit replace.** Each delta names its set in its own `set` field; the mapping is never inferred from position, id suffixes or a view filter, and a delta with no `set` belongs to the common document. The set choice is committed before any change belonging to that set is applied; until then such a change is held, and a change from any other set is rejected. The `set` field is in the delta's fingerprint, so an answer is bound to the set the owner was shown. Switching later is a set replacement, a transaction of its own:
    - **The plan.** The tool builds a replacement plan from the current file and shows it to the owner. It lists, in order, each accepted delta of the old set to be reverted, with its attested span as the file now reads it and the "before" words to be restored, then each change of the new set to be applied, with its words and span. The plan has its own fingerprint, over the document, the set replaced, the set chosen, the main file's fingerprint and the ordered steps, each a revert or an apply of one delta ([5.2](#52-fingerprints)). For a decision, each step names the chosen option and its fingerprint, shown to the owner in the plan; for any other delta it names none. The recommended option is never assumed.
    - **The answer.** `doc choose-set` with `replaces` (the old set) and `plan_fp`. It accepts exactly the new set's changes the plan lists, and nothing else; for a decision it attests the option the plan names. A plan step for a decision with no chosen option is rejected, and that decision stays unresolved until the owner answers it in its own scope.
    - **Applicability.** At commit time the file must still hash to the plan's `base`; every revert's span must be placed and still read as attested; and each applied change's context must occur once, and hash to its `bind.context_fp`, once the reverts before it are made. Otherwise nothing is applied and the plan goes back to the owner with the current text.
    - **The receipts.** One commit, steps in plan order: first the reverts, newest acceptance first, each restoring the original core substring over its span's core range. That substring is taken from the bound context, so a decision, whose `before` is null, is reverted as exactly as a change; a decision whose selected option has no text edits nothing, keeps its original range and has a revert with base equal to result; then the applies. A revert is recorded on the old delta as `superseded`; its `accepted_by` and `applied` stay as they were. The new deltas get ordinary receipts naming the `choose-set` line.
    - **Going back.** A superseded delta is never accepted again, and its record is never rewritten. Returning to the old set needs a fresh proposal of its changes, under new ids, accepted through a new replacement. The reader finds each replacement's receipts by the `applied` and `superseded` records written in that commit, never by the first commit in which a delta was accepted.
    - **A bulk line beside a replacement.** An `accept-rest` line in the same answer unit as a `choose-set` with `replaces` is not applied in the plan's commit, and it is not dropped: it stays pending, shown as `awaiting-replacement`, and is simulated afresh against the file the replacement produced. An item that belongs to the replaced set, or that the plan already applied, fails that simulation and makes the whole line ineffective; the plan's steps are never changed by it. A reader finds receipts for bulk items in the plan's commit invalid.
    - **What is kept.** Only the plan's spans change. Common changes and any later edit outside those spans stay byte for byte. Restoring an old whole-file version is not allowed. The earlier wording stays in Git, and the two readings are never combined.
11. **The analysis is redone** on the new text ([4.6](#46-perspectives-and-analysis)), and the answers file starts again for the next round. A unit the owner reopened ([4.7](#47-answers-and-what-each-one-means)) is assessed again in this step, and the tool clears its `reopened` mark in the commit that records the new analysis.

[Back to contents](#contents)

### 4.5 Cutting a release

A cut releases the document as a new clean baseline. The owner asks for it with the cut answer on the document. A cut may be asked for at any time, and it is natural once every delta in a round is resolved. A cut clears the accepted display. It is not final approval and not permission to send or file.

- **A cut has positive provenance in Git.**
  - The cut commit carries one trailer line, exactly `Review-Cut: <doc> <commit>:<line>`, where `<doc>` is the document id (the main file path where there is no index) and `<commit>:<line>` is the commit and line of the owner's cut answer.
  - A reader validates it: the answer must exist there, be a cut on that document and be effective, and the files the commit deleted must be exactly accepted or superseded delta files of that document. A trailer alone does not prove authorisation.
  - A reader never infers a cut from accepted delta files being gone, which may be a manual deletion or the removal of a layer; without a valid trailer it shows the clean document and does not call the event a cut.
- **A cut deletes the accepted and superseded delta files.** The green marks go, the main file is the clean baseline, and Git keeps what was removed: the commit before the cut holds every accepted delta and its answers.
- **Nothing unresolved is cut.** A delta that is proposed, open or blocked stays. So does a fact that the owner has confirmed but that is not verified, a contested fact, and any fact carrying an accept-unverified waiver, until it is settled. An accepted delta whose accepting answer cannot be found at the recorded commit is also kept, because deleting it would delete the evidence. A cut that would delete any such delta is refused with the reason.
- **A cut never orphans a dependant.** A retained delta that depends on an accepted prerequisite keeps its dependency entry and gains a reference to the commit that holds the prerequisite, with the prerequisite's fingerprint, so the binding stays verifiable in Git. The dependency is never dropped, and one that cannot be verified is never treated as resolved. The same holds for facts, waivers and analysis references that pointed at something an optional part held.
- **Proposed deltas carry forward, re-based on the new text.** Each keeps its id; its "before" is checked against the clean text and, if it no longer matches, it is blocked and returned to the owner. A carried delta's earlier confirmation or waiver is kept only while its fingerprint is unchanged.
- **The whole document is analysed again** from the clean baseline, every section against every declared perspective, so that the evaluation takes everything into account.
- **The record of which paragraphs the owner has reviewed survives a cut** ([4.8](#48-finalising)); it is not history.
- **One commit** makes the cut, so that Git shows the release.

[Back to contents](#contents)

### 4.6 Perspectives and analysis

A review declares the perspectives it reads the document from, so that each section is seen from each of them. This standard fixes none: a domain skill or the review itself names them.

- **Declared in the index** as `perspectives: [{id, label}, ...]`, in the order shown, labels unique. A domain skill may declare a named set and a review copy its entries; the copy in the index is the one that applies. Examples: a change record read by the owner, the maintainer and the user; a proposal read by the client, delivery and finance; a design read by one independent reader.
- **One assessment per perspective per section,** in the declared order, in `analysis.md`. Changing the declared perspectives is an edit to the index; Git has the earlier set, and an analysis that does not carry exactly the declared labels is out of date.
- **Current or out of date.** For each section the analysis names the fingerprints of the paragraphs it was written on. It is current for a section only if those equal the paragraphs now, its status is exactly `complete`, it has one bullet for each declared perspective and no other, and it is well-formed; at `review: 4` also every paragraph of the section that is not exempt has an entry whose fingerprint equals the paragraph now and whose passages each occur once in it. A `partial` analysis is shown as partial. A malformed or missing one is shown as pending with its reason, and `current` is never a status in the file. An out-of-date analysis stays visibly out of date until it is redone.

**Three levels, and every paragraph.** The analysis runs from the section to the paragraph to the passage, and each level frames the next.

- **Section.** The assessment for each declared perspective, as above. It is the frame its paragraphs are read in.
- **Paragraph.** Mandatory for every paragraph, headings aside. A paragraph that is only an identifier, such as a case number, may be marked exempt with that reason. The entry holds the paragraph's strength as it stands, the confidence in it, the deciding reason, and what would change it. It describes the paragraph as it stands and nothing else: what to do about it is a suggestion.
- **Passage.** A few words or a sentence inside the paragraph that matter, each with its own strength, confidence and note. Only passages that matter are marked; plain text stays plain. A passage is located by its context span and core range inside the paragraph, as a delta is ([5.1](#51-files-and-fields)), and is numbered from 1 within the paragraph.
- **Nothing is worked out from another level.** A unit's strength is its own judgement. A viewer never derives a paragraph's strength from its passages, or a section's from its paragraphs.
- **The analysis part stays optional.** A sidecar with no analysis is valid ([4.1](#41-the-sidecar-and-the-main-file)). At `review: 4`, an analysis that claims `complete` leaves no paragraph out, so a paragraph with no entry makes it `partial` and the viewer shows that paragraph as awaiting analysis.
- **Older records keep the older rule.** At `review: 3` completeness is by section only: one bullet for each declared perspective, and no paragraph rule. A pinned filing at `review: 2`, in the pass-based format of the standard at backpack 35f0e8222, is outside this standard: it stays on its pinned reader and answer format (pass, pass revision and baseline in its header), and nothing here rewrites it, upgrades it or exports a new scope into it.

**Strength.** Each unit has one of three current strengths.

- **Strong:** hard for the other side to answer, so likely to be accepted.
- **Sound:** a good argument that can still be answered.
- **Weak:** exposed, and likely to be challenged.

A viewer shows it as a word, a mark and a number together, for example "Sound ◐ 2", where the number is the passage's own number, so that the mark and the note can be matched. Colour may be added, but never carries the strength alone. The set is closed: a review does not add strengths.

**Suggestions and their advice.** A suggestion is a change or decision delta ([4.3](#43-deltas-and-what-a-viewer-shows)). It carries advice, kept beside its wording and outside its fingerprint ([5.2](#52-fingerprints)), because the owner agrees to wording and not to advice. The advice holds three things.

- **A move,** from one strength to another, which never goes backward. The `to` strength is the same as or above the `from` strength, so a suggestion may leave a passage in its band while it improves it, as when it makes a Strong passage stronger. A move to a lower strength is malformed and is not offered. This governs new advice only: every pass-1 decision keeps its original record, even one that moved backward, and is never hidden or rewritten.
- **A confidence** (high, medium or low) with the reasons for it.
- **A reading from each declared perspective,** in the declared order: Fine, Note or Risk, with High, Medium or Low confidence, and optionally a sentence. There is no Avoid verdict and no suggestion that tells the owner to leave a passage alone. A risk from outside the document is shown on the text, as a Weak passage with its note.

**Every weak passage gets a neutralising suggestion.** A change, or a decision option, whose advice names the passage and moves it from Weak, by rewording or restructuring only and adding no new fact. If neutralising it would need a fact the document lacks, the suggestion is not neutralising: the fact is its own fact delta ([4.3](#43-deltas-and-what-a-viewer-shows)) that the suggestion depends on. A weak passage with no such suggestion is shown as weak with no suggestion, and keeps the analysis from being `complete`.

**Advice is current only when everything it names still holds.** Advice is current only while all of these are true.

- Its `fp` equals the delta's fingerprint now.
- It has exactly one anchor. A passage suggestion's `passage` names an analysed passage whose fingerprint ([5.2](#52-fingerprints)), which includes the paragraph's own fingerprint and the passage's exact context and range, equals the recomputed one, and the passage's strength equals the move's `from`. A paragraph suggestion, one not tied to a highlighted passage, has `passage` null and a `paragraph` anchor whose `fp` equals the paragraph's fingerprint now, and the paragraph's analysed strength equals the move's `from`. Advice with neither anchor, or both, is unanchored and shown as such, never as current.
- No move goes backward, as above, and a decision's entries name each option letter once.
- A decision's advice has exactly one entry for each option letter, and no other.
- Each entry has exactly one reading for each declared perspective, in the declared order, and none for another.

Advice that fails any of these is shown as missing or mismatched, with the reason, and is never silently dropped or repaired. The delta can still be answered, and changing or refreshing advice never makes an earlier answer stale, since an answer binds the wording and the advice is outside the fingerprint.

[Back to contents](#contents)

### 4.7 Answers and what each one means

The owner answers each delta, paragraph or section on its own. Each answer says only what its scope says.

- **accept** accepts one change delta as shown. **select** chooses one option of a decision delta, by letter and the option's own fingerprint, never inferred from which option was recommended.
- **accept-paragraph** accepts one paragraph as it stands, and is valid only where no proposed, open or blocked delta is anchored in it. It marks the whole paragraph reviewed. Accepting a delta marks only that delta's context span.
- **withdraw** is the owner's deliberate, explicit act of dropping one delta of any kind. It is once-only on that delta, and conflicts with a resolution of it. A withdrawn change or decision is neither applied nor counted and is listed by name in the final answer; a withdrawn required fact still blocks ([4.8](#48-finalising)). A delta that merely disappears is never a withdrawal.
- **accept-rest** is the one explicit "I have read it: accept everything I have not changed or commented on". It sits on `doc` and carries `items`, the ordinary answer lines it stands for (`accept` for change deltas, `select` for decisions with the option and its fingerprint named, and `accept-paragraph` for paragraphs), and `excluded`, the units it leaves out.
  - **The list is explicit and never inferred.** The tool builds it at the moment the owner answers and shows both lists in full. A unit not in `items` is not accepted. A decision is in `items` only with the option the owner was shown, which may be the recommended one, because the recommended option is never assumed.
  - **What is left out is worked out from the whole answers file, never from the order of its lines.** A unit is left out if it, or anything it affects or is affected by, has been changed, commented on, reopened, withdrawn or answered on its own. A delta affects its own target, every paragraph its context span touches (all of them for a span over several paragraphs) and their section. So a delta is left out when: it has such a line itself; a `change`, a `reopen` or a whole-paragraph `comment` is on any paragraph its span touches; a `comment`'s selected words (the core of its `at`) overlap its context span by even one character; or a reopen is pending on it, on such a paragraph or on their section. A paragraph is left out of `accept-paragraph` when it has any `change`, `comment` (whole or on any selected words), `reopen` or pending reopen. A comment on selected words that does not overlap a delta's span leaves out the paragraph but not that delta, because that delta has not been commented on; this is the literal reading of "everything I have not changed or commented on". Facts, blocked or stale deltas and deltas of a set that is not chosen are always left out.
  - **Nothing is dropped silently.** `excluded` names every unresolved change, decision, fact and unreviewed paragraph that is not in `items`, each as `{key, fp, why}` with `why` one of `own-line`, `commented`, `overlapping-comment`, `reopened`, `open-deltas` (a paragraph that holds proposed, open or blocked deltas, so cannot be accepted whole), `fact`, `blocked`, `stale` or `other-set`. The tool shows the owner these before the answer is given. A reader recomputes both lists from the answers file and the record; an item that should have been left out, or a unit in neither list, makes the line ineffective with `bulk-list-mismatch`.
  - **Each item is judged on its own,** as if written alone, against the record as it stands before the line. So a paragraph holding a proposed delta cannot be listed for `accept-paragraph`, though that delta can be listed for `accept`.
  - **All or nothing, after a simulation.** The whole expanded list is simulated in list order before anything applies ([4.4](#44-a-round-answering-and-applying), step 4). A duplicate item, or a member that fails, makes the whole line ineffective, with the reason and the first failing key shown, and no member is applied, blocked or given a receipt. It never chooses a set, cuts or declares final.
  - **The receipts and blocks expected.** An effective line leaves one receipt for each `accept` and `select` item, in list order, each naming this line, with the unit's `step` values contiguous; each `accept-paragraph` item sets `reviewed` and has no receipt; no member is blocked. An ineffective line leaves no receipt and no block. Any other state is `bulk-partial` or pending ([4.4](#44-a-round-answering-and-applying), step 6).
  - **Beside a set replacement** the line waits and is simulated again after the replacement ([4.4](#44-a-round-answering-and-applying), step 10).
- **sign-off** closes one section. It is valid only when every paragraph of the section is reviewed ([4.8](#48-finalising)) at its current fingerprint, no delta anchored in the section is proposed, open or blocked, and no reopen is pending in it. It resolves nothing and marks nothing reviewed: it records that the owner has finished the section as it stands, at the section's fingerprint, and it stops counting the moment any paragraph in the section changes.
- **reopen** asks for what is already answered, or merely read, to be assessed again. It can sit on any delta, paragraph or section. It undoes nothing that was applied ([4.4](#44-a-round-answering-and-applying), step 7), but it invalidates what attested the unit, and does so durably.
  - **When it is applied,** in the unit commit like any answer, the tool sets `reopened` on the target and, in the same commit, clears what attested it. For a paragraph: its `reviewed` becomes null, its section's `signed_off` becomes null, and its `reattest` is set. For a section: its `signed_off` becomes null, and the `reviewed` of every paragraph in it becomes null with `reattest` set on each. For a delta: the `reviewed` of every paragraph its context span touches becomes null and so does their section's `signed_off`; `reattest` is not set, because the delta's own acceptance is what is being assessed again.
  - **Reopen takes precedence over coverage.** While `reopened` is set on a section, a paragraph or a delta, no accepted delta's span under it covers anything and the final answer is refused with the reason `reopened`.
  - **Reassessment clears only the `reopened` mark.** Assessing the unit again ([4.4](#44-a-round-answering-and-applying), step 11) clears `reopened`, and nothing else. A cleared `reviewed` or `signed_off` stays null, and `reattest` stays set, so reassessment that leaves the text identical does not bring the old acceptance back, whether it was a paragraph answer or the span of an accepted delta that covered the paragraph.
  - **The re-attestation barrier.** While a paragraph's `reattest` is set, the spans of accepted deltas cover nothing in it, and it is not reviewed. Only a fresh owner answer on that paragraph removes the barrier: `accept-paragraph`, alone or as an item of `accept-rest`, or the paragraph's entry in the final answer's `unreviewed` list. A section is signed off again only by a fresh `sign-off`, which itself needs every paragraph reviewed.
  - **An accepted delta that was itself reopened is different.** Its acceptance was never cleared, so once it has been reassessed it counts again, unless its paragraph still has `reattest` set. That does not restore any paragraph or section answer.
- **comment** is the owner's note on a delta, a paragraph or a section. On a paragraph it may carry `at`, the selected words it is about, located by context span and core range inside the paragraph as a delta's target is ([5.1](#51-files-and-fields)). Feedback on selected words and feedback on a whole paragraph are both comments. Either keeps the paragraph, and any delta overlapping the selected words, out of an `accept-rest` line.
- **change** and **comment** resolve nothing. A change with no text, or only whitespace, is not an answer and is ignored and reported. The owner's exact words are kept. A comment whose `at` no longer matches the paragraph is shown as not applicable to the current text, with the original quotation, and is never dropped.
- **confirm-account** records that a fact is the owner's own account. It is never evidence that the fact is true, and a generic agree never settles a fact.
- **accept-unverified** is a separate, explicit waiver for one fact, bound to its fingerprint.
  - It is neither a resolution nor a check of evidence.
  - It cannot supply a missing confirm-account, satisfy a prerequisite, waive a withdrawn required premise, choose a set, declare the document final or cut it.
  - Its control names the premise and says that proceeding leaves it unverified.
  - This defines how the waiver is recorded; whether a domain lets such a premise go final is the owner's policy choice, not answered here.
- **choose-set** selects one alternative set. With `replaces` and `plan_fp` it is a set replacement ([4.4](#44-a-round-answering-and-applying), step 10), which also accepts the changes of the plan. **cut** asks for a cut and **final** declares the document final. The final answer has its own conditions in [4.8](#48-finalising).
- **Which answers go together.** `comment` is the only repeatable scope. Every other scope is once-only on its target, and `change` is among them though it resolves nothing. These are all conflicts:
  - a second line with the same target and once-only scope;
  - a `select` of one option beside another;
  - a resolution beside a `change` on the same target;
  - a `reopen` beside a resolution, a `sign-off` or a `change` on the same target;
  - an `accept-rest` item that should have been left out as above, whatever the order of the lines, or one listed twice, each item counting as a line of its own scope on its target;
  - a `cut` beside a `final`.

**In a conflict** every line is ineffective, none enters the resolved set or permits final, the target stays unresolved and the reason is shown. There is no first-wins, last-wins or order rule. Ineffective is not deleted: the owner's words stay in the record, and a `change` in a conflict is returned to the owner.

- **The control says what is accepted.** A control names its target in its label, for example "Agree: this wording" or "Agree: select option b", and the label and the line record the same scope. A viewer's Agree is `accept` on a change, `select` on a Choose one, and `accept-paragraph` on a paragraph.
- **Silence is never acceptance.** A unit with no effective line is not accepted, not reviewed and not signed off. Only two answers accept anything the owner did not answer one by one, `accept-rest` and the final answer's `unreviewed` list, and each names every unit by key and fingerprint.

**What each answer attests.** Each says this much and no more.

| Answer | It attests | It does not |
| --- | --- | --- |
| `accept` | The whole context span of that delta, as shown, is right. The span counts as reviewed; the paragraph is "changes agreed" at most. | Anything outside the span. |
| `select` | The same for one chosen option, named by letter and fingerprint. | The recommended option, unless it is the one named. |
| `accept-paragraph` | The paragraph as it stands is right, and is reviewed. | The advice or analysis about it. |
| `accept-rest` | Each listed item exactly as its own line would, with the receipt naming this line, and that the owner saw what was left out. | Anything not listed, any fact, any set choice, cut or final. |
| `sign-off` | The section is finished as it stands, at its fingerprint. | Any acceptance; it adds no coverage. |
| `change`, `comment` | What the owner said, kept verbatim. | A resolution of anything. |
| `reopen` | The owner wants the unit assessed again, and what attested it no longer stands. | A reversal; applied stays applied. |

Receipts, per-unit commits and the "changes agreed" label keep their meaning: an item of an `accept-rest` line is applied in the same unit commit as the other acceptances, with its own receipt naming the line, and attests only what its own scope would.

[Back to contents](#contents)

### 4.8 Finalising

The owner declares the document final with the `final` answer. It is valid only when the following hold.

- **Every applicable delta is resolved.** A change delta is resolved when it is accepted; a decision when an option is selected and applied; a fact when it is verified, or the owner has confirmed it and, where it blocks, waived it. Applicable means common to the document or in the one alternative set the owner chose with `choose-set` and repeated in `final`; the other set's deltas are neither counted nor applied.
- **One exception.** A fact whose premise is only supporting may stay unresolved. The final record lists each such fact by name.
- **A deleted delta never counts as resolved.** A delta that was in the record and is missing, without a cut or a withdraw answer to account for it, is reported as missing and blocks the final answer, as does a fact file deleted while unresolved. Without an index the record cannot be certified final at all ([4.1](#41-the-sidecar-and-the-main-file)).
- **A delta counts only if what it depends on counts.** This is checked recursively for every delta, whatever way it was resolved. A missing dependency, an unresolved one or a cycle makes the delta ineligible, with the reason shown, however valid its own answer.
- **Facts.**
  - A required premise found withdrawn always blocks. A verified one never does.
  - One that is owner-confirmed only or contested blocks until the owner has also recorded the `accept-unverified` waiver, and then goes final listed by name with its state.
  - A domain makes contested a flag rather than a block by declaring `fact_policy: {contested: flag}` in the index; the default is to block.
- **Every paragraph is reviewed.**
  - A paragraph is reviewed when the owner has accepted it as it stands with an accept-paragraph answer, alone or as an item of `accept-rest`, and the review's record of that matches the paragraph's text now. Accepting a delta covers only its own context span.
  - The `final` answer lists every remaining unreviewed paragraph explicitly, with its text and count, under the words "this accepts these paragraphs as they stand, unreviewed".
  - The list is never filled in silently, and a paragraph that changed since the list was made is not covered: `final` is then invalid with the reason `unreviewed-paragraph`.
- **No reopen is pending, and no paragraph awaits re-attestation.** A delta, paragraph or section the owner reopened and that has not been assessed again makes `final` invalid with the reason `reopened`. A paragraph with `reattest` set is not reviewed, whatever spans cover it, so it is listed or answered afresh ([4.7](#47-answers-and-what-each-one-means)).
- **Sign-off is not needed and does not stand in.** `final` is judged on the rules above; a section's sign-off adds no coverage to it.
- **Counts of answers never decide it.** Only the above does. A response is not a resolution.

Final means the working document is agreed. The owner is shown the clean main file and the accepted deltas before any separate approval to sign, send or file.

[Back to contents](#contents)

### 4.9 Agreements made before the record

Agreements the owner gave in a step pass before the record existed are brought in as accepted deltas, and counted only if they can be shown to say what the record says.

- A mapped delta records where the agreement was given: the file, the commit, the answer line and the passage, and what it accepted: the delta and, for a decision, the option.
- A reader counts it only if the file at that commit holds that line, the line is an accepting answer scoped to exactly that delta, that option and that passage, and the wording fingerprint of the accepted passage equals that of the delta's wording now.
- Anything else fails closed: a question, a comment, a refusal, a deferral or any ambiguous answer, a different delta or option, or wording that differs. The delta stays proposed, shown as "Agreed earlier, not checked", and needs an answer in a round to count.
- This applies to change and decision deltas only. An old generic agree never settles a fact and never creates a waiver.
- The wording fingerprint is of the whole reading of the paragraph after the change, so the same added words put in a different place do not match, a re-analysis that leaves the reading alone does, and a change to the selected option, and no other, breaks a selection's match.

[Back to contents](#contents)

### 4.10 How the step-pass safeguards are met

| Step-pass safeguard | How this record meets it |
| --- | --- |
| A response is not a resolution | Comments, changes with text, empty changes and unanswered sub-choices leave a delta unresolved; finalisation counts resolved deltas only. |
| Answers are revision-bound | Every answer names the Git commit and path the owner saw and the fingerprint of the delta or paragraph; it applies to that wording and no other. |
| Panes are logical | The record is a set of files with no layout. Contents, document and call-outs are views of the same deltas, answers and analyses. |
| The document between rounds is a candidate | The main file is the working document, not a filed or signed one. Analysis out of date stays visibly so, and a stale dependant is shown stale. |
| Silence is not acceptance | A unit with no effective line stays unaccepted. `accept-rest` and the final answer's list each name every unit by key and fingerprint, and a bulk line is all or nothing. |
| Consent is narrow | An answer resolves one delta at one fingerprint; accepting edits the working document and never approves signing, sending, filing or release. |
| Conflict-aware application | Applying checks the paragraph, quotation and context the owner saw, stops and returns the delta if they differ, and never forces it. |
| Durable transaction | The answers are committed first; the main file, deltas and status for one review unit are written as one commit, each acceptance with its own receipt, and an interrupted apply is finished or blocked on the next run. |
| Settled text reopens | A delta whose wording or dependency changes gets a new fingerprint and needs a new answer. |
| The owner's account is not evidence | `confirm-account` is distinct from verification, and the waiver is distinct from both. |
| The owner chooses sets | `choose-set` is repeated in `final`. |
| Verbatim owner words | Change and comment text is a JSON string kept losslessly. |
| Durable record | Everything is a file in the sidecar, and Git keeps every earlier state. |

[Back to contents](#contents)

### 4.11 Domain profile (optional)

A domain skill may add a profile. It adds to the core and never changes it; a record without one is complete.

- **Perspectives** the domain declares ([4.6](#46-perspectives-and-analysis)).
- **Form lines:** `form`, `part` and `sheet` fields on a section in the index, naming the part of a form it fills.
- **Facts:** the evidence a fact delta rests on, and the ladder of checks an extract carries (`extracted`, `checked`, `corroborated`, `contested`, `withdrawn`), `checked` and `corroborated` counting as verified. The link from words to evidence lives in the fact delta's `basis`, never in the main file.
- **`fact_policy`** in the index ([4.8](#48-finalising)).
- **Vectors** of its own, as different inputs with their own expected values and not as competing values for these.

[Back to contents](#contents)

### 4.12 Reading the record: modes and toggles

Every document actively under review is drawn on the review page these rules set: once its owner has chosen review ([reading and review](../../../keystone/ki-authoring/references/standard-reading-review.md#42-reading-and-review-are-two-modes)), a review-aware viewer shows it this way. A document only being read is not, and its layout is not set here. Nothing here changes a file, a fingerprint or what an answer means.

Two priorities lead, and a page that fails either fails conformance whatever its facts, answers or top-bar extras:

1. **Strength highlighting.** Strong, Sound and Weak marks are legible and contrast with each other and the text in both Reading and Reviewing, and every mark carries the same strength class for the same strength.
2. **Analysis beside each section and paragraph.** Every analysed paragraph shows a visible explanation of why it has its strength and what would change it.

The rest of the page:

- **Two layouts, Reading and Reviewing.** Both are layouts of the active review page, not the reading mode of [reading and review](../../../keystone/ki-authoring/references/standard-reading-review.md#42-reading-and-review-are-two-modes), in which an ordinary document is read as written with no review layer. Reading is the continuous document, with each paragraph's analysis in a margin beside it. Reviewing sets three columns aligned by paragraph, Document at 40 per cent of the width and Suggestions and Analysis at 30 each, with one row for each paragraph and a heading row for each section. Each column has its own Expand all and Collapse all, and nothing folds by itself as the reader scrolls. Switching layout never discards sidecar data.
- **Four View checkboxes,** Suggestions, Analysis, Highlights and Facts, all on when the page opens, in both layouts. Facts sits under Highlights as its own checkbox, with no separate bar button. With all four off the page is plain: the document and nothing else, the same as with no sidecar.
- **Anchors.** Every point is bound to an exact verbatim anchor that is unique within its paragraph. The anchor format's owner is `tn-principal` at commit `aa5d5f84`, `plan/review/points-schema.md`, its closing Anchor overlay section. Where a point's own quote does not locate it uniquely, an overlay file, `plan/review/<doc>/proposed/round-<n>.anchors.json`, holds an exact quote that occurs once within its block reference, the points file's ids, a map of paragraphs and explicit not-anchored and not-mapped gaps. A point made explicitly on a whole paragraph has only a visual marker on the paragraph's first sentence, and is never bound as an answer to the whole paragraph.
- **Unsupported gaps.** The page requires a whole-paragraph marker, and for each anchor one badge, one title and one one-line hover summary, the same in both layouts. Version 1 of the anchor format has no whole-paragraph scope field and no data-defined badge, title or hover summary; both are planned additions with no committed adapter, and this standard adds no fields for them. Until the format supports them they are gaps, shown as such, and no page can claim to conform on them; a viewer may meanwhile derive the hover summary from the point and the paragraph's strength map.
- **Highlights.** Every passage carries a strength, and each paragraph a map of its passages. A highlighted passage carries a tint and a solid border. Its strength is shown as a word, a mark and a number, Strong, Sound or Weak, never by colour alone ([4.6](#46-perspectives-and-analysis)). An arrow in a chip marks a passage with a suggestion that would improve it.
- **Facts** stand level with highlights. A fact anchor is underlined in the text. A fact is an amount, an item of evidence, a rule or a date, and its panel shows what it rests on: for an amount, its derivation and source document; for an item of evidence, its document, date, page and a short extract; for a cited rule, its plain title and its exact official wording, taken from the source and never composed, though an unverified rule may lack its official text or address and is then shown without them; for a date, its source. Each fact shows its source, its binding and one certainty: verified, derived, `kris-account`, untraced or unverified as the format writes them. The page shows `kris-account`, an account the owner gave, as owner account; the file keeps the value as it is. This certainty is for display only: it is not the check ladder of [4.11](#411-domain-profile-optional), it verifies no evidence, and it changes no delta or answer and waives no finalisation guard ([4.7](#47-answers-and-what-each-one-means), [4.8](#48-finalising)).
- **The fact file** is in the owning profile's format, `contracts/schemas/facts-round.v1.schema.json` in `tn-principal` at commit `b2fd442b`. One file serves each document and round, at `plan/review/<doc>/proposed/facts-round-<n>.json`, or as `<draft name>.facts.json` beside a draft with no review folder. The domain constraints that format holds stay the profile's ([4.11](#411-domain-profile-optional)); this standard defines no schema of its own for facts.
- **Hover.** The shared [hover card](../../../design/ki-design-system/references/standard-design-system.md#454-hover-cards) is used for every hover on the page: strength badges, passage marks, fact anchors and bar controls.
- **Click.** In Reading a click on a highlighted passage opens its suggestions in a popover over the text, built from Atrium's layer tokens in the [token source](../../../design/ki-design-system/references/standard-design-system.md#42-the-token-source). In Reviewing it shows and moves to that passage's row in the Suggestions column. A click on a fact anchor opens its fact panel. Hover and click each have a keyboard equivalent; the popover and the panel close with Escape or a click outside them, and focus returns to the passage or anchor.
- **Top bar.** The page keeps the [page chrome](../../../design/ki-design-system/references/standard-design-system.md#451-page-chrome): its actions sit in the title and action bank, and the layout, the View checkboxes and the rest of the view state sit in the separate view-controls bar beneath it. No header design beyond that contract is set here.
- **Perspectives** shown are the ones the review declares; a domain's stay owned by its profile ([4.11](#411-domain-profile-optional)).
- **As it stands, and as it would read.** The first is the main file as it is, with accepted changes marked. The second is a clean preview: the accepted changes as they are, and every change not yet answered applied, a decision with its recommended option. One quiet line says how many recommended changes are applied that the owner has not agreed. The preview is never an answer. It agrees nothing, attests nothing and is never presented as the main file; it does not make the recommended option the owner's choice.
- **Advice that does not fit is shown as such.** Advice that is unanchored (no passage and no paragraph), missing, or mismatched with the text now is labelled so with its reason, never shown as current and never dropped; a suggestion tied to a paragraph rather than a passage is shown at the paragraph.

[Back to contents](#contents)

### 4.13 Review on any ordinary document

Set by the owner on 9 December 2026 (MD-SIDECAR a). Any ordinary Markdown document can be viewed in review mode through an optional sidecar. These rules sit on [4.1](#41-the-sidecar-and-the-main-file) and add no second store. The page rules are in the [reading and review standard](../../../keystone/ki-authoring/references/standard-reading-review.md).

- **Profile and mode are independent.** A document's profile, such as a change record, says what structure it has. Its mode, reading or review, says how it is viewed. Either can be combined with the other.
- **Entering review never rewrites the document.** The main file stays as written. Review notes live in the sidecar only, as [4.1](#41-the-sidecar-and-the-main-file) says.
- **One note store.** A viewer that already keeps notes, such as the Wayfinder, uses that store as the sidecar's notes. It does not keep a second, conflicting annotation store beside it.
- **Binding and provenance are kept.** Each note keeps what it is bound to, who wrote it and when, and the protections of [5.5](#55-binding-transactions-and-layers) still apply.
- **Under review, the review page.** A document actively under review is drawn as [4.12](#412-reading-the-record-modes-and-toggles) sets; reading stays the default.
- **Reading mode shows no review layer.** It draws no generated block numbers and no note marks. The paragraph ids of [4.2](#42-anchors-that-live-outside-the-file) stay in the sidecar and show only in review.
- **Existing notes survive the move.** Notes made before a viewer adopts the sidecar form are carried over with their binding and provenance, never dropped.
- **The sidecar's file shape.** There is no separate sidecar file for an ordinary document (COMPASS-NOTES-STORE a, Alder for the owner, 10 December 2026). Its review notes are appended as records to the document's existing answers store, each carrying its round, its block id and digest, its author and its time, in the layout of [5.1](#51-files-and-fields). Existing binding, provenance and protections are reused.

[Back to contents](#contents)

## 5. Reference

The precise detail a builder or reader needs. The rules in section 4 cite it by number.

### 5.1 Files and fields

```text
<name>.md                            the main file: ordinary Markdown, current text
<name>.review/index.md               the index
<name>.review/deltas/<id>.md         one file per live delta
<name>.review/analysis.md            the current analysis
<name>.review/answers.jsonl          the answers to the round being shown
```

**`index.md` front matter:**

```text
review: 4                    contract version: 4; 3 for a record without the fields marked (4) below; a pinned filing is review: 2 (see below)
doc: <doc-id>                stable kebab-case id, such as d11-2026-12
title: "..."
document: <name>.md          the main file
status: in-review            in-review | final
perspectives:                declared perspectives, in order
  - { id: owner, label: Owner }
sets: []                     alternative sets, each { id, label }
fact_policy: { contested: block }    optional
sections:
  - { id: S03, heading: "Boxes 1 to 3", signed_off: null, reopened: null }      (4) signed_off, reopened
paragraphs:                  the anchors; one entry for each paragraph
  - { id: P005, section: S03, n: 2, fp: "sha256:...", reviewed: "sha256:...", reopened: null, reattest: false }      (4) reopened, reattest
```

**The target.** `para` is the paragraph id; with no index it is `null` and `heading` and `n` (the heading and the paragraph's position under it, counted from 1) locate the paragraph instead, and with an index they are `null`. All five keys are always present. `context` is the context span: the exact Markdown source of a stretch of the paragraph, of any size. `core` is the range of the core change inside the context, `{start, end}`, counted in Unicode code points from the start of the context, which is 0. `start` is included and `end` is not, and `0 <= start <= end <= length`. Lines, UTF-16 units and graphemes are not counted. The words in the range are the delta's `before`, and an empty range is an insertion: its `start` and `end` are equal and mark the point where the "after" words go. The range is never found by searching for the words, so a context holding the same words twice is still exact.

**Larger spans.** A context may run across several paragraphs. Its text is then the exact source from the start of its first paragraph's words to the end of its last, with the separating blank lines as the file has them, and `para` (or `heading` and `n`) names the first paragraph. A paragraph entry is covered by the span only where the span holds all of the paragraph's text; one it holds in part is not covered by it, and the blank lines between paragraphs belong to no paragraph.

**Forms.** A replacement has `before` and `after` both non-empty. An insertion has an empty `before`; a deletion an empty `after`. A decision or fact delta has a range over the words it concerns, with `before` and `after` null; a decision option's own `after` then replaces the range, and an option with no `after` edits nothing.

**After acceptance.** The attested span is the context with the "after" words in place of the range: `context[:start] + after + context[end:]`. For a decision, "after" is that of the selected option, and a null one leaves the span as it was, with the original core range kept; no length is taken of a null. A text-changing decision's range is `{start, start + length(selected after)}`. Its core range is `{start, start + length(after)}`; for a deletion it is empty and marks the point where the words were. The receipt's replay finds this span once in the file it produced ([5.5](#55-binding-transactions-and-layers)). If the span is empty, as when a deletion's whole context is its core, no position can be derived from it: the delta is shown unplaced and keeps its receipt, and nothing is guessed from an empty string.

`reviewed` is the paragraph fingerprint at the time the owner accepted the paragraph as it stands, or null; it counts only while it equals `fp`, and accepting a delta never sets it, since it covers only its own context span. (4) `signed_off` is the section fingerprint ([5.2](#52-fingerprints)) at the time of a sign-off, or null, and counts only while it equals the section's fingerprint now. `reopened` is `{commit, line}` of a pending reopen answer, or null, and is cleared when the unit is assessed again ([4.4](#44-a-round-answering-and-applying), step 11). A paragraph entry also has `reattest`, true from a reopen of the paragraph or its section until a fresh owner answer on it ([4.7](#47-answers-and-what-each-one-means)); reassessment does not clear it. A record at `review: 3` carries none of the (4) fields and stays valid; a reader of 4 reads it as having no advice, no paragraph or passage analysis, no sign-off, no reopen and none of the new answer scopes, and applies the older completeness rule ([4.6](#46-perspectives-and-analysis)). **Pinned filings are not contract 3.** At backpack 35f0e8222 the standard was `review: 2`, with pass files (`current`, `passes`) and an answers header holding `pass`, `pass_rev` and `baseline`. The live D11, C79 and C2 filings stay on that pinned legacy reader and answer format. Nothing here rewrites, upgrades or exports them, and none of the (4) scopes is written into them. Reopening clears `reviewed` and `signed_off` as set out in [4.7](#47-answers-and-what-each-one-means). Domain fields, such as the case or the sensitivity of the document, may be added.

**`deltas/<id>.md` front matter**, with the context and reasoning as plain prose in the body:

```text
id: X1                       unique in the document, never reused; X4.A where a set applies
kind: change                 change | decision | fact
state: proposed              proposed | accepted | open | blocked | withdrawn | superseded
section: S03
document: <name>.md          the main file the delta belongs to
target: { para: P005, heading: null, n: null, context: "payment is due on 1 May and", core: { start: 18, end: 23 } }   see below
bind: { context_fp }        fingerprint of the context span as the owner saw it; the reader checks it against target.context
set: null                    the set id where the delta belongs to one set
before: "1 May"              the words now in the main file, change deltas
after: "2 May"               the proposed words
options: []                  decision deltas, the recommended first: { letter, text, recommended, confidence, reason, after, risk }
depends_on: [X0]             ids of deltas that must be resolved first; after a cut, { id, fp, at } with at the commit holding the accepted prerequisite
basis: null                  fact deltas: { statement, premise: required | supporting, evidence: [{ extract, extract_rev }] }
blocked: null                the reason, where state is blocked
applied: null                { base, result, step }, the fingerprints of the main file before and after and its place in the commit's order; with accepted_by it is the receipt
superseded: null             { by: { commit, line }, plan_fp, base, result, step }, the revert receipt of a set replacement
withdrawn_by: null           { commit, line } of the withdraw answer
accepted_by: null            { commit, line } of the answer that accepted it, or { step_pass: { file, commit, answer_line, passage, accepts: { item, option } }, wording_fp }
against: <40-hex>            the Git commit of the main file the delta was made against
reopened: null               (4) { commit, line } of a pending reopen answer
advice: null                 (4) the suggestion's advice, below; outside the fingerprint
```

**`advice`** (4), for a change or decision delta, kept in the front matter and never hashed:

```text
advice:
  fp: "sha256:..."            the delta's fingerprint when the advice was written; current only while equal (see 4.6 for all the conditions)
  passage: { para: P005, n: 2, fp: "sha256:..." }   the passage it concerns; fp is the passage fingerprint ([5.2](#52-fingerprints))
  paragraph: null            used instead when passage is null: { para: P005, fp: "sha256:..." }, the paragraph's fingerprint; exactly one of passage and paragraph is set
  move: { from: weak, to: sound }  strong | sound | weak; to is the same as or above from
  neutralises: true           true where it answers a weak passage by rewording or restructuring only
  confidence: { level: medium, reasons: ["..."] }    high | medium | low
  readings:                   one for each declared perspective, in the declared order
    - { perspective: owner, verdict: note, confidence: high, text: "..." }      fine | note | risk; text optional
```

A decision delta holds the same `move`, `neutralises`, `confidence` and `readings` once for each option, as `options: [{ letter, move, neutralises, confidence, readings }]` in place of the flat keys; `fp` and `passage` stay at the top. Each option letter has exactly one entry, and each entry exactly one reading for each declared perspective, in the declared order.

**`analysis.md`:** front matter `doc`, `built`, `status` (`complete` or `partial`), `perspectives` (the labels it carries, in order) and `sections` (a list of `{section, heading, covers}`, `covers` being the fingerprints of the section's paragraphs it was written on, in order). The body has one `## S03` block for each section with one bullet for each perspective, `- <label>: text`. (4) A `paragraphs` list holds one entry for each paragraph that is not a heading:

```text
paragraphs:
  - para: P005
    fp: "sha256:..."           the paragraph's fingerprint it was written on
    strength: sound           strong | sound | weak; null where exempt
    confidence: medium        high | medium | low
    because: "the deciding reason"
    would_change: "what would change it"
    exempt: null              "identifier" for a paragraph that is only an identifier
    passages:
      - { n: 1, context: "paid £100 on 1 May", core: { start: 5, end: 9 }, strength: weak, confidence: high, note: "..." }
```

A passage's `context` occurs once in the paragraph and `core` is counted as in [the target](#51-files-and-fields). The `strength` and `confidence` values are lower-case words.

[Back to contents](#contents)

### 5.2 Fingerprints

A fingerprint is `sha256:` and 64 lower-case hex digits, the SHA-256 of the UTF-8 bytes of a JSON object written canonically. It identifies wording. It is not a version number: versions are Git's.

- **Canonical form.** Keys sorted by Unicode code point; no whitespace outside strings; every key listed for the object kind always present, an absent value being `null`; lists in the order given; booleans `true` and `false`; no numbers in a hashed object except non-negative whole numbers, written in decimal with no sign, leading zero, fraction or exponent. Strings are escaped minimally: `"` as `\"`, `\` as `\\`, control characters U+0000 to U+001F as `\b`, `\t`, `\n`, `\f`, `\r` or otherwise `\u00xx` in lower-case hex; `/`, DEL and every non-ASCII character are written raw. No normalisation, no trimming and no line-ending conversion; a lone surrogate is invalid.
- **Paragraph:** `{"kind":"paragraph","doc","id","text"}`, `text` being the paragraph's Markdown source exactly.
- **Context:** `{"kind":"context","doc","text"}`, `text` being the context span exactly. It is the `bind.context_fp`; nothing else is hashed in it.
- **Delta:** `{"kind":"delta","doc","id","item","target","set","before","after","options","depends_on","basis"}`. `item` is the kind; `target` is the whole target of [5.1](#51-files-and-fields), `{para, heading, n, context, core: {start, end}}`; `set` is the set id or `null`; `options` is the list of option objects with the seven keys letter, text, recommended, confidence, reason, after and risk; `depends_on` is a list of `{id, fp}`, the fingerprints of the deltas depended on, so a change in one changes the other; `basis` is as above or `null`. The context span, the core range and the set are in it, so an answer given to one context or set cannot apply to another. State, `bind`, `accepted_by`, `applied`, `superseded` and `against` are not in it, so accepting a delta does not change what an answer was given to.
- **Passage:** `{"kind":"passage","doc","para","para_fp","context","core"}`, `para_fp` being the paragraph's fingerprint, `context` the passage's context span and `core` its range. It binds a passage, and the advice that names it, to the paragraph text it was analysed on and to its exact place in it.
- **Section:** `{"kind":"section","doc","section","paras"}`, `paras` being the paragraph fingerprints in document order.
- **Wording:** `{"kind":"wording","doc","tag","paras","readings","selected"}`, used for agreements made before the record. `readings` is the complete reading of each paragraph in `paras` after the change; `selected` is `null` for a change and `{letter, text, after}` for a decision. The selected option and its target are bound together, and analysis, recommendation, confidence, risk and anchor stay outside.
- **Set plan:** `{"kind":"set-plan","doc","from","to","base","steps"}`, `base` being the main file's fingerprint and `steps` the ordered `{id, op, fp, option, option_fp}`, `op` being `revert` or `apply` and `fp` the delta's fingerprint. For a decision, `option` is the letter of the chosen option and `option_fp` its fingerprint; for any other delta both are `null`.
- **A reader recomputes** every fingerprint it relies on from the files and, on a mismatch, shows the record as not verified and takes no answers on it.

[Back to contents](#contents)

### 5.3 The answers file

JSON Lines, UTF-8, one object per line, keys in the order shown, `\n` between lines and a final `\n`. The first line names the review and the exact place the owner was shown; each later line is one answer.

```text
{"review":3,"doc":"d11-2026-12","record":"<40-hex commit>","path":"<path of index.md>","answered_by":"<owner>","first_at":"...","last_at":"..."}
{"key":"X1","fp":"sha256:...","scope":"accept"}
{"key":"X2","fp":"sha256:...","scope":"select","option":"b","option_fp":"sha256:..."}
{"key":"P006","fp":"sha256:...","scope":"accept-paragraph"}
{"key":"P005","fp":"sha256:...","scope":"change","text":"the owner's exact words"}
{"key":"S03","fp":"sha256:...","scope":"comment","text":"the owner's exact words"}
{"key":"doc","scope":"choose-set","set":"B","replaces":"A","plan_fp":"sha256:..."}
{"key":"doc","scope":"final","set":"A","unreviewed":[{"key":"P012","fp":"sha256:..."}]}
```

The (4) scopes are in a file of their own, with a `review: 4` header; a file with a `review: 3` header takes none of them:

```text
{"review":4,"doc":"d11-2026-12","record":"<40-hex commit>","path":"<path of index.md>","answered_by":"<owner>","first_at":"...","last_at":"..."}
{"key":"P005","fp":"sha256:...","scope":"comment","at":{"context":"paid £100 on 1 May","core":{"start":5,"end":9}},"text":"selected words"}
{"key":"P006","fp":"sha256:...","scope":"reopen"}
{"key":"S04","fp":"sha256:...","scope":"sign-off"}
{"key":"doc","scope":"accept-rest","items":[{"key":"X1","fp":"sha256:...","scope":"accept"}],"excluded":[{"key":"X7","fp":"sha256:...","why":"fact"}]}
```

- **Key order** for a line is `key, fp, scope, set, replaces, plan_fp, unreviewed, items, excluded, option, option_fp, at, text`, only the keys that apply. Lines on `doc` carry no `fp`. Each item of `items` is a line of its own in the same key order, with scope `accept`, `select` or `accept-paragraph` and no other. Each item of `excluded` is `{key, fp, why}`.

- **The commit and the fingerprint together** bind an answer: the file at that commit and path holds the delta or paragraph named, and its fingerprint is the one given. An answer is checked against that, then for applicability to the current record. For a paragraph or section the same fingerprint applies. For a delta the fingerprint is recomputed from the delta as it now stands, so it must still carry the same context span, core range, set, words and dependencies. An `accept` or `select` also needs the delta's `bind.context_fp` to equal the hash of its `target.context`, that span to occur once in the main file and hash to it, and the set to be the common document or the chosen set. A different fingerprint or a failed check is shown as "not applicable to the current text" with the original quotation, and is never silently applied or discarded.

- **Targets and scopes**, one table for what each target may take:

  | Target | Repeatable | Once-only |
  | --- | --- | --- |
  | Change delta | `comment` | `change`, `accept`, `withdraw`, `reopen` |
  | Decision delta | `comment` | `change`, `select`, `withdraw`, `reopen` |
  | Fact delta | `comment` | `confirm-account`, `accept-unverified`, `withdraw`, `reopen` |
  | Paragraph | `comment` | `change`, `accept-paragraph`, `reopen` |
  | Section | `comment` | `sign-off`, `reopen` |
  | `doc` | none | `choose-set`, `accept-rest`, `cut`, `final` |

  Any other scope for a target is rejected. `at` is allowed only on a comment on a paragraph. A section's fingerprint for `sign-off` is that of [the section object](#52-fingerprints).

- **Verbatim.** The `text` of a change or comment is a JSON string holding exactly what the owner typed, so the copied block, the file and the stored answer are the same bytes.

[Back to contents](#contents)

### 5.4 Test vectors and examples

All fictional. Each vector shows the canonical bytes, one line without a trailing newline, and the fingerprint. [The vector file](standard-review-record.vectors.json) holds the same values for a builder or reader to run: it recomputes each fingerprint from its `object` and fails on any mismatch. It also holds the replay cases R1 to R24 and placement cases P1 to P3 of E23 to E25, the (4) answers file V10 with its supporting fingerprints, and four further sets: bulk replays B1 to B8 beside R1 to R24, exclusion cases N1 to N8, reopen lifecycle cases L1 to L6 and advice cases A1 to A13; the placement cases P1 to P3 run with them. `scripts/review-record-vectors.test.ts` runs them all. They are self-contained, with each delta as its full object, and a reader recomputes every fingerprint and operation and must reach each `expected` verdict. The declared perspectives in these examples are Owner, Maintainer and User.

**V1 Paragraph**, before the change is accepted, and **V1-after**, once it is.

```text
{"doc":"fx-2026-01","id":"P005","kind":"paragraph","text":"The tenant paid £100 on 1 May and kept the receipt."}
```

Fingerprint: `sha256:546fa4e1313191e8fad75992e6ae651e650194304053998614d0decad1616ee1`

```text
{"doc":"fx-2026-01","id":"P005","kind":"paragraph","text":"The tenant paid £100 on 2 May and kept the receipt."}
```

Fingerprint: `sha256:2bcf43f781a7d20ef319b80a88cffbe8267a4a5d94396987a22c0320c85bcc94`

**V2 Change delta**

```text
{"after":"2 May","basis":null,"before":"1 May","depends_on":[],"doc":"fx-2026-01","id":"X1","item":"change","kind":"delta","options":[],"set":null,"target":{"context":"on 1 May and","core":{"end":8,"start":3},"heading":null,"n":null,"para":"P005"}}
```

Fingerprint: `sha256:cca0434181c11137b94520f38a6ec782a8a7b8f6709070d450cc56f2c6facd4c`

**V2a Context span** of X1, the bytes `bind.context_fp` is the hash of. Its core range is 3 to 8, the words "1 May".

```text
{"doc":"fx-2026-01","kind":"context","text":"on 1 May and"}
```

Fingerprint: `sha256:3857c6caf261f213ca37e2a2a1f604568e309072f6e7a458e14f65bc0d3919f3`

**V2b Decision delta**, depending on X1, with two options. The `option_fp` of option b is `sha256:ac4e1dc5e03536a45e24b6df0c10a3338c93af735189ea92edabc45494739ca4`. If X1 is re-proposed with other words, X2's fingerprint becomes `sha256:bdb9c8fb2a6a48f4c86e94dfe6a78f109f2d6191e6dcdc310652a2405e8b5f47`, so an answer to the earlier X2 is stale.

```text
{"after":null,"basis":null,"before":null,"depends_on":[{"fp":"sha256:cca0434181c11137b94520f38a6ec782a8a7b8f6709070d450cc56f2c6facd4c","id":"X1"}],"doc":"fx-2026-01","id":"X2","item":"decision","kind":"delta","options":[{"after":"2 May","confidence":"medium","letter":"a","reason":"It matches the receipt","recommended":true,"risk":"Low","text":"Keep the later date"},{"after":null,"confidence":null,"letter":"b","reason":null,"recommended":false,"risk":null,"text":"Keep the earlier date"}],"set":null,"target":{"context":"on 1 May and","core":{"end":8,"start":3},"heading":null,"n":null,"para":"P005"}}
```

Fingerprint: `sha256:ed09f9fd7b8a5a4a4020f57f571e32161d64d03870ade95c5f0aa23b2ae010fd`

**V3 Set-suffixed delta**

```text
{"after":"for set A only","basis":null,"before":"","depends_on":[],"doc":"fx-2026-01","id":"X4.A","item":"change","kind":"delta","options":[],"set":"A","target":{"context":"Wording for","core":{"end":11,"start":11},"heading":null,"n":null,"para":"P008.A"}}
```

Fingerprint: `sha256:80d9420766feed75e4d38610c6f63eabcd776ad6748f8669a034d332c68ed4e9`

**V2c Fact delta.** `extract_rev` is the SHA-256 of the extract's exact bytes; the extract's check value is not in the fingerprint.

```text
{"after":null,"basis":{"evidence":[{"extract":"ext.example-receipt-2026-05-02","extract_rev":"sha256:59fa15d50e9118a03367860471e27a313e2c9d11ecf47ad50e030cc5142855c6"}],"premise":"required","statement":"The tenant paid £100 on 2 May."},"before":null,"depends_on":[],"doc":"fx-2026-01","id":"X3","item":"fact","kind":"delta","options":[],"set":null,"target":{"context":"paid £100","core":{"end":9,"start":5},"heading":null,"n":null,"para":"P007"}}
```

Fingerprint: `sha256:208f5fa6073205e8fc9fd8a5c9d50d361239ef652bf9ceb362efd6f0baf2cd2e`

**V4 Section**, over the paragraph fingerprints of V1-after and a second paragraph, P006, `sha256:4448c75fa8f3f6b4f4f58bcedfd43d2aa41bb53ae11c8b894dee5b40e1c46419`.

```text
{"doc":"fx-2026-01","kind":"section","paras":["sha256:2bcf43f781a7d20ef319b80a88cffbe8267a4a5d94396987a22c0320c85bcc94","sha256:4448c75fa8f3f6b4f4f58bcedfd43d2aa41bb53ae11c8b894dee5b40e1c46419"],"section":"S03"}
```

Fingerprint: `sha256:6fd351d72c2e33ad17429f5e623fa888a9759a5836c2e889aa7a568fc7cc2b03`

**V8 Wording**, the accepted reading of change X1. **V9** is the selection of option b of X2 over the same reading, `sha256:b08c56d041fb012cae1e663eaa332bb313a68cce2842786506286a75b2f5dfb9` after V8's `sha256:3fc6b2692c638e5c26bde58f8e76abaeb5f4d228a6ca99e05eeb819ddf931ea8`; if option b changes to read "Keep the later date" it becomes `sha256:7fab95e570508f9bffe409f0a035c5d36d851890ce7faa76b48dc71ac71ff8db`, and a change to another option leaves it as it was. **E6e** is the same added words in another place, which reads "The tenant paid on 1 May and the hearing is on 2 May.", `sha256:bcf24a2009112a066d6968bd4f2b39bac1b12f2f92ebde60f2c5edb001dbb10b`.

```text
{"doc":"fx-2026-01","kind":"wording","paras":["P005"],"readings":["The tenant paid on 2 May and the hearing is on 9 June."],"selected":null,"tag":"X1"}
```

**V6 Answers file.** The comment's text is `first line`, a newline, `second line, with trailing spaces` and three spaces, a newline, an empty line, a tab, `third, after a blank line and a tab "quoted" \ back\slash é`, a newline; it round-trips unchanged. File SHA-256: `sha256:340fa1663082a59ace5aff45b4a85535e13d339cd6f35da684ac2ff73d27f06f`.

```text
{"review":3,"doc":"fx-2026-01","record":"0123456789abcdef0123456789abcdef01234567","path":"plan/review/fx-2026-01/index.md","answered_by":"the owner","first_at":"2026-12-08T16:00:00Z","last_at":"2026-12-08T16:05:00Z"}
{"key":"X1","fp":"sha256:cca0434181c11137b94520f38a6ec782a8a7b8f6709070d450cc56f2c6facd4c","scope":"accept"}
{"key":"X2","fp":"sha256:ed09f9fd7b8a5a4a4020f57f571e32161d64d03870ade95c5f0aa23b2ae010fd","scope":"select","option":"b","option_fp":"sha256:ac4e1dc5e03536a45e24b6df0c10a3338c93af735189ea92edabc45494739ca4"}
{"key":"P006","fp":"sha256:4448c75fa8f3f6b4f4f58bcedfd43d2aa41bb53ae11c8b894dee5b40e1c46419","scope":"accept-paragraph"}
{"key":"P005","fp":"sha256:546fa4e1313191e8fad75992e6ae651e650194304053998614d0decad1616ee1","scope":"change","text":"Replacement text,\nwith a second line."}
{"key":"S03","fp":"sha256:6fd351d72c2e33ad17429f5e623fa888a9759a5836c2e889aa7a568fc7cc2b03","scope":"comment","text":"first line\nsecond line, with trailing spaces   \n\n\tthird, after a blank line and a tab \"quoted\" \\ back\\slash é\n"}
{"key":"X3","fp":"sha256:208f5fa6073205e8fc9fd8a5c9d50d361239ef652bf9ceb362efd6f0baf2cd2e","scope":"confirm-account"}
{"key":"doc","scope":"choose-set","set":"A"}
{"key":"doc","scope":"final","set":"A"}
```

**V10 Answers file with the (4) scopes.** On P006, a comment on selected words ("subject to approval", which overlaps X6's context), a comment on the whole paragraph and a reopen; a sign-off of section S04; and an accept-rest line over two independent change proposals and one decision, X1, X5 and X7 (select b, no text), each in its own context. X6 is left out because the comment overlaps it, P005 because it holds proposed deltas, and P006 because it is commented on and reopened, and the line says so. The sign-off's `fp` is the section fingerprint `sha256:1fcd9bf677b8e8a829147a3a63cc1800e6a2837c0801c92f42a1fb89b4cb79f9`, over the one paragraph P009, "Both parties keep a copy.", `sha256:9ff267a7b4bb9e59a30ab83f44b4a09796e2e3e10c5878b78acd5846dc42f85a`. File SHA-256: `sha256:c730d4c000572c3c14823c428849f72e73b616a5fc7f94e11480b6d6145592f1`.

```text
{"review":4,"doc":"fx-2026-01","record":"0123456789abcdef0123456789abcdef01234567","path":"plan/review/fx-2026-01/index.md","answered_by":"the owner","first_at":"2026-12-09T09:00:00Z","last_at":"2026-12-09T09:10:00Z"}
{"key":"P006","fp":"sha256:4448c75fa8f3f6b4f4f58bcedfd43d2aa41bb53ae11c8b894dee5b40e1c46419","scope":"comment","at":{"context":", subject to approval","core":{"start":2,"end":21}},"text":"Is approval likely?"}
{"key":"P006","fp":"sha256:4448c75fa8f3f6b4f4f58bcedfd43d2aa41bb53ae11c8b894dee5b40e1c46419","scope":"comment","text":"The paragraph reads clearly."}
{"key":"P006","fp":"sha256:4448c75fa8f3f6b4f4f58bcedfd43d2aa41bb53ae11c8b894dee5b40e1c46419","scope":"reopen"}
{"key":"S04","fp":"sha256:1fcd9bf677b8e8a829147a3a63cc1800e6a2837c0801c92f42a1fb89b4cb79f9","scope":"sign-off"}
{"key":"doc","scope":"accept-rest","items":[{"key":"X1","fp":"sha256:cca0434181c11137b94520f38a6ec782a8a7b8f6709070d450cc56f2c6facd4c","scope":"accept"},{"key":"X5","fp":"sha256:2333a7aba18ef860e24194d74f63b0b07e9e3b987c2e5c1e8e0f8702955b59a7","scope":"accept"},{"key":"X7","fp":"sha256:0562ae72f52691b6ff8c8ceb8ed95cb890b6e4fc68d50d8d887aa83f5b22756a","scope":"select","option":"b","option_fp":"sha256:ac4e1dc5e03536a45e24b6df0c10a3338c93af735189ea92edabc45494739ca4"}],"excluded":[{"key":"X6","fp":"sha256:37f6ae63bd317e9104f7cc6ff704fadb09d0c38e459003661dcf3f064d6ca703","why":"overlapping-comment"},{"key":"P005","fp":"sha256:546fa4e1313191e8fad75992e6ae651e650194304053998614d0decad1616ee1","why":"open-deltas"},{"key":"P006","fp":"sha256:4448c75fa8f3f6b4f4f58bcedfd43d2aa41bb53ae11c8b894dee5b40e1c46419","why":"commented"}]}
```

**V13 Passage**, the passage "£100" inside the context "paid £100 on 1 May" of paragraph P005 (V1), which advice names in its `passage.fp`.

```text
{"context":"paid £100 on 1 May","core":{"end":9,"start":5},"doc":"fx-2026-01","kind":"passage","para":"P005","para_fp":"sha256:546fa4e1313191e8fad75992e6ae651e650194304053998614d0decad1616ee1"}
```

Fingerprint: `sha256:b04076d56937964b2f3562dbcd362dfe9efb4f6eede27d3af4a1e0d60d92bc90`

**Advice leaves the fingerprint alone.** Adding or changing a suggestion's `advice` does not change V2's fingerprint, `sha256:cca0434181c11137b94520f38a6ec782a8a7b8f6709070d450cc56f2c6facd4c`, because advice is not in the object of [5.2](#52-fingerprints); the earlier answer still applies.

**E7 Final line with an unreviewed list**, one line ending `\n`. SHA-256 of those bytes: `sha256:7df067d281eefb509e9c36dacaa90e23d414011395844102b00ee10dbf975dc9`.

```text
{"key":"doc","scope":"final","set":"A","unreviewed":[{"key":"P021","fp":"sha256:8294953c87717b94095e62309d92866285ae3f5d797072b06d00d0c9b9d12131"}]}
```

**Examples.**

- **E1 Accept and apply.** X1 is proposed, with before "1 May" at core range 3 to 8 of the context "on 1 May and". `X1 accept` at its fingerprint applies it: P005 now reads "2 May", X1 is accepted with its answer's commit and line, and a viewer shows "2 May" green.
- **E2 Mismatch.** Before X1 is applied, another accepted delta changed "1 May" to "3 May". The tool finds no "1 May" at the anchor, applies nothing, marks X1 blocked as `before-mismatch` and returns it to the owner.
- **E3 Dependants.** X2 depends on X1. X1 is re-proposed with other words; X2's fingerprint changes (V2b), and an earlier `X2 select` is shown stale and does not apply.
- **E4 Paragraphs.** `P006 accept-paragraph` marks P006 reviewed while it has no live delta. `P005 accept-paragraph` while X1 is proposed in it is rejected. Once X1 is accepted, P005 is changes agreed and only X1's placed context span counts as reviewed; P005 is reviewed when its spans cover it, or by `P005 accept-paragraph` or the final answer's unreviewed list.
- **E5 Facts.** (a) X3, required, verified: resolved with no line from the owner. (b) X9, required, owner-confirmed only: blocks until `X9 accept-unverified` is also recorded, then goes final listed by name. (c) `X9 accept-unverified` with no `confirm-account` leaves X9 unresolved. (d) X13, required and withdrawn: blocks even with both. (e) X12, supporting and unresolved: does not block and is listed. (f) `X9 accept` is rejected.
- **E6 Sets.** With sets A and B, `doc choose-set A` and `doc final set A` apply the common deltas and set A's only; with no `choose-set`, or `final set B` against `choose-set A`, final is invalid.
- **E7 Answers together.** Two `X2 select` lines naming different options are both ineffective. `X1 accept` with `X1 change`, or `P006 accept-paragraph` with `P006 change`, are conflicts whichever comes first; the change is returned to the owner. Two comments on X1 are both kept. `doc cut` with `doc final` conflict. `doc choose-set A` with `doc final set A` is valid.
- **E8 Dependencies.** X5 depends on X4, which is proposed. A valid `X5 accept` is recorded but X5 is not resolved, and final is invalid. The same holds for a missing dependency or a cycle.
- **E9 Cut.** With X1 accepted and verifiable, X7 proposed and X9 owner-confirmed only, a cut deletes X1's file only. X7 and X9 stay, X7 re-based on the clean text. A cut while X1's accepting answer cannot be found at its recorded commit is refused and X1 stays.
- **E10 Analysis.** A file with `status: current`, a missing perspective bullet or `covers` that no longer match is pending or out of date with that reason. A `partial` file stays partial.
- **E11 Before the record.** A step-pass line "is this the right wording?" over wording that matches fails closed as "Agreed earlier, not checked", as does a comment, a refusal, an answer naming another delta or the wrong option, and any fact delta with an old generic agree.

[Back to contents](#contents)

**Lifecycle examples.**

- **E12 Crash after answering.** `X1 accept` is committed, then the tool stops before writing. On the next run X1 has an effective answer and no receipt, so it is pending. The tool checks the binding and applies it in a commit with a receipt; if the binding fails it marks X1 blocked. It is never left half done, and nothing was lost.
- **E13 Stale context, core unchanged.** X1's core "1 May" still occurs once, but a word elsewhere in its context span was rewritten after the owner answered. The span no longer matches, so X1 is stale, nothing is applied and the owner sees the old and current text.
- **E14 Moved or repeated anchor.** The paragraph moved to another section and the context span occurs once: it applies, since position was never the test. If the span now occurs twice, the anchor is ambiguous and X1 is blocked, never repaired by position.
- **E15 Mixed state.** P005 holds accepted X1, proposed X2 and an open fact X3. It shows as mixed: X1 green, X2 as a tracked change, X3 as a gap. Only X1's context span counts as reviewed, so P005 is reviewed only if its spans cover it.
- **E16 Switching sets after application.** Set A was chosen and X4.A applied. The tool shows a plan: revert X4.A (its span as the file now reads it, "before" restored), then apply X4.B. The owner answers `doc choose-set B` with `replaces: A` and the plan's fingerprint. One commit holds step 1, X4.A's revert, now recorded as `superseded` with its original acceptance untouched, and step 2, X4.B's receipt. Common changes and a later edit in another paragraph are unchanged. If someone has since edited inside X4.A's span, the plan is not applicable and goes back to the owner. The earlier wording stays in Git, and the two are never combined.
- **E17 Cut with a retained dependant.** X1 is accepted and X2, proposed, depends on it. The cut deletes X1's file, X2 stays with its dependency entry now naming the commit that holds X1 and X1's fingerprint. A reader verifies X1 in Git. If the commit or file cannot be found, X2 is ineligible, never resolved.
- **E18 A to B to C.** X1 changes A to B and is accepted, then X2 changes B to C and is accepted. The viewer shows C green with the chain A, B, C and X1 as superseded by X2. X2's receipt base is the file after X1. A cut deletes both.
- **E19 Two deltas, one paragraph.** X1 and X2 have separate context spans in P005. X1 applies and X2's span is unchanged, so X2 applies. If X2's span overlapped words X1 changed, X2 would be stale.
- **E20 Insertion, deletion, no-text option.** An insertion has an empty before and a core range of zero width, which marks the point; the context holding the same words twice does not matter, because the range is exact. A deletion removes the words in the range. A decision option with no text records the choice, and its receipt shows an unchanged file.
- **E21 Deleted fact file.** Deleting the unresolved fact file X9 outside a cut or a withdraw is reported as missing; it never counts as resolved and final is refused. `X9 withdraw` is the explicit act, and then X9 is listed by name.

### 5.5 Binding, transactions and layers

**Receipt.** An accepted delta carries `accepted_by` and `applied`. `applied.base` and `applied.result` are `sha256:` of the main file's raw bytes before and after the write, and `applied.step` is its place in the commit's order. A commit may hold several receipts, one for each acceptance. The order is the `step` values, which must be exactly 1 to k with no gap or repeat; no other history is kept.

**Replay.** A reader replays a commit that made deltas accepted. It starts from the main file's actual bytes at the commit's parent, and for each receipt in `step` order it:

1. checks that `applied.base` is the hash of the bytes so far, which for step 1 means the parent's file;
2. finds the answer line named by `accepted_by` and checks that it is effective, that its key is this delta, its scope is `accept` for a change or `select` for a decision, and its `fp` equals the delta's recomputed fingerprint (for an `accept-rest` line, that the delta appears in its `items` with that scope and fingerprint, and that the line as a whole is effective), so its context span, core range and set are those the owner saw; for a `select` the `option` and `option_fp` must also be those of an option of the delta;
3. checks that the delta's set is common or the chosen set, that its context occurs once in the bytes so far and hashes to `bind.context_fp`, and, for a change delta only, that the words in the core range equal `before`;
4. computes the operation: a replacement, insertion or deletion edits the range, and a decision applies the selected option's "after", a null one leaving the bytes as they were;
5. checks that the computed bytes hash to `applied.result`, a no-text choice having a result equal to its base, and carries them to the next step.

The last result must equal the main file in that commit. Each effective accept or select line of the unit ([4.4](#44-a-round-answering-and-applying), step 4) must have a receipt or a block in the commit, and each receipt an effective answer. A set replacement replays by its own branch. The reader takes the `choose-set` answer, which must carry `replaces` and `plan_fp`, and rebuilds the plan from the parent's bytes: the old set's live accepted deltas newest first as reverts, then the new set's proposed deltas, in id order, as applies. For each decision step the option and `option_fp` come from the plan shown, which must name an option of the delta, or for a revert from the prior answer that selected it; a decision apply with no option is rejected. The rebuilt plan's fingerprint must equal `plan_fp`. The commit's receipts must be exactly the plan's steps, in order, reverts and applies sharing one `step` sequence: a revert has a `superseded` record and replaces the attested core range, found in the span as transformed by the selected option's "after", by the original core substring of the bound context (leaving the bytes alone for a no-text choice, and never evaluating the length of a null), and an apply is an ordinary receipt naming the `choose-set` line. The expected operations of the unit are the plan's steps, in place of accept and select lines. An `accept-rest` line in the same unit contributes none of them: it is pending, and a receipt for one of its items in this commit is invalid. Every earlier record of a superseded delta, its acceptance and any earlier revert, must be unchanged in the commit. A `(commit, line)` locator names exactly one answer body: each replacement cites its own answer commit, so a second swap never reuses the first's locator, and two different bodies at one locator are rejected. Any failure leaves the commit's receipts unverified: the deltas are shown as unverified and nothing is painted green. An answers commit with no receipts is the interrupted state, and every answer in it is pending.

**Replay of a bulk line.** A reader expands an effective `accept-rest` line into its `accept` and `select` items, in list order, and replays them as if each had its own line, all naming the bulk line's number. Before that it checks the line itself: no item is listed twice; the whole list simulated on the parent's bytes succeeds; and the lists agree with the record ([4.7](#47-answers-and-what-each-one-means)). A simulation also checks that each item's dependencies are resolved or listed earlier, and that each fingerprint in `items` and `excluded` is that of its unit now (B7, B8, N7, N8). A line that fails the simulation must leave no receipt, no block and no change to the file, or the commit is invalid. A line with receipts for some members and not others is `bulk-partial`, and with receipts for none, pending, the members unverified in both cases.

**Replay and reopen.** A commit that applies a `reopen` answer is valid only if the index it leaves has `reopened` set on the target, and null `reviewed` and `signed_off` for each unit [4.7](#47-answers-and-what-each-one-means) names. A later commit that clears `reopened` must leave those values and `reattest` as they were, never restoring them from an earlier commit. A commit that clears `reattest` must hold a fresh effective answer for that paragraph.

**Placement.** The attested span ([5.1](#51-files-and-fields)) is found once in the bytes the replay produced, and that position is the delta's placement. A viewer carries the placement forward through each later commit: through the receipts of a verified chain by their operations, and through any other edit only if the span's text is still there once and unchanged. If the span is changed or ambiguous at any later commit, the delta is unplaced for good. A later phrase that happens to match the span, or the "after" words, never restores placement; the delta stays unplaced and nothing is painted green or counted as covered.

**Reviewed coverage.** The paragraph is reviewed where the placed accepted context spans, as transformed by their receipts and the verified chain after them, taken together, cover all of its text as it stands; an unplaced span covers nothing, as does the span of a delta with a pending `reopened` mark, or lying under a paragraph or section that has one, or in a paragraph whose `reattest` is set; otherwise by `accept-paragraph`, alone or as an item of `accept-rest`, or the final answer's list.

**Writer lock.** `<name>.review/lock` holds `{holder, since}` while a transaction is open. A writer that finds one waits, or breaks it only after confirming the holder has ended, and then re-reads everything. The main-file write also checks that the file still hashes to the plan's base.

**Binding.** An answer is applied only if the context span occurs exactly once, its text hashes to `bind.context_fp`, and the delta's fingerprint, which includes the context, the core range and the set, is the one the answer names. The core is then located inside the span by its range, an insertion being a range of zero width. The accepted side is the span with the "after" words in place of the range.

**Minimal fields for each form of record.** A record with no index identifies its document by the main file path.

| Form | Identifies the document | Binds an answer | Anchors |
| --- | --- | --- | --- |
| Deltas only | `document` and `against` | the answers header | `target` with `bind` |
| Answers only | header `path` is the main file path | header `record` and each line's `key` and `fp` | delta ids and `doc` only |
| With an index | `doc` and `document` | header `path` is the index path | section and paragraph ids |
| Analysis only | `doc` and section headings | none | headings and its own labels |

**Turning claims off.** Without an index no paragraph claims, reviewed list or certified final; without the deltas no applying; without the analysis no perspective view. The Markdown stays readable in every case.

- **E22 Several acceptances in one commit.** The owner reviews section S03 and accepts X1, X2 and X3 together. One commit holds the three changed deltas and the main file; X1 has step 1 and its base is the file at the parent commit, X2 has step 2 and its base is X1's result, and X3 has step 3 and its base is X2's result. Each receipt names its own answer line, so each is attributable. Reverting the commit reverts all three, and there is no per-change revert.
- **E23 Replay and its failures.** The vectors replay a commit of four acceptances (replace, insert, delete, no-text choice) and these broken ones: R2 swapped attribution, R3 a missing operation, R4 an extra one, R5 a wrong first base, R6 several no-op receipts on changes that edit text, R7 a last result that is not the committed file, R8 steps swapped without rebasing, R9 a gap in the steps, R10 a delta of a set that was not chosen, R11 a changed context, and R12 an interruption after the answers commit, where the answers are committed, nothing is applied and every delta stays pending, never shown accepted. R13 is a valid deletion with an empty attested span, and R13b a select without its option fingerprint.
- **E25 Set replacement replays.** R14 replaces set A by set B in one commit while a common edit and a later edit outside the spans survive. R15 goes on to A again, with a fresh X4.A2, leaving the superseded X4.A as it was. R16 and R17 overwrite X4.A's revert record and its acceptance, R18 has a main file that changed after the plan was shown, R19 an edit inside the reverted span, R20 an old whole-file version restored in place of the span revert, and R21 a missing apply step. R22 replaces with decisions, one reverted from the bound context and one with a no-text option, R23 rejects a plan step with its option missing, and R24 rejects two different answers at one locator. R15 cites a new answer commit, c-ans3, for the return to A.
- **E24 A later matching phrase.** The placement cases P1 and P2 run it: the span is placed, lost by a rewrite or by ambiguity, and then the phrase comes back by coincidence. P3 is the empty span. X1's span is placed at its receipt. A later unrecorded edit rewrites those words and, in a later commit, another paragraph happens to contain the same phrase. The span stays unplaced: placement was lost at the edit and is not found again by the phrase, so nothing is painted green and nothing counts as covered.

**Strength, advice and the new answers.**

- **E26 A weak passage and its suggestion.** P005 is Sound with confidence medium. Its passage 1, "paid £100 on 1 May", is Weak, because the receipt is not cited. A suggestion X6, which puts the sentence in the order "The tenant kept the receipt and paid £100 on 1 May.", has advice naming `{para: P005, n: 1}`, moving it Weak to Sound with `neutralises: true`, and a reading from each of Owner, Maintainer and User, such as Owner Note (high). X6 only restructures and adds no fact; had it needed a new fact, that would be its own fact delta that X6 depends on. If P005's passage 1 had no such suggestion it would be shown weak with no suggestion, and the section's analysis could not be `complete`. A move Sound to Weak is malformed and is not offered; Strong to Strong is allowed.
- **E27 Choose one.** X2 is one decision with options a and b, a recommended. In a viewer it is one "Choose one" box. A second, unrelated point is X5, its own delta, a "Separate point". Two change deltas offered as alternatives over the same words are not valid as alternatives: the second is stale once the first applies.
- **E28 Accept the rest.** After answering a few items one by one, the owner presses the accept-the-rest control, which shows two lists. In the list: X1 and X5, independent changes in different contexts, and the decision X7 with option b. Left out, with a reason each: the fact X3, P005 (it holds proposed deltas), and P006 (commented on). X1, X5 and X7 apply in one unit commit, in list order, each with a receipt naming this line (B1). If X5's context no longer reads as the owner saw it, the simulation fails at X5 and the whole line is ineffective, though X1 alone would have applied (B2). A decision absent from the list stays unanswered, however clearly its option a is recommended.
- **E29 Sign-off, reopen and the preview.** S04 is signed off while all its paragraphs are reviewed and none of its deltas is open. The owner later reopens P009: S04's sign-off stops counting, `final` is refused as `reopened`, and the next round assesses P009 again. The viewer's "as it would read" shows the clean text with X2's recommended option applied and one line saying one recommended change is applied but not yet agreed; no answer has been given for X2, and the preview recorded nothing.
- **E30 Selected words.** `P005 comment at core 5 to 9` is feedback on "£100". If P005 is later edited, the comment is shown as not applicable to the current text, with the original words, and is kept.
- **E31 Bulk, and what it must never do.** B1 applies four independent items from one line. B2 to B5 are its failures: a stale second item (nothing applied, nothing blocked), a duplicate item, a missing receipt (`bulk-partial`, all members unverified) and an interruption (all pending). B6 is a bulk line beside a set replacement, whose item receipts are invalid in the replacement's commit; the line waits and is simulated again afterwards.
- **E32 Left out, in any order.** N1 and N1b comment on "1 May" and bulk-accept X1, in either order of lines: the line is ineffective. N2 does the same with a whole-paragraph comment, N4 with a reopen and N5 with a delta whose context runs from P005 into P006 and a comment on P006. N3 comments on words that overlap no delta: P005 is left out and shown, and X1 and X5 stay in. N6 leaves X5 in neither list.
- **E33 Reopen lasts.** L1: accept P005; final is valid; reopen it, and final is refused as `reopened`; reassess with the text unchanged, and final is refused as `unreviewed-paragraph`, because `reviewed` was cleared; accept it afresh, and final is valid. L3: an accepted delta counts again after reassessment, but the paragraph's `reviewed` stays null. L2 and L4 show the sign-off and the whole section cleared.
- **E35 Reopen and the barrier.** An accepted delta's span covers P005. The owner reopens P005 and the unit is assessed again with the text unchanged: the delta's span still covers nothing, because `reattest` is set, and `final` is refused until a fresh `accept-paragraph` or the paragraph's place in the `unreviewed` list (L5). Reopening the section does the same to each paragraph in it, and a fresh `sign-off` is needed too (L6). Reopening only the delta is different: after reassessment its acceptance counts again (L3).
- **E34 Advice that no longer fits.** A1 is current. A2 to A7 are each shown as mismatched or missing, with the reason: the delta changed, the paragraph changed, an option has no entry, a perspective is missing, an undeclared or duplicate reading, and a move that starts from the wrong strength. A8 replaces the advice outright, and the earlier answer still applies. A9 lists an option twice, A10 offers a move that does not go forward, A11 to A13 show paragraph-level advice, current, mismatched and with no anchor at all.
