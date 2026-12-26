import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import type { RepoRubricContext, WorkingAreasRubricContext } from '../contexts/repository.ts'

const SOURCE = 'standard-repository.md'

const WORK_1: RubricItem<WorkingAreasRubricContext> = {
  code: 'WORK-1',
  title: 'Working-area scaffold',
  description:
    'Every KI repository has the canonical generic inbound and outbound working areas and README orientation.',
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    remediation: { class: 'automatic' },
    audit: { phase: 'INSPECT', run: (context) => context.workingAreas1 },
    conform: {
      phase: 'PRIMARY',
      run: (context) => {
        context.ensureWorkingAreaScaffold?.()
      }
    }
  }
}

const WORK_J1: RubricItem<WorkingAreasRubricContext> = {
  code: 'WORK-J1',
  title: 'working-area direction and lifecycle',
  description:
    'The required +/ and -/ working areas distinguish temporary inbound from outbound material without becoming a shadow canonical store.',
  sources: [SOURCE],
  judgment: {
    scope: 'The repository +/ and -/ working areas and their README orientation.',
    prompt:
      'Review that +/ and -/ remain temporary directional material rather than a shadow canonical store or archive.',
    outcomes: ['conforming', 'gap', 'exclusion'],
    guidance:
      'Move material to its canonical store, record a named gap, or record an explicit repository-level exclusion.'
  },
  verdict: 'judgment'
}

const WORK_2: RubricItem<WorkingAreasRubricContext> = {
  code: 'WORK-2',
  title: 'No trades area',
  description:
    'No repository keeps a trades area: a `_TRADES/` or `trades/` folder directly in `+/` or `-/` warns, its material parked with the trades idea in `ki-principal`.',
  sources: [SOURCE],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Leave the folder to the one-time migration, which parks its material with the trades idea, a future concept in ki-principal, at pillars/philosophy/knowledge/knowledge-trades.md.'
    },
    audit: { phase: 'INSPECT', run: (context) => context.workingAreas2 }
  }
}

const WORK_3: RubricItem<WorkingAreasRubricContext> = {
  code: 'WORK-3',
  title: 'Inbound is current',
  description:
    'No top-level entry in `+/` is older than 14 days unless the repository keeps it; `README.md` and `+/_harbour/` are never counted, and a keep naming nothing is reported.',
  sources: [SOURCE],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Finish the entry, move it to its canonical home, or list it as `"+/name"` under `keep` in `[skills.ki-repo.working-areas]` with a reason in a comment; clear a keep that names nothing.'
    },
    audit: { phase: 'INSPECT', run: (context) => context.workingAreas3 }
  }
}

const WORK_4: RubricItem<WorkingAreasRubricContext> = {
  code: 'WORK-4',
  title: 'Outbound is awaiting delivery',
  description:
    'No top-level entry in `-/` is older than 7 days unless the repository keeps it: finished work goes straight to the source store, so `-/` is near empty; `README.md` and `-/_digests/` are never counted.',
  sources: [SOURCE],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Deliver the entry to the source store `-/` folder and clear it here, or list it as `"-/name"` under `keep` in `[skills.ki-repo.working-areas]` with a reason in a comment.'
    },
    audit: { phase: 'INSPECT', run: (context) => context.workingAreas4 }
  }
}

const WORK_5: RubricItem<WorkingAreasRubricContext> = {
  code: 'WORK-5',
  title: 'No nested working copies',
  description:
    'Nothing in `+/` or `-/` is, or holds at any depth, a Git checkout (`.git`) or a package root (`package.json` or `.ki.toml`); `node_modules` is not entered and the walk is bounded in depth and entries.',
  sources: [SOURCE],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance: 'Move the working copy out to its own place under the estate root; working areas hold files only.'
    },
    audit: { phase: 'INSPECT', run: (context) => context.workingAreas5 }
  }
}

const WORK_J2: RubricItem<WorkingAreasRubricContext> = {
  code: 'WORK-J2',
  title: 'Delivered items are cleared',
  description:
    'Every `-/` entry is still undelivered; an entry already delivered to the source store is removed from `-/`.',
  sources: [SOURCE],
  judgment: {
    scope: 'The entries in `-/` and the source store `-/` folder they were meant for.',
    prompt:
      'Review that each entry in `-/` has not yet been delivered, and that delivered ones, with at most a symlink in the downloads folder, have been removed.',
    outcomes: ['conforming', 'gap', 'exclusion'],
    guidance: 'Remove the delivered entry, deliver the waiting one, or record a named gap or a keep.'
  },
  verdict: 'judgment'
}

export const WORK: RubricFamily<RepoRubricContext, WorkingAreasRubricContext> = {
  code: 'WORK',
  title: 'Working areas',
  description: 'Required generic inbound and outbound working-area scaffold and direction, with no trades area.',
  standard: SOURCE,
  selectContext: (context) => context.workingAreas,
  items: [WORK_1, WORK_2, WORK_3, WORK_4, WORK_5, WORK_J1, WORK_J2]
}
