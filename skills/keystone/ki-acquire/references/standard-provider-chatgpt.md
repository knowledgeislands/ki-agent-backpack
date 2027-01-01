---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2027-01-01T00:20:00Z
ki-status: in force
---

# Provider standard: `chatgpt`

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Runtime binding: ChatGPT](#41-runtime-binding-chatgpt)
    - [4.1.1 Readable source](#411-readable-source)
    - [4.1.2 Coverage and end point](#412-coverage-and-end-point)
    - [4.1.3 Routing](#413-routing)
    - [4.1.4 Fidelity](#414-fidelity)
    - [4.1.5 Source retirement](#415-source-retirement)
    - [4.1.6 Execution and modes](#416-execution-and-modes)

## 1. Introduction

The provider reference of `ki-acquire` for the `chatgpt` provider: its coverage and capability rules, added to the [common acquisition standard](standard-acquisition.md) and loaded only for that provider. A capture is the digest the receiving repository's capture route writes from an accessible conversation, or a full-thread snapshot when one is requested. The capture is the only record, as the common contract sets: keep no checkpoint, mark file, intake receipt or conversation index beside it.

The sources are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

What this provider standard adds to the common contract, and what it leaves to others.

### 2.1 In scope

- The readable source a capture may be taken from, including the one browser read it allows.
- A capture's coverage, its end point and its linked segments.
- Routing a capture to a territory.
- Fidelity of what a capture preserves.
- Archiving a conversation after a verified capture, and the owner-approved list that deleting one needs.

[Back to contents](#contents)

### 2.2 Out of scope

- The source-independent capture contract, curation and dispatch: the [common acquisition standard](standard-acquisition.md).
- The Granola provider: its [provider reference](standard-provider-granola.md).
- Local paths, capture steps and publication authority: the receiving repository's guides.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Capture** | The digest the receiving repository's capture route writes from an accessible conversation, or a requested full-thread snapshot; the only record. **Standard:** this one, [1](#1-introduction) |
| **End point** | The inclusive last substantive message a capture covers, recorded in its README front matter. **Standard:** this one, [4.1.2](#412-coverage-and-end-point) |
| **Linked segment** | A later dated capture covering only new substantive knowledge after the previous end point. **Standard:** this one, [4.1.2](#412-coverage-and-end-point) |
| **Safe-to-delete verdict** | The answer of the check run on a capture once it is verified at a named Git revision; a yes verdict authorises archiving the conversation, never deleting it. **Standard:** this one, [4.1.5](#415-source-retirement) |
| **Approved deletion list** | A named list of archived conversations that the owner has approved for deletion; the only authority to delete one. **Standard:** this one, [4.1.5](#415-source-retirement) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 Runtime binding: ChatGPT

The ChatGPT provider's rules, part by part.

#### 4.1.1 Readable source

Capture only conversation text the runtime can actually read, an official account export kept outside Git, or the owner's own stored conversation record read under the one browser case below. An account export is a bounded snapshot, not proof of complete project membership.

The one browser case: the runtime may read the owner's own stored conversation record in the owner's own signed-in ChatGPT session, read-only, one conversation at a time and at a gentle rate, and checks each record it reads by hash against the copy stored in the capture. OpenAI's terms of use forbid automatically or programmatically extracting data from its services; the owner accepts the risk this narrow read carries under those terms. The case grants nothing wider: any other browser scraping, any other account's conversations and any undocumented private API stay banned, and opaque local-store records and interface titles are never conversation content.

[Back to contents](#contents)

#### 4.1.2 Coverage and end point

A first capture digests the thread through its last substantive message before the request. A later capture covers only new substantive knowledge strictly after the previous end point, as a dated linked segment; a request repetition or capture administration is not new knowledge. A full-thread snapshot is a new linked capture, never an overwrite of an earlier digest.

The digest's README front matter records the end point: the inclusive last substantive message, with its message ID, timestamp or an exact distinctive excerpt as available, together with the capture scope, sequence and previous capture. On retry, read that front matter: an unchanged complete capture is a no-op, a partial one is finished in place, and new material starts the next segment. A filename or date alone is not an end point; an ambiguous boundary stops for resolution.

[Back to contents](#contents)

#### 4.1.3 Routing

Route from the project name, conversation evidence and territory context. A project name establishes intent but is not authority on its own; an unknown or conflicting route stays visible for review rather than defaulting to any territory. Renaming a project never re-routes earlier captures.

[Back to contents](#contents)

#### 4.1.4 Fidelity

Preserve reasoning, decisions, actions, assumptions, uncertainties and the owner's corrections in proportion to the material, keeping source statements, assistant hypotheses and verified findings distinct. Record thread start, last message and capture dates separately and only to evidenced precision; unknown stays unknown. Quote only exact accessible words. Preserve required attachments as exact originals under the common contract, and list omitted ones. Never fabricate timestamps, messages or public URLs from internal identifiers.

[Back to contents](#contents)

#### 4.1.5 Source retirement

Deletion stays on the owner's word. Once a capture is verified at a named Git revision, a safe-to-delete check runs against it, and a yes verdict authorises archiving that conversation in ChatGPT, which can be undone, and nothing more. Capture success alone, or a stale, partial or ambiguous capture, authorises no archiving. An archived conversation is deleted only when it is named on an approved deletion list, and only as that list names it. A conversation under a legal hold or tied to live proceedings never goes on a deletion list, whatever its verdict.

[Back to contents](#contents)

#### 4.1.6 Execution and modes

A ChatGPT capture has no executable importer: the receiving repository's capture route governs it, such as Harbour's ChatGPT operator guide and its `CAPTURE.md` (krisb/ki-cairn-harbour), which own the steps, paths and publication authority. This reference keeps the provider method. Acquisition reads ChatGPT and changes it only as [4.1.5](#415-source-retirement) allows: archiving a conversation on a yes safe-to-delete verdict, and deleting an archived one named on an approved deletion list.

- AUDIT reviews supplied capture evidence against the rubric's CHATGPT family. Missing coverage or end-point evidence stays a named gap; do not contact ChatGPT merely to complete an audit.
- CONFORM may publish the generated rubric but cannot invent routes, content, end points, verdicts or deletion lists.
- EDUCATE explains digest versus full-thread coverage, the front-matter end point, linked segments, routing, the one browser read, and archiving on a verified capture before deletion from an approved list.
- REFRESH re-reads [the sources](sources.md), inspects only official capability documentation and privacy-minimised schemas, updates this reference and the rubric when supported behaviour changes, and records the review date.
- [`ki-env-housekeeping`'s ChatGPT runtime reference](../../../environment/ki-env-housekeeping/references/standard-runtime-chatgpt.md) owns opaque local-store evidence, which is never conversation content.
- Other ChatGPT account administration, such as project renaming, stays outside acquisition authority, as do archiving and deletion beyond [4.1.5](#415-source-retirement).

[Back to contents](#contents)
