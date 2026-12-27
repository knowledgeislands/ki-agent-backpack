type SkillTables = Record<string, unknown>

export type AdapterDecision =
  | {
      readonly kind: 'local'
      readonly adapter: 'roadmap'
      readonly owner: string
      readonly recordRoot: string
    }
  | { readonly kind: 'remote-refusal'; readonly adapter: 'linear'; readonly reason: string }
  | { readonly kind: 'refusal'; readonly reason: string }

const tableAt = (configuration: unknown, name: string): Record<string, unknown> | undefined => {
  const skills = (configuration as { skills?: SkillTables } | undefined)?.skills
  const table = skills?.[name]
  return typeof table === 'object' && table !== null && !Array.isArray(table)
    ? (table as Record<string, unknown>)
    : undefined
}

export const resolveSelectedAdapter = (configuration: unknown): AdapterDecision => {
  const selection = tableAt(configuration, 'ki-work')
  const adapter = selection?.adapter
  const owners = {
    // The one local adapter, in both shapes.
    roadmap: { owner: 'ki-work-roadmap', recordRoot: 'docs/roadmap/items' },
    // The remote Linear adapter's configuration is its linear_ keys in [skills.ki-work] itself.
    linear: { owner: 'ki-work' }
  } as const
  if (adapter !== 'roadmap' && adapter !== 'linear')
    return { kind: 'refusal', reason: 'No supported configured change-management adapter is available.' }
  if (adapter === 'linear')
    return !Object.keys(selection ?? {}).some((key) => key.startsWith('linear_'))
      ? { kind: 'refusal', reason: `Selected ${adapter} adapter lacks its required linear_ keys in ki-work.` }
      : {
          kind: 'remote-refusal',
          adapter,
          reason: `${adapter} process execution is not implemented; stop without writes.`
        }
  const definition = owners[adapter]
  if (!tableAt(configuration, definition.owner))
    return { kind: 'refusal', reason: `Selected ${adapter} adapter lacks its required ${definition.owner} table.` }
  return { kind: 'local', adapter, owner: definition.owner, recordRoot: definition.recordRoot }
}

export type ReadinessInput = {
  readonly id: string
  readonly path: string
  readonly root: string
  readonly horizon: 'now' | 'next' | 'soon' | 'future' | 'hold' | null
  readonly status: 'triage' | 'draft' | 'ready' | 'in-progress' | 'awaiting-review' | 'done' | 'cancelled'
  readonly dependenciesReady: boolean
  /** The Pull section holds its six fields and passes the ready-to-pull test. */
  readonly readyToPull: boolean
  readonly auditClean: boolean
  readonly approved: boolean
}

export const readinessDecision = (items: readonly ReadinessInput[]): 'ready-atomically' | 'refuse' => {
  if (!items.length) return 'refuse'
  return items.every(
    (item) =>
      item.path.startsWith(`${item.root}/`) &&
      !item.path.slice(item.root.length + 1).includes('../') &&
      (item.horizon === 'now' || item.horizon === 'next') &&
      item.status === 'draft' &&
      item.dependenciesReady &&
      item.readyToPull &&
      item.auditClean &&
      item.approved
  )
    ? 'ready-atomically'
    : 'refuse'
}

export const delegationDecision = (input: {
  readonly durablePacketRequested: boolean
  readonly mutationRisk: boolean
  readonly crossAgentHandoff: boolean
  readonly laterAuditNeed: boolean
}): 'durable-packet' | 'ordinary-process-delegation' =>
  input.durablePacketRequested && (input.mutationRisk || input.crossAgentHandoff || input.laterAuditNeed)
    ? 'durable-packet'
    : 'ordinary-process-delegation'
