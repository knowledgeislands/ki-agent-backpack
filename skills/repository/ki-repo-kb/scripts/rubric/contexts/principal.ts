import { existsSync, lstatSync, readdirSync, readFileSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import type { RubricContextOptions, RubricPublicationContext, RubricSession } from '../../shared/rubric.ts'
import { FOLDER_PAGE } from './fields.ts'

/** Working-area folder names a Capital no longer keeps, matched in any case directly in `+/` and `-/`. */
export const RETIRED_FOLDERS = [
  '_acquired',
  '_acquire',
  '_context',
  '_batches',
  '_migration',
  '_trades',
  '_logs',
  '_work'
] as const

const REQUIRED = [
  'Admin/MEMORY.md',
  'Admin/Governance/Charter.md',
  'Admin/Governance/Known Lands.md',
  `Admin/Governance/Conventions/${FOLDER_PAGE}`,
  'Admin/Operations/Processes/Enactment Process.md'
] as const

export type PrincipalContext = {
  readonly rubric: RubricPublicationContext
  /** The base is its territory's Capital: `[skills.ki-repo]` names itself as `capital`. */
  readonly capital: boolean
  readonly missing: readonly string[]
  /** Required folder pages standing in their old form, a same-name folder note. */
  readonly oldPages: readonly { readonly old: string; readonly page: string }[]
  readonly empty: readonly string[]
  /** Folders at the Harbour area's old position: `+/harbour/` or a spelling of `+/_harbour/` that is not lowercase. */
  readonly oldHarbour: readonly string[]
  /** Folders in `+/_harbour/` that are not a lower-case `<YYYY-MM-DD>-<slug>` delivery folder, or that hold a subfolder. */
  readonly badDeliveries: readonly string[]
  /** Idea notes in `+/_harbour/` naming their Project in a plain `project:` field and no `ki-project`. */
  readonly plainProject: readonly string[]
  /** Retired working-area folders standing directly in `+/` or `-/`, as `+/_ACQUIRED/`. */
  readonly retired: readonly string[]
}

/** Folders in `+/` standing where the Harbour area stood before it became `+/_harbour/`, or spelt otherwise. */
const oldHarbour = (root: string): string[] => {
  const inbound = join(root, '+')
  if (!existsSync(inbound) || !lstatSync(inbound).isDirectory()) return []
  return readdirSync(inbound, { withFileTypes: true })
    .filter(
      (entry) =>
        entry.isDirectory() &&
        (entry.name.toLowerCase() === 'harbour' ||
          (entry.name.toLowerCase() === '_harbour' && entry.name !== '_harbour'))
    )
    .map((entry) => `+/${entry.name}/`)
}

const DELIVERY = /^\d{4}-\d{2}-\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*$/

/** Delivery folders in `+/_harbour/` misnamed, or holding a subfolder. Only folder names are read. */
const badDeliveries = (root: string): string[] => {
  const area = join(root, '+', '_harbour')
  if (!existsSync(area) || !lstatSync(area).isDirectory()) return []
  return readdirSync(area, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .flatMap((entry) => {
      if (!DELIVERY.test(entry.name)) return [`+/_harbour/${entry.name}/`]
      return readdirSync(join(area, entry.name), { withFileTypes: true })
        .filter((child) => child.isDirectory())
        .map((child) => `+/_harbour/${entry.name}/${child.name}/`)
    })
    .sort()
}

/** Retired working-area folders directly in `+/` and `-/`, matched in any case. */
const retiredFolders = (root: string): string[] =>
  ['+', '-'].flatMap((direction) => {
    const area = join(root, direction)
    if (!existsSync(area) || !lstatSync(area).isDirectory()) return []
    return readdirSync(area, { withFileTypes: true })
      .filter(
        (entry) => entry.isDirectory() && (RETIRED_FOLDERS as readonly string[]).includes(entry.name.toLowerCase())
      )
      .map((entry) => `${direction}/${entry.name}/`)
      .sort()
  })

/** The Harbour area's idea notes: flat Markdown files in `+/_harbour/`, never its README or folder page. */
const HARBOUR = join('+', '_harbour')
const HARBOUR_PAGES = new Set(['README.md', FOLDER_PAGE])

/**
 * Idea notes in the Harbour area whose front matter names a Project in a plain `project:` field and carries no
 * `ki-project`. Only each note's front matter is read; nothing in the area is moved or written.
 */
const plainProject = (root: string): string[] => {
  const area = join(root, HARBOUR)
  if (!existsSync(area) || !lstatSync(area).isDirectory()) return []
  return readdirSync(area, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.md') && !HARBOUR_PAGES.has(entry.name))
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

const isCapital = (root: string): boolean => {
  const path = join(root, '.ki.toml')
  if (!regular(path)) return false
  try {
    const skills = (Bun.TOML.parse(readFileSync(path, 'utf8')) as { skills?: Record<string, Record<string, unknown>> })
      .skills
    const table = skills?.['ki-repo']
    return typeof table?.capital === 'string' && table.capital === table.repository
  } catch {
    return false
  }
}

export const createPrincipalSession = ({
  repository,
  publication
}: RubricContextOptions): RubricSession<PrincipalContext> => {
  const root = resolve(repository)
  const capital = isCapital(root)
  const absent = REQUIRED.filter((path) => !regular(join(root, path)))
  const oldPage = (page: string): string | undefined => {
    if (basename(page) !== FOLDER_PAGE) return undefined
    const old = join(dirname(page), `${basename(dirname(page))}.md`)
    return regular(join(root, old)) ? old : undefined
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
    empty: REQUIRED.filter((path) => regular(join(root, path)) && !readFileSync(join(root, path), 'utf8').trim()),
    oldHarbour: oldHarbour(root),
    badDeliveries: capital ? badDeliveries(root) : [],
    plainProject: capital ? plainProject(root) : [],
    retired: capital ? retiredFolders(root) : []
  }
  return {
    subjects: [
      { families: ['RUBRIC'], context: () => context },
      { families: ['PRINCIPAL'], context: () => context }
    ],
    proposal: () => ({ writes: [] })
  }
}
