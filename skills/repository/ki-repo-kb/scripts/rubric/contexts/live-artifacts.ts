import { existsSync, lstatSync, readdirSync, readFileSync } from 'node:fs'
import { basename, extname, isAbsolute, join, relative, resolve } from 'node:path'
import { readHeldPaths } from '../../shared/held-paths.ts'
import type {
  AuditOutcome,
  ConformWrite,
  RubricContextOptions,
  RubricPublicationContext,
  RubricSession
} from '../../shared/rubric.ts'
import { FOLDER_PAGE, oldFolderPageMessage, oldFormMessage, oldFormOf } from './fields.ts'
import { type HeldGuard, type HeldScope, heldGuard, heldScope } from './held.ts'
import { compareNames, spelledPath } from './layout.ts'

const INDEX_NOTE = FOLDER_PAGE
/** The collection's same-name index note, the old form of its `_index.md`. */
const OLD_INDEX_NOTE = 'Live Artifacts.md'
const DEFAULT_ARTIFACTS_DIRECTORY = 'admin/operations/live-artifacts'
const DEFAULT_THRESHOLD_HOURS = 24
// The bindings sit in ki-repo-kb's own table since ki-repo-kb-live-artifacts folded in.
const CONFIG_TABLE = 'ki-repo-kb'

type ArtifactSource = {
  relativePath: string
  stem: string
  htmlPath: string
  text: string
  frontmatter: Readonly<Record<string, string>> | null
  /** Every top-level frontmatter field, whatever its value, so an old form can be recognised. */
  keys: readonly string[]
  mtimeMs: number
  htmlMtimeMs: number | null
}

export type LiveArtifactsStructureContext = {
  configuration: readonly AuditOutcome[]
  index: readonly AuditOutcome[]
  publishedSources: readonly AuditOutcome[]
  orphanedRenders: readonly AuditOutcome[]
  freshness: readonly AuditOutcome[]
  ensureIndex?: () => void
  /** What the repository holds within the collection: a held collection is never opened, and its checks say so. */
  held: HeldScope
}

export type LiveArtifactsFrontmatterContext = {
  status: readonly AuditOutcome[]
  renders: readonly AuditOutcome[]
  author: readonly AuditOutcome[]
  ensureRenders?: () => void
  held: HeldScope
}

export type LiveArtifactsRubricContext = {
  rubric: RubricPublicationContext
  structure: LiveArtifactsStructureContext
  frontmatter: LiveArtifactsFrontmatterContext
}

type LiveArtifactsConfiguration = {
  artifactsDirectory: string
  thresholdHours: number
  errors: readonly string[]
}

const isDirectory = (path: string): boolean =>
  existsSync(path) && !lstatSync(path).isSymbolicLink() && lstatSync(path).isDirectory()

const isRegularFile = (path: string): boolean =>
  existsSync(path) && !lstatSync(path).isSymbolicLink() && lstatSync(path).isFile()

const parseFrontmatter = (text: string): { fields: Record<string, string>; keys: string[] } | null => {
  if (text.split(/\r?\n/, 1)[0]?.trim() !== '---') return null
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)
  if (!match) return null
  try {
    const parsed = Bun.YAML.parse(match[1] ?? '')
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null
    return {
      fields: Object.fromEntries(
        Object.entries(parsed as Record<string, unknown>).flatMap(([key, value]) =>
          typeof value === 'string' ? [[key, value]] : value === null ? [[key, '']] : []
        )
      ),
      keys: Object.keys(parsed)
    }
  } catch {
    return null
  }
}

const safeDirectory = (root: string, path: string, blocked: HeldGuard): boolean => {
  if (blocked(path)) return false
  const output = relative(root, path)
  if (isAbsolute(output) || output === '..' || output.startsWith('../')) return false
  let cursor = root
  for (const segment of output.split(/[\\/]/)) {
    if (!segment) continue
    cursor = join(cursor, segment)
    if (!isDirectory(cursor)) return false
  }
  return true
}

const parseConfiguration = (repository: string): LiveArtifactsConfiguration => {
  const path = join(repository, '.ki.toml')
  if (!isRegularFile(path))
    return { artifactsDirectory: DEFAULT_ARTIFACTS_DIRECTORY, thresholdHours: DEFAULT_THRESHOLD_HOURS, errors: [] }
  try {
    const document = Bun.TOML.parse(readFileSync(path, 'utf8')) as Record<string, unknown>
    const skills = document.skills
    const value = skills && typeof skills === 'object' ? (skills as Record<string, unknown>)[CONFIG_TABLE] : undefined
    const table = value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {}
    const configuredDirectory = table.artifacts_dir
    const errors: string[] = []
    const artifactsDirectory =
      typeof configuredDirectory === 'string' &&
      configuredDirectory.length > 0 &&
      !isAbsolute(configuredDirectory) &&
      !configuredDirectory.split(/[\\/]/).includes('..')
        ? configuredDirectory
        : DEFAULT_ARTIFACTS_DIRECTORY
    if (configuredDirectory !== undefined && artifactsDirectory === DEFAULT_ARTIFACTS_DIRECTORY)
      errors.push('artifacts_dir must be a non-empty relative path beneath the base.')
    const configuredThreshold = table.sync_threshold_hours
    const thresholdHours =
      typeof configuredThreshold === 'number' && Number.isFinite(configuredThreshold) && configuredThreshold >= 0
        ? configuredThreshold
        : DEFAULT_THRESHOLD_HOURS
    if (configuredThreshold !== undefined && thresholdHours === DEFAULT_THRESHOLD_HOURS)
      errors.push('sync_threshold_hours must be a finite non-negative number.')
    return { artifactsDirectory, thresholdHours, errors }
  } catch {
    return {
      artifactsDirectory: DEFAULT_ARTIFACTS_DIRECTORY,
      thresholdHours: DEFAULT_THRESHOLD_HOURS,
      errors: ['Cannot parse .ki.toml.']
    }
  }
}

const violationsOrPass = (
  violations: readonly AuditOutcome[],
  pass: string,
  notApplicable?: string
): readonly AuditOutcome[] => {
  if (notApplicable) return [{ status: 'NOT_APPLICABLE', message: notApplicable }]
  return violations.length > 0 ? violations : [{ status: 'PASS', message: pass }]
}

const addRendersDeclaration = (text: string): string => {
  const lines = text.split('\n')
  if (lines[0]?.trim() !== '---') return text
  const closing = lines.findIndex((line, index) => index > 0 && line.trim() === '---')
  if (closing < 0) return text
  lines.splice(closing, 0, 'ki-renders: html')
  return lines.join('\n')
}

/** The session of a collection that is held: nothing is opened, no source is read and no draft is proposed. */
const heldSession = (
  scope: HeldScope,
  publication: RubricContextOptions['publication']
): RubricSession<LiveArtifactsRubricContext> => {
  const none: readonly AuditOutcome[] = []
  const context: LiveArtifactsRubricContext = {
    rubric: { publication },
    structure: {
      configuration: none,
      index: none,
      publishedSources: none,
      orphanedRenders: none,
      freshness: none,
      held: scope
    },
    frontmatter: { status: none, renders: none, author: none, held: scope }
  }
  return {
    subjects: [
      { families: ['RUBRIC'], context: () => context },
      { families: ['LA', 'LA-F'], context: () => context }
    ],
    proposal: () => ({ writes: [] })
  }
}

export const createLiveArtifactsSession = ({
  mode,
  repository,
  publication
}: RubricContextOptions): RubricSession<LiveArtifactsRubricContext> => {
  const root = resolve(repository)
  // Held paths are declared in the tracked `.ki.toml`, which is never itself held; every read below asks first.
  const held = readHeldPaths(root)
  const blocked = heldGuard(root, held)
  // A wholly held repository is not even probed: only its declaration has been read.
  if (blocked(root)) return heldSession(heldScope(held, ['.']), publication)
  const configuration = parseConfiguration(root)
  // The default folder is read where it stands: a base not yet migrated keeps `Admin/Operations/Live Artifacts/`,
  // on which ADMIN-1, ADMIN-4 and ZONE-1 warn.
  if (configuration.artifactsDirectory === DEFAULT_ARTIFACTS_DIRECTORY)
    configuration.artifactsDirectory = spelledPath(root, DEFAULT_ARTIFACTS_DIRECTORY.split('/'), blocked)
  const artifactsDirectory = join(root, configuration.artifactsDirectory)
  const indexPath = join(artifactsDirectory, INDEX_NOTE)
  const oldIndexPath = join(artifactsDirectory, OLD_INDEX_NOTE)
  // A held collection, or a held folder page, is decided before anything in it is stat-ed, listed or read.
  const scope = heldScope(held, [relative(root, artifactsDirectory) || '.'])
  if (blocked(artifactsDirectory) || blocked(indexPath) || blocked(oldIndexPath))
    return heldSession({ ...scope, whole: true }, publication)
  const directoryExists = safeDirectory(root, artifactsDirectory, blocked)
  const indexRelativePath = relative(root, indexPath)
  const indexSafe = !existsSync(indexPath) || isRegularFile(indexPath)
  const indexText = isRegularFile(indexPath) ? readFileSync(indexPath, 'utf8') : null
  const oldIndex = !existsSync(indexPath) && isRegularFile(oldIndexPath) ? relative(root, oldIndexPath) : undefined
  // A source and its render are a pair: where either is held, neither is read, so the other is not judged orphaned or
  // unpublished on the strength of a file that was never looked at.
  const pairHeld = (name: string): boolean =>
    blocked(join(artifactsDirectory, name)) ||
    blocked(join(artifactsDirectory, `${basename(name, extname(name))}.md`)) ||
    blocked(join(artifactsDirectory, `${basename(name, extname(name))}.html`))
  const names = directoryExists
    ? // Sorted, because directory order differs between file systems and findings must read the same everywhere.
      readdirSync(artifactsDirectory, { withFileTypes: true })
        .filter((entry) => !pairHeld(entry.name))
        .sort((left, right) => compareNames(left.name, right.name))
    : []
  const sources: ArtifactSource[] = names
    .filter(
      (entry) =>
        entry.isFile() && extname(entry.name) === '.md' && entry.name !== INDEX_NOTE && entry.name !== OLD_INDEX_NOTE
    )
    .map((entry) => {
      const path = join(artifactsDirectory, entry.name)
      const text = readFileSync(path, 'utf8')
      const htmlPath = join(artifactsDirectory, `${basename(path, '.md')}.html`)
      const frontmatter = parseFrontmatter(text)
      return {
        relativePath: relative(root, path),
        stem: basename(path, '.md'),
        htmlPath,
        text,
        frontmatter: frontmatter?.fields ?? null,
        keys: frontmatter?.keys ?? [],
        mtimeMs: lstatSync(path).mtimeMs,
        htmlMtimeMs: isRegularFile(htmlPath) ? lstatSync(htmlPath).mtimeMs : null
      }
    })
    .sort((left, right) => compareNames(left.relativePath, right.relativePath))
  const htmlPaths = new Set(
    names
      .filter((entry) => entry.isFile() && extname(entry.name) === '.html')
      .map((entry) => join(artifactsDirectory, entry.name))
  )
  const absent = !directoryExists
  const noSources = directoryExists && sources.length === 0
  const unavailable = absent
    ? `The live artifacts directory ${configuration.artifactsDirectory}/ is absent.`
    : noSources
      ? 'No artifact sources exist.'
      : undefined
  const configurationEvidence: AuditOutcome[] = configuration.errors.length
    ? configuration.errors.map((message) => ({ status: 'VIOLATION', message, subject: '.ki.toml' }))
    : [
        {
          status: 'PASS',
          message: 'Live artifact configuration is parseable and locally safe.',
          subject: '.ki.toml'
        }
      ]
  const missingIndexSources =
    indexText === null
      ? []
      : sources.filter(
          (source) => !indexText.includes(basename(source.relativePath)) && !indexText.includes(source.stem)
        )
  /** The one warning an artifact field standing only in its old form earns; its value is never read. */
  const oldForm = (source: ArtifactSource, field: string): AuditOutcome | undefined => {
    const old = oldFormOf(source.keys, field)
    return old ? { status: 'VIOLATION', message: oldFormMessage(old, field), subject: source.relativePath } : undefined
  }
  const missingRenders = sources.filter(
    (source) =>
      source.frontmatter !== null && !source.keys.includes('ki-renders') && !oldFormOf(source.keys, 'ki-renders')
  )
  const originals = new Map<string, string | null>([
    [indexRelativePath, indexText],
    ...sources.map((source): [string, string] => [source.relativePath, source.text])
  ])
  const drafts = new Map(originals)

  const index: AuditOutcome[] =
    unavailable === undefined
      ? indexText === null
        ? oldIndex
          ? [{ status: 'VIOLATION', message: oldFolderPageMessage(oldIndex, indexRelativePath), subject: oldIndex }]
          : [{ status: 'VIOLATION', message: 'The live artifacts folder page is absent.', subject: indexRelativePath }]
        : missingIndexSources.length > 0
          ? [
              {
                status: 'INFO',
                message: `The index omits ${missingIndexSources.map((source) => source.stem).join(', ')}.`,
                subject: indexRelativePath
              }
            ]
          : [
              {
                status: 'PASS',
                message: `The live artifacts folder page is present for ${sources.length} source(s).`,
                subject: indexRelativePath
              }
            ]
      : [{ status: 'NOT_APPLICABLE', message: unavailable }]
  const publishedSources = violationsOrPass(
    sources
      .filter((source) => !htmlPaths.has(source.htmlPath))
      .map((source) => ({
        status: 'VIOLATION' as const,
        message: 'No matching .html render exists; the artifact is unpublished.',
        subject: source.relativePath
      })),
    'Every artifact source has an HTML render.',
    unavailable
  )
  const orphanedRenders = violationsOrPass(
    [...htmlPaths]
      .filter((path) => !sources.some((source) => source.htmlPath === path))
      .map((path) => ({
        status: 'VIOLATION' as const,
        message: 'The .html render has no matching .md source.',
        subject: relative(root, path)
      })),
    'No orphaned HTML renders exist.',
    absent ? unavailable : undefined
  )
  const freshness = violationsOrPass(
    sources.flatMap((source) => {
      if (source.htmlMtimeMs === null) return []
      const difference = (source.mtimeMs - source.htmlMtimeMs) / (1000 * 60 * 60)
      return difference > configuration.thresholdHours
        ? [
            {
              status: 'VIOLATION' as const,
              message: `.html is ${Math.round(difference)}h behind .md (threshold: ${configuration.thresholdHours}h).`,
              subject: source.relativePath
            }
          ]
        : []
    }),
    'Every rendered pair is within the freshness threshold.',
    unavailable
  )
  const status = violationsOrPass(
    sources.flatMap((source): AuditOutcome[] => {
      const value = source.frontmatter?.['ki-status']
      if (!value)
        return [
          oldForm(source, 'ki-status') ?? {
            status: 'VIOLATION',
            message: "The required frontmatter field 'ki-status' is absent.",
            subject: source.relativePath
          }
        ]
      return ['active', 'archived'].includes(value)
        ? []
        : [
            {
              status: 'VIOLATION' as const,
              message: `ki-status '${value}' is not one of active / archived.`,
              subject: source.relativePath
            }
          ]
    }),
    'Every artifact source has a valid status.',
    unavailable
  )
  const renders = violationsOrPass(
    sources
      .filter(
        (source) =>
          !source.frontmatter?.['ki-renders']
            ?.split(',')
            .map((value) => value.trim())
            .includes('html')
      )
      .map(
        (source): AuditOutcome =>
          oldForm(source, 'ki-renders') ?? {
            status: 'VIOLATION',
            message: "The required frontmatter field 'ki-renders' does not include html.",
            subject: source.relativePath
          }
      ),
    'Every frontmatter block declares an HTML render.',
    unavailable
  )
  const author = violationsOrPass(
    sources
      .filter((source) => !source.frontmatter?.['ki-author'])
      .map(
        (source): AuditOutcome =>
          oldForm(source, 'ki-author') ?? {
            status: 'VIOLATION',
            message: "The required frontmatter field 'ki-author' is absent.",
            subject: source.relativePath
          }
      ),
    'Every artifact source declares its owner.',
    unavailable
  )

  const mutable = mode === 'conform'
  const context: LiveArtifactsRubricContext = {
    rubric: { publication },
    structure: {
      configuration: configurationEvidence,
      index,
      publishedSources,
      orphanedRenders,
      freshness,
      held: scope,
      // No folder page is created beside its old same-name note: the one-time migration renames that.
      ...(mutable &&
      configuration.errors.length === 0 &&
      directoryExists &&
      sources.length > 0 &&
      indexSafe &&
      !oldIndex
        ? {
            ensureIndex: () => {
              const entry = (source: ArtifactSource): string =>
                `- [${source.stem}](${basename(source.relativePath)}) — _(description — see manual TODO)_`
              const current = drafts.get(indexRelativePath)
              if (current === null) {
                drafts.set(
                  indexRelativePath,
                  `# Live Artifacts\n\nOperational documents reflecting the current state of the island. Each row is a \`.md\`/\`.html\` pair.\n\n${sources.map(entry).join('\n')}\n`
                )
                return
              }
              if (current === undefined) return
              const missing = sources.filter(
                (source) => !current.includes(basename(source.relativePath)) && !current.includes(source.stem)
              )
              if (missing.length > 0)
                drafts.set(indexRelativePath, `${current.replace(/\n*$/, '\n')}${missing.map(entry).join('\n')}\n`)
            }
          }
        : {})
    },
    frontmatter: {
      status,
      renders,
      author,
      held: scope,
      ...(mutable && missingRenders.length > 0
        ? {
            ensureRenders: () => {
              for (const source of missingRenders) drafts.set(source.relativePath, addRendersDeclaration(source.text))
            }
          }
        : {})
    }
  }

  return {
    subjects: [
      { families: ['RUBRIC'], context: () => context },
      { families: ['LA', 'LA-F'], context: () => context }
    ],
    proposal: () => {
      const writes: ConformWrite[] = []
      for (const [path, content] of drafts) {
        const original = originals.get(path)
        if (content === null || content === original) continue
        writes.push({ path, content, ...(original === null ? { create: true } : {}) })
      }
      return { writes }
    }
  }
}
