---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-31T23:55:00Z
ki-status: in force
---

# Provider standard: Granola

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Provider binding: Granola](#41-provider-binding-granola)
    - [4.1.1 Owned notes and source boundary](#411-owned-notes-and-source-boundary)
    - [4.1.2 Coverage by time](#412-coverage-by-time)
    - [4.1.3 Folder routing](#413-folder-routing)
    - [4.1.4 Capture packages](#414-capture-packages)
    - [4.1.5 Repeat runs and waiting meetings](#415-repeat-runs-and-waiting-meetings)
    - [4.1.6 Acquisition fidelity](#416-acquisition-fidelity)
    - [4.1.7 Source retirement](#417-source-retirement)
    - [4.1.8 Execution and modes](#418-execution-and-modes)

## 1. Introduction

The provider reference of `ki-acquire` for Granola: it adds Granola's completeness and capability rules to the [common acquisition standard](standard-acquisition.md), and loads only for that provider. It governs one operation, a read-only import that takes each new meeting whole, or one older meeting named by its ID. Harbour's `ki-muninn` executes it as `granola import`, reading the receiving repository's `[muninn.granola]` settings, and its README and Harbour's Granola operator guide own commands, flags and defaults; the common acquisition standard owns the provider-neutral common contract.

Acquisition reads a principal's own Granola meeting notes through Granola's official remote MCP and writes each as a capture package in the receiving repository, without changing anything in Granola. The committed capture is the only record of a meeting taken. Beside the captures the receiver keeps one progress file, holding the time up to which meetings have been taken and the meetings still waiting; it lists no meeting already taken. An interrupted run is simply repeated.

The sources are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

What this provider standard adds to the common contract, and what it leaves to others.

### 2.1 In scope

- Which notes are acquired, and the source boundary.
- Coverage by time, and the meetings that wait.
- Folder routing and capture packages.
- Acquisition fidelity, screenshots included.
- Explicit omissions, and the grouped duplicate recordings a run names but does not take.
- Who may delete a meeting in Granola.

[Back to contents](#contents)

### 2.2 Out of scope

- The source-independent capture contract, curation and dispatch: the [common acquisition standard](standard-acquisition.md).
- The `chatgpt` provider: its [provider reference](standard-provider-chatgpt.md).
- Commands, flags and defaults: Harbour's `ki-muninn` README and its Granola operator guide.
- The durable lifecycle and its rationale: Knowledge Islands' Acquisition Process, named in [the sources file](sources.md).

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Owned note** | A meeting note of the connected principal's own; a note shared by someone else is out of scope. **Standard:** this one, [4.1.1](#411-owned-notes-and-source-boundary) |
| **Progress time** | The creation time up to which a receiver has taken meetings, `processed_until` in its progress file; a run takes only meetings created after it. **Standard:** this one, [4.1.2](#412-coverage-by-time) |
| **Waiting meeting** | A meeting created after an earlier progress time that could not be taken yet, named by its ID in the progress file, reported with its reason on each run and tried again on every run. **Standard:** this one, [4.1.5](#415-repeat-runs-and-waiting-meetings) |
| **Territory folder** | A Granola folder the receiver's settings map, by folder ID, to one territory; the owner's filing into it sets the meeting's route. **Standard:** this one, [4.1.3](#413-folder-routing) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 Provider binding: Granola

The Granola provider's rules, part by part.

[Back to contents](#contents)

#### 4.1.1 Owned notes and source boundary

Acquisition covers the connected principal's own meeting notes.

- Notes owned by someone else and shared with the principal are out of scope: exclude them without reading content or seeking another access path.
- If ownership cannot be established, exclude the note.

The official remote MCP is the source, and four read tools are the only reads: `search_meetings` to list owned notes, `get_meetings` for a meeting's details, `get_meeting_transcript` for its transcript and `get_meeting_attachment` for its screenshots.

- Listing calls `search_meetings` without `query` or `keywords`, so it browses newest first rather than ranking by relevance; a natural-language query or keyword search is exploratory, never an acquisition record.
- `list_meetings`, which Granola is withdrawing, is not an acquisition read.
- Stop when a required read changes shape.
- Import never changes provider state: it files, marks, archives and deletes nothing, and advertised mutation tools grant no authority.
- Credentials stay in the client credential store, and the import never starts a sign-in: a lapsed sign-in stops the run until the owner signs in again.

A transport failure is not an empty account: stop without moving the progress time. Accept an empty source only when a successful listing reports zero meetings.

[Back to contents](#contents)

#### 4.1.2 Coverage by time

A run's coverage is every owned meeting created after the progress time, together with the waiting meetings. The receiver keeps no list of meetings already taken, so nothing created on or before the progress time comes in by a routine run, except a waiting meeting.

How a run lists meetings:

- Browse `search_meetings` with `captured_by_me_only` set, over a date range that starts at least a day before the progress time and at least 30 days back, and ends the day after today, so the boundary is overlapped rather than missed. The 30-day look-back is what ends a wait after 30 days.
- Follow `next_cursor` with the same filters until none remains; a short or empty page ends nothing while a cursor is present.
- A listing whose `completion_status` is `incomplete`, or whose cursor fails to advance, is unfinished: stop the run without moving the progress time.
- An `upcoming_meetings` block, with its `evt_` calendar IDs, is never part of the listing.

How the progress time moves:

- Only after a finished listing, and only to the creation time of the newest meeting that listing returned, never to the run's own clock, so a meeting Granola has not listed yet is not passed over.
- A meeting that waits does not hold the time back; it is named in the progress file instead, under [4.1.5](#415-repeat-runs-and-waiting-meetings).
- A missing or unreadable progress time, an unfinished listing or a failed call stops the run with the time unmoved, so running it again is always safe.
- A listing-only preview writes nothing, the progress file included.

An older meeting comes in only when named by its ID, one at a time; that import leaves the progress time alone, skips the 15-minute settling check of [4.1.5](#415-repeat-runs-and-waiting-meetings), and captures a meeting in no territory folder into `_held/granola/`.

Load on the provider: make calls one at a time, spaced apart, and wait out a rate limit with a growing backoff before retrying only the failed call.

[Back to contents](#contents)

#### 4.1.3 Folder routing

The owner files each meeting into its territory's folder in Granola; the folder sets the territory, and so the keeper who receives it. The executor never guesses a territory from a meeting's content.

- Folder IDs, not names, are selectors: the receiver's settings map each folder's `fol_` ID to a territory, and a renamed folder keeps its route.
- A meeting is routed from the folders `search_meetings` and `get_meetings` return for it.
- A meeting in no territory folder is not taken by a routine run: it waits, reported by title and date with a suggested folder, and its notes and transcript are not read until the owner files it.
- A meeting whose folders map to more than one territory is captured once and held for owner routing; no folder order, folder name or repository priority decides between them.
- The same holds between receivers: no folder order, name or repository priority picks one, and a second repository mapping the same folder is a conflict for the owner to settle.

[Back to contents](#contents)

#### 4.1.4 Capture packages

Captures land in the receiving repository's capture root, one package for each meeting, under its territory.

- With `capture_root`, `store` and `folder_territories`, each meeting has one package at `<capture_root>/<territory>/granola/<date>--<title>--<meeting-id>/meeting.md`.
- A meeting with screenshots also has `attachments.json` beside `meeting.md`, listing each screenshot with its size and SHA-256; the screenshots themselves go, byte for byte, to the receiver's source store outside Git at the same path, under the common standard's [original files](standard-acquisition.md#44-preservation-and-originals).
- A meeting held for owner routing, or taken by its ID from no territory folder, goes under the `_held/granola/` folder beside `<capture_root>`, in its parent folder.
- A package delivered on to a Capital lands in its `+/_harbour/<YYYY-MM-DD>-<slug>/`, one lower-case folder with no subfolder, as `ki-repo-kb`'s [delivery rule](../../../repository/ki-repo-kb/references/standard-acquired-triage.md#41-delivery) sets.
- Without `capture_root` or `store`, nothing is captured: the run reports the missing setting.

A package is written beside its destination and moved into place whole, so a failure leaves no partial capture. What a capture holds: front matter carries the meeting ID, title, meeting, creation, update and acquisition times, the note's link where Granola gives one, transcript state, screenshot count, every folder membership, territory routes and participants; the body has the title, attendees, the owner's own notes, normalised notes and a readable transcript, kept as captured. The capture root is excluded from the Markdown linter, as the common standard's [capture package](standard-acquisition.md#41-the-capture-package) sets for captured packages, so the body is not held to lint.

[Back to contents](#contents)

#### 4.1.5 Repeat runs and waiting meetings

A repeat run must not redo or overwrite work already done, and must not treat a skip as a claim about the source.

- Before taking a meeting, find any capture of it by meeting ID wherever it is filed under the capture root or `_held/`; one still there is kept as it is, never overwritten. Taking it again needs that capture removed first, with Git keeping the earlier bytes.
- A meeting taken and later dispatched does not come back, because it is older than the progress time.
- A skip claims nothing about unchanged source content, and a missing identity never authorises deletion.

A new meeting that cannot be taken yet waits, named in the progress file and reported with its reason on every run:

- it is in no territory folder;
- it changed in the last 15 minutes, so it may still be recording or Granola still writing its notes; or
- Granola did not give it whole, under [4.1.6](#416-acquisition-fidelity).

Each run tries every waiting meeting again. A meeting stops waiting when it is taken, or when it drops out of the listing because the owner deleted it in Granola or it is over 30 days old; the run names each meeting that stops waiting, with that one combined reason.

Before filing a Slack huddle canvas, check whether Granola already holds the same meeting, and keep one note.

[Back to contents](#contents)

#### 4.1.6 Acquisition fidelity

A meeting is taken whole or not at all: its notes, the owner's own notes, its complete transcript with returned speakers and every screenshot come together, or the meeting waits. A transcript Granola says it holds but does not give leaves the meeting waiting; a meeting with no transcript records that state explicitly. The readable rendering is a working document, not Granola's internal record.

Screenshots are attachments:

- Reconcile Granola's screenshot count with the distinct attachment IDs listed and returned, and validate each image's true format.
- Keep the exact returned bytes, and list each screenshot's ID, filename, size and SHA-256 in the manifest; any mismatch, gap or screenshot too large to return leaves the meeting waiting.
- MCP bytes do not prove equality with desktop originals.

Current omissions, kept explicit: tags, audio, content version and deletion tombstone. Granola groups the recordings of one event under one result. A routine run does not capture an owned recording named only in its `duplicate_recordings.other_ids`; it names each such recording as not taken, with the meeting it is grouped under, and an import by that recording's ID takes it when it is wanted.

[Back to contents](#contents)

#### 4.1.7 Source retirement

Granola is only read. The executor never files, marks, archives or deletes a meeting there, and browser automation is no substitute. Deleting a captured meeting is the owner's own act in Granola, which they may take whenever they like once the capture is committed; capture or dispatch grants the executor no deletion authority. Keeping a meeting in Granola indefinitely is a valid outcome.

[Back to contents](#contents)

#### 4.1.8 Execution and modes

Granola's official remote MCP is the source adapter. Harbour's muninn (krisb/ki-cairn-harbour, `packages/ki-muninn/`) runs `granola import` from the receiving repository's `[muninn.granola]` settings and its progress file, and owns the commands, settings, routing execution and capture writes; its README and Harbour's Granola operator guide own the commands, flags, defaults and settings. This reference keeps the provider method.

- HELP explains without reading meeting content or changing Granola or repository state.
- AUDIT reviews supplied run evidence for a finished listing, a progress time moved only as far as the newest listed meeting, routing, waiting meetings and their reasons, transcripts, screenshots, omissions and absence of any Granola mutation. Do not contact Granola merely to complete an audit; missing evidence stays a named gap.
- CONFORM may publish the generated rubric but cannot invent folder mappings, move the progress time, contact Granola or grant deletion.
- EDUCATE explains coverage by time, the waiting meetings, folder routing, one capture per meeting, taking an older meeting by its ID, explicit omissions and the owner's deletion, and points to muninn for the commands. It does not acquire or mutate anything.
- REFRESH reads [the sources](sources.md), re-fetches the official Granola MCP documentation, inspects a separately approved read-only live schema, and updates this reference, the rubric and the review date together. It retains no meeting content or credentials.
- Granola account administration and connector management stay outside this skill.

[Back to contents](#contents)
