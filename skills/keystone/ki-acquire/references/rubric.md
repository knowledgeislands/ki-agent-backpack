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

Complete enumeration, faithful source projections, folder evidence and visible receiver conflicts, separate retirement authority, the capture as the only record.

- **GRANOLA-1 [J] — complete identity enumeration** — Global and every folder history are browsed through search_meetings without a query, owned notes only, paged to the end, with incomplete windows split, UUID deduplication, and fail-closed completeness. (standard-provider-granola.md#412-complete-identity-enumeration)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Does the evidence prove every global and folder window paged to the end, complete rather than incomplete, and deduplicated, with no list_meetings call?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **GRANOLA-2 [J] — faithful read** — Details, complete transcripts, and MCP screenshot bytes are preserved with identities, hashes, and explicit omissions. (standard-provider-granola.md#416-acquisition-fidelity)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Does evidence reconcile attachment counts and UUIDs, validate transcripts and image bytes, and preserve hashes, provenance, and omissions?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **GRANOLA-3 [J] — repeat runs are honest** — Acquired members are skipped on membership alone, existing captures are found by UUID and kept unless refreshed, and no skip claims unchanged content. (standard-provider-granola.md#415-repeat-runs-and-amendments)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Were existing captures found by UUID and kept or deliberately refreshed in place, with duplicate or foreign-account captures reported and no ledger written?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **GRANOLA-4 [J] — Acquired marker is confirmed and verified** — Only a confirmed mark adds Acquired membership, after verifying the committed capture against fresh source hashes and preserving every original membership. (standard-provider-granola.md#417-acquired-marker)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Was each marker explicitly confirmed, checked against its single committed capture, and read back with every original membership intact?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **GRANOLA-5 [J] — Triaged-to-Captured move never strands a note** — Declared capture_moves pair same-territory selected folders by ID, never alongside acquired_folder_id, and a confirmed move adds Captured and reads it back before removing Triaged and reading back again. (standard-provider-granola.md#418-triaged-to-captured-moves)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Was each move confirmed from exactly one Triaged folder into its private Captured pair, with both read-backs exact and no note left in neither folder?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **GRANOLA-6 [J] — folder evidence reconciled** — Folder membership comes from complete query context, folders are named by fol_ ID beside any legacy UUID, and unfoldered identity is inferred only from the complete global-minus-folder union. (standard-provider-granola.md#413-folder-routing)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Does the routing evidence distinguish provider fields from query-derived folder and unfoldered inference?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **GRANOLA-7 [J] — receiver conflicts fail closed** — Conflicting folder mappings require human selection; multi-repository acquisition requires explicit intentional duplication. (standard-provider-granola.md#413-folder-routing)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Are unmatched, overlapping, excluded, and conflicting identities visible without silent precedence or duplication?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **GRANOLA-8 [J] — flag-only outcomes stay visible** — Explicit unfoldered and residual flag policies report identity evidence without reading content or claiming acquisition. (standard-provider-granola.md#413-folder-routing)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Are flagged identities reported on each run without detail or transcript reads, implicit routing, or acquired-content claims?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **GRANOLA-9 [J] — central captures preserve every route** — Many selected folders may share one receiver; each UUID has one package preserving all memberships and explicit territory routes, with multi-territory packages awaiting review. (standard-provider-granola.md#414-capture-packages)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Does each UUID have one safe capture package with every observed membership, explicit territory mapping, and no silent choice between multiple territories?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **GRANOLA-10 [J] — retirement separately authorised** — Reads and confirmed additive markers remain separate from retirement, which requires every evidence gate, a current exact manifest, and immediate human approval. (standard-provider-granola.md#419-source-retirement)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Does the proposed retirement refuse every missing or stale gate and fall back to a manual manifest when no safe API exists?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.

## CHATGPT — The chatgpt provider

→ [standard](standard-provider-chatgpt.md)

Readable source, honest coverage with the end point in the digest front matter, evidenced routing, faithful digests and separately authorised retirement.

- **CHATGPT-1 [J] — readable source is authorised and explicit** — Captures use readable conversation text or an official export and never treat opaque local records, browser scraping, or undocumented private APIs as content. (standard-provider-chatgpt.md#411-readable-source)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Does the evidence show a readable, authorised source and stop where none was available?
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
- **CHATGPT-5 [J] — retirement is separately authorised** — Acquisition remains read-only; archiving or deleting a conversation needs a separate current decision, a verified capture at a named Git revision, and immediate human approval. (standard-provider-chatgpt.md#415-source-retirement)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Does proposed retirement refuse stale or incomplete evidence and stop for explicit human approval?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.

## RUBRIC — Generated rubric publication

→ [standard](../../../keystone/ki-skills/references/standard-rubric-authoring.md)

The tracked readable rubric is the exact publication of the structured catalogue.

- **RUBRIC-1 [M] — structured catalogue publication is exact** — A structured catalogue tracks `references/rubric.md` as its exact generated publication. The host supplies only validated publication evidence: a missing or differing file is a FAIL; during CONFORM this item requests the host-owned derived write without choosing its path or bytes. (../../../keystone/ki-skills/references/standard-rubric-authoring.md#414-generated-rubric-publication)
  - _Remediation:_ automatic
