---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-08T21:30:00Z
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
  - [4.1 The folder and its files](#41-the-folder-and-its-files)
  - [4.2 Perspectives](#42-perspectives)
  - [4.3 Paragraphs, items and states](#43-paragraphs-items-and-states)
  - [4.4 The pass file](#44-the-pass-file)
  - [4.5 The body grammar](#45-the-body-grammar)
  - [4.6 Analysis](#46-analysis)
  - [4.7 Identity and revisions](#47-identity-and-revisions)
  - [4.8 Answers](#48-answers)
  - [4.9 Building the next pass](#49-building-the-next-pass)
  - [4.10 The effective resolution set and finalisation](#410-the-effective-resolution-set-and-finalisation)
  - [4.11 Agreements before pass 1](#411-agreements-before-pass-1)
  - [4.12 How the step-pass safeguards are met](#412-how-the-step-pass-safeguards-are-met)
  - [4.13 Test vectors](#413-test-vectors)
  - [4.14 Domain profile (optional)](#414-domain-profile-optional)

## 1. Introduction

This file holds the durable record of a document review: the files a reviewed document keeps, how its paragraphs, items and perspectives are written and revised, how answers are bound to the wording they were given on, and how a review reaches final. It is the general ability to review a document and see how different perspectives apply to each section of it, and it carries nothing specific to one kind of document. It is the record the [step pass](standard-queries.md#432-step-pass) keeps. It extends [the core](standard-coordination.md). The sources behind its rules are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

The record of one reviewed document across its passes: its files and lifecycle, the shared model of paragraphs and items, the perspectives a review declares, canonical revisions, answers, the effective resolution set, finalisation and the mapping of answers given in a step pass.

### 2.1 In scope

- The folder, its index, pass, analysis and answers files, and when each is immutable.
- Numbered paragraphs, tracked changes tagged by item, and the states derived from the items.
- The perspectives a review declares and the analysis each section carries for them.
- Revisions: the canonical serialisation, SHA-256 and what each revision binds.
- Answer scopes, the effective resolution set, alternative sets and finalisation.
- Agreements given in a step pass before pass 1 (pass 0).
- Test vectors that let two implementations check each other.

[Back to contents](#contents)

### 2.2 Out of scope

- How the owner is taken through a pass, the page shape and the final-application rule: [Step pass](standard-queries.md#432-step-pass).
- What any one kind of document or reader needs: a domain skill owns its perspectives, markers, vocabulary and what blocks a final. A domain skill declares its own perspectives and readings, for example `lgl-track-review`'s legal set in `tn-agent-backpack`.
- How a surface draws the record: layout, panes, colour and controls.
- A change document's own format: `ki-authoring`'s [change format](../../../keystone/ki-authoring/references/standard-formats-change.md).

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Review record** | The folder that holds one reviewed document's index, passes, analyses and answers. **Standard:** this one, [4.1](#41-the-folder-and-its-files) |
| **Pass** | One immutable snapshot of the document under review, with the items open on it. **Standard:** this one, [4.4](#44-the-pass-file) |
| **Perspective** | One named way of reading the document, declared by the review. **Standard:** this one, [4.2](#42-perspectives) |
| **Item** | One proposal, one decision or one fact needed, with a stable tag. **Standard:** this one, [4.3](#43-paragraphs-items-and-states) |
| **Revision** | The full SHA-256 that identifies exact wording or content. **Standard:** this one, [4.7](#47-identity-and-revisions) |
| **Answer scope** | What one answers line resolves: accept, select, accept-paragraph, change, comment, confirm-account, accept-unverified, choose-set or final. **Standard:** this one, [4.8](#48-answers) |
| **Effective resolution set** | The applicable items resolved by a valid answer, a validated earlier answer or verification, the one test of finalisation. **Standard:** this one, [4.10](#410-the-effective-resolution-set-and-finalisation) |
| **Pass 0** | The agreements given in a step pass before the first pass was built. **Standard:** this one, [4.11](#411-agreements-before-pass-1) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 The folder and its files

One folder per reviewed document, in the work's working folder (for example `plan/review/<doc-id>/`), where `<doc-id>` is a stable kebab-case id such as `d11-2026-12`:

```text
<doc-id>/index.md                    one per document; mutable: the passes listed and the status
<doc-id>/pass-01.md                  one per pass, two digits; immutable once published
<doc-id>/pass-01.analysis-01.md      the analysis of that pass, one file per analysis revision; append-only
<doc-id>/pass-01.answers.jsonl       the answers to that pass, JSON Lines; written once
```

- **Who writes.** The builder writes the index, the pass and the analysis files. A reader, such as a review surface, writes only the answers file, once per pass, when the owner finishes the pass. A surface that may not yet write keeps the owner's answers locally and copies out the exact bytes the write would write; whoever records them records them unchanged.
- **Publication.** A pass is published only once `index.md` lists it under `passes`. Until then the builder may rewrite it. From listing, the pass file is immutable, whenever the owner first opens it: a correction is a new pass. An analysis file is immutable once its pass is listed and the analysis is listed beside it, and an answers file once written. A builder that has test vectors to match ([4.13](#413-test-vectors)) leaves the first pass unlisted until it matches them.
- **Item tags.** `X` followed by a number (`X4`), unique within a document and never reused, with the alternative-set suffix where a set applies (`X4.A`). Front matter uses scalars, lists, maps and lists of maps, nested as the pass shape in [4.4](#44-the-pass-file) shows (`baseline`, `counts`, `anchor`, `settled_by`, `basis`, `revisions`).
- **The index.** Front matter: `doc`, `title`, `perspectives` ([4.2](#42-perspectives)), `perspectives_rev`, `sets` (alternative sets, [4.10](#410-the-effective-resolution-set-and-finalisation)), `status` (`in-review`, `final` or `applied`), `current` (the pass number) and `passes` (a list of `{pass, file, built, summary}`). A domain skill may add fields of its own, such as the case or the sensitivity of the document, and `fact_policy` ([4.10](#410-the-effective-resolution-set-and-finalisation)); this standard fixes none of them beyond that.

[Back to contents](#contents)

### 4.2 Perspectives

A review declares the perspectives it reads the document from, so that each section is seen from each of them. This standard fixes no perspective: a domain skill or the review itself names them.

- **Declared in the index** as `perspectives: [{id, label}, ...]`, in the order they are shown. Each `id` is a stable kebab-case token and each `label` is the heading the reader sees. Labels are unique within the review. A domain skill may declare a named set and a review copy its entries into `perspectives`; the copy in the index is what binds.
- **One assessment per perspective per section.** A section's analysis carries exactly one labelled assessment for each declared perspective, in the declared order, and none for a perspective that is not declared.
- **Examples.** A change record reviewed by the owner, the maintainer and the user; a proposal reviewed by the client, delivery and finance; a design reviewed by one independent read. A domain skill declares its set, for example `lgl-track-review`'s legal set.
- **Versioned with the review.** The declared perspectives have a revision, the SHA-256 of the canonical object `{"kind":"perspectives","doc","perspectives":[{id,label},...]}` ([4.7](#47-identity-and-revisions)), written in the index as `perspectives_rev` and in every analysis file. Adding, removing, renaming or reordering a perspective is a revision: it is made by publishing a new analysis file for every section under the new revision, never by editing an existing one, and an analysis built under an earlier revision shows as stale. It changes no pass file, since a pass holds no analysis.

[Back to contents](#contents)

### 4.3 Paragraphs, items and states

- **Document.** One document, read as one surface, with a revision per pass and, in each pass, a baseline revision: the revision of the papers the pass was built from.
- **Numbered paragraphs, stable ids.** Every paragraph shows its number everywhere it appears. The id (`P005`) is stable across passes; the number follows paper order and may change, and the view says "was 5" where it did.
- **Items.** Each item is one proposal, one decision or one fact needed. Its `kind` is `change`, `decision` or `fact`; it has a stable tag, is anchored to a paragraph id and its original quoted words, and has a state: `settled`, `proposed` or `open`. Agreeing resolves exactly one item at the revision seen.
- **Paragraph states are derived, never chosen.** A paragraph is `agreed` only when every item anchored in it and every item those depend on is `settled`; `open` when any anchored item is `open`; otherwise `proposed`. An `agreed` paragraph carries no change markup. A fourth state, `baseline`, is the paper's current wording with no item and no answer yet: it reads as plain text with a quiet "not yet reviewed" mark. A baseline paragraph never counts towards agreed. A reader recomputes the state from the items and flags a disagreement.
- **Passes.** Each has a number, a baseline revision, the answers it was built from, what changed since the previous pass and why, and stays kept. Any two passes can be compared.

[Back to contents](#contents)

### 4.4 The pass file

`pass-NN.md` front matter:

```text
review: 2                    contract version
doc: <doc-id>
pass: 3
previous: 2                  absent on pass 1
built: 2026-12-08T16:10:00Z
baseline: { revision: <40-hex commit>, source: <path of the paper or tool that holds the text under review> }
answers_applied: [pass-02.answers.jsonl]   or, for agreements before pass 1: [{ step_pass: <path>, commit: <40-hex> }]
counts:
  items: { total: 14, settled: 6, proposed: 5, open: 3 }
  paragraphs: { agreed: 24, baseline: 8, proposed: 39, open: 11 }   derived, informative only
changes:                     what changed since the previous pass, and why
  - { id: P005, kind: edited, why: "taken from the owner's change in pass 2" }
  - { id: P014, kind: reopened, why: "depends on X3" }
items:
  - tag: X1
    kind: change             change | decision | fact
    title: "..."
    section: S03
    paras: [P005]
    anchor: { para: P005, quote: "the original words" }
    state: proposed          proposed | open | settled
    depends_on: []           item tags that must be settled first
    basis: null              fact items only: { statement, premise: required | supporting, evidence: [{ extract, extract_rev }] }
    settled_by: null         settled items only, see below
    context: "..."
    carried_from: 2          absent where new
    analysis: null           the section-analysis revision the item cites, or null
    options:                 decision items only, the recommended first
      - { letter: a, text: "...", recommended: true, confidence: high, reason: "...", after: "exact replacement wording", risk: "..." }
revisions:                   full sha256 for every paragraph id and item tag above
  P005: "sha256:..."
  X1: "sha256:..."
```

- **`changes` kinds** are `added`, `removed`, `edited`, `moved`, `state` and `reopened`.
- **`state`:** `proposed` is a change or decision awaiting an answer, `open` is a fact still needed, `settled` is resolved by an answer in an earlier pass, by verification or by a pass-0 agreement, and carried so its span stays visible.
- **`settled_by`** is `{pass: K, key: <tag>}` for an answer in pass K's answers, `{verified: [{extract, extract_rev, check, check_on}]}` for a fact verified against its evidence, or the pass-0 form in [4.11](#411-agreements-before-pass-1).
- **The analysis is not in the pass.** The pass is immutable, so what it says of its analysis is fixed at build: an item's `analysis` is the revision it was built to cite, and a later analysis changes no pass revision.

[Back to contents](#contents)

### 4.5 The body grammar

```text
## S03 | Section title

[P005 | 5 | proposed | box 3 item 2] Text {==settled words==}{#X0} and {--removed--}{++added++}{#X1} and a gap.
[P006 | 6 | agreed] Settled text, with no markup.
[P007 | 7 | open] Text with {??X2??} where the fact is still needed.
[P008.A | 8 | proposed | box 6 | set A] Wording for set A only.
```

- A section opens with `## S<nn> | <title>`, then optional domain lines ([4.14](#414-domain-profile-optional)), then a blank line. The analysis is not in the pass.
- A paragraph is `[<id> | <number> | <state>(| <place>)(| set <X>)] <text>`. The id matches `P\d+(\.[A-Z])?`, is never reused and carries a set suffix where the paragraph differs between sets. A continuation line is indented two spaces.
- **Every proposal is its own item.** `{--text--}` is removed and `{++text++}` added, against the previous pass's clean text; a removed and an added span that replace each other are one change, and its tag follows as `{#TAG}`. `{==text==}{#TAG}` is words settled by an earlier item, kept visible, so independently settled spans show. `{??TAG??}` is a gap that names a fact item. Every span is tied to one tag; a span with no tag is invalid.
- The `changes` list, not the body, says what was removed: the previous pass file holds the old text.

[Back to contents](#contents)

### 4.6 Analysis

The analysis is a separately versioned file, referenced and never edited, so that a pass can exist before its analysis does and stale analysis stays visibly stale until re-analysis finishes.

- **`pass-NN.analysis-RR.md`** (RR is the analysis revision) has front matter `doc`, `pass`, `pass_rev` (the pass revision it was built on), `analysis` (RR), `built`, `perspectives_rev`, `status` (`complete` or `partial`), `reassessed` (a list of `{section, why}`, including "unchanged" where an assessment did not change) and `sections` (a list of `{section, rev, covers}`: the section-analysis revision and the paragraph revisions it covers).
- **Its body** has one `## S03` block per section with one bullet for each declared perspective, in the declared order, the label as declared:

```text
## S03
- Owner: ...
- Maintainer: ...
- User: ...
```

- **Which analysis is current.** For each section, a reader uses the latest analysis file whose `pass_rev` is this pass's revision, whose `perspectives_rev` is the index's and whose `covers` equals the paragraph revisions of that section in this pass, **and** that is well-formed and complete for the section: front matter present, `status` exactly `complete` or `partial`, the section's block holding one bullet for each declared perspective in the declared order and no other, and the section-analysis revision and `perspectives_rev` it states equal to those the reader recomputes. A `partial` analysis stays shown as partial and is never read as complete; a missing, malformed or unknown-status analysis, or one whose stated revisions do not recompute, is treated as pending and the section says why. `current` is never a status in a file: it is derived, and a file that says it is invalid. Matching `covers` alone never upgrades a partial or malformed analysis. If there is none, the section shows "Analysis pending for this pass" with the nearest earlier analysis beside it, labelled stale and naming its pass. The visible state, current, pending or stale, is derived from the files only, so it can never disagree with a stored revision.
- **Why separate.** Making the analysis its own immutable artefact lets stale analysis show while the pass stays immutable. A builder may still publish the pass and its first analysis together, and then nothing is ever shown stale.

[Back to contents](#contents)

### 4.7 Identity and revisions

Every revision is a full SHA-256, written `sha256:<64 lower-case hex>`. A display may show the first eight hex characters; the short form is never an identity and is never written into an answer.

- **Canonical serialisation.** A revision is the SHA-256 of the UTF-8 bytes of a JSON object, written the same way by every builder and reader; the test vectors in [4.13](#413-test-vectors) are the check.
  - Keys sorted by Unicode code point; no whitespace outside strings; every key listed for the object kind is always present, and an absent value is `null`, never omitted; lists keep the order given; booleans are `true` and `false`; numbers are not used in a hashed object.
  - Strings are escaped minimally: `"` as `\"`, `\` as `\\`, and the control characters U+0000 to U+001F as `\b`, `\t`, `\n`, `\f`, `\r` or otherwise `\u00xx` with lower-case hex; `/`, DEL and every non-ASCII character are written raw as UTF-8, never as `\u` escapes.
  - No Unicode normalisation, no trimming and no line-ending conversion: a string holds exactly the characters it was given (a CRLF stays `\r\n`). A lone surrogate is invalid.
  - File revisions are the SHA-256 of the file's exact bytes (LF endings, no byte-order mark).
- **Source revision.** `baseline.revision`: the full 40-hex Git commit the papers were read at.
- **Pass revision.** The SHA-256 of the exact bytes of `pass-NN.md`, computed from the file, not written in it.
- **Paragraph revision.** Of `{"kind":"paragraph","doc","id","text","items","place"}`: `text` is the paragraph text exactly as in the pass body, markup included; `items` the sorted tags anchored in it; `id` carries its set suffix. It binds the proposed wording as shown.
- **Item revision.** Of `{"kind":"item","doc","tag","item","paras","proposal","options","anchor","depends_on","source","analysis","basis"}`. `item` is the kind. `proposal` is `{added, removed}` for a change item and `null` otherwise. `options` is the list of option objects, each with the seven keys letter, text, recommended, confidence, reason, after and risk, so option identities are bound. `anchor` is `{para, quote}`. `source` is `baseline.revision`. `analysis` is the section-analysis revision the item cites, or `null`. `basis` is `null` except for a fact item, where it is `{statement, premise, evidence}`.
- **Wording revision.** Of `{"kind":"wording","doc","tag","paras","readings","selected"}`. `readings` is the list, aligned with `paras`, of the complete reading of each paragraph after the accepted change, markup resolved, with the set-suffixed tag where a set applies. A fact link `[words](fact:id)` resolves to its words, and an unresolved gap stays as `{??TAG??}`. `selected` is `null` for a change item and, for a decision item, `{letter, text, after}`: the selected option's exact text and replacement wording. The full reading of the scoped paragraphs binds the target and the result at once, so the same words put in place of two different passages are different readings, and a selection binds the selected option's letter, text and replacement wording together with that target, so a change to the selected option cannot silently change what an earlier selection meant. A change elsewhere in the option list leaves the wording revision unchanged. Analysis, recommendation, confidence, risk and anchor stay outside it, so a re-analysis leaves it unchanged. It is the revision the pass-0 mapping compares.
- **Section-analysis revision.** Of `{"kind":"reception","doc","section","bullets","covers"}`. The kind string `reception` is the literal the object carries, whatever the analysis is called. `bullets` is the list of `{label, text}`, one for each declared perspective, exactly as written and in the declared order; `covers` is the paragraph revisions of the section the analysis was built on, in paper order. A change of the declared perspectives changes the bullets and so the revision.
- **Perspectives revision.** Of `{"kind":"perspectives","doc","perspectives"}`, where `perspectives` is the list of `{id, label}` in declared order.
- **Written by the builder, verified by the reader.** The builder writes every paragraph and item revision in the pass `revisions` map and every section-analysis revision in the analysis file. A reader recomputes them from the file and, on a mismatch, shows the pass as not verified and takes no answers on it, so two implementations agree before any answer is taken.
- **Validating answers.** An answer is validated against the immutable pass it names, by pass number and pass revision: its keys must exist there with the revisions given. It is then checked for applicability to the current candidate, key by key: the same revision applies; a different revision is shown as "not applicable to the current text" with the original quotation, and is never silently applied or discarded. An older pass's answers are never invalidated because they are not the latest pass's.

[Back to contents](#contents)

### 4.8 Answers

The answers file is JSON Lines, UTF-8, one JSON object per line, keys in the order shown, no insignificant whitespace, `\n` between lines and a final `\n`:

```text
{"review":2,"doc":"d11-2026-12","pass":3,"pass_rev":"sha256:…","baseline":"<40-hex>","answered_by":"<owner>","first_at":"…","last_at":"…"}
{"key":"X1","rev":"sha256:…","scope":"accept"}
{"key":"X2","rev":"sha256:…","scope":"select","option":"b","option_rev":"sha256:…"}
{"key":"P005","rev":"sha256:…","scope":"accept-paragraph","covers":["X1","X4"]}
{"key":"P006","rev":"sha256:…","scope":"change","text":"first line\nsecond line, spacing  kept"}
{"key":"S03","rev":"sha256:…","scope":"comment","text":"the owner's exact words"}
{"key":"doc","rev":"sha256:…","scope":"final"}
```

Key order for a line is `key, rev, scope, set, baseline, option, option_rev, covers, text`, only the keys that apply.

- **Verbatim.** The `text` of a change and a comment is a JSON string holding exactly what the owner typed: newlines, spacing, punctuation, quotes and every character, with no collapsing or trimming. A compact display is derived separately and never stored. The copied block, the answers file and the stored answer are the same bytes, and a stored answer round-trips to its block and back unchanged.

- **Scopes, each distinct.**
  - `accept` resolves exactly the one change item named, at its revision, and nothing else in its paragraph.
  - `select` resolves one decision item with the option id and the option's own revision (`option_rev`, the SHA-256 of that option object). A reader never infers the approved option from which is recommended.
  - `accept-paragraph` accepts the paragraph's current wording and resolves only the change items it names in `covers`. Its `rev` is checked against the **paragraph revision** of its key in pass N (a different object from any item revision). Every `covers` entry must be the tag of a change item that exists in pass N, is anchored in that paragraph (`anchor.para` is its key) and is applicable, common or in the chosen set. A line with an entry that is foreign (anchored in another paragraph), unknown, duplicated, not a change item, or outside the applicable set is rejected whole: it resolves nothing, and the reader says why. An empty `covers` accepts the paragraph's wording only, and is how a baseline paragraph is accepted. Any other open item in the paragraph stays open.
  - `change` and `comment` resolve nothing. A change with no text, or only whitespace, is not a decision: it shows as incomplete, counts as unresolved, is kept as a local draft and is never written; if one arrives it is ignored and reported.
  - `confirm-account` resolves one fact item as the owner's own account and nothing more ([4.10](#410-the-effective-resolution-set-and-finalisation)).
  - `accept-unverified` is a separate, explicit waiver for one fact item, bound to the item revision: `{"key":"X9","rev":"sha256:…","scope":"accept-unverified"}`. It is neither a resolution nor an evidence check. It lifts the block of a premise that is owner-confirmed only or `contested`, and nothing else: it cannot supply a missing `confirm-account`, satisfy a prerequisite, waive a `withdrawn` required premise, choose a set or declare the document final. Its control names the premise and says that proceeding leaves it unverified, and a generic agree never maps to it. The item goes in the final view by name with its state. This defines a recording mechanism only; whether a domain lets such a premise go final is the owner's open policy choice and not answered here.
  - `choose-set` selects the applicable alternative set.
  - `final` is valid only under the effective-resolution rule, with its `set` where the document has sets.

- **Answer uniqueness.** An answer is valid by its target and scope. `comment` is the one repeatable annotation; every other scope is once-only on a target, and `change` is among the once-only scopes though it resolves nothing.

  | Target | Repeatable | Once-only scopes |
  | --- | --- | --- |
  | Change item | `comment` | `change`, `accept` |
  | Decision item | `comment` | `change`, `select` |
  | Fact item | `comment` | `confirm-account`, `accept-unverified` |
  | Paragraph | `comment` | `change`, `accept-paragraph` |
  | Section | `comment` | none |
  | `doc` | none | `choose-set`, `final` |

  Any other scope for a target is rejected. A second line with the same key and once-only scope is a conflicting duplicate, and so is a `select` of one option beside a `select` of another. A resolution and a `change` on the same target conflict, since one says the wording is agreed and the other proposes different wording. Conflicts are checked after an `accept-paragraph` is expanded to the items its `covers` names: `P005 accept-paragraph covers [X1]` with `X1 change` conflicts exactly as `X1 accept` with `X1 change` does, and an `accept-paragraph` conflicts with a `change` on its own paragraph. The check does not depend on the order of the lines: there is no first-wins, last-wins or importer-order rule.

  In a conflict every line in it is ineffective: none enters the ERS or permits final, the target stays unresolved and the reader shows the reason. An `accept-paragraph` in conflict is rejected as a whole under the whole-line rule above. Ineffective is not deleted: the owner's words stay in the durable record, and a `change` in a conflict is kept and returned to the owner as a response. An item-level `change` or `comment` leaves the item unresolved, as [4.9](#49-building-the-next-pass) says. An `accept-paragraph` whose `covers` names an item that a direct `accept` also resolves is not a conflict: both accept the same item at the same revision, and it is resolved once.

- **The control says what is accepted.** A control names its target in its label, for example "Agree: this wording", "Agree: select option b" or "Agree: this paragraph's wording, resolves X1 and X4, leaves X2 open", and the label and the line record the same scope.

- **Counts.** A view shows unanswered, responded and resolved items separately. A responded item, one with a comment, a change with text or an unanswered sub-choice, is never resolved.

- **Anchored comments.** A comment keeps its paragraph id, original quotation and pass; if the text moved it shows stale, with the quotation.

[Back to contents](#contents)

### 4.9 Building the next pass

The next pass is built from pass N's answers, as a candidate:

- `accept` on a change item: the item becomes `settled`, its span becomes `{==…==}{#TAG}` or clean text. Nothing else moves because of it, and no other item in the paragraph is changed or hidden.
- `select` on a decision item: the item is `settled` with the option the answer names.
- `change`: the owner's exact text goes in as a new proposal, `proposed`, and comes back for the owner's yes; the item stays unresolved. `comment`: the item and paragraph keep their state, the reply goes in `changes.why`, and the item stays unresolved.
- No answer: carried as it was.
- Any settled item whose paragraph text, anchor or dependency changes is reopened, with the reason in `changes`.
- Every section's analysis is reassessed on the new text in a new analysis file; the builder says where it did not change.

[Back to contents](#contents)

### 4.10 The effective resolution set and finalisation

One rule decides finalisation. For pass N the **applicable items** are the common items plus, where the index has `sets`, the items of the one alternative set the owner selected for pass N; items of the other sets are neither counted nor applied. The **effective resolution set** (ERS) is the applicable items resolved by one of these, each validated:

1. **A line in pass N's answers:** `accept` on a change item, `select` on a decision item, `confirm-account` on a fact item, or a change item named in the `covers` of a valid `accept-paragraph`. A line is valid if its key exists in pass N, its `rev` equals the item's revision (the paragraph's, for `accept-paragraph`) in pass N, and it meets the answer rules in [4.8](#48-answers). `accept-paragraph` never resolves a decision or fact item: a line that covers one is rejected whole. `accept` on a fact item, `select` on a change item and every other mismatch of scope and kind are rejected.
2. **A carried-forward item.** An item `settled` in pass N with `settled_by: {pass: K, key}` keeps its historical answer and needs no fresh line. It is in the set if the line is found in pass K's answers and is valid against the immutable pass K, the item's revision in N equals that revision, its settled span is still in the paragraph and every item in its `depends_on` is itself in the set. If the revision or a dependency changed, the item is reopened in N, shown `proposed` with the reason, and is outside the set.
3. **A fact item verified against its evidence**, below.
4. **A pass-0 item with a checked mapping**, [4.11](#411-agreements-before-pass-1).

- **Dependency eligibility applies to every route.** Whichever route resolves it (a fresh line, a carried-forward answer, verification or a pass-0 mapping), an item is in the ERS only if every item in its `depends_on` is itself in the ERS. A reader computes this recursively. A dependency that is missing from pass N, not applicable, unresolved (a supporting fact left outside the set included) or part of a cycle makes the item ineligible, with the reason stated, and the item stays outside the set however valid its own answer. A fresh answer to an item whose prerequisite is not in the ERS is recorded and does not resolve it.
- **Finalisation.** The index `status` becomes `final` only when the owner's answers to pass N include a valid `final` line and every applicable item of pass N is in the ERS, with one exception: an unresolved fact item whose premise is `supporting` may stay outside it. Each such item is listed by name in the final record as accepted unresolved, so the owner sees what the document rests on without it. No other item is exempt: a `required` fact item, a change item and a decision item must all be in the ERS. A count of responded items, and a paragraph shown as agreed, never satisfy it; only the ERS does. One run then applies the agreed decisions to the papers together, separate from recording, and `status` becomes `applied`.
- **Baseline paragraphs.** Finalisation requires that none remain. Each is accepted, by `accept-paragraph` with an empty `covers` at its paragraph revision, or the `final` line carries the explicit list `"baseline":[{"key":"P012","rev":"sha256:..."}]` of every remaining baseline paragraph at its revision. There is no implicit whole-document acceptance. The final view shows that list with its paragraphs' text and count and the words "this accepts these paragraphs as they stand, unreviewed"; it is never filled in silently as a consequence of declaring final, and the record states that the owner accepted their wording without item-by-item review. It covers only common paragraphs and those of the chosen set. A paragraph whose revision changed since the line was made is not covered, and `final` is invalid with the reason `baseline-unreviewed`.
- **Alternative sets.** Where the index has `sets`, the owner selects the applicable one explicitly: `{"key":"doc","rev":<pass revision>,"scope":"choose-set","set":"A"}`, bound to pass N and its revision. The `final` line repeats `"set":"A"` and must match the `choose-set` line in the same answers file; with none, or a mismatch, `final` is invalid. The final run never chooses or combines sets itself. A paragraph that differs between sets is two lines sharing one id with a set suffix (`P005.A`, `P005.B`), and item tags, revisions and answer keys follow the suffix.
- **Fact items.** A fact item is a gap `{??TAG??}` or a marked premise. Its `basis` binds the statement the paper makes, the premise class (`required` if the paper rests on it, `supporting` if not) and the evidence as extract ids with `extract_rev`, the SHA-256 of the extract's exact bytes. Two acts settle a fact item, and they mean different things.
  - **Owner confirmation** (`confirm-account`): the owner confirms that the statement is their account. It is bound to the item revision, so to that statement and those extracts. It is never evidence that the statement is true, and a generic agree never settles a fact item.
  - **Evidential verification:** recorded by the builder on the extract with a `check` value from the evidence ladder ([4.14](#414-domain-profile-optional)). When every extract in the basis is `checked` or `corroborated` at the stated `extract_rev`, the builder writes the item `settled` with `settled_by: {verified: [...]}`; it is in the ERS with no line from the owner, and a reader re-reads the extracts and shows it verified only if they still say so at that revision.
  - **What blocks.** A required premise found `withdrawn` always blocks; a verified one never does; a `supporting` premise left unresolved never does and is listed. A required premise the owner has confirmed but that is not verified, or that is `contested`, blocks until the owner has also recorded the separate `accept-unverified` waiver on it ([4.8](#48-answers)), and then goes final listed by name with its state. A domain skill makes `contested` a flag and not a bar by declaring `fact_policy: {contested: flag}` in the index; the default is `block`. The final view lists every premise that went final as owner-confirmed only or contested, with its state.

[Back to contents](#contents)

### 4.11 Agreements before pass 1

Agreements reached in a step pass have no answers file in this contract. Pass 1 records them as `answers_applied: [{step_pass, commit}]`, the running answers file's path and its commit, and the items they settled carry `settled_by: {pass: 0, key: <tag>}`.

- **Change and decision items only.** The wording-revision mapping below applies to change and decision items. A historical generic agree on a fact item never settles it: such an item stays unverified and outside the ERS, carried as "Agreed earlier, not checked", unless a separate checked rule is written for it, and none is written here. No pass-0 wording acceptance creates the `accept-unverified` waiver or a `confirm-account`.
- **An evidenced mapping.** Validating the running answers file at its commit proves only that the record is unchanged, not that the pass-1 wording is what the owner approved. Each pass-0 item therefore carries `settled_by: {pass: 0, key: <tag>, source: {file, commit, answer_line, passage}, accepted_text_revision: <sha256>}`. `source` locates the accepted wording at its commit: the file, the commit, the recorded answer line, a `passage` (a paragraph id or anchor on the step page or proposal) and `accepts: {item: <tag>, option: <letter or null>}`, the scope the answer is said to carry. For an answer such as "agreed as drafted" the passage is the step page's paragraph at that commit together with the answer line. `accepted_text_revision` is a [wording revision](#47-identity-and-revisions), never the item revision.
- **Verified independently.** A reader shows the item as "Agreed before pass 1 (step pass)" and counts it in the ERS only if it finds, computing independently, that the file at that commit holds that answer line and that the line is an accepting answer scoped to exactly that item, to the selected option where the item is a decision, and to that passage, and that the wording revision of the located passage equals `accepted_text_revision`, and that this equals the wording revision of the item's current wording in the pass. A question, a comment, a refusal, a deferral or any ambiguous answer fails closed as "Agreed earlier, not checked", whatever its wording. A hash the builder wrote and the reader did not recompute from the source is not verification. The item reopens under the usual rules if the revision or a dependency changes.
- **Where the mapping cannot be established,** the item is carried as "Agreed earlier, not checked against this reading", outside the ERS. It still needs an answer in a pass to count, and is never settled merely because its tag exists.
- **Same words, different target.** Because the wording revision is of the whole reading, the same added text in a different place is a different revision and does not map; a re-analysis that leaves the reading unchanged keeps the mapping; and a change to the selected option's letter, text or replacement wording changes a selection's wording revision, so an earlier selection no longer maps; a change to another option does not.

[Back to contents](#contents)

### 4.12 How the step-pass safeguards are met

| Step-pass safeguard | How this record meets it |
| --- | --- |
| A response is not a resolution | A comment, a change with text, an empty change or an unanswered sub-choice leaves the item unresolved; views count unanswered, responded and resolved apart; finalisation counts only the ERS. |
| Answers are revision-bound | Every answers file names its document, source revision, pass and pass revision, and each line carries the full SHA-256 of the item or paragraph seen; an answer applies to that revision and to no other. |
| Panes are logical | The record is a view-independent set of files. Contents, document and call-outs are views of the same ids, answers and analyses, and the order of panes belongs to the surface. |
| The document between passes is a candidate snapshot | A pass is immutable and built as a candidate; the analysis is a separate append-only file naming the pass revision and the paragraph revisions it covers, so stale analysis stays visibly stale. The papers change only in the final run. |
| One decision per item | One line per item or paragraph per pass; a grouped choice is split into items. |
| Agreeing changes nothing on its own | An answer shows as a chip; text changes only when the next pass is built, and never settles the document as a whole. |
| Consent is narrow | `accept` resolves one item at one revision; `select` names the option and its revision; `accept-paragraph` resolves only what it names; no answer approves signing, sending, filing or release. |
| Settled text reopens | A change to a settled paragraph or its dependants reopens it with the reason. |
| Finalisation uses one set | The ERS, applicable items resolved by a valid line, a validated earlier answer, verification or a checked pass-0 mapping. |
| The owner's account is not evidence | `confirm-account` is distinct from verification. |
| The owner chooses sets | `choose-set` bound to the pass and repeated in `final`. |
| Verbatim owner words | Change and comment text is a JSON string kept losslessly. |
| Durable record | Every pass, analysis and answers file is a durable file, and no view is the only record. |

[Back to contents](#contents)

### 4.13 Test vectors

All fictional. They check the canonical rules in [4.7](#47-identity-and-revisions): a builder or reader that disagrees on any revision below is wrong or the rule is unclear. Each shows the canonical bytes, one line with no trailing newline, and the revision. The declared perspectives in these vectors are Owner, Maintainer and User, and every vector reproduces from the bytes shown. The same vectors are in [the vector file](standard-review-record.vectors.json), the machine-readable form: a builder or reader runs it, recomputing each revision from its `object`, and fails on any mismatch. A domain profile may carry its own vectors beside these, as different inputs with their own expected hashes and not as competing values for these: Family Outcomes keeps the legal-label V2, V4 and V6 of its change 14, section 4.9; its E6(g) is the same as V9 here.

**V1 Paragraph revision**, with two items, a place and a non-ASCII character kept as written.

```text
{"doc":"fx-2026-01","id":"P005","items":["X0","X1"],"kind":"paragraph","place":"box 3 item 2","text":"The tenant paid £100 on {--1 May--}{++2 May++}{#X1} and {==kept the receipt==}{#X0}."}
```

Revision: `sha256:d7d0cd12fd9e94b4065c08f1de60f442c68a4424b977e44cb236e40e35d5987e`

**V4 Section-analysis revision**, three declared perspectives in order. `covers` is V1's revision, then that of a second paragraph, P006, `sha256:1d8e6d60d789d87e02c801dd45c9c7e4d4228925b3173fa37669f2e61cc420dd`.

```text
{"bullets":[{"label":"Owner","text":"Reads the date as a minor correction."},{"label":"Maintainer","text":"May ask for the receipt."},{"label":"User","text":"Not affected."}],"covers":["sha256:d7d0cd12fd9e94b4065c08f1de60f442c68a4424b977e44cb236e40e35d5987e","sha256:1d8e6d60d789d87e02c801dd45c9c7e4d4228925b3173fa37669f2e61cc420dd"],"doc":"fx-2026-01","kind":"reception","section":"S03"}
```

Revision: `sha256:617c41df6bc8c57d6be2f445a37aff3d834cc3d2b9537bb0e0fcb21f16e0e619`

**V2 Item revision**, a change item with anchor, source and a cited analysis. Its `source` is `0123456789abcdef0123456789abcdef01234567`.

```text
{"analysis":"sha256:617c41df6bc8c57d6be2f445a37aff3d834cc3d2b9537bb0e0fcb21f16e0e619","anchor":{"para":"P005","quote":"on 1 May and"},"basis":null,"depends_on":[],"doc":"fx-2026-01","item":"change","kind":"item","options":[],"paras":["P005"],"proposal":{"added":"2 May","removed":"1 May"},"source":"0123456789abcdef0123456789abcdef01234567","tag":"X1"}
```

Revision: `sha256:516018cb0756d6015132126e943871687bf7148675eaee5f54e16437970c7753`

**V2b Item revision**, a decision item with two options; each has the seven keys, absent values `null`, in the order written.

```text
{"analysis":null,"anchor":{"para":"P005","quote":"paid £100"},"basis":null,"depends_on":["X1"],"doc":"fx-2026-01","item":"decision","kind":"item","options":[{"after":"2 May","confidence":"medium","letter":"a","reason":"It matches the receipt","recommended":true,"risk":"Low","text":"Keep the later date"},{"after":null,"confidence":null,"letter":"b","reason":null,"recommended":false,"risk":null,"text":"Keep the earlier date"}],"paras":["P005"],"proposal":null,"source":"0123456789abcdef0123456789abcdef01234567","tag":"X2"}
```

Revision: `sha256:98c2b8dc64f353775cccd7a7de7631a6667d7a23397bda921c493b19a8bbe7cb`. The `option_rev` of option b, the SHA-256 of its object alone, is `sha256:ac4e1dc5e03536a45e24b6df0c10a3338c93af735189ea92edabc45494739ca4`.

**V3 Set-suffixed item (X4.A)**

```text
{"analysis":null,"anchor":{"para":"P008.A","quote":"Wording for"},"basis":null,"depends_on":[],"doc":"fx-2026-01","item":"change","kind":"item","options":[],"paras":["P008.A"],"proposal":{"added":"for set A only","removed":""},"source":"0123456789abcdef0123456789abcdef01234567","tag":"X4.A"}
```

Revision: `sha256:c8baa652bb7bc72404c7e918634e8bb3a8b14e27c018016154ec4e175d638d38`

**V2c Item revision**, a fact item. `extract_rev` is the SHA-256 of the extract's exact bytes; the extract's `check` value is not in the revision.

```text
{"analysis":null,"anchor":{"para":"P007","quote":"paid £100"},"basis":{"evidence":[{"extract":"ext.example-receipt-2026-05-02","extract_rev":"sha256:59fa15d50e9118a03367860471e27a313e2c9d11ecf47ad50e030cc5142855c6"}],"premise":"required","statement":"The tenant paid £100 on 2 May."},"depends_on":[],"doc":"fx-2026-01","item":"fact","kind":"item","options":[],"paras":["P007"],"proposal":null,"source":"0123456789abcdef0123456789abcdef01234567","tag":"X3"}
```

Revision: `sha256:0e8708afca200cc89e68867266f30c3c0177611357c67efb4f936062b4884a19`

**V8 Wording revision**, the accepted reading of change item X1, one paragraph, `selected` null.

```text
{"doc":"fx-2026-01","kind":"wording","paras":["P005"],"readings":["The tenant paid on 2 May and the hearing is on 9 June."],"selected":null,"tag":"X1"}
```

Revision: `sha256:3fc6b2692c638e5c26bde58f8e76abaeb5f4d228a6ca99e05eeb819ddf931ea8`

**V9 Wording revision of a selection**, decision item X2 with option b selected, over the V8 reading. If the option text changes to "Keep the later date", the revision becomes `sha256:7fab95e570508f9bffe409f0a035c5d36d851890ce7faa76b48dc71ac71ff8db`, and an earlier selection no longer maps.

```text
{"doc":"fx-2026-01","kind":"wording","paras":["P005"],"readings":["The tenant paid on 2 May and the hearing is on 9 June."],"selected":{"after":null,"letter":"b","text":"Keep the earlier date"},"tag":"X2"}
```

Revision: `sha256:b08c56d041fb012cae1e663eaa332bb313a68cce2842786506286a75b2f5dfb9`

**V10 Perspectives revision**, the three declared perspectives of these vectors, in declared order.

```text
{"doc":"fx-2026-01","kind":"perspectives","perspectives":[{"id":"owner","label":"Owner"},{"id":"maintainer","label":"Maintainer"},{"id":"user","label":"User"}]}
```

Revision: `sha256:50969c472572955a385d5af13fe677f186e114865de3c9abd090d0a05f56a01f`

**V5 Pass-file revision**, the SHA-256 of the exact bytes of this file, LF endings, no byte-order mark, a final newline:

```text
---
review: 2
doc: fx-2026-01
pass: 1
baseline: { revision: 0123456789abcdef0123456789abcdef01234567, source: fictional.md }
---

## S01 | Example
form: FX1
part: box 1

[P001 | 1 | agreed] Settled text.
```

Revision: `sha256:5e66666317cdb4f7cf1fe70873d8c9f31d1a81be835197e8a8dd26930b2b69d6`

**V6 Answers file** (`pass-01.answers.jsonl`). The comment's `text` is `first line`, a newline, `second line, with trailing spaces` and three spaces, a newline, an empty line, a tab, `third, after a blank line and a tab "quoted" \ back\slash é`, a newline; it round-trips unchanged. Each line ends with `\n`, the last included.

```text
{"review":2,"doc":"fx-2026-01","pass":1,"pass_rev":"sha256:5e66666317cdb4f7cf1fe70873d8c9f31d1a81be835197e8a8dd26930b2b69d6","baseline":"0123456789abcdef0123456789abcdef01234567","answered_by":"Kris","first_at":"2026-12-08T16:00:00Z","last_at":"2026-12-08T16:05:00Z"}
{"key":"X1","rev":"sha256:516018cb0756d6015132126e943871687bf7148675eaee5f54e16437970c7753","scope":"accept"}
{"key":"X2","rev":"sha256:98c2b8dc64f353775cccd7a7de7631a6667d7a23397bda921c493b19a8bbe7cb","scope":"select","option":"b","option_rev":"sha256:ac4e1dc5e03536a45e24b6df0c10a3338c93af735189ea92edabc45494739ca4"}
{"key":"P005","rev":"sha256:d7d0cd12fd9e94b4065c08f1de60f442c68a4424b977e44cb236e40e35d5987e","scope":"accept-paragraph","covers":["X1"]}
{"key":"P006","rev":"sha256:1d8e6d60d789d87e02c801dd45c9c7e4d4228925b3173fa37669f2e61cc420dd","scope":"change","text":"Replacement text,\nwith a second line."}
{"key":"S03","rev":"sha256:617c41df6bc8c57d6be2f445a37aff3d834cc3d2b9537bb0e0fcb21f16e0e619","scope":"comment","text":"first line\nsecond line, with trailing spaces   \n\n\tthird, after a blank line and a tab \"quoted\" \\ back\\slash é\n"}
{"key":"X3","rev":"sha256:0e8708afca200cc89e68867266f30c3c0177611357c67efb4f936062b4884a19","scope":"confirm-account"}
{"key":"doc","rev":"sha256:5e66666317cdb4f7cf1fe70873d8c9f31d1a81be835197e8a8dd26930b2b69d6","scope":"choose-set","set":"A"}
{"key":"doc","rev":"sha256:5e66666317cdb4f7cf1fe70873d8c9f31d1a81be835197e8a8dd26930b2b69d6","scope":"final","set":"A"}
```

File SHA-256: `sha256:b36ca8e1bd90351629834ca9c11cb9c4c6356fd842529ed2e5c8cbfdb7a31d34`

**E7 Final line with a baseline list**, set A chosen and one baseline paragraph accepted unreviewed. Key order `key, rev, scope, set, baseline`; each entry is `{key, rev}`. One line ending `\n`:

```text
{"key":"doc","rev":"sha256:5ac8756939309b4e165e15a52fe3262fdac5c1a3b6f5a10b23323199f54f27a7","scope":"final","set":"A","baseline":[{"key":"P021","rev":"sha256:8294953c87717b94095e62309d92866285ae3f5d797072b06d00d0c9b9d12131"}]}
```

SHA-256 of those bytes: `sha256:bf58bbeaac50715c8d8b0976369263e85446f332d1a30801a504d0b243fd02c5`

**Effective resolution examples.** Revisions are shown as labels; answers are written `key scope`.

- **E1 Carried-forward items.** Pass 1's answers include `X1 accept` at R1. In pass 2, X1 is `settled` with `settled_by: {pass: 1, key: X1}`, its revision is still R1, its span `{==...==}{#X1}` is in the paragraph and it has no dependencies; one new item, X5, is `proposed`. Pass 2's answers are `X5 accept` and `doc final`. ERS(pass 2) = {X1, X5}: final is valid, though pass 2's answers hold no line for X1. If X1 had `depends_on: [X0]` and X0 was reopened, X1 is outside the set and final is invalid. If X1's revision in pass 2 is R2, the old answer does not carry and X1 is reopened.
- **E2 Accept-paragraph.** P010 has change items X6 and X7 and decision item X8. `P010 accept-paragraph covers [X6, X7]` puts X6 and X7 in the ERS; X8 stays outside, the paragraph does not read settled and final is invalid. `covers [X6, X8]` is rejected whole, so neither X6 nor X8 is resolved by it; only `X8 select` with an option id and its revision resolves X8. **E2b** An `accept-paragraph` on P010 whose `covers` names X14, a change item anchored in P011, is rejected whole, as is one that names X6 twice or an unknown tag; a `rev` that is X6's item revision and not P010's paragraph revision is rejected too.
- **E3 Fact items.** (a) X3, a required premise whose one extract reads `checked` at the stated `extract_rev`, is written settled by the builder and is in the ERS with no line from the owner. (b) X9, required, extract `extracted`, with `X9 confirm-account`: in the ERS as owner-confirmed only, and final is invalid until the owner answers the explicit decision on it, after which the final view lists X9 as owner-confirmed, not verified. (c) X11, required, extract `contested`, with `X11 confirm-account`: shown Contested and counted, and it blocks until that decision is answered unless a domain skill has made contested a flag. (c2) X13, required, extract `withdrawn`: always blocks, even with `X13 confirm-account`. (d) X12, a supporting premise left unconfirmed: does not block, and is listed. (e) `X9 accept` is rejected. (f) `X9 accept-unverified` with no `confirm-account` leaves X9 unresolved and outside the ERS. (g) X13, a `withdrawn` required premise, with both `confirm-account` and `accept-unverified`, still blocks.
- **E4 Alternative sets.** The index has sets A and B; items are X1 (common), X4.A and X4.B. Answers `doc choose-set A`, `X1 accept`, `X4.A accept`, `doc final set A`: the applicable items are X1 and X4.A, both in the ERS, so final is valid and the run applies those only. With no `choose-set`, or `doc final set B` against `choose-set A`, final is invalid.
- **E5 Baseline paragraphs.** P020 and P021 carry no item and no answer, so both are `baseline`. `P020 accept-paragraph covers []` at its revision makes P020 agreed. For P021 the final line lists `"baseline":[{"key":"P021","rev":"R21"}]`: valid, with 1 paragraph accepted unreviewed. If P021's revision becomes R22 before the final line is accepted, final is invalid with `baseline-unreviewed`.
- **E6 Pass-0 mapping.** (a) X2 carries `settled_by: {pass: 0, key: X2, source: {file: step-answers.md, commit: C1, answer_line: 14, passage: {para: "step page 4, paragraph 3"}}, accepted_text_revision: W1}`; both sides compute wording revision W1 and the file at C1 holds line 14, so X2 is in the ERS. (b) X3's current reading now hashes to W2: not mapped, "Agreed earlier, not checked against this reading", outside the set. (c) X4 has no `source` or `accepted_text_revision`: carried as (b), never grandfathered. (d) X5's answer was "agreed as drafted": the step page's paragraph at that commit with the answer line is an acceptable source. (e) **Same added text, different target.** A step answer accepted replacing the delivery date with "2 May", reading "The tenant paid on 2 May and the hearing is on 9 June." (V8, `sha256:3fc6b2692c638e5c26bde58f8e76abaeb5f4d228a6ca99e05eeb819ddf931ea8`). The pass's current item replaces the hearing date with "2 May", reading "The tenant paid on 1 May and the hearing is on 2 May.", `sha256:bcf24a2009112a066d6968bd4f2b39bac1b12f2f92ebde60f2c5edb001dbb10b`. The readings differ, so the item stays unverified. (f) **Re-analysis only.** The item's options, anchor, analysis and recommendation change but its reading is still the V8 reading: its wording revision is unchanged and it stays mapped. (h) **A question is not an acceptance.** X6's step-pass answer line reads "is this the right wording?" and the passage's wording revision equals `accepted_text_revision`: the hashes match, but the line is not an accepting answer, so X6 is "Agreed earlier, not checked" and outside the set. The same holds for a comment, a refusal, "later" and an answer that names a different item. (i) **Wrong option.** The step answer accepted option a of decision item X7 and the pass-0 record says option b: not mapped. (j) **Fact item with an old agree.** X9 is a fact item and the step answer was a generic "agreed" at the same wording: the hashes match, but X9 stays unverified, outside the ERS, and no waiver is implied. (g) **Decision item.** A selection of option b, "Keep the earlier date", has the V9 revision; if the selected option b changes to read "Keep the later date" the revision changes and the earlier selection no longer maps, whereas a change to option a alone leaves it as it was.
- **E8 Dependency eligibility.** X5 depends on X4, and X4 is `proposed` with no answer. A fresh `X5 accept` at its valid revision does not put X5 in the ERS, and final is invalid; with `X4 accept` as well, both are in the ERS. The same holds recursively (X6 depends on X5) and where X5 depends on a tag absent from pass N or on X6 in a cycle: X5 is ineligible with that reason.
- **E9 Pass-0 with a blocked prerequisite.** X8 has a fully checked pass-0 mapping but depends on X7, which is `proposed`. X8 is outside the ERS until X7 is resolved, though its mapping verifies.
- **E10 Supporting premise.** Every applicable item is in the ERS except X12, an unresolved fact item with a `supporting` premise. Final is valid and the final record lists X12 by name as accepted unresolved. If X12 were `required`, or if a change item X13 depended on X12, final would be invalid, X13 ineligible.
- **E11 Answer uniqueness.** Two `X2 select` lines naming options a and b are both rejected and X2 stays unresolved. `doc choose-set A` with `doc final set A` is valid. `X1 accept` together with `P005 accept-paragraph covers [X1]` is valid, and X1 is resolved once. An item `X1 change` alone is a response and X1 stays unresolved. An item `X1 comment` alone likewise. Two `X1 comment` lines are both kept. `X1 accept` with `X1 change` are both rejected and X1 stays unresolved, whatever their order in the file. `P005 accept-paragraph covers [X1]` with `X1 change` is a conflict whichever line comes first: the paragraph acceptance is rejected as a whole, X1 and the paragraph resolve nothing, the change is returned to the owner, and final is invalid. A `P006 change` with a `P006 accept-paragraph` conflicts in the same way.
- **E12 Analysis.** An analysis file with `status: current`, or with a missing perspective bullet, is pending with that reason. A `partial` file whose `covers` match shows as partial, not complete.

[Back to contents](#contents)

### 4.14 Domain profile (optional)

A domain skill may add a profile to this record. A profile adds to the core and never changes it; a record without one is complete.

- **Perspectives and readings:** the set the domain declares ([4.2](#42-perspectives)).
- **Form lines:** `form:`, `part:` and `sheet:` after a section heading, naming the part of a form the section fills.
- **The fact marker:** `[words](fact:<extract-id>)` in a paragraph, tying words to an extract, and the rule that an unmarked fact reads as unsupported.
- **The evidence ladder:** the `check` values an extract carries (`extracted`, `checked`, `corroborated`, `contested`, `withdrawn`) and which count as verified.
- **`fact_policy`:** whether a contested required premise blocks, set in the index ([4.10](#410-the-effective-resolution-set-and-finalisation)).
- **Vectors:** its own, beside the generic ones.

[Back to contents](#contents)
