import { afterEach, expect, test } from 'bun:test'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import type { RubricItem } from '../../shared/rubric.ts'
import type { ClaudeContext } from '../contexts/claude.ts'
import type { SubagentsContext } from '../contexts/session.ts'
import { CLAUDE } from './claude.ts'
import catalogue from './index.ts'

const temporary: string[] = []
afterEach(() => {
  temporary.splice(0).forEach((directory) => {
    rmSync(directory, { recursive: true, force: true })
  })
})
const fixture = (runtimes = '"claude-code"'): string => {
  const repository = tempDir('ki-subagents-runtime-claude-')
  temporary.push(repository)
  writeFileSync(join(repository, '.ki.toml'), `[skills.ki-repo]\nsupported_runtimes = [${runtimes}]\n`)
  mkdirSync(join(repository, 'subagents'), { recursive: true })
  writeFileSync(
    join(repository, 'subagents', 'reviewer.md'),
    '---\nname: reviewer\ndescription: Reviews a bounded change.\n---\n\nRead evidence and return a review.\n'
  )
  return repository
}
const contextFor = (repository: string, name: string): ClaudeContext => {
  const session = catalogue.createSession({ mode: 'audit', repository, userHome: tmpdir(), configuration: {} })
  const subject = session.subjects.find(
    (candidate) => candidate.families.includes('CLAUDE') && candidate.subject === `subagents/${name}.md`
  )
  return CLAUDE.selectContext(subject?.context() as SubagentsContext)
}
const items = catalogue.families.flatMap((family) => family.items as readonly RubricItem<unknown>[])
const item = (code: string) =>
  items.find((candidate) => candidate.code === code) as RubricItem<ClaudeContext> | undefined

test('the claude-code runtime reference owns its native source mechanics', () => {
  expect(CLAUDE.items.map((candidate) => candidate.code)).toEqual([
    'CLAUDE-1',
    'CLAUDE-2',
    'CLAUDE-3',
    'CLAUDE-4',
    'CLAUDE-5'
  ])
})

const claudeSubjects = (repository: string, configuration: Record<string, unknown> = {}) =>
  catalogue
    .createSession({ mode: 'audit', repository, userHome: tmpdir(), configuration })
    .subjects.filter((subject) => subject.families.includes('CLAUDE'))

test('without the claude-code runtime, its sources or claude_sources, every CLAUDE criterion is not applicable', () => {
  const repository = fixture('"chatgpt-codex"')
  rmSync(join(repository, 'subagents'), { recursive: true, force: true })
  const subjects = claudeSubjects(repository)
  expect(subjects.map((subject) => subject.subject)).toEqual(['subagents'])
  const context = CLAUDE.selectContext(subjects[0]?.context() as SubagentsContext)
  expect(context.declared).toBe(false)
  for (const candidate of CLAUDE.items)
    expect(candidate.mechanical?.audit.run(context)[0]?.status).toBe('NOT_APPLICABLE')
})

test('CLAUDE checks run where sources are found, claude_sources is set, or supported_runtimes cannot be read', () => {
  const found = fixture('"chatgpt-codex"')
  expect(claudeSubjects(found).map((subject) => subject.subject)).toEqual(['subagents/reviewer.md'])
  const optedIn = fixture('"chatgpt-codex"')
  rmSync(join(optedIn, 'subagents'), { recursive: true, force: true })
  const context = CLAUDE.selectContext(
    claudeSubjects(optedIn, { claude_sources: true })[0]?.context() as SubagentsContext
  )
  expect(context.declared).toBe(true)
  const unreadable = fixture()
  writeFileSync(join(unreadable, '.ki.toml'), 'not = [toml\n')
  rmSync(join(unreadable, 'subagents'), { recursive: true, force: true })
  expect(CLAUDE.selectContext(claudeSubjects(unreadable)[0]?.context() as SubagentsContext).declared).toBe(true)
})

test('malformed YAML fails closed', () => {
  const repository = fixture()
  writeFileSync(join(repository, 'subagents', 'broken.md'), '---\nname: [broken\ndescription: Nope\n---\n\nBody\n')
  const context = contextFor(repository, 'broken')
  expect(item('CLAUDE-1')?.mechanical?.audit.run(context)[0]?.status).toBe('VIOLATION')
  expect(item('CLAUDE-2')?.mechanical?.audit.run(context)[0]?.status).toBe('NOT_APPLICABLE')
})

test('Claude name grammar accepts digits and rejects capitals, colons, leading hyphens and overlong names', () => {
  const repository = fixture()
  const write = (file: string, name: string): void =>
    writeFileSync(
      join(repository, 'subagents', `${file}.md`),
      `---\nname: "${name}"\ndescription: Reviews.\n---\n\nBody\n`
    )
  write('digits', 'reviewer-v2')
  write('colon', 'plugin:reviewer')
  write('hyphen', '-reviewer')
  write('long', 'a'.repeat(257))
  write('limit', 'b'.repeat(256))
  write('capital', 'Reviewer')
  const status = (file: string) => item('CLAUDE-2')?.mechanical?.audit.run(contextFor(repository, file))[0]?.status
  expect(status('digits')).toBe('PASS')
  expect(status('limit')).toBe('PASS')
  expect(status('colon')).toBe('VIOLATION')
  expect(status('hyphen')).toBe('VIOLATION')
  expect(status('long')).toBe('VIOLATION')
  expect(status('capital')).toBe('VIOLATION')
})

test('current Claude fields pass and unsupported fields fail', () => {
  const repository = fixture()
  writeFileSync(
    join(repository, 'subagents', 'current.md'),
    '---\nname: current\ndescription: Reviews.\nautoCompactWindow: 100000\nomitClaudeMd: true\nexperimental:\n  cacheTtl: 1h\n---\n\nBody\n'
  )
  writeFileSync(
    join(repository, 'subagents', 'bad.md'),
    '---\nname: bad\ndescription: Reviews.\nunknown: true\n---\n\nBody\n'
  )
  expect(item('CLAUDE-3')?.mechanical?.audit.run(contextFor(repository, 'current'))[0]?.status).toBe('PASS')
  expect(item('CLAUDE-3')?.mechanical?.audit.run(contextFor(repository, 'bad'))[0]?.status).toBe('VIOLATION')
})

test('duplicate source names fail without any write proposal', () => {
  const repository = fixture()
  writeFileSync(join(repository, 'subagents', 'other.md'), '---\nname: reviewer\ndescription: Other.\n---\n\nBody\n')
  const session = catalogue.createSession({ mode: 'conform', repository, userHome: tmpdir(), configuration: {} })
  const context = CLAUDE.selectContext(
    session.subjects.find((subject) => subject.subject === 'subagents/reviewer.md')?.context() as SubagentsContext
  )
  expect(item('CLAUDE-5')?.mechanical?.audit.run(context)[0]?.status).toBe('VIOLATION')
  expect(session.proposal().writes).toEqual([])
})

test('folder pages, README.md and _index.md, are never read as definitions', () => {
  const repository = fixture()
  mkdirSync(join(repository, 'subagents', 'team'), { recursive: true })
  for (const page of ['subagents/README.md', 'subagents/_index.md', 'subagents/team/_index.md'])
    writeFileSync(join(repository, page), '# Subagents\n\nThe roles this backpack carries.\n')
  const session = catalogue.createSession({ mode: 'audit', repository, userHome: tmpdir(), configuration: {} })
  expect(
    session.subjects.filter((subject) => subject.families.includes('CLAUDE')).map((subject) => subject.subject)
  ).toEqual(['subagents/reviewer.md'])
  const context = contextFor(repository, 'reviewer')
  expect(context.definitions.map((definition) => definition.stem)).toEqual(['reviewer'])
  for (const code of ['CLAUDE-1', 'CLAUDE-5'])
    expect(item(code)?.mechanical?.audit.run(context)[0]?.status).toBe('PASS')
})
