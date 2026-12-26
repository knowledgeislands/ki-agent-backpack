# Coordinating-work migration

This file holds temporary adjustments to [the coordinating-work standard](standard-coordination.md), which describes only the final state. Read the standard first; it wins wherever the two differ. Delete each adjustment once its condition is met, and the file whole once it is empty, with no edit to the standard.

## Contents

- [Thread model](#thread-model)
- [Thread-model checkpoint states](#thread-model-checkpoint-states)
- [Rubric reading of thread-model shapes](#rubric-reading-of-thread-model-shapes)
- [Past reports](#past-reports)
- [Other summary words](#other-summary-words)
- [Thread-model re-bootstrap openers](#thread-model-re-bootstrap-openers)
- [Legacy records at bootstrap](#legacy-records-at-bootstrap)
- [Thread-model pick-up blocks](#thread-model-pick-up-blocks)
- [Thread-model checkpoint types](#thread-model-checkpoint-types)
- [Thread-model checkpoint ids](#thread-model-checkpoint-ids)
- [Legacy work ids](#legacy-work-ids)
- [Labels without ids](#labels-without-ids)
- [Single-file work package shapes](#single-file-work-package-shapes)
- [Thread run folders](#thread-run-folders)
- [The `+/_DESIGN/` design-note home](#the-_design-design-note-home)
- [Design notes named `.design.md`](#design-notes-named-designmd)
- [Openers that name the re-bootstrap report](#openers-that-name-the-re-bootstrap-report)
- [Message queue files](#message-queue-files)

## Thread model

A thread-model word or path is read as its work-model counterpart:

| Thread model | Work model |
| --- | --- |
| state-of-play thread, `_state-of-play.md`, id `<territory>.sop` | territory work, `work/<territory>/<territory>/_index.md` in the Cairn store, id `<territory>` |
| coordination thread, `<initiative>.<project>.md`, id `<territory>.<initiative>.<project>` | Project work, `work/<territory>/<territory>.<project>/_index.md` in the Cairn store, id `<territory>.<project>` |
| conversational thread with a checkpoint | ad hoc work, `work/<territory>/<territory>.regular.<slug>/` in the Cairn store, under regular work |
| recurring work homed in an Initiative | regular work, `<territory>.regular`, self-coordinating |
| Initiative, `Streams/Initiatives/`, `initiative:` | theme, `Streams/Themes/<theme>.md`, an optional `theme:` |
| thread folder `+/_THREADS/<run>/` | the work package `work/<territory>/<id>/` in the Cairn store |
| checkpoint, pick-up block, moves | the work package: `_index.md` for the definition, `state.md` for the state; Git as the logbook |
| REST, BUSY, HOLD and DONE frames; resume line | the footer and its closing thread line |
| the copyable stacked reply block | none; the owner answers in speech |
| hold | none: nothing is put on hold, and a session may simply rest |
| `+/_DESIGN/<subject>/`, `Streams/**/design/` | `work/<territory>/<id>/design/` in the Cairn store |

**The tolerance window** lasts until every territory has moved to work packages. Within it, the checkers and every reader accept a `+/_CHECKPOINTS/` checkpoint and a `+/_THREADS/<run>/` folder, each with a warning that names its new home, and the work-package shape passes without one. A session working on thread-model work keeps to the standard through the mapping above, and moves its own files only when its territory's migration moves them.

## Thread-model checkpoint states

A thread-model checkpoint's REST reads as Handoff to supervisor or With supervisor, BUSY as With worker, HOLD as the state its work lies in, since nothing is put on hold, and DONE as Finished. This adjusts the states a coordinator keeps under [States and moves](standard-coordination.md#45-states-and-moves).

## Rubric reading of thread-model shapes

Within the tolerance window the `ki-coordination` native rubric reads no thread-model shape, under [Mechanical boundary](standard-coordination.md#49-mechanical-boundary). A `+/_CHECKPOINTS/` or `+/_THREADS/` folder in a repository is warned on by [`ki-repo`](../../../keystone/ki-repo/SKILL.md)'s COV-1, naming its new home, and `ki-work-package`'s STRUCTURE-2 lists its copies for their owner. Delete this adjustment once the tolerance window closes.

## Past reports

A saved report keeps the form it was written in, and nothing rewrites it: a heading block, form line, status table, art and banner; a block-letter frame and its reply block; a heading other than the owner report's; and queries carrying **Summary**, **Need from you** and **Recommendation**, or written as a single paragraph. Anything that reads past reports accepts these forms, and nothing reads them for state. This adjusts the **Heading** and **Queries** parts of the [owner report](standard-reporting.md#42-owner-report) and [Answers](standard-reporting.md#421-answers).

## Other summary words

Within the tolerance window, `recap` is read as `summary`, `recap and mark` as `ki-mark`, and `full summary` or `summary in full` as a `summary since` the work's `ki-created-at`. This adjusts the verbs under [The Summary](standard-reporting.md#46-the-summary); delete it when [the tolerance window](#thread-model) closes.

## Thread-model re-bootstrap openers

Adjusts [Bootstrap](standard-bootstrap.md#41-bootstrap). Beside the one-line `Re-bootstrap as <id> under ki-coordination.` opener, the thread-model openers, `Re-bootstrap as the <project> coordination thread under ki-coordination.` and `... as the state-of-play thread ...`, are accepted within the tolerance window and mean the same work. Delete when the [tolerance window](#thread-model) closes.

## Legacy records at bootstrap

Adjusts [Bootstrap](standard-bootstrap.md#41-bootstrap), step 4. Where a work has not moved to a work package, the coordinator reads its tolerated legacy record in place of the package's `_index.md` and change documents. Delete when the [tolerance window](#thread-model) closes.

## Thread-model pick-up blocks

Adjusts [Picking work up](standard-bootstrap.md#44-picking-work-up). A thread-model checkpoint keeps its pick-up block, read as the state table in Picking work up through the mapping in [The work model](standard-coordination.md#411-the-work-model), until its territory's migration moves it. Delete once every territory's migration has moved its checkpoints.

## Thread-model checkpoint types

Adjusts [Levels and forms](standard-opening.md#41-levels-and-forms). A thread-model checkpoint declares its type in `role` until it moves: `state-of-play` for territory work, `coordination` for Project work, and `conversational` or no field otherwise. Delete once every thread-model checkpoint has moved.

## Thread-model checkpoint ids

Adjusts [Work naming](standard-opening.md#42-work-naming). A thread-model checkpoint's id is read from its stem until it moves: `_state-of-play` gives `<territory>`, `<initiative>.<project>` gives `<territory>.<project>`, and any other stem gives `<territory>.<stem>`. Delete once every thread-model checkpoint has moved.

## Legacy work ids

Adjusts [Levels and forms](standard-opening.md#41-levels-and-forms) and [Work naming](standard-opening.md#42-work-naming). An id whose second segment names a kind, `sop`, `prj`, `reg` or `regular`, is read as the node its package's `ki-level` gives, since ids carry no kind: `<territory>.sop.<name>`, `<territory>.prj.<project>`, `<territory>.reg.main`, `<territory>.reg.<topic>`, and `<territory>`, `<territory>.regular`, `<territory>.regular.main` and `<territory>.regular.<topic>` stay readable, including HNR inputs and the packages in the Cairn store's Git history; a package placed in `work/` takes its `<territory>.<slug>` id. Reading an id this way changes no work level, state, mark, immutable native or run identity, or history. Derive old and new resolution from actual valid definitions; two physical definitions for one work are ambiguous, never two independently opened packages. This adjustment has no deletion condition: these ids stay readable.

The store keeps no `work-legacy/` folder; Git holds those packages.

## Labels without ids

Adjusts [Work naming](standard-opening.md#42-work-naming), the work name. A label alone, without the id, on a message line or opener is read as the same work within the tolerance window. Delete when the [tolerance window](#thread-model) closes.

## Single-file work package shapes

These tolerances keep work that has not moved to the work package readable. Each is deleted once no work remains in the single-file shape.

- **Pruning reports:** In the single-file tolerance shape, retain the report until its queries are answered and read back in the log, under `ki-work-package` [Tidying the work package](../../ki-work-package/references/standard-work-package.md#410-the-tidy). Adjusts the Judgement item of [Pruning the work package](standard-mark.md#43-pruning-the-package).
- **Message queue:** Work in the single-file shape keeps its `## Messages` section, and a thread-model checkpoint its bold-line messages block, until it moves. Adjusts Place and shape in [Messages between work](standard-messages.md#messages-between-work).

## Thread run folders

A `+/_THREADS/<run>/` folder is checked against its own closed list, `decisions.md` and `<name>.report.md`, within the tolerance window. Adjusts the Flagging item of [Pruning the work package](standard-mark.md#43-pruning-the-package).

## The `+/_DESIGN/` design-note home

A `+/_DESIGN/<subject-slug>/` folder of design notes is read within the tolerance window and moves with its territory's migration. Adjusts [Change documents](standard-decisions.md#414-change-documents).

## Design notes named `.design.md`

A `.design.md` design note is read as a change document and is not renamed; a new one is written as `<slug>.change.md` with its `Base:` and `Touches:` header. Delete this section once no `.design.md` file remains. Adjusts [Change documents](standard-decisions.md#414-change-documents).

## Openers that name the re-bootstrap report

An opener whose first step says to give "the full re-bootstrap report", as the openers under [Opening work](standard-opening.md#43-opening-work) print them, asks for the Bootstrap, and a past report headed `Re-bootstrap`, `Hold report` or `Finish report`, or carrying a state in its form line, is read as the Bootstrap or Stop it records. Delete this adjustment once the openers here name the Bootstrap. It adjusts [Bootstrap](standard-bootstrap.md#41-bootstrap).

## Message queue files

A package that holds a `messages.md`, or a legacy record a `## Messages` section, keeps it until its holder, or the root's guardian while none holds it, takes each line still in it along the tree under [Work between packages](standard-messages.md#messages-between-work), records each disposition where it lands and deletes the file in the same commit; nobody adds a line meanwhile. Delete this adjustment once no package or legacy record holds one. It adjusts [Work between packages](standard-messages.md#messages-between-work).
