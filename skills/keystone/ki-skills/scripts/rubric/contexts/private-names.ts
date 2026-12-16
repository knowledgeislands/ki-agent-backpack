/**
 * General method only (standard-knowledge-islands.md 4.5; SETUP-STAYS a, REGISTRY-PATHS a): a skill names no home
 * path, repositories root, machine, owner or roster actor. GEN-1 audits each skill with this engine, and the
 * backpack's `tests/private-names.test.ts` scans the whole `skills/` tree with it.
 *
 * The names come from the repository, never from this file, so the skill holds none of them: the
 * `[skills.ki-skills] private_names` table in `.ki.toml` declares the fixed actors, owners, machines and roots, and the
 * Cairn store's roster adds its live actor folders where the local KI registry holds the store. A genuine product fact
 * is allowed by its file and exact text in `private_names.allowed`.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

export type PrivateNames = {
  /** Roster actors, matched in any case, a hyphen also matching a space. */
  actors: readonly string[]
  /** The owner's names, matched in any case. */
  owners: readonly string[]
  /** Machine names, matched exactly as written, so a product's capitalised name of the same word stays. */
  machines: readonly string[]
  /** Literal path prefixes, such as a repositories root, that a skill resolves through the registry instead. */
  roots: readonly string[]
}

/** A hit the scan allows: the file, relative to the repository, and the exact text that is a product fact. */
export type AllowedName = { file: string; text: string; why: string }

export type PrivateNameDeclaration = { names: PrivateNames; allowed: AllowedName[] }

/** A home path; `/Users/example`, `/Users/me` and `/Users/someone` are neutral fixture homes. */
const HOME_PATH = /\/Users\/(?!(?:example|me|someone)\b)[A-Za-z]/
/** A model id such as `gpt-6.1-<family>`: a vendor's model family name is a product fact, not a machine. */
const MODEL_ID = /\bgpt-[\w.-]+/gi

const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const words = (names: readonly string[], flags: string): RegExp | undefined => {
  const unique = [...new Set(names.filter((name) => name.length > 0))]
  if (unique.length === 0) return undefined
  const alternation = unique.map((name) => escapeRegExp(name).replace(/-/g, '[- ]')).join('|')
  return new RegExp(`(?<![\\w-])(${alternation})(?![\\w-])`, flags)
}

const prefixes = (roots: readonly string[]): RegExp | undefined => {
  const unique = [...new Set(roots.filter((root) => root.length > 0))]
  return unique.length === 0 ? undefined : new RegExp(`(?:${unique.map(escapeRegExp).join('|')})(?![\\w-])`)
}

/** One line's test: whether it names a home path, root, machine, owner or actor once model ids are set aside. */
export function privateNameMatcher(names: PrivateNames): (line: string) => boolean {
  const named = words([...names.actors, ...names.owners], 'i')
  const machine = words(names.machines, '')
  const root = prefixes(names.roots)
  return (line) => {
    const plain = line.replace(MODEL_ID, '')
    return (
      HOME_PATH.test(plain) ||
      (root?.test(plain) ?? false) ||
      (named?.test(plain) ?? false) ||
      (machine?.test(plain) ?? false)
    )
  }
}

export type PrivateNameHit = { file: string; line: number; text: string }

/** Every line of the given files that names something private and is not allowed. Binary files are skipped. */
export function privateNameHits(
  files: readonly { file: string; text: string }[],
  names: PrivateNames,
  allowed: readonly AllowedName[] = []
): PrivateNameHit[] {
  const matches = privateNameMatcher(names)
  return files.flatMap(({ file, text }) =>
    text.includes('\0')
      ? []
      : text
          .split('\n')
          .flatMap((line, index) =>
            matches(line) && !allowed.some((entry) => entry.file === file && line.includes(entry.text))
              ? [{ file, line: index + 1, text: line.trim().slice(0, 140) }]
              : []
          )
  )
}

const table = (value: unknown): Record<string, unknown> | undefined =>
  typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : undefined

const strings = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []

/** The `private_names` table of the `[skills.ki-skills]` configuration; an absent table declares nothing. */
export function readPrivateNames(configuration: Readonly<Record<string, unknown>>): PrivateNameDeclaration {
  const declared = table(configuration.private_names) ?? {}
  const allowed = (Array.isArray(declared.allowed) ? declared.allowed : []).flatMap((entry): AllowedName[] => {
    const value = table(entry)
    return typeof value?.file === 'string' && typeof value.text === 'string'
      ? [{ file: value.file, text: value.text, why: typeof value.why === 'string' ? value.why : '' }]
      : []
  })
  return {
    names: {
      actors: strings(declared.actors),
      owners: strings(declared.owners),
      machines: strings(declared.machines),
      roots: strings(declared.roots)
    },
    allowed
  }
}

/** The local KI registry: `$KI_STATE_HOME`, else `$XDG_STATE_HOME/ki`, else `~/.local/state/ki`. */
const registryPath = (environment: NodeJS.ProcessEnv, home: string): string => {
  if (environment.KI_STATE_HOME) return join(environment.KI_STATE_HOME, 'registry.toml')
  if (environment.XDG_STATE_HOME) return join(environment.XDG_STATE_HOME, 'ki', 'registry.toml')
  return join(home, '.local', 'state', 'ki', 'registry.toml')
}

const isDirectory = (path: string): boolean => {
  try {
    return statSync(path).isDirectory()
  } catch {
    return false
  }
}

/**
 * The store roster's actor folders: the registered checkouts holding `roster/actors`. `read` is false where the
 * registry cannot be read or holds no such checkout, as in CI.
 */
export function rosterActors(
  environment: NodeJS.ProcessEnv = process.env,
  home: string = homedir()
): { read: boolean; actors: string[] } {
  const path = registryPath(environment, home)
  if (!existsSync(path)) return { read: false, actors: [] }
  let repositories: Record<string, unknown>
  try {
    repositories = table(table(Bun.TOML.parse(readFileSync(path, 'utf8')))?.repositories) ?? {}
  } catch {
    return { read: false, actors: [] }
  }
  const rosters = Object.values(repositories)
    .map((entry) => table(entry)?.path)
    .filter((checkout): checkout is string => typeof checkout === 'string')
    .map((checkout) => join(checkout, 'roster', 'actors'))
    .filter(isDirectory)
  const actors = rosters.flatMap((roster) =>
    readdirSync(roster).filter((name) => !name.startsWith('.') && isDirectory(join(roster, name)))
  )
  return { read: rosters.length > 0, actors: [...new Set(actors)].sort() }
}

/** Every file under a folder, skipping `node_modules` and dot entries. */
export function filesUnder(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true })
    .sort((left, right) => left.name.localeCompare(right.name))
    .flatMap((entry) => {
      if (entry.name === 'node_modules' || entry.name.startsWith('.')) return []
      const path = join(directory, entry.name)
      return entry.isDirectory() ? filesUnder(path) : entry.isFile() ? [path] : []
    })
}
