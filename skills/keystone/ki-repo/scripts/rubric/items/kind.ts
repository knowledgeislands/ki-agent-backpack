import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import { auditEvidence, type KindRubricContext, type RepoRubricContext } from '../contexts/repository.ts'

const SOURCE = 'standard-repository.md'

const KIND_1: RubricItem<KindRubricContext> = {
  code: 'KIND-1',
  title: 'Repository kind, primary shape, and store roles',
  description:
    'ki-repo requires explicit Project or Knowledge Base kind and a compatible declared primary shape, and validates named store roles: a Knowledge Base declares notes, with shared, sources and legacy optional, and a Project may declare sources alone.',
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Resolve Project or Knowledge Base, compatible store roles, and an unambiguous declared primary shape, then rerun the audit.'
    },
    audit: { phase: 'INSPECT', run: (context) => auditEvidence(context.kind1, 'FAIL') }
  }
}

const KIND_2: RubricItem<KindRubricContext> = {
  code: 'KIND-2',
  title: 'Kind and structure compatibility',
  description: 'A KB kind declares KB structure. A non-KB does not declare KB structure.',
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance: 'Align the repository kind with its declared structure and planning model, then rerun the audit.'
    },
    audit: { phase: 'INSPECT', run: (context) => auditEvidence(context.kind2, 'FAIL') }
  }
}

const KIND_3: RubricItem<KindRubricContext> = {
  code: 'KIND-3',
  title: 'A principal repository is a Knowledge Base',
  description:
    'A repository whose capital names itself, or whose name ends -principal, declares repo_type = "kb" with primary_shape = "ki-repo-kb".',
  sources: [SOURCE],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Change the repository to a Knowledge Base under the Project to Knowledge Base migration: decide the tracker, migrate the records, change the configuration at once, and check the new structure before the old declaration goes.'
    },
    audit: { phase: 'INSPECT', run: (context) => auditEvidence(context.kind3, 'WARN') }
  }
}

export const KIND: RubricFamily<RepoRubricContext, KindRubricContext> = {
  code: 'KIND',
  title: 'Repository kind',
  description: 'The repository kind, primary shape, named store roles, and the kind of a principal repository.',
  standard: SOURCE,
  selectContext: (context) => context.kind,
  items: [KIND_1, KIND_2, KIND_3]
}
