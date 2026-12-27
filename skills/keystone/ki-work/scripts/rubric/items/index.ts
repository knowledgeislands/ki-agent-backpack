import type { SkillRubricDefinition } from '../../shared/rubric.ts'
import { createWorkSession, type WorkRubricContext } from '../contexts/work.ts'
import { HOUSE } from './housekeeping.ts'
import { LINEAR } from './linear.ts'
import { PROJ } from './projects.ts'
import { SELECT } from './selection.ts'

export default {
  contract: 1,
  name: 'ki-work',
  concern:
    'change-management adapter selection, the Linear adapter, Project registry step-back and close-out, and recurring housekeeping templates',
  createSession: createWorkSession,
  families: [SELECT, LINEAR, PROJ, HOUSE]
} satisfies SkillRubricDefinition<WorkRubricContext>
