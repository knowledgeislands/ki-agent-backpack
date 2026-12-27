import { existsSync, lstatSync, readdirSync, readFileSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { readHeldPaths } from '../../shared/held-paths.ts'
import type { RubricContextOptions, RubricPublicationContext, RubricSession } from '../../shared/rubric.ts'
import { FOLDER_PAGE } from './fields.ts'
import { type HeldGuard, type HeldScope, heldGuard, heldScope } from './held.ts'
import { compareNames, entryPointForms, oldPageName, spelledPath } from './layout.ts'

/**
 * A folder directly in `+/` or `-/` a Capital no longer keeps: any underscore folder other than the two managed ones,
 * `_harbour` and `_digests` in any spelling of their case, which PRINCIPAL-5 and PRINCIPAL-6 read by case, and
 * `_work` and `_checkpoints`, whose earlier copies NOTE-1c reports; and the old `trades/` area.
 */
export const retiredAreaFolder = (name: string): boolean => {
  const lower = name.toLowerCase()
  if (lower === 'trades') return true
  return name.startsWith('_') && !['_harbour', '_digests'].includes(lower)
}

/** The required entry points under their kebab-case names; each old Title Case name also counts while names migrate. */
const REQUIRED = [
  'admin/MEMORY.md',
  'admin/governance/charter.md',
  'admin/governance/known-lands.md',
  `admin/governance/conventions/${FOLDER_PAGE}`,
  'admin/operations/processes/enactment-process.md'
] as const

export type PrincipalContext = {
  readonly rubric: RubricPublicationContext
  /** The base is its territory's Capital: `[skills.ki-repo]` names itself as `capital`. */
  readonly capital: boolean
  readonly missing: readonly string[]
  /** Required folder pages standing in their old form, a same-name folder note. */
  readonly oldPages: readonly { readonly old: string; readonly page: string }[]
  readonly empty: readonly string[]
  /** Entry points standing under both their kebab-case and their old Title Case names. */
  readonly bothForms: readonly { readonly name: string; readonly old: string }[]
  /** Folders at the Harbour area's old position: `+/harbour/` or a spelling of `+/_harbour/` that is not lowercase. */
  readonly oldHarbour: readonly string[]
  /** Folders in `+/_harbour/` that are not a lower-case `<YYYY-MM-DD>-<slug>` delivery folder, or that hold a subfolder. */
  readonly badDeliveries: readonly string[]
  /** Idea notes in `+/_harbour/` naming their Project in a plain `project:` field and no `ki-project`. */
  readonly plainProject: readonly string[]
  /** Retired working-area folders standing directly in `+/` or `-/`, as `+/_acquired/`. */
  readonly retired: readonly string[]
  /** The session-digest folder spelt other than `-/_digests/`, as `-/_DIGESTS/`. */
  readonly oldDigests: readonly string[]
  /** An `inbox/` folder in `+/_harbour/`, in any case: the Harbour's inbox is its dated delivery folders. */
  readonly inboxFolders: readonly string[]
  /** What the repository holds within what these checks read: held pages and areas are never opened. */
  readonly held: HeldScope
}

/** Folders in `+/` standing where the Harbour area stood before it became `+/_harbour/`, or spelt otherwise. */
const oldHarbour = (root: string, blocked: HeldGuard): string[] => {
  const inbound = join(root, '+')
  if (blocked(inbound) || !existsSync(inbound) || !lstatSync(inbound).isDirectory()) return []
  return readdirSync(inbound, { withFileTypes: true })
    .filter(
      (entry) =>
        entry.isDirectory() &&
        !blocked(join(inbound, entry.name)) &&
        (entry.name.toLowerCase() === 'harbour' ||
          (entry.name.toLowerCase() === '_harbour' && entry.name !== '_harbour'))
    )
    .map((entry) => `+/${entry.name}/`)
    .sort(compareNames)
}

const DELIVERY = /^\d{4}-\d{2}-\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*$/

/** Delivery folders in `+/_harbour/` misnamed, or holding a subfolder. Only folder names are read. */
const badDeliveries = (root: string, blocked: HeldGuard): string[] => {
  const area = join(root, '+', '_harbour')
  if (blocked(area) || !existsSync(area) || !lstatSync(area).isDirectory()) return []
  return readdirSync(area, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !blocked(join(area, entry.name)))
    .flatMap((entry) => {
      if (entry.name.toLowerCase() === 'inbox') return []
      if (!DELIVERY.test(entry.name)) return [`+/_harbour/${entry.name}/`]
      return readdirSync(join(area, entry.name), { withFileTypes: true })
        .filter((child) => child.isDirectory() && !blocked(join(area, entry.name, child.name)))
        .map((child) => `+/_harbour/${entry.name}/${child.name}/`)
    })
    .sort()
}

/** The folders directly in `+/` or `-/` that satisfy a test, as `+/name/`, sorted. */
const areaFolders = (
  root: string,
  direction: '+' | '-',
  test: (name: string) => boolean,
  blocked: HeldGuard
): string[] => {
  const area = join(root, direction)
  if (blocked(area) || !existsSync(area) || !lstatSync(area).isDirectory()) return []
  return readdirSync(area, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && test(entry.name) && !blocked(join(area, entry.name)))
    .map((entry) => `${direction}/${entry.name}/`)
    .sort()
}

/** Retired working-area folders directly in `+/` and `-/`: any other underscore folder, in any case. */
const retiredFolders = (root: string, blocked: HeldGuard): string[] => [
  // Each managed folder belongs to one direction: `_digests` in `+/` and `_harbour` in `-/` stand in the wrong one.
  ...areaFolders(root, '+', (name) => retiredAreaFolder(name) || name.toLowerCase() === '_digests', blocked),
  ...areaFolders(root, '-', (name) => retiredAreaFolder(name) || name.toLowerCase() === '_harbour', blocked)
]

/** `inbox/` folders in the Harbour area, in any case. */
const inboxFolders = (root: string, blocked: HeldGuard): string[] => {
  const area = join(root, '+', '_harbour')
  if (blocked(area) || !existsSync(area) || !lstatSync(area).isDirectory()) return []
  return readdirSync(area, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name.toLowerCase() === 'inbox' && !blocked(join(area, entry.name)))
    .map((entry) => `+/_harbour/${entry.name}/`)
    .sort()
}

/** Idea notes not yet moved out of the Harbour area: flat Markdown files in `+/_harbour/`, never its README or folder page. */
const HARBOUR = join('+', '_harbour')
const HARBOUR_PAGES = new Set(['README.md', FOLDER_PAGE])

/**
 * Idea notes in the Harbour area whose front matter names a Project in a plain `project:` field and carries no
 * `ki-project`. Only each note's front matter is read; nothing in the area is moved or written.
 */
const plainProject = (root: string, blocked: HeldGuard): string[] => {
  const area = join(root, HARBOUR)
  if (blocked(area) || !existsSync(area) || !lstatSync(area).isDirectory()) return []
  return readdirSync(area, { withFileTypes: true })
    .filter(
      (entry) =>
        entry.isFile() &&
        entry.name.endsWith('.md') &&
        !HARBOUR_PAGES.has(entry.name) &&
        !blocked(join(area, entry.name))
    )
    .flatMap((entry) => {
      const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(readFileSync(join(area, entry.name), 'utf8'))
      if (!match) return []
      let values: unknown
      try {
        values = Bun.YAML.parse(match[1] ?? '')
      } catch {
        return []
      }
      if (typeof values !== 'object' || values === null || Array.isArray(values)) return []
      return 'project' in values && !('ki-project' in values) ? [`+/_harbour/${entry.name}`] : []
    })
    .sort()
}

const regular = (path: string): boolean =>
  existsSync(path) && !lstatSync(path).isSymbolicLink() && lstatSync(path).isFile()

/** The base's own `[skills.ki-repo]` table, or undefined when `.ki.toml` is absent, linked or unreadable. */
const repoTable = (root: string): Record<string, unknown> | undefined => {
  const path = join(root, '.ki.toml')
  if (!regular(path)) return undefined
  try {
    const skills = (Bun.TOML.parse(readFileSync(path, 'utf8')) as { skills?: Record<string, Record<string, unknown>> })
      .skills
    return skills?.['ki-repo']
  } catch {
    return undefined
  }
}

const isCapital = (root: string): boolean => {
  const table = repoTable(root)
  return typeof table?.capital === 'string' && table.capital === table.repository
}

/**
 * The territory's Capital when the base names one that is not itself, so it is detectably a member repository; and
 * undefined when it is the Capital or names none, so nothing is assumed of it.
 */
export const memberOfCapital = (root: string): string | undefined => {
  const table = repoTable(root)
  return typeof table?.capital === 'string' && table.capital !== '' && table.capital !== table.repository
    ? table.capital
    : undefined
}

/** The context of a wholly held repository: nothing is read, and no check has anything to say but that. */
const heldContext = (scope: HeldScope, publication: RubricContextOptions['publication']): PrincipalContext => ({
  rubric: { publication },
  capital: false,
  missing: [],
  oldPages: [],
  empty: [],
  bothForms: [],
  oldHarbour: [],
  badDeliveries: [],
  plainProject: [],
  retired: [],
  oldDigests: [],
  inboxFolders: [],
  held: scope
})

export const createPrincipalSession = ({
  repository,
  publication
}: RubricContextOptions): RubricSession<PrincipalContext> => {
  const root = resolve(repository)
  // Held paths are declared in the tracked `.ki.toml`, which is never itself held; every read below asks first.
  const held = readHeldPaths(root)
  const blocked = heldGuard(root, held)
  if (blocked(root)) {
    const context = heldContext(heldScope(held, ['.']), publication)
    return {
      subjects: [
        { families: ['RUBRIC'], context: () => context },
        { families: ['PRINCIPAL'], context: () => context }
      ],
      proposal: () => ({ writes: [] })
    }
  }
  const capital = isCapital(root)
  // Each entry point is read where it stands: a base not yet migrated keeps `Admin/Governance/`, on which ZONE-1,
  // ADMIN-1 and ADMIN-4 warn, and the entry point is no less present for it.
  // Each is present only in its exact case, read from the folder's listing, under its kebab-case name or its old Title
  // Case one: `charter.md` or `Charter.md`, never `CHARTER.md`, though a case-insensitive file system would open it.
  const stands = REQUIRED.map((path) => {
    const segments = path.split('/')
    return `${spelledPath(root, segments.slice(0, -1), blocked)}/${segments.at(-1)}`
  })
  // A required page that is held is never opened, and is neither present nor missing: its checks say it is held.
  const readable = stands.filter((path) => !blocked(join(root, path)))
  const forms = new Map(readable.map((path) => [path, entryPointForms(root, path, blocked)]))
  const formsOf = (path: string): readonly string[] => forms.get(path) ?? []
  const absent = readable.filter((path) => formsOf(path).length === 0)
  const oldPage = (page: string): string | undefined => {
    if (basename(page) !== FOLDER_PAGE) return undefined
    const note = oldPageName(join(root, dirname(page)), blocked)
    return note && !blocked(join(root, dirname(page), note)) && regular(join(root, dirname(page), note))
      ? join(dirname(page), note)
      : undefined
  }
  const oldPages = absent.flatMap((page) => {
    const old = oldPage(page)
    return old ? [{ old, page }] : []
  })
  const context: PrincipalContext = {
    rubric: { publication },
    capital,
    missing: absent.filter((path) => !oldPage(path)),
    oldPages,
    empty: readable.flatMap((path) => formsOf(path).filter((form) => !readFileSync(join(root, form), 'utf8').trim())),
    bothForms: readable.flatMap((path) => {
      const [name, old] = formsOf(path)
      return name && old ? [{ name, old }] : []
    }),
    oldHarbour: oldHarbour(root, blocked),
    badDeliveries: capital ? badDeliveries(root, blocked) : [],
    plainProject: capital ? plainProject(root, blocked) : [],
    retired: capital ? retiredFolders(root, blocked) : [],
    oldDigests: capital
      ? areaFolders(root, '-', (name) => name.toLowerCase() === '_digests' && name !== '_digests', blocked)
      : [],
    inboxFolders: capital ? inboxFolders(root, blocked) : [],
    held: heldScope(held, ['admin', '+', '-'])
  }
  return {
    subjects: [
      { families: ['RUBRIC'], context: () => context },
      { families: ['PRINCIPAL'], context: () => context }
    ],
    proposal: () => ({ writes: [] })
  }
}
