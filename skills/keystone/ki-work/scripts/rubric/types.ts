import type {
  AuditOutcome,
  RubricContextOptions,
  RubricFamily,
  RubricSession,
  SkillRubricDefinition
} from '../shared/rubric.ts'

export type { AuditOutcome, RubricContextOptions, RubricFamily, RubricSession, SkillRubricDefinition }

export type ChangeManagementRubricContext = {
  selection: { outcomes: readonly AuditOutcome[] }
  projects: {
    closeOut: readonly AuditOutcome[]
    ideaStage: readonly AuditOutcome[]
    outline: readonly AuditOutcome[]
    noteFields: readonly AuditOutcome[]
    /** PROJ-7: registry notes link upwards only. */
    upward: readonly AuditOutcome[]
    /** PROJ-8: the registry folders open on `_index.md` and hold flat notes; old positions warn. */
    folders: readonly AuditOutcome[]
    /** Conform: moves each outline Project with a record past triage to active. */
    activate?: () => void
  }
}
