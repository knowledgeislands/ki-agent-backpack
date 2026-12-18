/**
 * Held paths: the repository-relative paths a repository declares held in its tracked `.ki.toml`, as
 * `[skills.ki-repo] held_paths = [...]`. A held path is never opened, and its checks report held, not evaluated.
 *
 * SHARED MODULE: dependency-free and self-contained, importing only Node built-ins, so that a skill can carry a
 * byte-identical copy at `scripts/shared/held-paths.ts`. Keep the copies in ki-repo, ki-authoring,
 * ki-knowledge-graph and ki-repo-kb identical; ki-repo's drift test holds them level. Change ki-repo's copy first.
 *
 * An entry is a glob-free repository-relative path, a file or a folder prefix, written with `/` separators.
 * `"."` holds the whole repository. Without a declaration nothing is held. Matching is case-insensitive.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const CONFIG_FILE = '.ki.toml'
const TOML = (globalThis as unknown as { Bun: { TOML: { parse(text: string): unknown } } }).Bun.TOML

/** Why an entry is not a valid held path, or undefined when it is one: a glob, an absolute path or a `..` segment. */
export const heldPathProblem = (entry: unknown): string | undefined => {
  if (typeof entry !== 'string') return 'must be a string'
  const value = entry.trim()
  if (value === '') return 'must not be empty'
  if (value.includes(',')) return "must not contain a comma, which the tools' `--exclude` syntax splits on"
  if (/[*?[\]{}!]/u.test(value)) return 'must not be a glob'
  if (value.startsWith('/') || value.startsWith('~') || /^[A-Za-z]:/u.test(value) || value.includes('\\'))
    return 'must be repository-relative, with `/` separators'
  if (value.split('/').includes('..')) return 'must not contain `..`'
  return undefined
}

/**
 * Whether a name has a character that cannot be passed as a literal in a tool's `--exclude` syntax: a comma, which
 * splits the list, or a glob character. Such a name is not representable, so a tool taking that syntax is withheld.
 */
export const heldExcludeUnsafe = (value: string): boolean => /[,*?[\]{}!\\]/u.test(value)

/** One entry in canonical form: no leading `./`, no trailing `/`, lower case; `.` stands for the whole repository. */
const canonical = (entry: string): string => {
  const value = entry
    .trim()
    .replace(/^(?:\.\/)+/u, '')
    .replace(/\/+$/u, '')
    .toLowerCase()
  return value === '' ? '.' : value
}

/** The valid entries of a declared list, canonical; an invalid entry holds nothing, and the audit names it. */
export const parseHeldPaths = (declared: unknown): readonly string[] =>
  Array.isArray(declared)
    ? [...new Set(declared.filter((entry) => heldPathProblem(entry) === undefined).map((entry) => canonical(entry)))]
    : []

/**
 * The held paths a repository declares in its `.ki.toml`, or none when it declares none, has no readable config or
 * its TOML is invalid. Reads only `.ki.toml`, which is never itself held.
 */
export const readHeldPaths = (repo: string): readonly string[] => {
  try {
    const text = readFileSync(join(repo, CONFIG_FILE), 'utf8')
    const document = TOML.parse(text) as { skills?: Record<string, unknown> }
    const table = document.skills?.['ki-repo']
    if (!table || typeof table !== 'object' || Array.isArray(table)) return []
    return parseHeldPaths((table as Record<string, unknown>).held_paths)
  } catch {
    return []
  }
}

/**
 * The string entries a repository declares in `held_paths` that a tool's `--exclude` syntax cannot represent: each
 * is unusable as a held path, yet the file it names exists to be opened, so a tool taking that syntax must not run.
 */
export const unrepresentableHeldEntries = (repo: string): readonly string[] => {
  try {
    const document = TOML.parse(readFileSync(join(repo, CONFIG_FILE), 'utf8')) as { skills?: Record<string, unknown> }
    const table = document.skills?.['ki-repo'] as Record<string, unknown> | undefined
    const declared = table && typeof table === 'object' ? table.held_paths : undefined
    return Array.isArray(declared)
      ? declared.filter((entry): entry is string => typeof entry === 'string' && heldExcludeUnsafe(entry))
      : []
  } catch {
    return []
  }
}

/** Whether a repository-relative path is held: an entry's own path or anything below it; `.` holds everything. */
export const isHeld = (held: readonly string[], relPath: string): boolean => {
  if (held.length === 0) return false
  const path = canonical(relPath.replace(/\\/gu, '/'))
  return held.some((entry) => {
    const prefix = canonical(entry)
    return prefix === '.' || path === prefix || path.startsWith(`${prefix}/`)
  })
}
