import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import type { ClaudeSelectionContext } from '../contexts/claude.ts'
import type { HousekeepingContext } from '../contexts/housekeeping.ts'

const SOURCE = 'standard-runtime-claude-memory.md'

const SELECT_1: RubricItem<ClaudeSelectionContext> = {
  code: 'SELECT-1',
  title: 'Auto-memory state and project scope established',
  description:
    'An explicit KI lifecycle declaration is required; omission fails even when no memory directory exists. Disabled KI policy skips memory index and file checks. Effective `claude-code` auto-memory must also be disabled unless transition is declared; enabled policy requires a project-scoped `claude-code` opt-in. Malformed or unsupported settings fail closed.',
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Reconcile the KI lifecycle declaration with effective `claude-code` settings and environment overrides, then rerun audit.'
    },
    audit: { phase: 'PREPARE', run: (context) => context.selected }
  }
}

const SELECT_2: RubricItem<ClaudeSelectionContext> = {
  code: 'SELECT-2',
  title: 'Selected auto-memory directory and transition reconciled',
  description:
    'An existing selected memory directory warns unless KI policy explicitly enables auto-memory. Transition always warns, even without a directory. Review whether to opt in or reconcile existing learning before closing transition; the audit never creates, moves, or deletes memory files.',
  sources: [SOURCE],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Review whether a project-scoped opt-in is intended; otherwise reconcile existing memory through repository or KB intake and retain files until approved.'
    },
    audit: { phase: 'PREPARE', run: (context) => context.reconciliation }
  }
}

export const SELECTION: RubricFamily<HousekeepingContext, ClaudeSelectionContext> = {
  code: 'SELECT',
  title: 'Native-memory selection',
  description: 'Evidence that bounds the local native-memory inspection.',
  standard: SOURCE,
  selectContext: (context) => context.claude.selection,
  items: [SELECT_1, SELECT_2]
}
