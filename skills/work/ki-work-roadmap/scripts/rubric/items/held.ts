import { isHeld } from '../../shared/held-paths.ts'
import type { AuditOutcome, RubricFamily, RubricItem } from '../../shared/rubric.ts'
import type { RoadmapAuditContext } from '../contexts/roadmap.ts'

/**
 * Held scope is named, never opened: a path the repository declares held is reported as held, not evaluated, so that
 * a check which read nothing there is never mistaken for one that found it clean, or for one that did not apply.
 */
const heldOutcomes = (held: readonly string[]): readonly AuditOutcome[] =>
  held.map((path) => ({
    status: 'INFO',
    message: `${path} is held, not evaluated: nothing in it was read, so this result does not cover it`,
    subject: path
  }))

/** What a wholly held repository reports in place of any result: nothing was listed or read. */
const heldRepositoryOutcomes = (): readonly AuditOutcome[] => [
  {
    status: 'INFO',
    message:
      'held, not evaluated: this repository declares itself held in `held_paths`, so nothing in it was read and this check says nothing about it'
  }
]

/**
 * A check's audit that cannot be fooled by held scope. A wholly held repository reports held, not evaluated in place
 * of the result; a partly held one reports its held paths beside the findings it made outside them, and a pass or a
 * not-applicable outcome is dropped, since neither covers the hold.
 */
export const withHeldScope =
  <Context extends RoadmapAuditContext>(run: (context: Context) => readonly AuditOutcome[]) =>
  (context: Context): readonly AuditOutcome[] => {
    if (context.held.length === 0) return run(context)
    if (isHeld(context.held, '.')) return heldRepositoryOutcomes()
    return [
      ...heldOutcomes(context.held),
      ...run(context).filter(({ status }) => status !== 'PASS' && status !== 'NOT_APPLICABLE')
    ]
  }

/** A family with each mechanical audit guarded, applied where the catalogue is assembled so family modules stay plain. */
export const guardFamily = <Root, Context extends RoadmapAuditContext>(
  family: RubricFamily<Root, Context>
): RubricFamily<Root, Context> => ({
  ...family,
  items: family.items.map((item): RubricItem<Context> => {
    if (!item.mechanical) return item
    const { audit } = item.mechanical
    return {
      ...item,
      mechanical: { ...item.mechanical, audit: { ...audit, run: withHeldScope(audit.run) } }
    } as typeof item
  })
})
