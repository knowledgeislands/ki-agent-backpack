---
ki-document-type: rubric@2026-11-17T00:55:00Z
---

<!-- GENERATED FILE: produced by `ki dev skill rubric`. Do not hand-edit; edit scripts/rubric/items/, then rerun `ki dev skill rubric <skill> --write`. -->

# Generated rubric — Source-independent faithful knowledge acquisition

> **Generated publication.** The TypeScript rubric items under `scripts/rubric/items/` are canonical. Edit those definitions, then rerun `ki dev skill rubric ki-acquire --write`.

Line-by-line criteria for auditing ki-acquire. Classifications are derived from item aspects: **[M]** mechanical, **[J]** judgment, **[M + J]** hybrid, and **[M-heuristic + J]** hybrid with heuristic mechanical evidence. Sources are cited as declared by each canonical item.

## Contents

- [CONFIG — Common acquisition configuration](#config--common-acquisition-configuration)
- [ACQUIRE — Faithful common acquisition](#acquire--faithful-common-acquisition)
- [GRANOLA — The Granola provider](#granola--the-granola-provider)
- [CHATGPT — The chatgpt provider](#chatgpt--the-chatgpt-provider)
- [RUBRIC — Generated rubric publication](#rubric--generated-rubric-publication)

## CONFIG — Common acquisition configuration

→ [standard](standard-acquisition.md)

The common contract takes local conventions from repository guidance and accepts no configuration keys.

- **CONFIG-1 [M] — common acquisition has no configuration properties** — Unexpected keys in the common skill table are visible rather than silently accepted as provider settings. (standard-acquisition.md#41-the-capture-package)
  - _Remediation:_ diagnostic — Remove unsupported keys; keep provider settings under their owning adapter.

## ACQUIRE — Faithful common acquisition

→ [standard](standard-acquisition.md)

Policy judgments require source and destination evidence; mechanical success does not establish fidelity.

- **ACQUIRE-1 [J] — scope and coverage are explicit** — The authorised scope, provenance and chronology distinguish supplied text, a bounded digest and a complete source export. (standard-acquisition.md#42-scope-and-coverage)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Does the evidence establish the authorised source scope and coverage without inventing dates or weakening source-specific completeness?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **ACQUIRE-2 [J] — existing captures are found before writing** — An existing capture of the same source identity is found first; unchanged retries are no-ops and unknown or conflicting routes remain visible. (standard-acquisition.md#43-identity-and-routing)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Was an existing capture of the source identity sought before writing, with changed scope linked or refreshed deliberately and unresolved routing left visible?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **ACQUIRE-3 [J] — promised material and originals are preserved** — The selected source contract governs fidelity, exact required originals, retained versions and explicit omissions. (standard-acquisition.md#44-preservation-and-originals)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Do source and asset evidence prove the promised coverage and required original bytes, with gaps still visible?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **ACQUIRE-4 [J] — completion follows destination verification** — Reports distinguish offered, received, committed and remotely verified material rather than overstating success. (standard-acquisition.md#45-verification-and-reporting)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Was the agreed destination read back and compared, and does the report match the actual verified scope and remaining gaps?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **ACQUIRE-5 [J] — the capture is the record and authority stays separate** — No ledger, checkpoint or receipt accompanies the capture. Receiver triage annotates the package with evidenced dispositions and gaps while preserving source material; provider mutation, reconciliation, source deletion and history compaction each require separate authority. (standard-acquisition.md#41-the-capture-package, standard-acquisition.md#47-authority, standard-acquisition.md#48-receiver-local-triage)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Is the capture package the only acquisition record, does each complete received session carry an evidenced local disposition with gaps visible, and did every reconciliation, provider mutation or destructive operation stay within its own authority?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.

## GRANOLA — The Granola provider

→ [standard](standard-provider-granola.md)

Coverage by time from a finished listing, whole meetings or visible waits, owner-filed folder routing, one capture per meeting, Granola only read, the capture as the only record.

- **GRANOLA-1 [J] — coverage by time** — Each run lists owned meetings through search_meetings without a query, paged to the end, takes those created after the progress time plus those waiting, and moves the time only after a finished listing and only to the newest meeting it returned. (standard-provider-granola.md#412-coverage-by-time)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Does the evidence show a finished listing with no list_meetings call, and a progress time left unmoved on any stop or moved only to the newest listed meeting?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **GRANOLA-2 [J] — meetings are taken whole** — Notes, private notes, complete transcripts and MCP screenshot bytes come together with their manifest and explicit omissions, or the meeting waits. (standard-provider-granola.md#416-acquisition-fidelity)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Does evidence reconcile screenshot counts and IDs, validate transcripts and image bytes, and leave any meeting not given whole waiting rather than captured in part?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **GRANOLA-3 [J] — repeat runs are honest** — An existing capture is found by meeting ID and kept as it is, no list of meetings taken is kept, and no skip claims unchanged content. (standard-provider-granola.md#415-repeat-runs-and-waiting-meetings)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Were existing captures found by meeting ID and kept rather than overwritten, with only the progress file beside the captures?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **GRANOLA-4 [J] — waiting meetings stay visible** — Every meeting that cannot be taken yet is named in the progress file and reported with its reason on each run, and each that stops waiting is reported too. (standard-provider-granola.md#415-repeat-runs-and-waiting-meetings)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Is each waiting meeting reported with its reason, an unfiled one with a suggested folder, and is each dropped meeting named?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **GRANOLA-5 [J] — routing follows owner filing** — Folders are selected by ID, a meeting in no territory folder waits unread, and one whose folders map to several territories is held for owner routing. (standard-provider-granola.md#413-folder-routing)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Was each route taken from mapped folder IDs, with no territory guessed from content and no silent choice between territories?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **GRANOLA-6 [J] — one capture package per meeting** — Each meeting has one package with every folder membership and territory route, its screenshot manifest in Git and the screenshots in the source store. (standard-provider-granola.md#414-capture-packages)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Does each meeting have one whole capture package with its memberships, routes and screenshot manifest, and its screenshot bytes outside Git?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **GRANOLA-7 [J] — Granola is only read** — The import files, marks, archives and deletes nothing in Granola; only the owner deletes a captured meeting. (standard-provider-granola.md#417-source-retirement)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Does the evidence show no Granola mutation by the executor, and no deletion claimed on the strength of a capture?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.

## CHATGPT — The chatgpt provider

→ [standard](standard-provider-chatgpt.md)

Readable source, honest coverage with the end point in the digest front matter, evidenced routing, faithful digests, and archiving on a verified capture with deletion only from an approved list.

- **CHATGPT-1 [J] — readable source is authorised and explicit** — Captures use readable conversation text, an official export, or the owner's own stored record, read-only, gently paced and hash-checked in the owner's own signed-in session; any other browser scraping, any other private or undocumented API use, and any other account's conversations are banned, and no opaque local record is content. (standard-provider-chatgpt.md#411-readable-source)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Does the evidence show a readable, authorised source, with any browser read confined to the owner's own record in the owner's own session, read-only, gently paced and hash-checked, no banned method used, and a stop where no such source was available?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **CHATGPT-2 [J] — the end point lives in the digest front matter** — Each capture records its inclusive last substantive message, scope, sequence, and previous capture in its README front matter, with no separate mark file. (standard-provider-chatgpt.md#412-coverage-and-end-point)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Does the front matter state an evidenced end point, and did retries no-op, finish in place, or start a linked segment accordingly?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **CHATGPT-3 [J] — unknown and conflicting routes stay visible** — Project names and conversation evidence inform the route; unknown or conflicting routes remain open for review rather than defaulting. (standard-provider-chatgpt.md#413-routing)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Was the route evidenced, with any unknown or conflicting route left visible for review?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **CHATGPT-4 [J] — the digest is faithful** — Reasoning, decisions, corrections, and uncertainty are preserved, dates are evidenced or unknown, and required attachments are exact originals or listed omissions. (standard-provider-chatgpt.md#414-fidelity)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Does the capture keep source statements and interpretation distinct without fabricating dates, messages, or URLs, and preserve or list every attachment?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **CHATGPT-5 [J] — archiving follows verification; deletion follows an approved list** — A yes verdict from the receiving repository's safe-to-delete check on a capture verified at a named Git revision may archive the conversation; an archived conversation is deleted only from a deletion list the owner has approved, and while any proceedings are live no family or legal conversation goes on one. (standard-provider-chatgpt.md#415-source-retirement)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Was each archive backed by a yes verdict on a verified capture at a named Git revision, with stale or incomplete evidence refused, and was each deletion named on an owner-approved list that holds no family or legal conversation while any proceedings are live?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.

## RUBRIC — Generated rubric publication

→ [standard](../../../keystone/ki-skills/references/standard-rubric-authoring.md)

The tracked readable rubric is the exact publication of the structured catalogue.

- **RUBRIC-1 [M] — structured catalogue publication is exact** — A structured catalogue tracks `references/rubric.md` as its exact generated publication. The host supplies only validated publication evidence: a missing or differing file is a FAIL; during CONFORM this item requests the host-owned derived write without choosing its path or bytes. (../../../keystone/ki-skills/references/standard-rubric-authoring.md#414-generated-rubric-publication)
  - _Remediation:_ automatic
