import { afterEach, expect, test } from 'bun:test'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import type { AuditOutcome, RubricFamily } from '../../shared/rubric.ts'
import {
  createPackagesSession,
  listDeclaration,
  type PackagesContext,
  publishesSyncParagraph
} from '../contexts/packages.ts'
import catalogue from './index.ts'

const temporaryDirectories: string[] = []
afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) rmSync(directory, { recursive: true, force: true })
})

const SYNC = `## The sync rule

> \`packages/demo/\` is a vendored copy at the release in \`demo-lock.json\`. Never edit it here.
> Re-vendor with \`sync\`; \`verify\` fails the build on any local edit; \`drift\` shows what changed, to accept
> with \`sync\` or reject with \`defer\`.
`

const fixture = (): string => {
  const repository = tempDir('ki-repo-packages-')
  temporaryDirectories.push(repository)
  mkdirSync(join(repository, 'packages', 'demo'), { recursive: true })
  mkdirSync(join(repository, 'apps', 'storybook'), { recursive: true })
  writeFileSync(join(repository, 'apps', 'storybook', 'package.json'), '{"scripts":{"build":"storybook build"}}\n')
  writeFileSync(join(repository, 'packages', 'demo', 'package.json'), '{"name":"demo","version":"1.2.0"}\n')
  writeFileSync(join(repository, 'packages', 'demo', 'tsconfig.json'), '{"compilerOptions":{"checkJs":true}}\n')
  writeFileSync(join(repository, 'CHANGELOG.md'), '# Changelog\n\n## Unreleased\n\n## 1.2.0\n\n- Added.\n')
  writeFileSync(join(repository, 'AGENTS.md'), `# Working here\n\n${SYNC}`)
  return repository
}

const run = (repository: string, configuration: Record<string, unknown> = { package: 'demo' }) => {
  const session = createPackagesSession({
    mode: 'audit',
    repository,
    userHome: tmpdir(),
    configuration,
    packageScriptClaims: []
  })
  const context = session.subjects[0]?.context() as PackagesContext
  const outcomes = new Map<string, readonly AuditOutcome[]>()
  for (const family of catalogue.families as readonly RubricFamily<PackagesContext, PackagesContext>[])
    for (const item of family.items)
      if (item.mechanical) outcomes.set(item.code, item.mechanical.audit.run(family.selectContext(context)))
  return { context, session, statuses: (code: string) => outcomes.get(code)?.map((outcome) => outcome.status) }
}

test('the catalogue declares its families and criteria in order', () => {
  expect(catalogue.contract).toBe(1)
  expect(catalogue.name).toBe('ki-repo-packages')
  expect(catalogue.families.map((family) => family.code)).toEqual(['CONFIG', 'PKG', 'CONSUMER', 'RUBRIC'])
  const codes = catalogue.families.flatMap((family) => (family.items as readonly { code: string }[]).map((i) => i.code))
  expect(codes).toEqual([
    'CONFIG-1',
    'CONFIG-2',
    'CONFIG-3',
    'CONFIG-4',
    'PKG-1',
    'PKG-2',
    'PKG-3',
    'PKG-4',
    'PKG-5',
    'PKG-6',
    'PKG-7',
    'PKG-8',
    'PKG-J1',
    'PKG-J2',
    'PKG-J3',
    'PKG-J4',
    'PKG-J5',
    'PKG-J6',
    'CONSUMER-1',
    'CONSUMER-2',
    'CONSUMER-3',
    'CONSUMER-4',
    'CONSUMER-5',
    'CONSUMER-6',
    'CONSUMER-J1',
    'CONSUMER-J2',
    'CONSUMER-J3',
    'RUBRIC-1'
  ])
})

test('a conforming package repository passes every mechanical criterion and proposes nothing', () => {
  const { statuses, session } = run(fixture(), { packages: ['demo'] })
  for (const code of [
    'CONFIG-1',
    'CONFIG-2',
    'CONFIG-3',
    'CONFIG-4',
    'PKG-1',
    'PKG-2',
    'PKG-3',
    'PKG-4',
    'PKG-5',
    'PKG-6'
  ])
    expect(statuses(code)).toEqual(['PASS'])
  expect(statuses('PKG-7')).toEqual(['NOT_APPLICABLE'])
  expect(session.proposal()).toEqual({ writes: [] })
})

test('a missing or unset package fails CONFIG-1 and leaves the package checks not applicable', () => {
  const repository = fixture()
  expect(run(repository, {}).statuses('CONFIG-1')).toEqual(['VIOLATION'])
  expect(run(repository, { package: '../demo' }).context.declaration).toBe('invalid')
  expect(run(repository, { package: 'demo', packages: ['demo'] }).statuses('CONFIG-1')).toEqual(['VIOLATION'])
  expect(run(repository, { packages: [] }).context.declarationFault).toContain('non-empty list')
  const missing = run(repository, { package: 'absent' })
  expect(missing.statuses('CONFIG-1')).toEqual(['VIOLATION'])
  for (const code of ['PKG-1', 'PKG-2', 'PKG-4', 'PKG-5']) expect(missing.statuses(code)).toEqual(['NOT_APPLICABLE'])
  expect(run(repository, { package: 'demo', profile: 'x' }).statuses('CONFIG-2')).toEqual(['VIOLATION'])
  expect(run(repository, { packages: ['demo'] }).statuses('CONFIG-2')).toEqual(['PASS'])
})

test('several packages, one per layer, are each checked and release together', () => {
  const repository = fixture()
  mkdirSync(join(repository, 'packages', 'demo-tokens'), { recursive: true })
  writeFileSync(
    join(repository, 'packages', 'demo-tokens', 'package.json'),
    '{"name":"demo-tokens","version":"1.2.0"}\n'
  )
  const several = { packages: ['demo', 'demo-tokens'] }
  const first = run(repository, several)
  expect(first.statuses('CONFIG-1')).toEqual(['PASS', 'PASS'])
  expect(first.statuses('PKG-1')).toEqual(['PASS', 'PASS'])
  expect(first.statuses('PKG-2')).toEqual(['PASS'])
  expect(first.statuses('PKG-4')).toEqual(['PASS', 'VIOLATION'])
  expect(first.statuses('PKG-5')).toEqual(['PASS', 'NOT_APPLICABLE'])
  writeFileSync(join(repository, 'AGENTS.md'), `# Working here\n\n${SYNC}\n${SYNC.replaceAll('demo', 'demo-tokens')}`)
  expect(run(repository, several).statuses('PKG-4')).toEqual(['PASS', 'PASS'])
  writeFileSync(
    join(repository, 'packages', 'demo-tokens', 'package.json'),
    '{"name":"demo-tokens","version":"1.3.0"}\n'
  )
  const drifted = run(repository, several)
  expect(drifted.statuses('PKG-1')).toEqual(['PASS', 'PASS', 'VIOLATION'])
  expect(drifted.statuses('PKG-2')).toEqual(['NOT_APPLICABLE'])
  expect(run(repository, { packages: ['demo', 'absent'] }).statuses('CONFIG-1')).toEqual(['PASS', 'VIOLATION'])
})

test('a repository with no Storybook passes every check without a warning', () => {
  const repository = fixture()
  rmSync(join(repository, 'apps'), { recursive: true })
  const result = run(repository)
  expect(result.statuses('PKG-3')).toEqual(['NOT_APPLICABLE'])
  for (const code of ['PKG-1', 'PKG-2', 'PKG-4', 'PKG-5', 'PKG-6', 'PKG-7'])
    expect(result.statuses(code)).not.toContain('VIOLATION')
  // The other checks keep their strictness without a Storybook.
  writeFileSync(join(repository, 'CHANGELOG.md'), '# Changelog\n\n## 1.1.0\n')
  writeFileSync(join(repository, 'AGENTS.md'), '# Working here\n')
  const broken = run(repository)
  expect(broken.statuses('PKG-2')).toEqual(['VIOLATION'])
  expect(broken.statuses('PKG-4')).toEqual(['VIOLATION'])
  // A retired workbench is still reported, with or without a Storybook.
  mkdirSync(join(repository, 'apps', 'workbench'), { recursive: true })
  expect(run(repository).statuses('PKG-3')).toEqual(['NOT_APPLICABLE', 'VIOLATION'])
})

test('the Storybook judgment obligations apply only where a Storybook is kept', () => {
  const items = new Map<string, { description: string; judgment?: { prompt: string; guidance: string } }>()
  for (const family of catalogue.families as readonly RubricFamily<PackagesContext, PackagesContext>[])
    for (const item of family.items) items.set(item.code, item as never)
  const j3 = items.get('PKG-J3')?.judgment
  const j5 = items.get('PKG-J5')?.judgment
  // A retained Storybook keeps its per-unit story, input, event and review obligations, and its manifest-derived docs.
  expect(j3?.prompt).toMatch(/where the repository keeps a Storybook/)
  expect(j3?.prompt).toMatch(/exactly one story with editable inputs and logged events/)
  expect(j3?.prompt).toMatch(/reviewed there/)
  expect(j5?.prompt).toMatch(/where the repository keeps a Storybook.*controls and docs/)
  // An absent Storybook asks for none of it: only the mechanical PKG-3 reports, as not applicable. These are
  // judgment prompts; nothing here verifies story quality mechanically.
  const repository = fixture()
  rmSync(join(repository, 'apps'), { recursive: true })
  expect(run(repository).statuses('PKG-3')).toEqual(['NOT_APPLICABLE'])
})

test('drift in the version, changelog, Storybook, tsconfig and register is reported', () => {
  const repository = fixture()
  writeFileSync(join(repository, 'CHANGELOG.md'), '# Changelog\n\n## 1.1.0\n')
  writeFileSync(join(repository, 'packages', 'demo', 'tsconfig.json'), '{"extends":"../../tsconfig.json"}\n')
  writeFileSync(join(repository, 'consumers.json5'), '{}\n')
  rmSync(join(repository, 'apps', 'storybook'), { recursive: true })
  const { statuses } = run(repository)
  expect(statuses('PKG-2')).toEqual(['VIOLATION'])
  expect(statuses('PKG-3')).toEqual(['NOT_APPLICABLE'])
  mkdirSync(join(repository, 'apps', 'storybook'), { recursive: true })
  mkdirSync(join(repository, 'apps', 'workbench'), { recursive: true })
  writeFileSync(join(repository, 'apps', 'storybook', 'package.json'), '{"scripts":{}}\n')
  expect(run(repository).statuses('PKG-3')).toEqual(['VIOLATION', 'VIOLATION'])
  expect(statuses('PKG-5')).toEqual(['VIOLATION'])
  expect(statuses('PKG-6')).toEqual(['VIOLATION'])
  writeFileSync(join(repository, 'packages', 'demo', 'package.json'), '{"name":"demo"}\n')
  expect(run(repository).statuses('PKG-1')).toEqual(['VIOLATION'])
})

test('a web component package is named <name>-elements or <name>-<subset>-elements', () => {
  const repository = fixture()
  for (const name of ['elements', 'demo-elements', 'demo-forms-elements']) {
    mkdirSync(join(repository, 'packages', name), { recursive: true })
    writeFileSync(join(repository, 'packages', name, 'custom-elements.json'), '{}\n')
  }
  writeFileSync(join(repository, 'packages', 'demo', 'custom-elements.json'), '{}\n')
  const { statuses } = run(repository, { packages: ['demo', 'elements', 'demo-elements', 'demo-forms-elements'] })
  expect(statuses('PKG-7')).toEqual(['VIOLATION', 'VIOLATION', 'PASS', 'PASS'])
})

test('the sync paragraph must be one quotation naming the path and all four tools', () => {
  expect(publishesSyncParagraph(SYNC, 'demo')).toBe(true)
  expect(publishesSyncParagraph(SYNC, 'other')).toBe(false)
  expect(publishesSyncParagraph(SYNC.replaceAll('> ', ''), 'demo')).toBe(false)
  expect(publishesSyncParagraph(SYNC.replace('`defer`', 'reject'), 'demo')).toBe(false)
  // One paragraph whose glob covers every declared package serves them all.
  const shared = SYNC.replaceAll('packages/demo/', 'packages/demo*/')
  expect(['demo', 'demo-tokens'].map((name) => publishesSyncParagraph(shared, name))).toEqual([true, true])
  expect(publishesSyncParagraph(shared, 'other')).toBe(false)
})

test('the single package key is a legacy form that CONFIG-3 warns about, and the list passes', () => {
  const repository = fixture()
  expect(run(repository, { package: 'demo' }).statuses('CONFIG-1')).toEqual(['PASS'])
  expect(run(repository, { package: 'demo' }).statuses('CONFIG-3')).toEqual(['VIOLATION'])
  expect(run(repository, { packages: ['demo'] }).statuses('CONFIG-3')).toEqual(['PASS'])
})

const LEGACY_CONFIG = `# Repository configuration

[skills.ki-repo]
repo_type = "project" # kept

[skills.ki-repo-packages]
# The one vendored package.
package = "demo"  # legacy form

# -----------------------------------------------------------------------------
# Governance and runtime
# -----------------------------------------------------------------------------

[skills.ki-git]
`

const conformConfig = (repository: string, configuration: Record<string, unknown>) => {
  const { context, session } = run(repository, configuration)
  for (const family of catalogue.families as readonly RubricFamily<PackagesContext, PackagesContext>[])
    for (const item of family.items)
      if (item.code === 'CONFIG-3' && item.mechanical && 'conform' in item.mechanical && item.mechanical.conform)
        item.mechanical.conform.run(family.selectContext(context))
  return session.proposal().writes
}

test('CONFIG-3 conform rewrites the legacy key as the list, keeping every other line, and is idempotent', () => {
  const repository = fixture()
  writeFileSync(join(repository, '.ki.toml'), LEGACY_CONFIG)
  const writes = conformConfig(repository, { package: 'demo' })
  expect(writes).toEqual([
    { path: '.ki.toml', content: LEGACY_CONFIG.replace('package = "demo"', 'packages = ["demo"]') }
  ])
  writeFileSync(join(repository, '.ki.toml'), writes[0]?.content ?? '')
  const table = (Bun.TOML.parse(writes[0]?.content ?? '') as { skills: Record<string, Record<string, unknown>> })
    .skills['ki-repo-packages']
  expect(table).toEqual({ packages: ['demo'] })
  const again = run(repository, table)
  expect(again.statuses('CONFIG-3')).toEqual(['PASS'])
  expect(conformConfig(repository, table)).toEqual([])
})

test('CONFIG-3 conform keeps line endings, quotes and a quoted table name', () => {
  expect(listDeclaration("[skills.ki-repo-packages]\r\npackage = 'demo'\r\n", 'demo')).toBe(
    "[skills.ki-repo-packages]\r\npackages = ['demo']\r\n"
  )
  expect(listDeclaration('[ skills."ki-repo-packages" ]\n  package="demo"\n', 'demo')).toBe(
    '[ skills."ki-repo-packages" ]\n  packages=["demo"]\n'
  )
})

test('CONFIG-3 conform leaves a declaration it cannot edit safely untouched', () => {
  const untouched = [
    // Both keys, which CONFIG-1 reports, or a list already.
    '[skills.ki-repo-packages]\npackage = "demo"\npackages = ["demo"]\n',
    '[skills.ki-repo-packages]\npackages = ["demo"]\n',
    // A name that is not one folder.
    '[skills.ki-repo-packages]\npackage = "../demo"\n',
    // Dotted keys and inline tables are not edited as text.
    '[skills]\n"ki-repo-packages".package = "demo"\n',
    'skills = { "ki-repo-packages" = { package = "demo" } }\n',
    // Two headers for the table, which TOML rejects.
    '[skills.ki-repo-packages]\n[skills.ki-repo-packages]\npackage = "demo"\n',
    // A key in another table, or a multi-line string that would hide the line.
    '[skills.ki-repo]\npackage = "demo"\n[skills.ki-repo-packages]\n',
    '[skills.ki-repo-packages]\npackage = "demo"\nnote = """\npackage = "demo"\n"""\n',
    // Not TOML.
    '[skills.ki-repo-packages\npackage = "demo"\n'
  ]
  for (const text of untouched) expect(listDeclaration(text, 'demo')).toBeNull()
  expect(listDeclaration('[skills.ki-repo-packages]\npackage = "demo"\n', 'other')).toBeNull()
  // Without a .ki.toml, or where it disagrees with the configuration read, conform proposes nothing.
  const repository = fixture()
  expect(conformConfig(repository, { package: 'demo' })).toEqual([])
  writeFileSync(join(repository, '.ki.toml'), '[skills.ki-repo-packages]\npackages = ["demo"]\n')
  expect(conformConfig(repository, { package: 'demo' })).toEqual([])
  expect(conformConfig(repository, { package: 'demo', packages: ['demo'] })).toEqual([])
})

test('CONFIG-4 flags a folder that ships a lock tool but is not listed, and ignores repository-only workspaces and consumers', () => {
  const repository = fixture()
  mkdirSync(join(repository, 'packages', 'demo', 'tooling'), { recursive: true })
  writeFileSync(join(repository, 'packages', 'demo', 'tooling', 'lock.js'), 'export {}\n')
  mkdirSync(join(repository, 'packages', 'demo-tokens', 'tooling'), { recursive: true })
  writeFileSync(join(repository, 'packages', 'demo-tokens', 'tooling', 'lock.ts'), 'export {}\n')
  mkdirSync(join(repository, 'packages', 'boundaries'), { recursive: true })
  expect(run(repository, { packages: ['demo'] }).statuses('CONFIG-4')).toEqual(['VIOLATION'])
  expect(run(repository, { packages: ['demo', 'demo-tokens'] }).statuses('CONFIG-4')).toEqual(['PASS'])
  // A consumer's own vendored copy keeps its lock at the root, so it is not this repository's to list.
  writeFileSync(join(repository, 'demo-tokens-lock.json'), '{}\n')
  expect(run(repository, { packages: ['demo'] }).statuses('CONFIG-4')).toEqual(['PASS'])
  expect(run(repository, {}).statuses('CONFIG-4')).toEqual(['NOT_APPLICABLE'])
})
