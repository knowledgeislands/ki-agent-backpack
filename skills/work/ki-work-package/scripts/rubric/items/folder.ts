import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import type { WorkPackageRubricContext } from '../contexts/work-package.ts'
import { CHANGE_WORD_LIMIT, type FolderOutcomes } from '../contexts/work-package-layout.ts'

const SOURCE = 'standard-work-package.md'
const TIDY = `${SOURCE}#410-the-tidy`

const FOLDER_1: RubricItem<FolderOutcomes> = {
  code: 'FOLDER-1',
  title: 'every package holds only its closed list',
  description:
    "A package holds only its `_index.md`, its change documents `NN-<slug>.change.md`, any work documents `NN-<slug>.work.md`, at most one draft file `NN-<slug>.<word>.md` beside each change document, its number and slug that document's and its word one lower-case word other than `change`, `work`, `state`, `decisions`, `discussions`, `messages`, `brief`, `report`, `findings` or `feedback`, any stand-alone HTML page `<name>.html` that its `_index.md`, a change document or a draft file beside it links, for a view Markdown cannot serve such as an interactive or 3D one, any review image (PNG, SVG, JPEG, WebP or GIF) that such a Markdown page beside it links, or a folder named by a change document's slug holding only the review images it needs, while a decision is pending, each image above 1 MB warned on and one above 5 MB failed, a `done/` folder of landed evidence holding only `NN-<slug>.md` files, each with the change document `NN-<slug>.change.md` of the same number and slug beside it, and sub-packages of the same shape, each a folder named by a lower-case kebab slug holding its own `_index.md` and one or more change documents. Any other file or folder fails: a draft file with no change document beside it, an HTML file no Markdown page beside it links, an image no Markdown page beside it links outside such a folder, a second draft of one change document, a draft whose word is barred, a `done/` file with no change document beside it, any other name or a subfolder in `done/`, an empty folder, `done/` included, `state.md`, `decisions.md`, `discussions.md`, `messages.md`, focus folders, run reports, briefs, findings, feedback, scripts, screenshots other than review images, scratch folders and tool output.",
  sources: [
    `${SOURCE}#43-the-shape`,
    `${SOURCE}#46-change-documents`,
    `${SOURCE}#html-page`,
    `${SOURCE}#review-images`,
    `${SOURCE}#done-folder`,
    `${SOURCE}#47-sub-packages`
  ],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance:
        "Under the tidy, fold the state into `_index.md`, apply live decisions to the change document they belong to and move open points into its Open section, and delete what has a durable home or is temporary output, which belongs in the run's temporary directory. Fix only your own work's package; tell other work by a message."
    },
    audit: { phase: 'INSPECT', run: ({ closed }) => closed }
  }
}

const FOLDER_4: RubricItem<FolderOutcomes> = {
  code: 'FOLDER-4',
  title: "no finished work's package is left standing",
  description:
    "Finished work keeps its package with `state: finished` only until its close-out; no coordinator reads a Finished work's package, so every package whose state is `finished` is due for close-out, whatever its mark.",
  sources: [TIDY, `${SOURCE}#415-removal-lifecycle`],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        'The finishing coordinator deletes the package at the mark that closes it; where the package outlives the finishing thread, territory work closes it at an owner-authorised mark whose report names it: once every close-out check holds, it deletes the package in one commit, Git keeping it, and otherwise deletes nothing and puts one open point to the owner in a change document of its own.'
    },
    audit: { phase: 'INSPECT', run: ({ finished }) => finished }
  }
}

const FOLDER_8: RubricItem<FolderOutcomes> = {
  code: 'FOLDER-8',
  title: 'every change document and sub-package is linked from Changes',
  description:
    "A package's `_index.md` Changes section links every change document and every sub-package the package holds, so that an agent pointed at the entry file reaches all of its work.",
  sources: [`${SOURCE}#44-the-entry-file`, `${SOURCE}#47-sub-packages`],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance:
        "Add one list item under `## Changes` for each unlinked change document or sub-package, saying in a line what it is and where it stands. Fix only your own work's package; tell other work by a message."
    },
    audit: { phase: 'INSPECT', run: ({ changes }) => changes }
  }
}

const FOLDER_9: RubricItem<FolderOutcomes> = {
  code: 'FOLDER-9',
  title: 'change documents are kept short and hold no Decided section',
  description: `A change document carries the agreed change and its open points, not settled matter: it is flagged for a tidy when its prose runs past about ${CHANGE_WORD_LIMIT.toLocaleString('en-GB')} words, its front matter, fenced code blocks, HTML comments and link targets not counted, or when it holds a Decided section, a heading at any level that is or begins with Decided once any section number is set aside. Both are warned, never failed. A change document's draft file is not a change document, and is not read.`,
  sources: [`${SOURCE}#46-change-documents`, TIDY],
  mechanical: {
    level: 'WARN',
    heuristic: true,
    remediation: {
      class: 'diagnostic',
      guidance:
        "At the package's next tidy, apply each decided point to the outline or Steps and remove it from the document, and delete the document once its work has landed. Fix only your own work's package; tell other work by a message."
    },
    audit: { phase: 'INSPECT', run: ({ tidy }) => tidy }
  }
}

const FOLDER_10: RubricItem<FolderOutcomes> = {
  code: 'FOLDER-10',
  title: 'every Do, Defer and Blocked clause is in its machine form and reaches what it waits on',
  description:
    "An open question or unticked step in a change document is do unless it carries a Defer clause, or a Blocked clause that counts it blocked, and an unticked step is the worker's do unless it carries `**Do:** owner`, the owner's own action; an item carries one of the three at most, ending its item once, in its machine form: `**Do:** owner`, or `**Defer:** <holder> · until <YYYY-MM-DD>`, optionally with a UTC time, `<HH:MM> UTC`, after a space, or `**Defer:** <holder> · after [<change title> (<n>)](<relative path>.change.md)`, optionally with `step <k>` after a space, or `**Defer:** <holder> · after <plain text>`, plain text holding no link, not ending in a parenthesised number `(<n>)`, running to the item's end; or `**Blocked:** <holder> · since <YYYY-MM-DD>`, optionally with a UTC time likewise, then ` · on ` and what blocks it, plain text holding no link or `[<change title> (<n>)](<relative path>.change.md)`, optionally with `step <k>` after a space; the holder in either `owner`, `run/<name>` or an actor's name. The item is read whole, its continuation lines included. A clause not in that form or not at its item's end, two on one item, any two of Do, Defer and Blocked together, a date that is no real calendar date or a time outside 00:00 to 23:59, or a link that is not a relative path or reaches no change document is warned, never failed, so the do, defer and blocked piles read from the files stay true. A clause inside inline code or a fenced block is an example, and is not read.",
  sources: [
    `${SOURCE}#defer-clause`,
    `${SOURCE}#blocked-clause`,
    `${SOURCE}#do-clause`,
    `${SOURCE}#46-change-documents`
  ],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        "Rewrite the clause in its machine form at the end of its question or step, keep one of Do, Defer and Blocked, or repoint its link at the change document it waits on; where that change document has gone, its work has landed, so remove the clause and the item is do again. Fix only your own work's package; tell other work by a message."
    },
    audit: { phase: 'INSPECT', run: ({ clauses }) => clauses }
  }
}

const FOLDER_11: RubricItem<FolderOutcomes> = {
  code: 'FOLDER-11',
  title: 'a change is only ever open, done or cancelled',
  description:
    "Nothing is set aside, set by the owner on 5 December 2026 (SETASIDE-NONE a): a change document's `ki-status` is open (`draft`, `review`, `agreed` or `rolling out`), `done` or `cancelled`, so `on hold` and any other value fails, and `replaced`, the retired spelling of `cancelled`, is warned on. A change removed from its package fails where the store's Git history shows its last `ki-status` was open, or anything but `done`, `cancelled` or `replaced`, unless it was moved or renamed rather than removed: Git saw it renamed, a change of the same title stands anywhere in the work tree, open or closed, or was added by the removing commit, or a change of the same slug, its number aside, stands in the same territory or was added by that commit. The rule took effect on 5 December 2026: a change removed open before that date gives no finding at all, its history staying in Git and not restored unless it held live work (SETASIDE-OLD a), and one removed on or after it fails. A removal whose last version carried no `ki-status`, an older document, is not read, and nothing is read as removed where the history cannot be read. The package's owner may mark one removal reviewed and accepted as history by listing the removing commit and the removed document's file name as `<commit>:<file name>` under `ki-reviewed-removals` in the package's `_index.md`: only the removal of that document in that commit gives no finding, a bare commit marks nothing, and any other document removed in the same commit, or the same document in another commit, is still reported. A change is closed, never removed open.",
  sources: [`${SOURCE}#no-setting-aside`, `${SOURCE}#46-change-documents`],
  mechanical: {
    level: 'FAIL',
    overrideLevels: ['WARN'],
    remediation: {
      class: 'diagnostic',
      guidance:
        "Close the change in place: `ki-status: done` where its work landed, or `cancelled` with a closing note naming what replaced it, its open questions withdrawn with it; bring a removed open change back from Git first, or keep it open; a removal reviewed and accepted as history is marked by listing `<commit>:<removed file name>` under `ki-reviewed-removals` in the package's `_index.md`. Write `cancelled` for `replaced`. Fix only your own work's package; tell other work by a message."
    },
    audit: { phase: 'INSPECT', run: ({ aside }) => aside }
  }
}

const FOLDER_12: RubricItem<FolderOutcomes> = {
  code: 'FOLDER-12',
  title: 'no question is parked or set aside',
  description:
    "A question stays in its change document's Open section until it is answered, withdrawn, or cancelled along with its change (SETASIDE-NONE a). A question in the Open section marked parked or set aside, or a question moved to a Parked or Set-aside section, fails.",
  sources: [`${SOURCE}#no-setting-aside`, `${SOURCE}#46-change-documents`],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance:
        "Put the question back in the change document's Open section as an open question, with a Defer or Blocked clause if it waits, or withdraw it with a note, or cancel it with its change. Fix only your own work's package; tell other work by a message."
    },
    audit: { phase: 'INSPECT', run: ({ parked }) => parked }
  }
}

const FOLDER_13: RubricItem<FolderOutcomes> = {
  code: 'FOLDER-13',
  title: 'no open change waits on a date',
  description:
    "No change in a package waits on a date, set by the owner on 5 December 2026 (DATED-WAITS a). Test: work, or a question for the owner, becomes a dated checkpoint only if it needs something that will not exist until that date, such as a meeting, the end of a trial or a release. Otherwise the date is a stand-in: remove it and keep the work or question open in its change, where it can move or be answered now, because moving a stand-in date to a checkpoint hides work that could move today. Work that can only move on a later date leaves the change as a dated roadmap checkpoint, in its own repository's roadmap or the Cairn store's roadmap when that repository has none, which brings it back into play at that date, and the change then closes or carries only work that can move now. In an open change document's Steps or Open section, an unticked item that carries a `**Defer:** <holder> · until <YYYY-MM-DD>` clause, or a `Waits on:` note opening with a date, written as ISO or out in words, is warned on, so packages written before the rule can move. A ticked step, a closed change, a Defer clause that waits `after` a change document and a Blocked clause are not read, and a clause inside inline code or a fenced block is an example. Judgment reads the rest: work that waits on a date in other words.",
  sources: [`${SOURCE}#dated-waits`, `${SOURCE}#defer-clause`, `${SOURCE}#no-setting-aside`],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        "Apply the test first: a date that waits on nothing that will not exist until then is a stand-in, so remove it and keep the work or question open in its change, where it can move or be answered now. Otherwise write the dated work as a dated roadmap checkpoint, a held roadmap record whose review is its date, under `ki-work-roadmap`'s dated roadmap checkpoint, in its own repository's roadmap or the Cairn store's roadmap when that repository has none, and remove the item and its clause from the change; then close the change, or keep in it only work that can move now. Fix only your own work's package; tell other work by a message."
    },
    audit: { phase: 'INSPECT', run: ({ dated }) => dated }
  },
  judgment: {
    scope: "Each open change document's Steps and Open section in the packages the audit names.",
    prompt:
      'Does any unticked step or open question wait on a date or a time, however it is worded, so that it cannot move before then?',
    outcomes: ['moves now, nothing waits on a date', 'becomes a dated roadmap checkpoint', 'escalate to owner'],
    guidance:
      "Apply the test first: a date that waits on nothing that will not exist until then is a stand-in, so remove it and keep the work or question open in its change, where it can move now. Otherwise write work that can only move later as a dated roadmap checkpoint, in the roadmap of its own repository or the Cairn store's roadmap when that repository has none, and take it out of the change; leave the change closed or carrying only work that can move now."
  }
}

const FOLDER_14: RubricItem<FolderOutcomes> = {
  code: 'FOLDER-14',
  title: 'a supervisor state means the owner has something to do now',
  description:
    "A package never sits waiting on a trigger, a date, a session or an outside event (TRIGGER-WAIT a), and `with-supervisor` and `handoff-to-supervisor` mean only that the owner has something to do now. A package whose `ki-state` is `with-supervisor` or `handoff-to-supervisor` is warned on where no open change document, in the package or any sub-package beneath it, holds a question in its Open section's Questions (or its Open section where it has no subsections) or an unticked step carrying `**Do:** owner`, that lacks a Defer or Blocked clause; an item reading `None.` is not a question, and a ticked step, a closed change and a clause inside inline code or a fenced block are not read. Judgment reads the rest: a package with nothing running and nothing for the owner is `with-worker` if its bot has the next move, otherwise closed back to the roadmap, a waiting work record with its trigger as a checkpoint and a waiting external or life task on the Harbour.",
  sources: [`${SOURCE}#no-setting-aside`, `${SOURCE}#dated-waits`, `${SOURCE}#45-the-state`],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        "Set the package `with-worker` where its bot has the next move, with a Defer clause on the step that waits on a trigger firing within a day that has an armed wake; where its only remaining work waits on a trigger more than a day away or an event with no armed wake, close the package: a waiting work record keeps a roadmap checkpoint carrying the trigger, and a waiting external or life task goes to the Harbour (`agenda/todo/<territory>.md`). Fix only your own work's package; tell other work by a message."
    },
    audit: { phase: 'INSPECT', run: ({ supervisor }) => supervisor }
  },
  judgment: {
    scope:
      'The `ki-state` and open change documents of each package the audit names, and of packages it does not flag.',
    prompt:
      'Is the package waiting on a trigger, a date, a session or an outside event while its state says the owner has something to do?',
    outcomes: [
      'the owner has something to do now',
      'with-worker, its bot has the next move',
      'closes back to the roadmap with a checkpoint, or the task goes to the Harbour',
      'escalate to owner'
    ],
    guidance:
      "A supervisor state is the owner's move alone. A wait that fires within a day and has an armed wake stays with-worker with a Defer clause naming the trigger; any other wait closes the package: a work record keeps a roadmap checkpoint carrying the trigger, and an external or life task goes to the Harbour."
  }
}

const FOLDER_15: RubricItem<FolderOutcomes> = {
  code: 'FOLDER-15',
  title: 'a change document keeps what the work needs and its landed evidence is in done/',
  description:
    'A change document keeps its model, open steps, open questions and latest decisions, and its landed evidence moves in one commit to `done/NN-<slug>.md` beside it, nothing deleted (LIGHT-START a). A change stays about 30 KB or less and an `_index.md` about 15 KB or less; over the limit, the audit warns, a change document only when it also holds ticked steps, and size alone proves no landed evidence. `done/` holds only `NN-<slug>.md` files of the same number and slug as a change document, no open step, question or decision, and is read only when asked. Lines the owner named must-not-lose stay in the change document.',
  sources: [`${SOURCE}#landed-evidence`, `${SOURCE}#done-folder`, `${SOURCE}#410-the-tidy`],
  mechanical: {
    level: 'WARN',
    heuristic: true,
    remediation: {
      class: 'diagnostic',
      guidance:
        "Where the warning names a change document, check whether it still carries landed evidence, meaning ticked steps or sections of a landed step's evidence, and move only that in one commit to `done/NN-<slug>.md` beside it, keeping its model, open steps, open questions and latest decisions. Lines the owner named must-not-lose stay in the change document. Where it names an `_index.md`, which has no `done/` file of its own, move the landed evidence from the change document that owns it, or, with none to name, slim the state section. Fix only your own work's package; tell other work by a message."
    },
    audit: { phase: 'INSPECT', run: ({ landed }) => landed }
  },
  judgment: {
    scope: 'Each change document and `_index.md` in the packages the audit names, and any `done/` folder beside them.',
    prompt:
      'Is any change document over about 30 KB or `_index.md` over about 15 KB while it still carries landed evidence, does a `done/` file hold anything but landed evidence, such as an open step, question or decision, or have a different name from a change document, and was any landed evidence deleted rather than moved?',
    outcomes: [
      'conforming',
      'move the landed evidence to done/',
      'restore deleted evidence from Git',
      'escalate to owner'
    ],
    guidance:
      'Move landed evidence in one commit to `done/NN-<slug>.md` beside its change document, keeping the model, open steps, open questions and latest decisions in the change, and restore evidence deleted outright from Git; keep owner-named must-not-lose lines in the change document.'
  }
}

const FOLDER_16: RubricItem<FolderOutcomes> = {
  code: 'FOLDER-16',
  title: 'waiting work sits in its one home, and a Held line is one dateless line',
  description:
    'Work that waits has one home chosen by what it waits on, and its sender stays responsible for it until its receiver has taken it (waiting work). An `_index.md` Held line is one line, holds no date and no parked, set-aside or on-hold wording, and where it links a change document in the package, that change exists and is open. The audit reads only these properties of the entry file, as a heuristic: a date in another wording or a parking word in another phrase can be missed, a line with no link is not checked for its release condition, and an owed-work line has no marked receiver, so receivers are not checked. Fenced code and inline code are not read. Sender ownership, which writers wrote a package, prompt delivery of a deadline, a decision or a blocker, the use of each declared conduit and whether a quiet seat is shown rightly are not visible in the files and are judged, not mechanically proved.',
  sources: [
    `${SOURCE}#waiting-work`,
    `${SOURCE}#45-the-state`,
    `${SOURCE}#49-writers`,
    `${SOURCE}#dated-waits`,
    `${SOURCE}#no-setting-aside`
  ],
  mechanical: {
    level: 'WARN',
    heuristic: true,
    remediation: {
      class: 'diagnostic',
      guidance:
        "Rewrite the Held line as one line without a date, send work owed to another actor that can wait and remove its line, send urgent work at once, and point a link at an open change document; put an item waiting on a trigger where dated waits and kinds of work send it. Fix only your own work's package; tell other work by a message."
    },
    audit: { phase: 'INSPECT', run: ({ waiting }) => waiting }
  },
  judgment: {
    scope:
      "Each `_index.md` Held and Now, each open change's Defer, Blocked and Do clauses, and the Git history of the packages the audit names, read with the repository's declared conduits.",
    prompt:
      "Does each waiting item sit in the one home its kind sets? Is anything with a deadline, a decision someone is waiting on or a blocker held in Held or left for a drain? Was any package written by someone other than its keyholder or a writer 4.9 names, as distinct from work done in the change document a brief names? Would a fresh session find owed work in the package? Is a quiet seat treated as a seat's rest and not as waiting work, and is an outside-event wait handled as dated waits and kinds of work set?",
    outcomes: [
      'conforming',
      'move the item to its home',
      'send urgent work now and remove it from Held',
      'restore from Git',
      'escalate to owner'
    ],
    guidance:
      'Send urgent work now and remove it from Held; ask the keyholder to record what belongs in another package; fix only your own package. Judgment findings rest on Git authorship against `ki-workers` and the declared conduits, and are not claimed as mechanically proved.'
  }
}

export const FOLDER: RubricFamily<WorkPackageRubricContext, FolderOutcomes> = {
  code: 'FOLDER',
  title: 'Work-package closed list and tidy',
  description:
    'Each package holds only its closed list and links all of its work, and what is due for close-out or a tidy is listed, so packages stay pruned without relying on memory.',
  standard: SOURCE,
  selectContext: (context) => context.folder,
  items: [
    FOLDER_1,
    FOLDER_4,
    FOLDER_8,
    FOLDER_9,
    FOLDER_10,
    FOLDER_11,
    FOLDER_12,
    FOLDER_13,
    FOLDER_14,
    FOLDER_15,
    FOLDER_16
  ]
}
