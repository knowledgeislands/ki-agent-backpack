import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { physicalFile } from '../../shared/binding.ts'

/**
 * The repository's declared runtimes, read from `[skills.ki-repo] supported_runtimes` in its `.ki.toml`, or null
 * where that declaration cannot be read. `ki-repo` owns the declaration and its validation; this skill only reads it
 * to decide whether a runtime reference's criteria apply.
 */
export type RuntimeDeclaration = readonly string[] | null

/** The runtimes the Claude runtime reference serves. */
export const CLAUDE_RUNTIMES: readonly string[] = ['claude-code', 'claude-desktop']
/** The runtimes the Codex runtime reference serves. */
export const CODEX_RUNTIMES: readonly string[] = ['chatgpt-codex']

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

/** Whether the declaration names any of the runtimes a runtime reference serves. */
export const declaresAny = (declaration: RuntimeDeclaration, runtimes: readonly string[]): boolean =>
  declaration !== null && runtimes.some((runtime) => declaration.includes(runtime))

/** The not-applicable outcome for a runtime reference's criterion where the repository declares none of its runtimes. */
export const undeclaredRuntime = (
  declaration: RuntimeDeclaration,
  label: string
): { status: 'NOT_APPLICABLE'; message: string } => ({
  status: 'NOT_APPLICABLE',
  message:
    declaration === null
      ? `The repository's supported_runtimes could not be read, so ${label} targets were not compared.`
      : `The repository declares no ${label} runtime in supported_runtimes, so ${label} targets were not compared.`
})
