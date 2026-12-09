---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-09T00:34:20Z
ki-status: in force
---

# Granola acquisition standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Owned notes and source boundary](#41-owned-notes-and-source-boundary)
  - [4.2 Complete identity enumeration](#42-complete-identity-enumeration)
  - [4.3 Folder routing](#43-folder-routing)
  - [4.4 Capture packages](#44-capture-packages)
  - [4.5 Repeat runs and amendments](#45-repeat-runs-and-amendments)
  - [4.6 Acquisition fidelity](#46-acquisition-fidelity)
  - [4.7 Acquired marker](#47-acquired-marker)
  - [4.8 Triaged-to-Captured moves](#48-triaged-to-captured-moves)
  - [4.9 Source retirement](#49-source-retirement)
- [5. Reference](#5-reference)
  - [5.1 Read tools and limits](#51-read-tools-and-limits)
  - [5.2 Capture paths](#52-capture-paths)
  - [5.3 The capture_moves table](#53-the-capture_moves-table)

## 1. Introduction

This standard adds Granola's completeness and capability rules to the `ki-acquire` common contract. It governs read-only import, the separately confirmed additive Acquired marker and the separately confirmed Triaged-to-Captured move. Harbour's `ki-muninn` executes them as `granola import`, `mark` and `images`, reading the receiving repository's `[muninn.granola]` settings, and its README and Harbour's Granola operator guide own commands, flags and defaults; `ki-acquire` owns the provider-neutral common contract.

Acquisition keeps no ledger, checkpoint, journal or flagged-identity file. The committed capture is the only record: its front matter carries the source identity, account binding, hashes and folder memberships, and Git history holds earlier bytes. An interrupted run is simply repeated.

In short, acquisition reads a principal's own Granola meeting notes through Granola's official remote MCP and writes each as a capture package in the receiving repository, without changing anything in Granola. Acquisition may be followed by one selected optional marking operation, which needs explicit confirmation each time: adding the meeting to an Acquired folder, or moving it from a Triaged to a Captured folder. The two are alternatives, and a repository declares one, never both. The rules run in that order. [4.1](#41-owned-notes-and-source-boundary) sets which notes are in and what the source is; [4.2](#42-complete-identity-enumeration) and [4.3](#43-folder-routing) say how to find every owned note and decide where it belongs; [4.4](#44-capture-packages) to [4.6](#46-acquisition-fidelity) say what a capture holds, where it lands, how a repeat run treats it and how faithful it must be; [4.7](#47-acquired-marker) and [4.8](#48-triaged-to-captured-moves) set the two alternative confirmed marking operations; and [4.9](#49-source-retirement) says why retiring a meeting from Granola stays a human act. The read tools and their limits, the capture paths and the `capture_moves` declaration are in [5.1](#51-read-tools-and-limits) to [5.3](#53-the-capture_moves-table).

The sources behind these rules are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

What this provider standard adds to the common contract, and what it leaves to others.

### 2.1 In scope

- Which notes are acquired, and the source boundary.
- Complete identity enumeration and folder routing.
- Capture packages, repeat runs and amendments.
- Acquisition fidelity, screenshots included.
- The confirmed Acquired marker and Triaged-to-Captured moves.
- The manual-release gate on retiring a meeting.

[Back to contents](#contents)

### 2.2 Out of scope

- The source-independent capture contract, curation and dispatch: `ki-acquire`'s common acquisition standard.
- Commands, flags and defaults: Harbour's `ki-muninn` README and its Granola operator guide.
- The durable lifecycle and its rationale: Knowledge Islands' Acquisition Process, named in `ki-acquire`'s sources.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Owned note** | A meeting note of the connected principal's own; a note shared by someone else is out of scope. **Standard:** this one, [4.1](#41-owned-notes-and-source-boundary) |
| **Global UUID set** | The reconciled set of owned-note UUIDs over every date window and live folder; the coverage authority. **Standard:** this one, [4.2](#42-complete-identity-enumeration) |
| **Acquired folder** | An owner-controlled private folder whose membership marks a meeting as dealt with. **Standard:** this one, [4.7](#47-acquired-marker) |
| **Captured folder** | A territory's private folder paired with its Triaged folder in `capture_moves`; membership counts as done. **Standard:** this one, [4.8](#48-triaged-to-captured-moves) |
| **Manual-release manifest** | The exact list of meetings a human may delete in Granola, with account, UUIDs and source-version hashes. **Standard:** this one, [4.9](#49-source-retirement) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

[Back to contents](#contents)

### 4.1 Owned notes and source boundary

Acquisition covers the connected principal's own meeting notes.

- Notes owned by someone else and shared with the principal are out of scope: exclude them without reading content or seeking another access path.
- If ownership cannot be established, exclude the note.

The official remote MCP is the source, and its read tools are the only reads.

- Acquisition allowlists its read tools: account, folders, owned-note date-window browsing through `search_meetings`, meeting details in batches of at most ten, paged transcripts, and screenshots in batches of at most five ([5.1](#51-read-tools-and-limits)).
- Enumeration calls `search_meetings` without `query` or `keywords`, so it browses newest first rather than ranking by relevance; a natural-language query or keyword search is exploratory, never an acquisition record.
- `list_meetings`, which Granola is withdrawing, is no longer an acquisition read.
- Stop when a required read changes shape.
- Import never changes provider state; unrelated advertised mutation tools grant no authority.
- Credentials stay in the client credential store.

`CLIENT_HTTP_NOT_IMPLEMENTED` is a transport failure, not an empty account: restart the `mcporter` daemon once and retry the same read, then stop if it still fails. Accept an empty source only when a successful listing reports zero meetings.

[Back to contents](#contents)

### 4.2 Complete identity enumeration

Complete history is a reconciled set, not one response, because a single page or window can be short, empty or saturated while more remains. Browse the global population with `search_meetings` over explicit ISO-date windows ([5.1](#51-read-tools-and-limits)):

- Give both `from_date` and `to_date`, with `captured_by_me_only` set and `limit` at its cap of 100.
- Follow `next_cursor` with the same filters until no cursor remains; a short or empty page ends nothing while a cursor is present.
- A window whose `completion_status` is `incomplete` is saturated: split it and browse each half afresh until every leaf completes, failing closed if a single date stays incomplete.
- A cursor that expires, after 15 minutes, fails its leaf, which is browsed again from its first page.
- Repeat for every live folder through `folder_id`, overlap boundaries by one date, and deduplicate by UUID.
- Do not claim completeness while any leaf is missing, saturated or failed.

What does and does not belong to the set:

- Windows end no later than today, and an `upcoming_meetings` block, with its `evt_` calendar IDs, is never part of the set.
- Granola groups the captures of one event under one result: a UUID named only in its `duplicate_recordings.other_ids` joins the set once the principal's ownership of it is established, and is otherwise excluded under [4.1](#41-owned-notes-and-source-boundary) and reported.

Load on the provider: keep to at most two concurrent `search_meetings` calls across the account, and retry only a failed call, one at a time, as its rate-limit error directs.

[Back to contents](#contents)

### 4.3 Folder routing

The global UUID set is the coverage authority; complete folder-scoped sets supply routing evidence. A UUID absent from every complete folder set is unfoldered.

**Folders are named by ID.**

- Folder IDs, not names, are selectors.
- A `folder_id` browse takes in the folder's nested folders, so a folder-scoped set includes its descendants' meetings; each meeting's returned folders, read with the folder listing's `parent_folder_id`, say which folder holds it.
- Granola names folders by `fol_` IDs, and settings, routing evidence and capture front matter name each folder by its `fol_` ID, with its legacy UUID beside it where one is known.
- A selector given as a legacy UUID is accepted only while Granola still resolves it to a live folder, and counts as the same folder as its `fol_` ID, never as a second one. A selector that resolves to no live folder fails closed.

**What a receiver declares.**

- A receiver's importer settings declare `folder_ids` and its `unfoldered` and `residual` policies. Each accepts `true`, `false` or `"flag"`; a flag reports UUID, title, date and folder evidence without reading details or transcripts, and is never counted as acquired.
- Conflicting receiver claims fail closed for human selection; no lexical order, folder name or repository priority decides.
- Duplication across receivers needs explicit `duplicate_folder_ids` in each.

[Back to contents](#contents)

### 4.4 Capture packages

Captures land in the receiving repository's capture root, one package for each meeting, under its territory ([5.2](#52-capture-paths)).

- With `capture_root` and `folder_territories`, each meeting has one package at its territory's Granola folder under `<capture_root>`, with screenshots and their checksum manifest beside it.
- A package delivered on to a Capital lands in its `+/_harbour/<YYYY-MM-DD>-<slug>/`, one lower-case folder with no subfolder, as `ki-repo-kb`'s [delivery rule](../../../repository/ki-repo-kb/references/standard-acquired-triage.md#41-delivery) sets.
- A meeting whose folders map to several territories, or to an unmapped folder, goes under the repository's top-level `_held/granola/`, or `_held/<territory>/granola/`, beside `<capture_root>`, for owner routing.
- Without `capture_root`, nothing is captured: the run reports the missing setting.

What a capture holds: front matter carries identity, provenance, every folder membership, territory routes, hashes and omissions; the body has the title, attendees, normalised notes and a readable transcript, kept as captured. The capture root is excluded from the Markdown linter, as `ki-acquire`'s [capture package](../../../keystone/ki-acquire/references/standard-acquisition.md#41-the-capture-package) sets for captured packages, so the body is not held to lint.

[Back to contents](#contents)

### 4.5 Repeat runs and amendments

An ordinary repeat run must not redo or overwrite work already done, and must not treat a skip as a claim about the source. The exceptions are a recent-changes read and a deliberate refreshing import, which may rewrite an existing capture as the rules below set out.

- Over an explicit date window, members of the Acquired folder, or of any declared Captured folder, are skipped on membership alone, before any content read.
- A recent-changes window, `ki-muninn`'s default, may instead read Captured members, so that a meeting filed straight into Captured is captured and one Granola has updated since its capture is refreshed.
- Otherwise an existing capture is found by UUID wherever it is filed beneath the capture directory and kept, not overwritten.
- A deliberate refresh rewrites it in place at its existing path and keeps a transcript the provider no longer returns; a refresh may also re-read Acquired and Captured members.
- Several captures of one meeting, or a capture bound to another account, are always kept and reported.
- A skip claims nothing about unchanged source content, and a missing identity or changed entitlement never authorises deletion.

[Back to contents](#contents)

### 4.6 Acquisition fidelity

Each capture preserves what the MCP faithfully returns: privacy-minimised account and workspace provenance, meeting UUID, title, date, participants, folder evidence, notes, the complete transcript with returned speakers, request and content hashes, and explicit omissions. Current omissions are source URL, creation and update timestamps, tags, audio, content version and deletion tombstone. The readable rendering is a working document, not Granola's internal record.

Screenshots are attachments:

- Reconcile the listing count with distinct attachment UUIDs, validate each image's base64 and true format, and keep the exact returned bytes with a manifest of expected count (including zero), UUIDs, filenames, sizes and SHA-256.
- Conflicting bytes for an existing attachment fail closed.
- MCP bytes do not prove equality with desktop originals; `ki-muninn granola images` preserves separately exported originals.

[Back to contents](#contents)

### 4.7 Acquired marker

The optional `acquired_folder_id` names an owner-controlled private folder, distinct from every territory selector. Its membership marks a meeting as dealt with. A repository declares either `acquired_folder_id` or [`capture_moves`](#48-triaged-to-captured-moves), never both. No import marks implicitly.

Marking, `ki-muninn granola mark`, previews an exact window and optional UUID set; only an explicit confirmation invokes `add_note_to_folder`.

- Before adding, verify the account, the folder's privacy, a single committed capture and its files, an available transcript, fresh hashes matching the capture's front matter, screenshot UUIDs and bytes, and unchanged original memberships; then read back the original memberships plus Acquired.
- Failures stay visible without blocking independent successes.
- The marker removes no membership and grants neither reconciliation nor retirement.

[Back to contents](#contents)

### 4.8 Triaged-to-Captured moves

Instead of `acquired_folder_id`, a repository may declare `capture_moves`, a table pairing each territory's Triaged folder ID with that territory's private Captured folder ID ([5.3](#53-the-capture_moves-table)).

- Pairs are declared by ID, because a renamed folder keeps its ID but changes its title.
- The table requires `capture_root` and `folder_territories`.
- Both folders of a pair must be in `folder_ids` and map to the same territory, and each folder appears once across the table, so Triaged and Captured are always distinct.
- Every Captured folder must be owner-controlled and private with audience `only you`, checked at import, at marking and again before each move.
- A repository uses `capture_moves` or `acquired_folder_id`, never both; declaring both is refused.

Captured membership counts as done, as Acquired membership does: import skips the meeting on membership alone, and marking reports it as already captured. A meeting is moved only from exactly one declared Triaged folder. A meeting in several Triaged folders, in Triaged and Captured together, or in no declared Triaged folder stays an exception with its reason.

How a move runs:

- Marking previews; only an explicit confirmation writes. Before any write, Granola must advertise both `add_note_to_folder` and `remove_note_from_folder`.
- Each meeting first passes the same verification as the [Acquired marker](#47-acquired-marker).
- The move then adds the meeting to Captured and reads back exactly its original memberships plus Captured; only then does it remove the meeting from Triaged and read back exactly its original memberships without Triaged and with Captured.
- If the addition fails or does not show, the meeting stays in Triaged. If the removal fails or does not show, the meeting stays in both folders. Either way it is reported, never left in neither folder, and independent successes continue.

Marking never rewrites captures, so a capture's front matter keeps the Triaged folder until it is refreshed. The move deletes nothing from Granola and grants neither reconciliation nor retirement.

[Back to contents](#contents)

### 4.9 Source retirement

Retirement is separate from acquisition and marking, and Granola exposes no safe archive or delete API. The executor may only produce an exact manual-release manifest and stop; a human deletes the listed meetings in Granola. Browser automation is not a substitute.

A meeting enters the manifest only after a full-history refreshing import that re-reads Acquired and Captured members across every receiver, with:

- each capture committed and unchanged;
- its detail and transcript available;
- routing resolved; and
- for screenshot-bearing notes, a fresh desktop export matching the committed manifest in count, UUIDs and bytes. Unknown screenshot presence excludes it.

The manifest names one account, each UUID and its source-version hash, and needs explicit human approval immediately before deletion; any later change invalidates the affected entries. Keeping a meeting in Granola indefinitely is a valid outcome.

[Back to contents](#contents)

## 5. Reference

Precise detail that the rules in section 4 point to. It adds no rule; each part is read with the rule that cites it.

### 5.1 Read tools and limits

The read tools of [4.1](#41-owned-notes-and-source-boundary) and the limits of [4.2](#42-complete-identity-enumeration).

| Read | Tool or setting | Limit |
| --- | --- | --- |
| Owned-note browsing by date window | `search_meetings`, without `query` or `keywords`, with `from_date`, `to_date` and `captured_by_me_only` | `limit` 100, its cap; at most two concurrent calls across the account |
| Continuing a browse | `next_cursor`, with the same filters | A cursor expires after 15 minutes |
| Folder browsing | `folder_id` | Overlap boundaries by one date |
| Meeting details | Batched reads | At most ten in a batch |
| Transcripts | Paged reads | |
| Screenshots | Batched reads | At most five in a batch |

[Back to contents](#contents)

### 5.2 Capture paths

Where a capture lands, as [4.4](#44-capture-packages) sets it.

| Case | Path |
| --- | --- |
| A meeting's package | `<capture_root>/<territory>/granola/<date>--<title>--<uuid>/meeting.md`, with screenshots and their checksum manifest beside it |
| A package delivered on to a Capital | `+/_harbour/<YYYY-MM-DD>-<slug>/` |
| A meeting with several territories or an unmapped folder | `_held/granola/` or `_held/<territory>/granola/`, beside `<capture_root>` |

[Back to contents](#contents)

### 5.3 The capture_moves table

The declaration of [4.8](#48-triaged-to-captured-moves), pairing a Triaged folder ID with its Captured folder ID.

```toml
[muninn.granola.capture_moves]
"<triaged-folder-id>" = "<captured-folder-id>"
```

[Back to contents](#contents)
