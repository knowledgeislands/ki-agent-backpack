import { createRubricPublicationFamily } from '../../shared/rubric.ts'
import type { CalendarsContext } from '../contexts/calendars.ts'

export const RUBRIC = createRubricPublicationFamily<CalendarsContext>(
  ({ rubric }) => rubric,
  '../../../keystone/ki-skills/references/standard-rubric-authoring.md',
  ['../../../keystone/ki-skills/references/standard-rubric-authoring.md#414-generated-rubric-publication']
)
