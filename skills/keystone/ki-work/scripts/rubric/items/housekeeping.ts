import type { RubricFamily } from '../../shared/rubric.ts'
import type { HousekeepingRubricContext } from '../contexts/housekeeping.ts'

export const HOUSE: RubricFamily<
  Pick<HousekeepingRubricContext, 'templates'>,
  HousekeepingRubricContext['templates']
> = {
  code: 'HOUSE',
  title: 'housekeeping templates',
  description: 'Template placement, identity, lifecycle, calendar and change-volume scheduling, and spawn fields.',
  standard: 'standard-recurring-work.md',
  selectContext: (context) => context.templates,
  items: [
    {
      code: 'HOUSE-1',
      title: 'template contract',
      description:
        "Each recurring definition is a Project template or an opted-in KB Activity with a safe location, unique identity, controlled lifecycle, calendar cadence, optional commit threshold and reviewed revision, and spawn fields, its active run resolving to one unfinished record in `docs/roadmap/items/` read in its `ki-` kebab fields. A Project template's top-level fields are `ki-` kebab case, `title` apart; an Activity reads `ki-housekeeping`, `ki-id`, `title` and `ki-status`, the profile's nested keys keeping their names. A template or Activity standing in an old form of its fields warns once and is not read, and a `Streams/Housekeeping/` folder warns as an old position and is not read.",
      sources: ['standard-recurring-work.md'],
      mechanical: {
        level: 'FAIL',
        overrideLevels: ['WARN'],
        remediation: {
          class: 'diagnostic',
          guidance:
            'Correct the template location, identity, schedule, or spawn fields from the declared housekeeping policy; do not create, prioritize, or mark a run complete automatically. An Activity field in its old form is renamed by the one-time migration.'
        },
        audit: { phase: 'INSPECT', run: ({ outcomes }) => outcomes }
      }
    },
    {
      code: 'HOUSE-2',
      title: 'schedule evidence',
      description:
        'Report calendar and first-parent change-volume eligibility without creating work. Missing or unverifiable reviewed-history evidence remains unknown, never a clean zero.',
      sources: ['standard-recurring-work.md#47-due-run-procedure'],
      mechanical: {
        level: 'WARN',
        remediation: {
          class: 'diagnostic',
          guidance:
            'Use retained successful-review evidence to establish the full reviewed revision, or restore complete local history through a separately authorised workflow. Do not guess a baseline, fetch, spawn, or record completion during audit.'
        },
        audit: { phase: 'INSPECT', run: ({ schedules }) => schedules }
      }
    }
  ]
}
