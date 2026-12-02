import type { RubricFamily } from '../../shared/rubric.ts'
import type { ChangeManagementRubricContext } from '../types.ts'

export const SELECT: RubricFamily<ChangeManagementRubricContext, ChangeManagementRubricContext['selection']> = {
  code: 'SELECT',
  title: 'adapter selection',
  description: 'One declared, locally resolvable, applicable forward-work adapter, with no implicit fallback.',
  standard: 'standard-change-management-adapters.md',
  selectContext: (context) => context.selection,
  items: [
    {
      code: 'SELECT-1',
      title: 'explicit adapter',
      description:
        'The repository declares an explicit repository kind and selects exactly one supported adapter, the local `roadmap` adapter in either shape or the remote `linear`, declaring its owning skill table. The retired Knowledge Base adapter `kb-streams` warns, naming `roadmap` as its replacement.',
      sources: ['standard-change-management-adapters.md'],
      mechanical: {
        level: 'FAIL',
        overrideLevels: ['WARN'],
        remediation: {
          class: 'diagnostic',
          guidance:
            'Declare one supported adapter and its owning skill table; a Knowledge Base selecting `kb-streams` selects `roadmap` instead.'
        },
        audit: { phase: 'INSPECT', run: (context) => context.outcomes }
      }
    }
  ]
}
