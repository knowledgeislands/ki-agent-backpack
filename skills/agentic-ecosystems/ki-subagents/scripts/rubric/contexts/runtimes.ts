import { lstatSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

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

const physicalFile = (path: string): boolean => {
  try {
    return lstatSync(path).isFile()
  } catch {
    return false
  }
}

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

/** The `[skills.ki-subagents]` key that turns the `claude` runtime reference's checks on. */
export const CLAUDE_KEY = 'claude_sources'
/** The `[skills.ki-subagents]` key that turns the `chatgpt` runtime reference's checks on. */
export const CODEX_KEY = 'chatgpt_sources'

/** Whether the declaration names any of the runtimes a runtime reference serves. */
export const declaresAny = (declaration: RuntimeDeclaration, runtimes: readonly string[]): boolean =>
  declaration !== null && runtimes.some((runtime) => declaration.includes(runtime))

/**
 * Whether a runtime reference's checks run: where `supported_runtimes` names one of its runtimes, where its sources
 * are found, where the repository sets its key to true on the `[skills.ki-subagents]` table, and, failing closed,
 * wherever `supported_runtimes` cannot be read.
 */
export const runtimeChecksRun = (
  declaration: RuntimeDeclaration,
  runtimes: readonly string[],
  sourcesFound: boolean,
  optedIn: boolean
): boolean => declaration === null || declaresAny(declaration, runtimes) || sourcesFound || optedIn

/** The not-applicable outcome for a runtime reference's criterion where its checks do not run. */
export const undeclaredRuntime = (
  runtime: string,
  key: string,
  subject: string
): { status: 'NOT_APPLICABLE'; message: string; subject: string } => ({
  status: 'NOT_APPLICABLE',
  message: `The repository declares no ${runtime} runtime in supported_runtimes, holds no ${runtime} sources and sets no ${key} key, so ${runtime} sources were not checked.`,
  subject
})
