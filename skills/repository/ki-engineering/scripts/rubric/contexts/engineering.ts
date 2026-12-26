import { existsSync, lstatSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import type {
  AuditOutcome,
  ConformCommand,
  ConformWrite,
  RubricContextOptions,
  RubricEmitter,
  RubricPublicationContext,
  RubricSession,
  ViolationLevel
} from '../../shared/rubric.ts'
import {
  BUNFIG_TOML,
  collectAuditEvidence,
  DEPS_UPDATE_SCRIPT,
  type EngineeringEvidenceFinding,
  miseBunVersion,
  pinnedBunRuntime,
  withReleaseAge
} from './audit-evidence.ts'
import {
  acceptedPrepare,
  COMMIT_MSG_HOOK,
  COMMITLINT_CONFIGURATION,
  HOOKS,
  legacyPrepares,
  normaliseCommitMessage,
  normalisePreCommit,
  PRE_COMMIT_HOOK
} from './git-hooks.ts'
import { knipScaffold } from './knip-config.ts'
import { inspectConsistencyReviewEvidence } from './review-evidence.ts'

const ENGINEERING_TABLE = 'ki-engineering'

export type EngineeringEvidence = readonly EngineeringEvidenceFinding[]

export type PackageRubricContext = {
  pkg1: EngineeringEvidence
  pkg2: EngineeringEvidence
  pkg3: EngineeringEvidence
  pkg4: EngineeringEvidence
  pkg5: EngineeringEvidence
  pkg6: EngineeringEvidence
  pkg7: EngineeringEvidence
  synchronise?: () => void
}

export type MiseRubricContext = {
  mise1: EngineeringEvidence
  mise2: EngineeringEvidence
  mise3: EngineeringEvidence
  scaffold?: () => void
}

export type CiRubricContext = { ci1: EngineeringEvidence; ci2: EngineeringEvidence }
export type ScriptsRubricContext = {
  scr1: EngineeringEvidence
  scr2: EngineeringEvidence
  scr3: EngineeringEvidence
  scr4: EngineeringEvidence
  scr5: EngineeringEvidence
  scr6: EngineeringEvidence
  scr7: EngineeringEvidence
  scr10: EngineeringEvidence
  scr11: EngineeringEvidence
  synchronisePackage?: () => void
  synchroniseHooks?: () => void
}
export type BunRubricContext = {
  bun2: EngineeringEvidence
  bun3: EngineeringEvidence
  /** Writes `bunfig.toml` with the release age, or sets the value in the file that is there. */
  holdReleaseAge?: () => void
}
export type TypescriptRubricContext = {
  tsc1: EngineeringEvidence
  tsc2: EngineeringEvidence
  tsc3: EngineeringEvidence
  scaffold?: () => void
}
export type BiomeRubricContext = {
  bio1: EngineeringEvidence
  bio2: EngineeringEvidence
  scaffold?: () => void
}
export type KnipRubricContext = {
  knip1: EngineeringEvidence
  knip2: EngineeringEvidence
  knip3: EngineeringEvidence
  scaffold?: () => void
}
export type SyncRubricContext = { sync1: EngineeringEvidence; normalise?: () => void }
export type DependenciesRubricContext = { deps1: EngineeringEvidence }
export type GeneratedRubricContext = { gen1: EngineeringEvidence }
export type TurboRubricContext = {
  turbo1: EngineeringEvidence
  turbo2: EngineeringEvidence
  turbo3: EngineeringEvidence
}
export type DesignRubricContext = { design2: EngineeringEvidence }
export type ReviewRubricContext = { review1: EngineeringEvidence }
export type TestRubricContext = {
  test1: EngineeringEvidence
  test2: EngineeringEvidence
  test3: EngineeringEvidence
  test4: EngineeringEvidence
  test5: EngineeringEvidence
}
export type BuildRubricContext = {
  build1: EngineeringEvidence
  build2: EngineeringEvidence
  build3: EngineeringEvidence
  build4: EngineeringEvidence
}
export type EnvironmentRubricContext = {
  env1: EngineeringEvidence
  env2: EngineeringEvidence
  env5: EngineeringEvidence
}
export type TomlRubricContext = {
  toml1: EngineeringEvidence
  toml2: EngineeringEvidence
  toml3: EngineeringEvidence
  declare?: () => void
}

export type EngineeringRubricContext = {
  rubric: RubricPublicationContext
  package: PackageRubricContext
  mise: MiseRubricContext
  ci: CiRubricContext
  scripts: ScriptsRubricContext
  bun: BunRubricContext
  typescript: TypescriptRubricContext
  biome: BiomeRubricContext
  knip: KnipRubricContext
  sync: SyncRubricContext
  dependencies: DependenciesRubricContext
  generated: GeneratedRubricContext
  turbo: TurboRubricContext
  design: DesignRubricContext
  review: ReviewRubricContext
  test: TestRubricContext
  build: BuildRubricContext
  environment: EnvironmentRubricContext
  toml: TomlRubricContext
}

export type EngineeringEvidenceInspector = (
  repository: string,
  emit?: RubricEmitter,
  packageScriptClaims?: RubricContextOptions['packageScriptClaims']
) => readonly EngineeringEvidenceFinding[] | Promise<readonly EngineeringEvidenceFinding[]>

export const auditEvidence = (
  evidence: EngineeringEvidence,
  defaultLevel: ViolationLevel,
  overrideLevels?: readonly ViolationLevel[]
): readonly AuditOutcome[] => {
  const outcomes = evidence.map((finding): AuditOutcome => {
    if (finding.level === 'PASS')
      return { status: 'PASS', message: finding.message, ...(finding.subject ? { subject: finding.subject } : {}) }
    if (finding.level === 'NOT_APPLICABLE')
      return {
        status: 'NOT_APPLICABLE',
        message: finding.message,
        ...(finding.subject ? { subject: finding.subject } : {})
      }
    if (finding.level === 'INFO')
      return { status: 'INFO', message: finding.message, ...(finding.subject ? { subject: finding.subject } : {}) }
    const level = finding.level as ViolationLevel
    return {
      status: 'VIOLATION',
      message: finding.message,
      ...(finding.subject ? { subject: finding.subject } : {}),
      ...(level !== defaultLevel && overrideLevels?.includes(level) ? { level } : {})
    }
  })
  return outcomes.length
    ? outcomes
    : [{ status: 'NOT_APPLICABLE', message: 'This criterion did not apply to the target.' }]
}

const requiredDev = [
  '@biomejs/biome',
  '@commitlint/cli',
  '@commitlint/config-conventional',
  'knip',
  'rumdl',
  'lint-staged',
  'syncpack',
  'typescript'
]
const versions: Record<string, string> = {
  '@biomejs/biome': '^2.6.10',
  '@commitlint/cli': '^21.2.4',
  '@commitlint/config-conventional': '^21.2.4',
  knip: '^6.44.2',
  rumdl: '^0.3.5',
  'lint-staged': '^17.6.0',
  syncpack: '^15.3.3',
  typescript: '^7.0.2'
}
const lintStaged = {
  '*.{ts,tsx,js,jsx,json,jsonc}': ['biome check --no-errors-on-unmatched'],
  '*.md': ['rumdl check']
}
/** The house Bun pin, written only where neither half of the MISE-2 pair names one. */
const HOUSE_BUN = '1.4.5'

/** The `mise.toml` scaffold, pinning the Bun release `packageManager` already names. */
const miseScaffold = (bun: string): string => `[tools]\nnode = "22"\nbun = "${bun}"\n`

const defaults = {
  'mise.toml': miseScaffold(HOUSE_BUN),
  'tsconfig.json': `{
  "compilerOptions": {
    "target": "es2024",
    "module": "nodenext",
    "moduleResolution": "nodenext",
    "strict": true,
    "noEmit": true,
    "isolatedModules": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "verbatimModuleSyntax": true,
    "noUnusedLocals": true
  },
  "include": ["src/**/*.ts"]
}
`,
  'biome.json': `{
  "$schema": "https://biomejs.dev/schemas/2.6.10/schema.json",
  "vcs": {
    "enabled": true,
    "clientKind": "git",
    "useIgnoreFile": true
  },
  "files": {
    "includes": ["**", "!src/generated", "!.claude/skills", "!.claude/agents", "!.agents/skills"],
    "ignoreUnknown": true
  },
  "formatter": {
    "enabled": true,
    "indentStyle": "space",
    "lineWidth": 120,
    "indentWidth": 2
  },
  "javascript": {
    "formatter": {
      "quoteStyle": "single",
      "semicolons": "asNeeded",
      "trailingCommas": "none"
    }
  },
  "linter": {
    "enabled": true,
    "rules": {
      "preset": "recommended",
      "suspicious": { "noExplicitAny": "off" }
    }
  },
  "assist": {
    "enabled": true,
    "actions": {
      "source": { "organizeImports": "on" }
    }
  }
}
`
} as const

const legacyAggregateScript = (key: string): boolean =>
  key === 'ki:audit' || key === 'ki:conform' || key === 'ki:educate' || key === 'ki:help'

const nativeGovernanceScript = (value: string): boolean => /\bki\s+repo\s+(?:audit|conform|educate)\b/.test(value)

const legacyToolScript = (key: string): boolean =>
  /^ki:lint:/.test(key) ||
  (/^ki:deps:/.test(key) && key !== 'ki:deps:update') ||
  key === 'ki:knip' ||
  key === 'ki:verify' ||
  /^ki:[a-z-]+:lint$/.test(key)

const legacySkillModeScript = (key: string): boolean => /^ki:[a-z-]+:(audit|conform|educate|help)$/.test(key)

const legacyRuntimeOnlyScript = (value: string): boolean =>
  /^\s*(?:bun|node)\s+\S*(?:\.ki\/(?:bin|bootstrap)\/|scripts\/(?:govern|educate)\.ts|scripts\/rubric\/index\.ts|scripts\/vendored\/).*$/.test(
    value
  )

const isSafeRegularFile = (path: string): boolean => {
  if (!existsSync(path)) return false
  const metadata = lstatSync(path)
  return metadata.isFile() && !metadata.isSymbolicLink()
}

const byCodePoint = ([first]: [string, unknown], [second]: [string, unknown]): number =>
  first < second ? -1 : first > second ? 1 : 0

/** The `syncpack format` defaults: `name`, `description`, `version`, `author` first, other keys A to Z, and dependency maps A to Z. */
const SYNCPACK_FIRST = ['name', 'description', 'version', 'author']
const syncpackOrder = (value: Record<string, unknown>): Record<string, unknown> => {
  const sorted = { ...value }
  for (const key of ['dependencies', 'devDependencies', 'peerDependencies'])
    if (sorted[key] && typeof sorted[key] === 'object')
      sorted[key] = Object.fromEntries(Object.entries(sorted[key] as Record<string, unknown>).sort(byCodePoint))
  const rank = (key: string): number =>
    SYNCPACK_FIRST.includes(key) ? SYNCPACK_FIRST.indexOf(key) : SYNCPACK_FIRST.length
  return Object.fromEntries(
    Object.entries(sorted).sort((first, second) => rank(first[0]) - rank(second[0]) || byCodePoint(first, second))
  )
}

const packageContent = (
  source: string,
  boundaryInstallRoot: boolean,
  hooksCommitted: boolean,
  miseBun: string | undefined
): string | undefined => {
  let value: Record<string, unknown>
  try {
    value = JSON.parse(source) as Record<string, unknown>
  } catch {
    return undefined
  }
  const packageJson = structuredClone(value)
  packageJson.type = 'module'
  // An existing Bun pin is kept: it moves by hand with its `mise.toml` pair (MISE-2, DEPS-1).
  // A missing one takes the `mise.toml` pin, so the pair never splits, and the house pin only
  // where `mise.toml` names none.
  if (!String(packageJson.packageManager ?? '').startsWith('bun@'))
    packageJson.packageManager = `bun@${miseBun ?? HOUSE_BUN}`
  packageJson.engines = { ...((packageJson.engines as Record<string, string> | undefined) ?? {}), node: '>=22' }
  const devDependencies = { ...((packageJson.devDependencies as Record<string, string> | undefined) ?? {}) }
  for (const dependency of requiredDev) devDependencies[dependency] ??= versions[dependency] as string
  packageJson.devDependencies = devDependencies
  packageJson['lint-staged'] = lintStaged
  const scripts = { ...((packageJson.scripts as Record<string, string> | undefined) ?? {}) }
  for (const key of Object.keys(scripts)) {
    if (
      legacyAggregateScript(key) ||
      nativeGovernanceScript(scripts[key] ?? '') ||
      legacyToolScript(key) ||
      legacySkillModeScript(key) ||
      legacyRuntimeOnlyScript(scripts[key] ?? '')
    )
      delete scripts[key]
  }
  scripts['ki:deps:update'] = DEPS_UPDATE_SCRIPT
  scripts.clean = scripts.clean?.includes('node_modules') ? scripts.clean : 'rm -rf dist node_modules'
  // Keep a Husky form until both committed hooks exist, so CONFORM never unbinds `.husky/` content.
  scripts.prepare =
    !hooksCommitted && legacyPrepares(boundaryInstallRoot).includes(scripts.prepare ?? '')
      ? scripts.prepare
      : acceptedPrepare(boundaryInstallRoot)
  packageJson.scripts = Object.fromEntries(
    Object.entries(scripts).sort(([first], [second]) => first.localeCompare(second))
  )
  return `${JSON.stringify(syncpackOrder(packageJson), null, 2)}\n`
}

const evidenceByCode = (
  findings: readonly EngineeringEvidenceFinding[]
): ((code: string) => readonly EngineeringEvidenceFinding[]) => {
  const grouped = new Map<string, EngineeringEvidenceFinding[]>()
  for (const finding of findings) {
    const values = grouped.get(finding.code) ?? []
    values.push(finding)
    grouped.set(finding.code, values)
  }
  return (code) => grouped.get(code) ?? []
}

export const createEngineeringSession = async (
  { mode, repository, publication, emit, packageScriptClaims }: RubricContextOptions,
  inspect: EngineeringEvidenceInspector = collectAuditEvidence
): Promise<RubricSession<EngineeringRubricContext>> => {
  const target = resolve(repository)
  const mutable = mode === 'conform'
  emit?.({ kind: 'stage', edge: 'start', label: 'engineering evidence' })
  const evidence = evidenceByCode([
    ...(await inspect(target, emit, packageScriptClaims)),
    ...(await inspectConsistencyReviewEvidence(target))
  ])
  emit?.({ kind: 'stage', edge: 'end', label: 'engineering evidence' })
  const packagePath = join(target, 'package.json')
  const packageSource = isSafeRegularFile(packagePath) ? readFileSync(packagePath, 'utf8') : undefined
  let synchronisePackage = false
  let synchroniseHooks = false
  // The exact Bun release package.json pins, for a `mise.toml` scaffold that must match it.
  const packagedBun = (): string | undefined => {
    try {
      return pinnedBunRuntime((JSON.parse(packageSource ?? '{}') as { packageManager?: unknown }).packageManager)
    } catch {
      return undefined
    }
  }
  const scaffold = new Set<keyof typeof defaults | 'knip.json'>()
  let declareEngineering = false
  let holdReleaseAge = false
  const requestedCommands = new Map<string, ConformCommand>()

  const requestCommands = (commands: readonly ConformCommand[]): void => {
    for (const command of commands) requestedCommands.set(JSON.stringify(command), command)
  }
  const requestScaffold = (name: keyof typeof defaults | 'knip.json'): void => {
    const path = join(target, name)
    if (!existsSync(path)) scaffold.add(name)
  }
  const requestEngineeringTable = (): void => {
    const path = join(target, '.ki.toml')
    if (!existsSync(path) || isSafeRegularFile(path)) declareEngineering = true
  }

  const packageContext: PackageRubricContext = {
    pkg1: evidence('PKG-1'),
    pkg2: evidence('PKG-2'),
    pkg3: evidence('PKG-3'),
    pkg4: evidence('PKG-4'),
    pkg5: evidence('PKG-5'),
    pkg6: evidence('PKG-6'),
    pkg7: evidence('PKG-7'),
    ...(mutable && packageSource !== undefined
      ? {
          synchronise: () => {
            synchronisePackage = true
          }
        }
      : {})
  }
  const synchronisePackageCapability =
    mutable && packageSource !== undefined
      ? {
          synchronisePackage: () => {
            synchronisePackage = true
          }
        }
      : {}

  const context: EngineeringRubricContext = {
    rubric: { publication },
    package: packageContext,
    mise: {
      mise1: evidence('MISE-1'),
      mise2: evidence('MISE-2'),
      mise3: evidence('MISE-3'),
      ...(mutable ? { scaffold: () => requestScaffold('mise.toml') } : {})
    },
    ci: { ci1: evidence('CI-1'), ci2: evidence('CI-2') },
    scripts: {
      scr1: evidence('SCR-1'),
      scr2: evidence('SCR-2'),
      scr3: evidence('SCR-3'),
      scr4: evidence('SCR-4'),
      scr5: evidence('SCR-5'),
      scr6: evidence('SCR-6'),
      scr7: evidence('SCR-7'),
      scr10: evidence('SCR-10'),
      scr11: evidence('SCR-11'),
      ...(mutable ? { synchroniseHooks: () => (synchroniseHooks = true) } : {}),
      ...synchronisePackageCapability
    },
    bun: {
      bun2: evidence('BUN-2'),
      bun3: evidence('BUN-3'),
      ...(mutable ? { holdReleaseAge: () => (holdReleaseAge = true) } : {})
    },
    typescript: {
      tsc1: evidence('TSC-1'),
      tsc2: evidence('TSC-2'),
      tsc3: evidence('TSC-3'),
      ...(mutable ? { scaffold: () => requestScaffold('tsconfig.json') } : {})
    },
    biome: {
      bio1: evidence('BIO-1'),
      bio2: evidence('BIO-2'),
      ...(mutable
        ? {
            scaffold: () => requestScaffold('biome.json')
          }
        : {})
    },
    knip: {
      knip1: evidence('KNIP-1'),
      knip2: evidence('KNIP-2'),
      knip3: evidence('KNIP-3'),
      ...(mutable
        ? {
            scaffold: () => requestScaffold('knip.json')
          }
        : {})
    },
    sync: {
      sync1: evidence('SYNC-1'),
      ...(mutable ? { normalise: () => requestCommands([{ program: 'bunx', arguments: ['syncpack', 'format'] }]) } : {})
    },
    dependencies: { deps1: evidence('DEPS-1') },
    generated: { gen1: evidence('GEN-1') },
    turbo: {
      turbo1: evidence('TURBO-1'),
      turbo2: evidence('TURBO-2'),
      turbo3: evidence('TURBO-3')
    },
    design: { design2: evidence('DESIGN-2') },
    review: { review1: evidence('REVIEW-1') },
    test: {
      test1: evidence('TEST-1'),
      test2: evidence('TEST-2'),
      test3: evidence('TEST-3'),
      test4: evidence('TEST-4'),
      test5: evidence('TEST-5')
    },
    build: {
      build1: evidence('BUILD-1'),
      build2: evidence('BUILD-2'),
      build3: evidence('BUILD-3'),
      build4: evidence('BUILD-4')
    },
    environment: { env1: evidence('ENV-1'), env2: evidence('ENV-2'), env5: evidence('ENV-5') },
    toml: {
      toml1: evidence('TOML-1'),
      toml2: evidence('TOML-2'),
      toml3: evidence('TOML-3'),
      ...(mutable ? { declare: requestEngineeringTable } : {})
    }
  }

  return {
    subjects: [
      { families: ['RUBRIC'], context: () => context },
      {
        families: [
          'PKG',
          'MISE',
          'CI',
          'SCR',
          'BUN',
          'TSC',
          'BIO',
          'KNIP',
          'SYNC',
          'DEPS',
          'GEN',
          'TURBO',
          'DESIGN',
          'REVIEW',
          'TEST',
          'BUILD',
          'ENV',
          'TOML'
        ],
        context: () => context
      }
    ],
    proposal: () => {
      const writes: ConformWrite[] = []
      if (synchronisePackage && packageSource !== undefined) {
        const content = packageContent(
          packageSource,
          existsSync(join(target, 'tooling', 'depcruise', 'package.json')),
          HOOKS.every((hook) => isSafeRegularFile(join(target, hook))),
          isSafeRegularFile(join(target, 'mise.toml'))
            ? miseBunVersion(readFileSync(join(target, 'mise.toml'), 'utf8'))
            : undefined
        )
        if (content !== undefined && content !== packageSource) writes.push({ path: 'package.json', content })
      }
      if (synchroniseHooks) {
        const hookWrites = [
          { path: PRE_COMMIT_HOOK, normalise: normalisePreCommit },
          { path: COMMIT_MSG_HOOK, normalise: normaliseCommitMessage }
        ] as const
        // A write cannot carry the executable mode Git needs, so CONFORM repairs a committed
        // hook and never creates one; an unsafe or unframed hook is left for the audit to report.
        for (const hook of hookWrites) {
          const path = join(target, hook.path)
          if (!isSafeRegularFile(path)) continue
          const source = readFileSync(path, 'utf8')
          const content = hook.normalise(source)
          if (content !== undefined && content !== source) writes.push({ path: hook.path, content })
        }
        const configPath = join(target, 'commitlint.config.ts')
        if (!existsSync(configPath))
          writes.push({ path: 'commitlint.config.ts', content: COMMITLINT_CONFIGURATION, create: true })
        else if (isSafeRegularFile(configPath)) {
          const source = readFileSync(configPath, 'utf8')
          if (source !== COMMITLINT_CONFIGURATION)
            writes.push({ path: 'commitlint.config.ts', content: COMMITLINT_CONFIGURATION })
        }
      }
      for (const name of scaffold)
        writes.push({
          path: name,
          content:
            name === 'mise.toml'
              ? miseScaffold(packagedBun() ?? HOUSE_BUN)
              : name === 'knip.json'
                ? knipScaffold(target)
                : defaults[name],
          create: true
        })
      if (holdReleaseAge) {
        const path = join(target, 'bunfig.toml')
        if (!existsSync(path)) writes.push({ path: 'bunfig.toml', content: BUNFIG_TOML, create: true })
        else if (isSafeRegularFile(path)) {
          const content = withReleaseAge(readFileSync(path, 'utf8'))
          if (content !== undefined) writes.push({ path: 'bunfig.toml', content })
        }
      }
      if (declareEngineering) {
        const path = join(target, '.ki.toml')
        if (!existsSync(path))
          writes.push({ path: '.ki.toml', content: `[skills.${ENGINEERING_TABLE}]\n`, create: true })
        else {
          const source = readFileSync(path, 'utf8')
          if (!new RegExp(`^\\[skills\\.${ENGINEERING_TABLE}\\]`, 'm').test(source))
            writes.push({
              path: '.ki.toml',
              content: `${source.replace(/\n*$/, '\n\n')}[skills.${ENGINEERING_TABLE}]\n`
            })
        }
      }
      return {
        writes,
        ...(requestedCommands.size ? { commands: [...requestedCommands.values()] } : {})
      }
    }
  }
}
