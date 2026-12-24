---
name: ki-coordination
ki-document-type: skill@2026-11-17T00:55:00Z
ki-kind: governance
ki-applicability: declaration-only
ki-guild: work
ki-depends-on: [ki-authoring, ki-delegation, ki-work-package]
ki-shared-dependencies: [ki-skills:rubric]
ki-contributes: ['.ki.toml']
description: >
  Govern coordinating work under the Knowledge Islands work model: the responsive coordinator, work levels and ids,
  openers and bootstrap, the six states, the mark and the Summary, and the reply forms with their footer. Use while
  coordinating an opened work package, to give a summary or mark, to decide how a session replies, or when an area's
  lead is told "regroup your area"; `ki-delegation` owns background runs.
argument-hint: 'audit <repo> | conform <repo> | drain | educate <repo> | help | mark | receive | refresh | resume | send | status | summary [since <time>]'
---

# Knowledge Islands coordinating work

`ki-coordination` governs coordinating work, the work a worker holds for its supervisor while runs of its own carry the parts: it owns how a session coordinating a valid package of any level behaves with the owner, reports and keeps itself current, under the work model that [GDR-KI-PRINCIPAL-017](https://github.com/knowledgeislands/ki-principal/blob/main/admin/governance/decisions/GDR-KI-PRINCIPAL-017-the-work-model-lives-in-the-skills.md) decides and the [Work Process](https://github.com/knowledgeislands/ki-principal/blob/main/pillars/Philosophy/Model/Processes/Work%20Process/_index.md) note describes. Read [the coordinating-work standard](references/standard-coordination.md) before opening, bootstrapping or coordinating work. It opens with the work model, then the responsive coordinator and the three rules that follow from it: the coordinator never does substantive work itself, every unit of work goes to a detached background agent, and an owner message never pre-empts work in flight.

The standard is one core and its purpose files. [The core](references/standard-coordination.md) holds what every coordinating turn needs and lists each purpose file with what it holds: [reporting](references/standard-reporting.md), [queries](references/standard-queries.md), [holds](references/standard-holds.md), [unattended windows](references/standard-unattended.md), [listening and host sync](references/standard-listening.md), [territory work](references/standard-territory.md), [opening and naming](references/standard-opening.md), [bootstrap and re-anchoring](references/standard-bootstrap.md), [messages and surfaces](references/standard-messages.md), [decisions and change documents](references/standard-decisions.md), [review record](references/standard-review-record.md), [mark, tidy and finishing](references/standard-mark.md) and [sync](references/standard-sync.md). [The migration file](references/migration-coordination.md) holds temporary adjustments, among them the old-to-new thread mapping and its tolerance window, and is deleted once empty.

The core holds the responsive coordinator with its turn budget and heartbeat, the states and moves, the footer and the generated surfaces. Reporting is the one source of the [reply forms](references/standard-reporting.md#41-reply-forms), the [owner report](references/standard-reporting.md#42-owner-report) with its [answers](references/standard-reporting.md#421-answers) and Needs tags, and [the Summary](references/standard-reporting.md#46-the-summary). The [generated surfaces](references/standard-coordination.md#47-generated-surfaces) carry them into the reminder hook's line, the ki-coordinator output style, the run-prompt Report paragraph, each authority footer's report rule and the review-independence line, rendered by `ki dev skill generate ki-coordination`.

[The generated rubric](references/rubric.md) carries the mechanical and judgment criteria, and [the sources](references/sources.md) what the standard rests on and the refresh review.

A repository that runs coordinating work declares `[skills.ki-coordination]` in `.ki.toml` and, under its dependencies, [`ki-delegation`](../../agentic-ecosystems/ki-delegation/SKILL.md) and `ki-work-package`. The declaration enables the backpack's `hooks/coordinator-reminder/coordinator-reminder.sh` conditional pointer, the `hooks/coordinator-footer/coordinator-footer.sh` footer check on every reply of a coordinating session, and the ki-coordinator output-style binding; it proves checkout capability, never session selection or role. Removing it disables those surfaces. Full session-sensitive hook detection remains deferred, and the coordinator performs its own method revision check.

It does not launch, brief, monitor or report for background agents, which `ki-delegation` owns; it does not define the work package or its files, which `ki-work-package` owns; and it does not summarise a single ordinary session, which `ki-work recap` owns and which keeps the ordinary session recap only. Meetings, where named participants gather at one node of the work tree in sittings with messages, check-ins and minutes, are [`ki-meeting`](../ki-meeting/SKILL.md)'s; a coordinating session that joins one follows that skill there.

The [deferred host-move questions](references/sources.md#3-last-review), on queue transfer, host-bound runs and the old session's closing form, stay open without granting implementation authority.

The [assigned-package cascade](references/standard-territory.md#412-coordinating-assigned-packages) covers explicit stewardship and handover, one package per turn, one territory Summary with work-qualified queries, per-package marks and the tree beneath each node, read from `ki-parent`, as its register. STEWARD-FIELD remains a placeholder and creates no field. Where a package of the territory has no active session, its State of play [acts for it](references/standard-territory.md#411-territory-work) on its messages alone, receiving, ACKing, routing and answering them without taking its work forward or transferring stewardship. Work moves along the tree under `ki-work-package`'s [cascade rule](../ki-work-package/references/standard-work-package.md#cascade-down): delegate down, own it if there is no one below, escalate up.

## Operating modes

Carries the universal **AUDIT · CONFORM · EDUCATE · REFRESH** modes and the operational **DRAIN · MARK · RECEIVE · RESUME · SEND · STATUS · SUMMARY** modes a coordinator gives the owner.

Invoked as `help` / `-h` / `?`, it explains this boundary and stops.

### Mode AUDIT

Run `ki repo audit --skill ki-coordination --repo <repo>`.

The native rubric is thin and complements `ki-work-package`'s, under [Mechanical boundary](references/standard-coordination.md#49-mechanical-boundary). It checks only the coordinator binding the repository shows: a repository that declares `ki-coordination` selects the coordinator output style and, where the user's settings are present, runs the coordinator hook with the style deployed, under COORD-8. No item reads report files: a run's reports and briefs stay in its run packet, `$TMPDIR/ki-agents/<run>/`, never under `+/_WORK/` or in the package, and `ki-work-package` checks the packages in the Cairn store. It then reviews coordinator responsiveness, the reply forms, the mark and the refresh rule from the transcripts, reports and packages the owner selects.

### Mode CONFORM

Run `ki repo conform --skill ki-coordination --repo <repo> --dry-run` before applying it.

CONFORM republishes the generated rubric only. It never creates, renames or edits a work package, opens or finishes work, strikes the mark or writes a decision.

### Mode EDUCATE

Run `ki repo educate --skill ki-coordination --repo <repo>` to render the concern and rubric. Explain the responsive coordinator, the openers, the bootstrap and the reply forms from [the standard](references/standard-coordination.md); do not create a declaration or a work file merely to demonstrate them.

### Mode DRAIN

While coordinating, `/ki-coordination drain` stops new launches while the work stays With worker, receives running work and reports `DRAINED` or `NOT DRAINED` in its Summary, under [Draining and resting a session](references/standard-holds.md#41-draining-and-resting-a-session). It does not move the work to any other state.

### Mode HELP

Explain the work levels and forms, the coordinator and its three rules, territory work and Project work with their openers and bootstrap, the six states and the receive words, the reply forms and the footer, re-anchoring after compaction, the decision classes and their life cycle and Finishing Project work, the mark and the Summary, the ki-coordinator output style and the two hooks, and the off-ramps: the Work Process note for the model itself, background runs and the run report in `ki-delegation`, the work package in `ki-work-package`, single-session recaps in `ki-work recap`, the coordination model purpose in [`ki-env-tokenomics`](../../environment/ki-env-tokenomics/SKILL.md) and the theme and Project registry in [`ki-work`](../../keystone/ki-work/SKILL.md).

### Mode MARK

While coordinating, `/ki-coordination mark` strikes [the mark](references/standard-mark.md#41-the-mark), which is only a timestamp, the default start of the next Summary: it writes `ki-mark: <UTC timestamp>` into `_index.md`'s state fields, works the decisions life cycle, prunes the package, keeps every open Needs-tagged query, commits the package and then gives, in the same reply, [the Summary](references/standard-reporting.md#46-the-summary) since the previous mark. Only the owner's instruction, or a hold, moves the mark, and a hold's mark is followed by its Stop instead.

### Mode RECEIVE

While coordinating, `/ki-coordination receive` records the owner's receive under [States and moves](references/standard-coordination.md#45-states-and-moves), as `with me` does.

### Mode REFRESH

**Precondition:** REFRESH writes only this canonical skill under `ki-agent-backpack`.

When invoked from an installed copy, stop and redirect to the backpack's source checkout.

Read [the sources](references/sources.md), compare coordinating practice against the standard, the Work Process note and the rubric, then update the source review in the same commit as any normative change. Where the hard rules, the reply forms, the footer or a footer-hook rule changed, run `ki dev skill generate ki-coordination --write` to regenerate the reminder hook's line and the ki-coordinator output style; `scripts/surfaces.test.ts` fails while either is stale, and holds the style to its five parts and every footer-hook rule.

### Mode RESUME

While coordinating, `/ki-coordination resume` ends a session's rest under [Draining and resting a session](references/standard-holds.md#41-draining-and-resting-a-session). It moves no package, since none is put on hold.

### Mode SEND

While coordinating, `/ki-coordination send` commits and syncs the work package and gives the Summary for the handoff under [States and moves](references/standard-coordination.md#45-states-and-moves).

### Mode STATUS

While coordinating, `/ki-coordination status` says in a plain reply where the work stands: what is running, what waits on the owner and what is blocked, read from the package. It never moves the mark.

### Mode SUMMARY

While coordinating, `/ki-coordination summary` gives [the Summary](references/standard-reporting.md#46-the-summary) since the last mark, or the session's start where there is none, and `/ki-coordination summary since <time>` gives it from any point the owner names. It never moves the mark. A coordinator also gives it after every `mark` and at every send. `/ki-coordination goals` takes a [goal-setting pass](references/standard-queries.md#44-goal-setting-pass) over the Goals section of `_index.md`. `recap` and `full summary` are read as `summary` for the tolerance window.

## Notes

- The owner report and Needs tags are this skill's, and `ki-delegation` links to them. After editing the owner report, the hook line or the output style source, run `ki dev skill generate ki-coordination --write` and commit the rendered surfaces with the standard. No output style, proxy shaping block or communication level shortens an owner report's sections or queries.
- Every coordinating reply closes with the footer, its thread line last, whose one home is `ki-work-package`'s [thread line](../ki-work-package/references/standard-roles.md#46-thread-line); the session name, the `Rename thread:` line and message-line senders carry the same line. Every opener that starts a session names it and has the session rename itself to it first, and tells it to delegate to its agent host's own subagents, stay responsive and check what they return before posting it; no send or resume prompt is emitted, and the owner gets each session's opener from [Opening work](references/standard-opening.md#43-opening-work). A Bootstrap is an owner report, shaped under [Bootstrap](references/standard-bootstrap.md#41-bootstrap).
- Nothing is put on hold: under `ki-work-package`'s [no setting aside](../ki-work-package/references/standard-work-package.md#no-setting-aside) a package's changes stay open, none moved to a roadmap or marked parked, and a coordinator may simply stop and wait for a message as a session rest, under [Draining and resting a session](references/standard-holds.md#41-draining-and-resting-a-session), holding no package. A question for the owner lives in its change document; an Orca item only points there ([three homes](../ki-work-package/references/standard-work-package.md#three-homes)). An over-full package takes the [WIP reset](../ki-work-package/references/standard-work-package.md#4101-wip-reset).
- Every send, receive and mark rewrites `_index.md`'s state fields and Now, under [Picking work up](references/standard-bootstrap.md#44-picking-work-up), and no work package records a session host seat; inventory-based host requirements follow `ki-work-package`.
- Each session commits its own work by explicit path after every finished change, syncs at least every 15 minutes while work runs, and may push everything stacked on `main`, other sessions' commits included, fast-forward only, never forced or with `--no-verify`, stopping on divergence, under [Pushing beneath other sessions](references/standard-sync.md#42-pushing-beneath-other-sessions).
- Work lands, then is reviewed: within a remit from change documents worked through together, high-confidence or reversible work lands on `main` without waiting for the owner, a pull request only where something major is at stake and destructive work only on the owner's word, and the session that did the work records it as it lands, in the subject of the commit that lands it, which says what landed, with nothing for a session spent deciding, under [Landing, then review](references/standard-sync.md#41-landing-then-review).
- The refresh rule compares `git log -1 --format=%h -- skills/work/ki-coordination skills/work/ki-work-package skills/agentic-ecosystems/ki-delegation output-styles/ki-coordinator.md` with `_index.md`'s `ki-method-read`.
- The openers read `Bootstrap as <id> ... under ki-coordination`; the thread-model forms, naming the `state-of-play thread` or the `<project> coordination thread`, and the older `under ki-delegation`, `project thread` and `territory master thread` forms are accepted for the tolerance window and mean the same work.
- The local rubric is the materialised domain contract; generic execution, reporting, transaction safety, and publication remain owned by `ki`.
