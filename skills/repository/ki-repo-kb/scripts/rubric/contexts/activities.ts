import { existsSync, lstatSync, readdirSync, readFileSync } from 'node:fs'
import { isAbsolute, join, relative, resolve } from 'node:path'
import { readHeldPaths } from '../../shared/held-paths.ts'
import type {
  ConformWrite,
  RubricContextOptions,
  RubricPublicationContext,
  RubricSession
} from '../../shared/rubric.ts'
import { FOLDER_PAGE } from './fields.ts'
import { type HeldGuard, type HeldScope, heldGuard, heldScope, NOT_HELD } from './held.ts'
import { compareNames, exactFile, spelledPath } from './layout.ts'

const DEFAULT_ACTIVITIES_DIRECTORY = 'admin/operations/activities'
const ACTIVITIES_INDEX = FOLDER_PAGE
/** The collection's same-name index note, the old form of its `_index.md`. */
const OLD_ACTIVITIES_INDEX = 'Activities.md'

export type ActivityNote = {
  readonly relative: string
  readonly indexLink: string
  readonly title: string
  readonly frontmatter: Readonly<Record<string, string>> | null
  /** Every top-level frontmatter field, whatever its value, so an old form can be recognised. */
  readonly keys: readonly string[]
  readonly malformedFrontmatter: boolean
  /** The note carries a `ki-housekeeping` profile. */
  readonly recurring: boolean
  /** The `theme` named inside a `housekeeping` profile, which spawned runs inherit. */
  readonly recurringTheme: string | undefined
  /** The legacy `initiative` named inside a `housekeeping` profile. */
  readonly recurringInitiative: string | undefined
}

export type ActivitiesContext = {
  readonly repository: {
    readonly path: string
    readonly available: boolean
  }
  readonly collection: {
    readonly relative: string
    readonly pathSafe: boolean
    readonly available: boolean
    readonly unsafeEntry: boolean
  }
  readonly index: {
    readonly relative: string
    readonly exists: boolean
    readonly content: string
    readonly unsafeEntry: boolean
    /** The collection's old same-name index note, when it stands in place of `_index.md`. */
    readonly oldPage?: string
  }
  readonly configuration: {
    readonly keys: readonly string[]
    readonly housekeepingDeclared: boolean
  }
  readonly notes: readonly ActivityNote[]
  readonly backpack?: {
    readonly path: string
    readonly hasSkill: (name: string) => boolean
  }
  readonly ensureIndex?: () => void
  /** What the repository holds within the collection: a held collection is never opened, and its checks say so. */
  readonly held: HeldScope
}

export type ActivitiesRubricContext = {
  readonly rubric: RubricPublicationContext
  readonly activities: ActivitiesContext
}

const isDirectory = (path: string): boolean =>
  existsSync(path) && !lstatSync(path).isSymbolicLink() && lstatSync(path).isDirectory()

const isFile = (path: string): boolean =>
  existsSync(path) && !lstatSync(path).isSymbolicLink() && lstatSync(path).isFile()

const containedPath = (root: string, path: string): string | undefined => {
  const value = relative(root, path)
  return value && !isAbsolute(value) && value !== '..' && !value.startsWith('../') ? value : undefined
}

const safeDirectory = (root: string, path: string, blocked: HeldGuard): boolean => {
  if (blocked(path)) return false
  const output = relative(root, path)
  if (!output) return isDirectory(root)
  if (isAbsolute(output) || output === '..' || output.startsWith('../')) return false
  let cursor = root
  for (const segment of output.split(/[\\/]/)) {
    cursor = join(cursor, segment)
    if (!isDirectory(cursor)) return false
  }
  return true
}

const housekeepingDeclared = (root: string): boolean => {
  const path = join(root, '.ki.toml')
  if (!isFile(path)) return false
  try {
    const parsed = Bun.TOML.parse(readFileSync(path, 'utf8')) as { skills?: Record<string, unknown> }
    return Boolean(parsed.skills && Object.hasOwn(parsed.skills, 'ki-work'))
  } catch {
    return false
  }
}
const parseFrontmatter = (
  text: string
): {
  value: Readonly<Record<string, string>> | null
  keys: readonly string[]
  malformed: boolean
  recurring: boolean
  recurringTheme?: string
  recurringInitiative?: string
} => {
  if (text.split(/\r?\n/, 1)[0]?.trim() !== '---') return { value: null, keys: [], malformed: false, recurring: false }
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)
  if (!match) return { value: null, keys: [], malformed: true, recurring: false }
  try {
    const parsed = Bun.YAML.parse(match[1] ?? '')
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed))
      return { value: null, keys: [], malformed: true, recurring: false }
    const profile = (parsed as Record<string, unknown>)['ki-housekeeping']
    const profileField = (key: string): string | undefined => {
      const value =
        profile && typeof profile === 'object' && !Array.isArray(profile)
          ? (profile as Record<string, unknown>)[key]
          : undefined
      return typeof value === 'string' && value ? value : undefined
    }
    const fields = Object.fromEntries(
      Object.entries(parsed as Record<string, unknown>).filter(
        (entry): entry is [string, string] => typeof entry[1] === 'string'
      )
    )
    return {
      value: fields,
      keys: Object.keys(parsed),
      malformed: false,
      recurring: Object.hasOwn(parsed, 'ki-housekeeping'),
      recurringTheme: profileField('theme'),
      recurringInitiative: profileField('initiative')
    }
  } catch {
    return { value: null, keys: [], malformed: true, recurring: false }
  }
}

const normaliseIndexTarget = (target: string): string => {
  const relativeTarget = target.trim().replace(/^\.\//, '').split('#', 1)[0]?.replace(/%20/gi, ' ') ?? ''
  return relativeTarget && !relativeTarget.endsWith('.md') ? `${relativeTarget}.md` : relativeTarget
}

export const indexLinkTargets = (text: string): ReadonlySet<string> => {
  const targets = new Set<string>()
  const prose = text.replace(/^```[\s\S]*?^```\s*$/gm, '')
  for (const match of prose.matchAll(/\[[^\]]+\]\((?:<([^>]+)>|([^\s)]+))(?:\s+['"][^)]*['"])?\)/g)) {
    const target = (match[1] ?? match[2] ?? '').trim()
    if (target) targets.add(normaliseIndexTarget(target))
  }
  for (const match of prose.matchAll(/\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|[^\]]*)?\]\]/g)) {
    const target = match[1]?.trim() ?? ''
    if (target) targets.add(normaliseIndexTarget(target))
  }
  return targets
}

/** The collection's Markdown files; a held folder or file is skipped before it is listed, stat-ed or read. */
const walkMarkdown = (directory: string, blocked: HeldGuard, results: string[] = []): string[] => {
  if (blocked(directory) || !isDirectory(directory)) return results
  // Sorted, because directory order differs between file systems and findings must read the same everywhere.
  const entries = readdirSync(directory, { withFileTypes: true }).sort((left, right) =>
    compareNames(left.name, right.name)
  )
  for (const entry of entries) {
    const path = join(directory, entry.name)
    if (blocked(path)) continue
    if (entry.isDirectory()) walkMarkdown(path, blocked, results)
    else if (entry.isFile() && entry.name.endsWith('.md')) results.push(path)
  }
  return results
}

const titleFromNote = (text: string, link: string): string => {
  const body = text.replace(/^---\n[\s\S]*?\n---\n/, '')
  return body.match(/^#\s+(.+)$/m)?.[1]?.trim() ?? link.replace(/\.md$/, '')
}

const configuredString = (configuration: Readonly<Record<string, unknown>>, key: string): string | undefined => {
  const value = configuration[key]
  return typeof value === 'string' && value.trim() ? value.trim() : undefined
}

/** One index line in the house link form: a descriptive link with its destination always in angle brackets. */
const indexEntry = (note: ActivityNote): string => `- [${note.title}](<${note.indexLink}>)`

/** The session of a collection that is held: nothing is opened, no note is read and no draft is proposed. */
const heldSession = (
  root: string,
  activitiesDirectory: string,
  scope: HeldScope,
  publication: RubricContextOptions['publication']
): RubricSession<ActivitiesRubricContext> => {
  const context: ActivitiesRubricContext = {
    rubric: { publication },
    activities: {
      repository: { path: root, available: false },
      collection: { relative: activitiesDirectory, pathSafe: false, available: false, unsafeEntry: false },
      index: { relative: activitiesDirectory, exists: false, content: '', unsafeEntry: false },
      configuration: { keys: [], housekeepingDeclared: false },
      notes: [],
      held: scope
    }
  }
  return {
    subjects: [
      { families: ['RUBRIC'], context: () => context },
      { families: ['ACT'], context: () => context }
    ],
    proposal: () => ({ writes: [] })
  }
}

export const createActivitiesSession = ({
  mode,
  repository,
  configuration,
  publication
}: RubricContextOptions): RubricSession<ActivitiesRubricContext> => {
  const root = resolve(repository)
  // Held paths are declared in the tracked `.ki.toml`, which is never itself held; every read below asks first.
  const held = readHeldPaths(root)
  const blocked = heldGuard(root, held)
  // A wholly held repository is not even probed: nothing but its declaration has been read.
  if (blocked(root)) return heldSession(root, DEFAULT_ACTIVITIES_DIRECTORY, heldScope(held, ['.']), publication)
  const repositoryAvailable = isDirectory(root)
  // The default folder is read where it stands: a base not yet migrated keeps `Admin/Operations/Activities/`.
  const activitiesDirectory =
    configuredString(configuration, 'activities_dir') ??
    spelledPath(root, DEFAULT_ACTIVITIES_DIRECTORY.split('/'), blocked)
  const activitiesPath = resolve(root, activitiesDirectory)
  const activitiesRelative = containedPath(root, activitiesPath)
  // A held collection, configured or default, is decided before its path is stat-ed, listed or read.
  if (blocked(activitiesPath))
    return heldSession(
      root,
      activitiesRelative ?? activitiesDirectory,
      heldScope(held, [activitiesRelative ?? '.']),
      publication
    )
  const scope = activitiesRelative ? heldScope(held, [activitiesRelative]) : NOT_HELD
  // A held index or old index leaves the collection's index checks with nothing to read: the collection is not evaluated.
  if (blocked(join(activitiesPath, ACTIVITIES_INDEX)) || blocked(join(activitiesPath, OLD_ACTIVITIES_INDEX)))
    return heldSession(root, activitiesRelative ?? activitiesDirectory, { ...scope, whole: true }, publication)
  const pathSafe = Boolean(activitiesRelative)
  const collectionEntryExists = existsSync(activitiesPath)
  const activitiesAvailable = repositoryAvailable && pathSafe && safeDirectory(root, activitiesPath, blocked)
  const unsafeCollectionEntry = collectionEntryExists && !activitiesAvailable
  const indexPath = join(activitiesPath, ACTIVITIES_INDEX)
  const oldIndexPath = join(activitiesPath, OLD_ACTIVITIES_INDEX)

  const indexRelative = activitiesRelative
    ? join(activitiesRelative, ACTIVITIES_INDEX)
    : join(activitiesDirectory, ACTIVITIES_INDEX)
  const indexEntryExists = pathSafe && existsSync(indexPath)
  const indexExists = activitiesAvailable && isFile(indexPath)
  const unsafeIndexEntry = indexEntryExists && !indexExists
  const indexContent = indexExists ? readFileSync(indexPath, 'utf8') : ''
  const oldPage =
    activitiesAvailable && !indexEntryExists && isFile(oldIndexPath) ? relative(root, oldIndexPath) : undefined
  const notes = activitiesAvailable
    ? walkMarkdown(activitiesPath, blocked)
        .filter((path) => path !== indexPath && path !== oldIndexPath)
        .map((path): ActivityNote => {
          const text = readFileSync(path, 'utf8')
          const link = relative(activitiesPath, path)
          const frontmatter = parseFrontmatter(text)
          return {
            relative: relative(root, path),
            indexLink: link,
            title: titleFromNote(text, link),
            frontmatter: frontmatter.value,
            keys: frontmatter.keys,
            malformedFrontmatter: frontmatter.malformed,
            recurring: frontmatter.recurring,
            recurringTheme: frontmatter.recurringTheme,
            recurringInitiative: frontmatter.recurringInitiative
          }
        })
    : []
  // `harness` is the key's old name: read when `backpack` is absent, warned by ACT-S-3.
  const backpackPath = configuredString(configuration, 'backpack') ?? configuredString(configuration, 'harness')
  const backpack = backpackPath ? resolve(root, backpackPath) : undefined
  const original = indexExists ? indexContent : undefined
  let indexDraft = original

  const context: ActivitiesRubricContext = {
    rubric: { publication },
    activities: {
      repository: { path: root, available: repositoryAvailable },
      collection: {
        relative: activitiesRelative ?? activitiesDirectory,
        pathSafe,
        available: activitiesAvailable,
        unsafeEntry: unsafeCollectionEntry
      },
      index: {
        relative: indexRelative,
        exists: indexExists,
        content: indexContent,
        unsafeEntry: unsafeIndexEntry,
        ...(oldPage ? { oldPage } : {})
      },
      configuration: { keys: Object.keys(configuration), housekeepingDeclared: housekeepingDeclared(root) },
      notes,
      held: scope,
      ...(backpack
        ? {
            backpack: {
              path: backpack,
              hasSkill: (name: string) =>
                /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name) && exactFile(backpack, `skills/${name}/SKILL.md`, blocked)
            }
          }
        : {}),
      ...(mode === 'conform'
        ? {
            ensureIndex: () => {
              // No folder page is created beside its old same-name note: the one-time migration renames that.
              if (!activitiesAvailable || unsafeIndexEntry || oldPage || notes.length === 0) return
              const content = indexDraft || '# Activities'
              const targets = indexLinkTargets(content)
              const missing = notes.filter((note) => !targets.has(note.indexLink))
              if (missing.length === 0) return
              const prefix = content.trimEnd()
              indexDraft = `${prefix}${prefix === '# Activities' ? '\n\n' : '\n'}${missing.map(indexEntry).join('\n')}\n`
            }
          }
        : {})
    }
  }

  return {
    subjects: [
      { families: ['RUBRIC'], context: () => context },
      { families: ['ACT'], context: () => context }
    ],
    proposal: () => {
      if (indexDraft === undefined || indexDraft === original || !activitiesRelative) return { writes: [] }
      const write: ConformWrite = {
        path: indexRelative,
        content: indexDraft,
        ...(original === undefined ? { create: true } : {})
      }
      return { writes: [write] }
    }
  }
}
