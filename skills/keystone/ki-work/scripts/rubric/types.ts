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
  /** LINEAR-1 and LINEAR-2: the Linear adapter's local declaration shape. */
  linear: { selection: readonly AuditOutcome[]; mapping: readonly AuditOutcome[] }
  projects: {
    closeOut: readonly AuditOutcome[]
    ideaStage: readonly AuditOutcome[]
    /** PROJ-3: a `planned` Project named by an open adopted record is under way. */
    planned: readonly AuditOutcome[]
    noteFields: readonly AuditOutcome[]
    /** PROJ-7: registry notes link upwards only. */
    upward: readonly AuditOutcome[]
    /** PROJ-8: the registry folders open on `_index.md` and hold flat notes; old positions warn. */
    folders: readonly AuditOutcome[]
    /** Conform: moves each `planned` Project named by an open adopted record to active. */
    activate?: () => void
  }
}
