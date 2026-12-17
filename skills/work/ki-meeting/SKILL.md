---
name: ki-meeting
ki-document-type: skill@2026-11-17T00:55:00Z
ki-kind: process
ki-applicability: invocation-only
ki-guild: work
ki-depends-on: []
ki-shared-dependencies: [ki-skills:rubric]
description: >
  Call, hold and close a meeting: a room at one node of the work tree where named participants make, review or look back
  on something together, in sittings with a roll call, check-ins and minutes; decisions go to a change document. Use to
  call a meeting, open, adjourn or join a sitting, close one, or choose a workshop, review, retrospective or standing
  room.
argument-hint: 'adjourn <meeting> | call <node id> <slug> | close <meeting> | help | join <meeting> | sit <meeting>'
---

# ki-meeting

**Kind:** process. Runs one meeting from its call to its close, held by hand in a folder of plain files that every participant reaches by its own route.

Read [the meeting standard](references/standard-meeting.md) before calling, joining or keeping a meeting, and the standard for the meeting's type: [workshop](references/standard-workshop.md), which makes something together; [review](references/standard-review.md), which gives a verdict on each part of something made; [retrospective](references/standard-retrospective.md), which looks back for what to keep and what to change; or [standing room](references/standard-standing-room.md), which runs while its members work and closes only on the owner's word. [The sources](references/sources.md) record what they rest on. [The rubric](references/rubric.md) lists what a review of a meeting checks, each criterion a judgment drawn from the meeting standard, except MEETING-2 and MEETING-5, which are hybrid: their mechanical evidence checks the room's folder shape, entry-file sections and id, and each message's file name and front matter (from, to and subject), and whether the room is kept as the standard intends stays judgment.

## When to use it

A meeting is optional. Seats run in Orca wherever they can, and every session in Orca reaches another by Orca mail, on the same Mac or across the bridge to the other, with no meeting; an agent host's own messaging is only for a session outside Orca, and each session keeps its own state in its own package, so no room is needed to hold it. Set up a meeting for either of two first-class uses: to reach a seat outside Orca, such as a voice client, or as a shared workbench, where participants, sessions in Orca among them, share resources and work together on one thing in a sitting; or when the owner asks for one. Where that need lasts, as in a voice client's standing conversation, hold a standing room. A direct message carries conversation, not work: work goes along the tree, and every decision to its change document.

## Contract

- **Routes, the first that works:** Orca mail; the agent host's own messaging, only for a session outside Orca; a meeting folder, reached on the file system or through the participant's own connector to the repository's host; exchange mode, the owner carrying prompts both ways, only as the exception.
- **One caller** calls, keeps, chairs and closes the meeting, and any actor may join it; the owner owns it, and the owner's word decides.
- **The folder** is `meetings/<node id>/<date>-<slug>/` in the store that holds the work tree, today the Cairn store: `_index.md` (summary, brief, agenda, boundaries, open asks, minutes), `messages/`, `brief/` and `notes/`; a standing room needs no `brief/`. The room holds no designs or other work products: each lives in the project or design system it belongs to.
- **Sittings,** A, B, C and on, each opened by its agenda posted in the room and an explicit roll call of who is present and who has confirmed by checking in that it is listening, each join and leave announced as it happens, with a stated end and a closing call before it except in a standing room, kept by listening and 15-minute check-ins while work runs, and adjourned with short minutes, every action carrying its owner and deadline, and a resume note. An asynchronous sitting runs over a window with a deadline for answers instead, and in a sitting with a voice client, the voice client facilitates.
- **Messages** are one file each, opening with a front matter block of Orca mail's fields, of which only from, to and subject are required, and never edited; a sitting's messages go when it adjourns or the room closes, and in a sitting that runs on, a message that asks nothing goes 24 hours after it is posted, acknowledged or not, and one that asks goes no earlier, and only once answered, each prune run by [`scripts/prune-room.ts`](scripts/prune-room.ts), which prints the minutes' one link to the messages folder at a commit and stages the deletions.
- **The meeting holds the conversation, never the decision.** Each decision the owner takes goes into its change document as it is taken; each choice left to the owner goes into that document's open questions.

## Relationship boundary

- [`ki-work-package`](../ki-work-package/SKILL.md) owns the package a meeting serves and its change documents; only the session bound to a package changes it.
- [`ki-coordination`](../ki-coordination/SKILL.md) owns coordinating work, its levels, states and report forms.
- [`ki-delegation`](../../agentic-ecosystems/ki-delegation/SKILL.md) owns the background runs a participant hands long work to.
- [`ki-authoring`](../../keystone/ki-authoring/SKILL.md) owns the format of the change documents that hold a meeting's decisions.
- The store's own contract owns its `meetings/` folder, who keeps it, its roster and its commit gate.

A repository that cannot work without this skill, such as the Cairn store, carries a committed copy of it, recording the backpack commit it came from; that copy is the version that counts there.

## Invocation

- `help`, `-h`, or `?` explains the meeting shape and these verbs without reading or writing anything.
- `call <node id> <slug>` checks the caller may call at that node and that no simpler route serves, chooses the type, makes the folder, writes `_index.md` with its summary, brief, agenda and boundaries, commits it, and opens sitting A.
- `sit <meeting>` opens the next sitting: its agenda, with the points the last minutes carried first, its stated end or, for an asynchronous sitting, its window and deadline, the roll call, each participant checking in with its route to Git and then who is present and who has confirmed it is listening given to the owner by the facilitator where there is one, or posted by the chair, with each join and leave announced as it happens, the join check in the first sitting, listening at the agenda's intervals and the check-ins.
- `join <meeting>` takes part as a participant: rename the session to the line its opener names, first, then read `_index.md` and the brief, check in by its own route, say what it needs, and listen at the interval the agenda gives it, handing its work to its agent host's own subagents and checking what they return before posting it, and say in the room when it leaves.
- `adjourn <meeting>` ends the current sitting with its short minutes, each action with its owner and deadline and each open point carried to the next agenda, and a resume note, then runs `bun scripts/prune-room.ts adjourn <meeting folder> --write`, puts its link in the minutes and commits the deletions with them.
- `close <meeting>`, for a standing room only on the owner's word, writes the closing message naming each outcome and the change document holding it, stops listening, runs `bun scripts/prune-room.ts close <meeting folder> --write` and commits the deletions with the minutes, and leaves the folder for removal once the owner has reviewed the work's record.

With no meeting, no node, or no owner's word to hold one, report what is missing and stop.
