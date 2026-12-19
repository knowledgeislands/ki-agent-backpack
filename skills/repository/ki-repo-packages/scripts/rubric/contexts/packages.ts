import { lstatSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type {
  ConformWrite,
  RubricContextOptions,
  RubricPublicationContext,
  RubricSession
} from '../../shared/rubric.ts'
import {
  type ConsumedPackage,
  carriesSyncStructure,
  type FamilyStyle,
  gatherConsumerEvidence,
  namesPackage,
  parseTurbo,
  runsVerify,
  syncQuotations,
  turboLists
} from './consumer.ts'

/** The canonical toolkit catalogue schema, which toolkit repositories copy to `docs/design/catalogue.schema.json`. */
const CANONICAL_SCHEMA = join(
  dirname(fileURLToPath(import.meta.url)),
  '..',
  '..',
  '..',
  'references',
  'catalogue.schema.json'
)
const SCHEMA_COPY = 'docs/design/catalogue.schema.json'

const KNOWN_KEYS = new Set(['package', 'packages'])
const CONFIG_FILE = '.ki.toml'
const TABLE = 'ki-repo-packages'
// A consumer register in any of the formats a package repository has used; consumers are found by lock instead.
const REGISTERS = ['consumers.json5', 'consumers.json', 'consumers.yaml', 'consumers.yml', 'consumers.toml'] as const

/** Whether the declaration names the vendored packages: unset, malformed, or a list of single folder names. */
export type DeclarationState = 'unset' | 'invalid' | 'named'

/** One vendored package the declaration names. */
export type VendoredPackage = {
  readonly name: string
  /** Whether `packages/<name>/` is a physical folder. */
  readonly physical: boolean
  /** The package's release version, or `null` when its `package.json` carries none. */
  readonly version: string | null
  /** Whether its `tsconfig.json` extends another configuration; `null` when it has none. */
  readonly tsconfigExtends: boolean | null
  /** Whether `AGENTS.md` quotes a sync paragraph naming its path and every vendoring tool. */
  readonly syncParagraph: boolean
  /** Whether it ships a `custom-elements.json` manifest, which makes it a web component package. */
  readonly elementsManifest: boolean
}

/** What one workspace package under `packages/` shows of its toolkit catalogue. */
export type CataloguePackage = {
  /** The folder name under `packages/`. */
  readonly folder: string
  /** Whether `catalogue.json` is a file at the package root. */
  readonly present: boolean
  /** Whether the package's `exports` names `./catalogue.json`. */
  readonly inExports: boolean
  /** Whether the package's `files` lists `catalogue.json`. */
  readonly inFiles: boolean
  /** Why the catalogue cannot be read as a JSON object, or `null`. */
  readonly fault: string | null
  /** The catalogue's `catalogue` major, or `null` when it is absent or not a number. */
  readonly major: number | null
  /** The catalogue's `package.name` and `package.version`, or `null` where absent. */
  readonly catalogueName: string | null
  readonly catalogueVersion: string | null
  /** The package's own `package.json` `name` and `version`, or `null` where absent. */
  readonly name: string | null
  readonly version: string | null
}

/** The toolkit catalogue evidence of a repository that holds a copy of the canonical schema. */
export type CatalogueEvidence = {
  /** `match` when the copy is byte-identical to the canonical schema, `drift` when it differs, `unknown` when the canonical schema cannot be read here. */
  readonly copy: 'match' | 'drift' | 'unknown'
  readonly packages: readonly CataloguePackage[]
}

export type PackagesContext = {
  readonly rubric: RubricPublicationContext
  readonly unknownKeys: readonly string[]
  readonly declaration: DeclarationState
  /** Why a malformed declaration is malformed. */
  readonly declarationFault: string | null
  readonly packages: readonly VendoredPackage[]
  /** Whether the declaration uses the legacy single `package` key rather than the `packages` list. */
  readonly legacySingle: boolean
  /** Folders under `packages/` that ship their own lock tool, which the declaration does not list. */
  readonly unlisted: readonly string[]
  /** The version every present package carries, or `null` when one carries none or they differ. */
  readonly releaseVersion: string | null
  readonly changelogHasVersion: boolean
  /** Whether `apps/storybook/` is a folder, and whether its `package.json` has a `build` script. */
  readonly storybook: boolean
  readonly storybookBuild: boolean
  /** Whether the retired `apps/workbench/` is still present. */
  readonly workbench: boolean
  readonly registers: readonly string[]
  /** Whether the repository is a package repository: it declares the vendored packages or holds an unlocked one. */
  readonly packageRepository: boolean
  /** The packages this repository consumes, each a root `<name>-lock.json` beside `packages/<name>/`. */
  readonly consumed: readonly ConsumedPackage[]
  /** Rules in the repository's own styles on each consumed family's classes. */
  readonly styles: readonly FamilyStyle[]
  /** Toolkit catalogue evidence, or `null` where the repository holds no copy of the canonical schema. */
  readonly catalogue: CatalogueEvidence | null
  /** CONFORM: copy the canonical schema over a drifted copy at `docs/design/catalogue.schema.json`. */
  readonly conformCatalogueSchema: () => void
  /** CONFORM: carry the package's sync paragraph word for word in `AGENTS.md`. */
  readonly conformSyncParagraph: (name: string) => void
  /** CONFORM: run the package's `verify` in the `test` script, adding `self:<name>:verify` where it is missing. */
  readonly conformVerifyInTest: (name: string) => void
  /** CONFORM: list the lock in `turbo.json`'s `globalDependencies`. */
  readonly conformTurboEntry: (name: string) => void
  /** CONFORM: rewrite the legacy `package = "<name>"` in `.ki.toml` as `packages = ["<name>"]`. */
  readonly conformDeclarationList: () => void
}

const validName = (name: unknown): name is string =>
  typeof name === 'string' && name.trim() === name && name !== '' && !name.includes('/') && !name.startsWith('.')

/** Read `package = "<name>"` or `packages = ["<name>", ...]`, exactly one of them. */
export const readDeclaration = (
  configuration: Readonly<Record<string, unknown>>
): { state: DeclarationState; fault: string | null; names: readonly string[] } => {
  const one = configuration.package
  const several = configuration.packages
  if (one === undefined && several === undefined) return { state: 'unset', fault: null, names: [] }
  if (one !== undefined && several !== undefined)
    return { state: 'invalid', fault: 'Declare `package` or `packages`, not both.', names: [] }
  const names = one !== undefined ? [one] : Array.isArray(several) ? several : null
  if (!names || names.length === 0)
    return { state: 'invalid', fault: 'The `packages` key is not a non-empty list of folder names.', names: [] }
  if (!names.every(validName))
    return { state: 'invalid', fault: 'Each vendored package must be a single folder name.', names: [] }
  if (new Set(names).size !== names.length)
    return { state: 'invalid', fault: 'A vendored package is named twice.', names: [] }
  return { state: 'named', fault: null, names }
}

/** A folder is a vendored tree when it ships its own lock tool, `tooling/lock.*` or `lock.*`; repository-only workspaces do not. */
const LOCK_TOOLS = ['tooling/lock', 'lock'].flatMap((base) => ['js', 'mjs', 'cjs', 'ts'].map((ext) => `${base}.${ext}`))

const pathKind = (path: string): 'missing' | 'file' | 'directory' | 'other' => {
  try {
    const state = lstatSync(path)
    if (state.isSymbolicLink()) return 'other'
    return state.isFile() ? 'file' : state.isDirectory() ? 'directory' : 'other'
  } catch {
    return 'missing'
  }
}

const readText = (path: string): string | null => (pathKind(path) === 'file' ? readFileSync(path, 'utf8') : null)

const escapePattern = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const readVersion = (path: string): string | null => {
  const text = readText(path)
  if (text === null) return null
  try {
    const version = (JSON.parse(text) as { version?: unknown }).version
    return typeof version === 'string' && /^\d+\.\d+\.\d+(?:[-+][\w.-]+)?$/.test(version) ? version : null
  } catch {
    return null
  }
}

/** Whether a block quotation in the guidance names the vendored path, or a glob covering it, and every vendoring verb. */
export const publishesSyncParagraph = (guidance: string, packageName: string): boolean =>
  syncQuotations(guidance, packageName).length > 0

const readBuildScript = (path: string): boolean => {
  const text = readText(path)
  if (text === null) return false
  try {
    const scripts = (JSON.parse(text) as { scripts?: Record<string, unknown> }).scripts
    return typeof scripts?.build === 'string' && scripts.build.trim() !== ''
  } catch {
    return false
  }
}

/** Whether a root `<name>-lock.json` locks the folder: its own lock, or its family's `<family>-lock.json`. */
const lockedAtRoot = (root: string, folder: string): boolean => {
  try {
    return readdirSync(root).some((entry) => {
      const family = /^(.+)-lock\.json$/.exec(entry)?.[1]
      return (
        family !== undefined &&
        (folder === family || folder.startsWith(`${family}-`)) &&
        pathKind(join(root, entry)) === 'file'
      )
    })
  } catch {
    return false
  }
}

const vendoredFolders = (root: string): string[] => {
  try {
    return (
      readdirSync(join(root, 'packages'))
        .filter((name) => pathKind(join(root, 'packages', name)) === 'directory')
        .filter((name) => LOCK_TOOLS.some((tool) => pathKind(join(root, 'packages', name, tool)) === 'file'))
        // A consumer's own copy of another package is not this repository's to list: its lock, or its family's
        // lock (`stoa-lock.json` for `stoa-base-elements`), sits at the root.
        .filter((name) => !lockedAtRoot(root, name))
        .sort()
    )
  } catch {
    return []
  }
}

const readJsonObject = (path: string): { value: Record<string, unknown> | null; fault: string | null } => {
  const text = readText(path)
  if (text === null) return { value: null, fault: 'is missing' }
  try {
    const value = JSON.parse(text) as unknown
    return value && typeof value === 'object' && !Array.isArray(value)
      ? { value: value as Record<string, unknown>, fault: null }
      : { value: null, fault: 'is not a JSON object' }
  } catch {
    return { value: null, fault: 'is not valid JSON' }
  }
}

const text = (value: unknown): string | null => (typeof value === 'string' && value !== '' ? value : null)

const exportsCatalogue = (value: unknown): boolean =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? Object.keys(value).some((key) => key === './catalogue.json')
    : false

const listsCatalogue = (value: unknown): boolean =>
  Array.isArray(value) && value.some((entry) => entry === 'catalogue.json' || entry === './catalogue.json')

/** Repository-only workspaces, which are never vendored, ship no catalogue: only declared or lock-tool folders count. */
const gatherCatalogue = (root: string, declared: readonly string[]): CatalogueEvidence | null => {
  const copy = readText(join(root, SCHEMA_COPY))
  if (copy === null) return null
  const canonical = readText(CANONICAL_SCHEMA)
  let folders: string[] = []
  try {
    folders = readdirSync(join(root, 'packages'))
      .filter((name) => pathKind(join(root, 'packages', name)) === 'directory')
      .filter((name) => pathKind(join(root, 'packages', name, 'package.json')) === 'file')
      .filter((name) => declared.includes(name) || vendoredFolders(root).includes(name))
      .sort()
  } catch {}
  return {
    copy: canonical === null ? 'unknown' : canonical === copy ? 'match' : 'drift',
    packages: folders.map((folder): CataloguePackage => {
      const base = join(root, 'packages', folder)
      const own = readJsonObject(join(base, 'package.json')).value ?? {}
      const found = readJsonObject(join(base, 'catalogue.json'))
      const meta = (found.value?.package ?? {}) as Record<string, unknown>
      return {
        folder,
        present: pathKind(join(base, 'catalogue.json')) === 'file',
        inExports: exportsCatalogue(own.exports),
        inFiles: listsCatalogue(own.files),
        fault: found.value ? null : found.fault,
        major: typeof found.value?.catalogue === 'number' ? found.value.catalogue : null,
        catalogueName: text(meta.name),
        catalogueVersion: text(meta.version),
        name: text(own.name),
        version: text(own.version)
      }
    })
  }
}

export const createPackagesSession = ({
  repository,
  configuration,
  publication,
  userHome
}: RubricContextOptions): RubricSession<PackagesContext> => {
  const root = resolve(repository)
  const declaration = readDeclaration(configuration)
  const guidance = readText(join(root, 'AGENTS.md')) ?? ''
  const packages: VendoredPackage[] = declaration.names.map((name) => {
    const folder = join(root, 'packages', name)
    const physical = pathKind(folder) === 'directory'
    const tsconfig = physical ? readText(join(folder, 'tsconfig.json')) : null
    return {
      name,
      physical,
      version: physical ? readVersion(join(folder, 'package.json')) : null,
      tsconfigExtends: tsconfig === null ? null : /"extends"\s*:/.test(tsconfig),
      syncParagraph: publishesSyncParagraph(guidance, name),
      elementsManifest: physical && pathKind(join(folder, 'custom-elements.json')) === 'file'
    }
  })
  const present = packages.filter((entry) => entry.physical)
  const versions = new Set(present.map((entry) => entry.version))
  const releaseVersion = present.length && versions.size === 1 ? (present[0]?.version ?? null) : null
  const changelog = readText(join(root, 'CHANGELOG.md')) ?? ''
  const evidence = gatherConsumerEvidence(root, userHome)
  const sources = vendoredFolders(root)
  const pending = new Map<string, string>()
  const current = (path: string): string | null => pending.get(path) ?? readText(join(root, path))
  const consumedPackage = (name: string) => evidence.consumed.find((entry) => entry.name === name)
  const editJson = (path: string, edit: (value: Record<string, unknown>) => boolean) => {
    const text = current(path)
    if (text === null) return
    let value: Record<string, unknown>
    try {
      value = JSON.parse(text) as Record<string, unknown>
    } catch {
      return
    }
    if (edit(value)) pending.set(path, `${JSON.stringify(value, null, 2)}\n`)
  }
  const context: PackagesContext = {
    rubric: { publication },
    unknownKeys: Object.keys(configuration)
      .filter((key) => !KNOWN_KEYS.has(key))
      .sort(),
    declaration: declaration.state,
    declarationFault: declaration.fault,
    packages,
    legacySingle: configuration.package !== undefined,
    unlisted:
      declaration.state === 'named' ? vendoredFolders(root).filter((name) => !declaration.names.includes(name)) : [],
    releaseVersion,
    changelogHasVersion:
      releaseVersion !== null &&
      new RegExp(`^##\\s+\\[?v?${escapePattern(releaseVersion)}\\]?(?:\\s|$)`, 'm').test(changelog),
    storybook: pathKind(join(root, 'apps', 'storybook')) === 'directory',
    storybookBuild: readBuildScript(join(root, 'apps', 'storybook', 'package.json')),
    workbench: pathKind(join(root, 'apps', 'workbench')) === 'directory',
    registers: REGISTERS.filter((name) => pathKind(join(root, name)) !== 'missing'),
    packageRepository: declaration.state !== 'unset' || sources.length > 0,
    consumed: evidence.consumed,
    styles: evidence.styles,
    catalogue: gatherCatalogue(root, declaration.names),
    conformCatalogueSchema: () => {
      const canonical = readText(CANONICAL_SCHEMA)
      if (canonical !== null && current(SCHEMA_COPY) !== null && current(SCHEMA_COPY) !== canonical)
        pending.set(SCHEMA_COPY, canonical)
    },
    conformSyncParagraph: (name) => {
      const entry = consumedPackage(name)
      const guidance = current('AGENTS.md')
      if (!entry?.canonical || entry.carriesExact !== false || guidance === null) return
      pending.set('AGENTS.md', placeSyncParagraph(guidance, name, entry.canonical.text))
    },
    conformVerifyInTest: (name) => {
      const entry = consumedPackage(name)
      if (!entry || entry.verifyInTest) return
      editJson('package.json', (value) => {
        if (!value.scripts || typeof value.scripts !== 'object') value.scripts = {}
        const scripts = value.scripts as Record<string, string>
        const verify = `self:${name}:verify`
        if (scripts[verify] === undefined) {
          if (!entry.verifyScript) return false
          scripts[verify] = entry.verifyScript
        }
        if (runsVerify(scripts, name)) return true
        scripts.test = scripts.test ? `bun run ${verify} && ${scripts.test}` : `bun run ${verify}`
        return true
      })
    },
    conformTurboEntry: (name) => {
      const entry = consumedPackage(name)
      if (entry?.turboListsLock !== false || entry.turboFault) return
      const text = current('turbo.json')
      if (text === null) return
      const placed = addGlobalDependency(text, entry.lockFile)
      if (placed !== null) pending.set('turbo.json', placed)
    },
    conformDeclarationList: () => {
      if (declaration.state !== 'named' || typeof configuration.package !== 'string') return
      const text = current(CONFIG_FILE)
      if (text === null) return
      const listed = listDeclaration(text, configuration.package)
      if (listed !== null) pending.set(CONFIG_FILE, listed)
    }
  }
  // A repository that only consumes packages is not held to the package repository's shape.
  const consumerOnly = !context.packageRepository && context.consumed.length > 0
  return {
    subjects: [
      ...(consumerOnly ? [] : [{ families: ['CONFIG', 'PKG'], context: () => context, subject: root }]),
      ...(context.consumed.length ? [{ families: ['CONSUMER'], context: () => context, subject: root }] : []),
      { families: ['RUBRIC'], context: () => context, subject: root }
    ],
    proposal: () => ({
      writes: [...pending].map(([path, content]): ConformWrite => ({ path, content }))
    })
  }
}

/**
 * `turbo.json` with the lock added to `globalDependencies`, edited as text so its comments and layout stay: appended
 * to the list where there is one, or a new list at the head of the object; `null` where the file does not parse or the
 * edit would not leave the lock listed, so the finding stays for a hand edit.
 */
export const addGlobalDependency = (text: string, lockFile: string): string | null => {
  if (parseTurbo(text) === null) return null
  const entry = JSON.stringify(lockFile)
  const list = /("globalDependencies"\s*:\s*\[)([^\]]*?)(\s*)\]/
  const edited = list.test(text)
    ? text.replace(list, (_, open: string, items: string, space: string) => {
        const body = items.replace(/,\s*$/, '')
        return body.trim() ? `${open}${body}, ${entry}${space}]` : `${open}${entry}]`
      })
    : /^\s*\{\s*\}\s*$/.test(text)
      ? `{\n  "globalDependencies": [${entry}]\n}\n`
      : text.replace(/\{/, `{\n  "globalDependencies": [${entry}],`)
  // Where the text edit cannot be made safely, such as a comment closing the list, nothing is written.
  const parsed = parseTurbo(edited)
  return parsed && turboLists(parsed, lockFile) ? edited : null
}

/**
 * The guidance with the sync paragraph in place: an earlier paragraph naming the package's path and every vendoring
 * verb is replaced by the canonical words; otherwise they go under a `## Vendored packages` heading, added at the end
 * where there is none.
 */
export const placeSyncParagraph = (guidance: string, name: string, text: string): string => {
  const quotation = `> ${text}`
  const blocks = guidance.replace(/\n+$/, '').split(/\n{2,}/)
  const index = blocks.findIndex(
    (block) => !/^#/.test(block) && namesPackage(block, name) && carriesSyncStructure(block, name)
  )
  if (index >= 0) {
    blocks[index] = quotation
    return `${blocks.join('\n\n')}\n`
  }
  const heading = blocks.findIndex((block) => /^## Vendored packages\s*$/.test(block.split('\n')[0] ?? ''))
  if (heading >= 0) {
    blocks.splice(heading + 1, 0, quotation)
    return `${blocks.join('\n\n')}\n`
  }
  return `${blocks.join('\n\n')}\n\n## Vendored packages\n\n${quotation}\n`
}

const TABLE_HEADER = new RegExp(
  `^\\s*\\[\\s*skills\\s*\\.\\s*(?:${TABLE}|"${TABLE}"|'${TABLE}')\\s*\\](?:\\s*#.*)?\\s*$`
)
const ANY_HEADER = /^\s*\[/
const LEGACY_LINE = /^(\s*)package(\s*=\s*)(["'])([^"'\\]*)\3(\s*(?:#.*)?)$/

const parseToml = (text: string): Record<string, unknown> | null => {
  try {
    const value = Bun.TOML.parse(text) as unknown
    return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : null
  } catch {
    return null
  }
}

const packagesTable = (document: Record<string, unknown>): Record<string, unknown> | null => {
  const skills = document.skills
  if (!skills || typeof skills !== 'object' || Array.isArray(skills)) return null
  const table = (skills as Record<string, unknown>)[TABLE]
  return table && typeof table === 'object' && !Array.isArray(table) ? (table as Record<string, unknown>) : null
}

/**
 * `.ki.toml` with the legacy `package = "<name>"` in `[skills.ki-repo-packages]` rewritten as `packages = ["<name>"]`,
 * edited as text on that one line so comments, layout and every other table stay. `null`, so the finding stays for a
 * hand edit, unless the file parses to that table holding `package = "<name>"` and no `packages`, the table has one
 * `[skills.ki-repo-packages]` header with one plain `package` line in it, and the edited file parses to the same
 * document with only that key changed.
 */
export const listDeclaration = (text: string, name: string): string | null => {
  if (!validName(name)) return null
  const document = parseToml(text)
  const table = document && packagesTable(document)
  if (!document || !table || table.package !== name || table.packages !== undefined) return null
  const lines = text.split('\n')
  const headers = lines.flatMap((line, index) => (TABLE_HEADER.test(line.replace(/\r$/, '')) ? [index] : []))
  if (headers.length !== 1) return null
  const start = (headers[0] ?? 0) + 1
  const next = lines.findIndex((line, index) => index >= start && ANY_HEADER.test(line))
  const end = next < 0 ? lines.length : next
  const matches = lines
    .slice(start, end)
    .flatMap((line, offset) => (LEGACY_LINE.test(line.replace(/\r$/, '')) ? [start + offset] : []))
  if (matches.length !== 1) return null
  const index = matches[0] ?? 0
  const line = lines[index] ?? ''
  const ending = line.endsWith('\r') ? '\r' : ''
  const match = LEGACY_LINE.exec(line.replace(/\r$/, ''))
  if (!match || match[4] !== name) return null
  const [, indent, assign, quote, value, rest] = match
  lines[index] = `${indent}packages${assign}[${quote}${value}${quote}]${rest}${ending}`
  const edited = lines.join('\n')
  // The edit changes the one key and nothing else the file declares, or nothing is written.
  const expected = {
    ...document,
    skills: {
      ...(document.skills as Record<string, unknown>),
      [TABLE]: Object.fromEntries(
        Object.entries(table).map(([key, entry]) => (key === 'package' ? ['packages', [entry]] : [key, entry]))
      )
    }
  }
  const reparsed = parseToml(edited)
  return reparsed !== null && Bun.deepEquals(reparsed, expected, true) ? edited : null
}
