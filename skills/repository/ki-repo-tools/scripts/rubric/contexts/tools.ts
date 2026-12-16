import { execFileSync } from 'node:child_process'
import { type Dirent, lstatSync, readdirSync, readFileSync } from 'node:fs'
import { basename, join, resolve } from 'node:path'
import type {
  AuditOutcome,
  ConformCommand,
  ConformWrite,
  RubricContextOptions,
  RubricPublicationContext,
  RubricSession
} from '../../shared/rubric.ts'
import { type AssembledToolsContext, inspectAssembled } from './assembled.ts'
import { hasFormulaDirectory, inspectTap, TAP_SHAPE, type TapContext } from './homebrew-tap.ts'
import { prepareToolSharedCode, type ToolSharedCodeContext } from './shared-code.ts'

type NodeKind = 'missing' | 'file' | 'directory' | 'unsafe'
type RootState = 'absent' | 'physical' | 'unsafe'
type DirectoryState = 'missing' | 'present' | 'unsafe'
type FileState = 'missing' | 'physical' | 'unsafe'
type ExecutableState = 'missing' | 'executable' | 'non-executable' | 'unsafe'
type ConfigState = 'missing' | 'unsafe' | 'malformed' | 'absent' | 'present'

const TOOLS_TABLE = 'ki-repo-tools'

export type ToolBinary = {
  readonly name: string
  /** Repository-relative: `bin/<name>`, or `packages/<tool>/bin/<name>` in a tool family. */
  readonly path: string
  readonly executable: boolean
}

export type ToolRepositoryContext = {
  readonly repository: string
  readonly rootState: RootState
  readonly applicable: boolean
  readonly binState: DirectoryState
  /** The executable directories read: `bin/`, or each `packages/<tool>/bin/` of a tool family. */
  readonly binDirectories: readonly string[]
  readonly bins: readonly ToolBinary[]
  readonly unsafeBinEntries: readonly string[]
  /** The primary bin's repository-relative path. */
  readonly primary: string | null
  readonly primaryText: string
  readonly releaseVersion: string | null
  readonly changelogVersion: string | null
  /** The tool's version marker: the root package.json version, else a `<NAME>_VERSION=` line in the primary bin. */
  readonly versionMarker: { readonly version: string; readonly source: string } | null
  /** The text of each level-two `## ` heading in the root CHANGELOG.md, in order. */
  readonly changelogHeadings: readonly string[]
  /** The root package.json state. */
  readonly packageJson: FileState
  /** Whether `.ki.toml` declares the `[skills.ki-engineering]` table. */
  readonly engineeringDeclared: boolean
  /** The highest `v*` tag by version order in the local clone, `null` with none; read on first use. */
  readonly latestTag: () => string | null
  readonly install: ExecutableState
  readonly changelog: FileState
  readonly developerDefinitionOfDoneGuide: FileState
  readonly developerReleasingGuide: FileState
  readonly workflows: DirectoryState
  readonly workflowFiles: readonly string[]
  readonly unsafeWorkflowEntries: readonly string[]
  readonly tests: DirectoryState
  readonly testDirectories: readonly string[]
  readonly requestBinExecutables?: () => void
  readonly requestInstallExecutable?: () => void
}

/** A physical `tests/*.bats` suite; `text` is null when the file cannot be read. */
export type BatsSuite = {
  readonly name: string
  readonly text: string | null
}

export type ShellToolsContext = {
  readonly applicable: boolean
  /** The primary bin's repository-relative path. */
  readonly primary: string | null
  readonly shell: boolean
  readonly workflows: DirectoryState
  readonly workflowText: string
  readonly unsafeWorkflowEntries: readonly string[]
  readonly tests: DirectoryState
  readonly bats: boolean
  readonly batsSuites: readonly BatsSuite[]
  readonly unsafeTestEntries: readonly string[]
  readonly hook: FileState
  readonly hookText: string
  /** A package-backed hook carries `ki-engineering` content instead of the shell block. */
  readonly packageJson: boolean
}

export type LanguageToolsContext = {
  readonly applicable: boolean
  readonly packageJson: FileState
}

export type ManualToolsContext = {
  readonly applicable: boolean
  readonly manual: FileState
  readonly manualPath: string
  readonly manualSource: string | null
  readonly packageJson: FileState
  readonly manualCommand: string | null
  readonly workflows: DirectoryState
  readonly workflowText: string
  readonly unsafeWorkflowEntries: readonly string[]
  readonly requestManualSpacing?: () => void
}

export type ToolsConfigContext = {
  readonly rootState: RootState
  readonly applicable: boolean
  readonly config: ConfigState
  readonly configKeys: readonly string[]
  readonly sharedProfile: unknown
  readonly requestMarker?: () => void
}

export type ToolsRubricContext = {
  readonly rubric: RubricPublicationContext
  readonly tool: ToolRepositoryContext
  readonly shell: ShellToolsContext
  readonly language: LanguageToolsContext
  readonly manual: ManualToolsContext
  readonly config: ToolsConfigContext
  readonly assembled: AssembledToolsContext
  readonly sharedCode: ToolSharedCodeContext
  /** A Homebrew tap's evidence; the session routes a tap to TAP and CONFIG only. */
  readonly tap: TapContext
}

const nodeKind = (path: string): NodeKind => {
  try {
    const state = lstatSync(path)
    if (state.isSymbolicLink()) return 'unsafe'
    if (state.isFile()) return 'file'
    if (state.isDirectory()) return 'directory'
    return 'unsafe'
  } catch {
    return 'missing'
  }
}

const readableText = (path: string): string | null => {
  try {
    return readFileSync(path, 'utf8')
  } catch {
    return null
  }
}

const normaliseManualSpacing = (source: string): string => {
  const lines = source.split('\n')
  const result: string[] = []

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index] ?? ''
    result.push(line)
    if (!/^\.(?:SH|SS)(?:\s|$)/.test(line)) continue

    let followingIndex = index + 1
    if (lines[followingIndex] === '\\&') followingIndex += 1
    result.push('\\&')

    const following = lines[followingIndex]
    if (following === '.PP') {
      const paragraphContent = lines[followingIndex + 1]
      if (paragraphContent !== undefined && !paragraphContent.startsWith('.')) result.push('.PP')
      index = followingIndex
    } else {
      if (following !== undefined && !following.startsWith('.')) result.push('.PP')
      index = followingIndex - 1
    }
  }

  return result.join('\n')
}

const entries = (directory: string): readonly Dirent[] | null => {
  try {
    return readdirSync(directory, { withFileTypes: true })
  } catch {
    return null
  }
}

const executable = (path: string): boolean => (lstatSync(path).mode & 0o111) !== 0

const inspectConfig = (
  path: string,
  kind: NodeKind
): {
  readonly state: ConfigState
  readonly keys: readonly string[]
  readonly content: string | null
  readonly values: Readonly<Record<string, unknown>>
} => {
  if (kind === 'missing') return { state: 'missing', keys: [], content: null, values: {} }
  if (kind !== 'file') return { state: 'unsafe', keys: [], content: null, values: {} }
  const content = readableText(path)
  if (content === null) return { state: 'unsafe', keys: [], content: null, values: {} }
  try {
    const parsed = Bun.TOML.parse(content) as Record<string, unknown>
    const candidate = (parsed.skills as Record<string, unknown> | undefined)?.[TOOLS_TABLE]
    if (candidate && typeof candidate === 'object' && !Array.isArray(candidate)) {
      const values = candidate as Record<string, unknown>
      return { state: 'present', keys: Object.keys(values), content, values }
    }
    return { state: 'absent', keys: [], content, values: {} }
  } catch {
    return { state: 'malformed', keys: [], content, values: {} }
  }
}

/** The declared `[skills.ki-repo] primary_shape`, read only to route a tap; `ki-repo` validates it. */
const primaryShape = (content: string | null): string | null => {
  if (content === null) return null
  try {
    const parsed = Bun.TOML.parse(content) as { readonly skills?: Record<string, unknown> }
    const value = (parsed.skills?.['ki-repo'] as Record<string, unknown> | undefined)?.primary_shape
    return typeof value === 'string' ? value : null
  } catch {
    return null
  }
}

const packageVersion = (source: string | null): string | null => {
  if (!source) return null
  try {
    const value = JSON.parse(source) as { readonly version?: unknown }
    return typeof value.version === 'string' && /^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/.test(value.version)
      ? value.version
      : null
  } catch {
    return null
  }
}

/** A shell tool's `<NAME>_VERSION=x.y.z` marker in its primary bin. */
const shellVersionMarker = (text: string): string | null =>
  text.match(
    /^[ \t]*(?:readonly[ \t]+|export[ \t]+)?[A-Z][A-Z0-9_]*_VERSION=["']?(\d+\.\d+\.\d+[0-9A-Za-z.+-]*)/m
  )?.[1] ?? null

const changelogHeadings = (source: string | null): readonly string[] =>
  source === null ? [] : [...source.matchAll(/^##[ \t]+(.+?)[ \t]*$/gm)].map((match) => match[1] ?? '')

/** Whether `.ki.toml` declares a `[skills.<name>]` table; malformed TOML declares nothing. */
const declaresSkill = (content: string | null, name: string): boolean => {
  if (content === null) return false
  try {
    const skills = (Bun.TOML.parse(content) as { readonly skills?: Record<string, unknown> }).skills
    const table = skills?.[name]
    return typeof table === 'object' && table !== null && !Array.isArray(table)
  } catch {
    return false
  }
}

/** The local clone's highest `v*` tag by Git's version order; `null` with no tag or no readable Git metadata. */
const latestVersionTag = (root: string): string | null => {
  try {
    const output = execFileSync('git', ['-C', root, 'tag', '--list', 'v[0-9]*', '--sort=-v:refname'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      timeout: 15_000
    })
    return output.split('\n').find((line) => line.trim() !== '') ?? null
  } catch {
    return null
  }
}

const changelogVersion = (source: string | null): string | null =>
  source?.match(/^##\s+\[?(\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?)\]?/m)?.[1] ?? null

const inspectDirectory = (
  path: string,
  repository: string,
  accept: (entry: Dirent) => boolean
): { readonly state: DirectoryState; readonly files: readonly string[]; readonly unsafe: readonly string[] } => {
  const kind = nodeKind(path)
  if (kind === 'missing') return { state: 'missing', files: [], unsafe: [] }
  if (kind !== 'directory') return { state: 'unsafe', files: [], unsafe: [path.slice(repository.length + 1)] }
  const children = entries(path)
  if (children === null) return { state: 'unsafe', files: [], unsafe: [path.slice(repository.length + 1)] }
  const files: string[] = []
  const unsafe: string[] = []
  for (const entry of children) {
    if (!accept(entry)) continue
    const child = join(path, entry.name)
    const childKind = nodeKind(child)
    if (childKind === 'file') files.push(entry.name)
    else if (childKind === 'unsafe') unsafe.push(child.slice(repository.length + 1))
  }
  return { state: 'present', files: files.sort(), unsafe: unsafe.sort() }
}

type BinInspection = {
  readonly state: DirectoryState
  readonly directories: readonly string[]
  readonly bins: readonly ToolBinary[]
  readonly unsafe: readonly string[]
}

const inspectBinDirectory = (directory: string, root: string): BinInspection => {
  const inspected = inspectDirectory(join(root, directory), root, () => true)
  return {
    state: inspected.state,
    directories: inspected.state === 'missing' ? [] : [`${directory}/`],
    bins: inspected.files.map((name) => ({
      name,
      path: `${directory}/${name}`,
      executable: executable(join(root, directory, name))
    })),
    unsafe: inspected.unsafe
  }
}

/**
 * A tool family's executables, each tool's `packages/<tool>/bin/`; a shared library has no `bin/`.
 * Read only when the root has no `bin/`, and a family only when some package has one.
 */
const inspectFamilyBins = (root: string): BinInspection | null => {
  if (nodeKind(join(root, 'packages')) !== 'directory') return null
  const packages = entries(join(root, 'packages'))
  if (packages === null) return null
  const directories: string[] = []
  const bins: ToolBinary[] = []
  const unsafe: string[] = []
  for (const name of packages.map((entry) => entry.name).sort()) {
    const packageKind = nodeKind(join(root, 'packages', name))
    if (packageKind === 'unsafe') unsafe.push(`packages/${name}`)
    if (packageKind !== 'directory' || nodeKind(join(root, 'packages', name, 'bin')) === 'missing') continue
    const inspected = inspectBinDirectory(`packages/${name}/bin`, root)
    directories.push(...inspected.directories)
    bins.push(...inspected.bins)
    unsafe.push(...inspected.unsafe)
  }
  if (directories.length === 0) return null
  return { state: 'present', directories, bins, unsafe: unsafe.sort() }
}

export const createToolsSession = ({
  mode,
  repository,
  publication
}: RubricContextOptions): RubricSession<ToolsRubricContext> => {
  const root = resolve(repository)
  const rootKind = nodeKind(root)
  const rootState: RootState = rootKind === 'missing' ? 'absent' : rootKind === 'directory' ? 'physical' : 'unsafe'

  const rootBins: BinInspection =
    rootState === 'physical'
      ? inspectBinDirectory('bin', root)
      : { state: 'missing', directories: [], bins: [], unsafe: [] }
  const inspectedBins =
    (rootBins.state === 'missing' && rootState === 'physical' && inspectFamilyBins(root)) || rootBins
  const { bins } = inspectedBins
  const expected = basename(root).replace(/^tools-/, '')
  const manualPath = `man/${expected}.1`
  // The primary bin is `bin/<name>`, or in a tool family the front's `packages/<name>/bin/<name>`.
  const primary =
    bins.find(({ path }) => path === `bin/${expected}` || path === `packages/${expected}/bin/${expected}`)?.path ?? null
  const primaryText = primary ? (readableText(join(root, primary)) ?? '') : ''
  const shell = /^#!.*\b(bash|sh|dash|zsh|ksh)\b/.test(primaryText.split(/\r?\n/, 1)[0] ?? '')

  // `ki-repo` owns whether the commit gate exists; this context reads only what it runs.
  const hookDirectory = rootState === 'physical' ? nodeKind(join(root, '.githooks')) : 'missing'
  const hookKind = hookDirectory === 'directory' ? nodeKind(join(root, '.githooks/pre-commit')) : 'missing'
  const hook: FileState =
    hookDirectory === 'unsafe' || hookKind === 'unsafe' || hookKind === 'directory'
      ? 'unsafe'
      : hookKind === 'file'
        ? 'physical'
        : 'missing'
  const hookText = hook === 'physical' ? (readableText(join(root, '.githooks/pre-commit')) ?? '') : ''

  const installPath = join(root, 'install.sh')
  const installKind = rootState === 'physical' ? nodeKind(installPath) : 'missing'
  const install: ExecutableState =
    installKind === 'missing'
      ? 'missing'
      : installKind !== 'file'
        ? 'unsafe'
        : executable(installPath)
          ? 'executable'
          : 'non-executable'

  const changelogKind = rootState === 'physical' ? nodeKind(join(root, 'CHANGELOG.md')) : 'missing'
  const changelog: FileState =
    changelogKind === 'missing' ? 'missing' : changelogKind === 'file' ? 'physical' : 'unsafe'
  const developerDefinitionOfDoneGuideKind =
    rootState === 'physical' ? nodeKind(join(root, 'docs', 'guides', 'developer', 'definition-of-done.md')) : 'missing'
  const developerDefinitionOfDoneGuide: FileState =
    developerDefinitionOfDoneGuideKind === 'missing'
      ? 'missing'
      : developerDefinitionOfDoneGuideKind === 'file'
        ? 'physical'
        : 'unsafe'
  const developerReleasingGuideKind =
    rootState === 'physical' ? nodeKind(join(root, 'docs', 'guides', 'developer', 'releasing.md')) : 'missing'
  const developerReleasingGuide: FileState =
    developerReleasingGuideKind === 'missing'
      ? 'missing'
      : developerReleasingGuideKind === 'file'
        ? 'physical'
        : 'unsafe'
  const releaseVersion = packageVersion(readableText(join(root, 'package.json')))
  const changelogText = changelog === 'physical' ? readableText(join(root, 'CHANGELOG.md')) : null
  const changelogRelease = changelogVersion(changelogText)
  const shellVersion = shellVersionMarker(primaryText)
  const versionMarker =
    releaseVersion !== null
      ? { version: releaseVersion, source: 'package.json' }
      : shellVersion !== null && primary !== null
        ? { version: shellVersion, source: primary }
        : null
  let latestTag: string | null | undefined

  const githubPath = join(root, '.github')
  const githubKind = rootState === 'physical' ? nodeKind(githubPath) : 'missing'
  const workflowPath = join(root, '.github', 'workflows')
  const inspectedWorkflows =
    githubKind === 'directory'
      ? inspectDirectory(workflowPath, root, (entry) => /\.ya?ml$/.test(entry.name))
      : githubKind === 'missing'
        ? { state: 'missing' as const, files: [], unsafe: [] }
        : { state: 'unsafe' as const, files: [], unsafe: ['.github'] }
  const workflowTexts = inspectedWorkflows.files.map((name) => readableText(join(workflowPath, name)))
  const unreadableWorkflows = inspectedWorkflows.files.filter((_, index) => workflowTexts[index] === null)
  const unsafeWorkflowEntries = [
    ...inspectedWorkflows.unsafe,
    ...unreadableWorkflows.map((name) => `.github/workflows/${name}`)
  ].sort()
  const workflowText = workflowTexts.filter((text): text is string => text !== null).join('\n')

  const testsPath = join(root, 'tests')
  const sourceTestsPath = join(root, 'src', 'tests')
  const inspectedTests =
    rootState === 'physical'
      ? inspectDirectory(testsPath, root, () => true)
      : { state: 'missing' as const, files: [], unsafe: [] }
  const inspectedSourceTests =
    rootState === 'physical'
      ? inspectDirectory(sourceTestsPath, root, () => true)
      : { state: 'missing' as const, files: [], unsafe: [] }
  const testInspections = [
    ['tests/', inspectedTests],
    ['src/tests/', inspectedSourceTests]
  ] as const
  const tests = testInspections.some(([, inspection]) => inspection.state === 'unsafe')
    ? 'unsafe'
    : testInspections.some(([, inspection]) => inspection.state === 'present')
      ? 'present'
      : 'missing'
  const testDirectories = testInspections
    .filter(([, inspection]) => inspection.state === 'present')
    .map(([path]) => path)
  const batsSuites = inspectedTests.files
    .filter((name) => name.endsWith('.bats'))
    .map((name) => ({ name, text: readableText(join(testsPath, name)) }))
  const bats = batsSuites.length > 0

  const packageKind = rootState === 'physical' ? nodeKind(join(root, 'package.json')) : 'missing'
  const packageJson: FileState = packageKind === 'missing' ? 'missing' : packageKind === 'file' ? 'physical' : 'unsafe'
  let manualCommand: string | null = null
  if (packageJson === 'physical') {
    try {
      const parsed = JSON.parse(readableText(join(root, 'package.json')) ?? '') as {
        readonly scripts?: Record<string, unknown>
      }
      const candidate = parsed.scripts?.['ki:tools:lint-man']
      if (typeof candidate === 'string') manualCommand = candidate
    } catch {
      // MAN-SCRIPT reports a missing or unsuitable manual command without failing unrelated tool checks.
    }
  }

  const manualDirectoryKind = rootState === 'physical' ? nodeKind(join(root, 'man')) : 'missing'
  const manualKind = manualDirectoryKind === 'directory' ? nodeKind(join(root, manualPath)) : manualDirectoryKind
  const manualSource = manualKind === 'file' ? readableText(join(root, manualPath)) : null
  const manual: FileState =
    manualKind === 'missing' ? 'missing' : manualKind === 'file' && manualSource !== null ? 'physical' : 'unsafe'

  const configPath = join(root, '.ki.toml')
  const configEvidence =
    rootState === 'physical'
      ? inspectConfig(configPath, nodeKind(configPath))
      : { state: 'missing' as const, keys: [], content: null, values: {} }
  const applicable = configEvidence.state === 'present'
  // A tap is selected by its primary shape, or detected as Formula/ with no bin/ to distribute.
  const tapRepository =
    rootState === 'physical' &&
    (primaryShape(configEvidence.content) === TAP_SHAPE ||
      (hasFormulaDirectory(root) && inspectedBins.state === 'missing'))

  const requestedExecutables = new Set<string>()
  const sharedWrites = new Map<string, ConformWrite>()
  const sharedCommands = new Map<string, ConformCommand>()
  let markerRequested = false
  let assembledOutcomes: readonly AuditOutcome[] | undefined
  let manualSpacingRequested = false
  const originalConfig = configEvidence.content
  const sharedCode = prepareToolSharedCode({
    root,
    profile: configEvidence.values.profile,
    parameters: configEvidence.values,
    mode,
    writes: sharedWrites,
    commands: sharedCommands
  })
  const context: ToolsRubricContext = {
    rubric: { publication },
    tool: {
      repository: root,
      rootState,
      applicable,
      binState: inspectedBins.state,
      binDirectories: inspectedBins.directories,
      bins,
      unsafeBinEntries: inspectedBins.unsafe,
      primary,
      primaryText,
      releaseVersion,
      changelogVersion: changelogRelease,
      versionMarker,
      changelogHeadings: changelogHeadings(changelogText),
      packageJson,
      engineeringDeclared: declaresSkill(configEvidence.content, 'ki-engineering'),
      latestTag: () => {
        if (latestTag === undefined) latestTag = rootState === 'physical' ? latestVersionTag(root) : null
        return latestTag
      },
      install,
      changelog,
      developerDefinitionOfDoneGuide,
      developerReleasingGuide,
      workflows: inspectedWorkflows.state,
      workflowFiles: inspectedWorkflows.files,
      unsafeWorkflowEntries,
      tests,
      testDirectories,
      ...(mode === 'conform' && bins.some((bin) => !bin.executable)
        ? {
            requestBinExecutables: () => {
              for (const bin of bins) if (!bin.executable) requestedExecutables.add(bin.path)
            }
          }
        : {}),
      ...(mode === 'conform' && install === 'non-executable'
        ? {
            requestInstallExecutable: () => {
              requestedExecutables.add('install.sh')
            }
          }
        : {})
    },
    shell: {
      applicable,
      primary,
      shell,
      workflows: inspectedWorkflows.state,
      workflowText,
      unsafeWorkflowEntries,
      tests: inspectedTests.state,
      bats,
      batsSuites,
      unsafeTestEntries: inspectedTests.unsafe,
      hook,
      hookText,
      packageJson: packageJson !== 'missing'
    },
    language: { applicable, packageJson },
    manual: {
      applicable,
      manual,
      manualPath,
      manualSource,
      packageJson,
      manualCommand,
      workflows: inspectedWorkflows.state,
      workflowText,
      unsafeWorkflowEntries,
      ...(mode === 'conform' && manual === 'physical'
        ? {
            requestManualSpacing: () => {
              manualSpacingRequested = true
            }
          }
        : {})
    },
    config: {
      rootState,
      applicable,
      config: configEvidence.state,
      configKeys: configEvidence.keys,
      sharedProfile: configEvidence.values.profile,
      ...(mode === 'conform' &&
      inspectedBins.state === 'present' &&
      configEvidence.state === 'absent' &&
      originalConfig !== null
        ? {
            requestMarker: () => {
              markerRequested = true
            }
          }
        : {})
    },
    assembled: {
      applicable: rootState === 'physical',
      inspect: () => {
        assembledOutcomes ??= inspectAssembled(root, configEvidence.values.assembled)
        return assembledOutcomes
      }
    },
    sharedCode,
    tap: inspectTap(root, rootState === 'physical', applicable && tapRepository)
  }

  return {
    subjects: [
      { families: ['RUBRIC'], context: () => context },
      {
        families: tapRepository ? ['TAP', 'CONFIG'] : ['TOOL', 'SHELL', 'LANG', 'MAN', 'CONFIG', 'SHARED', 'ASSEMBLE'],
        context: () => context,
        subject: root
      }
    ],
    proposal: () => {
      const commands = [...requestedExecutables]
        .sort()
        .map((path): ConformCommand => ({ program: 'chmod', arguments: ['+x', path] }))
      commands.push(...sharedCommands.values())
      const writes: ConformWrite[] = [
        ...(markerRequested && originalConfig !== null
          ? [
              {
                path: '.ki.toml',
                content: `${originalConfig.replace(/\n*$/, '\n')}\n[skills.${TOOLS_TABLE}]\n`
              }
            ]
          : []),
        ...(manualSpacingRequested && manualSource !== null
          ? [{ path: manualPath, content: normaliseManualSpacing(manualSource) }]
          : []),
        ...sharedWrites.values()
      ]
      return { writes, ...(commands.length > 0 ? { commands } : {}) }
    }
  }
}
