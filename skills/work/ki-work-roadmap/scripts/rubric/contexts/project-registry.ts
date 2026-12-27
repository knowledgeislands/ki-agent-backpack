/**
 * Read-only discovery of the Capital's registry: theme pages in `docs/roadmap/themes/` and flat Project notes in
 * `docs/roadmap/projects/` naming an optional `ki-theme:`, under the work model, each folder's `_index.md` page never
 * read as a note. A Project note's `ki-initiative:` is still read as its theme, flagged in `legacy`.
 */
import { existsSync, lstatSync, readdirSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, relative } from 'node:path'
import { isHeld, readHeldPaths } from '../../shared/held-paths.ts'
import { oldFormFields } from './record-fields.ts'
import { parseStrictYaml as parseYaml } from './strict-yaml.ts'

export type ProjectRegistry = {
  readonly root: string
  /** Each Project slug and the theme, or legacy Initiative, it names. */
  readonly projects: ReadonlyMap<string, string | undefined>
  /** Theme slugs from `docs/roadmap/themes/` and from Project notes' `ki-theme:`. */
  readonly themes: ReadonlySet<string>
  /** Initiative slugs from Project notes' `ki-initiative:`, read as their themes. */
  readonly initiatives: ReadonlySet<string>
  /** The thread-model shapes the registry still holds, each a short phrase for a tolerance-window warning. */
  readonly legacy: readonly string[]
  /**
   * Slugs, from their filenames, of Project notes and theme pages whose front matter is on old forms: not read, so a
   * record naming one is neither resolved nor failed. `ki-work` PROJ-6 warns on them in the Capital.
   */
  readonly unread: ReadonlySet<string>
}
export type RegistryLookup = { readonly registry: ProjectRegistry } | { readonly unavailable: string }

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const PROJECTS_DIRECTORY = join('docs', 'roadmap', 'projects')
const THEMES_DIRECTORY = join('docs', 'roadmap', 'themes')
const FOLDER_PAGE = '_index.md'
const TOML = (globalThis as unknown as { Bun: { TOML: { parse(text: string): unknown } } }).Bun.TOML

const table = (value: unknown): Record<string, unknown> | undefined =>
  typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : undefined

/** The `[skills]` table of a checkout's `.ki.toml`, or undefined when it is absent or unreadable. */
const skillsTable = (root: string): Record<string, unknown> | undefined => {
  const config = join(root, '.ki.toml')
  if (!existsSync(config)) return undefined
  try {
    return table(table(TOML.parse(readFileSync(config, 'utf8')))?.skills)
  } catch {
    return undefined
  }
}

const repoTable = (root: string): Record<string, unknown> | undefined => table(skillsTable(root)?.['ki-repo'])

/**
 * The territory's Capital when a checkout names one that is not itself, so it is detectably a member repository; and
 * undefined when it is the Capital or names none, so nothing is assumed of it.
 */
export const memberOfCapital = (root: string): string | undefined => {
  const own = repoTable(root)
  const capital = own?.capital
  return typeof capital === 'string' && capital !== '' && own?.repository !== capital ? capital : undefined
}

/** The local ki registry: `$KI_STATE_HOME`, else `$XDG_STATE_HOME/ki`, else `~/.local/state/ki`. */
export const kiRegistryPath = (environment: NodeJS.ProcessEnv = process.env): string => {
  if (environment.KI_STATE_HOME) return join(environment.KI_STATE_HOME, 'registry.toml')
  if (environment.XDG_STATE_HOME) return join(environment.XDG_STATE_HOME, 'ki', 'registry.toml')
  return join(homedir(), '.local', 'state', 'ki', 'registry.toml')
}

/** The local ki registry's repository table, or the reason it cannot be read. */
const registeredRepositories = (
  environment: NodeJS.ProcessEnv
): { readonly repositories: Record<string, unknown> } | { readonly unavailable: string } => {
  const registryFile = kiRegistryPath(environment)
  if (!existsSync(registryFile)) return { unavailable: `the local ki registry ${registryFile} is missing` }
  try {
    return { repositories: table(table(TOML.parse(readFileSync(registryFile, 'utf8')))?.repositories) ?? {} }
  } catch {
    return { unavailable: `the local ki registry ${registryFile} cannot be parsed` }
  }
}

const capitalRoot = (repository: string, environment: NodeJS.ProcessEnv): string | { unavailable: string } => {
  const own = repoTable(repository)
  const capital = own?.capital
  if (typeof capital !== 'string' || !capital) return { unavailable: 'the repository declares no ki-repo capital' }
  if (own?.repository === capital) return repository
  const registered = registeredRepositories(environment)
  if ('unavailable' in registered) return registered
  const found = Object.values(registered.repositories).flatMap((entry) => {
    const path = table(entry)?.path
    if (typeof path !== 'string') return []
    const declared = repoTable(path)
    return declared?.repository === capital && declared.capital === capital ? [path] : []
  })
  if (found.length > 1) return { unavailable: `the capital ${capital} has ambiguous registered checkouts` }
  return found[0] ?? { unavailable: `no local checkout of the capital ${capital} is registered` }
}

/** Resolve the same Capital handle used by CLI territory selection, never a prefixed Capital's registry-key alias. */
const territoryRoot = (territory: string, environment: NodeJS.ProcessEnv): string | { unavailable: string } => {
  const registered = registeredRepositories(environment)
  if ('unavailable' in registered) return registered
  const capitals: { key: string; path: string; identity: string; handle: string }[] = []
  for (const [key, entry] of Object.entries(registered.repositories)) {
    const path = table(entry)?.path
    if (typeof path !== 'string') continue
    const declared = repoTable(path)
    if (typeof declared?.repository !== 'string' || declared.repository !== declared.capital) continue
    const prefix = declared.territory_prefix
    if (prefix !== undefined && (typeof prefix !== 'string' || !/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(prefix)))
      return { unavailable: `registered Capital '${key}' has an invalid territory_prefix` }
    capitals.push({ key, path, identity: declared.repository, handle: typeof prefix === 'string' ? prefix : key })
  }
  const collisions = capitals.filter((candidate, index) =>
    capitals.some((other, otherIndex) => index !== otherIndex && candidate.handle === other.handle)
  )
  if (collisions.length)
    return { unavailable: `territory handle '${collisions[0]?.handle}' is ambiguous in the local ki registry` }
  const found = capitals.filter(({ handle }) => handle === territory)
  const [capital] = found
  if (found.length === 1 && capital) {
    if (capitals.filter(({ identity }) => identity === capital.identity).length !== 1)
      return { unavailable: `territory '${territory}' has ambiguous registered Capital identity` }
    return capital.path
  }
  if (registered.repositories[territory] !== undefined)
    return { unavailable: `territory '${territory}' is not a registered Capital handle` }
  return { unavailable: `territory '${territory}' is not in the local ki registry` }
}

/** A registry note's top-level fields, or `old` when any is on an old form, whose values are then not read. */
const frontmatter = (text: string): Record<string, unknown> | 'old' | undefined => {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/)
  if (!match) return undefined
  try {
    const values = table(parseYaml(match[1]))
    return values && oldFormFields(Object.keys(values)).length ? 'old' : values
  } catch {
    return undefined
  }
}

const isDirectory = (path: string): boolean => existsSync(path) && lstatSync(path).isDirectory()

/** Registry notes inside a registry folder, by name and text: each regular Markdown note directly inside it, bar its page. */
const notes = (directory: string | undefined, held: readonly string[] = [], root = ''): [string, string][] =>
  directory === undefined
    ? []
    : readdirSync(directory, { withFileTypes: true }).flatMap((entry): [string, string][] =>
        // A note the checkout holds is left out by name, never opened.
        entry.isFile() &&
        entry.name.endsWith('.md') &&
        entry.name !== FOLDER_PAGE &&
        !isHeld(held, relative(root, join(directory, entry.name)))
          ? [[entry.name, readFileSync(join(directory, entry.name), 'utf8')]]
          : []
      )

/** Reads one Capital's registry folders, or reports why they are absent. */
const readRegistry = (root: string): RegistryLookup => {
  const held = readHeldPaths(root)
  const projectsDirectory = join(root, PROJECTS_DIRECTORY)
  const themesDirectory = join(root, THEMES_DIRECTORY)
  // A registry folder the Capital holds is not stat'd, listed or opened.
  const projectsHeld = isHeld(held, PROJECTS_DIRECTORY)
  const themesHeld = isHeld(held, THEMES_DIRECTORY)
  const hasProjects = !projectsHeld && isDirectory(projectsDirectory)
  const hasThemes = !themesHeld && isDirectory(themesDirectory)
  if (projectsHeld && themesHeld)
    return { unavailable: 'the capital holds its registry in `held_paths`: held, not evaluated' }
  if (!hasProjects && !hasThemes)
    return { unavailable: `the capital has no ${THEMES_DIRECTORY}/ or ${PROJECTS_DIRECTORY}/ registry` }
  const projects = new Map<string, string | undefined>()
  const themes = new Set<string>()
  const initiatives = new Set<string>()
  const legacy = new Set<string>()
  const unread = new Set<string>()
  for (const [name, text] of notes(hasProjects ? projectsDirectory : undefined, held, root)) {
    const read = frontmatter(text)
    if (read === 'old') {
      unread.add(name.slice(0, -3))
      continue
    }
    // The folder makes a note a Project; no note type is required.
    if (!read) continue
    const slug = read['ki-slug']
    if (typeof slug !== 'string' || !SLUG_RE.test(slug)) continue
    const theme = typeof read['ki-theme'] === 'string' ? read['ki-theme'] : undefined
    const initiative = typeof read['ki-initiative'] === 'string' ? read['ki-initiative'] : undefined
    projects.set(slug, theme ?? initiative)
    if (theme) themes.add(theme)
    if (initiative) {
      initiatives.add(initiative)
      legacy.add("a Project note's `ki-initiative:`; it names an optional `ki-theme:`")
    }
  }
  for (const [name, text] of notes(hasThemes ? themesDirectory : undefined, held, root)) {
    const read = frontmatter(text)
    if (read === 'old') {
      unread.add(name.slice(0, -3))
      continue
    }
    const slug = read?.['ki-slug']
    themes.add(typeof slug === 'string' && SLUG_RE.test(slug) ? slug : name.slice(0, -3))
  }
  return { registry: { root, projects, themes, initiatives, legacy: [...legacy], unread } }
}

/** Resolves the repository's own Capital registry; any unavailable step is reported once by the caller, never as a failure. */
export const loadProjectRegistry = (
  repository: string,
  environment: NodeJS.ProcessEnv = process.env
): RegistryLookup => {
  const root = capitalRoot(repository, environment)
  return typeof root === 'string' ? readRegistry(root) : root
}

/** Resolves the named territory handle through registered Capitals' declared prefixes or prefix-less registry keys. */
export const loadTerritoryRegistry = (
  territory: string,
  environment: NodeJS.ProcessEnv = process.env
): RegistryLookup => {
  const root = territoryRoot(territory, environment)
  return typeof root === 'string' ? readRegistry(root) : root
}

/** Canonical Capital whose territory must use the existing strict area-map enforcement. */
export const ENFORCING_CAPITAL = 'https://github.com/knowledgeislands/ki-principal'

/** Unresolvable Capitals warn; canonical territory_members, never handles or Cairn rosters, determine enforcement. */
export const isEnforcingTerritoryRepository = (
  repository: string,
  environment: NodeJS.ProcessEnv = process.env
): boolean => {
  const identity = repoTable(repository)?.repository
  const root = capitalRoot(repository, environment)
  if (typeof identity !== 'string' || typeof root !== 'string') return false
  const capital = repoTable(root)
  const members = Array.isArray(capital?.territory_members) ? capital.territory_members : []
  return (
    capital?.repository === ENFORCING_CAPITAL && capital.capital === ENFORCING_CAPITAL && members.includes(identity)
  )
}

export type RegistryReference = { readonly territory?: string; readonly slug: string }

const TERRITORY_RE = /^[a-z0-9][a-z0-9._-]*$/

/** Splits `<territory>/<slug>` or a bare `<slug>`; undefined when the value is neither. */
export const parseRegistryReference = (value: string): RegistryReference | undefined => {
  const parts = value.split('/')
  if (parts.length === 1) return SLUG_RE.test(value) ? { slug: value } : undefined
  const [territory, slug] = parts
  return parts.length === 2 && TERRITORY_RE.test(territory) && SLUG_RE.test(slug) ? { territory, slug } : undefined
}
