import { afterEach, expect, test } from 'bun:test'
import { execFileSync } from 'node:child_process'
import { mkdirSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { tempDir } from '#temp-dir'
import type { RubricEmitter, RubricFamily } from '../../shared/rubric.ts'
import {
  BUN_RUNTIME,
  BUNFIG_TOML,
  boundaryEvidence,
  classifyBunRuntime,
  collectPackageScriptSources,
  collectStrictnessEvidence,
  collectTrackedEnvironment,
  collectTrackedEnvironmentFiles,
  collectTrackedMjs,
  DEPS_UPDATE_SCRIPT,
  dependencyFreshnessFindings,
  engineeringCheckExempt,
  findRelativeNodeModulesScriptUses,
  firstUntakenRelease,
  gradeDependencyFreshness,
  inspectBunfig,
  inspectBunfigForRepair,
  inspectCiWorkflow,
  inspectCommitGate,
  inspectDependencyHolds,
  inspectDepsUpdateScript,
  inspectEngineeringCheckRecords,
  inspectGovernedScriptSurface,
  inspectKiPin,
  inspectLintStaged,
  inspectManagedSurfaceExclusions,
  inspectServedUrls,
  inspectStrictnessFlags,
  inspectToolchainActivation,
  inspectTurborepo,
  isEnvironmentExample,
  isRealEnvironmentFile,
  MINIMUM_RELEASE_AGE_SECONDS,
  newestReleasePastWindow,
  nextVersionAfter,
  parseBunOutdated,
  pinnedBunRuntime,
  scriptSurfaceFinding,
  uncoveredEnvironmentProbes,
  withReleaseAge
} from '../contexts/audit-evidence.ts'
import {
  type BunRubricContext,
  createEngineeringSession,
  type EngineeringEvidenceInspector,
  type EngineeringRubricContext,
  type KnipRubricContext,
  type PackageRubricContext,
  type ScriptsRubricContext,
  type TypescriptRubricContext
} from '../contexts/engineering.ts'
import {
  acceptedPrepare,
  COMMITLINT_CONFIGURATION,
  hasCommitMessageBaseline,
  hasPreCommitBaseline,
  legacyPrepares,
  normaliseCommitMessage,
  normalisePreCommit
} from '../contexts/git-hooks.ts'
import catalogue from './index.ts'
import { SCRIPTS } from './scripts.ts'

const temporaryDirectories: string[] = []
const engineeringClaim = [{ script: 'ki:deps:update', skill: 'example/harness:ki-engineering' }] as const
const familyModules = readdirSync(import.meta.dir)
  .filter((file) => file.endsWith('.ts') && file !== 'index.ts' && !file.endsWith('.test.ts'))
  .sort()

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) rmSync(directory, { recursive: true, force: true })
})

test('the structured catalogue preserves the engineering criteria', async () => {
  expect(catalogue.contract).toBe(1)
  expect(catalogue.name).toBe('ki-engineering')
  expect(catalogue.packageScripts).toEqual(['ki:deps:update'])
  expect(catalogue.createSession).toBeFunction()
  expect(catalogue.families.map((family) => family.code)).toEqual([
    'RUBRIC',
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
  ])
  const codes = catalogue.families
    .filter((family) => family.code !== 'RUBRIC')
    .flatMap((family) => family.items.map((item) => item.code))
  expect(codes).toHaveLength(67)
  expect(new Set(codes).size).toBe(codes.length)
  expect(codes[0]).toBe('PKG-1')
  expect(codes).toContain('TEST-7')
  expect(codes).toContain('KNIP-4')
  expect(codes).toContain('GEN-2')
  expect(codes).toContain('DESIGN-1')
  expect(codes).toContain('DESIGN-2')
  expect(codes).toContain('DESIGN-3')
  const boundaries = catalogue.families
    .find((family) => family.code === 'DESIGN')
    ?.items.find((item) => item.code === 'DESIGN-2')
  expect(boundaries?.mechanical?.level).toBe('FAIL')
  expect(boundaries?.mechanical?.remediation.class).toBe('diagnostic')
  expect(boundaries?.judgment).toBeDefined()
  expect(codes).toContain('REVIEW-1')
  expect(codes).toContain('SCR-10')
  expect(codes).toContain('SCR-11')
  expect(codes).toContain('BUN-2')
  expect(codes).toContain('BUN-3')
  expect(codes).toContain('ENV-5')
  expect(codes.at(-1)).toBe('TOML-3')

  const observableCoverage = catalogue.families
    .find((family) => family.code === 'TEST')
    ?.items.find((item) => item.code === 'TEST-7')
  expect(observableCoverage?.mechanical).toBeUndefined()
  expect(observableCoverage?.sources).toEqual(['standard-engineering.md#410-testing-capability-the-repo-ships-tests'])
  expect(observableCoverage?.judgment?.prompt).toContain('nearest supported public boundary')

  const changeAwareReview = catalogue.families
    .find((family) => family.code === 'REVIEW')
    ?.items.find((item) => item.code === 'REVIEW-1')
  expect(changeAwareReview?.judgment?.prompt).toContain('warrant a focused review')
  expect(changeAwareReview?.judgment?.outcomes).toEqual([
    'not warranted',
    'consistent',
    'follow-up:<canonical-work-item-id>'
  ])
})

test('BUN-3 holds bunfig.toml at the 7-day release age', () => {
  expect(inspectBunfig(BUNFIG_TOML)).toEqual({
    level: 'PASS',
    message: 'bunfig.toml sets install.minimumReleaseAge = 604800'
  })
  expect(inspectBunfig(undefined).level).toBe('WARN')
  expect(inspectBunfig('[install]\nminimumReleaseAge = 86400\n').message).toContain('got 86400')
  expect(inspectBunfig('[install]\nminimumReleaseAge = "604800"\n').message).toContain('got "604800"')
  expect(inspectBunfig('minimumReleaseAge = 604800\n').message).toContain('got none')
  expect(inspectBunfig('[install\n').message).toBe('bunfig.toml is not valid TOML')
})

test('BUN-3 accepts the stricter 14-day release age as information, never a warning', () => {
  const strict = '[install]\nminimumReleaseAge = 1209600 # 14 days, in seconds\n'
  expect(inspectBunfig(strict)).toEqual({
    level: 'INFO',
    message: expect.stringContaining('stricter than the standard 604800 (7 days) and accepted')
  })
  expect(inspectBunfigForRepair(strict)).toEqual({
    level: 'INFO',
    message: expect.stringContaining('and accepted; `ki repo conform` updates it')
  })
  // The dotted-key and inline-table forms are rewritten where they stand.
  expect(withReleaseAge('install.minimumReleaseAge = 1209600 # 14 days, in seconds\n')).toBe(
    'install.minimumReleaseAge = 604800 # 7 days, in seconds\n'
  )
  expect(withReleaseAge('install = { minimumReleaseAge = 1209600, exact = true }\n')).toBe(
    'install = { minimumReleaseAge = 604800, exact = true }\n'
  )
  expect(inspectBunfigForRepair('install = { minimumReleaseAge = 1209600 }\n').message).toContain(
    '`ki repo conform` updates it'
  )
  // A form CONFORM cannot rewrite safely names the hand fix instead.
  const twice = 'install = { minimumReleaseAge = 1209600 }\n[other]\nminimumReleaseAge = 1209600\n'
  expect(withReleaseAge(twice)).toBeUndefined()
  expect(inspectBunfigForRepair(twice)).toEqual({
    level: 'INFO',
    message: expect.stringContaining('CONFORM cannot rewrite this file safely, so set 604800 by hand')
  })
  // A CRLF file keeps its line endings, its header comment rewritten with the value.
  const crlf =
    '# Bun configuration for this repo. The release age is the ki-engineering\r\n# adoption window: Bun takes no release younger than 14 days.\r\n[install]\r\nminimumReleaseAge = 1209600 # 14 days, in seconds\r\n'
  expect(withReleaseAge(crlf)).toBe(BUNFIG_TOML.replace(/\n/g, '\r\n'))
  expect(inspectBunfig('[install]\nminimumReleaseAge = 2419200\n').level).toBe('WARN')
  expect(withReleaseAge(strict)).toBe('[install]\nminimumReleaseAge = 604800 # 7 days, in seconds\n')
  // The 14-day scaffold's header comment moves with the value, and the rest of the file stays.
  const scaffold =
    '# Bun configuration for this repo. The release age is the ki-engineering\n# adoption window: Bun takes no release younger than 14 days.\n[install]\nminimumReleaseAge = 1209600 # 14 days, in seconds\n\n[test]\npreload = ["./tests/preload.ts"]\n'
  expect(withReleaseAge(scaffold)).toBe(`${BUNFIG_TOML}\n[test]\npreload = ["./tests/preload.ts"]\n`)
})

test('BUN-3 conform sets the release age and keeps the rest of bunfig.toml', () => {
  expect(withReleaseAge(BUNFIG_TOML)).toBeUndefined()
  expect(withReleaseAge('[install\n')).toBeUndefined()
  expect(withReleaseAge('')).toBe('[install]\nminimumReleaseAge = 604800 # 7 days, in seconds\n')
  expect(withReleaseAge('[test]\ncoverage = true\n')).toBe(
    '[test]\ncoverage = true\n\n[install]\nminimumReleaseAge = 604800 # 7 days, in seconds\n'
  )
  expect(withReleaseAge('# keep\n[install]\nexact = true\n\n[test]\ncoverage = true\n')).toBe(
    '# keep\n[install]\nminimumReleaseAge = 604800 # 7 days, in seconds\nexact = true\n\n[test]\ncoverage = true\n'
  )
  expect(withReleaseAge('[install]\nminimumReleaseAge = 86400\nexact = true\n')).toBe(
    '[install]\nminimumReleaseAge = 604800 # 7 days, in seconds\nexact = true\n'
  )
  for (const source of ['', '[test]\ncoverage = true\n', '[install]\nminimumReleaseAge = 86400\n'])
    expect(inspectBunfig(withReleaseAge(source)).level).toBe('PASS')
})

test('BUN-3 conform leaves a dotted or inline install for a manual fix', () => {
  for (const source of [
    'install.minimumReleaseAge = 86400\n',
    'install.exact = true\n',
    'install = { minimumReleaseAge = 86400 }\n',
    'install = { exact = true }\n'
  ]) {
    expect(withReleaseAge(source)).toBeUndefined()
    expect(inspectBunfigForRepair(source)).toEqual({
      level: 'WARN',
      message: expect.stringContaining('CONFORM cannot rewrite this file safely, so fix it by hand')
    })
  }
  expect(inspectBunfigForRepair('[install]\nminimumReleaseAge = 86400\n').message).not.toContain('by hand')
  expect(inspectBunfigForRepair(BUNFIG_TOML).level).toBe('PASS')
})

test('BUN-3 conform writes a missing bunfig.toml and corrects a wrong one', async () => {
  const family = catalogue.families.find((candidate) => candidate.code === 'BUN') as RubricFamily<
    EngineeringRubricContext,
    BunRubricContext
  >
  const item = family.items.find((candidate) => candidate.code === 'BUN-3')
  expect(item?.mechanical?.remediation.class).toBe('automatic')
  const conform = async (bunfig?: string) => {
    const repository = tempDir('ki-engineering-')
    temporaryDirectories.push(repository)
    writeFileSync(join(repository, 'package.json'), '{"name":"example"}\n')
    if (bunfig !== undefined) writeFileSync(join(repository, 'bunfig.toml'), bunfig)
    const session = await createEngineeringSession(
      { mode: 'conform', repository, userHome: tmpdir(), configuration: {}, packageScriptClaims: [] },
      () => [{ level: 'WARN', code: 'BUN-3', message: 'bunfig.toml missing', subject: 'bunfig.toml' }]
    )
    const context = family.selectContext(session.subjects[1]?.context() as EngineeringRubricContext)
    expect(item?.mechanical?.audit.run(context)[0]?.status).toBe('VIOLATION')
    item?.mechanical?.conform?.run(context)
    return session.proposal().writes.filter((write) => write.path === 'bunfig.toml')
  }
  expect(await conform()).toEqual([{ path: 'bunfig.toml', content: BUNFIG_TOML, create: true }])
  expect(await conform('[install]\nminimumReleaseAge = 86400\n')).toEqual([
    { path: 'bunfig.toml', content: '[install]\nminimumReleaseAge = 604800 # 7 days, in seconds\n' }
  ])
  expect(await conform('[install]\nminimumReleaseAge = 1209600 # 14 days, in seconds\n')).toEqual([
    { path: 'bunfig.toml', content: '[install]\nminimumReleaseAge = 604800 # 7 days, in seconds\n' }
  ])
  expect(await conform(BUNFIG_TOML)).toEqual([])
  expect(await conform('install.minimumReleaseAge = 86400\n')).toEqual([])
  expect(item?.mechanical?.remediation.class === 'automatic' && item.mechanical.conformOn).toEqual(['INFO'])
  expect(await conform('install = { exact = true }\n')).toEqual([])
})

test('BUN-2 finds tracked mjs files without reporting untracked files', async () => {
  const repository = tempDir('ki-engineering-')
  temporaryDirectories.push(repository)
  execFileSync('git', ['init', '--quiet', repository])
  writeFileSync(join(repository, 'script.mjs'), 'export default {}\n')
  writeFileSync(join(repository, 'untracked.mjs'), 'export default {}\n')
  execFileSync('git', ['-C', repository, 'add', '--', 'script.mjs'])

  expect(await collectTrackedMjs(repository)).toEqual({ authored: ['script.mjs'], vendored: [] })
})

test('BUN-2 sets apart tracked mjs files inside a vendored copy its root lock declares', async () => {
  const repository = tempDir('ki-engineering-')
  temporaryDirectories.push(repository)
  execFileSync('git', ['init', '--quiet', repository])
  for (const path of ['packages/demo/tooling', 'packages/demo-extra', 'packages/local', 'nested', 'packages/package'])
    mkdirSync(join(repository, path), { recursive: true })
  const files = {
    'demo-lock.json': '{}\n',
    'nested/local-lock.json': '{}\n',
    'package-lock.json': '{}\n',
    'packages/demo/tooling/sync.mjs': 'export default {}\n',
    'packages/demo-extra/tool.mjs': 'export default {}\n',
    'packages/local/tool.mjs': 'export default {}\n',
    'packages/package/tool.mjs': 'export default {}\n'
  }
  for (const [path, content] of Object.entries(files)) writeFileSync(join(repository, path), content)
  execFileSync('git', ['-C', repository, 'add', '--', ...Object.keys(files)])

  expect(await collectTrackedMjs(repository)).toEqual({
    authored: ['packages/demo-extra/tool.mjs', 'packages/local/tool.mjs', 'packages/package/tool.mjs'],
    vendored: ['packages/demo/tooling/sync.mjs']
  })
})

test('TSC-3 fails each strictness flag a tsconfig sets to false and ignores commented ones', () => {
  expect(inspectStrictnessFlags('tsconfig.json', '{"compilerOptions":{"strict":true,"noUnusedLocals":true}}')).toEqual([
    { level: 'PASS', message: 'tsconfig.json sets no strictness flag to false', subject: 'tsconfig.json' }
  ])
  const loosened = `{
  // "strict": false,
  "compilerOptions": {
    "strictPropertyInitialization": false /* FIXME */,
    "noUnusedLocals": false,
    "noImplicitUseStrict": false,
    "allowJs": false,
    "description": "\\"noImplicitAny\\": false"
  }
}`
  expect(inspectStrictnessFlags('apps/site/tsconfig.build.json', loosened).map((finding) => finding.message)).toEqual([
    'apps/site/tsconfig.build.json sets strictPropertyInitialization: false, loosening TypeScript strictness',
    'apps/site/tsconfig.build.json sets noUnusedLocals: false, loosening TypeScript strictness'
  ])
})

test('TSC-3 audits tracked tsconfig files only and does not apply where none is tracked', async () => {
  const repository = tempDir('ki-engineering-')
  temporaryDirectories.push(repository)
  execFileSync('git', ['init', '--quiet', repository])
  writeFileSync(join(repository, 'package.json'), '{"name":"example"}\n')
  const family = catalogue.families.find((candidate) => candidate.code === 'TSC') as RubricFamily<
    EngineeringRubricContext,
    TypescriptRubricContext
  >
  const item = family.items.find((entry) => entry.code === 'TSC-3')
  expect(item?.judgment).toBeDefined()
  expect(item?.verdict).toBeUndefined()
  const audit = async () => {
    const evidence = await collectStrictnessEvidence(repository)
    const session = await createEngineeringSession(
      { mode: 'audit', repository, userHome: tmpdir(), configuration: {}, packageScriptClaims: [] },
      () => evidence.map((finding) => ({ ...finding, code: 'TSC-3' }))
    )
    const root = session.subjects[1]?.context() as EngineeringRubricContext
    return item?.mechanical?.audit.run(family.selectContext(root)).map((outcome) => outcome.status)
  }

  expect(await audit()).toEqual(['NOT_APPLICABLE'])
  mkdirSync(join(repository, 'apps/site'), { recursive: true })
  writeFileSync(join(repository, 'apps/site/tsconfig.json'), '{"compilerOptions":{"noImplicitAny":false}}\n')
  expect(await audit()).toEqual(['NOT_APPLICABLE'])
  execFileSync('git', ['-C', repository, 'add', '--', 'apps/site/tsconfig.json'])
  expect(await audit()).toEqual(['VIOLATION'])
  writeFileSync(join(repository, 'apps/site/tsconfig.json'), '{"compilerOptions":{"noImplicitAny":true}}\n')
  expect(await audit()).toEqual(['PASS'])
})

test('ENV-5 names real environment files, examples and samples alone excepted', () => {
  for (const path of [
    '.env',
    '.env.local',
    '.env.production',
    'apps/site/.env.development',
    '.env.template',
    '.env.dist'
  ])
    expect(isRealEnvironmentFile(path)).toBe(true)
  for (const path of [
    '.env.example',
    '.env.local.example',
    'apps/site/.env.sample',
    '.envrc',
    'env.ts',
    '.environment'
  ])
    expect(isRealEnvironmentFile(path)).toBe(false)
  for (const path of ['.env.example', 'apps/x/.env.local.example']) expect(isEnvironmentExample(path)).toBe(true)
  for (const path of ['.env', '.env.sample', 'env.example', '.env.example.bak'])
    expect(isEnvironmentExample(path)).toBe(false)
})

test('ENV-5 finds tracked real environment files at any depth without reporting untracked ones', async () => {
  const repository = tempDir('ki-engineering-')
  temporaryDirectories.push(repository)
  execFileSync('git', ['init', '--quiet', repository])
  mkdirSync(join(repository, 'apps', 'site'), { recursive: true })
  for (const file of ['.env.example', 'apps/site/.env.production', '.env', '.envrc', 'untracked/.env'])
    mkdirSync(dirname(join(repository, file)), { recursive: true })
  for (const file of ['.env.example', 'apps/site/.env.production', '.env', '.envrc', 'untracked/.env'])
    writeFileSync(join(repository, file), 'KEY=value\n')
  execFileSync('git', ['-C', repository, 'add', '--', '.env.example', 'apps/site/.env.production', '.env', '.envrc'])

  expect(await collectTrackedEnvironmentFiles(repository)).toEqual(['.env', 'apps/site/.env.production'])
  expect(await collectTrackedEnvironment(repository)).toEqual({
    real: ['.env', 'apps/site/.env.production'],
    examples: ['.env.example']
  })
  expect(await collectTrackedEnvironmentFiles(join(repository, 'missing'))).toBeUndefined()
})

test('ENV-5 asks the root .gitignore, not another excludes file, to cover .env and .env.local', async () => {
  const repository = tempDir('ki-engineering-')
  temporaryDirectories.push(repository)
  execFileSync('git', ['init', '--quiet', repository])
  expect(await uncoveredEnvironmentProbes(repository)).toEqual(['.env', '.env.local'])
  writeFileSync(join(repository, '.git', 'info', 'exclude'), '.env*\n')
  writeFileSync(join(repository, '.gitignore'), '.env.local\n')
  expect(await uncoveredEnvironmentProbes(repository)).toEqual(['.env'])
  writeFileSync(join(repository, '.gitignore'), '.env\n.env.*\n!.env.local\n')
  expect(await uncoveredEnvironmentProbes(repository)).toEqual(['.env.local'])
  writeFileSync(join(repository, '.gitignore'), '.env*\n!.env*.example\n')
  expect(await uncoveredEnvironmentProbes(repository)).toEqual([])
})

test('SCR-10 finds relative node_modules execution in root and safe workspace scripts only', () => {
  const repository = tempDir('ki-engineering-')
  const outside = tempDir('ki-engineering-external-')
  temporaryDirectories.push(repository, outside)
  mkdirSync(join(repository, 'apps/site'), { recursive: true })
  writeFileSync(
    join(repository, 'apps/site/package.json'),
    `${JSON.stringify({
      scripts: {
        build: 'node ./node_modules/typescript/bin/tsc',
        resolver: 'node --eval "createRequire(import.meta.url).resolve(\'typescript\')"'
      }
    })}\n`
  )
  writeFileSync(join(repository, 'eleventy.config.ts'), "const path = '../node_modules/tool/index.js'\n")
  writeFileSync(join(outside, 'package.json'), '{"scripts":{"build":"bun ../node_modules/hidden/bin.js"}}\n')
  symlinkSync(outside, join(repository, 'apps/escape'), 'dir')

  const sources = collectPackageScriptSources(
    repository,
    {
      scripts: {
        build: 'bun ../../node_modules/@11ty/eleventy/cmd.cjs',
        clean: 'rm -rf dist node_modules',
        packageBinary: 'bunx --bun @11ty/eleventy',
        malformed: 42
      }
    },
    ['apps/site', 'apps/escape', '../outside']
  )

  expect(sources.map((source) => source.packagePath)).toEqual(['.', 'apps/site'])
  expect(findRelativeNodeModulesScriptUses(sources)).toEqual([
    {
      packagePath: '.',
      manifestPath: 'package.json',
      scriptName: 'build',
      fragment: '../../node_modules/@11ty/eleventy/cmd.cjs'
    },
    {
      packagePath: 'apps/site',
      manifestPath: 'apps/site/package.json',
      scriptName: 'build',
      fragment: './node_modules/typescript/bin/tsc'
    }
  ])
})

test('engineering check records accept only known mechanical boolean entries', () => {
  expect(
    inspectEngineeringCheckRecords(
      '[skills.ki-engineering]\n\n[skills.ki-engineering.checks]\nBUILD-2 = false # temporary exception record\nTURBO-1 = false # evidenced task-graph exception\n'
    )
  ).toEqual([
    { level: 'PASS', message: 'engineering check record BUILD-2 = false (diagnostic only)' },
    { level: 'PASS', message: 'engineering check record TURBO-1 = false (diagnostic only)' }
  ])
  expect(
    inspectEngineeringCheckRecords(
      '[skills.ki-engineering.checks]\nDESIGN-1 = false\nBUILD-2 = "false"\nUNKNOWN-1 = true\n'
    )
  ).toEqual([
    { level: 'WARN', message: 'unknown engineering check record: DESIGN-1' },
    {
      level: 'WARN',
      message: `engineering check record BUILD-2 must be boolean, got ${JSON.stringify('"false"')}`
    },
    { level: 'WARN', message: 'unknown engineering check record: UNKNOWN-1' }
  ])
})

test('DESIGN-2 = false exempts the boundary checker without cruising, and nothing else does', async () => {
  const exempt = '[skills.ki-engineering]\n\n[skills.ki-engineering.checks]\nDESIGN-2 = false # flat package, reason\n'
  expect(engineeringCheckExempt(exempt, 'DESIGN-2')).toBe(true)
  expect(engineeringCheckExempt(exempt.replace('false', 'true'), 'DESIGN-2')).toBe(false)
  expect(engineeringCheckExempt(exempt.replace('DESIGN-2', 'BUILD-2'), 'DESIGN-2')).toBe(false)
  expect(engineeringCheckExempt('[skills.ki-engineering]\n', 'DESIGN-2')).toBe(false)
  expect(inspectEngineeringCheckRecords(exempt)).toEqual([
    { level: 'PASS', message: 'engineering check record DESIGN-2 = false (exempts the boundary checker)' }
  ])
  let cruises = 0
  const inspect = async () => {
    cruises += 1
    return [{ code: 'DESIGN-2', level: 'FAIL' as const, message: 'graph is empty' }]
  }
  const [exempted] = await boundaryEvidence('/repo', exempt, undefined, inspect)
  expect(exempted?.level).toBe('NOT_APPLICABLE')
  expect(cruises).toBe(0)
  const [audited] = await boundaryEvidence('/repo', '[skills.ki-engineering]\n', undefined, inspect)
  expect(audited?.level).toBe('FAIL')
  expect(cruises).toBe(1)
})

test('served_urls declares root-anchored URL prefixes with a reason, and malformed entries are reported', () => {
  const table = (body: string) => `[skills.ki-engineering]\n\n[skills.ki-engineering.served_urls]\n${body}`
  expect(inspectServedUrls(table('"/assets/" = "Eleventy copies the Stoa engine here"\n"/a.b/c/" = "x"\n'))).toEqual({
    prefixes: ['/assets/', '/a.b/c/'],
    messages: []
  })
  expect(inspectServedUrls('[skills.ki-engineering]\n')).toEqual({ prefixes: [], messages: [] })
  const bad = inspectServedUrls(
    table('"assets/" = "r"\n"/assets" = "r"\n"/^a/" = "r"\n"/../" = "r"\n"/" = "r"\n"/ok/" = ""\n"/fine/" = "r"\n')
  )
  expect(bad.prefixes).toEqual(['/fine/'])
  expect(bad.messages).toHaveLength(6)
  expect(inspectServedUrls('[skills.ki-engineering]\nserved_urls = ["/assets/"]\n').messages).toHaveLength(1)
})

test('boundaryEvidence passes the declared served-URL prefixes to the cruise', async () => {
  let seen: readonly string[] = []
  const inspect = async (_repo: string, _emit?: RubricEmitter, _run?: unknown, served: readonly string[] = []) => {
    seen = served
    return []
  }
  await boundaryEvidence(
    '/repo',
    '[skills.ki-engineering]\n[skills.ki-engineering.served_urls]\n"/assets/" = "r"\n',
    undefined,
    inspect
  )
  expect(seen).toEqual(['/assets/'])
})

test('CI-2 requires a separate test step only when the audit does not run the tests itself', () => {
  const ci = (...steps: string[]): string =>
    [
      'jobs:',
      '  verify:',
      '    steps:',
      '      - uses: jdx/mise-action@v4',
      ...steps.map((step) => `      - run: ${step}`)
    ].join('\n')
  const ci2 = (findings: ReturnType<typeof inspectCiWorkflow>) =>
    findings.filter((entry) => entry.code === 'CI-2').map((entry) => [entry.level, entry.message])
  const scripts = { test: 'vitest run', 'test:coverage': 'vitest run --coverage' }

  // The audit runs `bun run test:coverage` (TEST-5): audit alone is the complete gate.
  const minimal = inspectCiWorkflow({ ci: ci('ki repo audit --repo .'), scripts, auditRunsTests: true })
  expect(minimal.every((entry) => entry.level === 'PASS')).toBe(true)
  expect(ci2(minimal).map(([, message]) => message)).toContainEqual(
    expect.stringContaining('needs no separate test step')
  )

  // A repeated test or coverage step is redundant work, reported as a warning only.
  const repeated = inspectCiWorkflow({
    ci: ci('ki repo audit --repo .', 'bun run test', 'bun run test:coverage'),
    scripts,
    auditRunsTests: true
  })
  const warning = ci2(repeated).find(([level]) => level === 'WARN')
  expect(warning?.[1]).toContain('"bun run test", "bun run test:coverage"')
  expect(repeated.some((entry) => entry.level === 'FAIL')).toBe(false)

  // Tests the audit does not run still need `bun run test`, after the audit.
  const missing = inspectCiWorkflow({ ci: ci('ki repo audit --repo .'), scripts, auditRunsTests: false })
  expect(ci2(missing)).toContainEqual(['FAIL', expect.stringContaining('tests the audit does not run')])
  const ordered = inspectCiWorkflow({
    ci: ci('ki repo audit --repo .', 'bun run test'),
    scripts: { test: 'bun test' },
    auditRunsTests: false
  })
  expect(ordered.every((entry) => entry.level === 'PASS')).toBe(true)
  const reversed = inspectCiWorkflow({
    ci: ci('bun run test', 'ki repo audit --repo .'),
    scripts: { test: 'bun test' },
    auditRunsTests: false
  })
  expect(ci2(reversed)).toContainEqual(['FAIL', 'ci.yml must run "ki repo audit --repo ." before "bun run test"'])

  // No test script: nothing further is required.
  expect(
    inspectCiWorkflow({ ci: ci('ki repo audit --repo .'), scripts: {}, auditRunsTests: false }).map((e) => e.level)
  ).toEqual(['PASS', 'PASS'])
})

test('CI-1 and CI-2 report toolchain, missing-gate, and retired-alias drift', () => {
  const findings = inspectCiWorkflow({
    ci: 'steps:\n  - uses: actions/setup-bun@v2\n    with:\n      bun-version: 1.2.0\n  - run: bun run ki:audit\n',
    scripts: {},
    auditRunsTests: false
  })
  expect(findings.map((entry) => [entry.level, entry.code])).toEqual([
    ['FAIL', 'CI-1'],
    ['FAIL', 'CI-1'],
    ['FAIL', 'CI-2'],
    ['FAIL', 'CI-2']
  ])
  expect(findings[1]?.message).toContain('bun-version')
  expect(findings[3]?.message).toContain('retired package-script alias')
  expect(findings.every((entry) => entry.subject === '.github/workflows/ci.yml')).toBe(true)
})

test('CI-1 warns until the released ki pin lives in .github/ki-version and CI reads it', () => {
  const levels = (findings: ReturnType<typeof inspectKiPin>) =>
    findings.map((entry) => [entry.level, entry.subject, entry.message])
  const reading = 'run: KI_VERSION=$(tr -d "[:space:]" < .github/ki-version)\n'

  // A CI with no released ki is outside this evidence.
  expect(inspectKiPin({ ci: 'run: ki repo audit --repo .\n', pin: undefined })).toEqual([])

  // An inline workflow pin needs a workflow edit for every release.
  expect(levels(inspectKiPin({ ci: 'env:\n  KI_VERSION: v0.9.0\n', pin: undefined }))).toEqual([
    ['WARN', '.github/workflows/ci.yml', expect.stringContaining('pins KI_VERSION inline')]
  ])

  // The adopted shape: CI reads the pin file, which the post-release script moves locally.
  expect(levels(inspectKiPin({ ci: reading, pin: 'v0.9.0\n' }))).toEqual([
    ['PASS', '.github/ki-version', expect.stringContaining('holds the release tag')]
  ])

  // A pin file nobody reads, or that holds no exact tag, is drift.
  expect(levels(inspectKiPin({ ci: 'run: ki --version\n', pin: 'v0.9.0' }))).toEqual([
    ['WARN', '.github/workflows/ci.yml', expect.stringContaining('does not read .github/ki-version')]
  ])
  expect(levels(inspectKiPin({ ci: reading, pin: 'latest\n' }))).toEqual([
    ['WARN', '.github/ki-version', expect.stringContaining('exact v-prefixed release tag')]
  ])
})

test('CI-1 warns, without failing, when CI acquires KI from a source checkout', () => {
  const warnings = (ci: string) =>
    inspectCiWorkflow({ ci: `- uses: jdx/mise-action@v4\n${ci}`, scripts: {}, auditRunsTests: false })
      .filter((entry) => entry.code === 'CI-1' && entry.level !== 'PASS')
      .map((entry) => [entry.level, entry.message])
  expect(
    warnings(
      '- run: |\n    git clone --depth 1 https://github.com/knowledgeislands/tools-ki.git "$RUNNER_TEMP/src"\n    bash "$RUNNER_TEMP/src/install.sh" --link\n'
    )
  ).toEqual([['WARN', expect.stringContaining('clones tools-ki and links a KI source checkout')]])
  // The CLI's own repository links the checkout it builds.
  expect(warnings('- run: bash ./install.sh --link\n')).toEqual([])
  expect(warnings('- run: curl -fsSL "$KI_INSTALLER" | bash\n')).toEqual([])
})

test('TURBO warns for absent, partial, malformed, and incomplete workspace task graphs', () => {
  const workspace = {
    packagePath: 'apps/site',
    manifestPath: 'apps/site/package.json',
    name: '@example/site',
    scripts: { build: 'eleventy', deploy: 'wrangler deploy' }
  }
  const absent = inspectTurborepo({
    workspaces: ['apps/site'],
    packageSources: [workspace],
    turboSource: '',
    turboExists: false,
    gitignore: '',
    rootDependencies: {}
  })
  expect(absent.find((entry) => entry.code === 'TURBO-1')?.level).toBe('WARN')

  const malformed = inspectTurborepo({
    workspaces: ['apps/site'],
    packageSources: [workspace],
    turboSource: '{not-json',
    turboExists: true,
    gitignore: '.turbo/\n',
    rootDependencies: {}
  })
  expect(malformed.find((entry) => entry.code === 'TURBO-1')?.message).toContain('not parseable')

  const partial = inspectTurborepo({
    workspaces: ['apps/site'],
    packageSources: [workspace],
    turboSource: '{"tasks":{"build":{"inputs":["src/**"]}}}',
    turboExists: true,
    gitignore: '',
    rootDependencies: { '@example/site': 'workspace:*' }
  })
  expect(partial.find((entry) => entry.code === 'TURBO-2')?.message).toContain('typecheck')
  expect(partial.find((entry) => entry.code === 'TURBO-3')?.message).toContain('$TURBO_DEFAULT$')
})

test('TURBO accepts a commented task graph and glob-expanded workspace evidence', () => {
  const evidence = inspectTurborepo({
    workspaces: ['apps/site'],
    packageSources: [
      {
        packagePath: '.',
        manifestPath: 'package.json',
        scripts: {
          build: 'turbo run build',
          typecheck: 'turbo run typecheck',
          test: 'turbo run test'
        }
      },
      {
        packagePath: 'apps/site',
        manifestPath: 'apps/site/package.json',
        name: '@example/site',
        scripts: { build: 'eleventy', typecheck: 'tsc --noEmit', test: 'vitest run', deploy: 'wrangler deploy' }
      }
    ],
    turboSource:
      '{\n// explicit local-only cache\n"remoteCache":{"enabled":false},"tasks":{"build":{"inputs":["$TURBO_DEFAULT$"]},"typecheck":{},"test":{}}}',
    turboExists: true,
    gitignore: '.turbo/\n',
    rootDependencies: {}
  })
  expect(evidence.map((entry) => entry.level)).toEqual(['PASS', 'PASS', 'PASS'])
})

test('TURBO-2 expects a build only from a workspace that emits something', () => {
  const root = {
    packagePath: '.',
    manifestPath: 'package.json',
    scripts: { build: 'turbo run build', typecheck: 'turbo run typecheck', test: 'turbo run test' }
  }
  const turboSource =
    '{"remoteCache":{"enabled":false},"tasks":{"build":{"inputs":["$TURBO_DEFAULT$"]},"typecheck":{},"test":{}}}'
  const consumedAsSource = inspectTurborepo({
    workspaces: ['packages/view-common'],
    packageSources: [
      root,
      {
        packagePath: 'packages/view-common',
        manifestPath: 'packages/view-common/package.json',
        name: '@example/view-common',
        scripts: { typecheck: 'tsc --noEmit', test: 'bun test tests' },
        entryPoints: ['./src/eleventy.ts', './bin/refresh.js', './base.json']
      }
    ],
    turboSource,
    turboExists: true,
    gitignore: '.turbo/\n',
    rootDependencies: {}
  })
  expect(consumedAsSource.find((entry) => entry.code === 'TURBO-2')).toEqual({
    level: 'PASS',
    code: 'TURBO-2',
    message: 'workspace scripts and configured tasks correspond',
    subject: 'turbo.json'
  })

  const emitted = inspectTurborepo({
    workspaces: ['packages/library'],
    packageSources: [
      root,
      {
        packagePath: 'packages/library',
        manifestPath: 'packages/library/package.json',
        name: '@example/library',
        scripts: { typecheck: 'tsc --noEmit', test: 'bun test tests' },
        entryPoints: ['./dist/index.js', './dist/index.d.ts']
      }
    ],
    turboSource,
    turboExists: true,
    gitignore: '.turbo/\n',
    rootDependencies: {}
  })
  expect(emitted.find((entry) => entry.code === 'TURBO-2')?.message).toContain('packages/library:build')
})

test('TURBO-2 accepts a transit task that only relays dependsOn, but not a scriptless task doing more', () => {
  const evidence = (transit: unknown) =>
    inspectTurborepo({
      workspaces: ['packages/model'],
      packageSources: [
        {
          packagePath: '.',
          manifestPath: 'package.json',
          scripts: { typecheck: 'turbo run typecheck', test: 'turbo run test' }
        },
        {
          packagePath: 'packages/model',
          manifestPath: 'packages/model/package.json',
          name: '@example/model',
          scripts: { typecheck: 'tsc --noEmit', test: 'vitest run' },
          entryPoints: ['./src/index.ts']
        }
      ],
      turboSource: JSON.stringify({
        remoteCache: { enabled: false },
        tasks: { transit, typecheck: { dependsOn: ['transit'] }, test: { dependsOn: ['transit'] } }
      }),
      turboExists: true,
      gitignore: '.turbo/\n',
      rootDependencies: {}
    }).find((entry) => entry.code === 'TURBO-2')
  expect(evidence({ dependsOn: ['^transit'] })?.level).toBe('PASS')
  expect(evidence({ dependsOn: ['^transit'], outputs: ['dist/**'] })?.message).toContain(
    'configured task(s) have no package script: transit'
  )
  expect(evidence({ dependsOn: [] })?.level).toBe('WARN')
})

test('GEN-1 explains Knip configuration hints and reports tool-specific exclusion gaps', () => {
  const absentKnip = inspectManagedSurfaceExclusions({
    activeLabels: ['src/generated/'],
    biome: '{"files":{"includes":["!src/generated/**"]}}',
    knip: '{"ignore":[]}',
    markdown: 'exclude = ["src/generated/**"]'
  })
  expect(absentKnip[0]?.message).toContain('knip.json missing src/generated/')
  expect(absentKnip[0]?.message).toContain('hint is expected and must not override the cross-tool GEN-1 contract')

  const partial = inspectManagedSurfaceExclusions({
    activeLabels: ['src/generated/', '.agents/skills/'],
    biome: '{"files":{"includes":["!src/generated/**"]}}',
    knip: '{"ignore":["src/generated/**",".agents/skills/**"]}',
    markdown: 'exclude = ["src/generated/**"]'
  })
  expect(partial[0]?.message).toContain('biome.json missing .agents/skills/')
  expect(partial[0]?.message).toContain('.rumdl.toml missing .agents/skills/')

  const compliant = inspectManagedSurfaceExclusions({
    activeLabels: ['src/generated/'],
    biome: '{"files":{"includes":["!src/generated/**"]}}',
    knip: '{"ignore":["src/generated/**"]}',
    markdown: 'exclude = ["src/generated/**"]'
  })
  expect(compliant).toEqual([
    { level: 'PASS', code: 'GEN-1', message: 'managed surfaces excluded consistently: src/generated/' }
  ])

  const gen1 = catalogue.families.find((family) => family.code === 'GEN')?.items[0]
  const remediation = gen1?.mechanical?.remediation
  expect(remediation?.class).toBe('diagnostic')
  if (remediation?.class !== 'diagnostic') throw new Error('GEN-1 must retain diagnostic-only remediation')
  expect(remediation.guidance).toContain('unused configuration hints')
})

test('exact external script exclusions satisfy the naming and claim boundaries', () => {
  const scripts = { 'ki:deps:update': DEPS_UPDATE_SCRIPT, 'vendor:generate': 'vendor generate' }
  for (const configuration of [
    '[skills.ki-engineering]\nscript_exclusions = ["vendor:generate"]\n',
    '[skills."example/harness:ki-engineering"]\nscript_exclusions = ["vendor:generate"]\n'
  ]) {
    expect(inspectGovernedScriptSurface(configuration, scripts, engineeringClaim)).toEqual({
      namingOffenders: [],
      claimProblems: []
    })
  }
})

test('repository-owned self scripts and the closed bare lifecycle set need no exclusions', () => {
  const scripts = {
    build: 'build',
    prepare: 'husky',
    test: 'bun test',
    'test:coverage': 'bun test --coverage',
    'test:watch': 'bun test --watch',
    clean: 'rm -rf node_modules',
    'ki:deps:update': DEPS_UPDATE_SCRIPT,
    'self:cf:build': 'build for cloudflare',
    'self:typecheck': 'tsc --noEmit'
  }

  expect(inspectGovernedScriptSurface('[skills.ki-engineering]\n', scripts, engineeringClaim)).toEqual({
    namingOffenders: [],
    claimProblems: []
  })
})

test('self ownership requires a non-empty suffix and cannot be redundantly excluded', () => {
  expect(
    inspectGovernedScriptSurface(
      '[skills.ki-engineering]\n',
      { 'ki:deps:update': DEPS_UPDATE_SCRIPT, 'self:': 'invalid' },
      engineeringClaim
    )
  ).toEqual({
    namingOffenders: ['self:'],
    claimProblems: ['unsupported or unclaimed script key(s): self:']
  })

  expect(
    inspectGovernedScriptSurface(
      '[skills.ki-engineering]\nscript_exclusions = ["self:vendor:clone"]\n',
      { 'ki:deps:update': DEPS_UPDATE_SCRIPT, 'self:vendor:clone': 'vendor clone' },
      engineeringClaim
    )
  ).toEqual({
    namingOffenders: [],
    claimProblems: ['script exclusion overlaps repository-owned self: namespace: self:vendor:clone']
  })
})

test('unclaimed ki scripts cannot use exclusions as a capability claim', () => {
  expect(
    inspectGovernedScriptSurface(
      '[skills.ki-engineering]\nscript_exclusions = ["ki:local:run"]\n',
      { 'ki:deps:update': DEPS_UPDATE_SCRIPT, 'ki:local:run': 'run local task' },
      engineeringClaim
    )
  ).toEqual({
    namingOffenders: [],
    claimProblems: ['script exclusion overlaps capability-owned ki: namespace: ki:local:run']
  })
})

test('script exclusions reject invalid, stale, duplicate, patterned, and owned entries', () => {
  const scripts = {
    'ki:deps:update': DEPS_UPDATE_SCRIPT,
    'ki:harness:eval': 'bun evals/harness.ts',
    'vendor:generate': 'vendor generate'
  }
  const configuration = `[skills.ki-engineering]
script_exclusions = ["", "vendor:*", "missing", "vendor:generate", "vendor:generate", "ki:harness:eval", 7]

[skills.ki-repo-backpack]
`
  expect(
    inspectGovernedScriptSurface(configuration, scripts, [
      ...engineeringClaim,
      { script: 'ki:harness:eval', skill: 'example/harness:ki-repo-backpack' }
    ])
  ).toEqual({
    namingOffenders: [],
    claimProblems: [
      'script_exclusions entries must be non-empty strings',
      'script exclusion "vendor:*" must be exact, not a pattern',
      'stale script exclusion names no existing script: missing',
      'duplicate script exclusion: vendor:generate',
      'script exclusion overlaps declared owner example/harness:ki-repo-backpack: ki:harness:eval',
      'script_exclusions entries must be non-empty strings'
    ]
  })
})

test('script_exclusions must be an array and cannot hide an ordinary unexcluded script', () => {
  expect(
    inspectGovernedScriptSurface(
      '[skills.ki-engineering]\nscript_exclusions = "vendor:generate"\n',
      {
        'ki:deps:update': DEPS_UPDATE_SCRIPT,
        'vendor:generate': 'vendor generate'
      },
      engineeringClaim
    )
  ).toEqual({
    namingOffenders: ['vendor:generate'],
    claimProblems: [
      'unsupported or unclaimed script key(s): vendor:generate',
      'script_exclusions must be an array of exact script names'
    ]
  })
})

test('package script claims authorize exact identities without prefix inference', () => {
  const scripts = {
    'ki:deps:update': DEPS_UPDATE_SCRIPT,
    'ki:custom:run': 'bun run custom'
  }
  expect(
    inspectGovernedScriptSurface('[skills.ki-engineering]\n', scripts, [
      ...engineeringClaim,
      { script: 'ki:custom:run', skill: 'example/harness:ki-custom' }
    ])
  ).toEqual({ namingOffenders: [], claimProblems: [] })
  expect(inspectGovernedScriptSurface('[skills.ki-engineering]\n', scripts, engineeringClaim).claimProblems).toContain(
    'unsupported or unclaimed script key(s): ki:custom:run'
  )
})

test('each family module exports one complete family', async () => {
  for (const file of familyModules) {
    const module = (await import(`./${file}`)) as Record<string, unknown>
    expect(Object.keys(module)).toHaveLength(1)
    const family = Object.values(module)[0] as { code?: unknown; items?: unknown }
    expect(typeof family.code).toBe('string')
    expect(Array.isArray(family.items)).toBe(true)
  }
})

test('the session keeps stable focused context and coalesces package drafts', async () => {
  const repository = tempDir('ki-engineering-')
  temporaryDirectories.push(repository)
  writeFileSync(
    join(repository, 'package.json'),
    '{"name":"example","scripts":{"ki:all":"ki repo audit","ki:engineering:check":"ki repo audit --skill ki-engineering","ki:authoring:fix":"ki repo conform --skill ki-authoring","ki:harness:eval":"bun evals/harness.ts"}}\n'
  )
  const session = await createEngineeringSession(
    { mode: 'conform', repository, userHome: tmpdir(), configuration: {}, packageScriptClaims: [] },
    () => [
      { level: 'FAIL', code: 'PKG-1', message: 'type missing', subject: 'package.json' },
      { level: 'FAIL', code: 'PKG-2', message: 'package manager missing', subject: 'package.json' }
    ]
  )
  const root = session.subjects[1]?.context()
  expect(session.subjects[1]?.context()).toBe(root)

  const family = catalogue.families.find((candidate) => candidate.code === 'PKG') as RubricFamily<
    EngineeringRubricContext,
    PackageRubricContext
  >
  const context = family.selectContext(root as EngineeringRubricContext)
  expect(family.items[0]?.mechanical?.audit.run(context)[0]?.status).toBe('VIOLATION')
  family.items[0]?.mechanical?.conform?.run(context)
  family.items[1]?.mechanical?.conform?.run(context)

  const writes = session.proposal().writes
  expect(writes).toHaveLength(1)
  expect(writes[0]?.path).toBe('package.json')
  expect(writes[0]?.content).not.toContain('ki repo audit')
  expect(writes[0]?.content).not.toContain('ki repo conform')
  expect(JSON.parse(writes[0]?.content ?? '{}').scripts['ki:harness:eval']).toBe('bun evals/harness.ts')
  expect(JSON.parse(writes[0]?.content ?? '{}').type).toBe('module')
})

test('SCR-2 proposes removal for any whole-repository or focused native governance wrapper', async () => {
  const repository = tempDir('ki-engineering-')
  temporaryDirectories.push(repository)
  writeFileSync(
    join(repository, 'package.json'),
    '{"scripts":{"ki:all":"ki repo audit","ki:deps:update":"bun update --latest","ki:engineering:check":"ki repo audit --skill ki-engineering","ki:authoring:fix":"ki repo conform --skill ki-authoring","ki:harness:eval":"bun evals/harness.ts"}}\n'
  )
  const session = await createEngineeringSession(
    { mode: 'conform', repository, userHome: tmpdir(), configuration: {}, packageScriptClaims: [] },
    () => [{ level: 'FAIL', code: 'SCR-2', message: 'native governance wrappers present', subject: 'package.json' }]
  )
  const root = session.subjects[1]?.context() as EngineeringRubricContext
  const family = catalogue.families.find((candidate) => candidate.code === 'SCR') as RubricFamily<
    EngineeringRubricContext,
    ScriptsRubricContext
  >
  family.items.find((candidate) => candidate.code === 'SCR-2')?.mechanical?.conform?.run(family.selectContext(root))

  const scripts = JSON.parse(session.proposal().writes[0]?.content ?? '{}').scripts
  expect(scripts).toEqual({
    'ki:deps:update': DEPS_UPDATE_SCRIPT,
    'ki:harness:eval': 'bun evals/harness.ts',
    clean: 'rm -rf dist node_modules',
    prepare: 'git config core.hooksPath .githooks'
  })
})

test('SCR-3 conform writes the recursive update and keeps an existing Bun pin for its mise.toml pair', async () => {
  const conformed = async (packageJson: Record<string, unknown>): Promise<Record<string, unknown>> => {
    const repository = tempDir('ki-engineering-')
    temporaryDirectories.push(repository)
    writeFileSync(join(repository, 'package.json'), `${JSON.stringify(packageJson)}\n`)
    const session = await createEngineeringSession(
      { mode: 'conform', repository, userHome: tmpdir(), configuration: {}, packageScriptClaims: [] },
      () => [{ level: 'WARN', code: 'SCR-3', message: 'root-only ki:deps:update', subject: 'package.json' }]
    )
    const root = session.subjects[1]?.context() as EngineeringRubricContext
    const family = catalogue.families.find((candidate) => candidate.code === 'SCR') as RubricFamily<
      EngineeringRubricContext,
      ScriptsRubricContext
    >
    family.items.find((candidate) => candidate.code === 'SCR-3')?.mechanical?.conform?.run(family.selectContext(root))
    return JSON.parse(session.proposal().writes[0]?.content ?? '{}')
  }
  const pinned = await conformed({ packageManager: 'bun@1.4.2', scripts: { 'ki:deps:update': 'bun update --latest' } })
  expect((pinned.scripts as Record<string, string>)['ki:deps:update']).toBe(DEPS_UPDATE_SCRIPT)
  expect(pinned.packageManager).toBe('bun@1.4.2')
  expect((await conformed({ packageManager: 'npm@10.0.0' })).packageManager).toBe('bun@1.5.0')
  expect((await conformed({})).packageManager).toBe('bun@1.5.0')
})

test('conform keeps the MISE-2 pair together whichever half already names the Bun pin', async () => {
  const proposal = async (files: Record<string, string>, code: string, family: string) => {
    const repository = tempDir('ki-engineering-')
    temporaryDirectories.push(repository)
    for (const [name, content] of Object.entries(files)) writeFileSync(join(repository, name), content)
    const session = await createEngineeringSession(
      { mode: 'conform', repository, userHome: tmpdir(), configuration: {}, packageScriptClaims: [] },
      () => [{ level: 'FAIL', code, message: 'drift', subject: 'package.json' }]
    )
    const root = session.subjects[1]?.context() as EngineeringRubricContext
    const selected = catalogue.families.find((candidate) => candidate.code === family) as RubricFamily<
      EngineeringRubricContext,
      unknown
    >
    selected.items.find((candidate) => candidate.code === code)?.mechanical?.conform?.run(selected.selectContext(root))
    return session.proposal().writes
  }
  // package.json pins 1.4.3 and mise.toml is missing: the scaffold pins the same release.
  const scaffolded = await proposal({ 'package.json': '{"packageManager":"bun@1.4.3"}\n' }, 'MISE-1', 'MISE')
  expect(scaffolded.find((write) => write.path === 'mise.toml')?.content).toBe('[tools]\nnode = "22"\nbun = "1.4.3"\n')
  // Neither half names a pin: the scaffold takes the house pin.
  expect((await proposal({ 'package.json': '{}\n' }, 'MISE-1', 'MISE'))[0]?.content).toContain('bun = "1.5.0"')
  // mise.toml pins 1.4.3 and packageManager is missing: package.json takes the same release.
  const packaged = await proposal(
    { 'package.json': '{}\n', 'mise.toml': '[tools]\nnode = "22"\nbun = "1.4.3"\n' },
    'SCR-3',
    'SCR'
  )
  expect(JSON.parse(packaged.find((write) => write.path === 'package.json')?.content ?? '{}').packageManager).toBe(
    'bun@1.4.3'
  )
})

test('a failing SCR-3 carries the ki:deps:update warning instead of dropping it', () => {
  expect(scriptSurfaceFinding(['unsupported or unclaimed script key(s): ki:x'], 'bun update --latest')).toEqual({
    level: 'FAIL',
    message:
      'unsupported or unclaimed script key(s): ki:x — every ki: script must be owned by a declared capability; also ki:deps:update should be the canonical hold-aware command (standard-engineering.md §4.5): "bun update --latest" updates the root package.json only and leaves workspace packages behind'
  })
  expect(scriptSurfaceFinding(['missing required ki:deps:update'], undefined).message).not.toContain('also')
  expect(scriptSurfaceFinding([], 'bun update --latest').level).toBe('WARN')
  expect(scriptSurfaceFinding([], DEPS_UPDATE_SCRIPT).level).toBe('PASS')
})

// The refusal frame every committed hook opens with; content follows the PATH step.
const FRAME = `#!/bin/sh
root="$(git rev-parse --show-toplevel)" || exit 1
if [ ! -x "$root/node_modules/.bin/lint-staged" ]; then
  echo "pre-commit: the toolchain is not installed; run bun install, then commit again." >&2
  echo "pre-commit: do not bypass with --no-verify; a gate that cannot run is unknown, not a pass." >&2
  exit 1
fi
PATH="$root/node_modules/.bin:$PATH"
export PATH
`

const PRE_COMMIT = `${FRAME}lint-staged --no-stash || exit 1\nsyncpack format --check || exit 1\n`
const COMMIT_MSG = `${FRAME}commitlint --edit "$1" || exit 1\n`

const writeHooks = (repository: string, hooks: Readonly<Record<string, string>>): void => {
  for (const [name, source] of Object.entries(hooks)) {
    mkdirSync(dirname(join(repository, name)), { recursive: true })
    writeFileSync(join(repository, name), source)
  }
}

test('SCR-5 conform binds the committed hooks and keeps the boundary install where its install root exists', async () => {
  const repository = tempDir('ki-engineering-')
  temporaryDirectories.push(repository)
  mkdirSync(join(repository, 'tooling', 'depcruise'), { recursive: true })
  writeFileSync(join(repository, 'tooling', 'depcruise', 'package.json'), '{"private":true}\n')
  writeFileSync(join(repository, 'package.json'), '{"scripts":{"prepare":"husky install"}}\n')
  const session = await createEngineeringSession(
    { mode: 'conform', repository, userHome: tmpdir(), configuration: {}, packageScriptClaims: [] },
    () => [{ level: 'WARN', code: 'SCR-5', message: 'prepare drift', subject: 'package.json' }]
  )
  const root = session.subjects[1]?.context() as EngineeringRubricContext
  const family = catalogue.families.find((candidate) => candidate.code === 'SCR') as RubricFamily<
    EngineeringRubricContext,
    ScriptsRubricContext
  >
  family.items.find((candidate) => candidate.code === 'SCR-5')?.mechanical?.conform?.run(family.selectContext(root))

  expect(JSON.parse(session.proposal().writes[0]?.content ?? '{}').scripts.prepare).toBe(
    'git config core.hooksPath .githooks && bun install --frozen-lockfile --cwd tooling/depcruise'
  )
})

test('SCR-5 accepts one prepare form and names the retired Husky forms', () => {
  expect(acceptedPrepare(false)).toBe('git config core.hooksPath .githooks')
  expect(acceptedPrepare(true)).toBe(
    'git config core.hooksPath .githooks && bun install --frozen-lockfile --cwd tooling/depcruise'
  )
  expect(legacyPrepares(false)).toEqual(['husky', 'husky && git config core.hooksPath .githooks'])
  expect(legacyPrepares(true)).toEqual([
    'husky && bun install --frozen-lockfile --cwd tooling/depcruise',
    'husky && git config core.hooksPath .githooks && bun install --frozen-lockfile --cwd tooling/depcruise'
  ])
})

const conformPrepare = async (prepare: string, hooks: Readonly<Record<string, string>>): Promise<string> => {
  const repository = tempDir('ki-engineering-')
  temporaryDirectories.push(repository)
  writeHooks(repository, hooks)
  writeFileSync(join(repository, 'package.json'), JSON.stringify({ scripts: { prepare } }))
  const session = await createEngineeringSession(
    { mode: 'conform', repository, userHome: tmpdir(), configuration: {}, packageScriptClaims: [] },
    () => [{ level: 'WARN', code: 'SCR-5', message: 'prepare drift', subject: 'package.json' }]
  )
  const root = session.subjects[1]?.context() as EngineeringRubricContext
  const family = catalogue.families.find((candidate) => candidate.code === 'SCR') as RubricFamily<
    EngineeringRubricContext,
    ScriptsRubricContext
  >
  family.items.find((candidate) => candidate.code === 'SCR-5')?.mechanical?.conform?.run(family.selectContext(root))
  return JSON.parse(session.proposal().writes[0]?.content ?? JSON.stringify({ scripts: { prepare } })).scripts.prepare
}

test('SCR-5 conform keeps a Husky prepare only until both committed hooks exist', async () => {
  const bound = 'git config core.hooksPath .githooks'
  const both = { '.githooks/pre-commit': PRE_COMMIT, '.githooks/commit-msg': COMMIT_MSG }
  expect(await conformPrepare('husky', both)).toBe(bound)
  expect(await conformPrepare(`husky && ${bound}`, both)).toBe(bound)
  expect(await conformPrepare('husky', { '.githooks/pre-commit': PRE_COMMIT })).toBe('husky')
  expect(await conformPrepare(`${bound} && echo drift`, {})).toBe(bound)
})

test('a converted repository passes SCR-5 and SCR-11, and Husky content warns until it moves', () => {
  const converted = tempDir('ki-engineering-')
  temporaryDirectories.push(converted)
  writeHooks(converted, {
    '.githooks/pre-commit': PRE_COMMIT,
    '.githooks/commit-msg': COMMIT_MSG,
    'commitlint.config.ts': COMMITLINT_CONFIGURATION
  })
  expect(inspectCommitGate(converted, 'git config core.hooksPath .githooks').map((finding) => finding.level)).toEqual([
    'PASS',
    'PASS',
    'PASS',
    'PASS'
  ])

  const legacy = tempDir('ki-engineering-')
  temporaryDirectories.push(legacy)
  writeHooks(legacy, {
    '.husky/pre-commit': 'bunx lint-staged || exit 1\nbunx syncpack format --check || exit 1\n',
    '.husky/commit-msg': 'bunx commitlint --edit "$1" || exit 1\n'
  })
  const findings = inspectCommitGate(legacy, 'husky')
  expect(findings.map((finding) => finding.level)).toEqual(['WARN', 'WARN', 'WARN', 'FAIL'])
  expect(findings[1]?.message).toBe(
    'pre-commit content is still in .husky/pre-commit; move it into .githooks/pre-commit'
  )
  expect(findings[1]?.subject).toBe('.githooks/pre-commit')

  const drifted = tempDir('ki-engineering-')
  temporaryDirectories.push(drifted)
  writeHooks(drifted, { '.githooks/pre-commit': `${FRAME}bunx lint-staged || exit 1\n` })
  expect(inspectCommitGate(drifted, undefined)[1]?.level).toBe('FAIL')
})

test('the common hook contract requires the frame and the ordered baselines', () => {
  expect(hasPreCommitBaseline('')).toBe(false)
  expect(hasPreCommitBaseline('lint-staged || exit 1\nsyncpack format --check || exit 1\n')).toBe(false)
  expect(hasPreCommitBaseline(`${FRAME}syncpack format --check || exit 1\nlint-staged || exit 1\n`)).toBe(false)
  expect(hasPreCommitBaseline(PRE_COMMIT)).toBe(true)
  expect(hasPreCommitBaseline(normalisePreCommit(FRAME) ?? '')).toBe(true)
  expect(normalisePreCommit('')).toBeUndefined()
  expect(normalisePreCommit(`${FRAME}sh "$root/.husky/pre-commit" || exit 1\n`)).toBeUndefined()
  expect(hasCommitMessageBaseline('')).toBe(false)
  expect(hasCommitMessageBaseline(COMMIT_MSG)).toBe(true)
  expect(hasCommitMessageBaseline(`${FRAME}ki git check-message "$1" || exit 1\n`)).toBe(true)
  expect(hasCommitMessageBaseline(normaliseCommitMessage(FRAME) ?? '')).toBe(true)
})

test('the pre-commit baseline accepts lint-staged run quietly, and conform keeps that choice', () => {
  const quiet = `${FRAME}lint-staged --quiet --no-stash || exit 1\nsyncpack format --check || exit 1\n`
  expect(hasPreCommitBaseline(quiet)).toBe(true)
  expect(hasPreCommitBaseline(`${FRAME}lint-staged --verbose || exit 1\nsyncpack format --check || exit 1\n`)).toBe(
    false
  )
  expect(normalisePreCommit(`${FRAME}bunx syncpack format --check\nbunx lint-staged --quiet\ncustom-check\n`)).toBe(
    `${quiet}custom-check\n`
  )
  expect(normalisePreCommit(`${FRAME}bunx lint-staged\n`)).toBe(PRE_COMMIT)
})

test('the pre-commit baseline refuses lint-staged with its backup stash, and conform adds --no-stash', () => {
  const stashing = `${FRAME}lint-staged --quiet || exit 1\nsyncpack format --check || exit 1\n`
  expect(hasPreCommitBaseline(stashing)).toBe(false)
  expect(hasPreCommitBaseline(`${FRAME}lint-staged || exit 1\nsyncpack format --check || exit 1\n`)).toBe(false)
  expect(normalisePreCommit(stashing)).toBe(
    `${FRAME}lint-staged --quiet --no-stash || exit 1\nsyncpack format --check || exit 1\n`
  )
})

test('SCR-11 conform repairs committed hook content while preserving repository checks', async () => {
  const repository = tempDir('ki-engineering-')
  temporaryDirectories.push(repository)
  writeFileSync(join(repository, 'package.json'), '{}\n')
  writeHooks(repository, {
    '.githooks/pre-commit': `${FRAME}bunx syncpack format --check\nbunx lint-staged\nif test -f custom; then custom-check; fi\n`,
    '.githooks/commit-msg': `${FRAME}bunx commitlint --edit "$1"\ncustom-message-check "$1"\n`,
    'commitlint.config.ts': 'export default {}\n'
  })

  const session = await createEngineeringSession(
    { mode: 'conform', repository, userHome: tmpdir(), configuration: {}, packageScriptClaims: [] },
    () => [{ level: 'FAIL', code: 'SCR-11', message: 'hook drift' }]
  )
  const root = session.subjects[1]?.context() as EngineeringRubricContext
  const family = catalogue.families.find((candidate) => candidate.code === 'SCR') as RubricFamily<
    EngineeringRubricContext,
    ScriptsRubricContext
  >
  family.items.find((candidate) => candidate.code === 'SCR-11')?.mechanical?.conform?.run(family.selectContext(root))

  const writes = new Map(session.proposal().writes.map((write) => [write.path, write.content]))
  expect(writes.get('.githooks/pre-commit')).toBe(`${PRE_COMMIT}if test -f custom; then custom-check; fi\n`)
  expect(writes.get('.githooks/commit-msg')).toBe(`${COMMIT_MSG}custom-message-check "$1"\n`)
  expect(writes.get('commitlint.config.ts')).toBe(COMMITLINT_CONFIGURATION)
})

test('SCR-11 conform never creates a hook, writes into .husky/ or rewrites an unframed hook', async () => {
  const repository = tempDir('ki-engineering-')
  temporaryDirectories.push(repository)
  writeFileSync(join(repository, 'package.json'), '{}\n')
  writeHooks(repository, {
    '.husky/pre-commit': 'bunx lint-staged\n',
    '.githooks/commit-msg': '#!/bin/sh\ncommitlint --edit "$1"\n'
  })
  const session = await createEngineeringSession(
    { mode: 'conform', repository, userHome: tmpdir(), configuration: {}, packageScriptClaims: [] },
    () => [{ level: 'FAIL', code: 'SCR-11', message: 'hook drift' }]
  )
  const root = session.subjects[1]?.context() as EngineeringRubricContext
  const family = catalogue.families.find((candidate) => candidate.code === 'SCR') as RubricFamily<
    EngineeringRubricContext,
    ScriptsRubricContext
  >
  family.items.find((candidate) => candidate.code === 'SCR-11')?.mechanical?.conform?.run(family.selectContext(root))

  expect(session.proposal().writes.map((write) => write.path)).toEqual(['commitlint.config.ts'])
})

test('PKG-7 reports a conformed but uninstalled toolchain until its packages are present', async () => {
  const repository = tempDir('ki-engineering-')
  temporaryDirectories.push(repository)
  const declared = {
    '@biomejs/biome': '^2.5.15',
    knip: '^6.39.0',
    rumdl: '^0.3.0',
    'lint-staged': '^17.6.0',
    syncpack: '^15.3.3',
    typescript: '^7.0.2'
  }
  writeFileSync(
    join(repository, 'package.json'),
    `${JSON.stringify({ type: 'module', packageManager: 'bun@1.4.4', devDependencies: declared })}\n`
  )
  writeHooks(repository, {
    '.githooks/pre-commit': `${FRAME}bunx lint-staged\n`,
    '.githooks/commit-msg': `${FRAME}custom-message-check "$1"\n`
  })
  const session = await createEngineeringSession(
    { mode: 'conform', repository, userHome: tmpdir(), configuration: {}, packageScriptClaims: [] },
    () => [
      { level: 'FAIL', code: 'PKG-5', message: 'missing Commitlint', subject: 'package.json' },
      { level: 'FAIL', code: 'SCR-11', message: 'hook drift' }
    ]
  )
  const root = session.subjects[1]?.context() as EngineeringRubricContext
  const packageFamily = catalogue.families.find((candidate) => candidate.code === 'PKG') as RubricFamily<
    EngineeringRubricContext,
    PackageRubricContext
  >
  const scriptFamily = catalogue.families.find((candidate) => candidate.code === 'SCR') as RubricFamily<
    EngineeringRubricContext,
    ScriptsRubricContext
  >
  const activation = packageFamily.items.find((candidate) => candidate.code === 'PKG-7')
  expect(activation?.mechanical?.conform).toBeUndefined()
  expect(activation?.mechanical?.remediation).toMatchObject({ class: 'diagnostic' })
  packageFamily.items
    .find((candidate) => candidate.code === 'PKG-5')
    ?.mechanical?.conform?.run(packageFamily.selectContext(root))
  scriptFamily.items
    .find((candidate) => candidate.code === 'SCR-11')
    ?.mechanical?.conform?.run(scriptFamily.selectContext(root))
  const proposal = session.proposal()
  expect(proposal.commands).toBeUndefined()
  for (const write of proposal.writes) writeFileSync(join(repository, write.path), write.content)

  const pkg = JSON.parse(readFileSync(join(repository, 'package.json'), 'utf8'))
  expect(Object.keys(pkg.devDependencies)).toEqual(
    expect.arrayContaining(['@commitlint/cli', '@commitlint/config-conventional'])
  )
  expect(hasPreCommitBaseline(readFileSync(join(repository, '.githooks/pre-commit'), 'utf8'))).toBe(true)
  expect(hasCommitMessageBaseline(readFileSync(join(repository, '.githooks/commit-msg'), 'utf8'))).toBe(true)
  expect(readFileSync(join(repository, 'commitlint.config.ts'), 'utf8')).toBe(COMMITLINT_CONFIGURATION)

  const [pending] = inspectToolchainActivation(repository, pkg.devDependencies)
  expect(pending?.level).toBe('WARN')
  expect(pending?.message).toContain('@commitlint/cli, @commitlint/config-conventional')
  expect(pending?.message).toContain('`bun install`')

  for (const name of Object.keys(pkg.devDependencies)) {
    mkdirSync(join(repository, 'node_modules', name), { recursive: true })
    writeFileSync(join(repository, 'node_modules', name, 'package.json'), '{}\n')
  }
  expect(inspectToolchainActivation(repository, pkg.devDependencies)).toEqual([
    {
      level: 'PASS',
      code: 'PKG-7',
      message: 'declared toolchain installed (8 packages)',
      subject: 'package.json'
    }
  ])
  expect(inspectToolchainActivation(repository, {})[0]?.level).toBe('NOT_APPLICABLE')
})

test('SCR-11 conform leaves unsafe hook paths untouched', async () => {
  const repository = tempDir('ki-engineering-')
  temporaryDirectories.push(repository)
  mkdirSync(join(repository, '.githooks'), { recursive: true })
  writeFileSync(join(repository, 'package.json'), '{}\n')
  const hookTarget = join(repository, 'foreign-pre-commit')
  writeFileSync(hookTarget, `${FRAME}foreign-hook\n`)
  symlinkSync(hookTarget, join(repository, '.githooks/pre-commit'))

  const session = await createEngineeringSession(
    { mode: 'conform', repository, userHome: tmpdir(), configuration: {}, packageScriptClaims: [] },
    () => [{ level: 'FAIL', code: 'SCR-11', message: 'unsafe hook path' }]
  )
  const root = session.subjects[1]?.context() as EngineeringRubricContext
  const family = catalogue.families.find((candidate) => candidate.code === 'SCR') as RubricFamily<
    EngineeringRubricContext,
    ScriptsRubricContext
  >
  family.items.find((candidate) => candidate.code === 'SCR-11')?.mechanical?.conform?.run(family.selectContext(root))

  expect(session.proposal().writes.some((write) => write.path === '.githooks/pre-commit')).toBe(false)
  expect(readFileSync(hookTarget, 'utf8')).toBe(`${FRAME}foreign-hook\n`)
})

test('guarded remedies do not expose unsafe command conform actions', async () => {
  const repository = tempDir('ki-engineering-')
  temporaryDirectories.push(repository)
  writeFileSync(join(repository, 'package.json'), '{}\n')
  const session = await createEngineeringSession(
    { mode: 'conform', repository, userHome: tmpdir(), configuration: {}, packageScriptClaims: [] },
    () => [
      { level: 'FAIL', code: 'BIO-1', message: 'formatting drift' },
      { level: 'FAIL', code: 'KNIP-2', message: 'unused export' },
      { level: 'WARN', code: 'DEPS-1', message: 'dependency update available' }
    ]
  )
  for (const [familyCode, itemCode] of [
    ['BIO', 'BIO-1'],
    ['KNIP', 'KNIP-2'],
    ['DEPS', 'DEPS-1']
  ] as const) {
    const family = catalogue.families.find((candidate) => candidate.code === familyCode)
    expect(family?.items.find((item) => item.code === itemCode)?.mechanical?.conform).toBeUndefined()
  }
  expect(session.proposal().commands).toBeUndefined()
})

test('conform never replaces a symlinked contributed package file', async () => {
  const repository = tempDir('ki-engineering-')
  temporaryDirectories.push(repository)
  const source = join(repository, 'package-source.json')
  writeFileSync(source, '{}\n')
  symlinkSync(source, join(repository, 'package.json'))
  const session = await createEngineeringSession(
    { mode: 'conform', repository, userHome: tmpdir(), configuration: {}, packageScriptClaims: [] },
    () => [{ level: 'FAIL', code: 'PKG-1', message: 'type missing' }]
  )
  const root = session.subjects[1]?.context() as EngineeringRubricContext
  root.package.synchronise?.()
  expect(session.proposal().writes).toEqual([])
  expect(readFileSync(source, 'utf8')).toBe('{}\n')
})

test('knip export coverage is audited without offering a repair', async () => {
  const repository = tempDir('ki-engineering-')
  temporaryDirectories.push(repository)
  writeFileSync(join(repository, 'package.json'), '{}\n')
  const session = await createEngineeringSession(
    { mode: 'conform', repository, userHome: tmpdir(), configuration: {}, packageScriptClaims: [] },
    () => [{ level: 'FAIL', code: 'KNIP-3', message: 'export "./cli" is unreachable', subject: 'knip.json' }]
  )
  const root = session.subjects[1]?.context() as EngineeringRubricContext
  const family = catalogue.families.find((candidate) => candidate.code === 'KNIP') as RubricFamily<
    EngineeringRubricContext,
    KnipRubricContext
  >
  const item = family.items.find((candidate) => candidate.code === 'KNIP-3')

  // Choosing which entry glob to add is a judgment call, so KNIP-3 never proposes a
  // conform action — and in particular never reaches for the `knip --fix` repair that
  // would delete the very exports this criterion protects.
  expect(item?.mechanical?.conform).toBeUndefined()
  expect(item?.mechanical?.audit.run(family.selectContext(root))).toEqual([
    { status: 'VIOLATION', message: 'export "./cli" is unreachable', subject: 'knip.json' }
  ])
  expect(session.proposal().commands).toBeUndefined()
})

// Emission is observational: a rubric that reported differently when watched would make
// progress part of the contract under audit, and a finding that turned on whether a display
// was attached could not be defended. The inspector is recorded rather than asserted on
// directly, because the emitter must also reach the evidence gathering, not just the session.
test('a recording emitter changes no outcome and still observes the evidence stage', async () => {
  const repository = tempDir('ki-engineering-')
  temporaryDirectories.push(repository)
  writeFileSync(join(repository, 'package.json'), '{"name":"example"}\n')

  const events: unknown[] = []
  const seen: (RubricEmitter | undefined)[] = []
  const recording: EngineeringEvidenceInspector = (_target, emit) => {
    seen.push(emit)
    return [
      { level: 'FAIL', code: 'PKG-1', message: 'type missing', subject: 'package.json' },
      { level: 'WARN', code: 'DEPS-1', message: 'dependency update available' }
    ]
  }

  const options = { mode: 'audit', repository, userHome: tmpdir(), configuration: {}, packageScriptClaims: [] } as const
  const silent = await createEngineeringSession(options, recording)
  const watched = await createEngineeringSession({ ...options, emit: (event) => void events.push(event) }, recording)

  const outcomes = (session: Awaited<ReturnType<typeof createEngineeringSession>>) =>
    catalogue.families
      .filter((family) => family.code !== 'RUBRIC')
      .flatMap((candidate) => {
        // The catalogue's families are heterogeneous in their focused context, so the sweep
        // reads them through the erased contract rather than the union of their thirteen shapes.
        const family = candidate as RubricFamily<EngineeringRubricContext, unknown>
        const root = session.subjects[1]?.context() as EngineeringRubricContext
        return family.items.map((item) => item.mechanical?.audit.run(family.selectContext(root)))
      })
  expect(outcomes(watched)).toEqual(outcomes(silent))
  expect(watched.proposal()).toEqual(silent.proposal())

  expect(seen[0]).toBeUndefined()
  expect(seen[1]).toBeInstanceOf(Function)
  expect(events).toEqual([
    { kind: 'stage', edge: 'start', label: 'engineering evidence' },
    { kind: 'stage', edge: 'end', label: 'engineering evidence' }
  ])
})

test('SCR-3 accepts the recursive ki:deps:update and warns on the root-only and other forms', () => {
  expect(inspectDepsUpdateScript(DEPS_UPDATE_SCRIPT)).toBeUndefined()
  expect(inspectDepsUpdateScript(undefined)).toBeUndefined()
  const rootOnly = inspectDepsUpdateScript('bun update --latest')
  expect(rootOnly?.level).toBe('WARN')
  expect(rootOnly?.message).toContain('leaves workspace packages behind')
  const other = inspectDepsUpdateScript('bun update')
  expect(other?.level).toBe('WARN')
  expect(other?.message).toBe(
    'ki:deps:update should be the canonical hold-aware command (standard-engineering.md §4.5), got "bun update"'
  )
  const holdBlind = inspectDepsUpdateScript('bun update --latest --recursive')
  expect(holdBlind?.level).toBe('WARN')
  expect(holdBlind?.message).toContain('ignores dependency_holds')
  const scr3 = SCRIPTS.items.find((item) => item.code === 'SCR-3')
  expect(scr3?.mechanical?.overrideLevels).toEqual(['WARN'])
})

// ── DEPS-1: leading-edge dependency freshness ─────────────────────────────────

test('DEPS-1 reads bun outdated rows from the root and every workspace package', () => {
  const recursive = `bun outdated v1.4.4 (38afee6c8)
|------------------------------------------------------------------------|
| Package              | Current | Update   | Latest   | Workspace       |
|----------------------|---------|----------|----------|-----------------|
| knip (dev)           | 6.46.1  | 6.46.1 * | 6.48.0   | example         |
|----------------------|---------|----------|----------|-----------------|
| wrangler (dev)       | 4.152.0 | 4.165.0  | 4.170.0  | @example/site   |
|----------------------|---------|----------|----------|-----------------|
| vitest (dev)         | 5.0.5   | 5.1.1    | 5.1.1    | @example/site   |
|----------------------|---------|----------|----------|-----------------|
| vitest (dev)         | 5.0.5   | 5.1.1    | 5.1.1    | @example/lib    |
|----------------------|---------|----------|----------|-----------------|
| vitest (dev)         | 5.1.0   | 5.1.1    | 5.1.1    | @example/other  |
|------------------------------------------------------------------------|
Note: The * indicates that version isn't true latest due to minimum release age
`
  expect(parseBunOutdated(recursive)).toEqual([
    { name: 'knip', current: '6.46.1' },
    { name: 'wrangler', current: '4.152.0' },
    { name: 'vitest', current: '5.0.5' },
    { name: 'vitest', current: '5.1.0' }
  ])
  const flat = `│ Package      │ Current │ Update │ Latest │
│ zod          │ 4.6.0   │ 4.6.7  │ 4.6.7  │
│ typescript (peer) │ 6.0.3 │ 6.0.3 │ 7.0.2 │
`
  expect(parseBunOutdated(flat)).toEqual([
    { name: 'zod', current: '4.6.0' },
    { name: 'typescript', current: '6.0.3' }
  ])
  expect(parseBunOutdated('')).toEqual([])
})

test('dependency holds parse "<name> — <reason>" entries and flag malformed, duplicate, and stale holds', () => {
  const configuration = [
    '[skills.ki-engineering]',
    'dependency_holds = [',
    '  "typescript — vendored packages still target TS 5",',
    '  "typescript — repeated",',
    '  "react",',
    '  "left-pad — no update is actually available"',
    ']'
  ].join('\n')
  const inspected = inspectDependencyHolds(configuration, ['typescript', 'react'])
  expect(inspected.holds).toEqual(
    new Map([
      ['typescript', 'vendored packages still target TS 5'],
      ['left-pad', 'no update is actually available']
    ])
  )
  expect(inspected.messages).toEqual([
    'duplicate dependency hold: typescript',
    'dependency hold "react" must record a reason as "<name> — <reason>"',
    'stale dependency hold names a package with no available update: left-pad'
  ])
})

test('dependency holds are absent when the table declares none', () => {
  expect(inspectDependencyHolds('[skills.ki-engineering]\n', ['typescript'])).toEqual({
    holds: new Map(),
    messages: []
  })
  expect(inspectDependencyHolds('[skills.ki-engineering]\ndependency_holds = "typescript"\n', []).messages).toEqual([
    'dependency_holds must be an array of "<name> — <reason>" strings'
  ])
})

test('the adoption clock is set by the next unadopted release, never the latest', () => {
  expect(nextVersionAfter('5.9.3', ['5.9.3', '7.0.2', '6.0.0', '7.0.0-beta.1'])).toBe('6.0.0')
  expect(nextVersionAfter('7.0.2', ['5.9.3', '7.0.2'])).toBeUndefined()
  expect(nextVersionAfter('not-a-version', ['1.0.0'])).toBeUndefined()
})

test('a backport published later never resets the adoption clock', () => {
  const times = new Map([
    ['2.0.0', '2026-08-01T00:00:00Z'],
    ['1.0.1', '2026-09-01T00:00:00Z']
  ])
  expect(firstUntakenRelease('1.0.0', times)).toEqual({
    version: '2.0.0',
    published: Date.parse('2026-08-01T00:00:00Z')
  })
  expect(
    gradeDependencyFreshness(
      [{ name: 'lib', current: '1.0.0' }],
      new Map([['lib', times]]),
      new Map(),
      new Date('2026-09-13T00:00:00Z')
    )
  ).toEqual([{ state: 'stale', name: 'lib', current: '1.0.0', next: '2.0.0', ageDays: 43, target: '2.0.0' }])
})

test('an undated next release never hides a dated one past the window', () => {
  const times = new Map([
    ['1.1.0', ''],
    ['1.2.0', '2026-08-01T00:00:00Z']
  ])
  expect(
    gradeDependencyFreshness(
      [{ name: 'lib', current: '1.0.0' }],
      new Map([['lib', times]]),
      new Map(),
      new Date('2026-09-13T00:00:00Z')
    )
  ).toEqual([{ state: 'stale', name: 'lib', current: '1.0.0', next: '1.2.0', ageDays: 43, target: '1.2.0' }])
  expect(firstUntakenRelease('1.0.0', new Map([['1.1.0', '']]))).toBeUndefined()
})

test('a release is installable at 7 days and late after 42, and DEPS-1 names the newest installable one', () => {
  expect(MINIMUM_RELEASE_AGE_SECONDS).toBe(604_800)
  const times = new Map([
    ['1.1.0', '2026-08-01T00:00:00Z'],
    ['1.2.0', '2026-08-10T00:00:00Z'],
    ['1.3.0', '2026-09-10T00:00:00Z'],
    ['2.0.0-beta.1', '2026-08-05T00:00:00Z']
  ])
  const now = new Date('2026-09-13T00:00:00Z')
  expect(newestReleasePastWindow('1.0.0', times, now)).toBe('1.2.0')
  expect(newestReleasePastWindow('1.2.0', times, now)).toBeUndefined()
  const finding = (at: Date) =>
    dependencyFreshnessFindings({
      outdated: [{ name: 'lib', current: '1.0.0' }],
      packageManager: undefined,
      runtimeState: undefined,
      publishTimes: new Map([['lib', times]]),
      kiConfiguration: '',
      now: at
    }).map(({ level, msg }) => `${level}: ${msg}`)
  expect(finding(now)).toEqual([
    'FAIL: beyond the 42-day adoption window: lib 1.0.0 → 1.2.0 (newest at least 7 days old; next 1.1.0 available 43 days) — adopt the update or record a dependency hold'
  ])
  // Between 7 and 42 days an update is installable and information only, never a warning.
  expect(finding(new Date('2026-08-20T00:00:00Z'))).toEqual([
    'INFO: within the 42-day adoption window: lib 1.0.0 → 1.2.0, next 1.1.0 (available 19 days)'
  ])
  expect(finding(new Date('2026-08-04T00:00:00Z'))).toEqual([
    'INFO: within the 42-day adoption window: lib 1.0.0 → none 7 days old yet, next 1.1.0 (available 3 days)'
  ])
  expect(finding(new Date('2026-08-09T00:00:00Z'))).toEqual([
    'INFO: within the 42-day adoption window: lib 1.0.0 → 1.1.0 (available 8 days)'
  ])
  // A release 41 days old is not yet late.
  expect(finding(new Date('2026-09-11T00:00:00Z'))).toEqual([
    'INFO: within the 42-day adoption window: lib 1.0.0 → 1.2.0, next 1.1.0 (available 41 days)'
  ])
  // Just past the window the age reads as beyond it, never as 42 days.
  expect(finding(new Date('2026-09-12T06:00:00Z'))).toEqual([
    'FAIL: beyond the 42-day adoption window: lib 1.0.0 → 1.2.0 (newest at least 7 days old; next 1.1.0 available more than 42 days) — adopt the update or record a dependency hold'
  ])
  expect(newestReleasePastWindow('1.0.0', times, new Date('2026-08-20T00:00:00Z'))).toBe('1.2.0')
  expect(newestReleasePastWindow('1.0.0', times, new Date('2026-08-04T00:00:00Z'))).toBeUndefined()
  // On its 42nd day the next release is still within the window; just after, it is late.
  expect(finding(new Date('2026-09-12T00:00:00Z'))[0]).toStartWith('INFO: ')
  expect(finding(new Date('2026-09-12T00:00:01Z'))[0]).toStartWith('FAIL: ')
})

test('the pinned Bun runtime is read from an exact packageManager release only', () => {
  expect(pinnedBunRuntime('bun@1.4.1')).toBe('1.4.1')
  expect(pinnedBunRuntime('bun@1.4.2+sha512.abc123')).toBe('1.4.2')
  expect(pinnedBunRuntime('bun@1.4.x')).toBeUndefined()
  expect(pinnedBunRuntime('npm@10.9.0')).toBeUndefined()
  expect(pinnedBunRuntime(undefined)).toBeUndefined()
})

test('the Bun runtime is current, behind, or unknown, and canary builds never make it behind', () => {
  const times = new Map([
    ['1.4.1', '2026-09-04T08:39:50Z'],
    ['1.4.2', '2026-09-05T06:01:35Z'],
    ['1.4.3-canary.20261005.1', '2026-10-05T14:24:44Z']
  ])
  expect(classifyBunRuntime('1.4.1', times)).toBe('behind')
  expect(classifyBunRuntime('1.4.2', times)).toBe('current')
  expect(classifyBunRuntime('1.4.2', undefined)).toBe('unknown')
  expect(classifyBunRuntime('1.4.x', times)).toBe('unknown')
})

test('a behind Bun runtime shares the adoption window and the dependency hold route', () => {
  const times = new Map([
    ['1.4.1', '2026-09-04T08:39:50Z'],
    ['1.4.2', '2026-09-05T06:01:35Z']
  ])
  const runtime = [{ name: BUN_RUNTIME, current: '1.4.1' }]
  const publishTimes = new Map([[BUN_RUNTIME, times]])
  expect(gradeDependencyFreshness(runtime, publishTimes, new Map(), new Date('2026-10-19T00:00:00Z'))).toEqual([
    { state: 'stale', name: 'bun', current: '1.4.1', next: '1.4.2', ageDays: 43, target: '1.4.2' }
  ])
  expect(gradeDependencyFreshness(runtime, publishTimes, new Map(), new Date('2026-09-10T00:00:00Z'))).toEqual([
    { state: 'fresh', name: 'bun', current: '1.4.1', next: '1.4.2', ageDays: 4 }
  ])
  expect(gradeDependencyFreshness(runtime, publishTimes, new Map(), new Date('2026-09-20T00:00:00Z'))).toEqual([
    { state: 'fresh', name: 'bun', current: '1.4.1', next: '1.4.2', ageDays: 14, target: '1.4.2' }
  ])
  // 41 days after its release the next version is not yet late.
  expect(gradeDependencyFreshness(runtime, publishTimes, new Map(), new Date('2026-10-16T07:00:00Z'))).toEqual([
    { state: 'fresh', name: 'bun', current: '1.4.1', next: '1.4.2', ageDays: 41, target: '1.4.2' }
  ])
  const { holds, messages } = inspectDependencyHolds(
    '[skills.ki-engineering]\ndependency_holds = ["bun — awaiting a Bun regression fix"]\n',
    [BUN_RUNTIME]
  )
  expect(messages).toEqual([])
  expect(gradeDependencyFreshness(runtime, publishTimes, holds, new Date('2026-10-19T00:00:00Z'))).toEqual([
    { state: 'held', name: 'bun', current: '1.4.1', reason: 'awaiting a Bun regression fix' }
  ])
  expect(
    inspectDependencyHolds('[skills.ki-engineering]\ndependency_holds = ["bun — awaiting a Bun regression fix"]\n', [])
      .messages
  ).toEqual(['stale dependency hold names a package with no available update: bun'])
})

test('the latest dist-tag settles a current runtime without the release history', () => {
  expect(classifyBunRuntime('1.4.2', undefined, '1.4.2')).toBe('current')
  expect(classifyBunRuntime('1.4.2', undefined, '1.4.1')).toBe('current')
  expect(classifyBunRuntime('1.4.1', undefined, '1.4.2')).toBe('unknown')
  expect(classifyBunRuntime('1.4.1', undefined, 'not-a-version')).toBe('unknown')
  expect(classifyBunRuntime('1.4.1', new Map([['1.4.2', '2026-09-05T06:01:35Z']]), '1.4.2')).toBe('behind')
})

test('DEPS-1 findings grade the runtime on every audit path', () => {
  const now = new Date('2026-10-19T00:00:00Z')
  const runtimeTimes = new Map([
    ['1.4.1', '2026-09-04T08:39:50Z'],
    ['1.4.2', '2026-09-05T06:01:35Z']
  ])
  const findings = (overrides: Partial<Parameters<typeof dependencyFreshnessFindings>[0]>) =>
    dependencyFreshnessFindings({
      outdated: [],
      packageManager: 'bun@1.4.1',
      runtimeState: 'current',
      publishTimes: new Map(),
      kiConfiguration: '',
      now,
      ...overrides
    }).map(({ level, msg }) => `${level}: ${msg}`)
  const behind = { runtimeState: 'behind' as const, publishTimes: new Map([[BUN_RUNTIME, runtimeTimes]]) }

  expect(findings({ packageManager: 'bun@1.4.2' })).toEqual([
    'PASS: all packages up to date (bun outdated); Bun runtime 1.4.2 is the latest release'
  ])
  // The PASS covers packages only; the runtime's unknown freshness is never folded into it.
  expect(findings({ runtimeState: 'unknown' })).toEqual([
    'PASS: all packages up to date (bun outdated)',
    'INFO: Bun runtime 1.4.1 freshness unknown (registry unreachable) — rerun the audit with network access'
  ])
  expect(findings(behind)).toEqual([
    'FAIL: beyond the 42-day adoption window: bun (runtime) 1.4.1 → 1.4.2 (available 43 days) — adopt the update or record a dependency hold; ki:deps:update does not move the Bun runtime: set package.json "packageManager" to "bun@1.4.2" and mise.toml [tools] bun = "1.4.2" together, then run `mise install`'
  ])
  // A failing `bun outdated` no longer hides the runtime.
  expect(findings({ ...behind, outdated: undefined })).toEqual([
    'NOT_APPLICABLE: bun outdated unavailable — upgrade Bun to check package dependency freshness',
    'FAIL: beyond the 42-day adoption window: bun (runtime) 1.4.1 → 1.4.2 (available 43 days) — adopt the update or record a dependency hold; ki:deps:update does not move the Bun runtime: set package.json "packageManager" to "bun@1.4.2" and mise.toml [tools] bun = "1.4.2" together, then run `mise install`'
  ])
  // An npm `bun` package row never duplicates the runtime entry.
  expect(findings({ ...behind, outdated: [{ name: 'bun', current: '1.4.1' }] })).toHaveLength(1)
  // A hold on a non-exact pin is not stale: its freshness is unknown.
  expect(
    findings({
      packageManager: 'bun@^1.4.1',
      runtimeState: undefined,
      kiConfiguration: '[skills.ki-engineering]\ndependency_holds = ["bun — awaiting a Bun regression fix"]\n'
    })
  ).toEqual([
    'PASS: all packages up to date (bun outdated)',
    'INFO: Bun runtime freshness unknown: packageManager bun@^1.4.1 is not an exact release'
  ])
  // Runtime currency still shows when packages are outdated.
  expect(findings({ packageManager: 'bun@1.4.2', outdated: [{ name: 'left-pad', current: '1.0.0' }] }).at(-1)).toBe(
    'INFO: Bun runtime 1.4.2 is the latest release'
  )
})

test('freshness grades FAIL beyond the 42-day window, INFO within it, held and unknown as recorded', () => {
  const now = new Date('2026-09-13T00:00:00Z')
  const graded = gradeDependencyFreshness(
    [
      { name: 'stale-lib', current: '1.0.0' },
      { name: 'fresh-lib', current: '1.0.0' },
      { name: 'mid-lib', current: '1.0.0' },
      { name: 'typescript', current: '5.9.3' },
      { name: 'unknown-lib', current: '1.0.0' }
    ],
    new Map([
      [
        'stale-lib',
        new Map([
          ['1.1.0', '2026-08-01T00:00:00Z'],
          ['1.2.0', '2026-09-12T00:00:00Z']
        ])
      ],
      ['fresh-lib', new Map([['1.1.0', '2026-09-09T00:00:00Z']])],
      ['mid-lib', new Map([['1.1.0', '2026-08-03T00:00:00Z']])]
    ]),
    new Map([['typescript', 'vendored packages still target TS 5']]),
    now
  )
  expect(graded).toEqual([
    { state: 'stale', name: 'stale-lib', current: '1.0.0', next: '1.1.0', ageDays: 43, target: '1.1.0' },
    { state: 'fresh', name: 'fresh-lib', current: '1.0.0', next: '1.1.0', ageDays: 4 },
    { state: 'fresh', name: 'mid-lib', current: '1.0.0', next: '1.1.0', ageDays: 41, target: '1.1.0' },
    { state: 'held', name: 'typescript', current: '5.9.3', reason: 'vendored packages still target TS 5' },
    { state: 'unknown', name: 'unknown-lib', current: '1.0.0' }
  ])
})

test('PKG-6 requires the check-only biome and rumdl fan-out with each tool called directly', () => {
  expect(inspectLintStaged(undefined).level).toBe('FAIL')
  expect(inspectLintStaged({ '*.md': ['rumdl check'] }).level).toBe('WARN')
  const direct = {
    '*.{ts,tsx,js,jsx,json,jsonc}': ['biome check --no-errors-on-unmatched'],
    '*.md': ['rumdl check']
  }
  expect(inspectLintStaged(direct)).toEqual({
    level: 'PASS',
    message: 'lint-staged fans out to biome and rumdl, each called directly'
  })
  for (const rewriting of [
    { ...direct, '*.md': ['rumdl check --fix --preflight'] },
    { ...direct, '*.{ts,tsx,js,jsx,json,jsonc}': ['biome check --write --no-errors-on-unmatched'] }
  ]) {
    const outcome = inspectLintStaged(rewriting)
    expect(outcome.level).toBe('FAIL')
    expect(outcome.message).toContain('check-only')
  }
  const runner = {
    '*.{ts,tsx,js,jsx,json,jsonc}': ['bunx @biomejs/biome check --no-errors-on-unmatched'],
    '*.md': ['bunx rumdl check']
  }
  expect(inspectLintStaged(runner).message).toContain('through a package runner')
  expect(inspectLintStaged({ ...direct, '*.md': ['npx rumdl check'] }).level).toBe('WARN')
})
