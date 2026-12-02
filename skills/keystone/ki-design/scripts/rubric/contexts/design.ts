import type {
  ConformCommand,
  ConformWrite,
  RubricContextOptions,
  RubricPublicationContext,
  RubricSession
} from '../../shared/rubric.ts'
import { type CatalogueEvidence, inspectCatalogue, planCatalogueConform } from './catalogue.ts'

/**
 * The design rubric reads its rubric publication and each design folder's page and sidecar; the rest of design work
 * is reviewed by judgment.
 */
export type DesignContext = {
  readonly rubric: RubricPublicationContext
  readonly catalogue: CatalogueEvidence
  /** Requests the structural repair of the design folders: renames, sidecar and pages. */
  readonly conformCatalogue: () => void
}

export const createDesignSession = ({
  publication,
  repository
}: RubricContextOptions): RubricSession<DesignContext> => {
  const catalogue = inspectCatalogue(repository)
  let planned: { writes: readonly ConformWrite[]; commands: readonly ConformCommand[] } = { writes: [], commands: [] }
  const context: DesignContext = {
    rubric: { publication },
    catalogue,
    conformCatalogue: () => {
      planned = planCatalogueConform(repository, catalogue)
    }
  }
  return {
    subjects: [
      { families: ['RUBRIC'], context: () => context },
      { families: ['DESIGN'], context: () => context }
    ],
    proposal: () => ({ writes: planned.writes, commands: planned.commands })
  }
}
