import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { physicalFile } from '../../shared/binding.ts'

/**
 * The repository's declared runtimes, read from `[skills.ki-repo] supported_runtimes` in its `.ki.toml`, or null
 * where that declaration cannot be read. `ki-repo` owns the declaration and its validation; this skill only reads it
 * to decide whether a runtime reference's criteria apply.
 */
export type RuntimeDeclaration = readonly string[] | null

/** The runtime families this skill keeps a runtime reference for, each with the runtimes it serves. */
export const RUNTIME_FAMILIES = {
  claude: ['claude-code', 'claude-desktop'],
  chatgpt: ['chatgpt-codex']
} as const satisfies Record<string, readonly string[]>

export type RuntimeFamily = keyof typeof RUNTIME_FAMILIES

export const readRuntimeDeclaration = (repository: string): RuntimeDeclaration => {
  const path = join(repository, '.ki.toml')
  if (!physicalFile(path)) return null
  try {
    const document = Bun.TOML.parse(readFileSync(path, 'utf8')) as { skills?: unknown }
    const skills = document.skills
    if (!skills || typeof skills !== 'object' || Array.isArray(skills)) return null
    const table = (skills as Record<string, unknown>)['ki-repo']
    if (!table || typeof table !== 'object' || Array.isArray(table)) return null
    const runtimes = (table as Record<string, unknown>).supported_runtimes
    return Array.isArray(runtimes) && runtimes.every((runtime) => typeof runtime === 'string') ? runtimes : null
  } catch {
    return null
  }
}

/** Whether the declaration names any runtime the family serves. */
export const declaresFamily = (declaration: RuntimeDeclaration, family: RuntimeFamily): boolean =>
  declaration !== null && RUNTIME_FAMILIES[family].some((runtime) => declaration.includes(runtime))

/** The family's own fixed key on `[skills.ki-env-binding]`, which selects the family's checks, such as `claude_binding`. */
export const familyKey = (family: RuntimeFamily): string => `${family}_binding`

/**
 * Whether the table selects the family through its own key. `false` leaves the choice to `supported_runtimes`; any
 * other value is taken as set, so a mistyped value runs the checks rather than silently skipping them.
 */
const selectsFamily = (configuration: Readonly<Record<string, unknown>>, family: RuntimeFamily): boolean =>
  Object.hasOwn(configuration, familyKey(family)) && configuration[familyKey(family)] !== false

/**
 * Whether a family's criteria run. They run where `supported_runtimes` names one of the family's runtimes, where the
 * table sets the family's own key, and where `supported_runtimes` cannot be read, so that an unreadable declaration
 * fails closed rather than passing as not applicable.
 */
export const familyApplies = (
  declaration: RuntimeDeclaration,
  configuration: Readonly<Record<string, unknown>>,
  family: RuntimeFamily
): boolean => declaration === null || declaresFamily(declaration, family) || selectsFamily(configuration, family)

/** The not-applicable outcome for a family's criterion where neither the declaration nor the table selects it. */
export const unselectedFamily = (family: RuntimeFamily): { status: 'NOT_APPLICABLE'; message: string } => ({
  status: 'NOT_APPLICABLE',
  message: `The repository declares none of ${RUNTIME_FAMILIES[family].join(', ')} in supported_runtimes and sets no ${familyKey(family)}, so the ${family} runtime reference's targets were not compared.`
})
