import { afterEach, expect, test } from 'bun:test'
import { mkdirSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import type { RubricFamily } from '../../shared/rubric.ts'
import type {
  BackpackCapabilityPublicationContext,
  BackpackConfigContext,
  BackpackLayoutContext,
  BackpackReviewContext,
  BackpackRootCapabilitySummaryContext,
  BackpackRubricContext,
  BackpackSkillsContext
} from '../contexts/backpack.ts'
import catalogue from './index.ts'

const temporaryDirectories: string[] = []
const familyModules = readdirSync(import.meta.dir)
  .filter((file) => file.endsWith('.ts') && file !== 'index.ts' && !file.endsWith('.test.ts'))
  .sort()

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) rmSync(directory, { recursive: true, force: true })
})

const fixture = (): string => {
  const repository = tempDir('ki-repo-backpack-')
  temporaryDirectories.push(repository)
  for (const part of ['skills', 'subagents', 'evals', 'hooks']) {
    mkdirSync(join(repository, part))
    writeFileSync(join(repository, part, '_index.md'), `# ${part}\n`)
  }
  writeFileSync(join(repository, 'CLAUDE.md'), '# Backpack\n')
  writeFileSync(join(repository, 'ROADMAP.md'), '# Roadmap\n')
  writeFileSync(join(repository, '.ki.toml'), '[skills.ki-repo]\n')
  mkdirSync(join(repository, 'skills', 'group', 'example'), { recursive: true })
  mkdirSync(join(repository, 'skills', 'group', 'ki-authoring'), { recursive: true })
  mkdirSync(join(repository, 'skills', 'group', 'ki-keystone'), { recursive: true })
  mkdirSync(join(repository, 'skills', 'group', 'ki-repo'), { recursive: true })
  writeFileSync(
    join(repository, 'skills', 'group', 'example', 'SKILL.md'),
    '---\nname: example\nki-kind: governance\nki-applicability: detected\nki-depends-on: []\ndescription: Use example for fixture work.\nargument-hint: help\n---\n\n# Example\n'
  )
  writeFileSync(
    join(repository, 'skills', 'group', 'ki-authoring', 'SKILL.md'),
    '---\nname: ki-authoring\nki-kind: governance\nki-applicability: baseline\nki-depends-on: []\ndescription: Use ki-authoring for fixture work.\nargument-hint: help\n---\n\n# KI authoring\n'
  )
  writeFileSync(
    join(repository, 'skills', 'group', 'ki-keystone', 'SKILL.md'),
    '---\nname: ki-keystone\nki-kind: governance\nki-applicability: baseline\nki-depends-on: []\ndescription: Use ki-keystone for fixture work.\nargument-hint: help\n---\n\n# KI keystone\n'
  )
  writeFileSync(
    join(repository, 'skills', 'group', 'ki-repo', 'SKILL.md'),
    '---\nname: ki-repo\nki-kind: governance\nki-applicability: baseline\nki-detects: [example]\nki-depends-on: []\ndescription: Use ki-repo for fixture work.\nargument-hint: help\n---\n\n# KI repo\n'
  )
  return repository
}

const configItem = (code = 'CONFIG-1') => {
  const family = catalogue.families.find((candidate) => candidate.code === 'CONFIG') as
    | RubricFamily<BackpackRubricContext, BackpackConfigContext>
    | undefined
  const item = family?.items.find((candidate) => candidate.code === code)
  if (!family || !item) throw new Error(`${code} is missing`)
  return { family, item }
}

const layoutItem = (code: string) =>
  (
    catalogue.families.find((candidate) => candidate.code === 'LAY') as
      | RubricFamily<BackpackRubricContext, BackpackLayoutContext>
      | undefined
  )?.items.find((candidate) => candidate.code === code)

const capabilityPublicationItem = () => {
  const family = catalogue.families.find((candidate) => candidate.code === 'CAP') as
    | RubricFamily<BackpackRubricContext, BackpackReviewContext & { publication: BackpackCapabilityPublicationContext }>
    | undefined
  const item = family?.items.find((candidate) => candidate.code === 'CAP-2')
  if (!family || !item) throw new Error('CAP-2 is missing')
  return { family, item }
}

const rootCapabilitySummaryItem = () => {
  const family = catalogue.families.find((candidate) => candidate.code === 'CAP') as
    | RubricFamily<
        BackpackRubricContext,
        BackpackReviewContext & {
          publication: BackpackCapabilityPublicationContext
          rootSummary: BackpackRootCapabilitySummaryContext
        }
      >
    | undefined
  const item = family?.items.find((candidate) => candidate.code === 'CAP-3')
  if (!family || !item) throw new Error('CAP-3 is missing')
  return { family, item }
}

test('the catalogue preserves the current compatible-backpack criteria', () => {
  expect(catalogue.contract).toBe(1)
  expect(catalogue.name).toBe('ki-repo-backpack')
  expect(catalogue.packageScripts).toEqual(['ki:harness:eval', 'ki:skill-reach:check'])
  expect(catalogue.createSession).toBeFunction()
  expect(catalogue.families.map((family) => family.code)).toEqual([
    'CAP',
    'PAYLOAD',
    'LAY',
    'CLAUDE',
    'CONFIG',
    'SKILLS',
    'LONG',
    'COLL',
    'GATE',
    'REACH',
    'RUBRIC'
  ])
  const codes = catalogue.families.flatMap((family) => family.items.map((item) => item.code))
  expect(codes).toEqual([
    'CAP-1',
    'CAP-2',
    'CAP-3',
    'CAP-4',
    'PAYLOAD-1',
    'LAY-1',
    'LAY-2',
    'LAY-3',
    'LAY-4',
    'LAY-5',
    'CLAUDE-1',
    'CLAUDE-2',
    'CLAUDE-3',
    'CLAUDE-4',
    'CLAUDE-5',
    'CONFIG-1',
    'CONFIG-2',
    'CONFIG-3',
    'CONFIG-4',
    'SKILLS-1',
    'SKILLS-2',
    'SKILLS-3',
    'LONG-1',
    'COLL-1',
    'GATE-1',
    'GATE-2',
    'REACH-1',
    'RUBRIC-1'
  ])
  expect(new Set(codes).size).toBe(codes.length)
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

test('the session discovers grouped skills once and coalesces marker requests', () => {
  const repository = fixture()
  const session = catalogue.createSession({ mode: 'conform', repository, userHome: tmpdir(), configuration: {} })
  const context = session.subjects[0]?.context() as BackpackRubricContext
  expect(session.subjects[0]?.context()).toBe(context)
  expect(context.skills.skills).toEqual([
    { path: 'skills/group/example', directory: 'example', declaredName: 'example' },
    { path: 'skills/group/ki-authoring', directory: 'ki-authoring', declaredName: 'ki-authoring' },
    { path: 'skills/group/ki-keystone', directory: 'ki-keystone', declaredName: 'ki-keystone' },
    { path: 'skills/group/ki-repo', directory: 'ki-repo', declaredName: 'ki-repo' }
  ])
  const { family, item } = configItem()
  const config = family.selectContext(context) as BackpackConfigContext
  expect(item.mechanical?.audit.run(config)[0]?.status).toBe('VIOLATION')
  item.mechanical?.conform?.run(config)
  item.mechanical?.conform?.run(config)
  expect(session.proposal().writes).toEqual([
    {
      path: '.ki.toml',
      content: '[skills.ki-repo]\n\n[skills.ki-repo-backpack]\n'
    }
  ])
})

test('audit is read-only and an existing marker produces no proposal', () => {
  const repository = fixture()
  writeFileSync(join(repository, '.ki.toml'), '[skills.ki-repo]\n\n[skills.ki-repo-backpack]\n')
  const session = catalogue.createSession({ mode: 'audit', repository, userHome: tmpdir(), configuration: {} })
  const context = session.subjects[0]?.context() as BackpackRubricContext
  expect(context.config.hasBackpackTable).toBe(true)
  expect(context.config.requestBackpackMarker).toBeUndefined()
  expect(session.proposal().writes).toEqual([])
})

test('the backpack declaration requires a valid explicit prefix', () => {
  const repository = fixture()
  const { family, item } = configItem('CONFIG-4')
  for (const [prefix, status] of [
    ['', 'VIOLATION'],
    ['KI', 'VIOLATION'],
    ['ki', 'PASS']
  ] as const) {
    writeFileSync(
      join(repository, '.ki.toml'),
      `[skills.ki-repo]\n\n[skills.ki-repo-backpack]\n${prefix ? `prefix = "${prefix}"\n` : ''}`
    )
    const session = catalogue.createSession({ mode: 'audit', repository, userHome: tmpdir(), configuration: {} })
    const context = session.subjects[0]?.context() as BackpackRubricContext
    expect(item.mechanical?.audit.run(family.selectContext(context))[0]?.status).toBe(status)
  }
})

test('a populated skills shelf requires the ki-skills declaration', () => {
  const repository = fixture()
  const { family, item } = configItem('CONFIG-3')
  expect(item.mechanical?.remediation.class).toBe('guarded')
  expect(item.mechanical?.conform).toBeUndefined()
  expect('verdict' in item).toBe(false)
  const audit = () => {
    const session = catalogue.createSession({ mode: 'audit', repository, userHome: tmpdir(), configuration: {} })
    return item.mechanical?.audit.run(family.selectContext(session.subjects[0]?.context() as BackpackRubricContext))
  }
  expect(audit()?.[0]?.status).toBe('VIOLATION')
  writeFileSync(join(repository, '.ki.toml'), '[skills.ki-repo]\n\n[skills.ki-skills]\n')
  expect(audit()?.[0]?.status).toBe('PASS')
  writeFileSync(join(repository, '.ki.toml'), '[skills.ki-repo]\n')
  rmSync(join(repository, 'skills', 'group'), { recursive: true })
  expect(audit()?.[0]?.status).toBe('NOT_APPLICABLE')
})

test('published skill names use the declared backpack prefix', () => {
  const repository = fixture()
  writeFileSync(join(repository, '.ki.toml'), '[skills.ki-repo]\n\n[skills.ki-repo-backpack]\nprefix = "ki"\n')
  const session = catalogue.createSession({ mode: 'audit', repository, userHome: tmpdir(), configuration: {} })
  const context = session.subjects[0]?.context() as BackpackRubricContext
  const family = catalogue.families.find((candidate) => candidate.code === 'SKILLS') as
    | RubricFamily<BackpackRubricContext, BackpackSkillsContext>
    | undefined
  const item = family?.items.find((candidate) => candidate.code === 'SKILLS-3')
  if (!family || !item) throw new Error('SKILLS-3 is missing')
  expect(item.mechanical?.audit.run(family.selectContext(context))).toEqual([
    expect.objectContaining({ status: 'VIOLATION', message: expect.stringContaining("must begin with 'ki-'") })
  ])
})

test('a missing catalogue produces an exact finding and one marker-bounded conform write', () => {
  const repository = fixture()
  const session = catalogue.createSession({ mode: 'conform', repository, userHome: tmpdir(), configuration: {} })
  const context = session.subjects[0]?.context() as BackpackRubricContext
  const { family, item } = capabilityPublicationItem()
  const capability = family.selectContext(context)
  expect(item.mechanical?.audit.run(capability)).toEqual([
    {
      status: 'VIOLATION',
      message: 'The generated capability catalogue is missing from skills/_index.md.',
      subject: 'skills/_index.md'
    }
  ])
  item.mechanical?.conform?.run(capability)
  const proposal = session.proposal().writes.find((write) => write.path === 'skills/_index.md')
  expect(proposal?.content).toStartWith('# skills\n\n')
  expect(proposal?.content).toContain('<!-- ki-repo-backpack:capability-catalogue:start -->')
  expect(proposal?.content).toContain(
    'This source backpack publishes 4 skills: 4 governance skills and 0 process skills.'
  )
  expect(proposal?.content).toContain('<!-- ki-repo-backpack:capability-catalogue:end -->')
})

test('a declared non-KI provider can publish without the KI baseline in its source shelf', () => {
  const repository = tempDir('ki-repo-backpack-provider-')
  temporaryDirectories.push(repository)
  mkdirSync(join(repository, 'skills', 'hnr-backend'), { recursive: true })
  writeFileSync(join(repository, '.ki.toml'), '[skills.ki-repo-backpack]\nprefix = "hnr"\n')
  writeFileSync(join(repository, 'skills', '_index.md'), '# HNR skills\n')
  writeFileSync(
    join(repository, 'skills', 'hnr-backend', 'SKILL.md'),
    '---\nname: hnr-backend\nki-kind: governance\nki-applicability: declaration-only\nki-depends-on: []\ndescription: Use HNR backend conventions.\n---\n'
  )
  const session = catalogue.createSession({ mode: 'conform', repository, userHome: tmpdir(), configuration: {} })
  const context = session.subjects[0]?.context() as BackpackRubricContext
  expect(context.capabilityPublication.state).toBe('missing')
  expect(context.capabilityPublication.issues).toEqual([])
  context.capabilityPublication.requestUpdate?.()
  expect(session.proposal().writes.find((write) => write.path === 'skills/_index.md')?.content).toContain(
    'This source backpack publishes 1 skill: 1 governance skill and 0 process skills.'
  )
})

test('a skills shelf still opening on README.md has its catalogue read and written there until it is renamed', () => {
  const repository = fixture()
  rmSync(join(repository, 'skills', '_index.md'))
  writeFileSync(join(repository, 'skills', 'README.md'), '# skills\n')
  const session = catalogue.createSession({ mode: 'conform', repository, userHome: tmpdir(), configuration: {} })
  const context = session.subjects[0]?.context() as BackpackRubricContext
  const { family, item } = capabilityPublicationItem()
  const capability = family.selectContext(context)
  expect(item.mechanical?.audit.run(capability)).toEqual([
    {
      status: 'VIOLATION',
      message: 'The generated capability catalogue is missing from skills/README.md.',
      subject: 'skills/README.md'
    }
  ])
  item.mechanical?.conform?.run(capability)
  const writes = session.proposal().writes.map((write) => write.path)
  expect(writes).toContain('skills/README.md')
  expect(writes).not.toContain('skills/_index.md')
})

test('an absent root capability summary is not applicable', () => {
  const repository = fixture()
  const session = catalogue.createSession({ mode: 'audit', repository, userHome: tmpdir(), configuration: {} })
  const context = session.subjects[0]?.context() as BackpackRubricContext
  const { family, item } = rootCapabilitySummaryItem()
  expect(item.mechanical?.audit.run(family.selectContext(context))).toEqual([
    {
      status: 'NOT_APPLICABLE',
      message: 'README.md does not publish an explicit numeric Agent Skills summary.',
      subject: 'README.md'
    }
  ])
})

test('one stale complete root capability summary produces one numeric-only conform write', () => {
  const repository = fixture()
  const original =
    '# Backpack\n\n- **Skills** ([`skills/`](skills)) — 9 reusable [Agent Skills](https://agentskills.io/specification): 8 governance skills that hold standards and 7 process skills that drive workflows. Keep this prose.\n'
  writeFileSync(join(repository, 'README.md'), original)
  const session = catalogue.createSession({ mode: 'conform', repository, userHome: tmpdir(), configuration: {} })
  const context = session.subjects[0]?.context() as BackpackRubricContext
  const { family, item } = rootCapabilitySummaryItem()
  expect(item.mechanical?.audit.run(family.selectContext(context))).toEqual([
    {
      status: 'VIOLATION',
      message:
        'README.md publishes 9/8/7/0 total/governance/process/knowledge skills; canonical skill frontmatter requires 4/4/0/0.',
      subject: 'README.md'
    }
  ])
  item.mechanical?.conform?.run(family.selectContext(context))
  expect(session.proposal().writes.find((write) => write.path === 'README.md')?.content).toBe(
    original
      .replace('9 reusable', '4 reusable')
      .replace('8 governance', '4 governance')
      .replace('7 process', '0 process')
  )
})

test('matching, incomplete, ambiguous, and malformed root summaries do not produce writes', () => {
  const cases = [
    '4 reusable [Agent Skills](https://agentskills.io/specification): 4 governance skills that hold standards and 0 process skills that drive workflows.',
    '1 reusable [Agent Skills](https://agentskills.io/specification): see the catalogue.',
    '1 reusable [Agent Skills](https://agentskills.io/specification): 1 governance skills that hold standards and 0 process skills that drive workflows.\n\n1 reusable [Agent Skills](https://agentskills.io/specification): 1 governance skills that hold standards and 0 process skills that drive workflows.'
  ]
  for (const body of cases) {
    const repository = fixture()
    writeFileSync(join(repository, 'README.md'), `# Backpack\n\n${body}\n`)
    const session = catalogue.createSession({ mode: 'conform', repository, userHome: tmpdir(), configuration: {} })
    const context = session.subjects[0]?.context() as BackpackRubricContext
    const { family, item } = rootCapabilitySummaryItem()
    item.mechanical?.conform?.run(family.selectContext(context))
    expect(session.proposal().writes.some((write) => write.path === 'README.md')).toBe(false)
  }

  const repository = fixture()
  writeFileSync(
    join(repository, 'README.md'),
    '# Backpack\n\n1 reusable [Agent Skills](https://agentskills.io/specification): 1 governance skills that hold standards and 0 process skills that drive workflows.\n'
  )
  writeFileSync(join(repository, 'skills', 'group', 'example', 'SKILL.md'), 'not frontmatter\n')
  const session = catalogue.createSession({ mode: 'conform', repository, userHome: tmpdir(), configuration: {} })
  const context = session.subjects[0]?.context() as BackpackRubricContext
  const { family, item } = rootCapabilitySummaryItem()
  expect(item.mechanical?.audit.run(family.selectContext(context))).toEqual([
    {
      status: 'VIOLATION',
      message: 'skills/group/example/SKILL.md has no complete YAML frontmatter document',
      subject: 'README.md'
    }
  ])
  item.mechanical?.conform?.run(family.selectContext(context))
  expect(session.proposal().writes.some((write) => write.path === 'README.md')).toBe(false)
})

test('an unsafe root README is diagnostic', () => {
  const repository = fixture()
  const external = join(repository, 'external-readme')
  writeFileSync(external, '# External\n')
  symlinkSync(external, join(repository, 'README.md'))
  const session = catalogue.createSession({ mode: 'conform', repository, userHome: tmpdir(), configuration: {} })
  const context = session.subjects[0]?.context() as BackpackRubricContext
  const { family, item } = rootCapabilitySummaryItem()
  expect(item.mechanical?.audit.run(family.selectContext(context))).toEqual([
    {
      status: 'VIOLATION',
      message: 'README.md is not a physical regular file.',
      subject: 'README.md'
    }
  ])
  item.mechanical?.conform?.run(family.selectContext(context))
  expect(session.proposal().writes.some((write) => write.path === 'README.md')).toBe(false)
})

test('source conformance does not inherit payload or runtime assurance', () => {
  const repository = fixture()
  const session = catalogue.createSession({ mode: 'audit', repository, userHome: tmpdir(), configuration: {} })
  const context = session.subjects[0]?.context() as BackpackRubricContext
  expect(context.provenance.payload).toEqual([
    expect.objectContaining({
      status: 'NOT_APPLICABLE',
      message: expect.stringContaining('verified installed payload')
    })
  ])
})

test('conform refuses a symlinked or dangling configuration path', () => {
  for (const dangling of [false, true]) {
    const repository = fixture()
    rmSync(join(repository, '.ki.toml'))
    const target = join(repository, dangling ? 'missing-config' : 'config-source')
    if (!dangling) writeFileSync(target, '[skills.ki-repo]\n')
    symlinkSync(target, join(repository, '.ki.toml'))
    const session = catalogue.createSession({ mode: 'conform', repository, userHome: tmpdir(), configuration: {} })
    const context = session.subjects[0]?.context() as BackpackRubricContext
    expect(context.config.state).toBe('unsafe')
    expect(context.config.requestBackpackMarker).toBeUndefined()
    expect(session.proposal().writes).toEqual([])
  }
})

test('layout inspection does not traverse a symlinked shelf', () => {
  const repository = fixture()
  const external = tempDir('ki-repo-backpack-external-')
  temporaryDirectories.push(external)
  writeFileSync(join(external, 'README.md'), '# External\n')
  rmSync(join(repository, 'hooks'), { recursive: true })
  symlinkSync(external, join(repository, 'hooks'))

  const session = catalogue.createSession({ mode: 'audit', repository, userHome: tmpdir(), configuration: {} })
  const context = session.subjects[0]?.context() as BackpackRubricContext
  expect(context.layout.parts.find((part) => part.name === 'hooks')).toEqual({
    name: 'hooks',
    state: 'unsafe',
    page: '_index.md',
    pageState: 'missing',
    legacyReadmeState: 'missing'
  })
})

test('every shelf, skills/ included, opens on _index.md, and a README.md in its place is warned on', () => {
  const repository = fixture()
  const lay2 = () => {
    const session = catalogue.createSession({ mode: 'audit', repository, userHome: tmpdir(), configuration: {} })
    const context = session.subjects[0]?.context() as BackpackRubricContext
    return layoutItem('LAY-2')?.mechanical?.audit.run(context.layout) ?? []
  }
  expect(lay2().map(({ status, subject }) => `${status} ${subject}`)).toEqual([
    'PASS skills/_index.md',
    'PASS subagents/_index.md',
    'PASS evals/_index.md',
    'PASS hooks/_index.md'
  ])
  rmSync(join(repository, 'hooks', '_index.md'))
  writeFileSync(join(repository, 'hooks', 'README.md'), '# hooks\n')
  rmSync(join(repository, 'evals', '_index.md'))
  rmSync(join(repository, 'skills', '_index.md'))
  writeFileSync(join(repository, 'skills', 'README.md'), '# skills\n')
  expect(lay2().map(({ status, message, subject }) => `${status} ${subject} ${message}`)).toEqual([
    "VIOLATION skills/README.md The shelf opens on README.md: rename it to skills/_index.md, the folder's own page.",
    'PASS subagents/_index.md Required shelf description is present.',
    'VIOLATION evals/_index.md The shelf page _index.md is absent or not a physical regular file.',
    "VIOLATION hooks/README.md The shelf opens on README.md: rename it to hooks/_index.md, the folder's own page."
  ])
})
