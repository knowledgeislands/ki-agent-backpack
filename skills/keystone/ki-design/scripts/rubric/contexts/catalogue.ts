import { existsSync, lstatSync, readdirSync, readFileSync } from 'node:fs'
import { join, posix } from 'node:path'
import type { ConformCommand, ConformWrite } from '../../shared/rubric.ts'

/** A project repository's design folder; a Knowledge Base's home is pending (DESIGN-KB-HOME), so only this is read. */
export const DESIGN_ROOT = 'docs/design'
export const SIDECAR = '_index.json'
export const PAGE = '_index.md'
/** An earlier folder page, read until its keeper renames it, as `ki-authoring`'s docs folder pages allow. */
const EARLIER_PAGE = 'README.md'
/** The root index's earlier name, and a nested design folder's earlier index name. */
const LEGACY_ROOT_INDEX = 'index.json'
const LEGACY_NESTED_INDEX = 'catalogue.json'
const CATALOGUE_TYPE = 'design-catalogue'

/** The agreed standing values, from `standard-design.md` 4.4. */
export const STANDINGS = ['current', 'alternative', 'superseded', 'discounted', 'obsolete'] as const

/** Visual files, design-tool sources and design documents: the files a design folder's sidecar must list. */
const DESIGN_EXTENSIONS = new Set([
  '.ai',
  '.afdesign',
  '.avif',
  '.fig',
  '.gif',
  '.html',
  '.jpeg',
  '.jpg',
  '.pdf',
  '.png',
  '.psd',
  '.sketch',
  '.svg',
  '.webp',
  '.xd'
])
const SKIPPED_DIRECTORIES = new Set(['node_modules', '__pycache__'])

export const isDesignFile = (path: string): boolean =>
  path.endsWith('.design.md') || DESIGN_EXTENSIONS.has(posix.extname(path).toLowerCase())

type Json = Record<string, unknown>
const isRecord = (value: unknown): value is Json => typeof value === 'object' && value !== null && !Array.isArray(value)

/** A string is read as a repository path only when it looks like one; prose locations and store pointers are not. */
const pathLike = (value: unknown): value is string =>
  typeof value === 'string' &&
  value.length > 0 &&
  !/\s/.test(value) &&
  !value.startsWith('/') &&
  !value.startsWith('~') &&
  !value.startsWith('#') &&
  !value.includes('://') &&
  !value.startsWith('mailto:')

export type DesignFolder = {
  /** Repository-relative folder path. */
  readonly path: string
  /** The index the folder is read through: its sidecar, or an earlier index waiting to be renamed. */
  readonly index?: string
  /** The earlier index to rename to `_index.json`, when the folder has no sidecar yet. */
  readonly legacy?: string
  /** An earlier index left beside an existing sidecar, which conform cannot rename over it. */
  readonly conflict?: string
  readonly page?: string
  /** Design files whose nearest design folder is this one. */
  readonly files: readonly string[]
}

export type CatalogueEntry = {
  readonly id?: string
  /** The index file that declares the entry. */
  readonly index: string
  /** The design folder that owns the entry: the nearest design folder holding its index. */
  readonly folder: string
  /** The entry with its include defaults and any overlay applied. */
  readonly effective: Json
  /** Repository-relative paths the entry and its overlay list. */
  readonly paths: readonly string[]
}

export type CatalogueIndex = {
  readonly path: string
  readonly repo?: string
  /** Each include as written, with the repository-relative path it resolves to. */
  readonly includes: readonly { readonly written: string; readonly resolved: string }[]
  readonly problem?: string
}

export type CatalogueEvidence = {
  /** Whether `docs/design/` is a directory; every design-folder criterion is not applicable without it. */
  readonly exists: boolean
  readonly folders: readonly DesignFolder[]
  readonly indexes: readonly CatalogueIndex[]
  readonly entries: readonly CatalogueEntry[]
  /** Overlay keys, each with the index that holds it. */
  readonly overlays: readonly { readonly id: string; readonly index: string }[]
  /** Every repository-relative path an index lists, includes counted. */
  readonly listed: ReadonlySet<string>
  /** Listed paths that do not exist, each with the index that lists it. */
  readonly missing: readonly { readonly path: string; readonly index: string }[]
  /** Each page's text, by page path. */
  readonly pages: ReadonlyMap<string, string>
}

const isDirectory = (path: string): boolean => {
  try {
    return lstatSync(path).isDirectory()
  } catch {
    return false
  }
}

const isFile = (path: string): boolean => {
  try {
    return lstatSync(path).isFile()
  } catch {
    return false
  }
}

const readJson = (path: string): { value?: unknown; problem?: string } => {
  try {
    return { value: JSON.parse(readFileSync(path, 'utf8')) }
  } catch (error) {
    return { problem: error instanceof SyntaxError ? 'is not valid JSON' : 'cannot be read' }
  }
}

const isCatalogue = (repository: string, path: string): boolean => {
  const { value } = readJson(join(repository, path))
  return isRecord(value) && value['ki-document-type'] === CATALOGUE_TYPE
}

/** Every file and directory under `docs/design/`, without following links or entering skipped folders. */
const walk = (repository: string): { files: string[]; directories: string[] } => {
  const files: string[] = []
  const directories: string[] = []
  const visit = (relative: string): void => {
    directories.push(relative)
    for (const entry of readdirSync(join(repository, relative), { withFileTypes: true })) {
      if (entry.name.startsWith('.')) continue
      const child = posix.join(relative, entry.name)
      if (entry.isDirectory() && !SKIPPED_DIRECTORIES.has(entry.name)) visit(child)
      else if (entry.isFile()) files.push(child)
    }
  }
  visit(DESIGN_ROOT)
  return { files: files.sort(), directories: directories.sort() }
}

const findFolders = (repository: string, directories: readonly string[]) =>
  directories.flatMap((directory) => {
    const sidecar = posix.join(directory, SIDECAR)
    const legacyName = directory === DESIGN_ROOT ? LEGACY_ROOT_INDEX : LEGACY_NESTED_INDEX
    const legacyPath = posix.join(directory, legacyName)
    const hasSidecar = isFile(join(repository, sidecar))
    const hasLegacy =
      isFile(join(repository, legacyPath)) && (directory === DESIGN_ROOT || isCatalogue(repository, legacyPath))
    if (directory !== DESIGN_ROOT && !hasSidecar && !hasLegacy) return []
    const page = [PAGE, EARLIER_PAGE]
      .map((name) => posix.join(directory, name))
      .find((p) => isFile(join(repository, p)))
    return [
      {
        path: directory,
        ...(hasSidecar ? { index: sidecar } : hasLegacy ? { index: legacyPath, legacy: legacyPath } : {}),
        ...(hasSidecar && hasLegacy ? { conflict: legacyPath } : {}),
        ...(page ? { page } : {})
      }
    ]
  })

/** The nearest design folder holding a path, deepest first. */
const owningFolder = (folders: readonly string[], path: string): string =>
  folders.filter((folder) => path.startsWith(`${folder}/`)).sort((a, b) => b.length - a.length)[0] ?? DESIGN_ROOT

const resolveFrom = (index: string, written: string): string =>
  posix.normalize(posix.join(posix.dirname(index), written))

/** The paths an entry or overlay lists: its file, a local source and every preview. */
const entryPaths = (index: string, value: Json): string[] => {
  const written: unknown[] = [value.file, value.source]
  if (isRecord(value.previews)) {
    const { focus, ...rest } = value.previews
    written.push(...Object.values(rest))
    if (isRecord(focus)) written.push(...Object.values(focus))
  }
  return written.filter(pathLike).map((path) => resolveFrom(index, path))
}

const entryId = (value: Json): string | undefined => {
  if (typeof value.id === 'string' && value.id) return value.id
  if (typeof value.file === 'string' && value.file) return value.file.replace(/\.html$/, '')
  return undefined
}

export const inspectCatalogue = (repository: string): CatalogueEvidence => {
  const empty: CatalogueEvidence = {
    exists: false,
    folders: [],
    indexes: [],
    entries: [],
    overlays: [],
    listed: new Set(),
    missing: [],
    pages: new Map()
  }
  if (!isDirectory(join(repository, DESIGN_ROOT))) return empty

  const tree = walk(repository)
  const found = findFolders(repository, tree.directories)
  const folderPaths = found.map((folder) => folder.path)
  const folders: DesignFolder[] = found.map((folder) => ({
    ...folder,
    files: tree.files.filter((file) => isDesignFile(file) && owningFolder(folderPaths, file) === folder.path)
  }))

  const indexes: CatalogueIndex[] = []
  const entries: CatalogueEntry[] = []
  const overlays: { id: string; index: string; value: Json }[] = []
  const listed = new Set<string>()
  const seen = new Set<string>()
  const queue: { path: string; defaults: Json }[] = folders.flatMap((folder) =>
    folder.index ? [{ path: folder.index, defaults: {} }] : []
  )

  while (queue.length) {
    const { path, defaults } = queue.shift() as { path: string; defaults: Json }
    if (seen.has(path)) continue
    seen.add(path)
    if (path.startsWith('..') || !isFile(join(repository, path))) continue
    const { value, problem } = readJson(join(repository, path))
    if (problem || !isRecord(value)) {
      indexes.push({ path, includes: [], problem: problem ?? 'is not a JSON object' })
      continue
    }
    const includes: { written: string; resolved: string }[] = []
    for (const include of Array.isArray(value.includes) ? value.includes : []) {
      const written = typeof include === 'string' ? include : isRecord(include) ? include.path : undefined
      if (!pathLike(written)) continue
      const resolved = resolveFrom(path, written)
      includes.push({ written, resolved })
      listed.add(resolved)
      queue.push({ path: resolved, defaults: isRecord(include) && isRecord(include.defaults) ? include.defaults : {} })
    }
    indexes.push({ path, includes, ...(typeof value.repo === 'string' ? { repo: value.repo } : {}) })
    if (isRecord(value.overlays))
      for (const [id, overlay] of Object.entries(value.overlays))
        if (isRecord(overlay)) overlays.push({ id, index: path, value: overlay })
    const folder = owningFolder(folderPaths, path)
    for (const page of Array.isArray(value.pages) ? value.pages : [])
      for (const board of isRecord(page) && Array.isArray(page.boards) ? page.boards : [])
        if (isRecord(board)) {
          const id = entryId(board)
          entries.push({
            ...(id ? { id } : {}),
            index: path,
            folder,
            effective: { ...defaults, ...board },
            paths: entryPaths(path, board)
          })
        }
  }

  const applied = entries.map((entry): CatalogueEntry => {
    const matching = overlays.filter((overlay) => overlay.id === entry.id)
    return {
      ...entry,
      effective: Object.assign({}, entry.effective, ...matching.map((overlay) => overlay.value)),
      paths: [...entry.paths, ...matching.flatMap((overlay) => entryPaths(overlay.index, overlay.value))]
    }
  })
  for (const entry of applied) for (const path of entry.paths) listed.add(path)

  const missing = [
    ...indexes.flatMap((index) =>
      index.includes.flatMap(({ resolved }) =>
        resolved.startsWith('..') || !existsSync(join(repository, resolved))
          ? [{ path: resolved, index: index.path }]
          : []
      )
    ),
    ...applied.flatMap((entry) =>
      entry.paths.flatMap((path) =>
        path.startsWith('..') || !existsSync(join(repository, path)) ? [{ path, index: entry.index }] : []
      )
    )
  ]
  const uniqueMissing = [...new Map(missing.map((item) => [`${item.index}\0${item.path}`, item])).values()]

  const pages = new Map<string, string>()
  for (const folder of folders)
    if (folder.page) pages.set(folder.page, readFileSync(join(repository, folder.page), 'utf8'))

  return {
    exists: true,
    folders,
    indexes,
    entries: applied,
    overlays: overlays.map(({ id, index }) => ({ id, index })),
    listed,
    missing: uniqueMissing,
    pages
  }
}

const words = (folder: string): string => {
  const name = posix.basename(folder).replace(/[-_]+/g, ' ').trim()
  return name ? `${name.charAt(0).toUpperCase()}${name.slice(1)}` : 'Design'
}

/** A new folder page: the narrative's opening, pointing at the sidecar beside it. */
export const pageSkeleton = (folder: string): string =>
  `# ${folder === DESIGN_ROOT ? 'Design' : words(folder)}\n\nWhat stands here, the decisions behind it and what was considered. The sidecar beside this page, [\`${SIDECAR}\`](${SIDECAR}), lists each design with its technical details.\n`

/** A new, empty sidecar for a design folder that has none. */
export const SIDECAR_SKELETON = `{\n  "ki-document-type": "${CATALOGUE_TYPE}",\n  "pages": []\n}\n`

export type CatalogueProposal = {
  readonly writes: readonly ConformWrite[]
  readonly commands: readonly ConformCommand[]
}

/**
 * The structural repair: rename each earlier index to `_index.json`, rewriting the includes that name it, give
 * `docs/design/` a sidecar when it has none, and give each design folder its page. Writes land before commands run,
 * so an including index is rewritten in place and then renamed with the rest.
 */
export const planCatalogueConform = (repository: string, evidence: CatalogueEvidence): CatalogueProposal => {
  if (!evidence.exists) return { writes: [], commands: [] }
  const renames = new Map<string, string>()
  for (const folder of evidence.folders)
    if (folder.legacy && !folder.conflict) renames.set(folder.legacy, posix.join(folder.path, SIDECAR))

  const writes: ConformWrite[] = []
  for (const index of evidence.indexes) {
    const changed = index.includes.filter(({ resolved }) => renames.has(resolved))
    if (!changed.length || !isFile(join(repository, index.path))) continue
    let content = readFileSync(join(repository, index.path), 'utf8')
    for (const { written } of changed) {
      const renamed = posix.join(posix.dirname(written), SIDECAR)
      content = content.split(JSON.stringify(written)).join(JSON.stringify(renamed))
    }
    writes.push({ path: index.path, content })
  }

  const root = evidence.folders.find((folder) => folder.path === DESIGN_ROOT)
  if (root && !root.index)
    writes.push({ path: posix.join(DESIGN_ROOT, SIDECAR), content: SIDECAR_SKELETON, create: true })
  for (const folder of evidence.folders)
    if (!folder.page)
      writes.push({ path: posix.join(folder.path, PAGE), content: pageSkeleton(folder.path), create: true })

  const commands = [...renames].map(([from, to]) => ({ program: 'mv', arguments: [from, to] }))
  return { writes, commands }
}
