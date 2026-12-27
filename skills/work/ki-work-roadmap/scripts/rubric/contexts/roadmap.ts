import type {
  AuditOutcome,
  RubricContextOptions,
  RubricOutcomes,
  RubricPublicationContext,
  RubricSession
} from '../../shared/rubric.ts'
import { inspectIdeas } from './ideas.ts'
import { createRoadmapDraft } from './roadmap-drafts.ts'
import { type Finding, inspectRoadmap, roadmapHeld } from './roadmap-evidence.ts'

export type RoadmapAuditContext = {
  readonly findings: readonly Finding[]
  /** The declared held paths the roadmap readers cover or lie inside: reported held, not evaluated. */
  readonly held: readonly string[]
  readonly scaffoldIssueLedger?: () => void
  readonly repairIssueLedger?: () => void
  readonly holdInPackage?: () => void
}

export type RoadmapIndexContext = RoadmapAuditContext & {
  readonly normaliseRoot?: () => void
}

export type RoadmapRubricContext = {
  readonly rubric: RubricPublicationContext
  readonly scope: RoadmapAuditContext
  readonly roadmaps: RoadmapAuditContext
  readonly items: RoadmapAuditContext
  readonly index: RoadmapIndexContext
  readonly execution: RoadmapAuditContext
  readonly safety: RoadmapAuditContext
}

const auditOutcome = (finding: Finding): AuditOutcome => {
  const subject = finding.file ? { subject: finding.file } : {}
  if (finding.level === 'WARN') return { status: 'VIOLATION', level: 'WARN', message: finding.msg, ...subject }
  return {
    status:
      finding.level === 'FAIL'
        ? 'VIOLATION'
        : finding.level === 'NA'
          ? 'NOT_APPLICABLE'
          : finding.level === 'INFO'
            ? 'INFO'
            : 'PASS',
    message: finding.msg,
    ...subject
  }
}

export const outcomesFor = (
  context: RoadmapAuditContext,
  code: string,
  passMessage: string
): RubricOutcomes<AuditOutcome> => {
  const outcomes = context.findings.filter((finding) => finding.area === code).map(auditOutcome)
  return outcomes.length > 0 ? outcomes : [{ status: 'PASS', message: passMessage }]
}

export const createRoadmapSession = ({
  mode,
  repository,
  publication
}: RubricContextOptions): RubricSession<RoadmapRubricContext> => {
  const findings = [...inspectRoadmap(repository), ...inspectIdeas(repository)]
  const draft = mode === 'conform' ? createRoadmapDraft(repository, findings) : undefined
  const audit = { findings, held: roadmapHeld(repository) }
  const context: RoadmapRubricContext = {
    rubric: { publication },
    scope: audit,
    roadmaps: {
      ...audit,
      ...(draft ? { scaffoldIssueLedger: draft.scaffoldIssueLedger, repairIssueLedger: draft.repairIssueLedger } : {})
    },
    items: { ...audit, ...(draft ? { holdInPackage: draft.holdInPackage } : {}) },
    index: { ...audit, ...(draft ? { normaliseRoot: draft.normaliseRoot } : {}) },
    execution: audit,
    safety: audit
  }

  return {
    subjects: [
      { families: ['RUBRIC'], context: () => context },
      { families: ['SCOPE', 'ROAD', 'ITEM', 'INDEX', 'EXEC', 'SAFE'], context: () => context }
    ],
    proposal: () => draft?.proposal() ?? { writes: [] }
  }
}
