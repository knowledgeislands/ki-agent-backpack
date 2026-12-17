---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-08T23:29:34Z
ki-status: in force
---

# Common acquisition standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 The capture package](#41-the-capture-package)
  - [4.2 Scope and coverage](#42-scope-and-coverage)
  - [4.3 Identity and routing](#43-identity-and-routing)
  - [4.4 Preservation and originals](#44-preservation-and-originals)
  - [4.5 Verification and reporting](#45-verification-and-reporting)
  - [4.6 Staging and curation](#46-staging-and-curation)
  - [4.7 Authority](#47-authority)
  - [4.8 Receiver-local triage](#48-receiver-local-triage)

## 1. Introduction

How knowledge is brought in from outside, whatever its source: what a capture holds, how it is preserved and verified, how a port stages it, and how its receiver triages it. Curating captures into cards, and dispatch, belong to Harbour (cairn.harbour). Provider skills add each source's own completeness and capability rules. The sources behind these rules are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

The source-independent contract for capture.

### 2.1 In scope

- The capture package as the only record of what was acquired.
- Scope, coverage, identity and routing of a capture.
- Preservation of material and originals, and verification before completion is claimed.
- Staging in a port.
- The receiver's own triage of what it received.

[Back to contents](#contents)

### 2.2 Out of scope

- Each provider's completeness, capability limits and mutations: [`ki-acquire-chatgpt`](../../../acquire/ki-acquire-chatgpt/SKILL.md) and [`ki-acquire-granola`](../../../acquire/ki-acquire-granola/SKILL.md).
- Full-session capture of agent sessions: [the agent-session acquisition standard](standard-agent-session-acquisition.md).
- Pulse capture, scan and triage of public signals: [the Pulse standard](standard-pulse.md).
- A Knowledge Base's packet intake handling: `ki-repo-kb`.
- Local paths, publication authority and environment steps: the receiving repository's guides.
- The durable lifecycle and its rationale: Knowledge Islands' Acquisition Process, named in the sources file.
- Curating captures into cards, its pace, and dispatch: Harbour (cairn.harbour).

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Capture package** | A transient, faithful preservation of an authorised source scope, and the only record of what was acquired until curation empties it. **Standard:** this one, [4.1](#41-the-capture-package) |
| **Coverage** | What a capture holds of its source: supplied text, a URL reference, a bounded digest, a partial source or a complete export. **Standard:** this one, [4.2](#42-scope-and-coverage) |
| **Port** | A capture point, which may also be a knowledge-capture staging area. **Standard:** this one, [4.6](#46-staging-and-curation) |
| **Staging area** | A port's area where captured meaning is curated into knowledge cards before it is reconciled into the owning repositories' canonical graphs. **Standard:** this one, [4.6](#46-staging-and-curation) |
| **Holding area** | A port declared to keep what it stages for now, dispatching nothing while the declaration stands. **Standard:** this one, [4.6](#46-staging-and-curation) |
| **Dispatch** | Moving a package from the capture area into the receiving island, into a Capital's `+/_harbour/<YYYY-MM-DD>-<slug>/` as one lower-case folder with no subfolder; delivery is acceptance. **Owner:** Harbour (cairn.harbour) |
| **Disposition** | The receiver's evidenced verdict on a received session: harvested, retained as source evidence, routed onward, or no residual knowledge. **Standard:** this one, [4.8](#48-receiver-local-triage) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 The capture package

Acquisition faithfully preserves an authorised source scope as a transient capture package: a quick dumping point, not lasting provenance. Curation, evaluation, dispatch and source retirement are separate operations. The receiving repository supplies its capture entry point, paths and publication authority. A top-level `CAPTURE.md` serves as that entry point even for an older chat that can only read the repository through a GitHub connector (Harbour, `8f734355`). A drop-off folder that receives verbatim text, such as pasted chats, is excluded from the Markdown linter as captured packages already are, so text kept verbatim cannot fail the commit hook. This skill accepts no configuration keys and defines no storage layout or source adapter.

The capture package is the only record of what was acquired until curation empties it. Keep no ledger, checkpoint, journal, intake receipt or per-capture ticket beside it; Git history holds earlier bytes. A provider skill may add a source-side marker, such as Granola's Acquired folder, under its own separately authorised contract.

[Back to contents](#contents)

### 4.2 Scope and coverage

Establish what was supplied, the authorised source and date window and the required outputs before reading or writing beyond them. Record the source, stable source identities and dates where evidenced; keep source chronology apart from capture time, and leave unknown dates and identifiers unknown.

State coverage honestly: supplied text, URL reference, bounded digest, partial source or complete export. A digest is not a raw export, and a provider route that requires a complete transcript or attachment inventory keeps that requirement. Preserve uncertainty and the owner's explicit corrections; do not screen for relevance. A URL alone is a reference unless visiting it is authorised.

[Back to contents](#contents)

### 4.3 Identity and routing

Find any existing capture of the same source identity before writing. An unchanged verified retry is a no-op; changed scope is a linked new segment or a deliberate refresh in place, with Git keeping the earlier bytes. An empty search alone does not prove absence. Never overwrite source bytes to make an incomplete capture look complete.

Route from owner and source evidence and the relevant territory context. An unknown or conflicting route stays visible, held for owner routing; do not invent a territory to close a capture. A capture that belongs in two places may be kept in both or in one; consolidation happens at dispatch.

[Back to contents](#contents)

### 4.4 Preservation and originals

Preserve the material the source route promises, with provenance and explicit omissions, keeping source statements, digest and interpretation distinguishable. Keep a capture lean: a short note goes in the capture's README rather than a separate verbatim text file, such as Acquire's `original.txt`, where the README note will do. Preserve required originals as exact bytes under their original filename. A capture that travels outside Git before it is committed carries a `SHA256SUMS` file, one `sha256sum`-format line for every other file in the capture and never one for itself, and keeps it once committed: Harbour's ZIP capture holds one beside its digest and manifest (Harbour CAPTURE.md, `a298e785`). Material committed straight to Git needs no separate checksum file, because Git's object hashes fingerprint every committed file, as Harbour's route for supplied text says. An original held outside Git keeps a recorded locator and hash. A preview, resized rendition or offered download does not establish receipt of an original. Optional originals awaiting consent may follow later; essential originals remain an explicit incomplete obligation.

[Back to contents](#contents)

### 4.5 Verification and reporting

Read the destination back and compare the preserved text or byte hashes. Distinguish offered, received, locally committed and remotely verified results, and claim only what was verified. A source-side marker does not prove preservation. Report the preserved scope, destination, coverage and anything missing or blocked; keep process improvements from delaying a useful capture.

[Back to contents](#contents)

### 4.6 Staging and curation

A port is a capture point and may also be a knowledge-capture staging area, where captured meaning is curated into knowledge cards before it is reconciled into the canonical knowledge graphs of the repositories that own it. The staging area is neither a canonical graph nor the Knowledge Islands inbound and outbound staging mechanism. Cards define each concept once within a territory and link to related cards rather than repeat definitions; the same card may also sit in another territory where it applies. Harbour, `krisb/ki-cairn-harbour`, is such a port and, for now, a holding area.

Harbour keeps its material in three zones under `knowledge/`:

- **Intake**, where `knowledge/intake/captured/` holds faithful captures and `knowledge/intake/_held/` holds material awaiting incorporation.
- **Maturation**, where `knowledge/maturation/curated/` is the staging area and `knowledge/maturation/ideas/` holds work ideas.
- **Shared**, where `knowledge/shared/context/` is the routing graph that capturing and curating both start from and `knowledge/shared/actions/` holds what needs to happen.

`knowledge/shared/context/<territory>/` is a small graph of Semantic Markdown cards for each territory, joined by typed links such as `ki:routes-to`, `ki:stages-in` and `ki:signposts`; context cards may link into the captures and the staging area, but nothing under `knowledge/intake/captured/` links into the context, a one-way rule Harbour's own check enforces.

Harbour's staging area is `knowledge/maturation/curated/<territory>/<island>/`, one island being one repository. Under each island the layout follows that island's own shape: for a principal, its own zone and folder names, such as `Pillars/`, `Resources/`, `Calendar/` and `docs/`, so a staged file's path says where it would land. Every territory principal has a scaffolded skeleton of its zones, each with a README saying what lands there, and other islands get folders only when needed. Its cards form a maturing knowledge graph, the realisation of semantic Markdown, much like Zettelkasten index cards. Cards are tended and matured there with no rush to move them. They migrate into the islands later, once they conform to the standards being built, or earlier when a card is plainly an addition to existing knowledge and its home is decided. The backlog is played in reverse date order, which shows where one card supersedes another. The port's own entry points must still work without its staged content, and no curated file ever stands in for an uncurated capture.

Curating captures into cards, and dispatch, belong to Harbour (cairn.harbour).

A port may hold material awaiting incorporation, worked back one day at a time, newest first, without bulk moves to classify it. Harbour holds captures whose territory is not yet settled, and for now every capture older than 31 October 2026, in `knowledge/intake/_held/`, and works them back that way, with dispatch on hold; Harbour's store, `sources-personal/ki-cairn-harbour/`, mirrors it. Holding means material awaiting incorporation; review means comments, findings and proposed changes.

[Back to contents](#contents)

### 4.7 Authority

Curating captures into cards, and dispatch, belong to Harbour (cairn.harbour).

Capture authority does not grant provider mutation, receiver reconciliation, source deletion or history compaction; each needs its own grant. Do not reset or rewrite history to hide a verification failure.

[Back to contents](#contents)

### 4.8 Receiver-local triage

After acquisition, the receiving repository evaluates each complete AI session under its own authority. Record the disposition and the evidence for it in the capture package's existing README or capture document, in a labelled receiver-triage section, clearly separate from preserved source material. This updates receiver-authored metadata only: preserve the acquired source text, provenance, filenames and required original bytes. Delivery preserves the whole package as received; subsequent local annotations remain distinguishable in the package and in Git history. The capture stays the only acquisition record: do not add a triage ledger, receipt or per-session work record. A partial session retains its coverage gap and may be parked; it cannot be marked fully triaged or as containing no residual knowledge.

Use one or more of these dispositions, naming the part of the session each covers and any unreviewed remainder:

- **Harvested:** useful knowledge has been reviewed into its durable owner; link the resulting knowledge and state what was taken from this session.
- **Retained as source evidence:** keep the session as evidence, stating what it supports and why it still needs retaining.
- **Routed onward:** identify the receiving owner and destination, with the route still pending until delivery is verified. Routing supplies no adoption or publication authority in that destination.
- **No residual knowledge:** the complete acquired scope has been reviewed and nothing further needs harvesting; state the reviewed scope and the reason. This disposition grants no source deletion or retirement.

The receiver should be able to read the disposition, destination links and remaining gaps without rereading the source. Recheck evidence before claiming a disposition complete. For Knowledge Bases, [packet intake handling](../../../repository/ki-repo-kb/references/standard-acquired-triage.md) remains owned by `ki-repo-kb`. Filing, turning a packet into work under the receiver's selected work adapter, or parking it remains the receiver's intake handling; none alone proves its knowledge has been harvested. An incomplete harvest or pending route stays visibly open. Re-triage updates the same package, with Git retaining its earlier disposition. The receiver writes nothing back to the acquisition port.

[Back to contents](#contents)
