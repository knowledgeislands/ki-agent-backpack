import { createHash } from 'node:crypto'
import { lstatSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { isHeld } from '../../shared/held-paths.ts'

export const MARKDOWN_FILE = /\.(?:md|markdown|mdx)$/i
const VERIFIER_READ_LIMIT = 8 * 1024 * 1024
const HEX_64 = /^[a-f\d]{64}$/
const HEX_40 = /^[a-f\d]{40}$/
const RELEASE = /^\d+\.\d+\.\d+$/

const sha256 = (content: Uint8Array): string => createHash('sha256').update(content).digest('hex')

/** What is wrong with a path inside the repository, or nothing: relative, normalised and in forward slashes. */
export const pathIssue = (entry: unknown): string | undefined => {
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

/**
 * A repository file's raw bytes, or nothing: a held path is refused before it is stat-ed or opened, and neither the
 * file nor any folder on its way may be a link.
 */
const readBytes = (repository: string, relative: string, held: readonly string[]): Buffer | undefined => {
  if (isHeld(held, relative) || pathIssue(relative)) return undefined
  try {
    const segments = relative.split('/')
    for (let end = 1; end < segments.length; end++)
      if (lstatSync(join(repository, ...segments.slice(0, end))).isSymbolicLink()) return undefined
    const path = join(repository, relative)
    const metadata = lstatSync(path)
    if (!metadata.isFile() || metadata.isSymbolicLink() || metadata.size > VERIFIER_READ_LIMIT) return undefined
    return readFileSync(path)
  } catch {
    return undefined
  }
}

const readCapped = (repository: string, relative: string, held: readonly string[]): string | undefined =>
  readBytes(repository, relative, held)?.toString('utf8')

/** Every Markdown file below a folder, and every link in it, as repository-relative paths; links are not followed. */
const markdownBelow = (
  repository: string,
  folder: string,
  held: readonly string[]
): { markdown: string[]; links: string[] } => {
  const markdown: string[] = []
  const links: string[] = []
  const walk = (directory: string): void => {
    if (isHeld(held, directory)) return
    for (const entry of readdirSync(join(repository, directory), { withFileTypes: true })) {
      const path = `${directory}/${entry.name}`
      if (isHeld(held, path)) continue
      if (entry.isSymbolicLink()) links.push(path)
      else if (entry.isDirectory()) walk(path)
      else if (MARKDOWN_FILE.test(entry.name)) markdown.push(path)
    }
  }
  walk(folder)
  return { markdown: markdown.sort(), links: links.sort() }
}

/**
 * A package script split into the commands its `&&` chain runs, and whether the chain's exit status is the chain's
 * own: a pipe, `||`, `;`, `&`, a newline, a substitution or an escape outside quotes hides a failure, so a script
 * holding one is unsafe and nothing in it counts as run. Quoted text is kept whole, so a quoted `&&` splits nothing.
 */
const commandChain = (script: string): { commands: string[]; safe: boolean } => {
  const commands: string[] = []
  let current = ''
  let quote = ''
  let safe = true
  for (let index = 0; index < script.length; index++) {
    const character = script[index] as string
    const next = script[index + 1]
    if (quote) {
      if (character === quote) quote = ''
      else if (quote === '"' && (character === '`' || (character === '$' && next === '('))) safe = false
      current += character
    } else if (character === '"' || character === "'") {
      quote = character
      current += character
    } else if (character === '&' && next === '&') {
      commands.push(current.trim())
      current = ''
      index++
    } else if (/[&|;`\\\n\r]/.test(character) || (character === '$' && next === '(')) {
      safe = false
      current += character
    } else current += character
  }
  commands.push(current.trim())
  return { commands: commands.filter((command) => command !== ''), safe: safe && quote === '' }
}

const SCRIPT_REFERENCE = /^(?:bun|npm|pnpm|yarn)(?:\s+run)?\s+([\w:.-]+)(?:\s|$)/
const WIRED_ROOTS = ['test', 'verify', 'check', 'validate']

/**
 * The command a package script runs when a test, verify, check or validate script reaches it, following `bun run
 * <name>` as a command of a safe `&&` chain; a name that is only quoted, echoed or after `||` is not reached.
 */
const wiredScript = (
  repository: string,
  name: string,
  held: readonly string[],
  packageFolder = ''
): string | undefined => {
  const text = readCapped(repository, packageFolder === '' ? 'package.json' : `${packageFolder}/package.json`, held)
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
    const chain = commandChain(String(scripts[current]))
    if (!chain.safe) continue
    for (const command of chain.commands) {
      const next = SCRIPT_REFERENCE.exec(command)?.[1]
      if (next !== undefined && typeof scripts[next] === 'string') queue.push(next)
    }
  }
  return reach.has(name) && typeof scripts[name] === 'string' ? (scripts[name] as string) : undefined
}

const RUNNERS = new Set(['bun', 'bunx', 'node', 'tsx', 'deno', 'python', 'python3', 'sh', 'bash'])

/**
 * Whether a package script actually runs the lock's check: one of its `&&` commands starts a runner on a repository
 * file, and the lock is an argument of that command or is named on a live line of that file. An `echo`, a quoted
 * mention or a comment names the lock without checking it, and is not accepted.
 */
const commandNamesLock = (
  repository: string,
  script: string,
  lock: string,
  held: readonly string[],
  packageFolder = ''
): boolean => {
  const chain = commandChain(script)
  if (!chain.safe) return false
  return chain.commands.some((command) => {
    const tokens = command.split(/\s+/)
    if (!RUNNERS.has(tokens[0] as string)) return false
    const rest = tokens.slice(1).filter((token, index) => !(index === 0 && (token === 'run' || token === 'x')))
    const file = rest.find((token) => !token.startsWith('-'))
    if (file === undefined || MARKDOWN_FILE.test(file) || pathIssue(file) !== undefined) return false
    // A package script runs from its own package folder, so its file and lock are relative to that folder.
    const text = readCapped(repository, packageFolder === '' ? file : `${packageFolder}/${file}`, held)
    if (text === undefined) return false
    return (
      rest.includes(lock) || text.split(/\r?\n/).some((line) => line.includes(lock) && !/^\s*(?:#|\/\/)/.test(line))
    )
  })
}

/** Whether a package script runs the vendoring tool's `verify` as one of its `&&` commands, bare and unquoted. */
const runsVerifier = (script: string, tool: string): boolean => {
  const chain = commandChain(script)
  const invocation = new RegExp(`^(?:bun|node)\\s+(?:run\\s+)?(?:\\./)?${tool.replace(/[.]/g, '\\.')}\\s+verify$`)
  return chain.safe && chain.commands.some((command) => invocation.test(command))
}

type Json = Record<string, unknown>
const isRecord = (value: unknown): value is Json => value !== null && typeof value === 'object' && !Array.isArray(value)
const isDigests = (value: unknown): value is Record<string, string> =>
  isRecord(value) && Object.values(value).every((entry) => typeof entry === 'string' && HEX_64.test(entry))

/** SHA-256 over each path and digest in path order, as both vendoring tools write their whole-tree digest. */
const treeDigest = (files: Record<string, string>): string => {
  const hash = createHash('sha256')
  for (const path of Object.keys(files).sort()) hash.update(`${path}\0${files[path]}\n`)
  return hash.digest('hex')
}

/** What a recognised lock schema yields for one excluded folder: its digests and the vendoring tool's own. */
type Resolution = {
  /** Digests by path relative to the excluded folder. */
  covered: Record<string, string>
  /** The vendoring tool the check must run, as its repository path. */
  tool: string
  /** Digests of the tool's own files, by repository path, taken from the lock. */
  toolFiles: Record<string, string>
}

const STOA_PACKAGE = /^stoa(?:-[a-z][a-z\d]*)*$/
/** The base package, which carries the vendoring tool: `stoa-base-elements` since the base was renamed, `stoa` before. */
const STOA_BASES = ['stoa-base-elements', 'stoa'] as const
const STOA_TOOL_FILES = ['tooling/stoa.js', 'tooling/lock.js']
const HNR_FOLDER = 'packages/hnr-site-profile'
const HNR_TOOL = `${HNR_FOLDER}/tooling/hnr.ts`

const storybookPathIssue = (path: unknown): boolean =>
  typeof path !== 'string' ||
  path === '' ||
  path.includes('\\') ||
  path.startsWith('/') ||
  path.endsWith('/') ||
  path
    .split('/')
    .some(
      (part, index) =>
        !part ||
        part === '.' ||
        part === '..' ||
        part === '.git' ||
        part === 'node_modules' ||
        (index === 0 && (part === 'packages' || part === '.stoa-sync'))
    )

/**
 * The Stoa nested-package lock, `stoa-lock.json` at the repository root: `version` 1 (the one package `stoa`, `files`
 * flat) or 2 (`packages` and `files` by package, an optional `storybook` folder), `source` `../packages-stoa`, and a
 * release and commit. Each package is vendored at `packages/<name>/` and its digests are relative to that folder.
 */
const resolveStoa = (lock: Json, folder: string): Resolution | string => {
  const { version, source, release, revision } = lock
  if (version !== 1 && version !== 2) return 'is not a Stoa lock of version 1 or 2'
  if (source !== '../packages-stoa') return 'must name its source as ../packages-stoa'
  if (typeof release !== 'string' || !RELEASE.test(release)) return 'must record a release such as 0.65.0'
  if (typeof revision !== 'string' || !HEX_40.test(revision))
    return 'must record the 40-character commit it was copied from'
  let byPackage: Record<string, Record<string, string>>
  if (version === 1) {
    if (!isDigests(lock.files)) return 'must record each file digest under `files`'
    byPackage = { stoa: lock.files }
  } else {
    const { packages, files } = lock
    if (
      !Array.isArray(packages) ||
      !STOA_BASES.some((base) => packages.includes(base)) ||
      !packages.every((name) => typeof name === 'string' && STOA_PACKAGE.test(name))
    )
      return 'must list its packages, the base package (stoa-base-elements, or stoa in an older lock) among them'
    if (!isRecord(files) || !Object.values(files).every(isDigests) || !packages.every((name) => name in files))
      return 'must record each package file digest under `files`'
    byPackage = Object.fromEntries(packages.map((name) => [name, files[name] as Record<string, string>]))
  }
  let covered: Record<string, string> | undefined
  const name = folder.startsWith('packages/') ? folder.slice('packages/'.length) : undefined
  if (name !== undefined && Object.hasOwn(byPackage, name)) covered = byPackage[name]
  const storybook = lock.storybook
  if (storybook !== undefined) {
    if (version === 1) return 'must not hold a storybook entry in a version 1 lock'
    if (
      !isRecord(storybook) ||
      storybookPathIssue(storybook.path) ||
      !isDigests(storybook.files) ||
      typeof storybook.hash !== 'string' ||
      storybook.hash !== treeDigest(storybook.files)
    )
      return 'has a malformed storybook entry'
    if (storybook.path === folder) covered = storybook.files
  }
  if (covered === undefined) return `lists no package or storybook folder ${folder}`
  const baseName = STOA_BASES.find((candidate) => Object.hasOwn(byPackage, candidate)) ?? 'stoa'
  const base = byPackage[baseName] as Record<string, string>
  const toolFiles: Record<string, string> = {}
  for (const file of STOA_TOOL_FILES) {
    if (!(file in base)) return `must record the vendoring tool file ${file}`
    toolFiles[`packages/${baseName}/${file}`] = base[file] as string
  }
  return { covered, tool: `packages/${baseName}/tooling/stoa.js`, toolFiles }
}

/**
 * The HNR profile-relative lock, `hnr-site-profile-lock.json` at the repository root: `version` 1, `source`
 * `../packages-hnr-site-profile`, a release, commit and Stoa release, the whole-tree `digest` and `files`, whose
 * paths are relative to the one folder `packages/hnr-site-profile`.
 */
const resolveHnr = (lock: Json, folder: string): Resolution | string => {
  const { version, source, release, revision, vendored, stoa, digest, files } = lock
  if (version !== 1) return 'is not an HNR profile lock of version 1'
  if (source !== '../packages-hnr-site-profile') return 'must name its source as ../packages-hnr-site-profile'
  if (typeof release !== 'string' || !RELEASE.test(release)) return 'must record a release such as 0.39.0'
  if (typeof revision !== 'string' || !HEX_40.test(revision))
    return 'must record the 40-character commit it was copied from'
  if (typeof vendored !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(vendored))
    return 'must record the date it was vendored'
  if (typeof stoa !== 'string' || !RELEASE.test(stoa)) return 'must record the Stoa release it requires'
  if (!isDigests(files)) return 'must record each file digest under `files`'
  if (typeof digest !== 'string' || digest !== treeDigest(files))
    return 'records a whole-tree digest that its files do not give'
  if (folder !== HNR_FOLDER) return `covers ${HNR_FOLDER}, not ${folder}`
  if (!('tooling/hnr.ts' in files)) return 'must record the vendoring tool file tooling/hnr.ts'
  return { covered: files, tool: HNR_TOOL, toolFiles: { [HNR_TOOL]: files['tooling/hnr.ts'] as string } }
}

/** The two recognised vendoring lock schemas, by their fixed file at the repository root. */
const ADAPTERS: Record<string, (lock: Json, folder: string) => Resolution | string> = {
  'stoa-lock.json': resolveStoa,
  'hnr-site-profile-lock.json': resolveHnr
}

/** Whether a lock-relative path stays inside the folder it is relative to. */
const insideFolder = (key: string): boolean => pathIssue(key) === undefined

/**
 * Checks the excluded folder against a recognised vendoring lock by raw bytes: every locked file exists as a regular
 * file and has the recorded digest, and every Markdown file in the folder, even one the vendoring walker ignores, is
 * among them with its current digest.
 */
const adapterIssue = (
  repository: string,
  folder: string,
  lockPath: string,
  parsed: unknown,
  check: unknown,
  held: readonly string[]
): string | undefined => {
  const prefix = `verifier lock ${lockPath}`
  if (!isRecord(parsed)) return `${prefix} is not a JSON object`
  const resolved = (ADAPTERS[lockPath] as (typeof ADAPTERS)[string])(parsed, folder)
  if (typeof resolved === 'string') return `${prefix} ${resolved}`
  for (const [key, expected] of Object.entries(resolved.covered)) {
    if (!insideFolder(key)) return `${prefix} lists ${JSON.stringify(key)}, which is not a path inside ${folder}`
    const bytes = readBytes(repository, `${folder}/${key}`, held)
    if (bytes === undefined) return `${prefix} lists ${folder}/${key}, which is not a readable regular file`
    if (sha256(bytes) !== expected) return `${prefix} records a stale sha256 for ${folder}/${key}`
  }
  const { markdown, links } = markdownBelow(repository, folder, held)
  if (links.length > 0) return `${folder} holds a link, ${links[0]}, which a lock cannot cover`
  if (markdown.length === 0) return 'holds no Markdown, so there is nothing generated to exclude'
  for (const path of markdown) {
    const key = path.slice(folder.length + 1)
    const bytes = readBytes(repository, path, held)
    if (bytes === undefined || resolved.covered[key] !== sha256(bytes))
      return `${prefix} does not cover ${path} with its current sha256, so it is not vendored content`
  }
  for (const [path, expected] of Object.entries(resolved.toolFiles)) {
    const bytes = readBytes(repository, path, held)
    if (bytes === undefined || sha256(bytes) !== expected)
      return `${prefix} does not match the vendoring tool file ${path}`
  }
  if (typeof check !== 'string' || check === '') return 'verifier must name the package script that runs the lock check'
  const command = wiredScript(repository, check, held)
  if (command === undefined)
    return `verifier check "${check}" is not a package script reached from the test or verify script`
  if (!runsVerifier(command, resolved.tool))
    return `verifier check "${check}" does not run \`bun ${resolved.tool} verify\` as a command of its && chain`
  return undefined
}

/**
 * What is wrong with a verifier's nested `package`, or nothing: one repository-relative folder, never a glob, link or
 * held path, with its own regular `package.json`, that holds both the excluded folder and the lock. A package at the
 * repository root is the default and is written by leaving `package` out; a sibling or unrelated package is refused.
 */
const nestedPackageIssue = (
  repository: string,
  folder: string,
  lockPath: string,
  nested: unknown,
  held: readonly string[]
): string | undefined => {
  const issue = pathIssue(nested)
  if (issue) return `verifier package ${issue}`
  const packageFolder = nested as string
  if (packageFolder.endsWith('/')) return 'verifier package must not end with a slash'
  if (/[*?[\]{}!]/.test(packageFolder)) return 'verifier package must name one folder, not a glob pattern'
  if (isHeld(held, packageFolder)) return `verifier package ${packageFolder} is held, so it was not read`
  if (!folder.startsWith(`${packageFolder}/`))
    return `verifier package ${packageFolder} must contain the excluded folder ${folder}`
  if (!lockPath.startsWith(`${packageFolder}/`))
    return `verifier package ${packageFolder} must contain the lock ${lockPath}`
  if (readBytes(repository, `${packageFolder}/package.json`, held) === undefined)
    return `verifier package ${packageFolder} has no readable regular package.json`
  return undefined
}

/**
 * What is wrong with a folder's verifier, or nothing. A verifier is `{ lock, check }` and optionally `package`: a lock file
 * outside the folder, and the name of a package script reached from the test, verify, check or validate script of the
 * package that runs it. That package is the repository root, or the nested `package` folder that holds both the
 * excluded folder and the lock.
 * The lock is one of two forms. A vendoring lock, `stoa-lock.json` or `hnr-site-profile-lock.json` at the repository
 * root, is read by its own schema, which carries no generator; the check then runs that package's own vendoring tool.
 * Any other lock is a JSON file naming an existing generator outside the folder and recording the sha256 of every
 * Markdown file, and the check runs a runner on a file that names it. Either way the audit hashes the folder's raw
 * bytes against the lock itself, so a folder the lock does not cover is never accepted.
 */
export const verifierIssue = (
  repository: string,
  folder: string,
  verifier: unknown,
  held: readonly string[]
): string | undefined => {
  if (!isRecord(verifier)) return 'verifier must be a table with a `lock` file and a `check` package script'
  const { lock, check, package: nested } = verifier
  const lockIssue = pathIssue(lock)
  if (lockIssue) return `verifier lock ${lockIssue}`
  const lockPath = (lock as string).replace(/\/$/, '')
  let packageFolder = ''
  if (nested !== undefined) {
    const packageIssue = nestedPackageIssue(repository, folder, lockPath, nested, held)
    if (packageIssue) return packageIssue
    packageFolder = nested as string
  }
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
  if (Object.hasOwn(ADAPTERS, lockPath)) return adapterIssue(repository, folder, lockPath, parsed, check, held)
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
  if (!isRecord(recorded)) return `verifier lock ${lockPath} must record each file's sha256 under \`files\``
  const { markdown, links } = markdownBelow(repository, folder, held)
  if (links.length > 0) return `${folder} holds a link, ${links[0]}, which a lock cannot cover`
  if (markdown.length === 0) return 'holds no Markdown, so there is nothing generated to exclude'
  for (const path of markdown) {
    const bytes = readBytes(repository, path, held)
    const expected = recorded[path]
    if (typeof expected !== 'string' || bytes === undefined || sha256(bytes) !== expected)
      return `verifier lock ${lockPath} does not cover ${path} with its current sha256, so it is not generated content`
  }
  if (typeof check !== 'string' || check === '') return 'verifier must name the package script that runs the lock check'
  const command = wiredScript(repository, check, held, packageFolder)
  if (command === undefined)
    return packageFolder === ''
      ? `verifier check "${check}" is not a package script reached from the test or verify script`
      : `verifier check "${check}" is not a package script of ${packageFolder} reached from its test, verify, check or validate script`
  const lockForScript = packageFolder === '' ? lockPath : lockPath.slice(packageFolder.length + 1)
  if (!commandNamesLock(repository, command, lockForScript, held, packageFolder))
    return `verifier check "${check}" does not run a command that names ${lockForScript}`
  return undefined
}
