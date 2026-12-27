import { lstatSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

/**
 * The repository's declared runtimes, read from `[skills.ki-repo] supported_runtimes` in its `.ki.toml`, or null
 * where that declaration cannot be read. `ki-repo` owns the declaration and its validation; this skill only reads it
 * to decide whether a runtime reference's criteria apply.
 */
export type RuntimeDeclaration = readonly string[] | null

/** The runtime families this skill keeps a runtime reference for, each with the runtimes it serves. */
export const RUNTIME_FAMILIES = {
  claude: ['claude-code'],
  chatgpt: ['chatgpt-codex']
} as const satisfies Record<string, readonly string[]>

export type RuntimeFamily = keyof typeof RUNTIME_FAMILIES

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const physicalFile = (path: string): boolean => {
  try {
    const state = lstatSync(path)
    return state.isFile() && !state.isSymbolicLink()
  } catch {
    return false
  }
}

export const readRuntimeDeclaration = (repository: string): RuntimeDeclaration => {
  const path = join(repository, '.ki.toml')
  if (!physicalFile(path)) return null
  try {
    const document = Bun.TOML.parse(readFileSync(path, 'utf8')) as { skills?: unknown }
    if (!isRecord(document.skills)) return null
    const table = document.skills['ki-repo']
    if (!isRecord(table)) return null
    const runtimes = table.supported_runtimes
    return Array.isArray(runtimes) && runtimes.every((runtime) => typeof runtime === 'string') ? runtimes : null
  } catch {
    return null
  }
}

/** Whether the declaration names any runtime the family serves. */
export const declaresFamily = (declaration: RuntimeDeclaration, family: RuntimeFamily): boolean =>
  declaration !== null && RUNTIME_FAMILIES[family].some((runtime) => declaration.includes(runtime))

/** The family's own policy key on the skill table, which overrides the shared `auto_memory` for that family. */
export const familyPolicyKey = (family: RuntimeFamily): string => `${family}_auto_memory`

const FAMILY_POLICY_KEYS = new Set(Object.keys(RUNTIME_FAMILIES).map((family) => `${family}_auto_memory`))

/**
 * Whether a family's criteria run. They run where `supported_runtimes` names one of the family's runtimes, where the
 * table sets the family's own policy key, and where `supported_runtimes` cannot be read, so that an unreadable
 * declaration fails closed rather than passing as not applicable.
 */
export const familyApplies = (
  declaration: RuntimeDeclaration,
  configuration: Readonly<Record<string, unknown>>,
  family: RuntimeFamily
): boolean =>
  declaration === null || declaresFamily(declaration, family) || Object.hasOwn(configuration, familyPolicyKey(family))

/** Why a family's criteria are not applicable where neither the declaration nor the table selects the family. */
export const undeclaredFamilyMessage = (family: RuntimeFamily): string =>
  `The repository declares none of ${RUNTIME_FAMILIES[family].join(', ')} in supported_runtimes and sets no ${familyPolicyKey(family)}, so the ${family} runtime reference's checks were not run.`

/**
 * The family's effective settings: the table's shared keys, with the family's own policy key, such as
 * `claude_auto_memory`, replacing the shared `auto_memory` where it is set. Every family's own key is removed from
 * the shared keys, so one family's override never reaches another.
 */
export const familyConfiguration = (
  configuration: Readonly<Record<string, unknown>>,
  family: RuntimeFamily
): Readonly<Record<string, unknown>> => {
  const shared = Object.fromEntries(Object.entries(configuration).filter(([key]) => !FAMILY_POLICY_KEYS.has(key)))
  const key = familyPolicyKey(family)
  return Object.hasOwn(configuration, key) ? { ...shared, auto_memory: configuration[key] } : shared
}
