import { afterEach, expect, test } from 'bun:test'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { tempDir } from '#temp-dir'
import {
  inspectBoundaries,
  junitReport,
  memberSourceRoots,
  provesBoundaryFailure,
  vendoredCopies
} from './boundaries.ts'

const temporary: string[] = []
const required = <T>(value: T | undefined): T => {
  if (value === undefined) throw new Error('Expected fixture element is absent.')
  return value
}
afterEach(() => {
  for (const path of temporary.splice(0)) rmSync(path, { recursive: true, force: true })
})
// What makes a test the proof: it runs the cruiser against the repository's own ruleset.
const proofBody =
  "import { execFileSync } from 'node:child_process'\nexecFileSync('depcruise', ['--config', '.dependency-cruiser.ts', 'src'])\n"
const fixture = () => {
  const root = tempDir('ki-boundary-fixture-')
  temporary.push(root)
  for (const path of ['src/tests', 'node_modules', 'tooling/depcruise/node_modules/dependency-cruiser'])
    mkdirSync(join(root, path), { recursive: true })
  writeFileSync(
    join(root, 'package.json'),
    JSON.stringify({
      devDependencies: { 'dependency-cruiser': '^18' },
      scripts: { prepare: 'husky && bun install --frozen-lockfile --cwd tooling/depcruise', test: 'vitest run' }
    })
  )
  writeFileSync(
    join(root, 'tooling/depcruise/package.json'),
    JSON.stringify({
      private: true,
      dependencies: { 'dependency-cruiser': '^18', typescript: '^6' }
    })
  )
  writeFileSync(join(root, '.dependency-cruiser.ts'), 'export default {}\n')
  writeFileSync(join(root, 'src/main.ts'), "import type { Value } from './types.ts'\n")
  writeFileSync(join(root, 'src/types.ts'), 'export type Value = string\n')
  writeFileSync(join(root, 'src/tests/boundaries.test.ts'), proofBody)
  return root
}
const configuration = () => ({
  forbidden: [
    { name: 'no-circular', severity: 'error', from: {}, to: { circular: true } },
    { name: 'no-unresolvable', severity: 'error', from: {}, to: { couldNotResolve: true } },
    { name: 'domain-does-not-import-cli', severity: 'error', from: { path: '^src/core/' }, to: { path: '^src/cli/' } }
  ],
  options: {
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'tsconfig.json' },
    doNotFollow: { path: 'node_modules' },
    enhancedResolveOptions: { exportsFields: ['exports'], conditionNames: ['import'], extensions: ['.ts', '.d.ts'] }
  }
})
const graph = () => ({
  modules: [
    {
      source: 'src/main.ts',
      dependencies: [{ resolved: 'src/types.ts', couldNotResolve: false, dependencyTypes: ['type-only'] }]
    },
    { source: 'src/types.ts', dependencies: [] },
    { source: 'src/tests/boundaries.test.ts', dependencies: [] }
  ],
  summary: { violations: [] }
})
const nativeCruise = () => ({
  ...graph(),
  summary: { violations: [{ rule: { name: 'domain-does-not-import-cli' }, from: 'src/main.ts', to: 'src/types.ts' }] }
})
const report = (failed = false, failure = 'AssertionError: expected [] to contain "domain-does-not-import-cli"') => ({
  success: !failed,
  numTotalTests: 1,
  numPassedTests: failed ? 0 : 1,
  numFailedTests: failed ? 1 : 0,
  numRuntimeErrorTestSuites: 0,
  testResults: [
    {
      assertionResults: [
        {
          fullName: 'rejects deliberate domain crossing',
          status: failed ? 'failed' : 'passed',
          failureMessages: failed ? [failure] : []
        }
      ]
    }
  ]
})
const escaped = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
/** The report as Bun's JUnit reporter writes it, so the Bun adapter reads the same outcomes. */
const junit = (value: ReturnType<typeof report>) => {
  const file = 'src/tests/boundaries.test.ts'
  const cases = value.testResults
    .flatMap((suite) => suite.assertionResults)
    .map((assertion) => {
      const open = `<testcase name="${escaped(assertion.fullName)}" classname="boundaries" file="${file}"`
      if (assertion.status === 'passed') return `${open} />`
      const body =
        assertion.status === 'failed'
          ? `<failure type="AssertionError" message="failed">${escaped(assertion.failureMessages.join('\n'))}</failure>`
          : '<skipped />'
      return `${open}>${body}</testcase>`
    })
  return `<?xml version="1.0" encoding="UTF-8"?>
<testsuites name="bun test" tests="${value.numTotalTests}" failures="${value.numFailedTests}">
  <testsuite name="${file}" file="${file}">${cases.join('')}</testsuite>
</testsuites>
`
}
type Result = { status: number; stdout: string; stderr: string }
const result = (value: unknown, status = 0): Result => ({ status, stdout: JSON.stringify(value), stderr: '' })
const runner = (
  overrides: Partial<{
    config: unknown
    transpilers: unknown
    graph: unknown
    clean: Result
    mutated: Result
    observed: boolean
    calls: { args: readonly string[]; cwd: string }[]
  }> = {}
) => {
  let tests = 0
  return async (_program: string, args: readonly string[], cwd: string) => {
    overrides.calls?.push({ args, cwd })
    if (args[0] === '--eval') return result(overrides.config ?? configuration())
    if (args[0] === '--input-type=module')
      return result(overrides.transpilers ?? [{ name: 'typescript', available: true }])
    if (args.includes('--output-type')) return result(overrides.graph ?? graph())
    tests += 1
    const response =
      tests === 1 ? (overrides.clean ?? result(report())) : (overrides.mutated ?? result(report(true), 1))
    const bun = args[0] === 'test'
    const output = bun
      ? required(args.find((arg) => arg.startsWith('--reporter-outfile='))).slice('--reporter-outfile='.length)
      : required(args[args.indexOf('--outputFile') + 1])
    writeFileSync(output, bun ? junit(JSON.parse(response.stdout)) : response.stdout)
    if (tests === 1 && overrides.observed !== false)
      writeFileSync(join(dirname(output), 'native-cruises.jsonl'), `${JSON.stringify(nativeCruise())}\n`)
    return response
  }
}

test('missing rulesets fail product repositories but scripts-only shape stays explicitly unassessed', async () => {
  const root = fixture()
  rmSync(join(root, '.dependency-cruiser.ts'))
  expect((await inspectBoundaries(root, undefined, runner()))[0]?.level).toBe('FAIL')
  rmSync(join(root, 'src'), { recursive: true })
  expect((await inspectBoundaries(root, undefined, runner()))[0]?.level).toBe('NOT_APPLICABLE')
})

test('other-language workspaces stay unassessed, but member implementation outside src still fails', async () => {
  const root = fixture()
  rmSync(join(root, '.dependency-cruiser.ts'))
  rmSync(join(root, 'src'), { recursive: true })
  const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
  writeFileSync(join(root, 'package.json'), JSON.stringify({ ...manifest, workspaces: ['apps/*'] }))
  mkdirSync(join(root, 'apps/controller/src'), { recursive: true })
  mkdirSync(join(root, 'apps/controller/dist'), { recursive: true })
  writeFileSync(
    join(root, 'apps/controller/package.json'),
    JSON.stringify({ scripts: { test: 'python3 -m unittest' } })
  )
  writeFileSync(join(root, 'apps/controller/src/controller.py'), 'pass\n')
  writeFileSync(join(root, 'apps/controller/src/types.d.ts'), 'export {}\n')
  writeFileSync(join(root, 'apps/controller/dist/bundle.js'), '\n')
  expect((await inspectBoundaries(root, undefined, runner()))[0]?.level).toBe('NOT_APPLICABLE')
  mkdirSync(join(root, 'apps/controller/lib'), { recursive: true })
  writeFileSync(join(root, 'apps/controller/lib/client.ts'), 'export const client = 1\n')
  expect((await inspectBoundaries(root, undefined, runner()))[0]?.level).toBe('FAIL')
})

test('an escaping configuration cannot supply active enforcement evidence', async () => {
  const root = fixture()
  const outside = fixture()
  rmSync(join(root, '.dependency-cruiser.ts'))
  symlinkSync(join(outside, '.dependency-cruiser.ts'), join(root, '.dependency-cruiser.ts'))
  expect((await inspectBoundaries(root, undefined, runner()))[0]?.level).toBe('FAIL')
})

test('selects mjs only when ts is absent and uses it for import, cruise and mutation', async () => {
  for (const preferred of [false, true]) {
    const root = fixture()
    const selected = preferred ? '.dependency-cruiser.ts' : '.dependency-cruiser.mjs'
    writeFileSync(join(root, '.dependency-cruiser.mjs'), 'export default {}\n')
    if (!preferred) rmSync(join(root, '.dependency-cruiser.ts'))
    const original = `export default ${JSON.stringify(configuration())}\n`
    writeFileSync(join(root, selected), original)
    const calls: { args: readonly string[]; cwd: string }[] = []
    const run = runner({ calls })
    const findings = await inspectBoundaries(root, undefined, async (program, args, cwd) => {
      if (args[0] === 'run') {
        const source = readFileSync(join(cwd, selected), 'utf8')
        if (calls.filter((call) => call.args[0] === 'run').length === 1) {
          expect(source).toContain('no-circular')
          expect(source).not.toContain('domain-does-not-import-cli')
        }
      }
      if (args[0] === '--eval') {
        calls.push({ args, cwd })
        return { status: 0, stdout: execFileSync(program, [...args], { cwd, encoding: 'utf8' }), stderr: '' }
      }
      return run(program, args, cwd)
    })
    expect(findings[0]).toMatchObject({ level: 'PASS', subject: selected })
    expect(calls.find((call) => call.args[0] === '--eval')?.args.at(-1)).toEndWith(selected)
    const cruise = required(calls.find((call) => call.args.includes('--config')))
    expect(cruise.args[cruise.args.indexOf('--config') + 1]).toBe(selected)
    expect(readFileSync(join(root, selected), 'utf8')).toBe(original)
  }
})

test('escaping or dangling preferred ts cannot fall back to a contained mjs', async () => {
  for (const dangling of [false, true]) {
    const root = fixture()
    const outside = fixture()
    rmSync(join(root, '.dependency-cruiser.ts'))
    symlinkSync(join(outside, dangling ? 'missing.ts' : '.dependency-cruiser.ts'), join(root, '.dependency-cruiser.ts'))
    writeFileSync(join(root, '.dependency-cruiser.mjs'), 'export default {}\n')
    const calls: { args: readonly string[]; cwd: string }[] = []
    expect((await inspectBoundaries(root, undefined, runner({ calls })))[0]?.level).toBe('FAIL')
    expect(calls).toHaveLength(0)
  }
  const root = fixture()
  rmSync(join(root, '.dependency-cruiser.ts'))
  symlinkSync(join(fixture(), '.dependency-cruiser.ts'), join(root, '.dependency-cruiser.mjs'))
  const calls: { args: readonly string[]; cwd: string }[] = []
  expect((await inspectBoundaries(root, undefined, runner({ calls })))[0]?.level).toBe('FAIL')
  expect(calls).toHaveLength(0)
})

test('isolated tooling must be private, development-only and limited to its two dependencies', async () => {
  for (const manifest of [
    { private: false, dependencies: { 'dependency-cruiser': '^18', typescript: '^6' } },
    { private: true, dependencies: { 'dependency-cruiser': '^18' } },
    { private: true, dependencies: { 'dependency-cruiser': '^18', typescript: '^6', other: '*' } }
  ]) {
    const root = fixture()
    writeFileSync(join(root, 'tooling/depcruise/package.json'), JSON.stringify(manifest))
    expect((await inspectBoundaries(root, undefined, runner()))[0]?.level).toBe('FAIL')
  }
  const root = fixture()
  writeFileSync(join(root, 'package.json'), JSON.stringify({ dependencies: { 'dependency-cruiser': '^18' } }))
  expect((await inspectBoundaries(root, undefined, runner()))[0]?.level).toBe('FAIL')
})

test('an ordinary install provisions the isolated toolchain, and a missing install names its remedy', async () => {
  const root = fixture()
  const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
  writeFileSync(join(root, 'package.json'), JSON.stringify({ ...manifest, scripts: { prepare: 'husky' } }))
  expect((await inspectBoundaries(root, undefined, runner()))[0]?.message).toContain('prepare script')
  const uninstalled = fixture()
  rmSync(join(uninstalled, 'tooling/depcruise/node_modules'), { recursive: true })
  const [finding] = await inspectBoundaries(uninstalled, undefined, runner())
  expect(finding).toMatchObject({ level: 'FAIL' })
  expect(finding?.message).toContain('bun install --frozen-lockfile --cwd tooling/depcruise')
})

test('baseline-only, disabled or type-blind rulesets fail before native proof execution', async () => {
  const cases = [configuration(), configuration(), configuration()]
  required(cases[0]).forbidden.pop()
  required(required(cases[1]).forbidden[0]).severity = 'ignore'
  required(cases[2]).options.tsPreCompilationDeps = false
  for (const config of cases)
    expect((await inspectBoundaries(fixture(), undefined, runner({ config })))[0]?.level).toBe('FAIL')
})

test('narrowed baseline rules cannot masquerade as globally active cycle/resolution enforcement', async () => {
  const config = configuration()
  Object.assign(required(config.forbidden[0]).from, { path: '^never/' })
  expect((await inspectBoundaries(fixture(), undefined, runner({ config })))[0]?.level).toBe('FAIL')
  const filtered = configuration()
  Object.assign(required(filtered.forbidden[1]).to, { pathNot: '.*' })
  expect((await inspectBoundaries(fixture(), undefined, runner({ config: filtered })))[0]?.level).toBe('FAIL')
})

test('no-unresolvable may exempt only declared served-URL prefixes, and nothing else', async () => {
  const withTo = (to: Record<string, unknown>) => {
    const config = configuration()
    required(config.forbidden[1]).to = { couldNotResolve: true, ...to }
    return config
  }
  const level = async (to: Record<string, unknown>, declared: readonly string[]) =>
    (await inspectBoundaries(fixture(), undefined, runner({ config: withTo(to) }), declared))[0]?.level
  expect(await level({ pathNot: '^/assets/' }, ['/assets/'])).not.toBe('FAIL')
  expect(await level({ pathNot: ['^/assets/', '^/vendor\\.js/'] }, ['/assets/', '/vendor.js/'])).not.toBe('FAIL')
  expect(await level({ pathNot: '^/assets/|^/media/' }, ['/assets/', '/media/'])).not.toBe('FAIL')
  // Undeclared, partly declared, unanchored, broad or non-string patterns still fail.
  expect(await level({ pathNot: '^/assets/' }, [])).toBe('FAIL')
  expect(await level({ pathNot: '^/assets/' }, ['/media/'])).toBe('FAIL')
  expect(await level({ pathNot: '^/assets/|^/media/' }, ['/assets/'])).toBe('FAIL')
  expect(await level({ pathNot: '/assets/' }, ['/assets/'])).toBe('FAIL')
  expect(await level({ pathNot: '^/assets/.*' }, ['/assets/'])).toBe('FAIL')
  expect(await level({ pathNot: '.*' }, ['/assets/'])).toBe('FAIL')
  expect(await level({ pathNot: [] }, ['/assets/'])).toBe('FAIL')
  expect(await level({ pathNot: 1 }, ['/assets/'])).toBe('FAIL')
  // Any other extra key fails even beside a declared prefix.
  expect(await level({ pathNot: '^/assets/', path: '^src/' }, ['/assets/'])).toBe('FAIL')
  expect(await level({ via: {} }, ['/assets/'])).toBe('FAIL')
})

test('alternate product layouts are diagnostic gaps, not scripts-only architecture passes', async () => {
  const root = fixture()
  rmSync(join(root, 'src'), { recursive: true })
  rmSync(join(root, '.dependency-cruiser.ts'))
  writeFileSync(join(root, 'package.json'), JSON.stringify({ bin: 'lib/cli.ts' }))
  expect((await inspectBoundaries(root, undefined, runner()))[0]?.level).toBe('FAIL')
})

test('source-root symlinks cannot escape even the read-only inventory', async () => {
  const root = fixture()
  const outside = fixture()
  rmSync(join(root, 'src'), { recursive: true })
  symlinkSync(join(outside, 'src'), join(root, 'src'), 'dir')
  const findings = await inspectBoundaries(root, undefined, runner())
  expect(findings[0]?.level).toBe('FAIL')
  expect(findings[0]?.message).toContain('Source inventory escapes')
})

test('an unavailable transpiler, empty, partial, unresolved or type-blind graph cannot pass', async () => {
  expect(
    (
      await inspectBoundaries(fixture(), undefined, runner({ transpilers: [{ name: 'typescript', available: false }] }))
    )[0]?.level
  ).toBe('FAIL')
  const partial = graph()
  partial.modules.pop()
  const unresolved = graph()
  required(required(unresolved.modules[0]).dependencies[0]).couldNotResolve = true
  const blind = graph()
  required(required(blind.modules[0]).dependencies[0]).dependencyTypes = []
  for (const evidence of [{ modules: [], summary: { violations: [] } }, partial, unresolved, blind])
    expect((await inspectBoundaries(fixture(), undefined, runner({ graph: evidence })))[0]?.level).toBe('FAIL')
})

test('missing native proof and unsupported execution shapes are diagnostic failures', async () => {
  const root = fixture()
  rmSync(join(root, 'src/tests/boundaries.test.ts'))
  expect((await inspectBoundaries(root, undefined, runner()))[0]?.level).toBe('FAIL')
  for (const pkg of [
    {
      devDependencies: { 'dependency-cruiser': '^18' },
      scripts: { prepare: 'bun install --frozen-lockfile --cwd tooling/depcruise', test: 'jest' }
    },
    { devDependencies: { 'dependency-cruiser': '^18' }, workspaces: ['packages/*'] }
  ]) {
    const workspace = fixture()
    writeFileSync(join(workspace, 'package.json'), JSON.stringify(pkg))
    expect((await inspectBoundaries(workspace, undefined, runner()))[0]?.level).toBe('FAIL')
  }
})

test('native proof rejects zero/skipped tests, surviving mutations and loader or unrelated failures', async () => {
  const noTests = { ...report(), numTotalTests: 0, numPassedTests: 0, testResults: [] }
  const skipped = report()
  skipped.numPassedTests = 0
  required(required(skipped.testResults[0]).assertionResults[0]).status = 'pending'
  for (const clean of [result(noTests), result(skipped), result(report(true), 1)])
    expect((await inspectBoundaries(fixture(), undefined, runner({ clean })))[0]?.level).toBe('FAIL')
  for (const mutated of [
    result(report()),
    result(report(true, 'Cannot find module original.ts'), 1),
    result(report(true, 'AssertionError: expected 2 to equal 3'), 1)
  ])
    expect((await inspectBoundaries(fixture(), undefined, runner({ mutated })))[0]?.level).toBe('FAIL')
})

test('positive and negative proof only mutate the disposable copy and cleanup it', async () => {
  const root = fixture()
  const original = readFileSync(join(root, '.dependency-cruiser.ts'), 'utf8')
  writeFileSync(join(root, '.env'), 'not copied\n')
  const run = runner()
  let snapshot = ''
  let calls = 0
  const findings = await inspectBoundaries(root, undefined, async (program, args, cwd) => {
    if (args[0] === 'run') {
      snapshot = cwd
      calls += 1
      expect(cwd).not.toBe(root)
      expect(() => readFileSync(join(cwd, '.env'))).toThrow()
      if (calls === 2) {
        const source = readFileSync(join(cwd, '.dependency-cruiser.ts'), 'utf8')
        expect(source).toContain('no-circular')
        expect(source).not.toContain('domain-does-not-import-cli')
      }
    }
    return run(program, args, cwd)
  })
  expect(findings[0]?.level).toBe('PASS')
  expect(calls).toBe(2)
  expect(readFileSync(join(root, '.dependency-cruiser.ts'), 'utf8')).toBe(original)
  expect(() => readFileSync(join(snapshot, 'package.json'))).toThrow()
})

test('failure proof needs a named removed rule in a newly failed assertion and no runtime errors', () => {
  const names = ['domain-does-not-import-cli']
  expect(provesBoundaryFailure(report(), report(true), [nativeCruise()], names)).toBe(true)
  expect(
    provesBoundaryFailure(report(), { ...report(true), numRuntimeErrorTestSuites: 1 }, [nativeCruise()], names)
  ).toBe(false)
  const other = report(true)
  required(required(other.testResults[0]).assertionResults[0]).fullName = 'not executed clean'
  expect(provesBoundaryFailure(report(), other, [nativeCruise()], names)).toBe(false)
  expect(
    provesBoundaryFailure(
      report(),
      report(true, 'AssertionError: timed out domain-does-not-import-cli'),
      [nativeCruise()],
      names
    )
  ).toBe(false)
})

test('configuration-presence assertions cannot substitute for an observed resolved native crossing', async () => {
  expect(provesBoundaryFailure(report(), report(true), [], ['domain-does-not-import-cli'])).toBe(false)
  const unresolved = nativeCruise()
  required(required(unresolved.modules[0]).dependencies[0]).couldNotResolve = true
  expect(provesBoundaryFailure(report(), report(true), [unresolved], ['domain-does-not-import-cli'])).toBe(false)
  expect((await inspectBoundaries(fixture(), undefined, runner({ observed: false })))[0]?.level).toBe('FAIL')
})

const workspaceFixture = (memberTest = 'vitest run') => {
  const root = fixture()
  rmSync(join(root, 'src'), { recursive: true })
  for (const path of ['apps/site/src', 'apps/site/scripts', 'apps/site/node_modules', 'apps/notes'])
    mkdirSync(join(root, path), { recursive: true })
  writeFileSync(
    join(root, 'package.json'),
    JSON.stringify({
      devDependencies: { 'dependency-cruiser': '^18' },
      scripts: { prepare: 'husky && bun install --frozen-lockfile --cwd tooling/depcruise', test: 'turbo run test' },
      workspaces: ['apps/*']
    })
  )
  writeFileSync(join(root, 'apps/site/package.json'), JSON.stringify({ scripts: { test: memberTest } }))
  writeFileSync(join(root, 'apps/site/src/data.ts'), "export const data = 'value'\n")
  writeFileSync(join(root, 'apps/site/scripts/boundaries.test.ts'), proofBody)
  return root
}
const workspaceGraph = () => ({
  modules: [
    { source: 'apps/site/src/data.ts', dependencies: [] },
    { source: 'apps/site/scripts/boundaries.test.ts', dependencies: [] }
  ],
  summary: { violations: [] }
})

test('workspace members are cruised and proved under their own bare Vitest entrypoint', async () => {
  const calls: { args: readonly string[]; cwd: string }[] = []
  const root = workspaceFixture()
  const findings = await inspectBoundaries(root, undefined, runner({ graph: workspaceGraph(), calls }))
  expect(findings[0]?.level).toBe('PASS')
  expect(findings[0]?.message).toContain('across 1 workspace members')
  expect(calls.find((call) => call.args.includes('--output-type'))?.args.slice(-2)).toEqual([
    'apps/site/src',
    'apps/site/scripts'
  ])
  const proofs = calls.filter((call) => call.args[0] === 'run')
  expect(proofs).toHaveLength(2)
  for (const proof of proofs) {
    expect(proof.cwd.endsWith('apps/site')).toBe(true)
    expect(proof.args.slice(0, 3)).toEqual(['run', 'test', 'scripts/boundaries.test.ts'])
  }
})

test('workspace links in the private snapshot resolve to the copy, installed packages to the real install', async () => {
  const root = workspaceFixture()
  const outside = tempDir('ki-boundary-installed-')
  temporary.push(outside)
  mkdirSync(join(root, 'apps/site/node_modules/@scope'), { recursive: true })
  symlinkSync('../../../notes', join(root, 'apps/site/node_modules/@scope/notes'))
  symlinkSync(outside, join(root, 'apps/site/node_modules/installed'))
  const run = runner({ graph: workspaceGraph() })
  let checked = false
  const findings = await inspectBoundaries(root, undefined, async (program, args, cwd) => {
    if (args[0] === 'run' && !checked) {
      checked = true
      const snapshot = dirname(dirname(cwd))
      expect(realpathSync(join(cwd, 'node_modules/@scope/notes'))).toBe(realpathSync(join(snapshot, 'apps/notes')))
      expect(realpathSync(join(cwd, 'node_modules/installed'))).toBe(realpathSync(outside))
    }
    return run(program, args, cwd)
  })
  expect(checked).toBe(true)
  expect(findings[0]?.level).toBe('PASS')
})

test('workspace members without a supported proof runner, unsupported patterns or partial graphs cannot pass', async () => {
  for (const memberTest of ['jest', 'bun test --coverage', 'bun test ./src'])
    expect(
      (await inspectBoundaries(workspaceFixture(memberTest), undefined, runner({ graph: workspaceGraph() })))[0]?.level
    ).toBe('FAIL')
  const partial = workspaceGraph()
  partial.modules.shift()
  expect((await inspectBoundaries(workspaceFixture(), undefined, runner({ graph: partial })))[0]?.level).toBe('FAIL')
  for (const workspaces of [['apps/**'], { packages: ['apps/*'] }]) {
    const root = workspaceFixture()
    writeFileSync(
      join(root, 'package.json'),
      JSON.stringify({ devDependencies: { 'dependency-cruiser': '^18' }, scripts: { test: 'vitest run' }, workspaces })
    )
    expect((await inspectBoundaries(root, undefined, runner({ graph: workspaceGraph() })))[0]?.level).toBe('FAIL')
  }
  const root = workspaceFixture()
  const outside = fixture()
  symlinkSync(outside, join(root, 'apps/escape'), 'dir')
  const findings = await inspectBoundaries(root, undefined, runner({ graph: workspaceGraph() }))
  expect(findings[0]?.message).toContain('Workspace member escapes')
})

test('a graph without relative type-only imports does not need a type-only edge', async () => {
  const root = fixture()
  writeFileSync(join(root, 'src/main.ts'), "import { value } from './types.ts'\nexport const main = value\n")
  const untyped = graph()
  required(required(untyped.modules[0]).dependencies[0]).dependencyTypes = ['local', 'import']
  expect((await inspectBoundaries(root, undefined, runner({ graph: untyped })))[0]?.level).toBe('PASS')
})

test("a bare bun test entrypoint proves boundaries through Bun's JUnit report", async () => {
  const root = fixture()
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
  writeFileSync(join(root, 'package.json'), JSON.stringify({ ...pkg, scripts: { ...pkg.scripts, test: 'bun test' } }))
  const calls: { args: readonly string[]; cwd: string }[] = []
  expect((await inspectBoundaries(root, undefined, runner({ calls })))[0]?.level).toBe('PASS')
  const proofs = calls.filter((call) => call.args[0] === 'test')
  expect(proofs).toHaveLength(2)
  for (const proof of proofs) {
    expect(proof.args.slice(0, 3)).toEqual(['test', './src/tests/boundaries.test.ts', '--reporter=junit'])
    expect(proof.args[3]).toMatch(/^--reporter-outfile=.*boundaries\.xml$/)
  }
  for (const mutated of [result(report()), result(report(true, 'AssertionError: expected 2 to equal 3'), 1)])
    expect((await inspectBoundaries(root, undefined, runner({ mutated })))[0]?.level).toBe('FAIL')
})

test('a workspace member proves under its own bun test entrypoint when its path filters select the test', async () => {
  for (const memberTest of ['bun test', 'bun test scripts', 'bun test ./scripts/ ./src']) {
    const calls: { args: readonly string[]; cwd: string }[] = []
    const findings = await inspectBoundaries(
      workspaceFixture(memberTest),
      undefined,
      runner({ graph: workspaceGraph(), calls })
    )
    expect(findings[0]?.level).toBe('PASS')
    const proofs = calls.filter((call) => call.args[0] === 'test')
    expect(proofs).toHaveLength(2)
    for (const proof of proofs) {
      expect(proof.cwd.endsWith('apps/site')).toBe(true)
      expect(proof.args[1]).toBe('./scripts/boundaries.test.ts')
    }
  }
})

test('Bun JUnit reports keep executed, skipped and failed assertions and fail closed on runtime errors', () => {
  const parsed = junitReport(`<?xml version="1.0" encoding="UTF-8"?>
<testsuites name="bun test" tests="3" assertions="2" failures="1" skipped="1">
  <testsuite name="src/boundaries.test.ts" file="src/boundaries.test.ts" tests="3">
    <testsuite name="boundaries" file="src/boundaries.test.ts" line="2" tests="3">
      <testcase name="resolves the graph" classname="boundaries" file="src/boundaries.test.ts" line="3" assertions="1" />
      <testcase name="rejects a crossing" classname="boundaries" file="src/boundaries.test.ts" line="4" assertions="1">
        <failure type="AssertionError" message="expect(received).toContain(expected)">AssertionError: expect(received).toContain(expected)&#10;&#10;Expected to contain: &quot;core-not-cli&quot;&#10;</failure>
      </testcase>
      <testcase name="later" classname="boundaries" file="src/boundaries.test.ts" line="5" assertions="0">
        <skipped />
      </testcase>
    </testsuite>
  </testsuite>
</testsuites>
`)
  expect(parsed).toMatchObject({ success: false, numTotalTests: 3, numPassedTests: 1, numFailedTests: 1 })
  const assertions = required(parsed.testResults[0]).assertionResults
  expect(assertions.map((assertion) => assertion.status)).toEqual(['passed', 'failed', 'skipped'])
  expect(assertions[1]?.fullName).toBe('src/boundaries.test.ts > boundaries > rejects a crossing')
  expect(assertions[1]?.failureMessages?.[0]).toContain('AssertionError: expect(received)')
  expect(assertions[1]?.failureMessages?.[0]).toContain('"core-not-cli"')
  const errored = junitReport(
    '<testsuites tests="1" failures="0"><testsuite file="a.test.ts"><testcase name="a" file="a.test.ts"><error message="boom" /></testcase></testsuite></testsuites>'
  )
  expect(errored).toMatchObject({ success: false, numFailedTests: 1, numRuntimeErrorTestSuites: 1 })
  expect(errored.testResults[0]?.assertionResults[0]?.failureMessages).toEqual(['boom'])
  expect(() => junitReport('not a report')).toThrow('no testsuites element')
})

const flatMember = (tsconfig?: string) => {
  const root = workspaceFixture()
  mkdirSync(join(root, 'apps/flat'), { recursive: true })
  writeFileSync(join(root, 'apps/flat/package.json'), JSON.stringify({ scripts: { test: 'vitest run' } }))
  writeFileSync(join(root, 'apps/flat/main.ts'), "export const main = 'flat'\n")
  if (tsconfig !== undefined) writeFileSync(join(root, 'apps/flat/tsconfig.json'), tsconfig)
  return root
}
const flatGraph = () => {
  const base = workspaceGraph()
  return {
    ...base,
    modules: [...base.modules, { source: 'apps/flat/main.ts', dependencies: [] }]
  }
}

test('a package keeping its sources flat in its own folder is cruised from its tsconfig include', async () => {
  const calls: { args: readonly string[]; cwd: string }[] = []
  const root = flatMember('{\n  // comments are fine\n  "include": ["**/*.ts"],\n  "exclude": ["node_modules"]\n}\n')
  const findings = await inspectBoundaries(root, undefined, runner({ graph: flatGraph(), calls }))
  expect(findings[0]?.level).toBe('PASS')
  const cruise = calls.find((call) => call.args.includes('--output-type'))?.args ?? []
  expect(cruise).toContain('apps/flat')
  // The flat member's tree is audited: a file it holds that the graph never read fails the audit.
  const partial = flatGraph()
  partial.modules = partial.modules.filter((module) => module.source !== 'apps/flat/main.ts')
  expect((await inspectBoundaries(root, undefined, runner({ graph: partial })))[0]?.level).toBe('FAIL')
})

test('member roots follow tsconfig include and rootDir, and src and scripts stay cruised', async () => {
  const root = flatMember(
    '{ "include": ["lib/**/*", "main.ts", "../outside/*.ts"], "compilerOptions": { "rootDir": "." } }'
  )
  expect((await memberSourceRoots(root, 'apps/flat')).sort()).toEqual(
    ['apps/flat', 'apps/flat/lib', 'apps/flat/scripts', 'apps/flat/src'].sort()
  )
  // No readable tsconfig: the conventional folders only, as before.
  expect(await memberSourceRoots(workspaceFixture(), 'apps/site')).toEqual(['apps/site/src', 'apps/site/scripts'])
  const calls: { args: readonly string[]; cwd: string }[] = []
  const site = workspaceFixture()
  expect((await inspectBoundaries(site, undefined, runner({ graph: workspaceGraph(), calls })))[0]?.level).toBe('PASS')
  expect(calls.find((call) => call.args.includes('--output-type'))?.args.slice(-2)).toEqual([
    'apps/site/src',
    'apps/site/scripts'
  ])
})

test('gitignored build output under a cruised root is not source', async () => {
  const root = flatMember('{ "include": ["**/*.ts"] }')
  mkdirSync(join(root, 'apps/flat/dist'), { recursive: true })
  writeFileSync(join(root, 'apps/flat/dist/main.js'), 'export const built = 1\n')
  // Without Git ignoring it, a built file the ruleset excludes reads as a source file the graph lacks.
  expect((await inspectBoundaries(root, undefined, runner({ graph: flatGraph() })))[0]?.level).toBe('FAIL')
  writeFileSync(join(root, '.gitignore'), 'dist/\n')
  execFileSync('git', ['init', '-q'], { cwd: root })
  expect((await inspectBoundaries(root, undefined, runner({ graph: flatGraph() })))[0]?.level).toBe('PASS')
  // An ignored source file is the checker's to leave out, but a tracked-style file beside it still counts.
  writeFileSync(join(root, 'apps/flat/extra.ts'), 'export const extra = 1\n')
  expect((await inspectBoundaries(root, undefined, runner({ graph: flatGraph() })))[0]?.level).toBe('FAIL')
})

const withModules = (...sources: string[]) => {
  const value = graph()
  value.modules.push(...sources.map((source) => ({ source, dependencies: [] })))
  return value
}
const writeAll = (root: string, files: Record<string, string>) => {
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), text)
  }
}
const git = (root: string, ...args: string[]) => execFileSync('git', ['-C', root, ...args], { stdio: 'ignore' })

test('the proof is what a test runs, so another test named for boundaries beside it is not a second proof', async () => {
  const root = fixture()
  writeAll(root, {
    'src/tests/import-boundaries.test.ts': "import { test } from 'bun:test'\n// import purity of install code\n"
  })
  const calls: { args: readonly string[]; cwd: string }[] = []
  const both = runner({ calls, graph: withModules('src/tests/import-boundaries.test.ts') })
  expect((await inspectBoundaries(root, undefined, both))[0]?.level).toBe('PASS')
  expect(
    calls.filter((call) => call.args[0] === 'run').every((call) => call.args.includes('src/tests/boundaries.test.ts'))
  ).toBe(true)
  expect(
    calls
      .filter((call) => call.args[0] === 'run')
      .every((call) => !call.args.includes('src/tests/import-boundaries.test.ts'))
  ).toBe(true)
})

test('a proof under any file name is found by its cruiser run, and a lookalike name without one is not', async () => {
  const root = fixture()
  rmSync(join(root, 'src/tests/boundaries.test.ts'))
  writeAll(root, { 'src/tests/import-boundaries.test.ts': '// import purity only\n' })
  expect((await inspectBoundaries(root, undefined, runner()))[0]?.level).toBe('FAIL')
  writeAll(root, { 'src/tests/architecture.test.ts': proofBody })
  const proved = runner({ graph: withModules('src/tests/import-boundaries.test.ts', 'src/tests/architecture.test.ts') })
  expect((await inspectBoundaries(root, undefined, proved))[0]?.level).toBe('PASS')
})

test('two proofs under different entrypoints still fail, and a member proof must be run by the root test script', async () => {
  const split = workspaceFixture()
  writeAll(split, {
    'src/other.test.ts': proofBody,
    'package.json': JSON.stringify({
      devDependencies: { 'dependency-cruiser': '^18' },
      scripts: { prepare: 'bun install --frozen-lockfile --cwd tooling/depcruise', test: 'vitest run' },
      workspaces: ['apps/*']
    })
  })
  expect((await inspectBoundaries(split, undefined, runner({ graph: workspaceGraph() })))[0]?.level).toBe('FAIL')
  for (const [test, level] of [
    ['turbo run test', 'PASS'],
    ['bun run self:verify && turbo run test', 'PASS'],
    ['bun run --cwd apps/site test && bun test catalogue.test.ts', 'PASS'],
    ['echo nothing', 'FAIL']
  ] as const) {
    const root = workspaceFixture()
    writeAll(root, {
      'package.json': JSON.stringify({
        devDependencies: { 'dependency-cruiser': '^18' },
        scripts: { prepare: 'bun install --frozen-lockfile --cwd tooling/depcruise', test },
        workspaces: ['apps/*']
      })
    })
    expect((await inspectBoundaries(root, undefined, runner({ graph: workspaceGraph() })))[0]?.level).toBe(level)
  }
})

test('gitignored output and vendored copies are never source, and stay out of the cruised graph', async () => {
  const root = workspaceFixture()
  git(root, 'init', '-q')
  writeAll(root, {
    '.gitignore': 'dist/\nstorybook-static/\n',
    'apps/site/tsconfig.json': JSON.stringify({ include: ['vite.config.ts', 'src'] }),
    'apps/site/vite.config.ts': 'export default {}\n',
    'apps/site/dist/assets/bundle.js': 'export const built = 1\n',
    'apps/site/storybook-static/main.js': 'export const book = 1\n',
    'package.json': JSON.stringify({
      devDependencies: { 'dependency-cruiser': '^18' },
      scripts: {
        prepare: 'bun install --frozen-lockfile --cwd tooling/depcruise',
        'self:stoa:verify': 'bun packages/stoa/tooling/lock.js verify',
        test: 'bun run self:stoa:verify && turbo run test'
      },
      workspaces: ['apps/*', 'packages/stoa-site']
    })
  })
  writeAll(root, { 'stoa-lock.json': JSON.stringify(vendorTree(root)) })
  const calls: { args: readonly string[]; cwd: string }[] = []
  const cruised = workspaceGraph()
  cruised.modules.push({ source: 'apps/site/vite.config.ts', dependencies: [] })
  const findings = await inspectBoundaries(root, undefined, runner({ graph: cruised, calls }))
  expect(findings[0]?.level).toBe('PASS')
  const args = required(calls.find((call) => call.args.includes('--output-type'))).args
  const exclude = required(args[args.indexOf('--exclude') + 1])
  for (const path of ['apps/site/dist/assets/bundle.js', 'apps/site/storybook-static/main.js'])
    expect(new RegExp(exclude).test(path)).toBe(true)
  expect(new RegExp(exclude).test('packages/stoa-site/src/page.js')).toBe(true)
  expect(new RegExp(exclude).test('apps/site/src/data.ts')).toBe(false)
  expect(args.filter((arg) => arg.startsWith('packages/'))).toEqual([])
})

const digest = 'a'.repeat(64)
const sha = (text: string) => createHash('sha256').update(text).digest('hex')
const TOOL = 'bun packages/stoa/tooling/lock.js verify'
const verifying = JSON.stringify({ scripts: { 'self:stoa:verify': TOOL, test: 'bun run self:stoa:verify' } })

/** Writes a real vendored tree, `packages/stoa/` and `packages/stoa-site/`, and returns the lock that records it. */
const vendorTree = (root: string, extra: Record<string, unknown> = {}) => {
  const trees: Record<string, Record<string, string>> = {
    stoa: { 'package.json': '{"name":"stoa"}\n', 'tooling/lock.js': 'export {}\n' },
    'stoa-site': { 'package.json': '{"name":"stoa-site"}\n', 'src/page.js': 'export const page = 1\n' }
  }
  const files: Record<string, Record<string, string>> = {}
  for (const [folder, tree] of Object.entries(trees)) {
    const hashes: Record<string, string> = {}
    for (const [path, text] of Object.entries(tree)) {
      writeAll(root, { [`packages/${folder}/${path}`]: text })
      hashes[path] = sha(text)
    }
    files[folder] = hashes
  }
  return { version: 2, packages: ['stoa', 'stoa-site'], files, ...extra }
}

const oneFileLock = () => JSON.stringify({ version: 1, files: { 'tooling/lock.js': sha('export {}\n') } })

test('a well-formed lock the repository verifies, matching its tree, names the vendored units', async () => {
  const root = fixture()
  writeAll(root, { 'package.json': verifying, 'package-lock.json': JSON.stringify({ packages: { foo: {} } }) })
  writeAll(root, { 'stoa-lock.json': JSON.stringify(vendorTree(root)) })
  expect((await vendoredCopies(root)).sort()).toEqual(['packages/stoa', 'packages/stoa-site'])
  const one = fixture()
  writeAll(one, {
    'package.json': verifying,
    'packages/stoa/tooling/lock.js': 'export {}\n',
    'stoa-lock.json': oneFileLock()
  })
  expect(await vendoredCopies(one)).toEqual(['packages/stoa'])
  const direct = fixture()
  writeAll(direct, {
    'package.json': JSON.stringify({ scripts: { test: `echo start && ${TOOL}` } }),
    'packages/stoa/tooling/lock.js': 'export {}\n',
    'stoa-lock.json': oneFileLock()
  })
  expect(await vendoredCopies(direct)).toEqual(['packages/stoa'])
})

test('a lock unit path counts only inside a folder the lock itself vendors', async () => {
  const root = fixture()
  writeAll(root, { 'package.json': verifying })
  const lock = vendorTree(root, {
    storybook: { path: 'packages/stoa/storybook', files: {} },
    elsewhere: { path: 'apps/site/vendor/stoa-storybook' },
    other: { path: 'packages/other/src' },
    escape: { path: 'packages/stoa/../../outside' },
    absolute: { path: '/etc' }
  })
  writeAll(root, { 'stoa-lock.json': JSON.stringify(lock) })
  expect((await vendoredCopies(root)).sort()).toEqual([
    'packages/stoa',
    'packages/stoa-site',
    'packages/stoa/storybook'
  ])
})

test('NEGATIVE: a lock file name alone, or a lock that is not the vendoring contract, vendors nothing', async () => {
  for (const [label, lock] of [
    ['not JSON', '{'],
    ['another tool lock', JSON.stringify({ version: 1, skills: { archify: { computedHash: digest } } })],
    ['no version', JSON.stringify({ packages: ['stoa'], files: { stoa: { 'a.js': digest } } })],
    ['empty object', '{}'],
    ['array', '[]'],
    ['version 1 without hashes', JSON.stringify({ version: 1 })],
    ['version 1 with a non-digest hash', JSON.stringify({ version: 1, files: { 'a.js': 'x' } })],
    [
      'version 2 listing a folder of another name',
      JSON.stringify({ version: 2, packages: ['other'], files: { other: { 'a.js': digest } } })
    ],
    [
      'version 2 with files not grouped by its folders',
      JSON.stringify({ version: 2, packages: ['stoa', 'stoa-site'], files: { stoa: { 'a.js': digest } } })
    ],
    [
      'version 2 with an unsafe folder',
      JSON.stringify({
        version: 2,
        packages: ['stoa', '../x'],
        files: { stoa: { 'a.js': digest }, '../x': { 'a.js': digest } }
      })
    ],
    [
      'version 2 with a path-escaping hash key',
      JSON.stringify({ version: 2, packages: ['stoa'], files: { stoa: { '../a.js': digest } } })
    ]
  ] as const) {
    const root = fixture()
    writeAll(root, {
      'stoa-lock.json': lock,
      'package.json': verifying,
      'packages/stoa/tooling/lock.js': 'export {}\n'
    })
    expect(await vendoredCopies(root), label).toEqual([])
  }
})

test('NEGATIVE: a well-formed lock the repository does not verify, or no manifest at all, vendors nothing', async () => {
  for (const manifest of [
    JSON.stringify({ scripts: { test: 'vitest run' } }),
    JSON.stringify({ scripts: { 'self:stoa:verify': TOOL, test: 'vitest run' } }),
    JSON.stringify({
      scripts: { 'self:other:verify': 'bun packages/other/tooling/lock.js verify', test: 'bun run self:other:verify' }
    }),
    JSON.stringify({})
  ]) {
    const root = fixture()
    writeAll(root, { 'package.json': manifest })
    writeAll(root, { 'stoa-lock.json': JSON.stringify(vendorTree(root)) })
    expect(await vendoredCopies(root)).toEqual([])
  }
  const bare = fixture()
  writeAll(bare, { 'stoa-lock.json': JSON.stringify(vendorTree(bare)) })
  expect(await vendoredCopies(bare)).toEqual([])
})

test('NEGATIVE: a verify token inside echo, a quotation, a comment or an argument is not a verifier', async () => {
  for (const test of [
    'echo self:stoa:verify',
    'echo "bun run self:stoa:verify"',
    "echo 'bun run self:stoa:verify'",
    'vitest run # bun run self:stoa:verify',
    'vitest run --reporter self:stoa:verify',
    `echo ${TOOL}`,
    'bun test self:stoa:verify'
  ]) {
    const root = fixture()
    writeAll(root, { 'package.json': JSON.stringify({ scripts: { 'self:stoa:verify': TOOL, test } }) })
    writeAll(root, { 'stoa-lock.json': JSON.stringify(vendorTree(root)) })
    expect(await vendoredCopies(root), test).toEqual([])
  }
  const fake = fixture()
  writeAll(fake, {
    'package.json': JSON.stringify({ scripts: { test: 'echo self:fake:verify' } }),
    'fake-lock.json': JSON.stringify({ version: 1, files: { 'never-exists.ts': digest } })
  })
  expect(await vendoredCopies(fake)).toEqual([])
})

test('NEGATIVE: a verify script that is not the vendoring tool, or points at a missing file, is not a verifier', async () => {
  for (const verify of [
    'echo ok',
    'bun packages/stoa/tooling/missing.js verify',
    'bun packages/stoa/tooling/lock.js',
    'bun packages/other/tooling/lock.js verify',
    'bun ../outside.js verify',
    'bun "packages/stoa/tooling/lock.js" verify'
  ]) {
    const root = fixture()
    writeAll(root, {
      'package.json': JSON.stringify({ scripts: { 'self:stoa:verify': verify, test: 'bun run self:stoa:verify' } })
    })
    writeAll(root, { 'stoa-lock.json': JSON.stringify(vendorTree(root)) })
    expect(await vendoredCopies(root), verify).toEqual([])
  }
  const absent = fixture()
  writeAll(absent, { 'package.json': JSON.stringify({ scripts: { test: 'bun run self:stoa:verify' } }) })
  writeAll(absent, { 'stoa-lock.json': JSON.stringify(vendorTree(absent)) })
  expect(await vendoredCopies(absent)).toEqual([])
})

test('NEGATIVE: a lock whose files are missing or differ from its recorded hashes vendors nothing', async () => {
  const missing = fixture()
  writeAll(missing, { 'package.json': verifying })
  const lock = vendorTree(missing)
  lock.files.stoa = { ...lock.files.stoa, 'never-exists.ts': digest }
  writeAll(missing, { 'stoa-lock.json': JSON.stringify(lock) })
  expect(await vendoredCopies(missing)).toEqual([])
  const edited = fixture()
  writeAll(edited, { 'package.json': verifying })
  writeAll(edited, { 'stoa-lock.json': JSON.stringify(vendorTree(edited)) })
  writeAll(edited, { 'packages/stoa-site/src/page.js': 'export const page = 2\n' })
  expect(await vendoredCopies(edited)).toEqual([])
})

test('NEGATIVE: a lock-excluded folder returns to the source checks when its lock is not verified', async () => {
  const root = workspaceFixture()
  writeAll(root, {
    'package.json': JSON.stringify({
      devDependencies: { 'dependency-cruiser': '^18' },
      scripts: {
        prepare: 'bun install --frozen-lockfile --cwd tooling/depcruise',
        test: 'echo self:stoa:verify && turbo run test',
        'self:stoa:verify': TOOL
      },
      workspaces: ['apps/*', 'packages/stoa-site']
    })
  })
  writeAll(root, { 'stoa-lock.json': JSON.stringify(vendorTree(root)) })
  const calls: { args: readonly string[]; cwd: string }[] = []
  await inspectBoundaries(root, undefined, runner({ graph: workspaceGraph(), calls }))
  const args = calls.find((call) => call.args.includes('--output-type'))?.args ?? []
  const exclude = args[args.indexOf('--exclude') + 1]
  expect(exclude === undefined || !new RegExp(exclude).test('packages/stoa-site/src/page.js')).toBe(true)
})

test('a root entrypoint may run the vendored packages verify steps and then its runner, and nothing looser', async () => {
  const lock = (root: string) => writeAll(root, { 'stoa-lock.json': oneFileLock() })
  const verify = { 'self:stoa:verify': TOOL, 'self:kg:verify': 'bun packages/knowledge-graph/src/vendor.ts verify' }
  const cases: [string, 'PASS' | 'FAIL'][] = [
    ['vitest run', 'PASS'],
    ['bun run self:stoa:verify && vitest run', 'PASS'],
    ['bun run self:stoa:verify && bun run self:kg:verify && vitest run', 'PASS'],
    ['bun run self:stoa:verify && bun test', 'PASS'],
    ['vitest run && bun run self:stoa:verify', 'FAIL'],
    ['bun run self:stoa:verify && echo ready && vitest run', 'FAIL'],
    ['echo ready && vitest run', 'FAIL'],
    ['bun run self:stoa:verify || vitest run', 'FAIL'],
    ['bun run self:stoa:verify; vitest run', 'FAIL'],
    ['bun run self:stoa:verify && vitest run --coverage', 'FAIL'],
    ['bun run self:stoa:verify', 'FAIL'],
    ['bun run self:other:verify && vitest run', 'FAIL']
  ]
  for (const [script, level] of cases) {
    const root = fixture()
    writeAll(root, {
      'packages/stoa/tooling/lock.js': 'export {}\n',
      'packages/knowledge-graph/src/vendor.ts': 'export {}\n',
      'knowledge-graph-lock.json': oneFileLock(),
      'package.json': JSON.stringify({
        devDependencies: { 'dependency-cruiser': '^18' },
        scripts: {
          prepare: 'bun install --frozen-lockfile --cwd tooling/depcruise',
          'self:other:verify': 'bun packages/other/tooling/lock.js verify',
          ...verify,
          test: script
        }
      })
    })
    lock(root)
    const calls: { args: readonly string[]; cwd: string }[] = []
    expect([script, (await inspectBoundaries(root, undefined, runner({ calls })))[0]?.level]).toEqual([script, level])
    // Vitest still runs through the entrypoint, verify steps and all, with the proof's arguments on its runner.
    if (level === 'PASS' && script.endsWith('vitest run'))
      expect(calls.filter((call) => call.args[0] === 'run').map((call) => call.args[1])).toEqual(['test', 'test'])
  }
  // A verify step counts only for a vendored copy: its lock at the root and a script that is exactly its tool's verify.
  for (const [files, scripts] of [
    [{}, verify],
    [{ 'stoa-lock.json': oneFileLock() }, { 'self:stoa:verify': 'bun packages/stoa/tooling/lock.js verify && true' }],
    [{ 'stoa-lock.json': oneFileLock() }, { 'self:stoa:verify': 'bun packages/elsewhere/lock.js verify' }],
    [{ 'stoa-lock.json': oneFileLock() }, { 'self:stoa:verify': 'bun packages/stoa/tooling/missing.js verify' }],
    [{ 'stoa-lock.json': oneFileLock() }, { 'self:stoa:verify': 'echo verify' }]
  ] as const) {
    const root = fixture()
    rmSync(join(root, 'stoa-lock.json'), { force: true })
    writeAll(root, {
      ...files,
      'packages/stoa/tooling/lock.js': 'export {}\n',
      'package.json': JSON.stringify({
        devDependencies: { 'dependency-cruiser': '^18' },
        scripts: {
          prepare: 'bun install --frozen-lockfile --cwd tooling/depcruise',
          ...scripts,
          test: 'bun run self:stoa:verify && vitest run'
        }
      })
    })
    expect((await inspectBoundaries(root, undefined, runner()))[0]?.level).toBe('FAIL')
  }
})

test('a member proof runs from a root script of verify steps and then turbo run test', async () => {
  const root = workspaceFixture()
  writeAll(root, {
    'packages/stoa/tooling/lock.js': 'export {}\n',
    'packages/knowledge-graph/src/vendor.ts': 'export {}\n',
    'stoa-lock.json': oneFileLock(),
    'knowledge-graph-lock.json': oneFileLock(),
    'package.json': JSON.stringify({
      devDependencies: { 'dependency-cruiser': '^18' },
      scripts: {
        prepare: 'bun install --frozen-lockfile --cwd tooling/depcruise',
        'self:stoa:verify': TOOL,
        'self:kg:verify': 'bun packages/knowledge-graph/src/vendor.ts verify',
        test: 'bun run self:stoa:verify && bun run self:kg:verify && turbo run test'
      },
      workspaces: ['apps/*']
    })
  })
  expect((await inspectBoundaries(root, undefined, runner({ graph: workspaceGraph() })))[0]?.level).toBe('PASS')
})
