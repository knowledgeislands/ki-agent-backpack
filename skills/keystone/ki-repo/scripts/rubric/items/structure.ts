import type { RubricFamily, RubricItem, ViolationLevel } from '../../shared/rubric.ts'
import { auditEvidence, type RepoRubricContext, type StructureRubricContext } from '../contexts/repository.ts'

const SOURCE = 'standard-repository.md'

const item = (
  code: string,
  title: string,
  description: string,
  level: ViolationLevel,
  evidence: (context: StructureRubricContext) => StructureRubricContext['structure1']
): RubricItem<StructureRubricContext> => ({
  code,
  title,
  description,
  sources: [SOURCE],
  mechanical: {
    level,
    remediation: {
      class: 'diagnostic',
      guidance:
        'Align the repository structure declaration with the applicable standard or record an explicit exemption, then rerun the audit.'
    },
    audit: { phase: 'INSPECT', run: (context) => auditEvidence(evidence(context), level) }
  }
})

export const STRUCT: RubricFamily<RepoRubricContext, StructureRubricContext> = {
  code: 'STRUCT',
  title: 'Repository structure',
  description: 'Primary repository structure, with composable specialisations.',
  standard: SOURCE,
  selectContext: (context) => context.structure,
  items: [
    item(
      'STRUCT-1',
      'Single primary repository structure',
      'A Project declares no Knowledge Base structure: Project and Knowledge Base are mutually exclusive primaries.',
      'FAIL',
      (context) => context.structure1
    ),
    item(
      'STRUCT-2',
      'No retired skill table',
      "No table for a skill merged away or retired remains. The `ki` command's retired list is the one source of those names, each with the skill that takes in its settings; a skill merged away or retired joins it in a release by tools-ki's owner. Each table the `ki` command skipped as retired WARNs, naming the skill that takes in its settings or saying that none does.",
      'WARN',
      (context) => context.structure2
    ),
    item(
      'STRUCT-3',
      'Single website implementation',
      'The `implementation` key of a website core names one of the two mutually exclusive implementations, `content` or `interactive`.',
      'FAIL',
      (context) => context.structure3
    ),
    item(
      'STRUCT-4',
      'Website implementation presence',
      'A declared website core selects a content or interactive implementation with its `implementation` key, or declares `stack = "static"` for a plain static site.',
      'WARN',
      (context) => context.structure4
    )
  ]
}
