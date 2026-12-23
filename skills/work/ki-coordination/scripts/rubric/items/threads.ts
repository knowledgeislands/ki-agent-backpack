import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import type { CoordinationRubricContext } from '../contexts/coordination.ts'

const SOURCE = 'standard-coordination.md'
const REPORTING = 'standard-reporting.md'
const REPORT_FORMS = 'standard-report-forms.md'
const QUERIES = 'standard-queries.md'
const TERRITORY = 'standard-territory.md'

const COORD_8: RubricItem<CoordinationRubricContext> = {
  code: 'COORD-8',
  title: 'the coordinator hooks and output style are bound where ki-coordination is declared',
  description:
    'In the runtime-specific Claude Code binding, a repository that declares `[skills.ki-coordination]` selects `"outputStyle": "ki-coordinator"` in its tracked `.claude/settings.json`, and, where the user\'s Claude Code settings are present, they run the harness `hooks/coordinator-reminder/coordinator-reminder.sh` at `UserPromptSubmit` and `SessionStart` and `hooks/coordinator-footer/coordinator-footer.sh` at `Stop`, and the style is deployed as `~/.claude/output-styles/ki-coordinator.md`. The user-environment manager, chezmoi, stays the binder; the rubric only checks that the binding is present.',
  sources: [`${SOURCE}#coordinator-responsiveness`],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        "Select the output style in the repository's tracked `.claude/settings.json`; bind both hooks and deploy the style through the user-environment manager, such as `chezmoi apply` after reviewing `chezmoi diff`, rather than by editing user settings by hand."
    },
    audit: { phase: 'INSPECT', run: ({ binding }) => binding.outcomes }
  }
}

const COORD_4: RubricItem<CoordinationRubricContext> = {
  code: 'COORD-4',
  title: 'coordinators stay responsive and work stays current',
  description:
    'A coordinator never does substantive work itself, sends every unit of work to a detached background agent and treats an owner message as steering rather than a stop; each turn makes at most five tool calls with reads limited to the work package, one read of its files counting as one call, the agent host view of its agents, one report and one short file and writes limited to the work package, its change documents included, and a brief, waits only on the agent host notice or a detached background check, keeps a background check armed while work lies with a worker that wakes it only when a run finishes, with no timed bound and no timed update while it waits, with no heartbeat otherwise, keeps one inbox watcher armed only when the owner has asked the thread to listen, or it is a Rig host sync thread, and the work is not draining or Finished, that silently fetches and fast-forwards and wakes it only on a new meeting message or a finished run, shows the meeting line in the banner only while the session is in a meeting, naming the meetings and who it works with there, reads new messages in the meetings it sits in at each wake, important messages first, answers owner messages within one short turn and reports drift in one line; each territory Capital has one main State of play coordinating registered Project packages within its cap, through explicit committed assignment and acknowledged handover of in-flight runs without timeout takeover; the assignment field remains undecided. It acts in one assigned package per turn, keeps the queue and seeds each package and opener, and any secondary State of play names the main as `parent`, the tree beneath it being its register, and routes cross-cutting matters to the main, which stays the front door for the owner; Project work works only its Project, follows the bootstrap, keeps the state in its `_index.md` current and records approvals before launching; a routed line is never rejected whole, only the part not its own returned once to the State of play that routed it.',
  sources: [
    `${SOURCE}#coordinator-responsiveness`,
    'standard-listening.md#41-inbox-watch',
    `${TERRITORY}#coordinating-work`
  ],
  judgment: {
    scope: 'Coordinator transcripts, work packages, change documents and summaries the owner selects for review.',
    prompt:
      'Did the coordinator keep within five tool calls a turn, delegate rather than analyse, draft, edit, test or wait in the foreground, issue no command that may wait for a permission prompt, such as an `rm` with a glob, variable or `$(...)` target, `git worktree remove` or a foreground `sleep` of 60 seconds or more, give timed updates only when work launched or a run finished, with no timed wake or update while waiting, keep the inbox watcher armed only when the owner had asked the thread to listen, or it was a Rig host sync thread, and the work was not draining or Finished, show a meeting line in the banner only while in a meeting, naming the meetings and who it works with there, answer owner messages within one short turn and stop work only on an express, named instruction, does territory work stay on project management with active Project work within the cap and a prepared package and opener for each, and does each piece of Project work run through background agents from a current state in its `_index.md`, taking its message queue in priority order?',
    outcomes: ['conforming', 'delegate longer work', 'escalate to owner'],
    guidance:
      'Move longer coordinator work into background agents and note the drift in the Now of `_index.md`; escalate to territory work when a direction touches more than one Project.'
  },
  verdict: 'judgment'
}

const COORD_5: RubricItem<CoordinationRubricContext> = {
  code: 'COORD-5',
  title: 'coordinators note tangents, link records and keep checkouts current',
  description:
    "A coordinator notes each passing side topic as a new open change document for its area, numbered after the others, holding its dated line, names every record, work file, theme and Project by its title in plain words with its full code in brackets after it, linked to its local path, never by a code alone or a shortened one, and fast-forward pulls affected clean primary checkouts after background agents push. Commit each complete unit and finished package change by explicit path before its turn ends; sync after each finished change and at least every 15 minutes. Push everything stacked on main, including other sessions' commits, fast-forward only, never forced or with --no-verify, stopping on divergence. Conflict repair belongs to a bounded isolated run that rebases only this work's unpublished commits and stops on other content, uncertain ownership or judgement. High-confidence or reversible work lands on main without waiting for the owner, a pull request only where something major is at stake and destructive work only on the owner's word, and the session that did the work records it as it lands, in its theme record's New since in the same commit, with no dated record and nothing for a session spent deciding.",
  sources: [
    'standard-mark.md#42-noting-tangents',
    `${REPORTING}#linking-records`,
    'standard-sync.md#44-keeping-primary-checkouts-current',
    'standard-sync.md#41-landing-then-review'
  ],
  judgment: {
    scope: 'Coordinator transcripts, status lines, reports, summaries and work files the owner selects for review.',
    prompt:
      "Were side topics noted without derailing the work and later taken up or cancelled by the owner, does every mention of a record, work file, theme or Project is named by its title in plain words with its full code in brackets after it and a local link, never by a code alone or a shortened one, and are the owner's primary checkouts current, with dirty or diverged ones reported rather than altered? Were completed package changes committed promptly, was the 15-minute sync floor met, and did any conflict run stay within those ownership and authority boundaries?",
    outcomes: ['conforming', 'note or take up tangents', 'fix references', 'refresh checkouts', 'escalate to owner'],
    guidance:
      'Move tangents into a new change document for their area or their proper home, replace bare, shortened or unlinked codes with the title in plain words and the full code in brackets, linked to local paths, and fast-forward only clean checkouts; report a dirty or diverged checkout to the owner instead of repairing it.'
  },
  verdict: 'judgment'
}

const COORD_6: RubricItem<CoordinationRubricContext> = {
  code: 'COORD-6',
  title: 'coordinators report in the owner forms, summarise from the mark and refresh their guidance',
  description:
    "A coordinator asks clear-option decisions one at a time in two replies: the first starts a short background timer and ends with the previous answer's read-back, saying what was chosen and what it changes, and the next query's context as chat Markdown opening with a `Query <n> of <total>` counter line, a query about a field or a format showing its real current value from the store or repository and what it would become, and the second, woken by the timer, holds only a short question card with a one-line title, short option labels, each real option's description giving what it changes and why someone would choose it, and the recommendation first, at most two real choices followed by the two discussion options, Talk it through now and Come back at the end, or plain chat Markdown alone where the runtime has no card or no wake, with the same two options; it applies each real answer to its change document before the next first reply, takes the queries deferred to the end again before closing the set, and closes the set with a mark and then the Summary, or, in a quick round the owner takes by asking for it or by answering several queries at once, reads every answer back in one list and launches the decided work together once the round's answers are in, applies each owner decision to its change document's outline or Steps before launching its work, keeping no decision log and no owner's words, and reads each answer back in chat as taken, writes everything the owner reads in plain English that needs no knowledge of the bots' system, with no invented term, code, tag, change or step number or record identifier, a tag staying only the handle the owner answers with, a status table row naming its work in plain words first, and outside references cited in full and explained, and gives every reply the structure and layout its trigger sets, opens every reply with its reply id, `**Reply HH:MM**`, the UTC time read from the clock, gives `NO_REPLY` alone, with no reply id or other text, only on a turn with nothing for the owner, one only taking note of status mail or a notice needing no answer or one whose mail it answered through the host's reply command where that send succeeded and nothing in the turn needs the owner, no decision, failure, blocker or material risk, opens every Summary, Status, Bootstrap and Stop with the report heading, with no rule before it, one `#` heading whose one link is the work's own name to its package's `_index.md` in the Cairn store by absolute path, never a repository, README, folder, theme page or Project note, with `State of play` plain text, a bold form line giving the reply structure, the local time and the last mark, with no state, and one rule, keeps the sections at H2 and each query at H3, a Summary's sections being `## Summary` with a bold headline and what changed, `## Status` with its two-column Change and Where it stands table, a row per change document or sub-package holding a live item in the order `_index.md`'s Changes lists them and one catch-all row, each item line opening with its holder's glyph and the owner's items last by query tag, and `## Queries` with the open queries in full, at most three, most critical first, with a line counting the rest, then the footer of the Knowledge Islands art, unless `no art` was asked for, and the banner, and any other report's those of the owner report, each query carrying Context, Query and lettered Options, every option carrying its justification beside what it changes, with a) marked recommended with a high, medium or low confidence and a one-line reason and no bullets, with a reply block whenever it asks the owner to decide anything, its queries grouped by priority under numbered headings and each line, `<TAG> a (high)`, carrying the recommended option's confidence, closes every such report with the glyph banner exactly as the standard prints it, omitting routine push state and other sessions' stacked commits and reporting a failed push that prevented publication of the run's own unit with its unit and reason, a `###` heading of the glyph state and at, a settled state showing its holder's glyph alone and an arrow only in a handoff state or With worker's bracketed hold or handoff target, a counts line giving each actor's do and defer, then blocked and parked, and a list whose robot and owner items read `do` with their time or `defer` with their release, a meeting line naming the meetings the session is in and who it works with there, left off when it is in none, and exactly one closing thread line, `<role glyph> 🔑 <work-id>` for every explicitly coordinating package, including main and secondary State of play, Project, regular and ad hoc work, its glyph from the role catalogue, with the actor's roster name first and that form in brackets where the seat's actor is named, as `Alder (🪨 🔑 cairn.apex)`, or `🧵 <work-id>` for a session with no role yet, never a send or resume prompt, and Finished once only at Project close, rewrites the state fields of `_index.md` at every send, receive and mark, naming no session host seat, gives a Stop only when work finishes, putting no package on hold, and drains without a hold, or stays With worker, blocked, with one line on what blocks it, never points an owner-facing report back to an earlier one, keeps its one mark, only a timestamp, in the state fields of `_index.md`, gives the Summary after every `mark` and the Position after `mark only`, and gives Summaries since that mark, the session's start or any time the owner names that carry every open item forward across marks, at each mark deletes each change document whose work has landed, with no numbering, and tidies its own package, and re-reads this standard at bootstrap, before each work-file update and whenever the skill has changed, keeping the revision read as `method-read` in the state fields of `_index.md`. A report written before 2026-10-22 keeps its send or resume line; one written before 2026-10-18 keeps its block-letter frame, resume line and reply block, and one written before 2026-10-14 its earlier heading and query shape. Summary Done and In Progress are windowed on the mark; handoffs appear once in Done, roadmap-held items stay in the roadmap and Outstanding holds only this work's holdings. Carry requested Findings and hand-on prompts until the owner acknowledges them, in full the first time and in one line after, with a one-line count of open findings in an Update or Answer. Bootstrap and re-bootstrap include one Rename thread: /rename <thread line> line in Done, the named paste-line exception. Drain checks put DRAINED or NOT DRAINED in Done and keep the thread line last. Unattended entry records the unambiguous end, baseline revisions and plan; each unit keeps a compromise log of what was asked, shipped and left, shipping the nearest useful slice rather than nothing; a question put to the owner during the window is asked in plain text in the thread, never through a blocking question prompt, waits a couple of minutes at most and, unanswered, is parked as a query with nothing done on it, silence never read as consent; return is the Summary across repositories with failures and misses, then the next mark only after the owner has seen it.",
  sources: [
    `${SOURCE}#coordinating-practices`,
    `${REPORT_FORMS}#report-forms`,
    'standard-holds.md#41-draining-and-resting-a-session',
    'standard-mark.md#41-the-mark',
    'standard-unattended.md#42-unattended-windows',
    `${QUERIES}#interactive-pass`,
    `${QUERIES}#431-quick-round`
  ],
  judgment: {
    scope: 'Coordinator transcripts, summaries, change documents and packages the owner selects for review.',
    prompt:
      "Were clear-option decisions asked one at a time in two replies, the first starting a short background timer and ending with the previous answer's read-back, saying what was chosen and what it changes, and the next query's context as chat Markdown opening with a counter line, showing a field's or a format's real current value and what it would become, the second, woken by the timer, holding only a short question card, or plain chat Markdown where the runtime has no card or no wake, every real option saying what it changes and why someone would choose it, with the recommendation first and the two discussion options last, each real answer applied to its change document before the next first reply, the queries deferred to the end taken again, and the set closed with a mark and then the Summary, or, in a quick round, every answer read back in one list before the decided work launched together, and any question in an unattended window asked in plain text with no blocking prompt, was every decision applied to its change document's outline or Steps before its work launched, with no decision log or owner's words kept, and every answer read back as taken, did each reply take the structure and layout its trigger sets and open with its reply id read from the clock, was a bare `NO_REPLY` given only on a turn with nothing for the owner, only noting status mail or a notice, or after a mail reply sent successfully with no decision, failure, blocker or material risk left unreported, does every Summary, Status, Bootstrap and Stop open with the report heading as the standard draws it, the work's display names in one `#` heading with only its own name linked, to its package's `_index.md`, the bold form line with no state and one rule, with the owner report's sections at H2 and queries at H3, each query giving Context, a one-sentence Query and lettered Options, every option with its justification, with a) marked recommended with a confidence and one-line reason, never high for a destructive course resting on unverified claims, a reply block whenever it asks the owner to decide anything, grouped by priority under numbered headings with each line carrying its confidence, and no pointer back to an earlier report, does every such report close with the glyph banner as the standard prints it, the holder's glyph alone in a settled state and an arrow only in a handoff state or With worker's bracketed target, the counts line in do and defer and the holder list, with no decision number anywhere in it, and exactly one closing thread line identifying the work type, exact label and id in every state, with no send or resume prompt, does every send leave the state fields of `_index.md` agreeing with the banner and naming no session host seat, does a Stop at Finished carry only Done, In Progress with Left over and Queries, with no package put on hold, or stay With worker and say what blocks the drain, does each Summary run its `## Summary`, the two-column status table as the full board with holder glyphs, and the open queries in full, at most three, most critical first, with a line counting the rest, then the footer, does `_index.md` hold one mark, does each Summary cover the window it names with outstanding work in full, at each mark was each change document whose work had landed deleted and the package tidied to its closed list, and does the ki-coordination revision noted in `_index.md` match the skill's latest change, do owner reports, run reports and banners omit routine push state and other sessions' stacked commits, and does a failed push preventing publication of the run's own unit name that unit and reason, with a Stop keeping nothing about pushes beyond a failure? Does a territory Summary name each package, qualify each query by work id and tag, keep queries and answers in their owning package and preserve each package's state, since, mark and beat? Are inventory-based host requirements limited to device-dependent execution, preserving IMPORTANT and queue order? Are Summary holdings windowed on the mark, requested findings and prompts carried until acknowledged, in full the first time and in one line after, rename and drain lines in Done, and unattended entry, scope and return consistent with the grant, each unit with its compromise log and nearest useful slice, with every question the owner left unanswered during the window parked rather than acted on?",
    outcomes: [
      'conforming',
      'apply decisions',
      'add the banner',
      'restore the mark',
      'tidy the package',
      'refresh guidance',
      'escalate to owner'
    ],
    guidance:
      "Apply missing decisions to their change documents and give missing read-backs before further launches; open each report with the report heading, the package's name linked whole to its entry file `_index.md`, and its glyph form line, at the shared heading levels, give each query its Context, Query and lettered Options, each with its justification, a) recommended with its confidence and reason, and close each with the glyph banner and its closing thread line as the standard prints, restate anything that said see earlier, add the missing status-table rows and open queries to a Summary; restore the mark in `_index.md` and summarise from it; delete each change document whose work has landed, and home the outcomes and queries of each received report before removing its run packet, keeping any whose home is unclear; and re-read this standard, update the noted revision and tell the owner what changed."
  },
  verdict: 'judgment'
}

const COORD_13: RubricItem<CoordinationRubricContext> = {
  code: 'COORD-13',
  title: 'coordinators have doubtful and destructive queries reviewed blind',
  description:
    'Before a query reaches the owner, a coordinator sends every query whose recommended option carries `medium` or `low` confidence, and every `high` one whose course destroys, deletes or publishes, to one blind review run on the strongest model at high effort, under Codex rather than Claude Code where independence matters; agreement lifts the confidence one level, never to `high` for a destructive course resting on claims not verified directly, with its reason beginning `reviewed`, and disagreement keeps the confidence, begins the reason `review disagrees` and shows both views in the query. The review brief carries the review-independence sentence and states earlier decisions as dated facts, and a review that challenges an earlier decision is shown at the end of the Context with an option to revisit it, never acted on without the owner. The queries a run report raises are reviewed at receive. A query still below high confidence after review is split into separately tagged parts; packed queries are unpacked before an unattended window. After a Summary that lists open queries, and on request, the interactive pass, unless the owner takes a quick round, asks exactly one decision at a time, each query in two replies, and applies and reads back each answer before the next, saying what was chosen and what it changes; every query also offers Talk it through now and Come back at the end, and the queries deferred to the end are taken again before the closing mark.',
  sources: [`${QUERIES}#query-review`, `${QUERIES}#interactive-pass`, `${QUERIES}#431-quick-round`],
  judgment: {
    scope: 'Coordinator summaries, change documents and review-run reports the owner selects for review.',
    prompt:
      'Did every medium- or low-confidence query, and every high-confidence query with a destructive course, pass one blind review run before it reached the owner, did the run see the query without its recommendation or confidence, with the review-independence sentence and earlier decisions stated as dated facts, does each agreed query show its lifted confidence with a reason beginning `reviewed`, or, where the agreement rests only on precedent or only on how the coordinator framed it, its unchanged confidence with a reason beginning `reviewed, precedent only`, does each disputed one keep its confidence and show both views, and does each challenge to an earlier decision end the Context with an option to revisit it?',
    outcomes: ['conforming', 'review the query', 'show both views', 'escalate to owner'],
    guidance:
      'Hold an unreviewed query back from the owner until one blind review run has seen it, then mark it reviewed with its lifted confidence, or with its unchanged confidence and `reviewed, precedent only` where the agreement rests only on precedent or framing, or show both views, and show any challenge at the end of the Context with an option to revisit it; never raise a destructive course resting on claims not verified directly to high.'
  },
  verdict: 'judgment'
}

const COORD_14: RubricItem<CoordinationRubricContext> = {
  code: 'COORD-14',
  title:
    'every recommendation for the owner carries context, recommendation, confidence, reasoning and confidence checks',
  description:
    'Every recommendation, suggestion or proposed next step for the owner, in any channel or app, whether or not a formal question, carries five labelled parts and stands on its own: Context (what the matter is in plain words with every tag and term explained and each record named by its title with its full code in brackets after it, why it is asked now and what waits on it, what is already decided, and what follows from each answer), Recommendation (listed first), Confidence (`high`, `medium` or `low`, with what it means), Reasoning (the evidence, the trade-off, the cost of being wrong and whether it can be undone) and Confidence checks (what check, fact, document or answer would move the confidence up a level, required for medium and low, and for high wherever anything would raise it; the same part labelled `To raise confidence` or `What would raise it` also counts). Each option says what it leads to, and a wording change shows the passage with deleted and inserted words labelled in place, then the proposed wording. A recommendation missing a part is not given.',
  sources: ['../../../keystone/ki-authoring/references/standard-authoring.md#48-a-question-for-the-owner'],
  judgment: {
    scope:
      'Questions in coordinator summaries, change documents, Outbox cards and chat that the owner selects for review.',
    prompt:
      'Does each recommendation carry labelled Context, Recommendation, Confidence, Reasoning and Confidence checks, the last also accepted as `To raise confidence` or `What would raise it`, does its Context explain every tag and term in plain words and name each record by its title with its full code in brackets after it, say why it is asked now and what waits on it, state what is already decided and say what follows from each answer, is the recommendation listed first, does the confidence say what it means, does the Reasoning give the evidence, the trade-off, the cost of being wrong and whether it can be undone, do its Confidence checks name what would move it up a level for every medium or low and for a high wherever anything would, does each option say what it leads to, and does a wording change show the passage with deleted and inserted words labelled and not only coloured, then the proposed wording?',
    outcomes: ['conforming', 'send back to its writer', 'escalate to owner'],
    guidance:
      'Hold a recommendation missing a part back from the owner and send it to its writer to complete; explain each tag and term in the Context, list the recommendation first, give the confidence with its meaning, add its Confidence checks, and show a wording change marked in place before the proposed wording.'
  },
  verdict: 'judgment'
}

const COORD_15: RubricItem<CoordinationRubricContext> = {
  code: 'COORD-15',
  title: 'questions, actions and completed records are drawn as separate forms',
  description:
    'A page that shows a change document draws questions, actions and completed or answered records as three forms. A question keeps its Context, recommendation, confidence and reasoning as written; an action is complete only when ticked or labelled Done or Executed, never Agreed; state is read only from a tick or a labelled field that opens a line, outside fences and quotes; an open question never shows as answered; and nothing authored is dropped or invented.',
  sources: [`${QUERIES}#412-questions-actions-and-completed-forms`],
  judgment: {
    scope: 'Change documents and the pages and cards that draw their Steps and Open sections.',
    prompt:
      'Are questions, actions and completed records distinct forms, is state read only from a tick or labelled field outside fences and quotes, does Agreed leave an action open, does an open question keep its answer controls, and are context, recommendation, confidence, reasoning, wording and provenance kept without invention?',
    outcomes: ['conforming', 'correction required', 'escalate to owner'],
    guidance:
      'Draw the three forms apart, read state only from ticks and labelled fields, keep an open question open, and show the authored text unchanged.'
  },
  verdict: 'judgment'
}

const COORD_16: RubricItem<CoordinationRubricContext> = {
  code: 'COORD-16',
  title: 'review on any ordinary document uses its sidecar, no second store and the review page',
  description:
    'Any ordinary document can be viewed in review mode through an optional sidecar. Profile and mode are independent, entering review never rewrites the document, the viewer reuses one note store, notes keep their binding and provenance, reading mode shows no review layer, existing notes carry over, and a document actively under review is drawn on the review page, led by two priorities whose failure fails conformance whatever the facts, answers or top-bar extras: legible, contrasting Strong, Sound and Weak marks with consistent strength classes in both layouts, and analysis beside each section and paragraph with a visible explanation of why each analysed paragraph has its strength and what would change it; then the Reading and Reviewing layouts with no sidecar data lost on a switch, the four View checkboxes all on at the start, an exact verbatim anchor unique within its paragraph for every point, a strength for every passage shown never by colour alone, the whole-paragraph marker and per-anchor badge, title and hover summary shown as gaps and not judged until the format supports them, facts with an honest source, certainty and binding, and a standard that holds no case-specific content of its own (a reviewed document keeps its own domain content), the shared hover card for every hover, a popover or Suggestions row on click with keyboard equivalents and focus return, and the shared page chrome.',
  sources: [
    'standard-review-record.md#412-reading-the-record-modes-and-toggles',
    'standard-review-record.md#413-review-on-any-ordinary-document'
  ],
  judgment: {
    scope: 'Viewers and review records that open review on an ordinary document.',
    prompt:
      'Does review open on the document without rewriting it, keep notes in one store with their binding and provenance, show no review layer in reading mode, carry existing notes over, and draw a document under review on the review page, first with legible, contrasting and consistent strength marks in both layouts and a visible explanation beside every analysed paragraph of why it has its strength and what would change it, a failure on either failing conformance whatever else holds, and then with its layouts, View checkboxes, anchors, highlights, facts, hover, click and chrome as set, each fact showing its source, certainty and binding honestly, and with no case-specific content in the standard itself, while a reviewed document keeps its own domain content?',
    outcomes: ['conforming', 'correction required', 'escalate to owner'],
    guidance:
      'Keep notes in the sidecar or the existing note store only, leave the source untouched, carry earlier notes over with their binding and provenance, and draw every document under review on the review page without changing a file, a fingerprint or what an answer means.'
  },
  verdict: 'judgment'
}

export const COORD: RubricFamily<CoordinationRubricContext, CoordinationRubricContext> = {
  code: 'COORD',
  title: 'Coordinating work',
  description:
    'The coordinator binding a repository shows, and the responsiveness, reporting and currency of the coordinators who work there.',
  standard: SOURCE,
  selectContext: (context) => context,
  items: [COORD_8, COORD_4, COORD_5, COORD_6, COORD_13, COORD_14, COORD_15, COORD_16]
}
