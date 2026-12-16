import type { RubricContextOptions, RubricPublicationContext, RubricSession } from '../../shared/rubric.ts'
import { type GraphEvidence, readGraphs } from './graphs.ts'

export type KnowledgeGraphContext = {
  readonly configurationKeys: readonly string[]
  readonly rubric: RubricPublicationContext
  /** The repository's graphs, read once on first use by the card and root-definition criteria. */
  readonly graphs: () => readonly GraphEvidence[]
}

export const createKnowledgeGraphSession = ({
  configuration,
  publication,
  repository
}: RubricContextOptions): RubricSession<KnowledgeGraphContext> => {
  let graphs: readonly GraphEvidence[] | undefined
  const context: KnowledgeGraphContext = {
    configurationKeys: Object.keys(configuration).sort(),
    rubric: { publication },
    graphs: () => {
      graphs ??= readGraphs(repository)
      return graphs
    }
  }
  return {
    subjects: [
      { families: ['CONFIG'], context: () => context },
      { families: ['CARD'], context: () => context },
      { families: ['CURATE'], context: () => context },
      { families: ['GRAPH'], context: () => context },
      { families: ['RUBRIC'], context: () => context }
    ],
    proposal: () => ({ writes: [] })
  }
}
