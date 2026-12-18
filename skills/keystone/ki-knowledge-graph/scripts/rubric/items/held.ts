import type { AuditOutcome } from '../../shared/rubric.ts'
import type { KnowledgeGraphContext } from '../contexts/knowledge-graph.ts'

export const NO_GRAPH: AuditOutcome = {
  status: 'NOT_APPLICABLE',
  message: 'the repository has no `_graph.md`, so it holds no graph'
}

/**
 * Held scope is named, never opened: each held path is reported as held, not evaluated, and a "no graph" result
 * is dropped, as it would claim for held paths what nothing read there supports.
 */
export const heldAudit = (
  context: KnowledgeGraphContext,
  run: (context: KnowledgeGraphContext) => readonly AuditOutcome[]
): readonly AuditOutcome[] => {
  const outcomes = run(context)
  const held = context.held()
  if (held.length === 0) return outcomes
  return [
    ...outcomes.filter((outcome) => outcome !== NO_GRAPH),
    ...held.map(
      (path): AuditOutcome => ({
        status: 'INFO',
        message: `${path === '.' ? 'the whole repository' : path} is held, not evaluated: nothing in it was read, so this result does not cover it`,
        subject: path
      })
    )
  ]
}
