import { readHeldPaths } from '../../shared/held-paths.ts'
import type { RubricContextOptions, RubricPublicationContext, RubricSession } from '../../shared/rubric.ts'
import { type GraphEvidence, heldFolders, readGraphs } from './graphs.ts'

export type KnowledgeGraphContext = {
  readonly configurationKeys: readonly string[]
  readonly rubric: RubricPublicationContext
  /** The repository's graphs, read once on first use by the card and root-definition criteria. */
  readonly graphs: () => readonly GraphEvidence[]
  /** The declared held paths that hold something, which no criterion reads: held, not evaluated. */
  readonly held: () => readonly string[]
}

export const createKnowledgeGraphSession = ({
  configuration,
  publication,
  repository
}: RubricContextOptions): RubricSession<KnowledgeGraphContext> => {
  let graphs: readonly GraphEvidence[] | undefined
  let held: readonly string[] | undefined
  let declared: readonly string[] | undefined
  const declaredPaths = (): readonly string[] => {
    declared ??= readHeldPaths(repository)
    return declared
  }
  const context: KnowledgeGraphContext = {
    configurationKeys: Object.keys(configuration).sort(),
    rubric: { publication },
    graphs: () => {
      graphs ??= readGraphs(repository, declaredPaths())
      return graphs
    },
    held: () => {
      held ??= heldFolders(repository, declaredPaths())
      return held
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
