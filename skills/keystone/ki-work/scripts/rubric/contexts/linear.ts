import type { AuditOutcome } from '../../shared/rubric.ts'

/** The Linear adapter's keys in `[skills.ki-work]`, each prefixed `linear_`; `linear_lifecycle` is its lifecycle data map. */
export const LINEAR_PREFIX = 'linear_'
const LINEAR_KEYS = [
  'linear_team',
  'linear_metadata_owner',
  'linear_dependencies',
  'linear_hierarchy',
  'linear_lifecycle'
]
const REQUIRED_LIFECYCLE = ['queue', 'ready', 'review', 'done']
const TEAM = /^[A-Z][A-Z0-9_]{1,15}$/
const SUBJECT = '.ki.toml'

export type LinearOutcomes = { selection: readonly AuditOutcome[]; mapping: readonly AuditOutcome[] }

const record = (value: unknown): Record<string, unknown> | undefined =>
  value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : undefined
const violation = (message: string): AuditOutcome => ({ status: 'VIOLATION', message, subject: SUBJECT })
const pass = (message: string): AuditOutcome => ({ status: 'PASS', message, subject: SUBJECT })

/** Whether `[skills.ki-work]` declares any Linear adapter key. */
export const declaresLinear = (table: Record<string, unknown> | undefined): boolean =>
  Object.keys(table ?? {}).some((key) => key.startsWith(LINEAR_PREFIX))

/**
 * Checks the Linear adapter's local declaration shape (LINEAR-1 and LINEAR-2). Not applicable unless `linear` is
 * selected or a `linear_` key is declared; it never contacts Linear or proves the remote workflow matches.
 */
export const linearOutcomes = (table: Record<string, unknown> | undefined): LinearOutcomes => {
  if (table?.adapter !== 'linear' && !declaresLinear(table)) {
    const notApplicable: AuditOutcome = {
      status: 'NOT_APPLICABLE',
      message: 'The linear adapter is not selected and no linear_ key is declared.',
      subject: SUBJECT
    }
    return { selection: [notApplicable], mapping: [notApplicable] }
  }
  const values = table ?? {}
  const unknown = Object.keys(values).filter((key) => key.startsWith(LINEAR_PREFIX) && !LINEAR_KEYS.includes(key))
  const lifecycle = record(values.linear_lifecycle)
  const missingLifecycle = REQUIRED_LIFECYCLE.filter(
    (key) => typeof lifecycle?.[key] !== 'string' || !String(lifecycle?.[key]).trim()
  )
  const lifecycleUnknown = lifecycle ? Object.keys(lifecycle).filter((key) => !REQUIRED_LIFECYCLE.includes(key)) : []
  const { linear_team: team, linear_metadata_owner: owner, linear_dependencies: dependencies } = values
  const hierarchy = values.linear_hierarchy
  const selection: AuditOutcome[] = [
    ...(values.adapter === 'linear' ? [] : [violation('The shared selector must choose adapter = "linear".')]),
    typeof team === 'string' && TEAM.test(team)
      ? pass(`Linear team is ${team}.`)
      : violation('[skills.ki-work].linear_team must be an uppercase team key.'),
    ...(unknown.length ? [violation(`Unrecognised Linear configuration key: ${unknown.join(', ')}.`)] : [])
  ]
  const mapping: AuditOutcome[] = [
    typeof owner === 'string' && owner.trim()
      ? pass(`Linear lifecycle conflict owner is ${owner}.`)
      : violation('Linear configuration requires a non-empty linear_metadata_owner.'),
    typeof dependencies === 'string' &&
    dependencies.trim() &&
    typeof hierarchy === 'string' &&
    hierarchy.trim() &&
    dependencies !== hierarchy
      ? pass('Linear dependency and hierarchy mappings are distinct.')
      : violation(
          'Linear configuration requires distinct non-empty linear_dependencies and linear_hierarchy mappings.'
        ),
    missingLifecycle.length
      ? violation(`Linear lifecycle mapping requires non-empty values for: ${missingLifecycle.join(', ')}.`)
      : pass('Linear lifecycle mapping declares queue, ready, review, and done.'),
    ...(unknown.length || lifecycleUnknown.length
      ? [violation(`Unrecognised Linear lifecycle configuration key: ${[...unknown, ...lifecycleUnknown].join(', ')}.`)]
      : [])
  ]
  return { selection, mapping }
}
