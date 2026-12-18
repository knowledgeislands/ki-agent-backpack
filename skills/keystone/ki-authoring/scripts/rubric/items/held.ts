import { isHeld } from '../../shared/held-paths.ts'
import type { AuditOutcome, RubricFamily, RubricItem } from '../../shared/rubric.ts'
import type { MarkdownRubricContext } from '../contexts/authoring.ts'

/**
 * Held scope is named, never opened: a path the repository declares held is reported as held, not evaluated, so that
 * a check which read nothing there is never mistaken for one that found it clean, or for one that did not apply.
 */
export const heldOutcomes = (held: readonly string[]): readonly AuditOutcome[] =>
  held.map((path) => ({
    status: 'INFO',
    message: `${path} is held, not evaluated: nothing in it was read, so this result does not cover it`,
    subject: path
  }))

/** What a wholly held repository reports in place of any result: nothing was listed or read. */
export const heldRepositoryOutcomes = (): readonly AuditOutcome[] => [
  {
    status: 'INFO',
    message:
      'held, not evaluated: this repository declares itself held in `held_paths`, so nothing in it was read and this check says nothing about it'
  }
]

/**
 * A check's audit that cannot be fooled by held scope. A wholly held repository reports held, not evaluated in place
 * of the result, and the check's own reader is not consulted at all; a partly held one reports its held paths beside
 * the findings it made outside them, and a pass or a not-applicable outcome is dropped, since neither covers the hold.
 */
export const withHeldScope =
  <Context>(
    heldOf: (context: Context) => readonly string[] | undefined,
    run: (context: Context) => readonly AuditOutcome[]
  ) =>
  (context: Context): readonly AuditOutcome[] => {
    const held = heldOf(context) ?? []
    if (held.length === 0) return run(context)
    if (isHeld(held, '.')) return heldRepositoryOutcomes()
    return [
      ...heldOutcomes(held),
      ...run(context).filter(({ status }) => status !== 'PASS' && status !== 'NOT_APPLICABLE')
    ]
  }

/** Only the whole-repository half of {@link withHeldScope}: per-file held state is reported by the check itself. */
export const withHeldRepository =
  <Context>(
    heldOf: (context: Context) => readonly string[] | undefined,
    run: (context: Context) => readonly AuditOutcome[]
  ) =>
  (context: Context): readonly AuditOutcome[] =>
    isHeld(heldOf(context) ?? [], '.') ? heldRepositoryOutcomes() : run(context)

type HeldWrapper<Context> = (
  heldOf: (context: Context) => readonly string[] | undefined,
  run: (context: Context) => readonly AuditOutcome[]
) => (context: Context) => readonly AuditOutcome[]

/**
 * A family's items with each mechanical audit wrapped so that held scope is reported, never evaluated; `only` limits
 * the wrapping to the named items. Judgment items are left as they are: they read what a reviewer is given.
 */
export const guardHeld = <Context>(
  items: readonly RubricItem<Context>[],
  heldOf: (context: Context) => readonly string[] | undefined,
  wrapper: HeldWrapper<Context>,
  only?: readonly string[]
): RubricItem<Context>[] =>
  items.map((item) => {
    if (!item.mechanical || (only && !only.includes(item.code))) return item
    const { audit } = item.mechanical
    return {
      ...item,
      mechanical: { ...item.mechanical, audit: { ...audit, run: wrapper(heldOf, audit.run) } }
    } as typeof item
  })

/** A family with its mechanical audits guarded, applied where the catalogue is assembled so family modules stay plain. */
export const guardFamily = <Root, Context>(
  family: RubricFamily<Root, Context>,
  heldOf: (context: Context) => readonly string[] | undefined,
  wrapper: HeldWrapper<Context>,
  only?: readonly string[]
): RubricFamily<Root, Context> => ({ ...family, items: guardHeld(family.items, heldOf, wrapper, only) })

/** The Markdown family: the gate and the frontmatter check report held scope, the hook only a wholly held repository. */
export const guardMarkdownFamily = <Root>(
  family: RubricFamily<Root, MarkdownRubricContext>
): RubricFamily<Root, MarkdownRubricContext> =>
  guardFamily(
    guardFamily(family, (context) => context.frontmatter.held, withHeldScope, ['MD-mech', 'MD-frontmatter']),
    (context) => context.frontmatter.held,
    withHeldRepository,
    ['MD-hook']
  )
