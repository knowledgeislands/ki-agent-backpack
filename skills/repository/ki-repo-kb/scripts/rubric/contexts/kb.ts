import { execFileSync } from 'node:child_process'
import {
  accessSync,
  constants,
  existsSync,
  lstatSync,
  readdirSync,
  readFileSync,
  realpathSync,
  statSync
} from 'node:fs'
import { basename, dirname, isAbsolute, join, relative, resolve } from 'node:path'
import { ambiguousWikilinkTargets, unresolvedInternalLinks } from '../../internal/internal-links.ts'
import { classifySourceMirror } from '../../internal/source-mirrors.ts'
import { readHeldPaths } from '../../shared/held-paths.ts'
import type {
  AuditOutcome,
  ConformProposal,
  RubricContextOptions,
  RubricOutcomes,
  RubricPublicationContext,
  RubricSession
} from '../../shared/rubric.ts'
import { namesOldFormFormat, typedDocument } from '../../shared/typed-document.ts'
import { type ActivitiesContext, createActivitiesSession } from './activities.ts'
import { type EnactmentRubricContext, enactmentEvidence } from './enactment.ts'
import { FOLDER_PAGE, isOldField, oldFolderPageMessage, oldFormOf, oldFormsOf } from './fields.ts'
import { type HeldGuard, type HeldScope, heldGuard, heldOutcomes, heldScope, NOT_HELD } from './held.ts'
import {
  ADMIN_FIXED,
  ADMIN_FOLDERS,
  absentEntryPointMessage,
  bothFormsMessage,
  entryPointForms as entryPointFormsOnDisk,
  exactFile as exactFileOnDisk,
  OLD_ZONE_NAMES,
  oldPageName,
  sameFolder,
  spelledChild as spelledChildOnDisk,
  spelledPath as spelledPathOnDisk,
  ZONES
} from './layout.ts'
import { createLiveArtifactsSession, type LiveArtifactsRubricContext } from './live-artifacts.ts'
import { createPrincipalSession, memberOfCapital, type PrincipalContext, retiredAreaFolder } from './principal.ts'
import { parseStrictYaml } from './strict-yaml.ts'

export { ZONES }
export const WORKING_AREAS = ['+', '-'] as const
/** The management folder every repository shares, and the only folders it holds. */
const DOCS = 'docs'
const DOCS_FOLDERS: ReadonlySet<string> = new Set(['design', 'diagrams', 'guides', 'ideas', 'specs', 'roadmap'])
/**
 * A folder is a knowledge graph when it carries this root definition beside its `_index.md`, wherever it sits and
 * whatever it is called; the graph is checked under `ki-knowledge-graph`, and no other check here reads inside it.
 */
const GRAPH_ROOT = '_graph.md'
/** The standard files a Knowledge Base keeps at its root, beside every hidden file, which a tool reads from there. */
const ROOT_FILES: ReadonlySet<string> = new Set([
  'README.md',
  'AGENTS.md',
  'CLAUDE.md',
  'ROADMAP.md',
  'LICENSE',
  'LICENSE.md'
])
/** The engineering toolchain's root files, allowed only where the base declares `ki-engineering`. */
const TOOLCHAIN_FILES =
  /^(?:package\.json|bun\.lockb?|bunfig\.toml|biome\.jsonc?|tsconfig(?:\.[\w-]+)?\.json|tsconfig\.tsbuildinfo|knip\.(?:ts|json)|mise\.toml|commitlint\.config\.ts)$/
/** The retired `Streams/` zone, warned on where it stands. */
const OLD_STREAMS = 'Streams'
const CONFIG = '.ki.toml'
const CONFIG_TABLE = 'ki-repo-kb'
// The bindings of the folded satellites: the Activity collection and its backpack,
// harness being backpack's old name that ACT-S-3 warns on, the Live Artifacts collection, and the process note.
const FOLDED_KEYS = ['activities_dir', 'backpack', 'harness', 'artifacts_dir', 'sync_threshold_hours', 'process_note']
const WORK_PACKAGE_FILES: ReadonlySet<string> = new Set([
  '_index.md',
  'work.md',
  'state.md',
  'discussions.md',
  'queries.md',
  'messages.md',
  'decisions.md'
])
export const digestReadme = {
  path: '-/_digests/README.md',
  content:
    '# Session digests\n\nThis directory holds temporary session digests while `ki-repo-kb` is declared. Digests are produced outputs awaiting extraction or routing; delete a digest after its useful content reaches the proper owner. This README remains as the capability boundary.\n'
} as const

/** Code-unit order, the same on every file system and under every locale. */
const compareNames = (left: string, right: string): number => (left < right ? -1 : left > right ? 1 : 0)

/**
 * The session-digest folder's name in the outbound zone: `_digests`, or the spelling a base not yet renamed keeps, as
 * `_DIGESTS`, so a case-sensitive file system reads the same folder a case-insensitive one does. `ki-repo`'s FOLDER-1
 * warns on that spelling; conform renames nothing.
 */
const digestFolderName = (outbound: string, blocked: HeldGuard): string => {
  if (blocked(outbound)) return '_digests'
  let names: string[]
  try {
    // Sorted, so that where several spellings stand, the same one is chosen on every file system.
    names = readdirSync(outbound).sort(compareNames)
  } catch {
    return '_digests'
  }
  if (names.includes('_digests')) return '_digests'
  return names.find((name) => name.toLowerCase() === '_digests') ?? '_digests'
}

/** A session digest's name: an ISO 8601 basic UTC timestamp, then its topic in lowercase kebab-case. */
const DIGEST_NAME = /^\d{8}T\d{6}Z-[a-z0-9]+(?:-[a-z0-9]+)*\.md$/u
/**
 * The old form, an extended-date timestamp and a space before a Title Case topic, which counts while names migrate
 * under the tolerance window of the knowledge-base standard's naming table: it has no date, and closes when `ki-repo`'s FOLDER-2, which fails on
 * this form, passes in every territory, when a later change drops it here.
 */
const OLD_DIGEST_NAME = /^\d{4}-\d{2}-\d{2}T\d{6}Z [A-Z0-9][^/]*\.md$/u

/** Which form a session digest's file name takes, read in its exact case, or undefined for neither. */
export const digestNameForm = (name: string): 'kebab' | 'old' | undefined =>
  DIGEST_NAME.test(name) ? 'kebab' : OLD_DIGEST_NAME.test(name) ? 'old' : undefined

/** A line that audits, conforms, repairs or rewrites: none belongs at commit time; the full audit runs in CI. */
const heavy = (line: string): boolean =>
  /\bki repo (?:audit|conform|repair)\b|(?:^|\s)--(?:fix|write)(?=\s|$)|\bquiet_audit\b/.test(line)

/**
 * A file inside a retired working-area folder directly in `+/` or `-/`, in any case, or in the old `trades/` area:
 * PRINCIPAL-5, or `ki-repo`'s WORK-2, warns on the folder, and no note check reads what it holds. `+/_WORK/` stays
 * read, since NOTE-1c reports its earlier work-package copies as out of place.
 */
const retiredAreaFile = (relativePath: string, inbound: string, outbound: string): boolean => {
  const [zone, folder, ...rest] = relativePath.split('/')
  if ((zone !== inbound && zone !== outbound) || !folder || rest.length === 0) return false
  const name = folder.toLowerCase()
  return name === 'trades' || (name !== '_work' && name !== '_checkpoints' && retiredAreaFolder(folder))
}

const delegatedNoteTypeRecord = (relativePath: string, inbound: string): boolean => {
  // The roadmap's records and a Capital's Project registry are `ki-work-roadmap`'s and `ki-work`'s, and so are a
  // Capital's ideas, which the folder makes ideas without any note type.
  if (relativePath.startsWith(`${DOCS}/roadmap/`) || relativePath.startsWith(`${DOCS}/ideas/`)) return true

  const segments = relativePath.split('/')
  return (
    segments[0] === inbound &&
    segments[1] === '_CHECKPOINTS' &&
    segments.length === 3 &&
    Boolean(segments[2]?.endsWith('.md'))
  )
}

// A package file under `+/_WORK/<id>/` is an earlier copy, out of place: a work package lives
// in the Cairn store.
const earlierPackageFile = (relativePath: string, inbound: string): boolean => {
  const segments = relativePath.split('/')
  return (
    segments[0] === inbound &&
    segments[1] === '_WORK' &&
    segments.length === 4 &&
    WORK_PACKAGE_FILES.has(segments[3] ?? '')
  )
}

type KiKbConfig = {
  strictLinkResolution: boolean
  invalidStrictLinkResolution: boolean
  keys: Record<string, string>
  zones: Record<string, string>
  templates: Record<string, string>
  requiredFrontmatter: string[]
  preflight: string[]
  processNote?: string
  /** The Activity and Live Artifact collections, whose own checks warn on their folder pages. */
  activitiesDir?: string
  artifactsDir?: string
}
export type KbEvidenceFinding = {
  level: 'FAIL' | 'WARN' | 'INFO' | 'NOT_APPLICABLE' | 'PASS'
  code: string
  message: string
  subject?: string
}

const isDirectoryOnDisk = (path: string): boolean =>
  existsSync(path) && !lstatSync(path).isSymbolicLink() && lstatSync(path).isDirectory()
const isReadableDirectoryOnDisk = (path: string): boolean => {
  try {
    accessSync(path, constants.R_OK)
    return statSync(path).isDirectory()
  } catch {
    return false
  }
}
const isFileOnDisk = (path: string): boolean =>
  existsSync(path) && !lstatSync(path).isSymbolicLink() && lstatSync(path).isFile()
/** A folder carrying `_graph.md` in exact case, read from its entries so a case-insensitive file system agrees with Git. */
const isGraphFolderOnDisk = (path: string): boolean => {
  try {
    return readdirSync(path).includes(GRAPH_ROOT) && isFileOnDisk(join(path, GRAPH_ROOT))
  } catch {
    return false
  }
}
/** The base's graph folders, as paths relative to it; a graph's own subfolders belong to it and are not listed. */
const graphFolders = (root: string, blocked: HeldGuard, folder = ''): string[] => {
  const found: string[] = []
  if (blocked(join(root, folder))) return found
  // Code-unit order, not locale order, so the graph folders list the same under every locale.
  const entries = readdirSync(join(root, folder), { withFileTypes: true }).sort((left, right) =>
    compareNames(left.name, right.name)
  )
  for (const entry of entries) {
    if (!entry.isDirectory() || entry.name.startsWith('.') || entry.name === 'node_modules') continue
    if (!folder && (entry.name === OLD_STREAMS || entry.name === 'tmp')) continue
    const path = folder ? `${folder}/${entry.name}` : entry.name
    if (heldFolder(blocked, join(root, path))) continue
    if (isGraphFolderOnDisk(join(root, path))) found.push(path)
    else found.push(...graphFolders(root, blocked, path))
  }
  return found
}
/** A folder is held when it, or the `_graph.md` that would make it a graph, is: neither is opened or walked. */
const heldFolder = (blocked: HeldGuard, path: string): boolean => blocked(path) || blocked(join(path, GRAPH_ROOT))
const isPresentOnDisk = (path: string): boolean => {
  try {
    lstatSync(path)
    return true
  } catch {
    return false
  }
}
/** A folder's page, `_index.md`; a same-name folder note standing in its place is its old form and warns. */
const folderPage = (
  root: string,
  folder: string,
  label: string,
  blocked: HeldGuard
): { level: 'PASS' | 'WARN'; message: string; subject: string } | undefined => {
  const page = `${folder}/${FOLDER_PAGE}`
  // A held folder page is not looked for, and its absence is not reported.
  if (blocked(join(root, folder)) || blocked(join(root, page))) return undefined
  if (isFileOnDisk(join(root, page)))
    return { level: 'PASS', message: `${label} folder page is present.`, subject: page }
  const note = oldPageName(join(root, folder), blocked)
  const old = `${folder}/${note ?? `${basename(folder)}.md`}`
  return note && !blocked(join(root, old)) && isFileOnDisk(join(root, old))
    ? { level: 'WARN', message: `${oldFolderPageMessage(old, page)}.`, subject: old }
    : { level: 'WARN', message: `${label} folder page is missing.`, subject: page }
}

/** A same-name folder note, `<Folder>/<Folder>.md`, the old form of the folder's `_index.md`. */
const sameNameFolderNote = (path: string): boolean => {
  const parent = basename(dirname(path))
  return parent !== '.' && basename(path).toLowerCase().replaceAll(' ', '-') === `${parent.toLowerCase()}.md`
}

const sample = (values: readonly string[], maximum = 10): string =>
  `${values.slice(0, maximum).join('; ')}${values.length > maximum ? `; …+${values.length - maximum} more` : ''}`

const parseConfig = (
  text: string
): {
  value: KiKbConfig | null
  malformed: boolean
  sourcesDeclared?: boolean
  sharedDeclared?: boolean
  engineeringDeclared?: boolean
} => {
  try {
    const document = (Bun.TOML.parse(text) ?? {}) as Record<string, unknown>
    const storeRoles = (document.skills as Record<string, Record<string, unknown>> | undefined)?.['ki-repo']
      ?.store_roles
    const sourcesDeclared = Array.isArray(storeRoles) && storeRoles.includes('sources')
    const sharedDeclared = Array.isArray(storeRoles) && storeRoles.includes('shared')
    const engineeringDeclared = Boolean((document.skills as Record<string, unknown> | undefined)?.['ki-engineering'])
    const table = (document.skills as Record<string, unknown> | undefined)?.[CONFIG_TABLE]
    if (!table || typeof table !== 'object' || Array.isArray(table))
      return { value: null, malformed: false, sourcesDeclared, sharedDeclared, engineeringDeclared }
    const record = table as Record<string, unknown>
    const zones =
      record.zones && typeof record.zones === 'object' && !Array.isArray(record.zones)
        ? Object.fromEntries<string>(
            Object.entries(record.zones as Record<string, unknown>).filter(
              (entry): entry is [string, string] => typeof entry[1] === 'string'
            )
          )
        : {}
    const templates =
      record.templates && typeof record.templates === 'object' && !Array.isArray(record.templates)
        ? Object.fromEntries<string>(
            Object.entries(record.templates as Record<string, unknown>).filter(
              (entry): entry is [string, string] => typeof entry[1] === 'string'
            )
          )
        : {}
    return {
      value: {
        strictLinkResolution: record.strict_link_resolution === true,
        ...(typeof record.activities_dir === 'string' ? { activitiesDir: record.activities_dir } : {}),
        ...(typeof record.artifacts_dir === 'string' ? { artifactsDir: record.artifacts_dir } : {}),
        invalidStrictLinkResolution:
          record.strict_link_resolution !== undefined && typeof record.strict_link_resolution !== 'boolean',
        keys: Object.fromEntries<string>(
          Object.entries(record)
            .filter(
              ([key]) =>
                ![
                  'zones',
                  'templates',
                  'required_frontmatter',
                  'preflight',
                  'strict_link_resolution',
                  ...FOLDED_KEYS
                ].includes(key)
            )
            .map(([key, value]) => [key, String(value)] as const)
        ),
        zones,
        templates,
        ...(typeof record.process_note === 'string' ? { processNote: record.process_note } : {}),
        requiredFrontmatter: Array.isArray(record.required_frontmatter)
          ? record.required_frontmatter.filter((value): value is string => typeof value === 'string')
          : [],
        preflight: Array.isArray(record.preflight)
          ? record.preflight.filter((value): value is string => typeof value === 'string')
          : []
      },
      malformed: false,
      sourcesDeclared,
      sharedDeclared,
      engineeringDeclared
    }
  } catch {
    return { value: null, malformed: true }
  }
}

/** A regular file beneath the base, reached without following a symbolic link. */
const containedRegularFile = (root: string, path: string, blocked: HeldGuard): boolean => {
  const output = relative(root, resolve(root, path))
  if (!output || isAbsolute(output) || output === '..' || output.startsWith('../')) return false
  if (blocked(resolve(root, path))) return false
  let cursor = root
  for (const segment of output.split(/[\\/]/)) {
    if (!segment) continue
    cursor = join(cursor, segment)
    if (!existsSync(cursor) || lstatSync(cursor).isSymbolicLink()) return false
  }
  return lstatSync(cursor).isFile()
}

/**
 * Where a host declares the `shared` store role, the base-relative zone folders under which a link out of the base
 * leads into its shared store, and the links found there, which the walk follows, read only.
 */
type SharedWalk = { readonly root: string; readonly zones: readonly string[]; readonly links: string[] }

/** A folder at or beneath a zone whose symbolic link resolves to a directory outside the base. */
const sharedLink = (walk: SharedWalk, path: string): boolean => {
  const output = relative(walk.root, path).split(/[\\/]/).join('/')
  if (!walk.zones.some((zone) => output === zone || output.startsWith(`${zone}/`))) return false
  try {
    const target = relative(realpathSync(walk.root), realpathSync(path))
    return (isAbsolute(target) || target === '..' || target.startsWith('../')) && statSync(path).isDirectory()
  } catch {
    return false
  }
}

/**
 * The base's Markdown files, passing over every graph folder, a folder carrying `_graph.md` at any depth, which no
 * check here reads, and an old `Streams/`, on which ZONE-1 alone warns. Symbolic links are passed over, except a declared shared
 * store's links in the zones, which are recorded and walked; nothing beneath them is followed further.
 */
const markdownFiles = (
  directory: string,
  blocked: HeldGuard,
  files: string[] = [],
  top = true,
  shared?: SharedWalk
): string[] => {
  if (blocked(directory)) return files
  // Sorted, because directory order differs between file systems and every finding built from this walk must read the
  // same everywhere.
  const entries = readdirSync(directory, { withFileTypes: true }).sort((left, right) =>
    compareNames(left.name, right.name)
  )
  for (const entry of entries) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules') continue
    if (top && entry.name === OLD_STREAMS) continue
    const path = join(directory, entry.name)
    // A held file, folder or graph root is skipped before it is stat-ed, listed or read.
    if (heldFolder(blocked, path)) continue
    if (entry.isDirectory() && isGraphFolderOnDisk(path)) continue
    if (entry.isDirectory()) markdownFiles(path, blocked, files, false, shared)
    else if (entry.name.endsWith('.md') && entry.isFile()) files.push(path)
    else if (shared && entry.isSymbolicLink() && sharedLink(shared, path)) {
      shared.links.push(relative(shared.root, path).split(/[\\/]/).join('/'))
      markdownFiles(path, blocked, files, false)
    }
  }
  return files
}

/**
 * One warning per rule for the findings in a shared store: its count, then each note on a line beneath, sorted by path
 * in code-unit order, so the message does not depend on the order the walk or the checks met the notes in.
 */
const sharedSummary = (lead: string, entries: readonly string[]): string => {
  const notes = new Map<string, string[]>()
  for (const entry of entries) {
    const [note = entry, detail] = entry.split(/: (.*)/s)
    notes.set(note, [...(notes.get(note) ?? []), ...(detail ? [detail] : [])])
  }
  return `In the shared store, read only, ${lead}: ${notes.size}.\n${[...notes]
    .sort(([left], [right]) => compareNames(left, right))
    .map(([note, details]) => `${note}${details.length ? `: ${details.join('; ')}` : ''}`)
    .join('\n')}`
}

/**
 * The base's content, tracked or untracked but not ignored, as `git ls-files` lists it; undefined outside a Git
 * checkout, where the folders on disk stand in for it.
 */
const gitTree = (root: string, held: readonly string[], blocked: HeldGuard): readonly string[] | undefined => {
  try {
    // Git lists the working tree for untracked files, so each held entry is excluded from the walk by pathspec, and the
    // output is filtered again: a held path is neither listed nor read.
    const exclusions = held.map((entry) => `:(exclude,icase)${entry}`)
    return execFileSync(
      'git',
      ['-C', root, 'ls-files', '--cached', '--others', '--exclude-standard', '-z', '--', '.', ...exclusions],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }
    )
      .split('\0')
      .filter((path) => path !== '' && !blocked(join(root, path)))
  } catch {
    return undefined
  }
}

/** The names directly in a folder of the base, each marked when it is a folder. */
const childrenOf = (
  root: string,
  tree: readonly string[] | undefined,
  folder: string,
  blocked: HeldGuard
): { name: string; folder: boolean }[] => {
  if (tree) {
    const prefix = folder ? `${folder}/` : ''
    const children = new Map<string, boolean>()
    for (const path of tree) {
      if (!path.startsWith(prefix)) continue
      const [name, ...rest] = path.slice(prefix.length).split('/')
      if (name) children.set(name, (children.get(name) ?? false) || rest.length > 0)
    }
    return [...children]
      .map(([name, isFolder]) => ({ name, folder: isFolder }))
      .sort((left, right) => compareNames(left.name, right.name))
  }
  const directory = join(root, folder)
  if (blocked(directory) || !isReadableDirectoryOnDisk(directory)) return []
  // Sorted, because directory order differs between file systems and findings must read the same everywhere.
  return readdirSync(directory, { withFileTypes: true })
    .filter((entry) => !blocked(join(directory, entry.name)))
    .map((entry) => ({
      name: entry.name,
      folder: isReadableDirectoryOnDisk(join(directory, entry.name))
    }))
    .sort((left, right) => compareNames(left.name, right.name))
}

const frontmatter = (
  text: string
): {
  keys: string[]
  terminated: boolean
  valid: boolean
  noteType: string | null
  fields?: Record<string, unknown>
  body?: string
  raw?: string
} | null => {
  const lines = text.split(/\r?\n/)
  if (lines[0]?.trim() !== '---') return null
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)
  if (!match) return { keys: [], terminated: false, valid: false, noteType: null }
  try {
    const parsed = parseStrictYaml(match[1] ?? '')
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed))
      return { keys: [], terminated: true, valid: false, noteType: null }
    const fields = parsed as Record<string, unknown>
    return {
      keys: Object.keys(fields),
      terminated: true,
      valid: true,
      noteType: typeof fields['ki-note-type'] === 'string' ? fields['ki-note-type'] : null,
      fields,
      body: text.slice(match[0].length),
      raw: match[1]
    }
  } catch {
    return { keys: [], terminated: true, valid: false, noteType: null }
  }
}

/**
 * Every folder named `templates`, in any case, outside the working areas, `docs/`, hidden folders and graph folders, as
 * base-relative paths: read from Git's tree where there is one, otherwise from the disk.
 */
const templateFolders = (
  root: string,
  tree: readonly string[] | undefined,
  graphs: readonly string[],
  blocked: HeldGuard
): string[] => {
  const folders = new Set<string>()
  const consider = (segments: readonly string[]): void => {
    for (let depth = 1; depth <= segments.length; depth += 1) {
      const path = segments.slice(0, depth).join('/')
      if (segments[depth - 1]?.toLowerCase() === 'templates') folders.add(path)
    }
  }
  const outside = (segments: readonly string[]): boolean =>
    !['+', '-', DOCS, 'node_modules'].includes(segments[0] ?? '') && !segments.some((name) => name.startsWith('.'))
  if (tree) {
    for (const path of tree) {
      const segments = path.split('/').slice(0, -1)
      if (outside(segments)) consider(segments)
    }
  } else {
    const walk = (folder: string): void => {
      if (blocked(join(root, folder))) return
      for (const entry of readdirSync(join(root, folder), { withFileTypes: true })) {
        if (!entry.isDirectory() || entry.isSymbolicLink() || blocked(join(root, folder, entry.name))) continue
        const segments = [...(folder ? folder.split('/') : []), entry.name]
        if (!outside(segments)) continue
        if (entry.name.toLowerCase() === 'templates') folders.add(segments.join('/'))
        walk(segments.join('/'))
      }
    }
    walk('')
  }
  return [...folders]
    .filter((path) => !graphs.some((graph) => graph === '' || path === graph || path.startsWith(`${graph}/`)))
    .sort()
}

type KbCheck = RubricOutcomes<AuditOutcome>

export type KbZoneContext = {
  readonly requiredLayout: KbCheck
  readonly zoneIndexes: KbCheck
  readonly memoryIndex: KbCheck
  readonly workingAreas: KbCheck
  readonly outboundPlacement: KbCheck
  readonly digestScaffold: KbCheck
  readonly graphFolders: KbCheck
  readonly digestNames: KbCheck
  readonly scaffoldZoneIndexes?: () => void
  readonly scaffoldMemoryIndex?: () => void
  readonly scaffoldDigestArea?: () => void
}

export type KbConfigContext = {
  readonly parseable: KbCheck
  readonly knownKeys: KbCheck
  readonly nonRedundantAliases: KbCheck
  readonly canonicalAliasKeys: KbCheck
  readonly boundary: KbCheck
  readonly preflightPaths: KbCheck
  readonly processNote: KbCheck
}

export type KbAdminContext = {
  readonly subdivisions: KbCheck
  readonly charter: KbCheck
  readonly conformance: KbCheck
  readonly fixedFolders: KbCheck
  readonly templates: KbCheck
}

export type KbRoutingContext = Record<never, never>

export type KbNoteContext = {
  readonly requiredFrontmatter: KbCheck
  readonly frontmatterFences: KbCheck
  readonly frontmatterKeys: KbCheck
  readonly noteType: KbCheck
  readonly sourceMirrors: KbCheck
}

export type KbMemoryContext = {
  readonly anchor: KbCheck
}

export type KbLinkContext = {
  readonly uniqueTargets: KbCheck
}

export type KbGateContext = {
  readonly hook: KbCheck
}

export type KbRubricContext = {
  readonly rubric: RubricPublicationContext
  readonly enactment: EnactmentRubricContext
  readonly activities: ActivitiesContext
  readonly liveArtifacts: LiveArtifactsRubricContext
  readonly principal: PrincipalContext
  readonly zones: KbZoneContext
  readonly config: KbConfigContext
  readonly admin: KbAdminContext
  readonly routing: KbRoutingContext
  readonly notes: KbNoteContext
  readonly memory: KbMemoryContext
  readonly links: KbLinkContext
  readonly gate: KbGateContext
}

const NOT_A_BASE = 'ki-repo-kb is not applicable'

export const collectKbAuditEvidence = (target: string): readonly KbEvidenceFinding[] => {
  const root = resolve(target)
  const findings: KbEvidenceFinding[] = []
  const add = (level: KbEvidenceFinding['level'], code: string, message: string, subject?: string): void =>
    void findings.push({ level, code, message, ...(subject ? { subject } : {}) })
  // Held paths are declared in the tracked `.ki.toml`, which is never itself held. A wholly held repository is not
  // probed at all: the session reports every check as held, not evaluated.
  const held = readHeldPaths(root)
  const blocked = heldGuard(root, held)
  if (blocked(root)) return findings
  // Every read in this function asks the guard first: a held path is never stat-ed, listed or opened, and where a
  // held path would have been the subject of a finding, that finding is not made.
  const isDirectory = (path: string): boolean => !blocked(path) && isDirectoryOnDisk(path)
  const isReadableDirectory = (path: string): boolean => !blocked(path) && isReadableDirectoryOnDisk(path)
  const isFile = (path: string): boolean => !blocked(path) && isFileOnDisk(path)
  const isPresent = (path: string): boolean => !blocked(path) && isPresentOnDisk(path)
  const isGraphFolder = (path: string): boolean => !heldFolder(blocked, path) && isGraphFolderOnDisk(path)
  const exactFile = (base: string, path: string): boolean => exactFileOnDisk(base, path, blocked)
  const spelledChild = (directory: string, name: string): string | undefined =>
    spelledChildOnDisk(directory, name, blocked)
  const spelledPath = (base: string, segments: readonly string[]): string => spelledPathOnDisk(base, segments, blocked)
  const entryPointForms = (base: string, path: string): string[] => entryPointFormsOnDisk(base, path, blocked)
  if (!isDirectory(root)) {
    add('FAIL', 'ZONE-1', 'Target is not a directory.', root)
    return findings
  }
  const configPath = join(root, CONFIG)
  const parsed = isFile(configPath) ? parseConfig(readFileSync(configPath, 'utf8')) : { value: null, malformed: false }
  const hasCanonicalZone = ZONES.some((zone) => {
    const stands = spelledChild(root, zone)
    return stands !== undefined && isReadableDirectory(join(root, stands))
  })
  if (!parsed.value && !parsed.malformed && !hasCanonicalZone) {
    add(
      'NOT_APPLICABLE',
      'ZONE-1',
      `${NOT_A_BASE}: no [skills.ki-repo-kb] declaration or canonical KB zone structural marker.`
    )
    return findings
  }
  const config = parsed.value
  const rootGraph = isGraphFolder(root)
  // A zone is read where it stands, so a base not yet migrated is audited under its old names, which warn.
  const zoneOf = (zone: string): string => {
    const known = (ZONES as readonly string[]).includes(zone) ? (zone as (typeof ZONES)[number]) : undefined
    return known
      ? (config?.zones[zone] ?? config?.zones[OLD_ZONE_NAMES[known]] ?? spelledChild(root, zone) ?? zone)
      : (config?.zones[zone] ?? zone)
  }
  if (!config) {
    add(
      parsed.malformed ? 'FAIL' : 'NOT_APPLICABLE',
      'CONFIG-0',
      parsed.malformed ? 'Cannot parse .ki.toml.' : '[skills.ki-repo-kb] is not declared.',
      CONFIG
    )
    for (const code of ['CONFIG-1', 'CONFIG-2', 'CONFIG-3', 'CONFIG-4', 'CONFIG-5', 'CONFIG-6'])
      add(
        'NOT_APPLICABLE',
        code,
        parsed.malformed
          ? 'Configuration is malformed; the table cannot be inspected.'
          : '[skills.ki-repo-kb] is not declared.'
      )
  } else {
    add('PASS', 'CONFIG-0', 'The ki-repo-kb configuration table is parseable.', CONFIG)
    if (config.invalidStrictLinkResolution) add('FAIL', 'CONFIG-1', 'strict_link_resolution must be a boolean.', CONFIG)
    for (const key of Object.keys(config.keys))
      add('WARN', 'CONFIG-1', `Unrecognised scalar [skills.ki-repo-kb] key: ${key}.`, CONFIG)
    if (Object.keys(config.keys).length === 0 && !config.invalidStrictLinkResolution)
      add('PASS', 'CONFIG-1', 'No unrecognised scalar [skills.ki-repo-kb] keys.', CONFIG)
    const oldZoneKeys = new Map<string, string>(ZONES.map((zone) => [OLD_ZONE_NAMES[zone], zone]))
    const aliasable = new Set<string>([...ZONES, ...WORKING_AREAS])
    for (const [zone, folder] of Object.entries(config.zones)) {
      if (oldZoneKeys.has(zone))
        add(
          'WARN',
          'CONFIG-3',
          `Zone alias ${zone} uses the zone's old capitalised name; the key is ${oldZoneKeys.get(zone)}.`,
          CONFIG
        )
      else if (zone === OLD_STREAMS)
        add(
          'WARN',
          'CONFIG-3',
          'Zone alias Streams names the retired Streams/ zone, an old form; drop it, as the one-time migration moves its contents to docs/roadmap/.',
          CONFIG
        )
      else if (!aliasable.has(zone))
        add('WARN', 'CONFIG-3', `Zone alias ${zone} is not a canonical zone or working area.`, CONFIG)
      else if (zone === folder)
        add('INFO', 'CONFIG-2', `Zone alias ${zone} restates its canonical folder name.`, CONFIG)
      else add('PASS', 'CONFIG-4', `Zone alias resolves ${zone} to ${folder}/.`, CONFIG)
    }
    if (Object.keys(config.zones).length === 0) {
      add('PASS', 'CONFIG-2', 'No redundant zone aliases.', CONFIG)
      add('PASS', 'CONFIG-3', 'All zone aliases are canonical.', CONFIG)
      add(
        'PASS',
        'CONFIG-4',
        'Only ki-repo-kb configuration was validated; shared store_roles metadata selects mirror applicability.',
        CONFIG
      )
    }
    // A held preflight path is not looked for: it is neither missing nor found, so it never earns the pass below.
    const literal = config.preflight.filter((path) => !/[*?[\]]/.test(path))
    const heldPreflight = literal.some((path) => blocked(resolve(root, path)))
    const missing = literal.filter((path) => !blocked(resolve(root, path)) && !existsSync(join(root, path)))
    if (missing.length) add('WARN', 'CONFIG-5', `Declared preflight paths are missing: ${sample(missing)}.`, CONFIG)
    else if (!heldPreflight)
      add(
        'PASS',
        'CONFIG-5',
        config.preflight.length ? 'Declared literal preflight paths resolve.' : 'No preflight paths are declared.',
        CONFIG
      )
    const processNote = config.processNote
    const processNotePath = processNote?.endsWith('.md') ? processNote : `${processNote}.md`
    if (!processNote) add('PASS', 'CONFIG-6', 'No optional process_note binding is declared.', CONFIG)
    else if (blocked(resolve(root, processNotePath))) {
      // Held, so neither found nor missing: the held outcome stands for it.
    } else if (containedRegularFile(root, processNotePath, blocked))
      add('PASS', 'CONFIG-6', 'The declared process_note is a contained regular file.', processNote)
    else add('WARN', 'CONFIG-6', 'The declared process_note is missing, unsafe, or outside the base.', processNote)
  }
  for (const zone of ZONES) {
    const folder = zoneOf(zone)
    // A held zone is not looked for: it is neither missing nor present, and its checks say it is held.
    if (blocked(join(root, folder))) continue
    if (!isReadableDirectory(join(root, folder))) {
      add('FAIL', 'ZONE-1', `Required zone ${zone} is missing.`, `${folder}/`)
      continue
    }
    if (folder !== zone && !config?.zones[zone] && !config?.zones[OLD_ZONE_NAMES[zone]])
      add(
        'WARN',
        'ZONE-1',
        `Zone ${zone} stands under its old name ${folder}/: the four zones are lowercase and at the top level; the one-time migration renames it, a case-only rename going through a temporary name.`,
        `${folder}/`
      )
    else add('PASS', 'ZONE-1', `Required zone ${zone} is present.`, `${folder}/`)
    const page = folderPage(root, folder, 'The zone', blocked)
    if (page) add(page.level, 'ZONE-2', page.message, page.subject)
  }
  // The top level holds the shared folders, the zones and any graph folder, whatever its name; `docs/` holds only its fixed folders.
  const tree = gitTree(root, held, blocked)
  // A root graph holds every folder beneath it, so only its own root definition is read.
  const graphs = rootGraph ? [''] : graphFolders(root, blocked)
  const topLevel = new Set<string>([
    DOCS,
    ...[...ZONES, ...WORKING_AREAS].map((zone) => zoneOf(zone).split('/')[0] ?? zone)
  ])
  for (const child of childrenOf(root, tree, '', blocked)) {
    if (!child.folder || child.name.startsWith('.') || child.name === 'tmp' || child.name === 'node_modules') continue
    if (topLevel.has(child.name) || isGraphFolder(join(root, child.name))) continue
    const wrapped = childrenOf(root, tree, child.name, blocked).filter(
      (inner) => inner.folder && ZONES.some((zone) => sameFolder(inner.name, zone))
    )
    if (wrapped.length)
      add(
        'WARN',
        'ZONE-1',
        `${child.name}/ wraps the zone ${wrapped.map((inner) => `${inner.name}/`).join(', ')}: the four zones stand at the top level and never inside a wrapper folder, so that a zone can be split across repositories.`,
        `${child.name}/`
      )
    else if (child.name === OLD_STREAMS)
      add(
        'WARN',
        'ZONE-1',
        'Streams/ is the old position of the roadmap and the Project registry, which sit in docs/roadmap/items/, docs/roadmap/projects/ and docs/roadmap/themes/; the one-time migration moves its contents.',
        `${OLD_STREAMS}/`
      )
    else
      add(
        'WARN',
        'ZONE-1',
        `${child.name}/ is not a folder a Knowledge Base keeps at its top level: +/, -/, docs/, the four zones, and a graph folder carrying _graph.md.`,
        `${child.name}/`
      )
  }
  // The root files are the standard ones, any hidden file, and a toolchain only where the base declares ki-engineering.
  // Git records a directory symlink, such as a zone linked from a shared repository, as a file, so it is a folder here.
  for (const child of childrenOf(root, tree, '', blocked)) {
    if (child.folder || child.name.startsWith('.') || ROOT_FILES.has(child.name)) continue
    if (topLevel.has(child.name) || isReadableDirectory(join(root, child.name))) continue
    if (parsed.engineeringDeclared && TOOLCHAIN_FILES.test(child.name)) continue
    add(
      'WARN',
      'ZONE-1',
      `${child.name} is not a standard root file: README.md, AGENTS.md, CLAUDE.md, ROADMAP.md, LICENSE and the hidden files${parsed.engineeringDeclared ? ' and the engineering toolchain' : ''}; it belongs in a zone or docs/.`,
      child.name
    )
  }
  // A territory's ideas stand only in its Capital, so a base that names another Capital keeps no docs/ideas/.
  const capital = memberOfCapital(root)
  for (const child of childrenOf(root, tree, DOCS, blocked)) {
    if (child.folder && child.name === 'ideas' && capital) {
      add(
        'WARN',
        'ZONE-1',
        `${DOCS}/ideas/ stands outside the territory's Capital: ideas belong in the Capital's docs/ideas/, in ${capital}.`,
        `${DOCS}/ideas/`
      )
      continue
    }
    if (child.name.startsWith('.') || (child.folder ? DOCS_FOLDERS.has(child.name) : child.name === FOLDER_PAGE))
      continue
    if (child.folder && isGraphFolder(join(root, DOCS, child.name))) continue
    add(
      'WARN',
      'ZONE-1',
      `${DOCS}/${child.name} is not one of docs/'s folders: design/, diagrams/, guides/, ideas/, specs/ and roadmap/.`,
      `${DOCS}/${child.name}${child.folder ? '/' : ''}`
    )
  }
  if (!graphs.length) add('NOT_APPLICABLE', 'ZONE-7', 'The base holds no folder carrying _graph.md.')
  for (const graph of graphs) {
    const text = readFileSync(join(root, graph, GRAPH_ROOT), 'utf8')
    const where = graph ? `${graph}/` : './'
    const fields = frontmatter(text)?.fields
    if (fields?.type === 'graph')
      add('PASS', 'ZONE-7', 'The folder is a graph: its _graph.md is a root definition of card type graph.', where)
    else
      add(
        'WARN',
        'ZONE-7',
        'The _graph.md is not a root definition: it needs front matter with type: graph, as ki-knowledge-graph sets.',
        `${where === './' ? '' : where}${GRAPH_ROOT}`
      )
  }
  const admin = zoneOf('admin')
  if (blocked(join(root, admin))) {
    // The whole Admin zone is held: none of its checks were read, and each says so.
  } else if (isDirectory(join(root, admin))) {
    // A required name is present only in its exact case, read from the folder's listing, so macOS agrees with Linux.
    const memory = exactFile(root, `${admin}/MEMORY.md`)
    if (!blocked(join(root, admin, 'MEMORY.md')))
      add(
        memory ? 'PASS' : 'FAIL',
        'ZONE-3',
        memory ? 'Root memory index is present.' : 'Root memory index is missing.',
        `${admin}/MEMORY.md`
      )
    // `admin/` always holds governance/ and operations/, lowercase, whether or not anything is in them; templates/ may be absent.
    const stands = new Map<string, string>()
    for (const subdivision of ADMIN_FOLDERS) {
      const entry = spelledChild(join(root, admin), subdivision)
      if (blocked(join(root, admin, entry ?? subdivision))) continue
      if (!entry || !isDirectory(join(root, admin, entry))) {
        // templates/ is shipped by ki-repo-kb, so its absence passes.
        if (subdivision !== 'templates')
          add('WARN', 'ADMIN-1', 'Admin subdivision is absent.', `${admin}/${subdivision}/`)
      } else {
        stands.set(subdivision, entry)
        if (entry !== subdivision)
          add(
            'WARN',
            'ADMIN-1',
            `Admin subdivision ${entry}/ stands under its old name: the fixed folders of admin/ are lowercase, ${subdivision}/; the one-time migration renames it.`,
            `${admin}/${entry}/`
          )
        else if (subdivision !== 'templates') {
          const page = folderPage(root, `${admin}/${entry}`, 'The Admin subdivision', blocked)
          if (page) add(page.level, 'ADMIN-1', page.message, page.subject)
        } else add('PASS', 'ADMIN-1', 'The Admin templates folder is present.', `${admin}/${entry}/`)
      }
    }
    // Any other folder directly in admin/ moves into governance/ or operations/, or to a Pillar.
    for (const child of childrenOf(root, tree, admin, blocked)) {
      if (!child.folder || child.name.startsWith('.')) continue
      if (ADMIN_FOLDERS.some((name) => sameFolder(child.name, name))) continue
      add(
        'WARN',
        'ADMIN-1',
        `${child.name}/ is not one of admin/'s folders, governance/, operations/ and templates/: it moves into governance/ or operations/, or to a Pillar.`,
        `${admin}/${child.name}/`
      )
    }
    // The fixed folders beneath governance/ and operations/ are lowercase too; any other folder there is a subject
    // folder, lowercase kebab-case too, which `ki-repo`'s FOLDER-1 reads.
    let misspelt = 0
    for (const [subdivision, fixed] of Object.entries(ADMIN_FIXED)) {
      const entry = stands.get(subdivision)
      if (!entry) continue
      for (const child of childrenOf(root, tree, `${admin}/${entry}`, blocked)) {
        const name = fixed.find((candidate) => sameFolder(child.name, candidate))
        if (!child.folder || !name || child.name === name) continue
        misspelt += 1
        add(
          'WARN',
          'ADMIN-4',
          `${child.name}/ stands under its old name: the fixed folders of ${subdivision}/ are lowercase, ${name}/; the one-time migration renames it.`,
          `${admin}/${entry}/${child.name}/`
        )
      }
    }
    if (!misspelt) add('PASS', 'ADMIN-4', 'The fixed Admin folders are lowercase.')
    // Every templates folder, a Pillar's own included, lives at admin/templates/.
    const home = stands.get('templates') ?? 'templates'
    const strayTemplates = templateFolders(root, tree, graphs, blocked).filter(
      (path) => path !== `${admin}/${home}` && !path.startsWith(`${admin}/${home}/`)
    )
    for (const path of strayTemplates)
      add(
        'WARN',
        'ADMIN-5',
        `${path}/ is a templates folder outside ${admin}/templates/: every templates folder, a Pillar's own included, lives there; the one-time migration moves it.`,
        `${path}/`
      )
    if (!strayTemplates.length) add('PASS', 'ADMIN-5', `Every templates folder lives at ${admin}/templates/.`)
    const governanceName = stands.get('governance') ?? 'governance'
    const governance = join(root, admin, governanceName)
    // Each counts under its kebab-case name or, while names migrate, its old Title Case one, in exact case; one standing
    // under both is ambiguous.
    for (const [code, name, message] of [
      ['ADMIN-2', 'charter.md', 'Governance charter is present.'],
      ['ADMIN-3', 'conformance.md', 'Governance conformance record is present.']
    ] as const) {
      const path = `${admin}/${governanceName}/${name}`
      if (blocked(join(root, path)) || blocked(governance)) continue
      const [present, old] = entryPointForms(root, path)
      if (!isDirectory(governance)) add('NOT_APPLICABLE', code, `${name} is absent.`, path)
      else if (!present) add('WARN', code, absentEntryPointMessage(path, `${name} is absent.`), path)
      else if (old) add('WARN', code, bothFormsMessage(present, old), old)
      else add('PASS', code, message, present)
    }
  } else {
    add('NOT_APPLICABLE', 'ZONE-3', 'Admin zone is absent.')
    for (const code of ['ADMIN-4', 'ADMIN-5']) add('NOT_APPLICABLE', code, 'Admin zone is absent.')
  }
  for (const area of WORKING_AREAS) {
    const folder = zoneOf(area)
    if (blocked(join(root, folder))) continue
    add(
      'INFO',
      'ZONE-4',
      `${folder}/ is ${isDirectory(join(root, folder)) ? 'present' : 'absent'} working area, not a zone.`,
      `${folder}/`
    )
  }
  const digestFolder = `${zoneOf('-')}/${digestFolderName(join(root, zoneOf('-')), blocked)}`
  const digestDirectory = join(root, digestFolder)
  const digestPath = join(digestDirectory, 'README.md')
  const digestsHeld = blocked(digestDirectory)
  if (digestsHeld || blocked(digestPath)) {
    // The digest folder or its README is held: neither is looked for, and the scaffold check says so.
  } else if (!config) add('NOT_APPLICABLE', 'ZONE-6', 'ki-repo-kb is not declared; no digest scaffold is required.')
  else if (!isDirectory(digestDirectory))
    add('FAIL', 'ZONE-6', 'The session-digest directory is absent or unsafe.', digestReadme.path)
  else if (!exactFile(root, `${digestFolder}/README.md`))
    add('FAIL', 'ZONE-6', 'The session-digest README is absent or unsafe.', digestReadme.path)
  else
    add(
      readFileSync(digestPath, 'utf8') === digestReadme.content ? 'PASS' : 'FAIL',
      'ZONE-6',
      readFileSync(digestPath, 'utf8') === digestReadme.content
        ? 'The retained session-digest scaffold is canonical.'
        : 'The session-digest README differs from canonical ki-repo-kb orientation.',
      digestReadme.path
    )
  if (digestsHeld) {
    // Held: the digests were not listed.
  } else if (!isDirectory(digestDirectory)) add('NOT_APPLICABLE', 'ZONE-9', 'No session-digest folder to read.')
  else {
    const digests = readdirSync(digestDirectory, { withFileTypes: true })
      .filter((entry) => entry.isFile() && !entry.name.startsWith('.') && entry.name !== 'README.md')
      .map((entry) => entry.name)
      .sort()
    const misnamed = digests.filter((name) => digestNameForm(name) === undefined)
    for (const name of misnamed)
      add(
        'WARN',
        'ZONE-9',
        `${name} is not a session-digest name: write <YYYYMMDDTHHMMSSZ>-<short-topic>.md, as 20261216T121500Z-review-pack.md.`,
        `${digestFolder}/${name}`
      )
    if (!misnamed.length)
      add(
        'PASS',
        'ZONE-9',
        digests.length
          ? `Every session digest is named <timestamp>-<short-topic>.md, or its old form while names migrate (${digests.length}).`
          : 'The session-digest folder holds no digest.'
      )
  }
  const anchor = ['CLAUDE.md', 'AGENTS.md'].find((name) => exactFile(root, name))
  if (!anchor && ['CLAUDE.md', 'AGENTS.md'].some((name) => blocked(join(root, name)))) {
    // A held anchor is neither found nor missing: the held outcome stands for it.
  } else if (!anchor) add('WARN', 'MEM-2', 'No root CLAUDE.md or AGENTS.md anchors the memory cascade.')
  else {
    const text = readFileSync(join(root, anchor), 'utf8')
    add(
      /memory|ki-repo-kb/i.test(text) ? 'PASS' : 'WARN',
      'MEM-2',
      /memory|ki-repo-kb/i.test(text)
        ? 'Memory cascade has an always-loaded anchor.'
        : 'Root orientation does not anchor the memory cascade.',
      anchor
    )
  }
  // `ki-repo` owns whether the commit gate exists; GATE-1 reads only what it runs, which must be check-only
  // staged lints and never an audit, conform, repair or fix: the full audit runs in CI.
  const hookDirectory = join(root, '.githooks')
  const hookPath = join(root, '.githooks/pre-commit')
  if (blocked(hookDirectory) || blocked(hookPath)) {
    // The commit gate is held: it was not read, and GATE-1 says so.
  } else if (!isDirectory(hookDirectory) || !isPresent(hookPath)) {
    if (isPresent(hookDirectory) && lstatSync(hookDirectory).isSymbolicLink())
      add('FAIL', 'GATE-1', 'The .githooks directory is a symbolic link, not committed source.', '.githooks')
    else add('NOT_APPLICABLE', 'GATE-1', 'No committed .githooks/pre-commit; ki-repo HOOK-1 owns its existence.')
  } else if (!isFile(hookPath))
    add('FAIL', 'GATE-1', '.githooks/pre-commit is not a safe regular file.', '.githooks/pre-commit')
  else {
    const lines = readFileSync(hookPath, 'utf8')
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => !line.startsWith('#'))
    const offending = lines.find(heavy)
    if (offending === undefined)
      add(
        'PASS',
        'GATE-1',
        '.githooks/pre-commit runs only check-only staged lints; the full audit runs in CI.',
        '.githooks/pre-commit'
      )
    else
      add(
        'FAIL',
        'GATE-1',
        `.githooks/pre-commit runs \`${offending}\`; the gate is check-only and runs no audit, conform, repair or fix.`,
        '.githooks/pre-commit'
      )
  }
  const required = config?.requiredFrontmatter ?? []
  const malformedFrontmatter: string[] = []
  const badKeys: string[] = []
  const missingRequired: string[] = []
  const oldRequired: string[] = []
  const missingNoteType: string[] = []
  const oldNoteType: string[] = []
  const misplacedOutputs: string[] = []
  const retiredHandoffs: string[] = []
  const earlierPackages: string[] = []
  const inboundZone = zoneOf('+')
  const outboundZone = zoneOf('-')
  const outbound = `${outboundZone}/`
  let mirrorWarnings = 0
  // A declared shared store is read through its links in the zones, its findings each counted under one warning.
  const shared: SharedWalk | undefined = parsed.sharedDeclared
    ? { root, zones: ZONES.map(zoneOf), links: [] }
    : undefined
  const notes = markdownFiles(root, blocked, [], true, shared)
  // A `_graph.md` at the root makes the whole base a graph, the working areas aside. The structural checks still
  // apply, since where a note lives is not a card's business: the zones, their pages, the memory index, the digest
  // scaffold and the placement of digests. The card-level checks, NOTE-1 to NOTE-4 and LINK-1, read no note in a zone,
  // which `ki-knowledge-graph` governs; the root's own files, the working areas and `docs/`, which is management and
  // never a zone, stay plain.
  const plainFolders = [...WORKING_AREAS.map((zone) => `${zoneOf(zone)}/`), `${DOCS}/`]
  const graphCard = (relative: string): boolean =>
    rootGraph && relative.includes('/') && !plainFolders.some((folder) => relative.startsWith(folder))
  const sharedLinks = shared?.links ?? []
  const inShared = (path: string): boolean => sharedLinks.some((link) => path.startsWith(`${link}/`))
  const sharedFindings = new Map<string, string[]>()
  const addShared = (code: string, entry: string): void =>
    void sharedFindings.set(code, [...(sharedFindings.get(code) ?? []), entry])
  for (const path of notes) {
    const text = readFileSync(path, 'utf8')
    const value = frontmatter(text)
    if (!value) continue
    const relative = path.slice(root.length + 1)
    if (retiredAreaFile(relative, inboundZone, outboundZone)) continue
    // A typed document names the format it follows, which `ki-authoring`'s format checks read through the same shared
    // module: it is not a note, so neither the declared required fields nor the note type apply to it. A document
    // still naming its format in the old-form `type` is left to FMT-prefix, not told to rename `type` to
    // `ki-note-type`, under NOTE-1 or NOTE-1c.
    const typed = typedDocument(value.raw ?? '') !== undefined
    const oldTyped = namesOldFormFormat(value.raw ?? '')
    const requiredOf = (keys: readonly string[]): readonly string[] =>
      typed ? [] : required.filter((key) => !(oldTyped && oldFormOf(keys, key) === 'type'))
    if (graphCard(relative) && !inShared(relative)) {
      if (value.noteType === 'session-digest' && !relative.startsWith(outbound)) misplacedOutputs.push(relative)
      continue
    }
    if (inShared(relative)) {
      // Read only and capped at WARN; the note type is the team's, so NOTE-1c is not read here.
      if (!value.terminated || !value.valid) {
        addShared('NOTE-1a', relative)
        continue
      }
      if (parsed.sourcesDeclared) {
        const label = classifySourceMirror({
          fields: value.fields ?? null,
          body: value.body ?? '',
          frontmatter: value.raw
        })
        if (label.issues.length) addShared('NOTE-4', `${relative}: ${label.issues.join('; ')}`)
      }
      const old = value.keys.filter(isOldField)
      if (old.length) addShared('NOTE-1b', `${relative}: ${old.join(', ')}`)
      const absent = requiredOf(value.keys).filter((key) => !value.keys.includes(key))
      if (absent.length) addShared('NOTE-1', `${relative}: ${absent.join(', ')}`)
      if (value.noteType === 'session-digest') addShared('ZONE-5', relative)
      continue
    }
    if (!value.terminated || !value.valid) {
      malformedFrontmatter.push(relative)
      if (parsed.sourcesDeclared) {
        mirrorWarnings += 1
        add(
          'WARN',
          'NOTE-4',
          'Mirror provenance is unknown because frontmatter is malformed or unterminated.',
          relative
        )
      }
      continue
    }
    if (parsed.sourcesDeclared) {
      const label = classifySourceMirror({
        fields: value.fields ?? null,
        body: value.body ?? '',
        frontmatter: value.raw
      })
      if (label.issues.length) {
        mirrorWarnings += 1
        add('WARN', 'NOTE-4', `Source mirror: ${label.issues.join('; ')}.`, relative)
      }
    }
    for (const key of value.keys) if (isOldField(key)) badKeys.push(`${relative}: ${key}`)
    for (const key of requiredOf(value.keys)) {
      if (value.keys.includes(key)) continue
      const old = oldFormOf(value.keys, key)
      if (old) oldRequired.push(`${relative} (${old} for ${key})`)
      else missingRequired.push(`${relative} (${key})`)
    }
    if (earlierPackageFile(relative, inboundZone)) earlierPackages.push(relative)
    else if (!typed && !oldTyped && !delegatedNoteTypeRecord(relative, inboundZone)) {
      const old = oldFormsOf('ki-note-type').filter((key) => value.keys.includes(key))
      if (old.length) oldNoteType.push(`${relative} (${old.join(', ')})`)
      else if (!value.noteType) missingNoteType.push(relative)
    }
    if (value.noteType === 'handoff') retiredHandoffs.push(relative)
    if (value.noteType === 'session-digest' && !relative.startsWith(outbound)) misplacedOutputs.push(relative)
  }
  if (!parsed.sourcesDeclared) add('NOT_APPLICABLE', 'NOTE-4', 'No declared sources store role.')
  else if (!mirrorWarnings)
    add(
      'PASS',
      'NOTE-4',
      'Declared mirrors meet mirrors, mirror_type and mirror_sha256 syntax and non-empty body checks; source fidelity is unverified.'
    )
  add(
    malformedFrontmatter.length ? 'FAIL' : 'PASS',
    'NOTE-1a',
    malformedFrontmatter.length
      ? `Malformed or unterminated frontmatter: ${sample(malformedFrontmatter)}.`
      : 'Frontmatter fences and YAML are well formed.'
  )
  const declaredOld = required.filter(isOldField)
  if (missingRequired.length) add('FAIL', 'NOTE-1', `Required frontmatter is missing: ${sample(missingRequired)}.`)
  if (oldRequired.length)
    add(
      'WARN',
      'NOTE-1',
      `Required frontmatter stands in an old form, which the one-time migration renames: ${sample(oldRequired)}.`
    )
  if (declaredOld.length)
    add(
      'WARN',
      'NOTE-1',
      `required_frontmatter names old-form fields; declare their \`ki-\` kebab forms: ${sample(declaredOld)}.`,
      CONFIG
    )
  if (!missingRequired.length && !oldRequired.length && !declaredOld.length)
    add(
      'PASS',
      'NOTE-1',
      required.length ? 'Declared required frontmatter is present.' : 'No required frontmatter is declared.'
    )
  add(
    badKeys.length ? 'WARN' : 'PASS',
    'NOTE-1b',
    badKeys.length
      ? `Old-form frontmatter fields, which the one-time migration renames to \`ki-\` kebab case: ${sample(badKeys)}.`
      : 'Top-level frontmatter fields are `ki-` kebab case or fields an outside tool defines.'
  )
  if (oldNoteType.length)
    add(
      'WARN',
      'NOTE-1c',
      `The note type stands in an old form, which the one-time migration renames to ki-note-type: ${sample(oldNoteType)}.`
    )
  const invalidNoteType = missingNoteType.length || retiredHandoffs.length || earlierPackages.length
  if (invalidNoteType || !oldNoteType.length)
    add(
      invalidNoteType ? 'FAIL' : 'PASS',
      'NOTE-1c',
      invalidNoteType
        ? `Invalid note-type metadata: ${[
            missingNoteType.length ? `missing ki-note-type: ${sample(missingNoteType)}` : '',
            retiredHandoffs.length ? `retired handoff ki-note-type: ${sample(retiredHandoffs)}` : '',
            earlierPackages.length
              ? `earlier work-package copy, out of place (a package lives in the Cairn store's work/<territory>/<id>/): ${sample(earlierPackages)}`
              : ''
          ]
            .filter(Boolean)
            .join('; ')}.`
        : 'KB-owned notes declare ki-note-type.'
    )
  const zoneFolders = ZONES.map(zoneOf)
  // Folders whose own check already warns on an old folder page: Admin's subdivisions (ADMIN-1), the Activity and
  // Live Artifact collections (ACT-S-1, LA) and the principal Conventions page, so one old file earns one warning.
  const adminFolder = zoneOf('admin')
  // Matched in any case, a space standing for a hyphen, so an old spelling beside a new one is still owned on a
  // case-sensitive file system, as it is on a case-insensitive one.
  const folderKey = (path: string): string => path.toLowerCase().replaceAll(' ', '-')
  const ownedFolders = new Set(
    [
      ...['governance', 'operations'].map((name) => spelledPath(root, [adminFolder, name])),
      spelledPath(root, [adminFolder, 'governance', 'conventions']),
      config?.activitiesDir ?? spelledPath(root, ['admin', 'operations', 'activities']),
      config?.artifactsDir ?? spelledPath(root, ['admin', 'operations', 'live-artifacts'])
    ].map(folderKey)
  )
  const folderNotes = notes
    .map((path) => path.slice(root.length + 1))
    .filter(
      (path) =>
        sameNameFolderNote(path) &&
        !ownedFolders.has(folderKey(dirname(path))) &&
        zoneFolders.some((folder) => path.startsWith(`${folder}/`) && dirname(path) !== folder)
    )
  for (const path of folderNotes.filter(inShared)) addShared('ZONE-2', path)
  const hostFolderNotes = folderNotes.filter((path) => !inShared(path))
  if (hostFolderNotes.length)
    add(
      'WARN',
      'ZONE-2',
      `Same-name folder notes are the old form of each folder's ${FOLDER_PAGE}; the one-time migration renames them: ${sample(hostFolderNotes)}.`
    )
  const workingAreas = WORKING_AREAS.map((zone) => `${zoneOf(zone)}/`)
  const linked = notes
    .map((path) => path.slice(root.length + 1))
    .filter((path) => !workingAreas.some((folder) => path.startsWith(folder)) && !graphCard(path))
  const sharedKeys = sharedLinks.map((link) => `${link.toLowerCase()}/`)
  const ambiguous: string[] = []
  const ambiguousIntoShared: string[] = []
  for (const { note, name, candidates } of ambiguousWikilinkTargets(root, linked)) {
    const entry = `${note}: [[${name}]]`
    if (inShared(note)) addShared('LINK-1', entry)
    else if (candidates.some((path) => sharedKeys.some((link) => path.startsWith(link))))
      ambiguousIntoShared.push(entry)
    else ambiguous.push(entry)
  }
  // An ambiguity already counted for the part, or apart, is not repeated as an unresolved link.
  const counted = new Set([...(sharedFindings.get('LINK-1') ?? []), ...ambiguousIntoShared])
  const unresolved: string[] = []
  const deferredToHeld: string[] = []
  for (const entry of unresolvedInternalLinks(root, linked, sharedLinks, blocked, held, (link) =>
    deferredToHeld.push(link)
  )) {
    if (counted.has(entry.replace(/ \(ambiguous\)$/, ''))) continue
    if (inShared(entry)) addShared('LINK-1', entry)
    else unresolved.push(entry)
  }
  if (deferredToHeld.length)
    add(
      'INFO',
      'LINK-1',
      `held, not evaluated: a held path could hold the note each of these wikilinks names, and no held folder was opened to look, so they are neither found nor missing (${new Set(deferredToHeld).size}): ${sample([...new Set(deferredToHeld)])}.`
    )
  const strict = config?.strictLinkResolution === true
  if (ambiguous.length)
    add(
      'FAIL',
      'LINK-1',
      `Wikilinks resolve to more than one note; qualify a unique path: ${sample([...new Set(ambiguous)])}.`
    )
  if (ambiguousIntoShared.length)
    add(
      'WARN',
      'LINK-1',
      `Wikilinks in the host's notes could resolve to a note in the shared store, counted apart and warned only (${new Set(ambiguousIntoShared).size}); qualify a unique path: ${sample([...new Set(ambiguousIntoShared)])}.`
    )
  if (unresolved.length)
    add(
      strict ? 'FAIL' : 'WARN',
      'LINK-1',
      `Internal links do not resolve in exact case (${strict ? 'strict resolution enabled' : 'warning until strict_link_resolution = true'}): ${sample(unresolved)}.`
    )
  if (!ambiguous.length && !ambiguousIntoShared.length && !unresolved.length)
    add('PASS', 'LINK-1', `Every internal link outside ${workingAreas.join(' and ')} resolves in exact case.`)
  add(
    misplacedOutputs.length ? 'FAIL' : 'PASS',
    'ZONE-5',
    misplacedOutputs.length
      ? `Produced outputs outside ${outbound}: ${sample(misplacedOutputs)}.`
      : 'Produced outputs are routed to the outbound working area.'
  )
  for (const [code, lead] of SHARED_RULES) {
    const entries = sharedFindings.get(code)
    if (entries?.length) add('WARN', code, sharedSummary(lead, [...new Set(entries)]))
  }
  return findings
}

/** The rules read in a shared store, in report order, each with the lead of its one counted warning. */
const SHARED_RULES: readonly (readonly [string, string])[] = [
  ['ZONE-2', 'same-name folder notes, the old form of a folder page'],
  ['ZONE-5', 'session digests outside the outbound working area'],
  ['NOTE-1', 'notes lacking declared required frontmatter'],
  ['NOTE-1a', 'notes with malformed or unterminated frontmatter'],
  ['NOTE-1b', 'notes with frontmatter fields not in `ki-` kebab case'],
  ['NOTE-4', 'source mirrors with incomplete provenance'],
  ['LINK-1', 'notes with ambiguous, missing or wrong-case internal links']
]

// The items whose findings carry their own level beside the item's default.
// NOTE-1a and ZONE-5 carry WARN only for a shared store's counted findings.
const LEVELLED: ReadonlySet<string> = new Set([
  'ZONE-1',
  'ZONE-5',
  'LINK-1',
  'CONFIG-1',
  'NOTE-1',
  'NOTE-1a',
  'NOTE-1c'
])

const auditOutcome = (finding: KbEvidenceFinding): AuditOutcome => {
  const evidence = { message: finding.message, ...(finding.subject ? { subject: finding.subject } : {}) }
  if (finding.level === 'FAIL' || finding.level === 'WARN')
    return {
      status: 'VIOLATION',
      ...(LEVELLED.has(finding.code) ? { level: finding.level } : {}),
      ...evidence
    }
  if (finding.level === 'NOT_APPLICABLE') return { status: 'NOT_APPLICABLE', ...evidence }
  if (finding.level === 'PASS') return { status: 'PASS', ...evidence }
  return { status: 'INFO', ...evidence }
}

/** Checks that read only the declaration, which is never held, so a held path cannot leave them unevaluated. */
const CHECKS_THAT_READ_NOTHING_HELD = new Set(['CONFIG-0', 'CONFIG-1', 'CONFIG-2', 'CONFIG-3', 'CONFIG-4'])

const outcomesFor = (
  findings: readonly KbEvidenceFinding[],
  code: string,
  scope: HeldScope = NOT_HELD
): RubricOutcomes<AuditOutcome> => {
  // A wholly held repository reads nothing: every check, the configuration's included, reports held in its place.
  if (scope.whole) return heldOutcomes(scope, code)
  const outcomes = findings.filter((finding) => finding.code === code).map(auditOutcome)
  if (scope.entries.length === 0 || CHECKS_THAT_READ_NOTHING_HELD.has(code))
    return outcomes.length > 0
      ? outcomes
      : [{ status: 'NOT_APPLICABLE', message: `${code} did not apply to this target.` }]
  // Held scope was named, not read: report it as held, not evaluated, beside what was read, and never as a clean pass.
  return [...outcomes, ...heldOutcomes(scope, code)]
}

type KbDraft = {
  scaffoldZoneIndexes: () => void
  scaffoldMemoryIndex: () => void
  scaffoldDigestArea: () => void
  proposal: () => ConformProposal
}

const createKbDraft = (repository: string): KbDraft | undefined => {
  const root = resolve(repository)
  // A held path is never opened, so no draft reads it, lists it or stages a write into it; a wholly held repository
  // is not even probed.
  const blocked = heldGuard(root, readHeldPaths(root))
  if (blocked(root)) return undefined
  const isDirectory = (path: string): boolean => !blocked(path) && isDirectoryOnDisk(path)
  const isFile = (path: string): boolean => !blocked(path) && isFileOnDisk(path)
  const exists = (path: string): boolean => !blocked(path) && existsSync(path)
  if (!isDirectory(root)) return undefined
  const configPath = join(root, CONFIG)
  const parsed = isFile(configPath) ? parseConfig(readFileSync(configPath, 'utf8')) : { value: null, malformed: false }
  const zoneOf = (zone: string): string => parsed.value?.zones[zone] ?? zone
  const creates = new Map<string, string>()
  const contained = (path: string): string | undefined => {
    const value = relative(root, path)
    return value && !isAbsolute(value) && value !== '..' && !value.startsWith('../') ? value : undefined
  }
  const safeDirectory = (path: string): boolean => {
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
  const stageCreate = (path: string, content: string): void => {
    const output = contained(path)
    if (!output || blocked(path) || existsSync(path) || !safeDirectory(dirname(path))) return
    creates.set(output, content)
  }

  return {
    scaffoldZoneIndexes: () => {
      for (const zone of ZONES) {
        const folder = zoneOf(zone)
        const directory = resolve(root, folder)
        if (!contained(directory) || !safeDirectory(directory)) continue
        // A folder page is never created beside its old same-name note: the one-time migration renames that.
        if (oldPageName(directory, blocked)) continue
        stageCreate(
          join(directory, FOLDER_PAGE),
          `# ${basename(folder).replace(/^./, (letter) => letter.toUpperCase())}\n`
        )
      }
    },
    scaffoldMemoryIndex: () => {
      const admin = resolve(root, zoneOf('admin'))
      if (!contained(admin) || !safeDirectory(admin)) return
      stageCreate(join(admin, 'MEMORY.md'), '# MEMORY\n\n## Active Pillars\n\n<!-- list active Pillars here -->\n')
    },
    scaffoldDigestArea: () => {
      if (!parsed.value) return
      const outbound = resolve(root, zoneOf('-'))
      const directory = join(outbound, digestFolderName(outbound, blocked))
      const path = join(directory, 'README.md')
      if (!contained(outbound) || !safeDirectory(outbound) || blocked(directory) || blocked(path)) return
      if (exists(directory) && !isDirectory(directory)) return
      if (exists(path) && !isFile(path)) return
      if (isFile(path) && readFileSync(path, 'utf8') === digestReadme.content) return
      const output = contained(path)
      if (output) creates.set(output, digestReadme.content)
    },
    proposal: () => ({
      writes: [...creates]
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([path, content]) => ({ path, content, create: !exists(join(root, path)) }))
    })
  }
}

// The folded standards' families: each keeps its own session, whose repository subject this one nests.
const FOLDED_FAMILIES = ['ENACT', 'ACT', 'LA', 'LA-F', 'PRINCIPAL'] as const

const repositorySubject = <Context>(session: RubricSession<Context>): Context => {
  const subject = session.subjects[1]
  if (!subject) throw new Error('a folded ki-repo-kb session exposed no repository subject')
  return subject.context()
}

export const createKbSession = (options: RubricContextOptions): RubricSession<KbRubricContext> => {
  const { mode, repository, publication } = options
  const activities = createActivitiesSession(options)
  const liveArtifacts = createLiveArtifactsSession(options)
  const principal = createPrincipalSession(options)
  const findings = collectKbAuditEvidence(repository)
  // A repository that is no base has nothing here to hold back.
  const applicable = !findings.some(
    (finding) =>
      finding.code === 'ZONE-1' && finding.level === 'NOT_APPLICABLE' && finding.message.startsWith(NOT_A_BASE)
  )
  const heldPaths = readHeldPaths(resolve(repository))
  // The held scope every reading check reports: a whole-repository hold, or the declared entries.
  const held = applicable || heldPaths.includes('.') ? heldScope(heldPaths, ['.']) : NOT_HELD
  const check = (code: string): KbCheck => outcomesFor(findings, code, held)
  const draft = mode === 'conform' ? createKbDraft(repository) : undefined
  const context: KbRubricContext = {
    rubric: { publication },
    enactment: enactmentEvidence(repository),
    activities: repositorySubject(activities).activities,
    liveArtifacts: repositorySubject(liveArtifacts),
    principal: repositorySubject(principal),
    zones: {
      requiredLayout: check('ZONE-1'),
      zoneIndexes: check('ZONE-2'),
      memoryIndex: check('ZONE-3'),
      workingAreas: check('ZONE-4'),
      outboundPlacement: check('ZONE-5'),
      digestScaffold: check('ZONE-6'),
      graphFolders: check('ZONE-7'),
      digestNames: check('ZONE-9'),
      ...(draft
        ? {
            scaffoldZoneIndexes: draft.scaffoldZoneIndexes,
            scaffoldMemoryIndex: draft.scaffoldMemoryIndex,
            scaffoldDigestArea: draft.scaffoldDigestArea
          }
        : {})
    },
    config: {
      parseable: check('CONFIG-0'),
      knownKeys: check('CONFIG-1'),
      nonRedundantAliases: check('CONFIG-2'),
      canonicalAliasKeys: check('CONFIG-3'),
      boundary: check('CONFIG-4'),
      preflightPaths: check('CONFIG-5'),
      processNote: check('CONFIG-6')
    },
    admin: {
      subdivisions: check('ADMIN-1'),
      charter: check('ADMIN-2'),
      conformance: check('ADMIN-3'),
      fixedFolders: check('ADMIN-4'),
      templates: check('ADMIN-5')
    },
    routing: {},
    notes: {
      requiredFrontmatter: check('NOTE-1'),
      frontmatterFences: check('NOTE-1a'),
      frontmatterKeys: check('NOTE-1b'),
      noteType: check('NOTE-1c'),
      sourceMirrors: check('NOTE-4')
    },
    memory: { anchor: check('MEM-2') },
    links: { uniqueTargets: check('LINK-1') },
    gate: { hook: check('GATE-1') }
  }

  return {
    subjects: [
      { families: ['RUBRIC'], context: () => context },
      {
        families: ['ZONE', 'CONFIG', 'ADMIN', 'ROUTE', 'NOTE', 'MEM', 'LINK', 'GATE', ...FOLDED_FAMILIES],
        context: () => context
      }
    ],
    proposal: () => ({
      writes: [
        ...(draft?.proposal().writes ?? []),
        ...activities.proposal().writes,
        ...liveArtifacts.proposal().writes,
        ...principal.proposal().writes
      ]
    })
  }
}
