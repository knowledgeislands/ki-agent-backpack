import type { RubricFamily } from '../../shared/rubric.ts'
import type { ChangeManagementRubricContext } from '../types.ts'

export const LINEAR: RubricFamily<ChangeManagementRubricContext, ChangeManagementRubricContext['linear']> = {
  code: 'LINEAR',
  title: 'Linear adapter',
  description:
    'One declared Linear team with matching shared selection, and inspectable local workflow metadata, conflict owner, and separate relationship meanings; not applicable where `linear` is not selected and no `linear_` key is declared.',
  standard: 'standard-linear-adapter.md',
  selectContext: (context) => context.linear,
  items: [
    {
      code: 'LINEAR-1',
      title: 'explicit Linear adapter',
      description: 'The repository selects and configures one Linear team.',
      sources: ['standard-linear-adapter.md#41-configuration-and-local-inspection'],
      mechanical: {
        level: 'FAIL',
        remediation: {
          class: 'diagnostic',
          guidance: 'Select linear and declare one uppercase Linear team key.'
        },
        audit: { phase: 'INSPECT', run: (context) => context.selection }
      }
    },
    {
      code: 'LINEAR-2',
      title: 'inspectable Linear lifecycle mapping',
      description:
        'The local configuration names exact queue, ready, review, and done values, a metadata conflict owner, and distinct dependency and hierarchy mappings; it does not assert remote verification.',
      sources: ['standard-linear-adapter.md#41-configuration-and-local-inspection'],
      mechanical: {
        level: 'FAIL',
        remediation: {
          class: 'diagnostic',
          guidance:
            'Declare the exact workflow mapping and owner locally, then have an authorised future resolver verify it remotely before any process execution.'
        },
        audit: { phase: 'INSPECT', run: (context) => context.mapping }
      }
    }
  ]
}
