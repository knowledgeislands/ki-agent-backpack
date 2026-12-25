---
ki-document-type: rubric@2026-11-17T00:55:00Z
---

<!-- GENERATED FILE: produced by `ki dev skill rubric`. Do not hand-edit; edit scripts/rubric/items/, then rerun `ki dev skill rubric <skill> --write`. -->

# Generated rubric — how a meeting is called, held and closed

> **Generated publication.** The TypeScript rubric items under `scripts/rubric/items/` are canonical. Edit those definitions, then rerun `ki dev skill rubric ki-meeting --write`.

Line-by-line criteria for auditing ki-meeting. Classifications are derived from item aspects: **[M]** mechanical, **[J]** judgment, **[M + J]** hybrid, and **[M-heuristic + J]** hybrid with heuristic mechanical evidence. Sources are cited as declared by each canonical item.

## Contents

- [RUBRIC — Generated rubric publication](#rubric--generated-rubric-publication)
- [MEETING — Meeting conduct](#meeting--meeting-conduct)

## RUBRIC — Generated rubric publication

→ [standard](../../../keystone/ki-skills/references/standard-rubric-authoring.md)

The tracked readable rubric is the exact publication of the structured catalogue.

- **RUBRIC-1 [M] — structured catalogue publication is exact** — A structured catalogue tracks `references/rubric.md` as its exact generated publication. The host supplies only validated publication evidence: a missing or differing file is a FAIL; during CONFORM this item requests the host-owned derived write without choosing its path or bytes. (../../../keystone/ki-skills/references/standard-rubric-authoring.md#414-generated-rubric-publication)
  - _Remediation:_ automatic

## MEETING — Meeting conduct

→ [standard](standard-meeting.md)

A meeting is worth calling, kept in the standard folder, reached by the first route that works, held in sittings with roll calls, clock-named messages, listening and check-ins, careful with Git and private data, pruned of its messages, and closed with its decisions in change documents.

- **MEETING-1 [J] — a meeting is worth calling and is called from the right node** — A meeting is optional: it is held for either of two first-class uses, to reach a seat outside Orca or as a shared workbench where participants share resources and work together in a sitting, never only as a route between sessions that reach each other by Orca mail; it sits at one node of the work tree with a type, a purpose and its participants, and is called by the session holding that node or one above it. (standard-meeting.md#41-when-to-meet, standard-meeting.md#42-who-calls-keeps-and-owns-a-meeting)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Did the meeting serve a seat outside Orca or a shared workbench, rather than stand in for Orca mail, and was it called at one node by the session holding it or one above it?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **MEETING-2 [M + J] — the folder and its entry file keep the standard shape** — The meeting lives in its own folder at `meetings/<node id>/<date>-<slug>/`, holding `_index.md`, `messages/`, `brief/` and `notes/` and no designs or other work products, which live in the project or design system they belong to; `_index.md` opens with the front matter block tools read and then gives the summary, brief, agenda, boundaries, open asks and minutes. (standard-meeting.md#44-where-a-meeting-is-kept, standard-meeting.md#45-the-entry-file)
  - _Remediation:_ diagnostic — Keep the room at `meetings/<node id>/<YYYYMMDD>-<slug>/` with only `_index.md`, `messages/`, `brief/` and `notes/`, moving any work product to its project; give `_index.md`, never `README.md`, its front matter block with `ki-id: meeting:<node id>.<slug>`, then the Summary, Brief, Agenda, Boundaries, Open asks and Minutes sections in that order.
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Is the entry file’s front matter block current, and do `brief/` and `notes/` hold only what participants work from and notes, with no design or other work product?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **MEETING-3 [J] — each participant reaches the room by the first route that works** — Each participant's route is stated in the agenda and is the first of the four that works: Orca mail, the agent host's own messaging only for a session outside Orca, the meeting folder, or exchange mode only as the exception. (standard-meeting.md#46-routes)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Is each participant's route stated, and is exchange mode used only where no other route reaches the folder?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **MEETING-4 [J] — each sitting opens with its agenda and a roll call and ends with short minutes** — Each sitting opens with its agenda posted in the room and, unless it is asynchronous, a roll call in which every participant gives its clock from `date -u`, its role and the goal in its own words; the first sitting proves each route with a join check; each sitting is adjourned with minutes of current actions and open questions only, every action with its owner and deadline, each open point carried to the next agenda, and a resume note. (standard-meeting.md#47-sittings-and-the-roll-call, standard-meeting.md#414-minutes)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Did each sitting open with its agenda and, unless asynchronous, a full roll call, and end with short minutes giving every action an owner and a deadline, and a resume note where it was adjourned?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **MEETING-5 [M + J] — messages are one immutable, clock-named file each** — Each message is one file in `messages/`, never edited once written, named from `date -u` with its sender's actor id, and opens with a front matter block of Orca mail's fields, at least from, to and subject, closing with its asks; the caller keeps the open asks in the entry file until each is answered, and prunes messages with `scripts/prune-room.ts` at adjournment, at close and, in a sitting that runs on, as the pruning criterion sets. (standard-meeting.md#48-messages, standard-meeting.md#417-pruning)
  - _Remediation:_ diagnostic — Post each message as one `<YYYYMMDD>T<HHMM>Z-<actor id>-<subject>.md` file in `messages/`, named from `date -u` with the sender's actor id, opening with a front matter block carrying `ki-from`, `ki-to` and `ki-subject`; a correction is a new message naming the one it corrects.
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Was every message left unedited once written, does each close with what it asks, and were messages pruned by the script as the standard sets?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **MEETING-6 [J] — the caller listens and checks in while the meeting is open** — The caller watches the whole folder while the meeting is open, the agenda states each participant's listening interval, and the caller posts a check-in every 15 minutes while work is running, which each participant answers unless it wrote in that time, and between rounds only when there is news. (standard-meeting.md#49-listening-and-check-ins)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Did the caller listen to the whole folder, did the agenda state each interval, and were check-ins sent as the standard sets?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **MEETING-7 [J] — Git and private data are handled as the standard sets** — Each participant that reaches the repository commits its own files and pushes fast-forward only; the caller commits for a participant without Git or in exchange mode; store data stays in the meeting folder, and the caller's side renders anything that carries it. (standard-meeting.md#412-git-and-private-data)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Was every file committed by its writer or by the caller for one without Git, and did store data stay in the folder and on the caller's side?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **MEETING-8 [J] — decisions go to change documents, never the meeting** — Each decision the owner takes goes into its change document as it is taken, and each choice left to the owner is carried into that document's open questions with its recommendation; the meeting holds the conversation, never the decision, and a refusal goes to the owner rather than round it. (standard-meeting.md#413-decisions, standard-meeting.md#414-minutes)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Is every decision the meeting led to held in a change document, with every choice left to the owner carried there with its recommendation?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **MEETING-9 [J] — the caller's last message closes the meeting** — The meeting closes only by the caller's last message, naming each outcome and the change document that holds it; listening then ends, the work that landed gets its record, its messages are pruned once the minutes carry the outcomes, and the folder is removed once the owner has reviewed the record of the work that landed. (standard-meeting.md#415-closing)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Was the meeting closed by a message naming each outcome and its change document, with listening ended and the record written?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **MEETING-10 [J] — a message that asks nothing is pruned 24 hours after it is posted** — A room message that asks nothing, one whose `ki-type` is not `question`, `handoff`, `escalation` or `decision_gate`, such as a status or a check-in, is pruned by the first prune 24 hours or more after it is posted, whether or not anyone acknowledged it; a message that asks stays until a message whose `ki-answers` names it has answered it. (standard-meeting.md#417-pruning, standard-meeting.md#48-messages)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Did each prune remove every message that asks nothing and was posted 24 hours or more before it, acknowledged or not, and does every message that asks stay until it is answered?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
