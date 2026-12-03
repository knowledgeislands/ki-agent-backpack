import type { SkillRubricDefinition } from '../../shared/rubric.ts'
import { type CalendarsContext, createCalendarsSession } from '../contexts/calendars.ts'
import { CAL } from './calendars.ts'
import { CONFIG } from './config.ts'
import { RUBRIC } from './publication.ts'

export default {
  contract: 1,
  name: 'ki-calendars',
  concern: 'Knowledge Islands dated sources and their calendar hand-off',
  createSession: createCalendarsSession,
  families: [CONFIG, CAL, RUBRIC]
} satisfies SkillRubricDefinition<CalendarsContext>
