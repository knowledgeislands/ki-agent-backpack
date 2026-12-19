import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { type Dirent, lstatSync, readdirSync, readFileSync, realpathSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, isAbsolute, join, relative, resolve, sep } from 'node:path'

/** The vendoring verbs every sync paragraph names. */
export const VERBS = ['verify', 'drift', 'sync', 'defer'] as const

/**
 * The release window's working default, the owner's example: three releases behind the newest, or 14 days since the
 * oldest release not taken. Change the window here and in the standard's section 4.15 together.
 */
export const WINDOW_RELEASES = 3
export const WINDOW_DAYS = 14
/** A deferral older than this many releases becomes a query to the owner. */
export const DEFERRAL_RELEASES = 2

/** Names a package's vendoring tools never digest, the union of the lock tools' own lists. */
const LOCK_IGNORED = new Set(['node_modules', '.DS_Store', 'dist', '.cache', '.turbo'])
/** Folders a walk of the consumer never enters when Git cannot list its tracked files. */
const WALK_IGNORED = new Set([
  ...LOCK_IGNORED,
  '.git',
  '_site',
  'build',
  'coverage',
  'out',
  '.wrangler',
  '.next',
  '.astro',
  '.svelte-kit'
])
/** Source and asset files a copy of a vendored file could be; data and documents are left out. */
const COPY_EXTENSIONS =
  /\.(?:[cm]?js|[cm]?ts|jsx|tsx|css|scss|sass|less|html|njk|liquid|svg|png|jpe?g|gif|webp|avif|ico|woff2?|ttf|otf)$/i
/** Code and style only, the files the two-site comparison reads. */
const CODE_EXTENSIONS = /\.(?:[cm]?js|[cm]?ts|jsx|tsx|css|scss|sass|less|html|njk|liquid)$/i
/** A tool's configuration file, such as `vitest.config.ts` or `.dependency-cruiser.cjs`. */
const TOOL_CONFIGURATION =
  /(?:^|\/)(?:[^/]+\.config\.[cm]?[jt]s|\.[^/]+rc\.[cm]?[jt]s|\.dependency-cruiser\.[cm]?[jt]s)$/
const STYLE_EXTENSIONS = /\.(?:css|scss|sass|less)$/i
/** Files below this size are too generic to call a copy. */
const MIN_COPY_BYTES = 128
const MAX_COPY_BYTES = 4 * 1024 * 1024

export type Deferral = { readonly version: string; readonly reason: string }

export type ConsumerLock = {
  /** The lock format: 1 held one flat `files` map for `packages/<name>/`; 2 lists its `packages`, each with its own map. */
  readonly version: number
  /** The package folders the lock vendors, under `packages/`; a version 1 lock holds only the one it is named for. */
  readonly packages: readonly string[]
  readonly release: string | null
  readonly revision: string | null
  readonly source: string | null
  /** The folder of the source repository the copy is built from, for a copy not released from a package repository. */
  readonly path: string | null
  /** Files the host may add or edit beside the copy, declared by the lock, relative to the package folder. */
  readonly host: readonly string[]
  /** SHA-256 by path inside each package folder, by package folder. */
  readonly files: Readonly<Record<string, Readonly<Record<string, string>>>>
  readonly deferred: readonly Deferral[]
}

export type TreeComparison = {
  readonly modified: readonly string[]
  readonly missing: readonly string[]
  readonly extra: readonly string[]
}

export type Release = { readonly version: string; readonly date: string }

/** The package's own checkout, and how it was found: the lock's `source`, the local registry or the tool's variable. */
export type PackageCheckout = { readonly path: string; readonly via: string; readonly releases: readonly Release[] }

/** The sync paragraph a consumer must carry, and where its words were read. */
export type CanonicalParagraph = { readonly text: string; readonly from: string }

/** One package this repository consumes: a root `<name>-lock.json` beside `packages/<name>/`. */
export type ConsumedPackage = {
  readonly name: string
  readonly lockFile: string
  /** The folders under `packages/` the lock vendors: the package itself, or a version 2 lock's listed packages. */
  readonly folders: readonly string[]
  /** The family the package belongs to, such as `stoa` or `tessera`, from its source repository's name. */
  readonly family: string
  readonly lock: ConsumerLock | null
  readonly lockFault: string | null
  /**
   * Whether the lock is under the vendoring contract: it records a release of a `packages-*` repository. Another
   * locked copy, such as a graph vendored from a principal repository, is read the same way but only warns.
   */
  readonly contract: boolean
  /**
   * Whether the lock is a verified source contract for a copy built from a repository that is not a `packages-*`
   * one, such as a graph generated from a principal repository's folder: it declares that `source`, the `path` inside
   * it and the full 40-hex `revision` the copy was built at, and records the hash of every file. Such a copy has no
   * release tag and no sync paragraph to hold; its hashes and its `verify` in `test` are still checked.
   */
  readonly derived: boolean
  readonly tree: TreeComparison | null
  readonly canonical: CanonicalParagraph | null
  /** Whether `AGENTS.md` holds the canonical text word for word; `null` when no canonical text could be read. */
  readonly carriesExact: boolean | null
  /** Whether a paragraph in `AGENTS.md` names the vendored path, or a glob covering it, and every vendoring verb. */
  readonly carriesStructural: boolean
  /** Whether the `test` script, directly or through the scripts it runs, runs the package's `verify`. */
  readonly verifyInTest: boolean
  /** The `self:<name>:verify` script conform adds where it is missing, or `null` when it exists or no tool is found. */
  readonly verifyScript: string | null
  /** `null` without a root `turbo.json`; otherwise whether it lists the lock as a dependency. */
  readonly turboListsLock: boolean | null
  readonly turboFault: string | null
  readonly checkout: PackageCheckout | null
  /** Tracked files outside every vendored folder whose bytes match a file this lock records. */
  readonly copies: readonly { readonly path: string; readonly of: string }[]
  /** Code and style files this repository shares byte for byte with another consumer of the package. */
  readonly shared: readonly { readonly path: string; readonly with: readonly string[] }[]
  /** The other consumers of the package, among the checkouts the local registry lists. */
  readonly siblings: readonly string[]
  /** The dates of each commit that changed the release this lock records, newest first; `null` without Git history. */
  readonly rollForwards: readonly string[] | null
}

/** Rules in this repository's own styles on a family's classes, and its custom properties used. */
export type FamilyStyle = {
  readonly family: string
  readonly rules: readonly { readonly path: string; readonly count: number }[]
  readonly tokens: number
  readonly important: number
}

export type ConsumerEvidence = {
  readonly consumed: readonly ConsumedPackage[]
  readonly styles: readonly FamilyStyle[]
}

const kind = (path: string): 'missing' | 'file' | 'directory' | 'other' => {
  try {
    const state = lstatSync(path)
    if (state.isSymbolicLink()) return 'other'
    return state.isFile() ? 'file' : state.isDirectory() ? 'directory' : 'other'
  } catch {
    return 'missing'
  }
}

const readText = (path: string): string | null => (kind(path) === 'file' ? readFileSync(path, 'utf8') : null)

const escapePattern = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const git = (cwd: string, args: readonly string[]): string | null => {
  try {
    return execFileSync('git', ['-C', cwd, ...args], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      maxBuffer: 1 << 28
    })
  } catch {
    return null
  }
}

export const digest = (content: string | Buffer): string => createHash('sha256').update(content).digest('hex')

/** Compares two semantic versions, `0.10.0` above `0.9.1`; pre-release suffixes are ignored. */
export const compareVersions = (a: string, b: string): number => {
  const parts = (version: string) => version.split(/[-+]/)[0]?.split('.').map(Number) ?? []
  const [left, right] = [parts(a), parts(b)]
  for (let index = 0; index < 3; index++) {
    const difference = (left[index] ?? 0) - (right[index] ?? 0)
    if (difference) return difference
  }
  return 0
}

/**
 * Whether a quoted paragraph is about the package: the first `packages/<path>/` it names, exactly or through a `*` glob
 * over the name such as `tessera*`, is the package's. A later path is only a dependency the paragraph mentions, such as
 * `tower-elements` needing `packages/tower-game-data/` beside it, and does not make the paragraph that package's.
 */
export const namesPackage = (text: string, packageName: string): boolean => {
  const path = /packages\/([\w.*-]+)\//.exec(text)?.[1]
  return path !== undefined && new RegExp(`^${path.split('*').map(escapePattern).join('[\\w.-]*')}$`).test(packageName)
}

const namesEveryVerb = (text: string): boolean => VERBS.every((verb) => new RegExp(`\\b${verb}\\b`).test(text))

/** The block quotations in a document, each joined to one line with its `>` markers removed. */
export const blockQuotations = (document: string): string[] =>
  document
    .split(/\n(?!>)/)
    .map((block) =>
      block
        .split('\n')
        .filter((line) => line.startsWith('>'))
        .map((line) => line.replace(/^>\s?/, ''))
        .join(' ')
    )
    .filter((quotation) => quotation.trim() !== '')

/** The block quotations that name the package's path, or a glob covering it, and every vendoring verb. */
export const syncQuotations = (document: string, packageName: string): string[] =>
  blockQuotations(document).filter((quotation) => namesPackage(quotation, packageName) && namesEveryVerb(quotation))

/** Whitespace collapsed and block-quotation markers dropped, so wording is compared and layout is not. */
export const normaliseWords = (text: string): string =>
  text
    .split('\n')
    .map((line) => line.replace(/^\s*>\s?/, ''))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim()

/** The paragraphs of a document, quotation markers dropped, separated by blank lines. */
const paragraphs = (document: string): string[] =>
  document
    .split(/\n\s*(?:>\s*)?\n/)
    .map(normaliseWords)
    .filter(Boolean)

/** Whether a paragraph of the guidance names the package's path and every vendoring verb. */
export const carriesSyncStructure = (guidance: string, packageName: string): boolean =>
  paragraphs(guidance).some((paragraph) => namesPackage(paragraph, packageName) && namesEveryVerb(paragraph))

const SHA256 = /^[0-9a-f]{64}$/
const isHashMap = (value: unknown): value is Record<string, string> =>
  !!value &&
  typeof value === 'object' &&
  !Array.isArray(value) &&
  Object.values(value).every((hash) => typeof hash === 'string' && SHA256.test(hash))
const isFolderName = (name: unknown): name is string =>
  typeof name === 'string' && /^[\w.-]+$/.test(name) && name !== '.' && name !== '..'

/** Reads a lock of version 1 (one flat `files` map for the package it is named for) or 2 (grouped by package). */
const readLock = (path: string, name: string): { lock: ConsumerLock | null; fault: string | null } => {
  const text = readText(path)
  if (text === null) return { lock: null, fault: 'the lock cannot be read' }
  let raw: Record<string, unknown>
  try {
    raw = JSON.parse(text) as Record<string, unknown>
  } catch {
    return { lock: null, fault: 'the lock is not valid JSON' }
  }
  const files = raw.files
  if (!files || typeof files !== 'object' || Array.isArray(files))
    return { lock: null, fault: 'the lock records no `files` map of SHA-256 hashes' }
  let packages: string[] = [name]
  let grouped: Record<string, Record<string, string>>
  if (raw.version === 2) {
    const listed = raw.packages
    if (!Array.isArray(listed) || !listed.length || !listed.every(isFolderName))
      return { lock: null, fault: 'the version 2 lock lists no `packages`, or one that is not a folder name' }
    packages = listed as string[]
    const byPackage = files as Record<string, unknown>
    if (!packages.every((folder) => isHashMap(byPackage[folder])))
      return {
        lock: null,
        fault: 'the lock holds a file entry that is not a SHA-256 hash, or lists a package with no files map'
      }
    grouped = Object.fromEntries(packages.map((folder) => [folder, byPackage[folder] as Record<string, string>]))
  } else {
    if (!isHashMap(files)) return { lock: null, fault: 'the lock holds a file entry that is not a SHA-256 hash' }
    grouped = { [name]: files }
  }
  const text_ = (value: unknown): string | null => (typeof value === 'string' && value.trim() ? value : null)
  const deferred = Array.isArray(raw.deferred)
    ? raw.deferred.flatMap((entry) => {
        const record = entry as Record<string, unknown> | null
        const version = text_(record?.version)
        return version ? [{ version, reason: text_(record?.reason) ?? '' }] : []
      })
    : []
  return {
    lock: {
      version: raw.version === 2 ? 2 : 1,
      packages,
      release: text_(raw.release),
      revision: text_(raw.revision),
      source: text_(raw.source),
      path: text_(raw.path),
      host: Array.isArray(raw.host) ? raw.host.filter((entry): entry is string => typeof entry === 'string') : [],
      files: grouped,
      deferred
    },
    fault: null
  }
}

/** Every file under a vendored folder, as its lock tool lists it, with its SHA-256. */
const digestTree = (directory: string): Record<string, string> => {
  const out: Record<string, string> = {}
  const walk = (at: string) => {
    for (const entry of readdirSync(at, { withFileTypes: true })) {
      if (LOCK_IGNORED.has(entry.name)) continue
      const path = join(at, entry.name)
      if (entry.isDirectory()) walk(path)
      else if (entry.isFile()) out[relative(directory, path).split(sep).join('/')] = digest(readFileSync(path))
    }
  }
  walk(directory)
  return out
}

/** The folders under `packages/` that are the lock name's own: `stoa` and `stoa-<more>` for `stoa-lock.json`. */
const familyFolders = (root: string, name: string): string[] => {
  try {
    return readdirSync(join(root, 'packages'))
      .filter(
        (entry) =>
          (entry === name || entry.startsWith(`${name}-`)) && kind(join(root, 'packages', entry)) === 'directory'
      )
      .sort()
  } catch {
    return []
  }
}

/**
 * The folder that stands for a lock's package: `packages/<name>/` where it exists, else the family's folder that ships
 * the lock tool (`stoa-base-elements` for `stoa-lock.json`), else its first folder; `null` where there is none.
 */
const baseFolder = (root: string, name: string): string | null => {
  if (kind(join(root, 'packages', name)) === 'directory') return name
  const folders = familyFolders(root, name)
  return folders.find((folder) => kind(join(root, 'packages', folder, 'tooling')) === 'directory') ?? folders[0] ?? null
}

/**
 * Every vendored folder against what the lock records for it. A version 2 lock lists its packages, so paths are
 * reported as `<package>/<file>`, and a folder of the lock's name or `<name>-*` that it does not list is extra.
 */
const compareLock = (root: string, name: string, lock: ConsumerLock): TreeComparison => {
  const modified: string[] = []
  const missing: string[] = []
  const extra: string[] = []
  const host = new Set(lock.host)
  for (const folder of lock.packages) {
    const dir = join(root, 'packages', folder)
    const found = compareTree(lock.files[folder] ?? {}, kind(dir) === 'directory' ? digestTree(dir) : {})
    // Files the lock declares as the host's, and files Git ignores, are never extra.
    const ignored = new Set(gitIgnored(root, dir))
    const label = (file: string) => (lock.version === 2 ? `${folder}/${file}` : file)
    modified.push(...found.modified.map(label))
    missing.push(...found.missing.map(label))
    extra.push(...found.extra.filter((file) => !host.has(file) && !ignored.has(file)).map(label))
  }
  if (lock.version === 2)
    extra.push(
      ...familyFolders(root, name)
        .filter((folder) => !lock.packages.includes(folder))
        .map((folder) => `${folder}/ (not in the lock's packages)`)
    )
  return { modified, missing, extra }
}

/** Paths under a folder, relative to it, that Git ignores; empty where Git cannot say. */
const gitIgnored = (root: string, directory: string): string[] => {
  const listed = git(directory, ['ls-files', '-z', '--others', '--ignored', '--exclude-standard'])
  return listed === null || kind(join(root, '.git')) === 'missing' ? [] : listed.split('\0').filter(Boolean)
}

export const compareTree = (
  locked: Readonly<Record<string, string>>,
  actual: Record<string, string>
): TreeComparison => ({
  modified: Object.keys(locked).filter((file) => file in actual && actual[file] !== locked[file]),
  missing: Object.keys(locked).filter((file) => !(file in actual)),
  extra: Object.keys(actual).filter((file) => !(file in locked))
})

/** The repository's tracked files, or every file a walk finds outside build output when Git cannot list them. */
export const repositoryFiles = (root: string): string[] => {
  const listed = git(root, ['ls-files', '-z', '--cached', '--others', '--exclude-standard'])
  if (listed !== null && kind(join(root, '.git')) !== 'missing')
    return listed
      .split('\0')
      .filter(Boolean)
      .filter((path) => kind(join(root, path)) === 'file')
  const out: string[] = []
  const walk = (at: string) => {
    let entries: Dirent[] = []
    try {
      entries = readdirSync(at, { withFileTypes: true })
    } catch {
      return
    }
    for (const entry of entries) {
      if (WALK_IGNORED.has(entry.name)) continue
      const path = join(at, entry.name)
      if (entry.isDirectory()) walk(path)
      else if (entry.isFile()) out.push(relative(root, path).split(sep).join('/'))
    }
  }
  walk(root)
  return out.sort()
}

const sizedDigest = (path: string): string | null => {
  try {
    const size = lstatSync(path).size
    if (size < MIN_COPY_BYTES || size > MAX_COPY_BYTES) return null
    return digest(readFileSync(path))
  } catch {
    return null
  }
}

/** The packages this repository consumes: each root `<name>-lock.json` beside a `packages/<name>/` folder. */
export const consumedNames = (root: string): string[] => {
  let names: string[] = []
  try {
    names = readdirSync(root)
      .map((entry) => /^(.+)-lock\.json$/.exec(entry)?.[1])
      .filter((name): name is string => name !== undefined)
  } catch {
    return []
  }
  // A family lock names no folder of its own once the base is renamed: `stoa-lock.json` covers `packages/stoa-base-elements/`.
  return names
    .filter((name) => kind(join(root, 'packages', name)) === 'directory' || familyFolders(root, name).length > 0)
    .sort()
}

const familyOf = (name: string, lock: ConsumerLock | null): string => {
  const source = lock?.source ? basename(lock.source) : ''
  return source.startsWith('packages-') && source.length > 'packages-'.length
    ? source.slice('packages-'.length)
    : (name.split('-')[0] ?? name)
}

/** The local registry: `$KI_STATE_HOME`, else `$XDG_STATE_HOME/ki`, else `~/.local/state/ki`, as `ki` keeps it. */
export const registryPath = (userHome: string): string => {
  if (process.env.KI_STATE_HOME) return join(resolve(process.env.KI_STATE_HOME), 'registry.toml')
  const stateHome = process.env.XDG_STATE_HOME ? resolve(process.env.XDG_STATE_HOME) : join(userHome, '.local', 'state')
  return join(stateHome, 'ki', 'registry.toml')
}

/** A checkout the local registry lists, by the repository name it is registered under and its remote's last part. */
export type RegisteredCheckout = { readonly names: readonly string[]; readonly path: string }

/** The checkouts the local registry lists; none where it is absent or unreadable. */
export const readRegistry = (path: string): RegisteredCheckout[] => {
  const text = readText(path)
  if (text === null) return []
  let document: Record<string, unknown>
  try {
    document = Bun.TOML.parse(text) as Record<string, unknown>
  } catch {
    return []
  }
  const repositories = document.repositories
  if (!repositories || typeof repositories !== 'object') return []
  return Object.entries(repositories as Record<string, unknown>).flatMap(([key, value]) => {
    const entry = (value ?? {}) as Record<string, unknown>
    if (typeof entry.path !== 'string' || !isAbsolute(entry.path) || kind(entry.path) !== 'directory') return []
    const remote = typeof entry.repository === 'string' ? basename(entry.repository).replace(/\.git$/, '') : ''
    return [{ names: [...new Set([key, remote].filter(Boolean))], path: entry.path }]
  })
}

/** The checkout variable a package's vendored tool reads, such as `STOA_CHECKOUT`, or `null` where it names none. */
const checkoutVariable = (root: string, name: string): string | null => {
  const base = baseFolder(root, name)
  if (base === null) return null
  const folder = join(root, 'packages', base, 'tooling')
  let tools: string[] = []
  try {
    tools = readdirSync(folder).filter((file) => /\.[cm]?[jt]s$/.test(file) && !/\.test\.[jt]s$/.test(file))
  } catch {
    return null
  }
  for (const file of tools) {
    const found = /process\.env(?:\.([A-Z][A-Z0-9_]*_CHECKOUT)\b|\[['"]([A-Z][A-Z0-9_]*_CHECKOUT)['"]\])/.exec(
      readText(join(folder, file)) ?? ''
    )
    if (found) return found[1] ?? found[2] ?? null
  }
  return null
}

const sameFolder = (left: string, right: string): boolean => {
  try {
    return realpathSync(left) === realpathSync(right)
  } catch {
    return resolve(left) === resolve(right)
  }
}

/**
 * The package's checkout, by a bounded lookup that never searches the disk: the lock's `source` read as a path from
 * the repository, then the checkout the local registry lists under that name, then the variable the vendored tool
 * reads, such as `STOA_CHECKOUT`.
 */
const findCheckout = (
  root: string,
  name: string,
  lock: ConsumerLock | null,
  registry: readonly RegisteredCheckout[]
): PackageCheckout | null => {
  if (!lock?.source) return null
  const sourceName = basename(lock.source)
  const variable = checkoutVariable(root, name)
  const fromVariable = variable ? process.env[variable] : undefined
  const candidates: { path: string; via: string }[] = [
    { path: resolve(root, lock.source), via: `the lock's source, ${lock.source}` },
    ...registry
      .filter((entry) => entry.names.includes(sourceName))
      .map((entry) => ({ path: entry.path, via: `the local registry's ${sourceName}` })),
    ...(variable && fromVariable ? [{ path: resolve(fromVariable), via: variable }] : [])
  ]
  for (const { path, via } of candidates) {
    if (baseFolder(path, name) === null || kind(join(path, '.git')) === 'missing') continue
    const listed = git(path, ['tag', '--list', 'v*', '--format=%(refname:short)%09%(creatordate:short)'])
    if (listed === null) continue
    const releases = listed
      .split('\n')
      .flatMap((line) => {
        const [tag, date] = line.split('\t')
        const version = /^v(\d+\.\d+\.\d+)$/.exec(tag ?? '')?.[1]
        return version && date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? [{ version, date }] : []
      })
      .sort((a, b) => compareVersions(a.version, b.version))
    return { path, via, releases }
  }
  return null
}

/** The sync paragraph's words: the package's `AGENTS.md` at the locked revision, or offline the vendored copy's README. */
const findCanonical = (
  root: string,
  name: string,
  lock: ConsumerLock | null,
  checkout: PackageCheckout | null
): CanonicalParagraph | null => {
  if (checkout && lock?.revision) {
    const agents = git(checkout.path, ['show', `${lock.revision}:AGENTS.md`])
    const published = agents === null ? undefined : syncQuotations(agents, name)[0]
    if (published) return { text: published, from: `the package's AGENTS.md at ${lock.revision.slice(0, 7)}` }
  }
  const base = baseFolder(root, name)
  const readme = base === null ? null : readText(join(root, 'packages', base, 'README.md'))
  const vendored = readme === null ? undefined : syncQuotations(readme, name)[0]
  return vendored ? { text: vendored, from: `packages/${base}/README.md` } : null
}

type Scripts = Readonly<Record<string, string>>

const readScripts = (root: string): Scripts | null => {
  const text = readText(join(root, 'package.json'))
  if (text === null) return null
  try {
    const scripts = (JSON.parse(text) as { scripts?: Record<string, unknown> }).scripts ?? {}
    return Object.fromEntries(Object.entries(scripts).filter(([, value]) => typeof value === 'string')) as Record<
      string,
      string
    >
  } catch {
    return null
  }
}

/** Whether a script, or a script it runs by `bun run`, `npm run` or `pnpm run`, runs the package's `verify`. */
export const runsVerify = (scripts: Scripts, name: string, script = 'test', depth = 0): boolean => {
  const body = scripts[script]
  if (body === undefined || depth > 3) return false
  const direct = new RegExp(
    `\\bself:${escapePattern(name)}:verify\\b|packages/${escapePattern(name)}(?:-[\\w-]+)?/[\\w./-]+\\.[cm]?[jt]s\\s+verify\\b`
  )
  if (direct.test(body)) return true
  return [...body.matchAll(/\b(?:bun|npm|pnpm|yarn)\s+(?:run\s+)?([\w:.-]+)/g)].some(
    ([, called]) => called !== undefined && called !== script && runsVerify(scripts, name, called, depth + 1)
  )
}

/** The vendoring tool's `verify` command, from the one tool beside the lock tool that offers it. */
const verifyCommand = (root: string, name: string): string | null => {
  const base = baseFolder(root, name)
  if (base === null) return null
  const folder = join(root, 'packages', base, 'tooling')
  let tools: string[] = []
  try {
    tools = readdirSync(folder).filter(
      (file) => /\.(?:js|ts)$/.test(file) && !/^lock\./.test(file) && !file.endsWith('.test.ts')
    )
  } catch {
    return null
  }
  const offering = tools.filter((file) => /\bverify\b/.test(readText(join(folder, file)) ?? ''))
  return offering.length === 1 ? `bun packages/${base}/tooling/${offering[0]} verify` : null
}

/** `turbo.json` parsed as Turborepo reads it, with Bun's JSONC reader: comments and trailing commas are allowed. */
export const parseTurbo = (text: string): Record<string, unknown> | null => {
  try {
    const value = Bun.JSONC.parse(text) as unknown
    return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : null
  } catch {
    return null
  }
}

/** Whether `turbo.json` lists the lock in `globalDependencies` or a task's `inputs`, by name or by a glob covering it. */
export const turboLists = (turbo: Record<string, unknown>, lockFile: string): boolean => {
  const covers = (entry: unknown) =>
    typeof entry === 'string' &&
    new RegExp(
      `^(?:\\$TURBO_ROOT\\$/)?${entry
        .replace(/^\$TURBO_ROOT\$\//, '')
        .split('*')
        .map(escapePattern)
        .join('[^/]*')}$`
    ).test(lockFile)
  const global = Array.isArray(turbo.globalDependencies) ? turbo.globalDependencies : []
  const tasks = (turbo.tasks ?? turbo.pipeline) as Record<string, { inputs?: unknown }> | undefined
  const inputs = Object.values(tasks ?? {}).flatMap((task) => (Array.isArray(task?.inputs) ? task.inputs : []))
  return [...global, ...inputs].some(covers)
}

/** Rules whose selector names one of the family's classes, `.stoa-header__brand` for `stoa`, outside comments. */
export const countFamilyRules = (css: string, family: string): { rules: number; tokens: number; important: number } => {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, '')
  const klass = new RegExp(`\\.${escapePattern(family)}-[\\w-]`)
  const rules = [...text.matchAll(/([^{};]+)\{/g)].filter(([, selector]) => {
    const trimmed = (selector ?? '').trim()
    return !trimmed.startsWith('@') && klass.test(trimmed)
  }).length
  const tokens = [...text.matchAll(new RegExp(`--${escapePattern(family)}-[\\w-]+\\s*:`, 'g'))].length
  const important = [...text.matchAll(/!important\b/g)].length
  return { rules, tokens, important }
}

/** The folders every lock vendors, under `packages/`: a version 2 lock's listed packages, else the package itself. */
const vendoredFolders = (root: string, names: readonly string[]): string[] => [
  ...new Set(names.flatMap((name) => readLock(join(root, `${name}-lock.json`), name).lock?.packages ?? [name]))
]
const vendoredPrefixes = (root: string, names: readonly string[]): string[] =>
  vendoredFolders(root, names).map((folder) => `packages/${folder}/`)
const outsideVendored = (path: string, prefixes: readonly string[]): boolean =>
  !prefixes.some((prefix) => path.startsWith(prefix)) && !path.split('/').includes('node_modules')

const codeDigests = (root: string, names: readonly string[]): Map<string, string> => {
  const prefixes = vendoredPrefixes(root, names)
  const out = new Map<string, string>()
  for (const path of repositoryFiles(root)) {
    // Root files and tool configurations are the house's repository scaffolding, alike in every repository.
    if (!path.includes('/') || TOOL_CONFIGURATION.test(path)) continue
    if (!CODE_EXTENSIONS.test(path) || !outsideVendored(path, prefixes)) continue
    const hash = sizedDigest(join(root, path))
    if (hash) out.set(path, hash)
  }
  return out
}

/** Gather the consumer evidence for every package this repository holds a lock for. */
export const gatherConsumerEvidence = (root: string, userHome: string = homedir()): ConsumerEvidence => {
  const names = consumedNames(root)
  if (!names.length) return { consumed: [], styles: [] }
  const prefixes = vendoredPrefixes(root, names)
  const files = repositoryFiles(root).filter((path) => outsideVendored(path, prefixes))
  const guidance = readText(join(root, 'AGENTS.md')) ?? ''
  const scripts = readScripts(root)
  const turboText = readText(join(root, 'turbo.json'))
  let turbo: Record<string, unknown> | null = null
  let turboFault: string | null = null
  if (turboText !== null) {
    turbo = parseTurbo(turboText)
    if (turbo === null) turboFault = '`turbo.json` does not parse, so its dependencies cannot be read'
  }
  const fileDigests = new Map<string, string>()
  for (const path of files) {
    if (!COPY_EXTENSIONS.test(path)) continue
    const hash = sizedDigest(join(root, path))
    if (hash) fileDigests.set(path, hash)
  }
  let ownCode: Map<string, string> | null = null
  const registry = readRegistry(registryPath(userHome))
  const consumed = names.map((name): ConsumedPackage => {
    const lockFile = `${name}-lock.json`
    const { lock, fault } = readLock(join(root, lockFile), name)
    const tree = lock ? compareLock(root, name, lock) : null
    const checkout = findCheckout(root, name, lock, registry)
    const canonical = findCanonical(root, name, lock, checkout)
    const lockedHashes = new Map<string, string>()
    for (const [folder, locked] of Object.entries(lock?.files ?? {}))
      for (const [file, hash] of Object.entries(locked))
        if (COPY_EXTENSIONS.test(file)) lockedHashes.set(hash, `${folder}/${file}`)
    const copies = [...fileDigests]
      .filter(([, hash]) => lockedHashes.has(hash))
      .map(([path, hash]) => ({ path, of: `packages/${lockedHashes.get(hash)}` }))
    const siblings = [...new Set(registry.map((entry) => entry.path))].filter(
      (path) =>
        !sameFolder(path, root) &&
        kind(join(path, lockFile)) === 'file' &&
        baseFolder(path, name) !== null &&
        // A Git worktree is another checkout of a repository already counted, not another site.
        kind(join(path, '.git')) !== 'file'
    )
    const sharedWith = new Map<string, string[]>()
    if (siblings.length) {
      ownCode ??= codeDigests(root, names)
      for (const sibling of siblings) {
        const theirs = new Set(codeDigests(sibling, consumedNames(sibling)).values())
        for (const [path, hash] of ownCode)
          if (theirs.has(hash)) sharedWith.set(path, [...(sharedWith.get(path) ?? []), sibling])
      }
    }
    const history =
      kind(join(root, '.git')) === 'missing' ? null : git(root, ['log', '--format=%cs', '-G"release"', '--', lockFile])
    return {
      name,
      lockFile,
      folders: lock?.version === 2 ? lock.packages : [name],
      family: familyOf(name, lock),
      lock,
      lockFault: fault,
      contract: lock?.release != null && basename(lock.source ?? '').startsWith('packages-'),
      derived:
        !!lock?.source &&
        !basename(lock.source).startsWith('packages-') &&
        lock.release === null &&
        lock.path !== null &&
        /^[0-9a-f]{40}$/.test(lock.revision ?? '') &&
        Object.values(lock.files).every((map) => Object.keys(map).length > 0),
      tree,
      canonical,
      carriesExact: canonical ? normaliseWords(guidance).includes(normaliseWords(canonical.text)) : null,
      carriesStructural: carriesSyncStructure(guidance, name),
      verifyInTest: scripts !== null && runsVerify(scripts, name),
      verifyScript: scripts && scripts[`self:${name}:verify`] === undefined ? verifyCommand(root, name) : null,
      turboListsLock: turboText === null ? null : turbo !== null && turboLists(turbo, lockFile),
      turboFault,
      checkout,
      copies,
      shared: [...sharedWith].map(([path, with_]) => ({
        path,
        with: with_.map((sibling) =>
          relative(resolve(root, '..', '..'), sibling)
            .split(sep)
            .join('/')
        )
      })),
      siblings: siblings.map((sibling) =>
        relative(resolve(root, '..', '..'), sibling)
          .split(sep)
          .join('/')
      ),
      rollForwards: history === null ? null : history.split('\n').filter(Boolean)
    }
  })
  const families = [...new Set(consumed.map((entry) => entry.family))]
  const styleFiles = files.filter((path) => STYLE_EXTENSIONS.test(path))
  const styles = families.map((family): FamilyStyle => {
    const rules: { path: string; count: number }[] = []
    let tokens = 0
    let important = 0
    for (const path of styleFiles) {
      const counted = countFamilyRules(readText(join(root, path)) ?? '', family)
      if (counted.rules) rules.push({ path, count: counted.rules })
      tokens += counted.tokens
      if (counted.rules) important += counted.important
    }
    return { family, rules, tokens, important }
  })
  return { consumed, styles }
}

/** Where a consumer stands against the release window, read from its lock and the package's tags. */
export type WindowStanding =
  | { readonly state: 'no-checkout' }
  | { readonly state: 'no-release' }
  | { readonly state: 'current'; readonly latest: string }
  | { readonly state: 'within'; readonly behind: number; readonly days: number; readonly latest: string }
  | {
      readonly state: 'deferred'
      readonly behind: number
      readonly days: number
      readonly latest: string
      readonly deferral: Deferral
      readonly since: number
    }
  | {
      readonly state: 'stale-deferral'
      readonly behind: number
      readonly days: number
      readonly latest: string
      readonly deferral: Deferral
      readonly since: number
    }
  | { readonly state: 'outside'; readonly behind: number; readonly days: number; readonly latest: string }

const daysBetween = (from: string, to: Date): number =>
  Math.floor((to.getTime() - Date.parse(`${from}T00:00:00Z`)) / 86_400_000)

/**
 * A consumer is within the window while it is no more than three releases behind the newest, or the oldest release
 * it has not taken is no more than 14 days old. Outside it, a deferral on record of a release newer than the locked
 * one, with a reason, keeps it in order until more than two releases follow the deferred one.
 */
export const windowStanding = (entry: ConsumedPackage, today: Date = new Date()): WindowStanding => {
  if (!entry.checkout) return { state: 'no-checkout' }
  const locked = entry.lock?.release
  const latest = entry.checkout.releases.at(-1)
  if (!locked || !latest) return { state: 'no-release' }
  const newer = entry.checkout.releases.filter((release) => compareVersions(release.version, locked) > 0)
  if (!newer.length) return { state: 'current', latest: latest.version }
  const behind = newer.length
  const days = daysBetween(newer[0]?.date ?? latest.date, today)
  if (behind <= WINDOW_RELEASES || days <= WINDOW_DAYS) return { state: 'within', behind, days, latest: latest.version }
  const deferral = (entry.lock?.deferred ?? [])
    .filter((record) => record.reason.trim() !== '' && compareVersions(record.version, locked) > 0)
    .sort((a, b) => compareVersions(b.version, a.version))[0]
  if (!deferral) return { state: 'outside', behind, days, latest: latest.version }
  const since = entry.checkout.releases.filter(
    (release) => compareVersions(release.version, deferral.version) > 0
  ).length
  return {
    state: since > DEFERRAL_RELEASES ? 'stale-deferral' : 'deferred',
    behind,
    days,
    latest: latest.version,
    deferral,
    since
  }
}
