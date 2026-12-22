import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { chmod, cp, lstat, mkdir, mkdtemp, readdir, readFile, realpath, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { pathToFileURL } from 'node:url'
import { promisify } from 'node:util'
import type { RubricEmitter } from '../../shared/rubric.ts'
import type { EngineeringEvidenceFinding } from './audit-evidence.ts'
import { testRunner } from './test-entrypoint.ts'

const execute = promisify(execFile)
const configurations = ['.dependency-cruiser.ts', '.dependency-cruiser.mjs'] as const
const tooling = 'tooling/depcruise'
const toolingManifest = 'tooling/depcruise/package.json'
const installedChecker = `${tooling}/node_modules/dependency-cruiser`
export const BOUNDARY_INSTALL = `bun install --frozen-lockfile --cwd ${tooling}`
const baselineRules = ['no-circular', 'no-unresolvable']

/** The `pathNot` pattern a declared served-URL prefix (`/assets/`) is allowed to appear as in `no-unresolvable`. */
export const servedUrlPattern = (prefix: string): string => `^${prefix.replaceAll('.', '\\.')}`

/**
 * Whether a `no-unresolvable` `to` is the baseline `couldNotResolve` alone, or that plus a `pathNot` made only of
 * patterns for declared served-URL prefixes: any other key, or any other pattern, still fails.
 */
const unresolvableTargetValid = (to: Record<string, unknown>, servedUrls: readonly string[]): boolean => {
  if (to.couldNotResolve !== true) return false
  const keys = Object.keys(to).filter((key) => key !== 'couldNotResolve')
  if (keys.length === 0) return true
  if (keys.length !== 1 || keys[0] !== 'pathNot') return false
  const allowed = new Set(servedUrls.map(servedUrlPattern))
  const patterns = (Array.isArray(to.pathNot) ? to.pathNot : [to.pathNot]).flatMap((entry) =>
    typeof entry === 'string' ? entry.split('|') : [undefined]
  )
  return patterns.length > 0 && patterns.every((pattern) => typeof pattern === 'string' && allowed.has(pattern))
}
// A loaded CI runner needs headroom, but a hung checker must not hold audit indefinitely.
const timeout = 120_000
const maxBuffer = 8 * 1024 * 1024

type CommandResult = { status: number; stdout: string; stderr: string }
type Command = (program: string, args: readonly string[], cwd: string) => Promise<CommandResult>
const command: Command = async (program, args, cwd) => {
  try {
    const result = await execute(program, [...args], { cwd, timeout, maxBuffer, encoding: 'utf8' })
    return { status: 0, stdout: result.stdout, stderr: result.stderr }
  } catch (error) {
    const result = error as { code?: number; killed?: boolean; stdout?: string; stderr?: string }
    if (typeof result.code !== 'number' || result.killed) throw error
    return { status: result.code, stdout: result.stdout ?? '', stderr: result.stderr ?? '' }
  }
}

type Rule = { name: string; severity?: string; from?: Record<string, unknown>; to?: Record<string, unknown> }
type Configuration = {
  forbidden: Rule[]
  options?: {
    tsPreCompilationDeps?: boolean
    tsConfig?: { fileName?: string }
    doNotFollow?: { path?: string }
    enhancedResolveOptions?: { exportsFields?: string[]; conditionNames?: string[]; extensions?: string[] }
  }
}
type Graph = {
  modules: {
    source: string
    dependencies: { resolved: string; couldNotResolve?: boolean; dependencyTypes?: string[] }[]
  }[]
  summary: { violations: { rule: { name: string }; from: string; to: string }[] }
}
type Assertion = { fullName: string; status: string; failureMessages?: string[] }
type TestReport = {
  success: boolean
  numTotalTests: number
  numPassedTests: number
  numFailedTests: number
  numRuntimeErrorTestSuites?: number
  testResults: { status?: string; message?: string; assertionResults: Assertion[] }[]
}

type ProofRunner = 'vitest' | 'bun'

/** The native runner behind a bare `test` entrypoint: `vitest run`, or `bun test` narrowed only by path filters. */
const proofRunner = (script: unknown): ProofRunner | undefined => {
  if (script === 'vitest run') return 'vitest'
  return typeof script === 'string' && /^bun test(?: +[^\s/-]\S*)*$/.test(script) ? 'bun' : undefined
}

/** Whether the entrypoint's own suite contains the test, read the way Bun reads its path filters. */
const selects = (script: unknown, path: string): boolean => {
  const runner = proofRunner(script)
  if (runner !== 'bun') return runner === 'vitest'
  const filters = (script as string).split(/ +/).slice(2)
  return (
    !filters.length ||
    filters.some((filter) => {
      if (!filter.startsWith('./')) return path.includes(filter) // a bare filter matches any part of the path
      const prefix = filter.slice(2).replace(/\/+$/, '')
      return prefix === '' || path === prefix || path.startsWith(`${prefix}/`)
    })
  )
}

const entities: Record<string, string> = { amp: '&', apos: "'", gt: '>', lt: '<', quot: '"' }
const unescapeXml = (text: string): string =>
  text.replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (match, hex?: string, decimal?: string, name?: string) => {
    if (hex) return String.fromCodePoint(Number.parseInt(hex, 16))
    if (decimal) return String.fromCodePoint(Number(decimal))
    return entities[name ?? ''] ?? match
  })
const attributes = (source: string): Record<string, string> =>
  Object.fromEntries(
    [...source.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, name, value]) => [name, unescapeXml(value ?? '')])
  )
const element = (name: string, body: string) =>
  new RegExp(`<${name}\\b((?:\\s+[\\w:-]+="[^"]*")*)\\s*(?:/>|>(${body})</${name}>)`, 'g')

/** Bun's JUnit report read into the executed-assertion shape the proof judges, one suite per test file. */
export const junitReport = (xml: string): TestReport => {
  const root = element('testsuites', '[\\s\\S]*').exec(xml)
  if (!root) throw new Error('The Bun test report has no testsuites element.')
  const files = new Map<string, Assertion[]>()
  let runtimeErrors = 0
  for (const [, tag = '', body = ''] of xml.matchAll(element('testcase', '[\\s\\S]*?'))) {
    const { file = '', classname, name = '' } = attributes(tag)
    const failures = [...body.matchAll(/<(failure|error)\b((?:\s+[\w:-]+="[^"]*")*)\s*(?:\/>|>([\s\S]*?)<\/\1>)/g)]
    runtimeErrors += failures.filter(([, kind]) => kind === 'error').length
    const assertion: Assertion = {
      fullName: [file, classname, name].filter(Boolean).join(' > '),
      status: failures.length ? 'failed' : /<skipped\b/.test(body) ? 'skipped' : 'passed',
      failureMessages: failures.map(
        ([, , tags = '', text = '']) => unescapeXml(text) || (attributes(tags).message ?? '')
      )
    }
    files.set(file, [...(files.get(file) ?? []), assertion])
  }
  const assertions = [...files.values()].flat()
  const failed = assertions.filter((assertion) => assertion.status === 'failed').length
  const summary = attributes(root[1] ?? '')
  return {
    success: !failed && !runtimeErrors && !Number(summary.failures ?? 0) && !Number(summary.errors ?? 0),
    numTotalTests: assertions.length,
    numPassedTests: assertions.filter((assertion) => assertion.status === 'passed').length,
    numFailedTests: failed,
    numRuntimeErrorTestSuites: runtimeErrors,
    testResults: [...files.values()].map((assertionResults) => ({
      status: assertionResults.some((assertion) => assertion.status === 'failed') ? 'failed' : 'passed',
      assertionResults
    }))
  }
}

/** Structural JSON alone is not proof: both runs must contain actual executed assertions. */
export const provesBoundaryFailure = (
  clean: TestReport,
  mutated: TestReport,
  nativeCruises: readonly Graph[],
  removedRules: readonly string[]
): boolean => {
  if (!clean.success || clean.numTotalTests < 1 || clean.numFailedTests || clean.numPassedTests < 1) return false
  if (mutated.success || !mutated.numFailedTests || mutated.numRuntimeErrorTestSuites) return false
  if (
    mutated.testResults.some(
      (suite) =>
        suite.message?.trim() ||
        (suite.status === 'failed' && !suite.assertionResults.some((assertion) => assertion.status === 'failed'))
    )
  )
    return false
  const passed = new Set(
    clean.testResults
      .flatMap((suite) => suite.assertionResults)
      .filter((assertion) => assertion.status === 'passed')
      .map((assertion) => assertion.fullName)
  )
  const observedRules = new Set(
    nativeCruises.flatMap((graph) =>
      graph.summary.violations
        .filter(
          (violation) =>
            removedRules.includes(violation.rule.name) &&
            graph.modules.some(
              (module) =>
                module.source === violation.from &&
                module.dependencies.some((edge) => edge.resolved === violation.to && edge.couldNotResolve === false)
            )
        )
        .map((violation) => violation.rule.name)
    )
  )
  return mutated.testResults
    .flatMap((suite) => suite.assertionResults)
    .some((assertion) => {
      const failures = assertion.failureMessages?.join('\n') ?? ''
      return (
        assertion.status === 'failed' &&
        passed.has(assertion.fullName) &&
        /AssertionError|expected .* to /is.test(failures) &&
        [...observedRules].some((name) => failures.includes(name)) &&
        !/timed?\s*out|timeout|cannot find|failed to (?:load|resolve)|syntaxerror/i.test(failures)
      )
    })
}

const contained = (root: string, path: string): boolean => {
  const relation = relative(root, path)
  return relation !== '..' && !relation.startsWith(`..${sep}`) && !isAbsolute(relation)
}

// A workspace link (Bun's `node_modules/@scope/member -> ../../packages/member`) must land on the copy's own
// member, or every import between members resolves into the real checkout and reads as a crossing.
// Installed packages stay linked to the real install, which the copy never patches.
export const linkModules = async (source: string, target: string, root: string, snapshot: string): Promise<void> => {
  const entries = await readdir(source, { withFileTypes: true })
  await mkdir(target, { recursive: true })
  for (const entry of entries) {
    const from = join(source, entry.name)
    if (entry.name.startsWith('@') && entry.isDirectory()) {
      await linkModules(from, join(target, entry.name), root, snapshot)
      continue
    }
    let real: string
    try {
      real = await realpath(from)
    } catch {
      continue // A dangling link resolves nothing in the checkout either.
    }
    const local = relative(root, real)
    const member = contained(root, real) && local !== '' && !local.split(sep).includes('node_modules')
    await symlink(member ? join(snapshot, local) : real, join(target, entry.name))
  }
}

const regularFiles = async (root: string, path: string): Promise<string[]> => {
  const files: string[] = []
  try {
    if (!contained(root, await realpath(join(root, path))))
      throw new Error(`Source inventory escapes the repository: ${path}.`)
    for (const entry of await readdir(join(root, path), { withFileTypes: true })) {
      if (entry.isSymbolicLink() || entry.name === 'node_modules' || entry.name === 'generated') continue
      const child = join(path, entry.name)
      if (entry.isDirectory()) files.push(...(await regularFiles(root, child)))
      else if (entry.isFile()) files.push(child)
    }
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
  }
  return files
}

/**
 * The paths Git ignores among `paths`, relative to `root`: built output such as a gitignored `dist/` is not source,
 * and the checker's own ruleset and snapshot already leave it out. Outside a Git work tree nothing is ignored.
 */
const gitIgnored = async (root: string, paths: readonly string[]): Promise<Set<string>> => {
  if (!paths.length) return new Set()
  return new Promise((done) => {
    const child = execFile(
      'git',
      ['-C', root, 'check-ignore', '--stdin', '-z'],
      { timeout, maxBuffer, encoding: 'utf8' },
      (error, stdout) => {
        const status = (error as { code?: unknown } | null)?.code
        // 0: some are ignored; 1: none are; anything else (not a repository, no Git) means no evidence of ignoring.
        done(error && status !== 1 ? new Set() : new Set(stdout.split('\0').filter(Boolean)))
      }
    )
    child.stdin?.on('error', () => undefined)
    child.stdin?.end(paths.join('\0'))
  })
}

const SHA256 = /^[0-9a-f]{64}$/
const FOLDER_NAME = /^[\w.-]+$/

/** A hash map of a vendored tree: a non-empty object of relative file paths to SHA-256 digests. */
const isHashMap = (value: unknown): boolean => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  const entries = Object.entries(value)
  return (
    entries.length > 0 &&
    entries.every(
      ([path, hash]) =>
        typeof hash === 'string' && SHA256.test(hash) && !isAbsolute(path) && !path.split('/').includes('..')
    )
  )
}

/**
 * The vendored folders a well-formed lock of the vendoring contract declares, each with its file hashes, or none.
 * Version 1 locks `packages/<name>/` for a lock named `<name>-lock.json` with one flat `files` map of SHA-256 digests;
 * version 2 lists the folders in `packages` (each the lock's own name or `<name>-*`) and groups `files` by exactly
 * those folders. Anything else, such as another tool's lock, a lock with missing or non-digest hashes, or a folder the
 * lock's own name does not match, declares nothing.
 */
const lockFolders = (name: string, lock: unknown): Map<string, Record<string, string>> => {
  const none = new Map<string, Record<string, string>>()
  if (!lock || typeof lock !== 'object' || Array.isArray(lock)) return none
  const { version, packages, files } = lock as Record<string, unknown>
  if (version === 1) return isHashMap(files) ? new Map([[name, files as Record<string, string>]]) : none
  if (version !== 2 || !Array.isArray(packages) || packages.length === 0) return none
  const folders = packages as unknown[]
  if (
    !folders.every(
      (folder) =>
        typeof folder === 'string' && FOLDER_NAME.test(folder) && (folder === name || folder.startsWith(`${name}-`))
    ) ||
    new Set(folders).size !== folders.length ||
    !files ||
    typeof files !== 'object' ||
    Array.isArray(files)
  )
    return none
  const grouped = files as Record<string, unknown>
  const names = folders as string[]
  if (Object.keys(grouped).length !== names.length || !names.every((folder) => isHashMap(grouped[folder]))) return none
  return new Map(names.map((folder) => [folder, grouped[folder] as Record<string, string>]))
}

/** Whether every locked file exists under `packages/<folder>/` with its recorded SHA-256, so the lock describes the tree. */
const copyMatchesLock = (root: string, folder: string, hashes: Record<string, string>): boolean =>
  Object.entries(hashes).every(([path, hash]) => {
    try {
      return (
        createHash('sha256')
          .update(readFileSync(join(root, 'packages', folder, path)))
          .digest('hex') === hash
      )
    } catch {
      return false
    }
  })

const escapeRegex = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** The simple commands of a script: split on `&&`, `||`, `;`, `|` and newlines, with leading `VAR=value` words dropped. */
const commandsOf = (body: string): string[][] =>
  body
    .split(/&&|\|\||[;|\n]/)
    .map((segment) => segment.trim().split(/\s+/).filter(Boolean))
    .map((words) => {
      while (words[0] && /^[A-Za-z_]\w*=\S*$/.test(words[0])) words.shift()
      return words
    })
    .filter((words) => words.length > 0)

/** A runnable file path word: relative, unquoted, no `..` part. */
const plainPath = (word: string): boolean => /^[\w./-]+$/.test(word) && !word.split('/').includes('..')

/**
 * Whether one command runs the package's vendoring tool: a runtime (`bun`, `node`, `tsx`) invoked on a tool file inside
 * `packages/<name>/` that exists in the repository, with `verify` as an argument word.
 */
const runsTool = (root: string, name: string, words: readonly string[]): boolean => {
  const [runtime, file, ...rest] = words
  return (
    (runtime === 'bun' || runtime === 'node' || runtime === 'tsx') &&
    file !== undefined &&
    plainPath(file) &&
    file.startsWith(`packages/${name}/`) &&
    rest.includes('verify') &&
    existsSync(join(root, file))
  )
}

/**
 * Whether the root `test` script runs the package's verify as a command: a command word sequence of `test` (or of a
 * script it reaches through `bun run`, `npm run` or `pnpm run`) that either runs the vendoring tool's `verify` on an
 * existing tool file, or runs the script `self:<name>:verify`, which itself runs that tool. A token inside `echo`, a
 * quotation, a comment or another command's argument is not a command and does not count.
 */
const runsVerify = (
  root: string,
  scripts: Record<string, unknown>,
  name: string,
  script = 'test',
  depth = 0
): boolean => {
  const body = scripts[script]
  if (typeof body !== 'string' || depth > 5) return false
  return commandsOf(body).some((words) => {
    if (runsTool(root, name, words)) return true
    const [runner, run, called] = words
    if ((runner !== 'bun' && runner !== 'npm' && runner !== 'pnpm') || run !== 'run' || !called || called === script)
      return false
    return runsVerify(root, scripts, name, called, depth + 1)
  })
}

/**
 * The vendored copies a repository declares: each root `<package>-lock.json` (npm's own `package-lock.json` apart)
 * that is a well-formed lock of the vendoring contract and whose `verify` the root `test` script runs
 * (`self:<package>:verify`, or the vendored tool's `verify` directly). It locks `packages/<package>/` and, in a
 * version 2 lock, each folder its `packages` array lists; a unit entry's own `path` counts only inside one of those
 * folders. A file name, an arbitrary lock, a lock the repository does not verify or a path outside `packages/<name>/`
 * never excludes source from the checks. A vendored tree changes only upstream and is checked there, so it is not
 * this repository's boundary source.
 */
export const vendoredCopies = async (root: string): Promise<string[]> => {
  const copies = new Set<string>()
  let names: string[] = []
  let scripts: Record<string, unknown> = {}
  try {
    names = (await readdir(root)).filter((name) => name.endsWith('-lock.json') && name !== 'package-lock.json')
    const manifest = JSON.parse(await readFile(join(root, 'package.json'), 'utf8')) as { scripts?: unknown }
    if (manifest.scripts && typeof manifest.scripts === 'object' && !Array.isArray(manifest.scripts))
      scripts = manifest.scripts as Record<string, unknown>
  } catch {
    return []
  }
  for (const file of names) {
    const name = file.slice(0, -'-lock.json'.length)
    if (!FOLDER_NAME.test(name) || !runsVerify(root, scripts, name)) continue
    let parsed: unknown
    try {
      parsed = JSON.parse(await readFile(join(root, file), 'utf8'))
    } catch {
      continue
    }
    const locked = lockFolders(name, parsed)
    if (locked.size === 0 || ![...locked].every(([folder, hashes]) => copyMatchesLock(root, folder, hashes))) continue
    const folders = [...locked.keys()]
    for (const folder of folders) copies.add(`packages/${folder}`)
    for (const [key, unit] of Object.entries(parsed as Record<string, unknown>)) {
      if (key === 'files' || !unit || typeof unit !== 'object' || Array.isArray(unit)) continue
      const path = (unit as { path?: unknown }).path
      if (typeof path !== 'string' || path.split('/').some((part) => part === '..' || part === '.')) continue
      const clean = path.replace(/\/+$/, '')
      if (folders.some((folder) => clean === `packages/${folder}` || clean.startsWith(`packages/${folder}/`)))
        copies.add(clean)
    }
  }
  return [...copies]
}

/**
 * What is not this repository's own source among `files`: paths Git ignores (built output, bundled Storybook) and
 * paths inside a vendored copy. `exclude` is the one regular expression that keeps the same paths out of the
 * dependency-cruiser graph when a source root, such as a member folder, holds them beside real source.
 */
const foreignSource = async (
  root: string,
  files: readonly string[]
): Promise<{ foreign: (path: string) => boolean; exclude: string | undefined }> => {
  const copies = await vendoredCopies(root)
  const vendored = (path: string) => copies.some((copy) => path.startsWith(`${copy}/`))
  const ignoredFiles = await gitIgnored(
    root,
    files.filter((path) => !vendored(path))
  )
  const directories = new Set<string>()
  for (const file of ignoredFiles)
    for (let directory = dirname(file); directory !== '.' && directory !== '/'; directory = dirname(directory))
      directories.add(directory)
  const ignoredDirectories = await gitIgnored(root, [...directories])
  const top = [...ignoredDirectories].filter(
    (directory) => ![...ignoredDirectories].some((other) => other !== directory && directory.startsWith(`${other}/`))
  )
  const covered = (path: string) => top.some((directory) => path.startsWith(`${directory}/`))
  const patterns = [
    ...copies
      .filter((copy) => files.some((path) => path.startsWith(`${copy}/`)))
      .map((copy) => `^${escapeRegex(copy)}/`),
    ...top.map((directory) => `^${escapeRegex(directory)}/`),
    ...[...ignoredFiles].filter((path) => !covered(path)).map((path) => `^${escapeRegex(path)}$`)
  ]
  return {
    foreign: (path) => vendored(path) || ignoredFiles.has(path) || covered(path),
    exclude: patterns.length ? patterns.join('|') : undefined
  }
}

/** A test file that runs the dependency-cruiser checker against the repository's own ruleset, whatever it is named. */
const provesBoundaries = (text: string): boolean =>
  /\bdepcruise\b|['"`]dependency-cruiser['"`]/.test(text) && /\.dependency-cruiser\b/.test(text)

/**
 * Whether a root `test` script runs the named workspace member's tests: it delegates through Turborepo or a
 * workspace-wide Bun run, names the member's folder (`bun run --cwd <member> test`, `bun test <member>`), or is itself
 * a bare runner that discovers the member's tests.
 */
const delegatesTo = (script: unknown, member: string): boolean =>
  typeof script === 'string' &&
  (/\bturbo(?: +run)? +test\b/.test(script) ||
    /\bbun +(?:run +)?--(?:workspaces|filter)\b/.test(script) ||
    new RegExp(`(?:^|[\\s=])(?:\\./)?${escapeRegex(member)}/?(?=\\s|$)`).test(script) ||
    (proofRunner(script) !== undefined && selects(script, `${member}/`)))

const readJson = async (path: string): Promise<Record<string, unknown>> => JSON.parse(await readFile(path, 'utf8'))

type Member = { path: string; scripts?: Record<string, unknown> }

/** Expands literal and single-level `dir/*` workspace patterns; any other glob is an unsupported shape, not a pass. */
const workspaceMembers = async (root: string, patterns: unknown): Promise<Member[]> => {
  if (!Array.isArray(patterns) || !patterns.every((pattern) => typeof pattern === 'string'))
    throw new Error('Workspace boundary execution supports only a package.json workspaces array.')
  const members: Member[] = []
  for (const pattern of patterns as string[]) {
    const parent = pattern.endsWith('/*') ? pattern.slice(0, -2) : undefined
    if (/[*?[\]{}!]/.test(parent ?? pattern))
      throw new Error(`Workspace pattern ${pattern} needs a native proof adapter.`)
    let candidates = [pattern]
    if (parent !== undefined) {
      try {
        candidates = (await readdir(join(root, parent), { withFileTypes: true }))
          // A linked member is still a member: containment below rejects one that escapes.
          .filter((entry) => entry.isDirectory() || entry.isSymbolicLink())
          .map((entry) => join(parent, entry.name))
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
        candidates = []
      }
    }
    for (const path of candidates) {
      if (!contained(root, await realpath(join(root, path))))
        throw new Error(`Workspace member escapes the repository: ${path}.`)
      try {
        const manifest = await readJson(join(root, path, 'package.json'))
        members.push({ path, scripts: manifest.scripts as Record<string, unknown> | undefined })
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
      }
    }
  }
  return members
}

/**
 * The directories a member's TypeScript project compiles: the static prefix of each `include` entry and any
 * `rootDir`, kept inside the member. A member with no usable tsconfig, or one naming nothing inside itself,
 * falls back to the conventional `src` and `scripts`; `src` and `scripts` always stay roots, so a package
 * that keeps sources flat in its own folder is cruised there as well as under the conventional folders.
 */
export const memberSourceRoots = async (root: string, member: string): Promise<string[]> => {
  const roots = new Set([join(member, 'src'), join(member, 'scripts')])
  let config: { include?: unknown; compilerOptions?: { rootDir?: unknown } } = {}
  try {
    config = Bun.JSONC.parse(await readFile(join(root, member, 'tsconfig.json'), 'utf8')) as typeof config
  } catch {
    return [...roots] // No readable tsconfig: the conventional folders only.
  }
  const entries = [
    ...(Array.isArray(config.include) ? config.include : []),
    ...(typeof config.compilerOptions?.rootDir === 'string' ? [config.compilerOptions.rootDir] : [])
  ].filter((entry): entry is string => typeof entry === 'string')
  for (const entry of entries) {
    const fixed = entry
      .split('/')
      .filter((_part, index, parts) => !/[*?[\]{}]/.test(parts.slice(0, index + 1).join('/')))
    const path = join(member, ...fixed.filter((part) => part !== '.'))
    // A file entry such as `main.ts` names its folder; a folder entry names itself.
    const directory = /\.[cm]?[jt]sx?$/.test(path) ? join(path, '..') : path
    if (contained(join(root, member), join(root, directory)) || directory === member) roots.add(directory)
  }
  return [...roots]
}

const implementation = /(?<!\.d)\.[cm]?[jt]sx?$/
const relativeTypeImport = /^\s*(?:import|export)\s+type\b[^;]*?\bfrom\s*['"]\.\.?\//m

/** Read-only target inspection; destructive mutations are confined to a fresh private snapshot. */
export const inspectBoundaries = async (
  repository: string,
  emit?: RubricEmitter,
  run: Command = command,
  servedUrls: readonly string[] = []
): Promise<readonly EngineeringEvidenceFinding[]> => {
  let configuration: string = configurations[0]
  const finding = (level: EngineeringEvidenceFinding['level'], message: string): EngineeringEvidenceFinding => ({
    code: 'DESIGN-2',
    level,
    message,
    subject: configuration
  })
  let snapshot: string | undefined
  try {
    const root = await realpath(repository)
    let pkg: Record<string, unknown>
    try {
      pkg = await readJson(join(root, 'package.json'))
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT')
        return [finding('NOT_APPLICABLE', 'No package.json; this TypeScript/Bun boundary adapter does not apply.')]
      throw error
    }
    // A workspace graph is proved per member: each member's tsconfig roots, else src and scripts, are source roots beside the root src.
    const members = pkg.workspaces === undefined ? [] : await workspaceMembers(root, pkg.workspaces)
    const memberRoots = await Promise.all(members.map((member) => memberSourceRoots(root, member.path)))
    const candidates = [...new Set(['src', ...memberRoots.flat()])]
    // A root inside another root is cruised once, by the outer one.
    const roots = candidates.filter(
      (path) => !candidates.some((other) => other !== path && contained(join(root, other), join(root, path)))
    )
    const listed = await Promise.all(roots.map((path) => regularFiles(root, path)))
    const { foreign, exclude } = await foreignSource(root, [...new Set(listed.flat())])
    const inventory = listed.map((files) => files.filter((path) => !foreign(path)))
    const sourceRoots = roots.filter((_, index) => inventory[index]?.length)
    const sources = [...new Set(inventory.flat())].filter((path) => /\.[cm]?[jt]sx?$/.test(path))
    let configExists = false
    for (const candidate of configurations) {
      try {
        // Select by presence before resolving: an invalid preferred file must never fall back.
        await lstat(join(root, candidate))
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') continue
        throw error
      }
      configuration = candidate
      if (!contained(root, await realpath(join(root, configuration))))
        return [finding('FAIL', `Boundary evidence escapes repository: ${configuration}.`)]
      configExists = true
      break
    }
    const productSurface =
      ['main', 'module', 'bin', 'exports'].some((field) => pkg[field] !== undefined) ||
      Boolean((pkg.scripts as Record<string, unknown> | undefined)?.build)
    // A member is JavaScript/TypeScript product only if its tree holds implementation, wherever it sits; a
    // declaration shim beside another language's code is not a graph this adapter can prove.
    const memberTrees = await Promise.all(members.map((member) => regularFiles(root, member.path)))
    const memberFiles = [...new Set(memberTrees.flat())]
    const memberForeign = await foreignSource(root, memberFiles)
    const implemented = [
      ...sources,
      ...memberFiles.filter((path) => !memberForeign.foreign(path) && !/(^|\/)dist\//.test(path))
    ].some((path) => implementation.test(path))
    if (!configExists && !implemented && !productSurface)
      return [
        finding(
          'NOT_APPLICABLE',
          'No JavaScript or TypeScript product source tree or boundary configuration; scripts-only or other-language boundary choices remain judgment.'
        )
      ]
    if (!configExists)
      return [
        finding(
          'FAIL',
          'Product source, entrypoints, build or workspaces exist but the contained .dependency-cruiser.ts ruleset is missing.'
        )
      ]
    const prepare = (pkg.scripts as Record<string, unknown> | undefined)?.prepare
    if (typeof prepare !== 'string' || !prepare.includes(BOUNDARY_INSTALL))
      return [
        finding(
          'FAIL',
          `The root prepare script must run \`${BOUNDARY_INSTALL}\` so an ordinary install provisions the isolated boundary toolchain.`
        )
      ]
    for (const path of [configuration, toolingManifest, installedChecker]) {
      let resolved: string
      try {
        resolved = await realpath(join(root, path))
      } catch (error) {
        if (path !== installedChecker) throw error
        return [finding('FAIL', `The isolated boundary toolchain is not installed; run \`${BOUNDARY_INSTALL}\`.`)]
      }
      if (!contained(root, resolved)) return [finding('FAIL', `Boundary evidence escapes the repository: ${path}.`)]
    }
    const manifest = await readJson(join(root, toolingManifest))
    const dependencies = manifest.dependencies as Record<string, unknown> | undefined
    if (
      manifest.private !== true ||
      !dependencies?.['dependency-cruiser'] ||
      !dependencies.typescript ||
      Object.keys(dependencies).some((name) => !['dependency-cruiser', 'typescript'].includes(name))
    )
      return [
        finding(
          'FAIL',
          'tooling/depcruise must be private and depend only on dependency-cruiser and its supported TypeScript.'
        )
      ]
    if (!(pkg.devDependencies as Record<string, unknown> | undefined)?.['dependency-cruiser'])
      return [
        finding('FAIL', 'Declare dependency-cruiser as a root development dependency, never a runtime dependency.')
      ]
    if ((pkg.dependencies as Record<string, unknown> | undefined)?.['dependency-cruiser'])
      return [finding('FAIL', 'dependency-cruiser belongs to development tooling, not the runtime dependency surface.')]
    emit?.({ kind: 'step', label: 'boundary rules and supported transpiler', code: 'DESIGN-2' })
    const configResult = await run(
      'bun',
      [
        '--eval',
        'console.log(JSON.stringify((await import(process.argv[1])).default))',
        pathToFileURL(join(root, configuration)).href
      ],
      root
    )
    if (configResult.status)
      return [finding('FAIL', `Cannot load the boundary ruleset: ${configResult.stderr.trim()}.`)]
    const config = JSON.parse(configResult.stdout) as Configuration
    const options = config.options
    if (
      !Array.isArray(config.forbidden) ||
      !baselineRules.every((name) =>
        config.forbidden.some(
          (rule) =>
            rule.name === name &&
            rule.severity === 'error' &&
            rule.from &&
            Object.keys(rule.from).length === 0 &&
            rule.to &&
            (name === 'no-circular'
              ? Object.keys(rule.to).length === 1 && rule.to.circular === true
              : unresolvableTargetValid(rule.to, servedUrls))
        )
      ) ||
      !config.forbidden.some((rule) => !baselineRules.includes(rule.name) && rule.severity === 'error')
    )
      return [
        finding(
          'FAIL',
          'Rules must enforce no-circular, no-unresolvable (its `to` holding only `couldNotResolve`, plus `pathNot` for declared served URLs) and at least one repository-specific boundary at error severity.'
        )
      ]
    if (
      options?.tsPreCompilationDeps !== true ||
      !options.tsConfig?.fileName ||
      !options.doNotFollow?.path ||
      !options.enhancedResolveOptions?.exportsFields?.includes('exports') ||
      !options.enhancedResolveOptions.conditionNames?.length ||
      !['.ts', '.d.ts'].every((extension) => options.enhancedResolveOptions?.extensions?.includes(extension))
    )
      return [
        finding(
          'FAIL',
          'Configure type-only imports, tsconfig, third-party leaves and explicit exports/conditions/source/declaration resolution.'
        )
      ]
    const transpiler = await run(
      'node',
      [
        '--input-type=module',
        '--eval',
        "import {getAvailableTranspilers} from 'dependency-cruiser'; console.log(JSON.stringify(getAvailableTranspilers()))"
      ],
      join(root, tooling)
    )
    if (
      transpiler.status ||
      !JSON.parse(transpiler.stdout).some(
        (entry: { name: string; available: boolean }) => entry.name === 'typescript' && entry.available === true
      )
    )
      return [
        finding(
          'FAIL',
          'The isolated boundary checker has no supported TypeScript transpiler; a zero-module cruise is not a pass.'
        )
      ]
    // The proof is what a test runs, not what it is called: it cruises the repository against its ruleset. A
    // test of import purity or of a publication boundary beside it is ordinary suite content, not the proof.
    const tests: string[] = []
    for (const path of sources.filter((path) => /\.(?:test|spec)\.[cm]?[jt]sx?$/.test(path)))
      if (provesBoundaries(await readFile(join(root, path), 'utf8'))) tests.push(path)
    // A boundary test runs under its own member's bare Vitest or Bun entrypoint, else under the root's, and that
    // entrypoint's own suite must contain it; one entrypoint per proof. The root's entrypoint may first run the
    // vendored packages' verify steps; its runner is the command after them.
    const declaredScripts = pkg.scripts as Record<string, unknown> | undefined
    const rootScripts = declaredScripts && { ...declaredScripts, test: testRunner(root, declaredScripts) }
    const runners = new Set(
      tests.map((path) => {
        const owner = members.find((member) => path.startsWith(`${member.path}${sep}`))
        const own = owner && proofRunner(owner.scripts?.test) ? owner : undefined
        const dir = own?.path ?? '.'
        return selects((own ? own.scripts : rootScripts)?.test, relative(dir, path)) ? dir : undefined
      })
    )
    const runner = runners.size === 1 ? [...runners][0] : undefined
    if (runner !== undefined && runner !== '.' && !delegatesTo(rootScripts?.test, runner))
      return [
        finding(
          'FAIL',
          `The boundary proof sits in ${runner}, but the root \`test\` script does not run it: delegate with \`turbo run test\` or \`bun run --cwd ${runner} test\` so the proof runs in the test script.`
        )
      ]
    const kind = proofRunner(
      (runner === '.' ? rootScripts : members.find((member) => member.path === runner)?.scripts)?.test
    )
    if (runner === undefined || kind === undefined)
      return [
        finding(
          'FAIL',
          'Native failure proof could not be verified: provide one test that cruises the repository against its `.dependency-cruiser` ruleset, selected by one bare `vitest run` or `bun test` entrypoint (root or owning workspace member), or implement a runner-appropriate proof adapter.'
        )
      ]
    emit?.({ kind: 'step', label: 'resolved boundary source graph', code: 'DESIGN-2' })
    const graphResult = await run(
      'node',
      [
        join(root, tooling, 'node_modules/.bin/depcruise'),
        '--config',
        configuration,
        '--output-type',
        'json',
        ...(exclude ? ['--exclude', exclude] : []),
        ...sourceRoots
      ],
      root
    )
    const graph = JSON.parse(graphResult.stdout) as Graph
    const paths = new Set(graph.modules.map((module) => module.source))
    const absent = sources.filter((path) => !path.endsWith('.d.ts') && !paths.has(path))
    const edges = graph.modules.flatMap((module) => module.dependencies)
    // Type-blindness is only observable where relative type-only imports exist; their absence is not a dropped edge.
    const typed = (await Promise.all(sources.map((path) => readFile(join(root, path), 'utf8')))).some((text) =>
      relativeTypeImport.test(text)
    )
    if (
      graphResult.status ||
      !graph.modules.length ||
      absent.length ||
      graph.summary.violations.length ||
      edges.some((edge) => edge.couldNotResolve) ||
      (typed &&
        !edges.some(
          (edge) =>
            paths.has(edge.resolved) && edge.couldNotResolve === false && edge.dependencyTypes?.includes('type-only')
        ))
    )
      return [
        finding(
          'FAIL',
          `Boundary graph is empty, partial, unresolved, type-blind or violating (${graph.modules.length} modules; ${absent.length} source files absent).`
        )
      ]
    snapshot = await mkdtemp(join(tmpdir(), 'ki-boundary-audit-'))
    const excluded = new Set(['.git', 'node_modules', 'reports', 'dist', '.agents', '.claude', '.ki-meta', '.vitest'])
    await cp(root, snapshot, {
      recursive: true,
      filter: async (path) => {
        if (path === root) return true
        if (excluded.has(basename(path)) || basename(path).startsWith('.env')) return false
        // Do not follow a source symlink into machine configuration or another repository.
        return (await realpath(path)) === resolve(path)
      }
    })
    const realRoot = await realpath(root)
    for (const path of ['.', ...members.map((member) => member.path)]) {
      try {
        await linkModules(join(root, path, 'node_modules'), join(snapshot, path, 'node_modules'), realRoot, snapshot)
      } catch (error) {
        // A hoisted member has no node_modules of its own; the root install must exist.
        if (path === '.' || (error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
      }
    }
    const checkerModules = join(snapshot, tooling, 'node_modules')
    await mkdir(join(checkerModules, '.bin'), { recursive: true })
    for (const entry of await readdir(join(root, tooling, 'node_modules'))) {
      if (entry === '.bin') continue
      await symlink(join(root, tooling, 'node_modules', entry), join(checkerModules, entry))
    }
    const reportPath = join(snapshot, `reports/boundaries.${kind === 'vitest' ? 'json' : 'xml'}`)
    await mkdir(join(snapshot, 'reports'), { recursive: true })
    const cruiseLog = join(snapshot, 'reports/native-cruises.jsonl')
    const checker = join(checkerModules, '.bin/depcruise')
    // Observe the native suite's real CLI cruises, not strings in test source or config-presence assertions.
    // The proxy and its log are private; the installed dependency tree is never patched.
    await writeFile(
      checker,
      `#!/usr/bin/env node
import {execFileSync} from 'node:child_process';
import {appendFileSync} from 'node:fs';
let output = '', status = 0;
try { output = execFileSync(process.execPath, [${JSON.stringify(join(root, tooling, 'node_modules/.bin/depcruise'))}, ...process.argv.slice(2)], {encoding:'utf8', maxBuffer:${maxBuffer}, stdio:['ignore','pipe','pipe']}); }
catch (error) { output = error.stdout || ''; status = typeof error.status === 'number' ? error.status : 1; if(error.stderr) process.stderr.write(error.stderr); }
try { const graph = JSON.parse(output); if (Array.isArray(graph.modules) && Array.isArray(graph.summary?.violations)) appendFileSync(${JSON.stringify(cruiseLog)}, JSON.stringify(graph) + '\\n'); } catch {}
process.stdout.write(output); process.exitCode = status;
`
    )
    await chmod(checker, 0o755)
    const files = tests.map((path) => relative(runner, path))
    // Vitest runs through the entrypoint itself. Bun's runner takes the boundary tests directly, from the directory
    // that owns the entrypoint, so the script's own path filters cannot widen the proof beyond them.
    const args =
      kind === 'vitest'
        ? ['run', 'test', ...files, '--reporter=json', '--outputFile', reportPath]
        : ['test', ...files.map((path) => `./${path}`), '--reporter=junit', `--reporter-outfile=${reportPath}`]
    const readReport = async (): Promise<TestReport> => {
      const text = await readFile(reportPath, 'utf8')
      return kind === 'vitest' ? (JSON.parse(text) as TestReport) : junitReport(text)
    }
    const cwd = join(snapshot, runner)
    emit?.({ kind: 'step', label: 'native boundary proof (private snapshot)', code: 'DESIGN-2' })
    const cleanResult = await run('bun', args, cwd)
    const clean = await readReport()
    if (
      cleanResult.status ||
      !clean.success ||
      !clean.numPassedTests ||
      /Unhandled (?:Errors?|Rejections?|Exceptions?)/i.test(cleanResult.stderr)
    )
      return [finding('FAIL', 'The native boundary proof did not execute and pass in the private snapshot.')]
    let nativeCruises: Graph[] = []
    try {
      nativeCruises = (await readFile(cruiseLog, 'utf8'))
        .trim()
        .split('\n')
        .filter(Boolean)
        .map((line) => JSON.parse(line) as Graph)
    } catch {
      /* Missing observations cannot establish proof. */
    }
    await writeFile(
      join(snapshot, configuration),
      `export default ${JSON.stringify({ ...config, forbidden: config.forbidden.filter((rule) => baselineRules.includes(rule.name)) })}\n`
    )
    // No stale clean report can stand in for a mutant that never reached the reporter.
    await rm(reportPath)
    emit?.({ kind: 'step', label: 'native proof rejects disabled boundaries', code: 'DESIGN-2' })
    const mutatedResult = await run('bun', args, cwd)
    const mutated = await readReport()
    const removedRules = config.forbidden.filter((rule) => !baselineRules.includes(rule.name)).map((rule) => rule.name)
    if (
      !mutatedResult.status ||
      /Unhandled (?:Errors?|Rejections?|Exceptions?)/i.test(mutatedResult.stderr) ||
      !provesBoundaryFailure(clean, mutated, nativeCruises, removedRules)
    )
      return [
        finding(
          'FAIL',
          'Disabling semantic boundary rules did not cause a previously passing native assertion to fail; missing, skipped or disconnected proof is not enforcement.'
        )
      ]
    return [
      finding(
        'PASS',
        `Resolved ${graph.modules.length} modules${typed ? ' with type-only edges' : ''}${members.length ? ` across ${members.length} workspace members` : ''}; native assertions pass and reject disabled semantic rules. Boundary selection and individual rule coverage remain judgment.`
      )
    ]
  } catch (error) {
    return [
      finding(
        'FAIL',
        `Cannot verify active boundary enforcement: ${error instanceof Error ? error.message : String(error)}`
      )
    ]
  } finally {
    if (snapshot) await rm(snapshot, { recursive: true, force: true })
  }
}
