/**
 * Held paths in ki-repo-kb: a path the repository declares held in `[skills.ki-repo] held_paths` is never opened,
 * and every check that would have read it reports `held, not evaluated`, never a clean pass or not-applicable.
 * The declaration, its parsing and the matching rule live in the shared module `../../shared/held-paths.ts`.
 */
import { relative } from 'node:path'
import { isHeld } from '../../shared/held-paths.ts'
import type { AuditOutcome, RubricFamily, RubricItem } from '../../shared/rubric.ts'

export const HELD_NOT_EVALUATED = 'held, not evaluated'

/** Whether an absolute path is held; every reader asks this before it opens, lists or stats anything. */
export type HeldGuard = (path: string) => boolean

/** The guard for one repository root: a path outside the root is never held, except by a whole-repository hold. */
export const heldGuard = (root: string, held: readonly string[]): HeldGuard =>
  held.length === 0
    ? () => false
    : (path) => {
        const repositoryRelative = relative(root, path)
        // The declaration is the one file read to know what is held, so it is never itself held.
        return repositoryRelative !== '.ki.toml' && isHeld(held, repositoryRelative)
      }

/** The held scope a context carries: `whole` when nothing it reads could be opened, else the entries it skipped. */
export type HeldScope = { readonly whole: boolean; readonly entries: readonly string[] }

export const NOT_HELD: HeldScope = { whole: false, entries: [] }

const norm = (path: string): string =>
  path
    .replace(/\\/gu, '/')
    .replace(/^(?:\.\/)+/u, '')
    .replace(/\/+$/u, '')
    .toLowerCase()

/**
 * The held scope of one or more repository-relative scopes (`.` for the whole repository): whole when every scope is
 * held, otherwise the declared entries that sit at or below a scope, which its readers skip.
 */
export const heldScope = (held: readonly string[], scopes: readonly string[]): HeldScope => {
  if (held.length === 0) return NOT_HELD
  const wholeScopes = scopes.every((scope) => isHeld(held, scope))
  const entries = new Set<string>()
  for (const entry of held) {
    for (const scope of scopes) {
      const base = norm(scope) === '' ? '.' : norm(scope)
      const inside = base === '.' || entry === base || entry.startsWith(`${base}/`)
      if (isHeld([entry], scope) || inside) entries.add(entry)
    }
  }
  return { whole: wholeScopes, entries: [...entries].sort() }
}

/** One INFO outcome per declared entry in a held scope: named, never opened, and never a clean result. */
export const heldOutcomes = (scope: HeldScope, what: string): readonly AuditOutcome[] =>
  scope.entries.map(
    (entry): AuditOutcome => ({
      status: 'INFO',
      message: `${HELD_NOT_EVALUATED}: ${entry === '.' ? 'the whole repository' : entry} is declared in held_paths and was never opened, so ${what} says nothing about it`,
      subject: entry
    })
  )

/**
 * The family wrapper: every mechanical audit run of the family shows its held outcomes, so a held scope is never
 * silent. A wholly held scope returns only the held outcomes, without running the check or its conform; a partly held
 * one returns the check's own outcomes, which read only what is not held, beside them.
 */
export const withHeldScope = <Root, Context>(
  family: RubricFamily<Root, Context>,
  scopeOf: (context: Context) => HeldScope | undefined
): RubricFamily<Root, Context> => ({
  ...family,
  items: family.items.map((item): RubricItem<Context> => {
    const mechanical = item.mechanical
    if (!mechanical) return item
    const run = mechanical.audit.run
    const audit = {
      ...mechanical.audit,
      run: (context: Context): readonly AuditOutcome[] => {
        const scope = scopeOf(context)
        if (!scope || scope.entries.length === 0) return run(context)
        const held = heldOutcomes(scope, item.code)
        return scope.whole ? held : [...run(context), ...held]
      }
    }
    const conform = mechanical.conform
    const wrapped = conform
      ? {
          conform: {
            ...conform,
            run: (context: Context): void => {
              if (!scopeOf(context)?.whole) conform.run(context)
            }
          }
        }
      : {}
    return { ...item, mechanical: { ...mechanical, audit, ...wrapped } } as RubricItem<Context>
  })
})
