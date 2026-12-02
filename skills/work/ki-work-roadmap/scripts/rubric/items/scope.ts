import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import { outcomesFor, type RoadmapAuditContext, type RoadmapRubricContext } from '../contexts/roadmap.ts'

const SOURCE = 'standard-repository-roadmaps.md'

const SCOPE_1: RubricItem<RoadmapAuditContext> = {
  code: 'SCOPE-1',
  title: 'roadmap place',
  description:
    'Every repository, project repository and Knowledge Base alike, keeps its roadmap in `docs/roadmap/`, its records flat in `docs/roadmap/items/`, the ledger in `docs/roadmap/_index.md` and `ROADMAP.md` at the root, under the one record model. A `Streams/Roadmap/` folder is the old position: it warns, naming the forward position, nothing in it is read, and the one-time migration moves it.',
  sources: [SOURCE],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        'The one-time migration moves the records into docs/roadmap/items/ and the ledger to docs/roadmap/_index.md; no conform step moves them.'
    },
    audit: { phase: 'INSPECT', run: (context) => outcomesFor(context, 'SCOPE-1', 'The repository is in scope.') }
  }
}

export const SCOPE: RubricFamily<RoadmapRubricContext, RoadmapAuditContext> = {
  code: 'SCOPE',
  title: 'scope',
  description: 'Where every repository keeps its roadmap.',
  standard: SOURCE,
  selectContext: (context) => context.scope,
  items: [SCOPE_1]
}
