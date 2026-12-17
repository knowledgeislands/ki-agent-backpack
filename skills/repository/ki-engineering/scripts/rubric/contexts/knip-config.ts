import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

/** The managed discovery trees GEN-1 requires Knip to ignore wherever they appear. */
const MANAGED_IGNORES = ['.claude/skills/**', '.claude/agents/**', '.agents/skills/**'] as const
const HUSKY = { config: ['.githooks/pre-commit', '.githooks/commit-msg'] }
/** Top-level source roots a package may hold, in the order they are listed. */
const SOURCE_ROOTS = ['src', 'scripts', 'tests', 'test'] as const

type WorkspaceConfiguration = { entry?: string[]; project?: string[] }

const isDirectory = (path: string): boolean => {
  try {
    return statSync(path).isDirectory()
  } catch {
    return false
  }
}

const readPackage = (directory: string): Record<string, unknown> => {
  try {
    return JSON.parse(readFileSync(join(directory, 'package.json'), 'utf8')) as Record<string, unknown>
  } catch {
    return {}
  }
}

/** The declared workspace directories, expanding a trailing `/*` against the directories that hold a package. */
const workspaceDirectories = (repository: string): string[] => {
  const declared = readPackage(repository).workspaces
  const patterns = Array.isArray(declared)
    ? declared
    : Array.isArray((declared as { packages?: unknown } | undefined)?.packages)
      ? ((declared as { packages: unknown[] }).packages as unknown[])
      : []
  const found = new Set<string>()
  for (const pattern of patterns) {
    if (typeof pattern !== 'string' || pattern.startsWith('!')) continue
    const clean = pattern.replace(/^\.\//, '').replace(/\/$/, '')
    if (clean.endsWith('/*') || clean.endsWith('/**')) {
      const parent = clean.replace(/\/\*+$/, '')
      if (!isDirectory(join(repository, parent))) continue
      for (const name of readdirSync(join(repository, parent)).sort()) {
        if (existsSync(join(repository, parent, name, 'package.json'))) found.add(`${parent}/${name}`)
      }
    } else if (isDirectory(join(repository, clean))) found.add(clean)
  }
  return [...found]
}

/** Entry and project globs for one package directory, drawn only from source roots that exist. */
const packageConfiguration = (directory: string): WorkspaceConfiguration => {
  const roots = SOURCE_ROOTS.filter((root) =>
    isDirectory(join(directory, root)) ? hasSourceFiles(join(directory, root)) : false
  )
  const configuration: WorkspaceConfiguration = {}
  if (existsSync(join(directory, 'src/index.ts'))) configuration.entry = ['src/index.ts']
  if (roots.length) configuration.project = roots.map((root) => `${root}/**/*.ts`)
  return configuration
}

const hasSourceFiles = (directory: string): boolean => {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (entry.name === 'node_modules') continue
    if (entry.isDirectory() ? hasSourceFiles(join(directory, entry.name)) : /\.(?:ts|tsx|mts|cts)$/.test(entry.name))
      return true
  }
  return false
}

/**
 * The `knip.json` scaffold for a repository that has none: entry and project globs only for source
 * roots that exist (per workspace when `package.json` declares them), the managed discovery trees
 * GEN-1 requires ignored, and the committed hooks read through the Husky plugin.
 */
export const knipScaffold = (repository: string): string => {
  const configuration: Record<string, unknown> = { $schema: 'https://unpkg.com/knip@6/schema.json' }
  const workspaces = workspaceDirectories(repository)
  const root = packageConfiguration(repository)
  if (workspaces.length) {
    const entries: Record<string, WorkspaceConfiguration> = {}
    if (Object.keys(root).length) entries['.'] = root
    for (const workspace of workspaces) {
      const value = packageConfiguration(join(repository, workspace))
      if (Object.keys(value).length) entries[workspace] = value
    }
    if (Object.keys(entries).length) configuration.workspaces = entries
  } else Object.assign(configuration, root)
  configuration.ignore = [...MANAGED_IGNORES]
  configuration.ignoreExportsUsedInFile = true
  configuration.husky = HUSKY
  return `${JSON.stringify(configuration, null, 2)}\n`
}
