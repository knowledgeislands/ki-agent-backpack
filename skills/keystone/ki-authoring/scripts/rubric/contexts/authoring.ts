import { execFileSync, spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, lstatSync, readdirSync, readFileSync, readlinkSync, realpathSync } from 'node:fs'
import { basename, dirname, join, relative, resolve } from 'node:path'
import { heldExcludeUnsafe, isHeld, readHeldPaths, unrepresentableHeldEntries } from '../../shared/held-paths.ts'
import { fieldShape } from '../../shared/outside-fields.ts'
import type {
  AuditOutcome,
  ConformCommand,
  ConformWrite,
  RubricContextOptions,
  RubricPublicationContext,
  RubricSession
} from '../../shared/rubric.ts'

export const RUMDL_DEFAULT = `# rumdl owns Markdown wholly: formatting and linting in one tool. Biome owns
# TypeScript, JavaScript, and JSON; the two file domains are disjoint.

[global]
exclude = [
  ".git",
  "node_modules",
  "dist",
  "src/generated",
  ".claude/commands",
  ".claude/skills",
  ".claude/agents",
  ".agents/skills"
]

# MD033 inline HTML: <br> in table cells, angle-bracket placeholders in skills.
# MD036 bold-as-heading: bold labels are used deliberately in skill bodies.
# MD057 relative-link existence: real signal, but it fires on links that are
# correct in this repository and dangle in a published copy of it, so switching
# it on is a content decision rather than a formatting one. Tracked separately.
# MD060 table alignment stays off (it is opt-in). No style reproduces the former
# behaviour, where a table was padded only if the padded form fit the print
# width and left compact otherwise; "aligned" would rewrite every wide table
# into one very long row, and the permissive "any" enforces nothing while still
# misfiring on a placeholder table whose only body row holds "-" cells. Table
# width is therefore a judgment convention, not a mechanical check.
# MD056 table column count: rumdl 0.2.54 correctly treats [[Target|Label]] as
# one cell under the Obsidian flavor. This repository intentionally uses the
# standard flavor and forbids wikilinks, where the pipe remains a real column
# separator. Keep MD056 enabled so AUDIT catches that invalid shape, but make
# it unfixable so CONFORM cannot truncate the row while reporting it.
disable = ["MD033", "MD036", "MD057"]
unfixable = ["MD056"]

# MD041 first-line heading: a CLAUDE.md may be only the import line @AGENTS.md, which the
# standard prefers (shared guidance in AGENTS.md, Claude-specific additions after it), so
# no heading is expected there. Every other Markdown file, AGENTS.md included, keeps it.
[per-file-ignores]
"**/CLAUDE.md" = ["MD041"]

# MD013 owns line length and prose wrapping together, replacing the former
# split where Prettier held printWidth and MD013 was disabled to avoid a clash.
# normalize with an unbounded width is what yields one line per paragraph.
[MD013]
line-length = 100000
reflow = true
reflow-mode = "normalize"

[MD024]
siblings-only = true

[MD025]
front-matter-title = ""

[MD004]
style = "dash"

[MD049]
style = "underscore"

[MD050]
style = "asterisk"
`

/** The comment that opens a repository's declared entries in a rendered `.rumdl.toml` exclude list. */
export const RUMDL_DECLARED_COMMENT = '# Declared in .ki.toml, [skills.ki-authoring] rumdl_exclude.'

/**
 * The `.rumdl.toml` a repository should hold: the house template, with the repository's declared `rumdl_exclude`
 * entries, sorted and without the template's own, appended to its exclude list after one fixed comment. With no
 * declared entries it is the template exactly.
 */
export const renderRumdl = (declared: readonly string[] = []): string => {
  const template = RUMDL_DEFAULT.match(/^exclude = \[\n((?: {2}"[^"\n]*",?\n)+)\]$/m)?.[1] ?? ''
  const own = new Set([...template.matchAll(/"([^"\n]*)"/g)].map((match) => match[1]))
  const entries = [...new Set(declared)].filter((entry) => !own.has(entry)).sort()
  if (entries.length === 0) return RUMDL_DEFAULT
  const lines = entries.map((entry) => `  ${JSON.stringify(entry)}`).join(',\n')
  return RUMDL_DEFAULT.replace(
    `${template}]`,
    `${template.replace(/\n$/, ',\n')}  ${RUMDL_DECLARED_COMMENT}\n${lines}\n]`
  )
}

export const EDITORCONFIG_DEFAULT = `root = true

[*]
indent_style = space
indent_size = 2
end_of_line = lf
charset = utf-8
trim_trailing_whitespace = true
insert_final_newline = true

[*.md]
trim_trailing_whitespace = false
`

// The Markdown scope lives in .rumdl.toml's own exclude list rather than in a glob list
// passed by the caller, so a bare `rumdl check` at the repository root means the same thing
// as the gate does.
const MARKDOWN_AUDIT_COMMANDS: readonly ConformCommand[] = [{ program: 'bunx', arguments: ['rumdl', 'check', '.'] }]

// `check --fix` rather than `fmt`: fmt exits 0 even when unfixable violations remain, which
// would let CONFORM report success over a file it could not settle. `--preflight` plans the
// whole batch first, so a batch holding a file it cannot write is refused whole.
const MARKDOWN_CONFORM_COMMANDS: readonly ConformCommand[] = [
  { program: 'bunx', arguments: ['rumdl', 'check', '--fix', '--preflight', '.'] }
]

// Retired with the move to rumdl. CONFORM removes them, because a repository that keeps a
// stale Prettier or markdownlint configuration invites an editor extension to reformat
// Markdown against a standard this repository no longer holds.
export const RETIRED_FILES = ['.prettierrc.json', '.prettierignore', '.markdownlint-cli2.jsonc'] as const

export type OwnedFile = '.editorconfig' | '.rumdl.toml'
/** `held`: the repository declares the file held, so it was never opened and its state is not evaluated. */
export type OwnedFileState = 'missing' | 'canonical' | 'drifted' | 'unsafe' | 'held'
export type OwnedFileException = {
  name: string
  reason?: string
  issue?: string
}
export type MarkdownAudit = {
  clean: boolean
  detail?: string
  /** Why rumdl was not run: a configuration file it would open is held, so the check is held, not evaluated. */
  notRun?: string
}
export type FrontmatterFileEvidence = {
  path: string
  count: number
  normalise?: () => void
}
export type FrontmatterRubricContext = {
  files: readonly FrontmatterFileEvidence[]
  /** Held folders the check did not read: held, not evaluated. */
  held: readonly string[]
}
export type MarkdownRubricContext = {
  target: string
  exists: boolean
  audit: MarkdownAudit
  frontmatter: FrontmatterRubricContext
  /** What a package-less commit gate runs over staged Markdown (`MD-hook`). */
  hook: readonly AuditOutcome[]
  normalise?: () => void
}
export type OwnedFileEvidence = {
  name: OwnedFile
  state: OwnedFileState
  exception?: string
  /** Exclude entries a drifted `.rumdl.toml` holds that neither the template nor `rumdl_exclude` declares. */
  undeclaredExclusions?: readonly string[]
  synchronise?: () => void
}
export type RetiredFileEvidence = {
  name: string
  present: boolean
  /** The repository declares the file held: its presence was never tested. */
  held?: boolean
  remove?: () => void
}
/** A repository's declared `rumdl_exclude`: the well-formed entries, and each malformed one with what is wrong. */
export type DeclaredExclusions = {
  entries: readonly string[]
  issues: readonly { entry: string; issue: string }[]
}
export type OwnedRubricContext = {
  targetExists: boolean
  files: readonly OwnedFileEvidence[]
  exceptions: readonly OwnedFileException[]
  /** The repository's declared Markdown exclusions; absent where it declares none. */
  declaredExclusions?: DeclaredExclusions
  /** The repository's declared held paths: held, not evaluated. */
  held: readonly string[]
  retired: readonly RetiredFileEvidence[]
}
export type TomlRubricContext = Record<string, never>
export type SynchronisationRubricContext = Record<string, never>
/** A Markdown document whose front matter `ki-document-type` names a format at a version, `<word>@<ref>`. */
export type TypedDocumentEvidence = {
  path: string
  word: string
  ref: string
  revised: boolean
  /** The front matter's `ki-revised`, as written. */
  revisedAt?: string
  /** The top-level fields in an old form, warned on and never read. */
  oldFields?: readonly string[]
}
/**
 * A document that names a format only in the old-form `type`, as `type: change@<ref>` or `type: record`: recognised
 * only so that FMT-prefix warns on its old-form fields, and never read as a typed document.
 */
export type OldFormDocumentEvidence = {
  path: string
  oldFields: readonly string[]
}
/** A format standard beside this rubric, `standard-formats-<word>.md`, and its current version, its `ki-version`. */
export type FormatStandardEvidence = {
  word: string
  version?: string
}
/**
 * A record, a Markdown document whose `ki-document-type` is `record`, with or without a version; one without is an
 * older record.
 */
export type RecordEvidence = {
  path: string
  versioned: boolean
  /** The version of the record format it follows, the part of its `ki-document-type` after `@`. */
  version?: string
  /** The top-level fields in an old form, warned on and never read. */
  oldFields?: readonly string[]
  id?: string
  at?: string
  revised: boolean
  /** The front matter's `ki-revised`, unquoted. */
  revisedAt?: string
  review?: string
  theme?: string
  packagesList: boolean
  headings: readonly string[]
  openingLinks: readonly string[]
}
/**
 * What a standard's main text, sections 1 to 4 before any `## N. Reference` heading, carries that belongs in its
 * reference part: fenced blocks of FENCED_BLOCK_LINES lines or more, runs of FIELD_RUN items that each open on a code
 * span, lines of CODE_SPAN_LINE code spans or more that are mostly code (CODE_SPAN_SHARE of the text), and hash-like tokens of 32 or more hexadecimal characters.
 */
export type StandardDetailEvidence = {
  path: string
  longBlocks: number
  fieldRuns: number
  denseLines: number
  hashTokens: number
}
export type FormatsRubricContext = {
  documents: readonly TypedDocumentEvidence[]
  /** The detail in each standard's main text, for FMT-reference. */
  standardDetail?: readonly StandardDetailEvidence[]
  standards: readonly FormatStandardEvidence[]
  records?: readonly RecordEvidence[]
  /** Whether the repository is a themed store: its contract, a `STORE.md` at its root, lists its themes. */
  themed?: boolean
  oldFormDocuments?: readonly OldFormDocumentEvidence[]
  /** Held folders the checks did not read: held, not evaluated. */
  held?: readonly string[]
}
/**
 * A folder page in an old position: a `README.md` below the repository root, or a same-name folder note,
 * `<Folder>/<Folder>.md`, where the folder's page is its `_index.md`.
 */
export type OldFolderPageEvidence = {
  path: string
  kind: 'readme' | 'folder-note'
}
export type FolderPagesRubricContext = {
  exists: boolean
  pages: readonly OldFolderPageEvidence[]
  /** Held folders the check did not read: held, not evaluated. */
  held: readonly string[]
}
export type AuthoringRubricContext = {
  rubric: RubricPublicationContext
  formats: FormatsRubricContext
  folderPages: FolderPagesRubricContext
  markdown: MarkdownRubricContext
  owned: OwnedRubricContext
  toml: TomlRubricContext
  synchronisation: SynchronisationRubricContext
}

type OwnedFileDraft = {
  evidence: OwnedFileEvidence
  proposal: () => ConformWrite | undefined
}

type FrontmatterFileDraft = {
  evidence: FrontmatterFileEvidence
  proposal: () => ConformWrite | undefined
}

const canonical: Record<OwnedFile, string> = {
  '.editorconfig': EDITORCONFIG_DEFAULT,
  '.rumdl.toml': RUMDL_DEFAULT
}

const GLOB_CHARACTERS = /[*?[\]{}!]/
const MARKDOWN_FILE = /\.(?:md|markdown|mdx)$/i
const VERIFIER_READ_LIMIT = 8 * 1024 * 1024

/** The exclude entries the house template already carries: house-owned, so a declaration needs no verifier. */
const templateExclusions = (): ReadonlySet<string> => {
  const template = RUMDL_DEFAULT.match(/^exclude = \[\n((?: {2}"[^"\n]*",?\n)+)\]$/m)?.[1] ?? ''
  return new Set([...template.matchAll(/"([^"\n]*)"/g)].map((match) => match[1] as string))
}

/** What is wrong with a path inside the repository, or nothing: relative, normalised and in forward slashes. */
const pathIssue = (entry: unknown): string | undefined => {
  if (typeof entry !== 'string') return 'must be a repository-relative path string'
  if (entry.trim() === '') return 'must not be empty'
  if (entry !== entry.trim()) return 'must not carry surrounding whitespace'
  // biome-ignore lint/suspicious/noControlCharactersInRegex: control characters are what the check refuses
  if (/[\u0000-\u001f\u007f]/.test(entry)) return 'must not carry control characters'
  if (entry.includes('\\')) return 'must use forward slashes'
  if (/^(?:\/|~|[A-Za-z]:)/.test(entry)) return 'must be relative to the repository root, not absolute'
  const segments = entry.replace(/\/$/, '').split('/')
  if (segments.includes('..')) return 'must not escape the repository with ".."'
  if (segments.some((segment) => segment === '' || segment === '.')) return 'must be a normalised path'
  if (/^[*?/]+$/.test(entry)) return 'must name a folder or file, not the whole repository'
  return undefined
}

/** A repository file's text, or nothing: a held path is refused before it is stat-ed or opened. */
const readCapped = (repository: string, relative: string, held: readonly string[]): string | undefined => {
  if (isHeld(held, relative)) return undefined
  try {
    const path = join(repository, relative)
    const metadata = lstatSync(path)
    if (!metadata.isFile() || metadata.isSymbolicLink() || metadata.size > VERIFIER_READ_LIMIT) return undefined
    return readFileSync(path, 'utf8')
  } catch {
    return undefined
  }
}

/** Every Markdown file below a folder, as repository-relative paths; links are not followed. */
const markdownBelow = (repository: string, folder: string, held: readonly string[]): string[] => {
  const found: string[] = []
  const walk = (directory: string): void => {
    if (isHeld(held, directory)) return
    for (const entry of readdirSync(join(repository, directory), { withFileTypes: true })) {
      const path = `${directory}/${entry.name}`
      if (isHeld(held, path)) continue
      if (entry.isDirectory() && !entry.isSymbolicLink()) walk(path)
      else if (MARKDOWN_FILE.test(entry.name)) found.push(path)
    }
  }
  walk(folder)
  return found.sort()
}

const SCRIPT_REFERENCE = /(?:bun|npm|pnpm|yarn)(?:\s+run)?\s+([\w:.-]+)/g
const WIRED_ROOTS = ['test', 'verify', 'check', 'validate']

/** The command a package script runs when a test or verify script reaches it, following `bun run <name>`. */
const wiredScript = (repository: string, name: string, held: readonly string[]): string | undefined => {
  const text = readCapped(repository, 'package.json', held)
  if (text === undefined) return undefined
  let scripts: Record<string, unknown>
  try {
    scripts = (JSON.parse(text) as { scripts?: Record<string, unknown> }).scripts ?? {}
  } catch {
    return undefined
  }
  const reach = new Set<string>()
  const queue = WIRED_ROOTS.filter((root) => typeof scripts[root] === 'string')
  while (queue.length > 0) {
    const current = queue.pop() as string
    if (reach.has(current)) continue
    reach.add(current)
    for (const match of String(scripts[current]).matchAll(SCRIPT_REFERENCE)) {
      const next = match[1] as string
      if (typeof scripts[next] === 'string') queue.push(next)
    }
  }
  return reach.has(name) && typeof scripts[name] === 'string' ? (scripts[name] as string) : undefined
}

/** Whether a command, or a repository file it runs, names the lock on a line that is not a comment. */
const commandNamesLock = (repository: string, command: string, lock: string, held: readonly string[]): boolean => {
  const live = (text: string): boolean =>
    text.split(/\r?\n/).some((line) => line.includes(lock) && !/^\s*(?:#|\/\/)/.test(line))
  if (live(command)) return true
  return command
    .split(/\s+/)
    .filter((token) => token !== '' && !MARKDOWN_FILE.test(token) && pathIssue(token) === undefined)
    .some((token) => {
      const text = readCapped(repository, token, held)
      return text !== undefined && live(text)
    })
}

/**
 * What is wrong with a folder's verifier, or nothing. A verifier is `{ lock, check }`: a lock file, outside the
 * folder, recording the sha256 of every Markdown file in it and naming the generator that writes them; and the name
 * of a package script, reached from the repository's test or verify script, that runs a command naming the lock. The
 * audit hashes the folder against the lock itself, so a folder the lock does not cover is never accepted.
 */
const verifierIssue = (
  repository: string,
  folder: string,
  verifier: unknown,
  held: readonly string[]
): string | undefined => {
  if (verifier === null || typeof verifier !== 'object' || Array.isArray(verifier))
    return 'verifier must be a table with a `lock` file and a `check` package script'
  const { lock, check } = verifier as { lock?: unknown; check?: unknown }
  const lockIssue = pathIssue(lock)
  if (lockIssue) return `verifier lock ${lockIssue}`
  const lockPath = (lock as string).replace(/\/$/, '')
  if (MARKDOWN_FILE.test(lockPath)) return 'verifier lock must be a lock file, not a Markdown file'
  if (lockPath === folder || lockPath.startsWith(`${folder}/`))
    return 'verifier lock must sit outside the folder it verifies'
  if (isHeld(held, lockPath))
    return `verifier lock ${lockPath} is held, so it was not read and cannot verify the folder`
  const text = readCapped(repository, lockPath, held)
  if (text === undefined) return `verifier lock ${lockPath} is not a readable regular file`
  let parsed: { generator?: unknown; files?: unknown }
  try {
    parsed = JSON.parse(text) as typeof parsed
  } catch {
    return `verifier lock ${lockPath} is not JSON`
  }
  const generator = typeof parsed.generator === 'string' ? parsed.generator : ''
  if (!pathIssue(generator) && isHeld(held, generator))
    return `verifier lock ${lockPath} names a generator that is held, so it was not read and cannot verify the folder`
  const generatorText = pathIssue(generator) ? undefined : readCapped(repository, generator, held)
  if (
    generatorText === undefined ||
    MARKDOWN_FILE.test(generator) ||
    generator.startsWith(`${folder}/`) ||
    !generatorText.split(/\r?\n/).some((line) => line.trim() !== '' && !/^\s*(?:#|\/\/)/.test(line))
  )
    return `verifier lock ${lockPath} must name an existing non-empty generator outside the folder`
  const recorded = parsed.files
  if (recorded === null || typeof recorded !== 'object' || Array.isArray(recorded))
    return `verifier lock ${lockPath} must record each file's sha256 under \`files\``
  const files = recorded as Record<string, unknown>
  const present = markdownBelow(repository, folder, held)
  if (present.length === 0) return 'holds no Markdown, so there is nothing generated to exclude'
  for (const path of present) {
    const content = readCapped(repository, path, held)
    const expected = files[path]
    if (typeof expected !== 'string' || content === undefined || sha256(content) !== expected)
      return `verifier lock ${lockPath} does not cover ${path} with its current sha256, so it is not generated content`
  }
  if (typeof check !== 'string' || check === '') return 'verifier must name the package script that runs the lock check'
  const command = wiredScript(repository, check, held)
  if (command === undefined)
    return `verifier check "${check}" is not a package script reached from the test or verify script`
  if (!commandNamesLock(repository, command, lockPath, held))
    return `verifier check "${check}" does not run a command that names ${lockPath}`
  return undefined
}

/**
 * What is wrong with one declared exclusion, or nothing. An exclusion is bounded ownership of generated or imported
 * content: one existing folder, never a glob, a Markdown file or a README, with a recorded generator or lock that
 * verifies it and names it. The house template's own entries are house-owned and need neither.
 */
const exclusionIssue = (
  entry: unknown,
  repository: string | undefined,
  verifiers: Readonly<Record<string, unknown>>,
  held: readonly string[]
): string | undefined => {
  const issue = pathIssue(entry)
  if (issue) return issue
  const folder = (entry as string).replace(/\/$/, '')
  if (templateExclusions().has(entry as string)) return undefined
  if (GLOB_CHARACTERS.test(folder)) return 'must name one folder, not a glob pattern'
  if (MARKDOWN_FILE.test(folder) || /^readme(?:\.[^/]*)?$/i.test(basename(folder)))
    return 'must name a folder of generated or imported content, not a README or an authored Markdown file'
  if (repository === undefined) return undefined
  // A held folder is never stat-ed, listed or verified: it is excluded from rumdl either way, and held, not evaluated.
  if (isHeld(held, folder)) return undefined
  try {
    const metadata = lstatSync(join(repository, folder))
    if (!metadata.isDirectory() || metadata.isSymbolicLink()) return 'must name an existing folder, not a file or link'
  } catch {
    return 'must name an existing folder'
  }
  if (!(folder in verifiers) && !((entry as string) in verifiers))
    return 'has no verifier: name the generator or lock that records and verifies this folder in rumdl_exclude_verifiers'
  return verifierIssue(repository, folder, verifiers[folder] ?? verifiers[entry as string], held)
}

/**
 * Reads `rumdl_exclude` and `rumdl_exclude_verifiers` under `[skills.ki-authoring]`: the folders a repository's
 * generated or imported Markdown fills, each with the generator or lock that verifies it.
 */
export const declaredExclusions = (
  configuration: Readonly<Record<string, unknown>>,
  repository?: string,
  held: readonly string[] = []
): DeclaredExclusions | undefined => {
  const declared = configuration.rumdl_exclude
  if (declared === undefined) return undefined
  if (!Array.isArray(declared))
    return {
      entries: [],
      issues: [
        { entry: 'rumdl_exclude', issue: 'must be an array of repository-relative paths under [skills.ki-authoring]' }
      ]
    }
  const table = configuration.rumdl_exclude_verifiers
  const tableIssues: { entry: string; issue: string }[] = []
  let verifiers: Record<string, unknown> = {}
  if (table !== undefined) {
    if (table === null || typeof table !== 'object' || Array.isArray(table))
      tableIssues.push({
        entry: 'rumdl_exclude_verifiers',
        issue: 'must be a table from each excluded folder to its verifying generator or lock'
      })
    else verifiers = table as Record<string, unknown>
  }
  const stale = Object.keys(verifiers)
    .filter((folder) => !declared.some((entry) => typeof entry === 'string' && entry.replace(/\/$/, '') === folder))
    .map((folder) => ({
      entry: folder,
      issue: 'is a rumdl_exclude_verifiers key that no rumdl_exclude entry names'
    }))
  const issues = [
    ...tableIssues,
    ...stale,
    ...declared.flatMap((entry) => {
      const issue = exclusionIssue(entry, repository, verifiers, held)
      return issue ? [{ entry: String(entry), issue }] : []
    })
  ]
  const entries = declared.filter(
    (entry): entry is string => exclusionIssue(entry, repository, verifiers, held) === undefined
  )
  return { entries: [...new Set(entries)].sort(), issues }
}

const sha256 = (content: string): string => createHash('sha256').update(content).digest('hex')

const FRONTMATTER_IGNORED_DIRECTORIES = new Set(['.git', 'dist', 'node_modules'])
const FRONTMATTER_IGNORED_PATHS = [
  'src/generated',
  '.claude/commands',
  '.claude/skills',
  '.claude/agents',
  '.agents/skills'
]
const YAML_SIGNIFICANT_SCALARS = /^(?:true|false|null|y|n|yes|no|on|off|\.nan|\.inf)$/i
const BARE_SAFE_SCALAR = /^[A-Za-z_][A-Za-z0-9_-]*$/

const RUMDL_CONFIG = '.rumdl.toml'

/**
 * The repository's Markdown exclude patterns: `global.exclude` of its `.rumdl.toml`, and each declared
 * `rumdl_exclude` entry, which protects its folder even before CONFORM has rendered it into `.rumdl.toml`. A held
 * `.rumdl.toml` is never opened: the house template's own exclusions stand in for it.
 */
const excludePatterns = (
  repository: string,
  declared: readonly string[] = [],
  held: readonly string[] = []
): readonly string[] => {
  const config = join(repository, RUMDL_CONFIG)
  const parsed =
    !isHeld(held, RUMDL_CONFIG) && existsSync(config)
      ? (Bun.TOML.parse(readFileSync(config, 'utf8')) as { global?: { exclude?: unknown } })
      : { global: { exclude: [...templateExclusions()] } }
  const patterns = parsed.global?.exclude ?? []
  if (!Array.isArray(patterns) || patterns.some((pattern) => typeof pattern !== 'string'))
    throw new Error('.rumdl.toml global.exclude must be an array of strings')
  return [...new Set([...(patterns as string[]), ...declared])]
}

/** Repository Markdown exclusions also protect the direct frontmatter proposals, not only rumdl commands. */
const markdownExclusions = (
  repository: string,
  declared: readonly string[] = [],
  held: readonly string[] = []
): readonly { glob: Bun.Glob; component: boolean }[] =>
  excludePatterns(repository, declared, held).map((pattern: string) => ({
    glob: new Bun.Glob(pattern.replace(/\/$/, '')),
    component: !pattern.includes('/')
  }))
const frontmatterPathIsIgnored = (
  path: string,
  exclusions: readonly { glob: Bun.Glob; component: boolean }[]
): boolean => {
  if (FRONTMATTER_IGNORED_PATHS.some((ignored) => path === ignored || path.startsWith(`${ignored}/`))) return true
  // Directory exclusions protect all descendants. A slash-free pattern matches a component at any depth,
  // like rumdl's directory exclusions; path globs are evaluated against the repository-relative path.
  const parts = path.split('/')
  return exclusions.some(({ glob, component }) =>
    parts.some((part, index) => glob.match(parts.slice(0, index + 1).join('/')) || (component && glob.match(part)))
  )
}

/**
 * The repository's files, tracked or untracked but not ignored, by Git's own rules; undefined when the repository is
 * not itself a Git checkout's top level, so the walk falls back to everything on disk.
 */
const unignoredFiles = (repository: string, held: readonly string[]): ReadonlySet<string> | undefined => {
  try {
    const git = (...args: string[]): string =>
      execFileSync('git', ['-C', repository, ...args], {
        encoding: 'utf8',
        maxBuffer: 256 * 1024 * 1024,
        stdio: ['ignore', 'pipe', 'ignore']
      })
    if (realpathSync(git('rev-parse', '--show-toplevel').trim()) !== realpathSync(repository)) return undefined
    // A held path is left out by pathspec, so Git prunes it before listing a held folder's untracked files.
    const pathspec = held.length === 0 ? [] : ['--', '.', ...held.map((path) => `:(exclude,icase,literal)${path}`)]
    return new Set(
      git('ls-files', '--cached', '--others', '--exclude-standard', '-z', ...pathspec)
        .split('\0')
        .filter(Boolean)
    )
  } catch {
    return undefined
  }
}

// The Markdown files a check reads: gitignored paths, such as a vendored clone, are another tree's and are skipped,
// and a held path is never listed below, opened or read.
const markdownFiles = (
  repository: string,
  exclusions: readonly { glob: Bun.Glob; component: boolean }[],
  held: readonly string[]
): readonly string[] => {
  if (isHeld(held, '.')) return []
  const listed = unignoredFiles(repository, held)
  return walkMarkdown(repository, exclusions, held).filter((path) => !listed || listed.has(path))
}

const walkMarkdown = (
  repository: string,
  exclusions: readonly { glob: Bun.Glob; component: boolean }[],
  held: readonly string[],
  directory = '',
  files: string[] = []
): string[] => {
  for (const entry of readdirSync(join(repository, directory), { withFileTypes: true })) {
    const path = directory ? `${directory}/${entry.name}` : entry.name
    // Tested before anything below is listed, opened or read.
    if (isHeld(held, path)) continue
    if (entry.isDirectory()) {
      if (!FRONTMATTER_IGNORED_DIRECTORIES.has(entry.name) && !frontmatterPathIsIgnored(path, exclusions))
        walkMarkdown(repository, exclusions, held, path, files)
      continue
    }
    if (
      entry.isFile() &&
      !entry.isSymbolicLink() &&
      path.endsWith('.md') &&
      !frontmatterPathIsIgnored(path, exclusions)
    )
      files.push(path)
  }
  return files.sort()
}

const normaliseFrontmatter = (content: string): { content: string; count: number } => {
  const frontmatter = /^(---\n)([\s\S]*?)(\n---(?:\n|$))/.exec(content)
  if (!frontmatter) return { content, count: 0 }
  let count = 0
  const fields = frontmatter[2].replace(
    /^([a-z][a-z0-9-]*: )(['"])([A-Za-z_][A-Za-z0-9_-]*)\2$/gm,
    (line, prefix, _quote, value) => {
      if (!BARE_SAFE_SCALAR.test(value) || YAML_SIGNIFICANT_SCALARS.test(value)) return line
      count += 1
      return `${prefix}${value}`
    }
  )
  return count === 0
    ? { content, count }
    : { content: `${frontmatter[1]}${fields}${frontmatter[3]}${content.slice(frontmatter[0].length)}`, count }
}

const createFrontmatterDrafts = (
  repository: string,
  mutable: boolean,
  declared: readonly string[],
  held: readonly string[]
): readonly FrontmatterFileDraft[] =>
  markdownFiles(repository, markdownExclusions(repository, declared, held), held).flatMap((path) => {
    const original = readFileSync(join(repository, path), 'utf8')
    const normalised = normaliseFrontmatter(original)
    if (normalised.count === 0) return []
    let requested = false
    return [
      {
        evidence: {
          path,
          count: normalised.count,
          ...(mutable
            ? {
                normalise: () => {
                  requested = true
                }
              }
            : {})
        },
        proposal: () => (requested ? { path, content: normalised.content } : undefined)
      }
    ]
  })

const FRONTMATTER = /^---\n([\s\S]*?)\n---(?:\n|$)/
const frontmatterField = (frontmatter: string, field: string): string | undefined =>
  new RegExp(`^${field}:[ \\t]*(.*?)[ \\t]*$`, 'm').exec(frontmatter)?.[1]
/** A field KI defines, read under its `ki-` kebab name alone. */
const kiField = (frontmatter: string, name: string): string | undefined => frontmatterField(frontmatter, `ki-${name}`)
const documentType = (frontmatter: string): string | undefined => kiField(frontmatter, 'document-type')
/**
 * The top-level fields in an old form: neither an outside tool's, from the one tracked list, nor `ki-` and kebab case.
 * Keys nested inside a field's value are indented, so they are never read.
 */
const oldFormFields = (frontmatter: string): readonly string[] =>
  [...frontmatter.matchAll(/^([A-Za-z_][\w.-]*):/gm)]
    .map((match) => match[1] ?? '')
    .filter((name) => fieldShape(name) === 'old')
/**
 * The `ki-` kebab name an old-form field takes, as the one-time migration renames it: a document's `type` becomes
 * `ki-document-type`, and any other field takes the prefix and kebab case, as `revised` becomes `ki-revised` and
 * `ki-created_at` becomes `ki-created-at`.
 */
export const forwardField = (field: string): string =>
  field === 'type'
    ? 'ki-document-type'
    : `ki-${field
        .replace(/^ki-/, '')
        .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
        .replace(/[_.]/g, '-')
        .toLowerCase()}`
// A format's word and version ref, as `ki-document-type: change@<ref>`; a kind with no `@` has no format standard.
const TYPED = /^([a-z][a-z0-9-]*)@(\S+)$/
/**
 * The formats of a skill's own files, whose standards `ki-skills` owns and whose checks are its rubric's SKILL-FMT
 * items; FMT passes over them.
 */
export const SKILL_FILE_FORMATS: ReadonlySet<string> = new Set(['skill', 'mode', 'exemplars', 'rubric'])

/** The format standards that sit beside this rubric, in the skill's own `references/`. */
export const FORMAT_STANDARDS_DIRECTORY = resolve(import.meta.dir, '../../../references')

export const inspectFormatStandards = (
  directory: string = FORMAT_STANDARDS_DIRECTORY
): readonly FormatStandardEvidence[] => {
  if (!existsSync(directory)) return []
  return readdirSync(directory)
    .flatMap((name) => {
      const word = /^standard-formats-([a-z][a-z0-9-]*)\.md$/.exec(name)?.[1]
      if (!word) return []
      const frontmatter = FRONTMATTER.exec(readFileSync(join(directory, name), 'utf8'))?.[1] ?? ''
      const version = kiField(frontmatter, 'version')?.replace(/^(['"])(.*)\1$/, '$2')
      return [{ word, ...(version ? { version } : {}) }]
    })
    .sort((left, right) => left.word.localeCompare(right.word))
}

/** A fenced block of this many lines or more is a schema or an example for the reference part. */
export const FENCED_BLOCK_LINES = 15
/** This many consecutive list items or table rows that each open on a code span make a field list. */
export const FIELD_RUN = 10
/** A line with this many code spans, mostly code, is a list of fields or identifiers. */
export const CODE_SPAN_LINE = 12
/** The share of a line's text that code spans must make up: a prose paragraph that mentions many names is not a list. */
export const CODE_SPAN_SHARE = 0.4
const HASH_TOKEN = /\b[0-9a-f]{32,}\b/
const REFERENCE_HEADING = /^##\s+\d+\.\s+Reference\s*$/

/** The detail a standard's text carries before its reference part, found from the Markdown alone. */
export const standardDetail = (path: string, content: string): StandardDetailEvidence => {
  const lines = content.replace(FRONTMATTER, '').split('\n')
  const reference = lines.findIndex((line) => REFERENCE_HEADING.test(line))
  const evidence = { path, longBlocks: 0, fieldRuns: 0, denseLines: 0, hashTokens: 0 }
  let inBlock = false
  let blockLines = 0
  let run = 0
  for (const line of reference === -1 ? lines : lines.slice(0, reference)) {
    if (/^\s*(```|~~~)/.test(line)) {
      if (inBlock && blockLines >= FENCED_BLOCK_LINES) evidence.longBlocks++
      inBlock = !inBlock
      blockLines = 0
      continue
    }
    if (inBlock) {
      blockLines++
      continue
    }
    // Links and bare URLs carry commit ids and paths that are not detail to move.
    const text = line.replace(/\]\([^)]*\)/g, ']').replace(/https?:\/\/\S+/g, '')
    if (HASH_TOKEN.test(text)) evidence.hashTokens++
    const spans = text.match(/`[^`]+`/g) ?? []
    if (spans.length >= CODE_SPAN_LINE && spans.join('').length >= CODE_SPAN_SHARE * text.trim().length)
      evidence.denseLines++
    if (/^\s*(?:[-*]|\d+\.|\|)\s*\**`/.test(line)) {
      run++
      if (run === FIELD_RUN) evidence.fieldRuns++
    } else if (line.trim() !== '') run = 0
  }
  return evidence
}

const inspectStandardDetail = (repository: string, paths: readonly string[]): readonly StandardDetailEvidence[] =>
  paths.flatMap((path) => {
    const content = readFileSync(join(repository, path), 'utf8')
    const frontmatter = FRONTMATTER.exec(content)?.[1]
    return frontmatter && /^standard(?:@|$)/.test(documentType(frontmatter) ?? '')
      ? [standardDetail(path, content)]
      : []
  })

const inspectTypedDocuments = (repository: string, paths: readonly string[]): readonly TypedDocumentEvidence[] => {
  const documents = paths.flatMap((path) => {
    const frontmatter = FRONTMATTER.exec(readFileSync(join(repository, path), 'utf8'))?.[1]
    const typed = frontmatter ? TYPED.exec(documentType(frontmatter) ?? '') : null
    if (!frontmatter || !typed || SKILL_FILE_FORMATS.has(typed[1] ?? '')) return []
    const revisedAt = kiField(frontmatter, 'revised')?.replace(/^(['"])(.*)\1$/, '$2')
    const oldFields = oldFormFields(frontmatter)
    return [
      {
        path,
        word: typed[1],
        ref: typed[2],
        revised: Boolean(revisedAt),
        ...(revisedAt ? { revisedAt } : {}),
        ...(oldFields.length > 0 ? { oldFields } : {})
      }
    ]
  })
  return documents
}

// A record's kind is `record`, with `@<version>` when it follows the record format; readers take the part before `@`.
const RECORD_TYPE = /^record(?:@\S+)?$/
const MARKDOWN_LINK = /\]\(([^)\s]+)\)/g
// `ki-packages` as a block list of at least one item, or a flow list.
const PACKAGES_LIST = /^ki-packages:[ \t]*(?:\[.*\][ \t]*|\n[ \t]*-[ \t]+\S.*)$/m

const inspectRecords = (repository: string, paths: readonly string[]): readonly RecordEvidence[] =>
  paths.flatMap((path) => {
    const content = readFileSync(join(repository, path), 'utf8')
    const match = FRONTMATTER.exec(content)
    const frontmatter = match?.[1]
    const type = frontmatter ? documentType(frontmatter) : undefined
    if (!frontmatter || !type || !RECORD_TYPE.test(type)) return []
    const lines = content.slice(match[0].length).split('\n')
    const title = lines.findIndex((line) => line.startsWith('# '))
    const rest = title === -1 ? [] : lines.slice(title + 1)
    const start = rest.findIndex((line) => line.trim() !== '')
    const end = rest.findIndex((line, index) => index > start && line.trim() === '')
    const opening = start === -1 || rest[start]?.startsWith('#') ? [] : rest.slice(start, end === -1 ? undefined : end)
    const field = (name: string) => kiField(frontmatter, name) || undefined
    const id = field('id')
    const at = field('at')?.replace(/^(['"])(.*)\1$/, '$2')
    const revisedAt = field('revised')?.replace(/^(['"])(.*)\1$/, '$2')
    const review = field('review')
    const theme = field('theme')
    const oldFields = oldFormFields(frontmatter)
    return [
      {
        path,
        versioned: type.includes('@'),
        ...(type.includes('@') ? { version: type.slice(type.indexOf('@') + 1) } : {}),
        ...(oldFields.length > 0 ? { oldFields } : {}),
        ...(id ? { id } : {}),
        ...(at ? { at } : {}),
        revised: Boolean(revisedAt),
        ...(revisedAt ? { revisedAt } : {}),
        ...(review ? { review } : {}),
        ...(theme ? { theme } : {}),
        packagesList: PACKAGES_LIST.test(frontmatter),
        headings: lines.filter((line) => line.startsWith('## ')).map((line) => line.slice(3).trim()),
        openingLinks: [...opening.join('\n').matchAll(MARKDOWN_LINK)].map((link) => link[1] ?? '')
      }
    ]
  })

// A store's contract lists its themes in a Markdown table whose first column is Theme, plain or bold, its header
// row followed by the delimiter row; either line may be indented up to three spaces or end in a carriage return.
const THEMES_TABLE = /^ {0,3}\|[ \t]*(?:\*\*)?Theme(?:\*\*)?[ \t]*\|[^\n]*\n {0,3}\|[ \t]*:?-+/m

// A fenced code block, whose table is an example rather than the store's list.
const FENCED_BLOCK = /^ {0,3}(`{3,}|~{3,})[^\n]*\n[\s\S]*?^ {0,3}\1[ \t]*\r?$/gm

// Whether the repository is a themed store, its root `STORE.md` listing its themes outside any code block.
const inspectThemed = (repository: string, held: readonly string[]): boolean => {
  if (isHeld(held, 'STORE.md')) return false
  const path = join(repository, 'STORE.md')
  return (
    existsSync(path) &&
    lstatSync(path).isFile() &&
    THEMES_TABLE.test(readFileSync(path, 'utf8').replace(FENCED_BLOCK, ''))
  )
}

// A format named in the old-form `type`: a word and a version ref, or `record`, the older records' kind.
const OLD_TYPED = /^(?:[a-z][a-z0-9-]*@\S+|record)$/

const inspectOldFormDocuments = (repository: string, paths: readonly string[]): readonly OldFormDocumentEvidence[] =>
  paths.flatMap((path) => {
    const frontmatter = FRONTMATTER.exec(readFileSync(join(repository, path), 'utf8'))?.[1]
    if (!frontmatter || documentType(frontmatter) !== undefined) return []
    if (!OLD_TYPED.test(frontmatterField(frontmatter, 'type') ?? '')) return []
    return [{ path, oldFields: oldFormFields(frontmatter) }]
  })

// The working areas keep their own READMEs, and so does everything in them.
const WORKING_AREAS: ReadonlySet<string> = new Set(['+', '-'])
// A folder is a knowledge graph by carrying `_graph.md`, wherever it sits; no check here reads inside it.
const GRAPH_ROOT = '_graph.md'

// A skill's shipped templates, `skills/<area>/<skill>/assets/templates/`, are pages for the repositories that adopt
// them, such as a working area's README, not this repository's folder pages.
const isSkillTemplate = (parts: readonly string[]): boolean =>
  parts[0] === 'skills' && parts[3] === 'assets' && parts[4] === 'templates'

// A vendored package, `packages/<name>/` beside a root `<name>-lock.json`, is another repository's tree copied whole;
// its folder pages belong to its upstream and are never edited here.
const isVendoredPackage = (repository: string, parts: readonly string[]): boolean =>
  parts[0] === 'packages' && parts.length >= 3 && existsSync(join(repository, `${parts[1]}-lock.json`))

// Whether a vendored-package or package-README test would have to open a held path: such a page is not evaluated.
const needsHeldPath = (held: readonly string[], parts: readonly string[]): boolean => {
  if (held.length === 0) return false
  const folder = parts.slice(0, -1).join('/')
  const lock = parts[0] === 'packages' && parts.length >= 3 ? `${parts[1]}-lock.json` : undefined
  return (
    (lock !== undefined && isHeld(held, lock)) ||
    (parts[parts.length - 1] === 'README.md' &&
      (isHeld(held, `${folder}/package.json`) || isHeld(held, `${folder}/pyproject.toml`)))
  )
}

// A Python package's own README: its `pyproject.toml` names it, as `readme = "README.md"` or
// `readme = { file = "README.md", ... }` under `[project]`, so the build and the registry read it, not the folder.
const pyprojectNamesReadme = (folder: string): boolean => {
  const path = join(folder, 'pyproject.toml')
  if (!existsSync(path)) return false
  try {
    const readme = (Bun.TOML.parse(readFileSync(path, 'utf8')) as { project?: { readme?: unknown } }).project?.readme
    const file = typeof readme === 'string' ? readme : (readme as { file?: unknown } | undefined)?.file
    return typeof file === 'string' && file.replace(/^\.\//, '') === 'README.md'
  } catch {
    return false
  }
}

/**
 * The folder pages in an old position, from the repository's Markdown files: a `README.md` below the root, and a
 * same-name folder note, `<Folder>/<Folder>.md`. The root's `README.md`, the working areas and everything in them, a
 * graph folder (any folder carrying `_graph.md`), hidden folders such as `.github/`, a skill's shipped
 * `assets/templates/`, a vendored package tree (`packages/<name>/` beside a root `<name>-lock.json`), and a package's own `README.md`, beside its `package.json` or named by its `pyproject.toml`'s `[project] readme`, are passed over.
 */
export const inspectOldFolderPages = (
  repository: string,
  paths: readonly string[],
  held: readonly string[] = []
): readonly OldFolderPageEvidence[] => {
  const graphs = paths
    .filter((path) => path === GRAPH_ROOT || path.endsWith(`/${GRAPH_ROOT}`))
    .map((path) => path.slice(0, -GRAPH_ROOT.length))
  return paths.flatMap((path): OldFolderPageEvidence[] => {
    const parts = path.split('/')
    if (parts.length < 2) return []
    const top = parts[0] ?? ''
    // A root graph, `''`, leaves `docs/` plain: it is management, never knowledge.
    if (WORKING_AREAS.has(top) || graphs.some((graph) => (graph ? path.startsWith(graph) : top !== 'docs'))) return []
    if (parts.some((part) => part.startsWith('.'))) return []
    if (isSkillTemplate(parts)) return []
    // A page whose own test would open a held path is not evaluated, and the held scope is reported beside the rest.
    if (needsHeldPath(held, parts)) return []
    if (isVendoredPackage(repository, parts)) return []
    const name = parts[parts.length - 1] ?? ''
    const folder = parts[parts.length - 2] ?? ''
    if (name === 'README.md') {
      const folderPath = join(repository, ...parts.slice(0, -1))
      return existsSync(join(folderPath, 'package.json')) || pyprojectNamesReadme(folderPath)
        ? []
        : [{ path, kind: 'readme' }]
    }
    return name === `${folder}.md` ? [{ path, kind: 'folder-note' }] : []
  })
}

const inspectOwnedFile = (
  repository: string,
  name: OwnedFile,
  expected: string,
  held: readonly string[]
): OwnedFileState => {
  if (isHeld(held, name)) return 'held'
  const path = join(repository, name)
  if (!existsSync(path)) return 'missing'
  const metadata = lstatSync(path)
  if (!metadata.isFile() || metadata.isSymbolicLink()) return 'unsafe'
  const original = readFileSync(path, 'utf8')
  return sha256(original) === sha256(expected) ? 'canonical' : 'drifted'
}

/**
 * Reads the comment block directly above each `owned_file_exceptions` element in `.ki.toml`. The array holds
 * filenames only; each reason is the comment on the line or lines above its entry.
 */
const exceptionReasons = (text: string): ReadonlyMap<string, string> => {
  const reasons = new Map<string, string>()
  const lines = text.split(/\r?\n/)
  const opening = lines.findIndex((line) => /^owned_file_exceptions\s*=\s*\[/.test(line.trim()))
  if (opening < 0) return reasons
  let comment: string[] = []
  for (const line of lines.slice(opening + 1)) {
    const trimmed = line.trim()
    if (trimmed.startsWith(']')) break
    if (trimmed.startsWith('#')) comment.push(trimmed.replace(/^#+\s*/, ''))
    else {
      const name = /^"([^"]+)"\s*,?$/.exec(trimmed)?.[1]
      if (name && comment.length) reasons.set(name, comment.join(' ').trim())
      comment = []
    }
  }
  return reasons
}

const ownedFileExceptions = (
  configuration: Readonly<Record<string, unknown>>,
  configurationText: string
): readonly OwnedFileException[] => {
  const declared = configuration.owned_file_exceptions
  if (declared === undefined) return []
  if (!Array.isArray(declared))
    return [
      {
        name: 'owned_file_exceptions',
        issue:
          'must be an array of owned filenames under [skills.ki-authoring], each with its reason as a comment on the line above'
      }
    ]
  const reasons = exceptionReasons(configurationText)
  return declared.map((value) => {
    if (typeof value !== 'string') return { name: String(value), issue: 'must be an owned filename string' }
    if (!(value in canonical)) return { name: value, issue: 'is not a currently owned file' }
    const reason = reasons.get(value)
    if (!reason) return { name: value, issue: 'must have its reason as a comment on the line above' }
    return { name: value, reason }
  })
}

/** The quoted entries of a `.rumdl.toml` `exclude = [...]` list, comment lines left out. */
const excludeEntries = (text: string): readonly string[] => {
  const list = /^exclude\s*=\s*\[([\s\S]*?)^\]/m.exec(text)?.[1] ?? ''
  const code = list
    .split('\n')
    .filter((line) => !line.trim().startsWith('#'))
    .join('\n')
  return [...code.matchAll(/"([^"\n]*)"/g)].map((match) => match[1] ?? '')
}

const createOwnedFileDraft = (
  repository: string,
  name: OwnedFile,
  mutable: boolean,
  expected: string,
  held: readonly string[],
  exception?: string,
  withheld = false
): OwnedFileDraft => {
  const state = inspectOwnedFile(repository, name, expected, held)
  let requested = false
  // A malformed declaration withholds the write as well: its intent is unclear, so CONFORM leaves the file as it is.
  // A drifted `.rumdl.toml` holding exclusions nobody declared is withheld the same way: they may be deliberate, and
  // overwriting would silently drop them, so CONFORM leaves the file until they are declared in `rumdl_exclude`.
  const kept = new Set(excludeEntries(expected))
  const undeclared =
    name === '.rumdl.toml' && state === 'drifted'
      ? excludeEntries(readFileSync(join(repository, name), 'utf8')).filter((entry) => !kept.has(entry))
      : []
  const protectedDrift = (state === 'drifted' && Boolean(exception)) || withheld || undeclared.length > 0
  return {
    evidence: {
      name,
      state,
      ...(exception ? { exception } : {}),
      ...(undeclared.length > 0 ? { undeclaredExclusions: undeclared } : {}),
      ...(mutable && state !== 'unsafe' && state !== 'held'
        ? {
            synchronise: () => {
              if (!protectedDrift) requested = true
            }
          }
        : {})
    },
    proposal: () =>
      requested && state !== 'canonical'
        ? {
            path: name,
            content: expected,
            ...(state === 'missing' ? { create: true } : {})
          }
        : undefined
  }
}

const commandDetail = (stdout: string | null, stderr: string | null, fallback?: string): string | undefined => {
  const detail = [stdout, stderr, fallback]
    .filter((value): value is string => Boolean(value?.trim()))
    .join('\n')
    .trim()
  return detail ? detail.split('\n').slice(0, 8).join('\n    ') : undefined
}

/** The configuration files rumdl discovers and opens itself: a held one means rumdl cannot be run at all. */
const RUMDL_CONFIGURATIONS = [RUMDL_CONFIG, 'rumdl.toml', '.config/rumdl.toml', 'pyproject.toml'] as const

/**
 * The held paths as they are named on disk, case matched, for rumdl's `--exclude`: each declared entry is resolved
 * level by level by listing only its unheld ancestors, so a held folder is never itself listed. An entry that names
 * nothing on disk holds nothing there and is left out.
 */
const heldOnDisk = (repository: string, held: readonly string[]): readonly string[] => {
  const found = new Set<string>()
  for (const entry of held) {
    let level: string[] = ['']
    for (const segment of entry.split('/')) {
      const next: string[] = []
      for (const prefix of level) {
        if (
          prefix !== '' &&
          isHeld(
            held.filter((other) => other !== entry),
            prefix
          )
        )
          continue
        try {
          for (const name of readdirSync(join(repository, prefix)))
            if (name.toLowerCase() === segment) next.push(prefix ? `${prefix}/${name}` : name)
        } catch {
          // An unreadable ancestor holds nothing that can be excluded here.
        }
      }
      level = next
    }
    for (const path of level) found.add(path)
  }
  return [...found].sort()
}

/** The configuration names rumdl discovers besides its own: markdownlint files it reads when it finds no rumdl one. */
const DISCOVERED_CONFIGURATIONS = [
  ...RUMDL_CONFIGURATIONS,
  '.markdownlint.json',
  '.markdownlint.jsonc',
  '.markdownlint.yaml',
  '.markdownlint.yml',
  '.markdownlint-cli2.jsonc',
  '.markdownlint-cli2.yaml',
  'markdownlint.json',
  'markdownlint.jsonc'
] as const

/**
 * A path with every link along it resolved, by `lstat` and `readlink` alone: the file itself is never opened, so an
 * unreadable one still resolves, which `realpathSync` does not manage. Throws when a component is missing or the
 * links loop.
 */
const resolveLinks = (path: string): string => {
  let pending = resolve(path).split('/').filter(Boolean)
  let resolved = ''
  for (let hops = 0; pending.length > 0; ) {
    const [name, ...rest] = pending as [string, ...string[]]
    const next = `${resolved}/${name}`
    if (lstatSync(next).isSymbolicLink()) {
      if (++hops > 40) throw new Error('too many links')
      const target = readlinkSync(next)
      pending = [...(target.startsWith('/') ? target : `${resolved}/${target}`).split('/').filter(Boolean), ...rest]
      resolved = ''
      pending = resolve(`/${pending.join('/')}`)
        .split('/')
        .filter(Boolean)
    } else {
      resolved = next
      pending = rest
    }
  }
  return resolved === '' ? '/' : resolved
}

/**
 * A discovered configuration file that is a link into held scope, as a reason to withhold rumdl, or undefined. rumdl
 * looks for its configuration in the repository and in each parent folder, and opens whatever a link there reaches,
 * so each candidate's own path is resolved (the candidate only, never anything under a held folder) against the
 * held roots, in the repository's real location.
 */
const discoveredConfigurationInHeld = (repository: string, held: readonly string[]): string | undefined => {
  let root: string
  try {
    root = resolveLinks(repository)
  } catch {
    return undefined
  }
  for (let folder = resolve(repository); ; folder = dirname(folder)) {
    for (const name of DISCOVERED_CONFIGURATIONS) {
      const candidate = join(folder, name)
      let target: string
      try {
        target = resolveLinks(candidate)
      } catch {
        continue
      }
      const within = relative(root, target)
      if (within !== '' && !within.startsWith('..') && isHeld(held, within.split(/[\\/]/u).join('/')))
        return `rumdl discovers ${join(folder === resolve(repository) ? '' : folder, name) || name}, which resolves into a held path`
    }
    if (dirname(folder) === folder) return undefined
  }
}

/** What rumdl is told about held scope: the exclusion list to pass, or why it cannot be run at all. */
export type MarkdownScope = {
  held: readonly string[]
  /** The `--exclude` list: the repository's own excludes and every held path, as named on disk. */
  exclude: readonly string[]
  /** Set when rumdl would open a configuration file the repository holds. */
  blocked?: string
}

/** The scope a rumdl run takes for a repository: nothing when nothing is held, so its own configuration governs. */
export const markdownScope = (
  repository: string,
  held: readonly string[],
  declared: readonly string[] = []
): MarkdownScope => {
  // A declared entry that the exclude syntax cannot carry holds nothing here, yet names a file rumdl would open.
  const unrepresentable = unrepresentableHeldEntries(repository)
  if (unrepresentable.length > 0)
    return {
      held,
      exclude: [],
      blocked: `its exclude syntax cannot represent the hold on ${unrepresentable.map((entry) => JSON.stringify(entry)).join(', ')}, so rumdl would open it`
    }
  if (held.length === 0) return { held, exclude: [] }
  const configuration = RUMDL_CONFIGURATIONS.find((name) => isHeld(held, name))
  if (isHeld(held, '.') || configuration)
    return {
      held,
      exclude: [],
      blocked: configuration
        ? `rumdl reads ${configuration}, which the repository holds`
        : 'the repository holds everything'
    }
  const aliased = discoveredConfigurationInHeld(repository, held)
  if (aliased) return { held, exclude: [], blocked: aliased }
  const onDisk = heldOnDisk(repository, held)
  const unsafe = onDisk.filter((name) => heldExcludeUnsafe(name))
  if (unsafe.length > 0)
    return {
      held,
      exclude: [],
      blocked: `its exclude syntax cannot represent the held name ${unsafe.map((name) => JSON.stringify(name)).join(', ')}, so rumdl would open it`
    }
  // A command-line `--exclude` replaces the configuration's list, so the repository's own excludes are restated.
  return {
    held,
    exclude: [...new Set([...excludePatterns(repository, declared, held), ...onDisk])]
  }
}

/** A rumdl command that leaves held scope out, so the tool never opens, and CONFORM never rewrites, it. */
const withoutHeld = (command: ConformCommand, scope: MarkdownScope): ConformCommand =>
  scope.exclude.length === 0
    ? command
    : { ...command, arguments: [...command.arguments.slice(0, -1), '--exclude', scope.exclude.join(','), '.'] }

const inspectMarkdown = (repository: string, scope: MarkdownScope = { held: [], exclude: [] }): MarkdownAudit => {
  if (scope.blocked) return { clean: true, notRun: scope.blocked }
  for (const command of MARKDOWN_AUDIT_COMMANDS) {
    const guarded = withoutHeld(command, scope)
    const result = spawnSync(guarded.program, guarded.arguments, {
      cwd: repository,
      encoding: 'utf8',
      shell: false,
      stdio: ['ignore', 'pipe', 'pipe']
    })
    if (!result.error && result.status === 0) continue
    const detail = commandDetail(result.stdout, result.stderr, result.error?.message)
    return { clean: false, ...(detail ? { detail } : {}) }
  }
  return { clean: true }
}

export type MarkdownInspector = (repository: string, scope?: MarkdownScope) => MarkdownAudit

const HOOK = '.githooks/pre-commit'

// A staged listing piped to a check-only rumdl: the hook checks Markdown where it stands rather than rewriting it.
const checksStagedMarkdown = (line: string): boolean =>
  /\bgit diff --cached\b/.test(line) && /\brumdl check\b/.test(line) && !/(^|\s)--(fix|write)\b/.test(line)

/**
 * What a commit gate without a package runs over staged Markdown. A package-backed gate reaches rumdl through
 * lint-staged under `ki-engineering` `SCR-11`, and `ki-repo` `HOOK-1` owns whether the hook exists.
 */
export const inspectMarkdownHook = (root: string, held: readonly string[] = []): readonly AuditOutcome[] => {
  const heldOutcome = (name: string): readonly AuditOutcome[] => [
    {
      status: 'INFO',
      message: `held, not evaluated: ${name} is held, so the commit-gate check did not open it and says nothing about it`,
      subject: name
    }
  ]
  if (isHeld(held, HOOK)) return heldOutcome(HOOK)
  const path = join(root, HOOK)
  if (!existsSync(path))
    return [
      { status: 'NOT_APPLICABLE', message: 'no committed .githooks/pre-commit; ki-repo HOOK-1 owns its existence' }
    ]
  if (isHeld(held, 'package.json')) return heldOutcome('package.json')
  if (existsSync(join(root, 'package.json')))
    return [
      {
        status: 'NOT_APPLICABLE',
        message: 'a package-backed hook checks staged Markdown through lint-staged; ki-engineering SCR-11 owns it'
      }
    ]
  const metadata = lstatSync(path)
  if (!metadata.isFile() || metadata.isSymbolicLink())
    return [{ status: 'VIOLATION', message: `${HOOK} is not a safe regular file`, subject: HOOK }]
  const lines = readFileSync(path, 'utf8')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => !line.startsWith('#'))
  return lines.some(checksStagedMarkdown)
    ? [{ status: 'PASS', message: `${HOOK} checks staged Markdown with rumdl, check-only`, subject: HOOK }]
    : [
        {
          status: 'VIOLATION',
          message: `${HOOK} does not run a check-only \`rumdl check\` over the staged Markdown`,
          subject: HOOK
        }
      ]
}

export const createAuthoringSession = (
  { mode, repository, configuration, publication }: RubricContextOptions,
  markdownInspector: MarkdownInspector = inspectMarkdown,
  formatStandards: string = FORMAT_STANDARDS_DIRECTORY
): RubricSession<AuthoringRubricContext> => {
  const target = resolve(repository)
  // The declaration is the one thing read before anything else: it is `.ki.toml`, which is never itself held. A
  // repository that holds itself whole, `.`, is read no further, not even for its existence.
  // A declared entry the exclude syntax cannot carry still holds its literal path for every in-process check.
  const held = [
    ...new Set([
      ...readHeldPaths(target),
      ...unrepresentableHeldEntries(target).map((entry) =>
        entry
          .trim()
          .replace(/^(?:\.\/)+/u, '')
          .replace(/\/+$/u, '')
          .toLowerCase()
      )
    ])
  ]
  const heldRepository = isHeld(held, '.')
  const targetExists = heldRepository || (existsSync(target) && lstatSync(target).isDirectory())
  const mutable = mode === 'conform' && targetExists && !heldRepository
  let normaliseMarkdown = false
  const configurationPath = join(target, '.ki.toml')
  const exceptions = ownedFileExceptions(
    configuration,
    targetExists && existsSync(configurationPath) && lstatSync(configurationPath).isFile()
      ? readFileSync(configurationPath, 'utf8')
      : ''
  )
  const declared = declaredExclusions(configuration, targetExists ? target : undefined, held)
  const excluded = declared?.entries ?? []
  const expected: Record<OwnedFile, string> = { ...canonical, '.rumdl.toml': renderRumdl(excluded) }
  const ownedDrafts = (Object.keys(canonical) as OwnedFile[]).map((name) =>
    createOwnedFileDraft(
      target,
      name,
      mutable,
      expected[name],
      held,
      exceptions.find((exception) => exception.name === name)?.reason,
      name === '.rumdl.toml' && (declared?.issues.length ?? 0) > 0
    )
  )
  const frontmatterDrafts = targetExists ? createFrontmatterDrafts(target, mutable, excluded, held) : []
  const removals = new Set<string>()
  const retired: readonly RetiredFileEvidence[] = RETIRED_FILES.map((name) => {
    const heldFile = isHeld(held, name)
    const present = targetExists && !heldFile && existsSync(join(target, name))
    return {
      name,
      present,
      ...(heldFile ? { held: true } : {}),
      ...(mutable && present
        ? {
            remove: () => {
              removals.add(name)
            }
          }
        : {})
    }
  })
  const scope = targetExists ? markdownScope(target, held, excluded) : { held, exclude: [] }
  const typedPaths = targetExists ? markdownFiles(target, markdownExclusions(target, excluded, held), held) : []
  const context: AuthoringRubricContext = {
    rubric: { publication },
    formats: {
      documents: targetExists ? inspectTypedDocuments(target, typedPaths) : [],
      standards: inspectFormatStandards(formatStandards),
      standardDetail: targetExists ? inspectStandardDetail(target, typedPaths) : [],
      records: targetExists ? inspectRecords(target, typedPaths) : [],
      themed: targetExists && inspectThemed(target, held),
      oldFormDocuments: targetExists ? inspectOldFormDocuments(target, typedPaths) : [],
      held
    },
    folderPages: {
      exists: targetExists,
      pages: targetExists ? inspectOldFolderPages(target, typedPaths, held) : [],
      held
    },
    markdown: {
      target,
      exists: targetExists,
      audit: !targetExists ? { clean: false } : heldRepository ? { clean: true } : markdownInspector(target, scope),
      frontmatter: { files: frontmatterDrafts.map((draft) => draft.evidence), held },
      hook: targetExists ? inspectMarkdownHook(target, held) : [],
      ...(mutable
        ? {
            normalise: () => {
              normaliseMarkdown = true
            }
          }
        : {})
    },
    owned: {
      targetExists,
      files: ownedDrafts.map((draft) => draft.evidence),
      exceptions,
      ...(declared ? { declaredExclusions: declared } : {}),
      held,
      retired
    },
    toml: {},
    synchronisation: {}
  }

  return {
    subjects: [
      { families: ['RUBRIC'], context: () => context },
      { families: ['FMT', 'PAGE', 'MD', 'OWN', 'TOML', 'WP', 'SYNC'], context: () => context }
    ],
    proposal: () => ({
      writes: ownedDrafts
        .flatMap((draft) => {
          const write = draft.proposal()
          return write ? [write] : []
        })
        .concat(
          frontmatterDrafts.flatMap((draft) => {
            const write = draft.proposal()
            return write ? [write] : []
          })
        ),
      ...(removals.size > 0 || normaliseMarkdown
        ? {
            commands: [
              // Removal precedes normalisation so the gate never runs against a repository
              // still carrying a competing configuration.
              ...(removals.size > 0
                ? [{ program: 'rm', arguments: ['-f', '--', ...[...removals].sort()] } satisfies ConformCommand]
                : []),
              ...(normaliseMarkdown
                ? MARKDOWN_CONFORM_COMMANDS.filter(() => !scope.blocked).map((command) => withoutHeld(command, scope))
                : [])
            ]
          }
        : {})
    })
  }
}
