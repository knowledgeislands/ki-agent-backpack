import { afterEach, expect, test } from 'bun:test'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import type { RubricItem } from '../../shared/rubric.ts'
import type { CodexContext } from '../contexts/codex.ts'
import type { SubagentsContext } from '../contexts/session.ts'
import { CODEX } from './codex.ts'
import catalogue from './index.ts'

const temporary: string[] = []
afterEach(() => {
  temporary.splice(0).forEach((directory) => {
    rmSync(directory, { recursive: true, force: true })
  })
})
const fixture = (runtimes = '"chatgpt-codex"'): string => {
  const repository = tempDir('ki-subagents-runtime-chatgpt-')
  temporary.push(repository)
  writeFileSync(join(repository, '.ki.toml'), `[skills.ki-repo]\nsupported_runtimes = [${runtimes}]\n`)
  mkdirSync(join(repository, '.codex', 'agents'), { recursive: true })
  writeFileSync(
    join(repository, '.codex', 'agents', 'reviewer.toml'),
    'name = "reviewer"\ndescription = "Reviews a bounded change."\ndeveloper_instructions = "Read evidence first."\n'
  )
  return repository
}
const contextFor = (repository: string, file: string): CodexContext =>
  CODEX.selectContext(
    catalogue
      .createSession({ mode: 'audit', repository, userHome: tmpdir(), configuration: {} })
      .subjects.find((subject) => subject.subject === `.codex/agents/${file}.toml`)
      ?.context() as SubagentsContext
  )
const items = catalogue.families.flatMap((family) => family.items as readonly RubricItem<unknown>[])
const item = (code: string) =>
  items.find((candidate) => candidate.code === code) as RubricItem<CodexContext> | undefined
test('the chatgpt-codex runtime reference owns its TOML mechanics', () =>
  expect(CODEX.items.map((candidate) => candidate.code)).toEqual(['CODEX-1', 'CODEX-2', 'CODEX-3', 'CODEX-4']))
const codexSubjects = (repository: string, configuration: Record<string, unknown> = {}) =>
  catalogue
    .createSession({ mode: 'audit', repository, userHome: tmpdir(), configuration })
    .subjects.filter((subject) => subject.families.includes('CODEX'))
test('without the chatgpt-codex runtime, its sources or chatgpt_sources, every CODEX criterion is not applicable', () => {
  const repository = fixture('"claude-code"')
  rmSync(join(repository, '.codex'), { recursive: true, force: true })
  const subjects = codexSubjects(repository)
  expect(subjects.map((subject) => subject.subject)).toEqual(['.codex/agents'])
  const context = CODEX.selectContext(subjects[0]?.context() as SubagentsContext)
  expect(context.declared).toBe(false)
  for (const candidate of CODEX.items)
    expect(candidate.mechanical?.audit.run(context)[0]?.status).toBe('NOT_APPLICABLE')
})
test('CODEX checks run where sources are found, chatgpt_sources is set, or supported_runtimes cannot be read', () => {
  const found = fixture('"claude-code"')
  expect(codexSubjects(found).map((subject) => subject.subject)).toEqual(['.codex/agents/reviewer.toml'])
  const optedIn = fixture('"claude-code"')
  rmSync(join(optedIn, '.codex'), { recursive: true, force: true })
  expect(
    CODEX.selectContext(codexSubjects(optedIn, { chatgpt_sources: true })[0]?.context() as SubagentsContext).declared
  ).toBe(true)
  const unreadable = fixture()
  writeFileSync(join(unreadable, '.ki.toml'), 'not = [toml\n')
  rmSync(join(unreadable, '.codex'), { recursive: true, force: true })
  expect(CODEX.selectContext(codexSubjects(unreadable)[0]?.context() as SubagentsContext).declared).toBe(true)
})
test('malformed TOML fails closed', () => {
  const repository = fixture()
  writeFileSync(join(repository, '.codex', 'agents', 'broken.toml'), 'name = [\n')
  const context = contextFor(repository, 'broken')
  expect(item('CODEX-1')?.mechanical?.audit.run(context)[0]?.status).toBe('VIOLATION')
  expect(item('CODEX-2')?.mechanical?.audit.run(context)[0]?.status).toBe('NOT_APPLICABLE')
})
test('missing required fields and unsupported keys fail', () => {
  const repository = fixture()
  writeFileSync(
    join(repository, '.codex', 'agents', 'bad.toml'),
    'name = "bad"\ndescription = ""\nunsupported = true\n'
  )
  const context = contextFor(repository, 'bad')
  expect(item('CODEX-2')?.mechanical?.audit.run(context)[0]?.status).toBe('VIOLATION')
  expect(item('CODEX-3')?.mechanical?.audit.run(context)[0]?.status).toBe('VIOLATION')
})
test('documented keys pass and keys without effect in a custom agent file fail', () => {
  const repository = fixture()
  writeFileSync(
    join(repository, '.codex', 'agents', 'current.toml'),
    [
      'name = "current"',
      'description = "Reviews."',
      'developer_instructions = "Body"',
      'model_reasoning_summary = "concise"',
      'model_verbosity = "low"',
      '[features]',
      'shell_tool = false',
      'request_permissions_tool = false',
      '[skills]',
      'include_instructions = false',
      '[skills.bundled]',
      'enabled = false',
      ''
    ].join('\n')
  )
  writeFileSync(
    join(repository, '.codex', 'agents', 'ignored.toml'),
    'name = "ignored"\ndescription = "Reviews."\ndeveloper_instructions = "Body"\nsandbox_mode = "read-only"\n[mcp_servers.docs]\nurl = "https://example.com/mcp"\n[features]\nweb_search = false\n'
  )
  expect(item('CODEX-3')?.mechanical?.audit.run(contextFor(repository, 'current'))[0]?.status).toBe('PASS')
  const ignored = item('CODEX-3')?.mechanical?.audit.run(contextFor(repository, 'ignored'))[0]
  expect(ignored?.status).toBe('VIOLATION')
  expect(ignored?.message).toBe('Unsupported Codex keys: sandbox_mode, mcp_servers, features.web_search.')
})
test('duplicate names fail without a write proposal', () => {
  const repository = fixture()
  writeFileSync(
    join(repository, '.codex', 'agents', 'other.toml'),
    'name = "reviewer"\ndescription = "Other"\ndeveloper_instructions = "Body"\n'
  )
  const session = catalogue.createSession({ mode: 'conform', repository, userHome: tmpdir(), configuration: {} })
  const context = CODEX.selectContext(
    session.subjects.find((subject) => subject.subject === '.codex/agents/reviewer.toml')?.context() as SubagentsContext
  )
  expect(item('CODEX-4')?.mechanical?.audit.run(context)[0]?.status).toBe('VIOLATION')
  expect(session.proposal().writes).toEqual([])
})
