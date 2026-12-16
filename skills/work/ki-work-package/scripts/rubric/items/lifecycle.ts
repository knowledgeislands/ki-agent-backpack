import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import type { LifecycleContext, WorkPackageRubricContext } from '../contexts/work-package.ts'

const SOURCE = 'standard-work-package.md'

const LIFECYCLE_1: RubricItem<LifecycleContext> = {
  code: 'LIFECYCLE-1',
  title: 'timestamps agree',
  description:
    "A package's created-at is no later than its since. Removal deletes the package rather than creating a retired state.",
  sources: [`${SOURCE}#45-the-state`, `${SOURCE}#415-removal-lifecycle`],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'guarded',
      guidance: 'Correct lifecycle metadata only through an explicit UPDATE request; use REMOVE to delete a package.'
    },
    audit: { phase: 'INSPECT', run: (context) => context.mechanical }
  },
  judgment: {
    scope: "Every package's state and timestamps.",
    prompt:
      'Does the proposed lifecycle correction preserve explicit user authority and the one-package-per-work rule?',
    outcomes: ['conforming', 'explicit update required', 'explicit removal required'],
    guidance: 'Do not change state or timestamps until the user supplies UPDATE direction; REMOVE deletes the package.'
  }
}

const LIFECYCLE_2: RubricItem<LifecycleContext> = {
  code: 'LIFECYCLE-2',
  title: 'package content is current and durable facts are promoted',
  description:
    "The entry file's definition is stable, its description routing clearly against its neighbours, and its state is current and agrees with the work's last move, with no moves list. Decisions are applied to their change document's outline or Steps, never logged, and the results of landed changes, accepted work state and reusable knowledge already live with their canonical owners; nothing is set aside, every change being open, done or cancelled, every question staying in its change's Open section until answered, withdrawn or cancelled with its change, and no package, change or question parked or put on hold to take it out of view; removal follows the closing mark or explicit direction and does not manufacture completion.",
  sources: [
    `${SOURCE}#44-the-entry-file`,
    `${SOURCE}#46-change-documents`,
    `${SOURCE}#no-setting-aside`,
    `${SOURCE}#415-removal-lifecycle`
  ],
  judgment: {
    scope: 'Every package, its change documents, its named durable owners, and removal authority.',
    prompt:
      'Is each package current and concise, its description routing clearly and its state agreeing with its last move, with the results of landed changes carried by their canonical owners, every change open, done or cancelled with no question taken out of Open unanswered and nothing parked or set aside, and any removal grounded in the closing mark or explicit user direction rather than inferred completion?',
    outcomes: ['conforming', 'explicit update required', 'promote durable fact'],
    guidance:
      'Promote facts through their owning lifecycle and update or remove a package only with explicit authority.'
  },
  verdict: 'judgment'
}

const LIFECYCLE_3: RubricItem<LifecycleContext> = {
  code: 'LIFECYCLE-3',
  title: 'the state stays short and carries no history',
  description:
    'A description runs to at most 500 characters, and Now to at most five lines, and Now and Held carry no bulk history: no dated log lines, runs of commit identifiers or test counts, a single link being fine. These are warned, never failed.',
  sources: [`${SOURCE}#45-the-state`],
  mechanical: {
    level: 'WARN',
    heuristic: true,
    remediation: {
      class: 'guarded',
      guidance: 'Trim at the next update: link the detail and leave history to the Git log and the commit.'
    },
    audit: { phase: 'INSPECT', run: (context) => context.size }
  },
  judgment: {
    scope: 'Every entry file the warning names.',
    prompt: 'Is the flagged content needed in the state, or does it belong in a link, the commit or a durable home?',
    outcomes: ['conforming', 'trim at next update', 'escalate to user'],
    guidance: "Trim only at the work's own next update; another session names the warning in a message."
  }
}

const LIFECYCLE_4: RubricItem<LifecycleContext> = {
  code: 'LIFECYCLE-4',
  title: 'a change document carries no step that only waits to check later',
  description:
    'No change document carries a step that only waits to check on something later, such as confirming after a week that a change has held. Such a check is a follow-up roadmap record, or a record held `waiting-for` with a `review` date, so the change document can be deleted once the rest of its work has landed.',
  sources: [`${SOURCE}#no-follow-up-steps`],
  judgment: {
    scope: "Every change document's Steps and outline.",
    prompt:
      'Does any step only wait to check on something later, rather than doing work, and so would keep the change document open after its work has landed?',
    outcomes: ['conforming', 'move to a roadmap record', 'escalate to user'],
    guidance:
      "Name each such step; at the package's next update its keyholder replaces it with a follow-up roadmap record, or a record held until a review date, and removes it from the change document."
  },
  verdict: 'judgment'
}

export const LIFECYCLE: RubricFamily<WorkPackageRubricContext, LifecycleContext> = {
  code: 'LIFECYCLE',
  title: 'Work-package lifecycle',
  description: 'Update, resume, and removal preserve one package per piece of work without inventing lifecycle state.',
  standard: SOURCE,
  selectContext: (context) => context.lifecycle,
  items: [LIFECYCLE_1, LIFECYCLE_2, LIFECYCLE_3, LIFECYCLE_4]
}
