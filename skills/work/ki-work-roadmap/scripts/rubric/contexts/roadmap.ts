import type {
  AuditOutcome,
  RubricContextOptions,
  RubricOutcomes,
  RubricPublicationContext,
  RubricSession
} from '../../shared/rubric.ts'
import { inspectAreaDefinitions } from './area-definitions.ts'
import { createRoadmapDraft } from './roadmap-drafts.ts'
import { type Finding, inspectRoadmap, isKb } from './roadmap-evidence.ts'

export type RoadmapAuditContext = {
  readonly findings: readonly Finding[]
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
  const findings = [...inspectRoadmap(repository), ...inspectAreaDefinitions(repository)]
  // A Knowledge Base's ledger lives in Streams/Roadmap/, which the docs/roadmap drafts must not write.
  const draft = mode === 'conform' && !isKb(repository) ? createRoadmapDraft(repository, findings) : undefined
  const audit = { findings }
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
