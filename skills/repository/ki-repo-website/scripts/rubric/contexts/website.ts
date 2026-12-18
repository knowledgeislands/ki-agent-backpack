import { existsSync, lstatSync, readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import type { RubricContextOptions, RubricPublicationContext, RubricSession } from '../../shared/rubric.ts'
import { inspectWebsiteSelection, type WebsiteSelection, type WebsiteSite } from '../../shared/site-selection.ts'

type PackageState = 'missing' | 'unsafe' | 'malformed' | 'present'

export type WebsiteCoreContext = {
  readonly rubric: RubricPublicationContext
  readonly available: boolean
  readonly applicable: boolean
  readonly malformedConfiguration: boolean
  readonly configurationKeys: readonly string[]
  readonly configurationViolations: readonly string[]
  readonly stack: WebsiteSelection['stack']
  /** What the site holds that the declared `stack = "static"` rules out: Eleventy or Tailwind files and dependencies. */
  readonly stackContradictions: readonly string[]
  readonly selectionMode: WebsiteSelection['mode']
  readonly siteName: string | null
  readonly primary: boolean
  readonly siteRoot: string
  readonly siteRootConfigured: boolean
  readonly siteRootValid: boolean
  readonly sitePackagePath: string
  readonly distPath: string
  readonly packageState: PackageState
  readonly sitePackageState: PackageState
  readonly scripts: Readonly<Record<string, string>>
  readonly siteScripts: Readonly<Record<string, string>>
  readonly turboTasks: readonly string[]
  /** Vendored packages with a root `<package>-lock.json` and a root `self:<package>:verify` script: the only guards SITE-4 accepts. */
  readonly verifyGuards: readonly string[]
  readonly gitignore: string | null
}

const safeFile = (path: string): boolean => {
  try {
    const state = lstatSync(path)
    return state.isFile() && !state.isSymbolicLink()
  } catch {
    return false
  }
}

const turboTasks = (root: string): readonly string[] => {
  const path = join(root, 'turbo.json')
  if (!safeFile(path)) return []
  try {
    const source = readFileSync(path, 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/(^|\s)\/\/.*$/gm, '$1')
      .replace(/,\s*([}\]])/g, '$1')
    const parsed = JSON.parse(source) as { tasks?: unknown }
    return parsed.tasks && typeof parsed.tasks === 'object' && !Array.isArray(parsed.tasks)
      ? Object.keys(parsed.tasks)
      : []
  } catch {
    return []
  }
}

const STACK_CONFIG_FILES = [
  'eleventy.config.ts',
  'eleventy.config.js',
  'eleventy.config.mjs',
  'eleventy.config.cjs',
  '.eleventy.js',
  'tailwind.config.ts',
  'tailwind.config.js',
  'tailwind.config.mjs',
  'tailwind.config.cjs'
] as const
const STACK_DEPENDENCIES = [
  '@11ty/eleventy',
  'tailwindcss',
  '@tailwindcss/cli',
  '@tailwindcss/postcss',
  '@tailwindcss/vite'
]

const dependencyNames = (path: string): readonly string[] => {
  if (!safeFile(path)) return []
  try {
    const parsed = JSON.parse(readFileSync(path, 'utf8')) as Record<string, unknown>
    return ['dependencies', 'devDependencies'].flatMap((key) => {
      const value = parsed[key]
      return value && typeof value === 'object' && !Array.isArray(value) ? Object.keys(value) : []
    })
  } catch {
    return []
  }
}

/** The Eleventy and Tailwind files and dependencies a site holds, for a declared static stack to be checked against. */
const stackContradictions = (root: string, site: WebsiteSite, sitePackagePath: string): readonly string[] => {
  if (!site.physical) return []
  const base = site.root === '.' ? root : join(root, site.root)
  const files = STACK_CONFIG_FILES.filter((name) => safeFile(join(base, name))).map((name) =>
    site.root === '.' ? name : `${site.root}/${name}`
  )
  const names = new Set(dependencyNames(join(root, sitePackagePath)))
  const dependencies = STACK_DEPENDENCIES.filter((name) => names.has(name)).map(
    (name) => `${sitePackagePath} depends on ${name}`
  )
  return [...files, ...dependencies]
}

/** The vendored packages whose root lock and root `self:<package>:verify` script both exist. */
const verifyGuards = (root: string, scripts: Readonly<Record<string, string>>): readonly string[] => {
  try {
    return readdirSync(root)
      .filter((name) => name.endsWith('-lock.json') && safeFile(join(root, name)))
      .map((name) => name.slice(0, -'-lock.json'.length))
      .filter((name) => name.length > 0 && typeof scripts[`self:${name}:verify`] === 'string')
  } catch {
    return []
  }
}

const parsePackage = (path: string): { packageState: PackageState; scripts: Record<string, string> } => {
  if (!existsSync(path)) return { packageState: 'missing', scripts: {} }
  if (!safeFile(path)) return { packageState: 'unsafe', scripts: {} }
  try {
    const parsed = JSON.parse(readFileSync(path, 'utf8')) as { scripts?: unknown }
    const scripts =
      parsed.scripts && typeof parsed.scripts === 'object' && !Array.isArray(parsed.scripts)
        ? Object.fromEntries(
            Object.entries(parsed.scripts as Record<string, unknown>).filter(
              (entry): entry is [string, string] => typeof entry[1] === 'string'
            )
          )
        : {}
    return { packageState: 'present', scripts }
  } catch {
    return { packageState: 'malformed', scripts: {} }
  }
}

const contextFor = (
  root: string,
  available: boolean,
  publication: RubricContextOptions['publication'],
  selection: WebsiteSelection,
  site: WebsiteSite,
  packageEvidence: ReturnType<typeof parsePackage>,
  gitignore: string | null,
  declaredTurboTasks: readonly string[]
): WebsiteCoreContext => {
  const sitePackagePath = site.root === '.' ? 'package.json' : `${site.root}/package.json`
  const sitePackageEvidence =
    !available || !site.physical
      ? {
          packageState: existsSync(join(root, sitePackagePath)) ? ('unsafe' as const) : ('missing' as const),
          scripts: {}
        }
      : sitePackagePath === 'package.json'
        ? packageEvidence
        : parsePackage(join(root, sitePackagePath))
  return {
    rubric: { publication },
    available,
    applicable: selection.applicable,
    malformedConfiguration: selection.malformed,
    configurationKeys: selection.keys,
    configurationViolations: selection.violations,
    stack: selection.stack,
    stackContradictions: selection.stack === 'static' ? stackContradictions(root, site, sitePackagePath) : [],
    selectionMode: selection.mode,
    siteName: site.name,
    primary: site.primary,
    siteRoot: site.root,
    siteRootConfigured: selection.siteRootConfigured,
    siteRootValid: selection.violations.length === 0 && site.physical,
    sitePackagePath,
    distPath: site.root === '.' ? 'dist/' : `${site.root}/dist/`,
    ...packageEvidence,
    sitePackageState: sitePackageEvidence.packageState,
    siteScripts: sitePackageEvidence.scripts,
    turboTasks: declaredTurboTasks,
    verifyGuards: available ? verifyGuards(root, packageEvidence.scripts) : [],
    gitignore
  }
}

export const createWebsiteCoreSession = ({
  repository,
  publication
}: RubricContextOptions): RubricSession<WebsiteCoreContext> => {
  const root = resolve(repository)
  const available = existsSync(root) && lstatSync(root).isDirectory() && !lstatSync(root).isSymbolicLink()
  const selection = inspectWebsiteSelection(root)
  const packageEvidence = available
    ? parsePackage(join(root, 'package.json'))
    : { packageState: 'missing' as const, scripts: {} }
  const gitignore =
    available && safeFile(join(root, '.gitignore')) ? readFileSync(join(root, '.gitignore'), 'utf8') : null
  const declaredTurboTasks = available ? turboTasks(root) : []
  const contexts = selection.sites.map((site) =>
    contextFor(root, available, publication, selection, site, packageEvidence, gitignore, declaredTurboTasks)
  )
  const primary = contexts.find((context) => context.primary) ?? contexts[0]
  if (!primary) throw new Error('website selection produced no site context')
  return {
    subjects: [
      { families: ['RUBRIC'], context: () => primary },
      ...contexts.map((context) => ({
        families: ['SITE'],
        subject: context.siteName ?? context.siteRoot,
        context: () => context
      }))
    ],
    proposal: () => ({ writes: [] })
  }
}
