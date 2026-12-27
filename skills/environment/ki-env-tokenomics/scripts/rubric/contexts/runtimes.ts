import { existsSync, lstatSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { AuditOutcome } from '../../shared/rubric.ts'

/**
 * The repository's declared runtimes, read from `[skills.ki-repo] supported_runtimes` in its `.ki.toml`, or null
 * where that declaration cannot be read. `ki-repo` owns the declaration and its validation; this skill only reads it
 * to decide whether a runtime reference's criteria apply.
 */
export type RuntimeDeclaration = readonly string[] | null

/** The runtimes the `claude` runtime reference serves. */
export const CLAUDE_RUNTIMES: readonly string[] = ['claude-code']
/** The runtimes the `chatgpt` runtime reference serves. */
export const CODEX_RUNTIMES: readonly string[] = ['chatgpt-codex']

const physicalFile = (path: string): boolean =>
  existsSync(path) && !lstatSync(path).isSymbolicLink() && lstatSync(path).isFile()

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

/**
 * The not-applicable outcome for a runtime reference's criteria, or null where they run. They run where
 * `supported_runtimes` names one of the reference's runtimes, where the repository sets the reference's own fixed key
 * (`claude_evidence` or `chatgpt_evidence`) on `[skills.ki-env-tokenomics]`, and, failing closed, where
 * `supported_runtimes` cannot be read.
 */
export const undeclaredRuntime = (
  declaration: RuntimeDeclaration,
  runtimes: readonly string[],
  label: string,
  optedIn = false
): readonly AuditOutcome[] | null =>
  declaration === null || optedIn || declaresAny(declaration, runtimes)
    ? null
    : [
        {
          status: 'NOT_APPLICABLE',
          message: `The repository declares no ${label} runtime in supported_runtimes and sets no opt-in key, so ${label} evidence was not audited.`
        }
      ]
