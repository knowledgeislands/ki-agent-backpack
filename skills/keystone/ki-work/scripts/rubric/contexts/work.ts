import type { RubricContextOptions, RubricSession } from '../../shared/rubric.ts'
import type { ChangeManagementRubricContext } from '../types.ts'
import { createChangeManagementSession } from './change-management.ts'
import { createHousekeepingSession, type HousekeepingRubricContext } from './housekeeping.ts'

/** The one ki-work session: adapter selection and the Project registry, with recurring-work templates beside them. */
export type WorkRubricContext = ChangeManagementRubricContext & Pick<HousekeepingRubricContext, 'templates'>

export const createWorkSession = (options: RubricContextOptions): RubricSession<WorkRubricContext> => {
  const changeManagement = createChangeManagementSession(options)
  const housekeeping = createHousekeepingSession(options)
  const context = (): WorkRubricContext => {
    const [management] = changeManagement.subjects
    const [templates] = housekeeping.subjects
    if (!management || !templates) throw new Error('The ki-work session is missing a subject.')
    return { ...management.context(), templates: templates.context().templates }
  }
  return {
    subjects: [...changeManagement.subjects, ...housekeeping.subjects].map((subject) => ({ ...subject, context })),
    proposal: () => changeManagement.proposal()
  }
}
