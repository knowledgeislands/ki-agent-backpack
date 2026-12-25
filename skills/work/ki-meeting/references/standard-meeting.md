---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-08T23:05:35Z
ki-status: in force
---

# Meeting

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 When to meet](#41-when-to-meet)
  - [4.2 Who calls, keeps and owns a meeting](#42-who-calls-keeps-and-owns-a-meeting)
  - [4.3 Types](#43-types)
  - [4.4 Where a meeting is kept](#44-where-a-meeting-is-kept)
  - [4.5 The entry file](#45-the-entry-file)
  - [4.6 Routes](#46-routes)
  - [4.7 Sittings and the roll call](#47-sittings-and-the-roll-call)
  - [4.8 Messages](#48-messages)
  - [4.9 Listening and check-ins](#49-listening-and-check-ins)
  - [4.10 A busy participant](#410-a-busy-participant)
  - [4.11 Doing the work](#411-doing-the-work)
  - [4.12 Git and private data](#412-git-and-private-data)
  - [4.13 Decisions](#413-decisions)
  - [4.14 Minutes](#414-minutes)
  - [4.15 Closing](#415-closing)
  - [4.16 Runtime binding](#416-runtime-binding)
  - [4.17 Pruning](#417-pruning)
- [5. Reference](#5-reference)
  - [5.1 The entry file's front matter](#51-the-entry-files-front-matter)

## 1. Introduction

A meeting is a room at one node of the work tree, where named participants come together for a while, with a purpose and an express remit, to make, review or look back on something, and then go back to working alone. It is held by hand today, in a folder of plain files that every participant reaches by its own route; a tool may later hold the same shape. The owner, the person whose work it is, owns every meeting, and the meeting holds the conversation, never the decision. The sources behind these rules are in [the sources file](sources.md).

A meeting is not the ordinary way for sessions to talk: sessions in Orca reach each other directly, and each keeps its own state in its own work package. A room earns its place when someone has to be reached who cannot be reached that way, or when several participants need one place to work on one thing together. The rules below say when a room is worth calling, who calls, keeps and owns it, how its participants reach each other and are counted as present, how messages, minutes and decisions are kept, and how a room is closed and cleared. One idea runs through them: the room holds the conversation, and every decision goes to the change document that owns it, so the minutes carry the outcomes. Eligible messages are then pruned under the retention rules in [4.17](#417-pruning). The entry file's front matter, which tools read, is set out in [5.1](#51-the-entry-files-front-matter).

Rooms are optional, since sessions in Orca reach each other by Orca mail: seats run in Orca wherever they can, and a room is set up either to reach a seat outside Orca or as a shared workbench, both first-class uses. A room's message opens with Orca mail's fields, and a room's messages are pruned, by a scripted step at each adjournment and at the close.

[Back to contents](#contents)

## 2. Scope

What a meeting is, how it is called, held and closed, and how its participants reach each other.

### 2.1 In scope

- When a meeting is worth calling, rooms being optional, and who calls, keeps and owns one.
- The four types of meeting and what each produces, with a standard of its own for each.
- The meeting folder, its entry file and its messages.
- Routes, sittings with their agendas, live and asynchronous, roll calls, the facilitator, listening and check-ins.
- How work, Git, private data and decisions are handled in a meeting, and its minutes and close.
- Pruning a room's messages.

[Back to contents](#contents)

### 2.2 Out of scope

- The work package a meeting serves and its change documents: `ki-work-package`.
- Coordinating work, its levels, states and reports: `ki-coordination`.
- Background runs a participant starts: [`ki-delegation`](../../../agentic-ecosystems/ki-delegation/SKILL.md).
- The format of a change document: `ki-authoring`.
- The store a meeting lives in, its roster and its commit gate: that store's own contract.
- Orca mail between sessions, and waking a session with it: `ki-coordination`'s [messages standard](../../ki-coordination/references/standard-messages.md#42-orca-mail-and-the-cairn-beacon).
- Another name for a meeting: the name "meeting" stays.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Meeting** | A room at one node of the work tree that named participants attend for a while, with a purpose, a type and an end. **Standard:** this one, [4.1](#41-when-to-meet) |
| **Owner** | The person whose work it is; owns every meeting, and whose word decides. **Standard:** this one, [4.2](#42-who-calls-keeps-and-owns-a-meeting) |
| **Caller** | The session that calls a meeting, keeps it and closes it, and chairs it. **Standard:** this one, [4.2](#42-who-calls-keeps-and-owns-a-meeting) |
| **Chair** | The session that runs a meeting's sittings; the caller, unless the owner starts another session to chair. **Standard:** this one, [4.2](#42-who-calls-keeps-and-owns-a-meeting) |
| **Facilitator** | The voice client in a sitting held with one: it keeps the sitting to its agenda, gives the owner the roll call, brings participants in through the chair and captures each decision and action for the handover. **Standard:** this one, [4.2](#42-who-calls-keeps-and-owns-a-meeting) |
| **Participant** | Each session or person taking part, with a role stated in the agenda, such as caller, maker, reviewer, graphic designer or owner. **Standard:** this one, [4.5](#45-the-entry-file) |
| **Layers** | The four parts of how a meeting carries what is said, each of which can change without the others: the transport, the delivery, the waking and the record. **Standard:** this one, [4](#4-rules) |
| **Orca mail** | Orca's mail between agent sessions, `orca orchestration send`, `reply`, `check` and `inbox`, reaching any session in Orca, running or idle, on the same Mac or across the bridge. **Standard:** `ki-coordination`'s [messages standard](../../ki-coordination/references/standard-messages.md#42-orca-mail-and-the-cairn-beacon) |
| **The bridge** | Orca mail between two paired Orca hosts on different Macs, sent with `--on <host>`. **Standard:** this one, [4.6](#46-routes) |
| **Route** | How a participant reaches the others: Orca mail, its agent host's own messaging outside Orca, the meeting folder, or exchange mode. **Standard:** this one, [4.6](#46-routes) |
| **Exchange mode** | The exception in which the owner carries prompts both ways for a participant that cannot reach the folder. **Standard:** this one, [4.6](#46-routes) |
| **Sitting** | One period of a meeting, lettered A, B, C and on, with a stated end except in a standing room, opened by its agenda and a roll call and ended by its minutes. **Standard:** this one, [4.7](#47-sittings-and-the-roll-call) |
| **Asynchronous sitting** | A sitting held over a window with a deadline for answers, in which each participant answers when it arrives. **Standard:** this one, [4.7](#47-sittings-and-the-roll-call) |
| **Closing call** | The chair's message, 15 minutes before a sitting's stated end, that asks what each participant will finish by then. **Standard:** this one, [4.7](#47-sittings-and-the-roll-call) |
| **Roll call** | Who is present at a sitting and who has confirmed it is listening, said at the sitting's start from each participant's check-in, its clock, its role and the sitting's goal in its own words, and kept current by announcing each join and leave as it happens. **Standard:** this one, [4.7](#47-sittings-and-the-roll-call) |
| **Message** | One file in the meeting's `messages/`, opening with a front matter block of Orca mail's fields, never edited once written. **Standard:** this one, [4.8](#48-messages) |
| **Open ask** | Something a message asks of a named participant, tracked in the entry file until answered. **Standard:** this one, [4.8](#48-messages) |
| **Minutes** | A sitting's short record in the entry file: what was agreed and the outcomes, other business, actions with their owners and deadlines, choices left to the owner, points carried to the next agenda and one link to its messages. **Standard:** this one, [4.14](#414-minutes) |
| **Pruning** | Deleting from the working tree a room's messages whose outcomes have a home elsewhere; Git history keeps them. **Standard:** this one, [4.17](#417-pruning) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

**Four layers.** How a meeting carries what is said falls into four layers, each of which can change without the others:

- **the transport,** how a participant reaches the others: its route ([4.6](#46-routes));
- **the delivery,** how a message comes to a participant's attention: listening and check-ins ([4.9](#49-listening-and-check-ins));
- **the waking,** how a participant is started or brought back to the room: the opener ([4.7](#47-sittings-and-the-roll-call));
- **the record,** what lasts: the meeting folder in Git ([4.4](#44-where-a-meeting-is-kept), [4.12](#412-git-and-private-data)).

So a meeting can change its transport, as when a tool or Orca mail takes over from the folder, without changing its record.

### 4.1 When to meet

1. **Direct first.** Every session running in Orca reaches another by Orca mail, running or idle, on the same Mac and across the bridge to the other, under `ki-coordination`'s [messages standard](../../ki-coordination/references/standard-messages.md#42-orca-mail-and-the-cairn-beacon). An agent host's own messaging is used only for a session outside Orca ([4.16](#416-runtime-binding)), and work within one session goes to its own subagents. Each receiver keeps its own state in its own work package.
2. **Seats run in Orca wherever they can,** so that Orca mail reaches them.
3. **A room is optional.** Since each session keeps its own state, a room is never needed to hold it. A meeting is set up for either of two first-class uses: to reach a seat outside Orca, such as a voice client; or as a **shared workbench**, where participants, sessions in Orca among them, work on one thing in one place, sharing resources such as a brief, and working together in a sitting. Orca mail still carries the conversation between sessions in Orca; the workbench is where they work together, while what they make lives in the project or design system it belongs to ([4.4](#44-where-a-meeting-is-kept)). A room that is only a route closes once its members can mail each other.
4. **A meeting sits at one node** of the work tree, has a type, a purpose and its participants, and ends. Question, answer and information are messages inside it; the opening carries the brief, joining replaces an acknowledgement, and the close ends it.
5. **Each session goes back to working alone** when the meeting ends. A meeting grants no authority beyond what the owner gives in it or in the owner's own sessions. Addressed messages in the store are gone; a direct message carries conversation, not work, which goes along the tree, and every decision goes to its change document.

[Back to contents](#contents)

### 4.2 Who calls, keeps and owns a meeting

1. **Who calls.** The session holding the node, or one above it; at the root, the root's guardian. A session below the node asks up.
2. **The owner owns the meeting.** The owner's word decides. A participant that disagrees says so in a message, and does not change course on its own.
3. **Any actor may join.** Any actor, a session in Orca or a seat outside it, may join a running meeting when it has something to bring, such as questions to put to the owner, by posting in the room, and reads its own answers there during a sitting. It acts only on answers to its own questions, by their question tags, and records those decisions itself in its change document, so no other actor relays an answer it has read for itself. A seat outside Orca, one Orca mail cannot reach, such as a desktop design session or a voice client, works through the room; a session in Orca may instead talk to the caller by Orca mail, and the caller brings it what the room needs.
4. **The caller keeps it.** It makes the folder, writes and keeps the entry file, opens and adjourns each sitting, keeps the open asks and the minutes, and closes the meeting.
5. **A chair who need not hold the package.** The caller chairs the meeting. The chair need not hold the work package the meeting serves; the owner may start a session to chair it. The entry file names the owning package and its change document; the package's holder takes part from outside the room by Orca mail, or in it. The chair puts each outcome and each choice left to the owner in the minutes and sends them to the holder, who records them in its change documents, since only the session bound to a package changes it; while no session holds the package, the root's guardian does.
6. **The voice client facilitates.** In a sitting held with a voice client, the voice client is its facilitator: it keeps the sitting to its agenda, gives the owner the roll call ([4.7](#47-sittings-and-the-roll-call)), brings participants in through the chair, and captures each decision and each action, with its owner and deadline, for its handover. It decides nothing; the owner's word decides, and the chair keeps the room and writes the minutes.

[Back to contents](#contents)

### 4.3 Types

Each meeting is of one type, named in its entry file, which says what the meeting produces:

| Type | What it does | What it produces | Standard |
| --- | --- | --- | --- |
| **Workshop** | Makes something together, such as designs | The thing made, in the project or design system it belongs to, each part final or with its choices listed | [Workshop](standard-workshop.md) |
| **Review** | Assesses something already made | A verdict on each part | [Review](standard-review.md) |
| **Retrospective** | Looks back at a meeting or a run of work | What to keep and what to change, each sent to the change document that owns that way of working | [Retrospective](standard-retrospective.md) |
| **Standing room** | Runs while its members work, as a standing conversation with a seat outside Orca, such as a voice client, and closes only on the owner's word | Messages and minutes; its decisions go to change documents | [Standing room](standard-standing-room.md) |

A meeting runs by this standard and by its type's.

**The standing room** is the one type with no time limit per sitting and no `brief/`; where it differs from the rules below, its standard says so.

[Back to contents](#contents)

### 4.4 Where a meeting is kept

1. **A folder per meeting** at `meetings/<node id>/<date>-<slug>/`, with no territory folder, in the store the work tree lives in; today that is the Cairn store, whose contract says who keeps its `meetings/`. `<node id>` is the node's work id and `<date>` the day the meeting is called. This is the current depth. The first trial's room, `meetings/cairn.wayfinder.designs/`, predated it and closed on 24 November 2026, mapped in ki.cairn's [change 53](https://github.com/krisb/ki-cairn-store/blob/7bb481551ab4f222a929e62bfdcf989398f45493/work/ki/ki.cairn/53-designs-room.change.md); only its `designs/` folder remains, because the Wayfinder's Art gallery still reads it.
2. **The folder holds:**
   - `_index.md`, the entry file, never `README.md`;
   - `messages/`, one file per message;
   - `brief/`, what participants work from, except in a standing room;
   - `notes/`, for anything too long for a message.
3. **No work products in the room.** A design or any other work product lives in the project or design system it belongs to, never in the meeting folder; the room keeps only its messages, notes and minutes. How output is named belongs to the kind of work, such as a design meeting's levels, not to this standard.
4. **Outputs land where their readers can open them.** The agenda says where in its project or design system each participant's outputs go, and links to them ([4.5](#45-the-entry-file)). How each agent host in use shares its outputs is in [4.16](#416-runtime-binding).
5. **Nothing in the folder is a decision.** Outcomes live in change documents ([4.13](#413-decisions)).

[Back to contents](#contents)

### 4.5 The entry file

The caller makes the folder and writes `_index.md`. Setting a meeting up and briefing it are one thing. It opens with a front matter block that tools read, kept by the caller and changed at each roll call, join, leave, adjournment and close. The block, with a note on each field, is in [5.1](#51-the-entry-files-front-matter). How it is written:

- **The prefix.** Every field the block holds is one KI defines, so each takes the `ki-` prefix, under the [format format](../../../keystone/ki-authoring/references/standard-formats-format.md#42-front-matter); a participant's own keys, nested inside `ki-participants`, keep their names, and a reader takes a field written without the prefix under its `ki-` name until the meetings are swept.
- **Ids, never copies.** Every resource passes ids, never copies: the block opens with the meeting's own `ki-id`, `meeting:<node id>.<slug>`, the node's work id and the slug of the meeting's folder without its date, as `meeting:cairn.apex.voice` for `meetings/cairn.apex/20261114-voice/`, then `ki-document-type`, the kind of document, an optional human `ki-name` and `ki-kind`, and every reference in it is a typed id.
- **The chair.** The `ki-chair` field names the chair by its actor id.
- **A participant** carries only its `id` and its `route`: its name, host and rig are its roster file's, and the role it takes is the agenda's. Every seat in a meeting has a roster file in the store; an actor with no name takes its seat's id, `<package>@<role>`, as `actor:ki.cairn@information-architect` in `roster/ki.cairn@information-architect.md`, and that file holds its host and rig.
- **What a tool reads.** A tool reads this block, the message file names and each message's own block ([4.8](#48-messages)), and nothing else in the folder; a message written before messages opened with a front matter block has none, and a tool reads only its name.
- **The owner is not listed;** the owner is at every meeting.

After the block, the file holds, in order:

1. **Summary,** kept current: where the meeting stands, and what comes next.
2. **Brief:** why the meeting exists, what it should produce, the change document that will hold its decisions, and what participants work from.
3. **Agenda:** the sittings, each with its items and its end, stated when it opens ([4.7](#47-sittings-and-the-roll-call)), and each participant with its role, its session line ([4.7](#47-sittings-and-the-roll-call)), how it is reached, how it is woken, how it writes, where its outputs go, and who listens at what interval and until when.
4. **Boundaries:** what the meeting may and may not do.
5. **Open asks,** as a checklist the caller ticks as each is answered.
6. **Minutes,** one part per sitting ([4.14](#414-minutes)).

[Back to contents](#contents)

### 4.6 Routes

How participants reach each other, four levels, the first that works:

1. **Orca mail.** Every session in Orca reaches another by Orca mail, running or idle, on the same Mac or across the bridge to the other, with no meeting needed for it, under `ki-coordination`'s [messages standard](../../ki-coordination/references/standard-messages.md#42-orca-mail-and-the-cairn-beacon). Never type into another agent's terminal.
2. **The agent host's own messaging,** only for a session outside Orca that its own host can reach ([4.16](#416-runtime-binding)).
3. **A meeting folder.** Otherwise, chiefly for a seat outside Orca, they are brought together in a meeting. Each participant must reach the repository that holds the folder, by whatever route its runtime gives. Most reach it on the file system, where each sees what another writes at once, and still commits, pulls and pushes. One that cannot reaches it through its own connector to the repository's host, such as a GitHub connector. The agenda gives each participant's route.
4. **Exchange mode, the exception.** Only when an agent is too limited to reach the repository at all, or the owner chooses to manage the exchange in person, does the owner carry prompts both ways. The caller writes each prompt as a message ending in one block to paste; the owner pastes it across and brings the answer back; the caller files the answer as that participant's message, marked as carried by the owner, such as "carried by the owner".

**Between machines.** Sessions on different machines reach each other by Orca mail across the bridge between the paired Orca hosts, sent with `--on <host>`, with replies coming back to the sender's own mailbox; no room is needed for it. This replaces the standing room, which was the route between rigs while an agent host's own remote messaging did not reach sessions hosted in Orca ([4.16](#416-runtime-binding)).

[Back to contents](#contents)

### 4.7 Sittings and the roll call

1. **Sittings.** A meeting has no fixed end; it runs in sittings, A, B, C and on. A sitting that reaches its end, or runs out of work, is adjourned: the caller writes its minutes and a resume note saying where the next sitting picks up. The meeting closes after its last sitting.
2. **Each sitting opens with its agenda and has a stated end.** The sitting's opening message posts its agenda in the room, in a standing room too: its items in order, each with the participant that holds it, the points the last minutes carried first ([4.14](#414-minutes)). A standing room's sittings have no end ([its standard](standard-standing-room.md#43-holding-a-standing-room)); any other sitting's opening message states its end, from `date -u`, and the chair may extend it by posting a new one. Fifteen minutes before the end, the chair sends one closing call, asking what each participant will finish by then.
3. **Waking does not rely on listening.** The sitting's opening names how each participant is woken; today that is the owner pasting an opener the chair gives the owner for each participant. The sitting starts once every roll call is in, and if one is still missing at a time the opening states, the chair tells the owner.
4. **A sitting starts fast.** A chair keeps a watch on its room, so when a sitting is asked for it confirms within about two minutes that it is listening, without waiting to be prompted, and brings in the participant that holds the topic. That participant's first message gives enough context in the room to begin, never only a link or a path to another repository, so the chair need not ask twice or go elsewhere to start.
5. **Each new session is named and told to delegate.** The opener or brief that starts a participant in a new agent session:
   - names the session line it is to take and tells it to rename itself to that line as its first act, by its agent host's rename (runtime-specific: `/rename <line>` in Claude Code);
   - gives the line itself: a participant working in the package without its keys, as a maker in a meeting does, takes `<role glyph> <package>@<role>`, as in `📐 ki.cairn@information-architect`: the glyph and name of its role in `ki-work-package`'s role catalogue and the id of the package the meeting serves, `<package>+<slug>` where it serves a sub-package, under that skill's [thread line](../../ki-work-package/references/standard-roles.md#46-thread-line). The holder of the package keeps its own line, with 🔑. A participant whose actor is named puts the name first and its line in brackets, as in `Cedar (📐 ki.cairn@information-architect)` and `Alder (🪨 🔑 cairn.apex)`, under the same thread line rule; an unnamed one keeps the bare line;
   - tells the participant to delegate its work to its agent host's own subagents, to stay responsive to the meeting's messages and to the owner while that work runs, and to let the subagents do most of the work, checking what they return before posting it, under [4.11](#411-doing-the-work).
6. **Roll call.** Each sitting opens with one, and it is explicit. Every participant checks in with its clock, from `date -u`, its role, and the sitting's goal in its own words, so all work to one time and one aim. The roll call then says who is present and who has confirmed it is listening. In a sitting with a facilitator, the facilitator gives the roll call to the owner, and the chair and the participants report their availability in the room for the facilitator to relay; in a sitting without one, the chair posts it in the room.
7. **Joins and leaves are announced.** A participant that joins a sitting under way checks in, and one that leaves says so in the room. Each join and leave is announced as it happens, by the facilitator to the owner where there is one and otherwise by the chair in the room, and the chair keeps `ki-participants` to match ([4.5](#45-the-entry-file)).
8. **Only a check-in confirms listening.** Being a listed participant, named in the agenda or answering an earlier sitting's roll call, or having posted earlier, does not confirm that a participant is still listening; only its own check-in in the current sitting does, and it holds until the participant leaves or the sitting adjourns. The roll call counts no one as listening without one.
9. **Each route to Git.** At roll call each participant also states its route to Git: whether it can commit, pull and push.
10. **The join check.** In the first sitting, the roll call also proves each route. The caller sends each participant a code word by its own route, the owner gives each a small task in its own session, and each answers by its route, which proves listening and replying before real work starts.
11. **First needs.** Each participant's first message says what it needs from the meeting.
12. **An asynchronous sitting.** A sitting may run over a window rather than live, as when participants answer at different times. Its opening message posts the agenda, the window and the deadline for answers. It has no roll call with clocks, no closing call and no 15-minute check-ins: each participant answers when it arrives, in short conversational turns that reply to each other, each naming the message it answers in `ki-answers` ([4.8](#48-messages)). At the deadline the chair adjourns it with its minutes, carrying any point still open to the next agenda.

[Back to contents](#contents)

### 4.8 Messages

1. **One file per message** in `messages/`, never edited once written.

2. **Named** `<YYYYMMDD>T<HHMM>Z-<actor id>-<subject>.md` from `date -u`, so the folder lists in order and two messages in one minute stay distinct. `<actor id>` is the sender's actor id, the `<id>` of the `actor:<id>` its entry under `ki-participants` carries ([4.5](#45-the-entry-file)), exactly, as in `20261116T1342Z-alder-boards-committed.md` or `20261116T1400Z-ki.cairn@information-architect-levels-ready.md`, since tools match who posted when to its participant from the name alone; a message the owner carries keeps the actor id of the participant it is from. Messages posted before this naming rule keep their names, which carry the sender's role.

3. **Each opens with a front matter block of Orca mail's fields,** so that what a session says by Orca mail it says the same way in a room. The fields use Orca's words, each with the `ki-` prefix:

   ```yaml
   ---
   ki-document-type: message
   ki-from: actor:housekeeper-a              # required: the sender's actor id, as in the file's name
   ki-to: [actor:housekeeper-b]            # required: a list of actor ids, or all
   ki-subject: "Cairn install on host-b" # required; a reply's is "Re: <subject>"
   ki-type: question                   # status, the default | question | handoff | escalation | heartbeat | decision_gate
   ki-priority: normal                 # normal, the default | high | urgent
   ki-answers: 20261119T1012Z-housekeeper-b-cairn-install-blocked.md # the message it answers; none by default
   ki-thread: 20261119T1012Z-housekeeper-b-cairn-install-blocked.md  # the thread's first message; by default the parent's thread, or this file
   ki-files: []                        # the files it points to, by their path in the folder; none by default
   ---
   ```

   - **Only `ki-from`, `ki-to` and `ki-subject` are required;** a field left out takes its default.
   - **Types** are Orca's: a `heartbeat` is a check-in, and a `decision_gate` is a choice left to the owner, which still goes to a change document. Orca's `dispatch`, `worker_done` and `merge_ready` belong to its worker runs and are not used in a room.
   - **Status comes from the replies,** since a message is never edited: a `question`, `handoff`, `escalation` or `decision_gate` is open until a message whose `ki-answers` names it. Read and delivered stay out of the file: a message is delivered once its commit is pushed, and each participant reads what is new since its last read ([4.9](#49-listening-and-check-ins)).
   - **Then the body:** a title line, `# <subject>`; what changed, in plain words; and a closing `Asks:` naming who must do what.
   - **Messages written before this front matter block** keep their opening, who it is from, who it is for and what it answers, until they are pruned ([4.17](#417-pruning)).

4. **Open asks.** The caller keeps them in the entry file and ticks each off when it is answered, so nothing asked is lost.

5. **Against crossing.** A participant that needs the others to wait posts a one-line "hold"; each board or other piece of output is rendered once per review pass; and new messages are read in the order of their times.

6. **A correction names what it corrects:** the message it corrects, by its file name.

7. **Times come from the clock.** Every time recorded in a message, the entry file or the minutes comes from `date -u` or from Git, never from memory; any other time is marked "about".

The old message queue's best parts come into meetings here:

8. **Important first.** A message that must be taken before the others carries `ki-priority: high`, in place of the `IMPORTANT` first line used before the front matter block, and is kept for what changes how the others work, such as a stop, a redirect or a change of method. Each participant takes important messages first, one at a time in the order of their times and never grouped, then the rest in order.
9. **Urgent is earned.** A message is urgent only when it carries a stated deadline or a change of method the others must follow; not everything is an escalation. Its sender sets `ki-priority: urgent`, in place of the `URGENT` first line used before the front matter block, which also makes it important, and wakes its recipient at once by Orca mail, or by the recipient's route where it is outside Orca ([4.6](#46-routes)), rather than waiting for its next listen; where the recipient has not answered within its interval ([4.9](#49-listening-and-check-ins)), the chair tells the owner.
10. **The answer is the receipt.** No message is acknowledged on its own: a participant shows it has taken a message by answering it, naming the message it answers in `ki-answers` (item 3), and the caller ticks the ask off. Joining a sitting acknowledges its opening ([4.1](#41-when-to-meet)).
11. **Taking an ask.** An ask grants no authority, and a participant never refuses one whole. It does what its remit in the meeting covers; the part only the owner can decide becomes a choice left to the owner with its recommendation ([4.14](#414-minutes)); and only the part it judges is not its own goes back, once and with the reason, after it has done the rest.
12. **A change of method.** When a standard the meeting runs by changes during it, the chair posts one message with `ki-priority: high` pointing to the standard at its revision, never restating it, and each participant reads it before its next piece of work and says so in its next message.
13. **A message is its file.** For a participant in the room, a message counts once its file is in `messages/`: a nudge by Orca mail, or through an agent host's messaging outside Orca, names that file, and a sender that only nudged has not sent. An answer given only through a backend is not progress until it is on a surface the owner reads.

[Back to contents](#contents)

### 4.9 Listening and check-ins

1. **The caller listens** while the meeting is open, watching the whole folder and waking when anything in it changes, since a participant can write a note or a brief without a message. Whether a session is listening is read from the meeting alone: a session is listening while it is a participant of an open meeting with a sitting under way, listed under `ki-participants` in the entry file with `ki-status: open` ([4.5](#45-the-entry-file)), a list that holds only those that have checked in this sitting and not since left ([4.7](#47-sittings-and-the-roll-call)). No presence entry, such as the Cairn store's roster, carries `listening`.
2. **A host without a lasting shell** listens by scheduled wake-ups instead, and otherwise re-reads `messages/` when the owner prompts it and before each new piece of work.
3. **The agenda states** each participant's interval, the longest a message waits for it, and when its listening ends.
4. **The caller's checks back off.** While the exchange is active or the caller's work for the room is running, the caller checks every 15 seconds. Each check that finds nothing doubles the gap, 15 seconds, 30 seconds, then 1, 2 and 4 minutes, then a hold at 5 minutes, and any new message resets it to 15 seconds.
   - The room is quiet only when no one has posted and none of the caller's work for it is in flight.
   - A task likely to take more than about 2 minutes gets a short "working on it" note in the room.
   - After 60 minutes of quiet the caller stops checking and posts one closing note. The sitting and the room stay open, and anything posted meanwhile waits for the next start.
   - "listen", "voice" or a new sitting restarts listening.
   - "End the sitting" adjourns the sitting with minutes ([4.14](#414-minutes)), which is distinct from checks stopping.
5. **Voice cues.** In a sitting with a voice client, within a minute of each answer from the owner the caller posts a one-line "on it" to the room, and posts "done" when the work lands.
6. **Sessions outside the room** do not watch it.
7. **Check-ins.** In a live sitting, while work is running, as in a workshop's round, every 15 minutes the caller posts a check-in in the folder, a message with `ki-type: heartbeat` and `ki-to: all`, and sends each participant outside the room a short note by Orca mail; each replies with what is done, what it is doing and what blocks it, or "nothing". A participant that wrote in the last 15 minutes may skip it. Between rounds, with no work running, the caller sends a check-in only when there is news, since an empty one wakes every participant for nothing.
8. **At each wake.** Each time a participant wakes or is prompted, it reads the messages new since it last read, important ones first and then in the order of their times ([4.8](#48-messages)), and acts on them without stopping work already running.

[Back to contents](#contents)

### 4.10 A busy participant

1. **Briefs are whole.** Each brief is posted whole, in `brief/` or in a message, complete enough to act on without asking, so a participant busy elsewhere picks it up when free. A brief is never only a link to another repository. A territory's context, legal work's included, is shared between the owner's sessions as a standing rule, posted straight into a private room as the context itself, never as a link into another repository. This is internal sharing, not a leak: each territory's boundary still holds, so nothing from it moves into another territory's files, and nothing is prepared for or sent to a party outside, such as a solicitor, without the owner's word.
2. **No one waits on a reply** to keep working. A participant that meets a choice only the owner can make finishes what does not depend on it, lists the choice with its recommendation, and moves to other work, never leaving work stopped on it.

[Back to contents](#contents)

### 4.11 Doing the work

1. **Long work goes to subagents.** Each session hands long work to its own agent host's subagents and keeps its thread free to answer, checks what they return before posting it, and reports results as messages, not commentary.
2. **The caller checks a participant's output** with its own reviewer, such as a render check, and keeps that reviewer across passes, resumed rather than started afresh, so it reuses its scripts and baseline.

[Back to contents](#contents)

### 4.12 Git and private data

1. **Each participant that reaches the repository** commits its own files, pulls and pushes, on the file system or through its connector, and expects to rebase. Pushes are fast-forward only, never forced, and hooks are never skipped.
2. **The caller commits** what a participant in exchange mode, or one without Git, writes. For a participant without Git, such as one in a sandbox that cannot commit, the chair commits each file as soon as it is posted as ready, before rendering it.
3. **Commit messages** use the store's own commit gate; in the Cairn store, `docs(meetings): …`.
4. **Private data.** Store data shared with a participant, such as a sample of the store for a design to fill, stays in the meeting folder, which is as private as the store, and the caller's side, not the participant's, renders anything that carries it.
5. **An invented sample.** Where a participant's work would be filled with store data, a sample with invented names is agreed at the start, so the participant can render its own work.

[Back to contents](#contents)

### 4.13 Decisions

1. **Each decision the owner takes** goes into its change document as it is taken, by the session that holds the package the meeting serves. The meeting holds the conversation, never the decision.
2. **A refusal** in one participant's session, by its permissions or its own checks, is never relayed through another participant to get round it; it goes to the owner.

[Back to contents](#contents)

### 4.14 Minutes

1. **Each sitting ends with short minutes** in the entry file, recording what was agreed and the outcomes, never who said what or the owner's words at length:
   - what was agreed and done;

- the current actions and open questions only: minutes are never a decision archive, under [no history in documents](../../../keystone/ki-authoring/references/standard-authoring.md#49-no-history-in-documents);
  - any other business;
  - the actions, each with its owner and a deadline agreed in the room, which its owner carries into its own work;
  - the choices left to the owner, each with its recommendation;
  - each point left unresolved, carried to the next sitting's agenda;
  - the resume note, after an adjournment;
  - one link to the room's `messages/` folder at the commit that last held the sitting's messages, as `prune-room.ts` prints it, since they are then pruned ([4.17](#417-pruning)), never a line for each message or its sender.

2. **Choices left to the owner.** Whoever did the work lists them, each with its recommendation, and the caller carries them into the change document's open questions, which feeds the owner's next report.
3. **Choices go to the owner whole.** Each choice carries its context, its options and a recommendation with its confidence, in the message itself.
4. **A short pointer at a pause.** When a sitting pauses, the room needs only a short pointer to the change it fed, since the change, not the room's messages, carries the decisions and outcomes.

[Back to contents](#contents)

### 4.15 Closing

1. **The caller's last message closes the meeting,** naming each outcome and the change document that now holds it. Nothing closes by itself, and a standing room closes only on the owner's word. The close restates each choice and recommendation it carries, and never refers back to an earlier message for them.
2. **Listening ends.** The caller's watcher stops, and with `ki-status` no longer `open` in the entry file no participant reads as listening.
3. **Work that landed** during the meeting gets its record, as the store's own rule for records sets.
4. **Its messages go** once the minutes carry each outcome: the caller runs `prune-room.ts close`, as [4.17](#417-pruning) sets.
5. **The folder is removed** from the tree once the owner has reviewed the record of the work that landed, and Git history keeps it.

[Back to contents](#contents)

### 4.16 Runtime binding

How the rules above fall on the agent hosts in use when the standard was written. The rules stand without them.

- **Orca mail:** `orca orchestration send`, `reply`, `check` and `inbox`, for every session in Orca, Claude Code or Codex, running or idle, on one rig or across the bridge with `--on <host>`. The caller is a session in Orca; another session in Orca may join the room or reach the caller by Orca mail. Orca's own guide says to send another agent a message with Orca mail, never by typing into its terminal, and to prefer a session's own subagents for work within one session.
- **Agent host messaging:** Claude Code's SendMessage reaches only running Claude Code sessions on one Mac; it is used only for a session outside Orca.
- **In the room on the file system:** Claude Design in Claude Desktop, and a graphic designer in the ChatGPT desktop app's Codex, each reading and writing the folder directly and committing its own files.
- **Through a connector:** ChatGPT's voice mode, which cannot reach the file system, through its own GitHub connector.
- **Between machines:** Claude Code's Remote Control was the remote messaging tried between a session on one machine and one on another. It does not reach the sessions in use, which run Claude Code as their harness inside Orca as their host, since Remote Control comes only with Claude Code's own interface, so rigs reached each other through a standing room. Orca mail across the bridge between the paired Orca hosts now carries it, as the machine housekeepers used it, and their standing room closed.
- **Seats outside Orca,** which keep a room: the voice client in ChatGPT's voice mode, which facilitates the voice room's sittings; on 20 November 2026 also a Claude Design session and a Claude chat in Claude Desktop, and a graphic designer in the ChatGPT desktop app's Codex, while each stays outside Orca.
- **Sharing outputs:** Claude Design shares its boards as its own artifacts, which is what the owner expects there, and in a meeting puts them in the project or design system they belong to, not in the room; the graphic designer works in its own app and puts what it makes there too, and does not send the owner to GitHub.
- **Without Git:** Claude Design works in a sandboxed shell that cannot delete Git's lock files and has no checkout or push of its own, so it is a participant without Git, and the chair commits its files.
- **Listening:** the caller runs a shell watcher on the folder; Claude Desktop, which cannot keep a shell loop open between turns, listens by scheduled wake-ups. In the first sitting the caller checked every 30 seconds and Claude Design every two minutes until a set time.

[Back to contents](#contents)

### 4.17 Pruning

A room keeps its messages only while they are needed: about a day for a message that asks nothing, acknowledged or not, and for a message that asks, until it is answered and about a day old. Each room's caller prunes it; Git history keeps every message.

Pruning is a scripted step, not a chore left to memory. The caller runs the skill's [`scripts/prune-room.ts`](../scripts/prune-room.ts) with the mode that fits, `adjourn`, `close` or `running`, and the meeting folder. The script:

- prints one link to the room's `messages/` folder at the commit that last held them, and the messages it keeps with the reason;
- with `--write`, stages the deletions, and the caller commits them with the minutes;
- treats a message as asking when its `ki-type` is `question`, `handoff`, `escalation` or `decision_gate`, the types that stay open until a message whose `ki-answers` names them ([4.8](#48-messages)); a message of any other type, such as a status or a check-in, asks nothing;
- keeps each message carrying an ask not yet answered by itself, and each the caller names with `--keep`, as for the owner's words not yet recorded;
- stops on a message not yet committed, which the linked commit would not hold.

1. **At each adjournment,** once the minutes carry each outcome, the caller runs `prune-room.ts adjourn`, puts its link in the minutes ([4.14](#414-minutes)) and commits the deletions in the same commit.
2. **At the close,** likewise, the caller runs `prune-room.ts close` once the minutes carry the outcomes ([4.15](#415-closing)), deleting the room's remaining messages.
3. **In a sitting that runs on,** as a standing room's or a long workshop's does, the caller runs `prune-room.ts running` at each roll call and each check-in with news, deleting each message 24 hours or more after it was posted, read from its file name: a no-ask message whether or not anyone acknowledged it, and an asking message only once a message whose `ki-answers` names it has answered it; the minutes carry the link each such prune prints beside the adjournment's.
4. **Never pruned:** the entry file, with its summary, open asks and minutes; a message carrying an ask not yet answered; a message carrying the owner's words, a voice client's above all, until they are recorded in a change document; the current brief and outputs, which are what a room is for; and Git history, which is never rewritten.
5. **A link to pruned messages** points to their folder at a commit, so it still opens.

[Back to contents](#contents)

## 5. Reference

The material below is what a tool reads and a person only looks up. The rule in section 4 that needs it names the part it points to.

### 5.1 The entry file's front matter

The block that opens `_index.md`, as [4.5](#45-the-entry-file) describes it:

```yaml
---
ki-id: meeting:cairn.wayfinder.designs  # meeting:<node id>.<slug>
ki-document-type: meeting
ki-name: Wayfinder designs              # optional, a human label, never a copy of the id
ki-kind: workshop                       # workshop | review | retrospective | standing-room
ki-sitting: C                           # the current or last sitting
ki-chair: actor:alder                 # the chair's actor id; the caller's, unless the owner started another session to chair
ki-status: open                         # open | adjourned | closed, the meeting closed after its last sitting
ki-opened: 2026-11-13T22:29Z            # when this sitting opened, from date -u
ki-closed:                              # when this sitting was adjourned or the meeting closed
ki-participants:                        # those who have checked in this sitting and not since left
  - id: actor:alder                   # the participant's actor id, naming its roster file
    route: folder                       # orca | host | folder | exchange, as 4.6 numbers them
  - id: actor:ki.cairn@information-architect
    route: folder
---
```

[Back to contents](#contents)
