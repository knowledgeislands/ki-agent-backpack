import type { AuditOutcome } from '../../shared/rubric.ts'

/**
 * Held scope is named, never opened: a held folder is reported as held, not evaluated, so that a check which read
 * nothing there is never mistaken for one that found it clean.
 */
export const heldOutcomes = (held: readonly string[]): readonly AuditOutcome[] =>
  held.map((path) => ({
    status: 'INFO',
    message: `${path} is held and was not evaluated: nothing in it was read, so this result does not cover it`,
    subject: path
  }))

/** A clean result for what was read, or none at all when held scope remains unevaluated. */
export const passUnlessHeld = (held: readonly string[], message: string): readonly AuditOutcome[] =>
  held.length > 0 ? heldOutcomes(held) : [{ status: 'PASS', message }]
