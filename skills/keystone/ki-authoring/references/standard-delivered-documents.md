---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-10T01:54:37Z
ki-status: in force
---

# Delivered documents

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Current understanding only](#41-current-understanding-only)
  - [4.2 Archived and superseded documents](#42-archived-and-superseded-documents)
  - [4.3 Comments and authorship](#43-comments-and-authorship)
  - [4.4 Briefs and the check](#44-briefs-and-the-check)
  - [4.5 Plain English](#45-plain-english)

## 1. Introduction

Use this standard whenever an agent produces an externally facing document, one that goes to people outside the work, such as a Word file, a generated outline or proposal, or a draft or export sent out. A delivered document speaks for the organisation that owns the work, so it says what is now understood and nothing about how it came to be: process text goes stale, history confuses the reader about what holds, and a tool's name misstates who stands behind the document. The sources behind these rules are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

What a delivered document may carry, and how a run that produces one is briefed and checked.

### 2.1 In scope

- Every externally facing document an agent or its runs produce, one that goes to people outside the work: office files, generated outlines and proposals, and drafts, exports, decks and PDFs sent out.
- Its body, headers, footers, comments, tracked changes and document properties.
- The documents it may draw on.
- The brief that produces it, and the check before it is passed on.

[Back to contents](#contents)

### 2.2 Out of scope

- Internal and historic records, which keep history by design, such as repository design records, change documents, roadmap and other records, work packages, journals and meeting minutes: their own format standards.
- Markdown syntax and formatting: the [Markdown authoring standard](standard-markdown.md).
- A white paper's argument and evidence: the [white-paper standard](standard-whitepapers.md).

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Delivered document** | An externally facing document an agent or its runs produce, one that goes to people outside the work, in any file format, as against an internal or historic record. **Standard:** this one, [2.1](#21-in-scope) |
| **Superseded document** | A document an archive or a later document has replaced, which no longer states where things stand. **Standard:** this one, [4.2](#42-archived-and-superseded-documents) |
| **Process text** | Text about how a document was made rather than what it says, such as a "generated from the website" footer, a build stamp or a note on the method. **Standard:** this one, [4.1](#41-current-understanding-only) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 Current understanding only

- **A delivered document states only the current understanding.** The reader needs what holds now; anything else must be read past and soon misleads.
- **No process text:** no "generated from" footers, build stamps or notes on how the document was made.
- **No narrative or history** of how a point was decided or changed, such as "as decided on…", "changed since v0.4" or "this draft…". That history belongs in the working records and in Git.

[Back to contents](#contents)

### 4.2 Archived and superseded documents

- **Archived and superseded documents have no bearing.** Nothing in a delivered document refers to them or draws on them, such as a "[from archived document]" placeholder: what they said may no longer hold, and the reader cannot tell which parts still do.
- **The latest documents decide where things stand.** A delivered document draws only on the current documents for its subject.
- **A change is flagged to the owner, never left in the document.** Where the latest documents differ from an earlier one, or a gap would otherwise be filled from an archived source, the producer raises it with the owner of the work and leaves the document stating only what the current documents support.

[Back to contents](#contents)

### 4.3 Comments and authorship

- **Only people's comments stay.** An agent or its runs add no comments to a delivered document; comments written by people are kept as they are.
- **No agent, model or tool is named anywhere** in the document: body, headers, footers, comments, tracked-change authors or document properties.
- **The author is the organisation that owns the work,** in the properties and wherever an author is shown. Where a policy requires production attribution, it goes in the supporting record, never in the document.

[Back to contents](#contents)

### 4.4 Briefs and the check

- **Every brief that produces a document carries these rules,** so that a run never has to infer them.
- **The producer checks the result before passing it on,** body, comments, tracked-change authors and properties included, and corrects any breach first. A document that fails the check is not delivered.

[Back to contents](#contents)

### 4.5 Plain English

- **A delivered document is in plain English** and makes sense without knowing the bots' system, under the [plain English rule](standard-authoring.md#47-plain-english-for-readers): no invented terms, tags, decision labels, change or step numbers or bot shorthand. A record or form that has a code is named by its title in plain words with its full code in brackets after it, never by the code alone or a shortened one, and a link, where one helps, sits on the plain words.
- **Terms of art stay,** under the same rule: a legal, medical, financial or technical term is kept in the word the rule, form or authority uses and explained in plain words, and only our own internal words are replaced.
- **Outside references are cited by plain title first,** with the formal reference in brackets after it, such as a court rule, practice direction, form, statute, case or standard, each explained in plain words on first use with why it matters.
- **Titles are names, never explainers,** under the same rule (NOUN-TITLES a): every title, heading and label names its subject with a noun or noun phrase, as "Contact" and never "Why contact should continue", and the explaining goes in the text beneath, in a court document or statement above all.
- **Faithful, not fluffed,** under the same rule: plain wording is as accurate and as careful in tone as the original, and rewritten text, legal above all, is reviewed point by point against the original so every point stays covered.
- **A filed court document keeps the court's form,** and the explanation goes in a short companion note; the document is not ready until the note is.
- **The check includes it:** the producer reads the result for system language and unexplained references before it goes, and every brief carries this rule too.

[Back to contents](#contents)
