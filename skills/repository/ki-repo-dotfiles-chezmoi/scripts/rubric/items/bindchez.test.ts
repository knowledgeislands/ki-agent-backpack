import { afterEach, expect, test } from 'bun:test'
import { mkdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import type { RubricFamily } from '../../shared/rubric.ts'
import { type ChezmoiRubricContext, createChezmoiSession } from '../contexts/chezmoi.ts'
import type { RenderContext } from '../contexts/render.ts'
import catalogue from './index.ts'

const temporaryDirectories: string[] = []

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) rmSync(directory, { recursive: true, force: true })
})

const fixture = (): string => {
  const repository = tempDir('ki-repo-dotfiles-chezmoi-render-')
  temporaryDirectories.push(repository)
  mkdirSync(join(repository, '.chezmoidata'), { recursive: true })
  mkdirSync(join(repository, '.chezmoitemplates'), { recursive: true })
  mkdirSync(join(repository, 'dot_config'), { recursive: true })
  writeFileSync(join(repository, '.ki.toml'), '[skills.ki-repo-dotfiles-chezmoi]\n')
  writeFileSync(join(repository, '.chezmoidata', 'mcps.yaml'), 'mcpServers: []\n')
  writeFileSync(join(repository, '.chezmoitemplates', 'mcp-servers-json.tmpl'), '{{/* render partial */}}\n')
  writeFileSync(join(repository, 'dot_config', 'surface.json.tmpl'), '{{ template "mcp-servers-json.tmpl" . }}\n')
  return repository
}

const family = catalogue.families.find((candidate) => candidate.code === 'BINDCHEZ') as unknown as RubricFamily<
  ChezmoiRubricContext,
  RenderContext
>
const renderOf = (repository: string, mode: 'audit' | 'conform' = 'audit'): RenderContext =>
  (
    createChezmoiSession({ mode, repository, userHome: tmpdir(), configuration: {} }).subjects[0]?.context() as
      | ChezmoiRubricContext
      | undefined
  )?.render as RenderContext
const outcomes = (context: RenderContext, code: string) =>
  family.items.find((item) => item.code === code)?.mechanical?.audit.run(context) ?? []

test('the render family keeps every chezmoi MCP rendering criterion', () => {
  expect(family.items.map((item) => item.code)).toEqual([
    'BINDCHEZ-1',
    'BINDCHEZ-2',
    'BINDCHEZ-3',
    'BINDCHEZ-4',
    'BINDCHEZ-5',
    'BINDCHEZ-6',
    'BINDCHEZ-7'
  ])
})

test('an undeclared repository is not applicable to the render path and is not walked', () => {
  const repository = fixture()
  rmSync(join(repository, '.ki.toml'))
  const context = renderOf(repository)
  expect(context.applicable).toBe(false)
  expect(context.data).toEqual([])
  for (const code of ['BINDCHEZ-1', 'BINDCHEZ-2', 'BINDCHEZ-3', 'BINDCHEZ-4', 'BINDCHEZ-5'])
    expect(outcomes(context, code)[0]?.status).toBe('NOT_APPLICABLE')
})

const renderNothing = (repository: string): void => {
  rmSync(join(repository, '.chezmoidata', 'mcps.yaml'))
  rmSync(join(repository, '.chezmoitemplates', 'mcp-servers-json.tmpl'))
  writeFileSync(join(repository, 'dot_config', 'surface.json.tmpl'), '{"mcpServers": {}}\n')
}
const statuses = (context: RenderContext, codes: readonly string[]) =>
  codes.map((code) => outcomes(context, code)[0]?.status)
const RENDER_CHECKS = ['BINDCHEZ-3', 'BINDCHEZ-4', 'BINDCHEZ-5'] as const

test('a declared repository that neither declares nor shows rendering is not applicable to the render checks', () => {
  const repository = fixture()
  renderNothing(repository)
  const context = renderOf(repository)
  expect(context.inUse).toBe(false)
  expect(outcomes(context, 'BINDCHEZ-1')[0]?.status).toBe('PASS')
  expect(statuses(context, RENDER_CHECKS)).toEqual(['NOT_APPLICABLE', 'NOT_APPLICABLE', 'NOT_APPLICABLE'])
})

test('mcp_render = true keeps every render check in force with no render evidence at all', () => {
  const repository = fixture()
  renderNothing(repository)
  writeFileSync(join(repository, '.ki.toml'), '[skills.ki-repo-dotfiles-chezmoi]\nmcp_render = true\n')
  const context = renderOf(repository)
  expect(context.declared).toBe(true)
  expect(context.inUse).toBe(true)
  expect(statuses(context, RENDER_CHECKS)).toEqual(['VIOLATION', 'VIOLATION', 'VIOLATION'])
})

test('mcp_render = false does not switch off render checks that evidence brings into force', () => {
  const repository = fixture()
  rmSync(join(repository, '.chezmoitemplates', 'mcp-servers-json.tmpl'))
  writeFileSync(join(repository, '.ki.toml'), '[skills.ki-repo-dotfiles-chezmoi]\nmcp_render = false\n')
  const context = renderOf(repository)
  expect(context.declared).toBe(false)
  expect(context.inUse).toBe(true)
  expect(outcomes(context, 'BINDCHEZ-4')[0]?.status).toBe('VIOLATION')
})

test('the render partial alone brings the render checks into force', () => {
  const repository = fixture()
  rmSync(join(repository, '.chezmoidata', 'mcps.yaml'))
  writeFileSync(join(repository, 'dot_config', 'surface.json.tmpl'), '{"mcpServers": {}}\n')
  const context = renderOf(repository)
  expect(context.inUse).toBe(true)
  expect(statuses(context, RENDER_CHECKS)).toEqual(['VIOLATION', 'PASS', 'VIOLATION'])
})

test('a target calling a missing partial brings the render checks into force and reports the partial', () => {
  const repository = fixture()
  rmSync(join(repository, '.chezmoidata', 'mcps.yaml'))
  rmSync(join(repository, '.chezmoitemplates', 'mcp-servers-json.tmpl'))
  writeFileSync(
    join(repository, 'dot_config', 'surface.json.tmpl'),
    '{{ template "mcp-servers-json" (dict "client" "claude-code") }}\n'
  )
  const context = renderOf(repository)
  expect(context.templates).toEqual([])
  expect(context.callers).toEqual(['dot_config/surface.json.tmpl'])
  expect(context.wiredTargets).toEqual([])
  expect(context.inUse).toBe(true)
  expect(statuses(context, RENDER_CHECKS)).toEqual(['VIOLATION', 'VIOLATION', 'VIOLATION'])
  expect(outcomes(context, 'BINDCHEZ-5')).toEqual([
    expect.objectContaining({ status: 'VIOLATION', subject: 'dot_config/surface.json.tmpl' })
  ])
})

test('render data without the partial still warns on the missing partial', () => {
  const repository = fixture()
  rmSync(join(repository, '.chezmoitemplates', 'mcp-servers-json.tmpl'))
  const context = renderOf(repository)
  expect(context.inUse).toBe(true)
  expect(outcomes(context, 'BINDCHEZ-4')[0]?.status).toBe('VIOLATION')
  expect(outcomes(context, 'BINDCHEZ-5')[0]?.status).toBe('VIOLATION')
})

test('the session prepares stable render evidence once and remains report-only', () => {
  const repository = fixture()
  const session = createChezmoiSession({ mode: 'conform', repository, userHome: tmpdir(), configuration: {} })
  const whole = session.subjects[0]?.context() as ChezmoiRubricContext
  expect(session.subjects[0]?.context()).toBe(whole)
  const context = whole.render
  expect(context.repositoryState).toBe('physical')
  expect(context.data).toMatchObject([
    { path: '.chezmoidata/mcps.yaml', pattern: 'data-merge', source: { kind: 'valid' } }
  ])
  expect(context.templates).toEqual(['.chezmoitemplates/mcp-servers-json.tmpl'])
  expect(context.wiredTargets).toEqual(['dot_config/surface.json.tmpl'])
  expect(session.proposal()).toEqual({ writes: [] })
  expect(session.subjects[0]?.families).toContain('BINDCHEZ')

  for (const code of ['BINDCHEZ-1', 'BINDCHEZ-3', 'BINDCHEZ-4', 'BINDCHEZ-5']) {
    const item = family.items.find((candidate) => candidate.code === code)
    expect(item?.mechanical?.audit.run(context)[0]?.status).toBe('PASS')
  }
})

test('the session reports symlinked evidence without traversing it', () => {
  const repository = fixture()
  const outside = tempDir('ki-repo-dotfiles-chezmoi-outside-')
  temporaryDirectories.push(outside)
  writeFileSync(join(outside, 'mcp-servers.yaml'), 'mcpServers: []\n')
  symlinkSync(outside, join(repository, 'linked-mcp-source'))

  const context = renderOf(repository)
  expect(context.unsafePaths).toEqual(['linked-mcp-source'])
  expect(context.data.some(({ path }) => path.startsWith('linked-mcp-source/'))).toBe(false)
  const outcome = family.items.find((item) => item.code === 'BINDCHEZ-1')?.mechanical?.audit.run(context)[0]
  expect(outcome?.status).toBe('VIOLATION')
})

test('comment-only or ambiguous template references do not count as wiring', () => {
  const repository = fixture()
  writeFileSync(join(repository, 'dot_config', 'surface.json.tmpl'), '{{/* template "mcp-servers-json.tmpl" . */}}\n')
  const context = renderOf(repository)
  expect(context.wiredTargets).toEqual([])
  expect(family.items.find((item) => item.code === 'BINDCHEZ-5')?.mechanical?.audit.run(context)[0]?.status).toBe(
    'VIOLATION'
  )
})

test('the extensionless ChezMoi partial and function-style template call are valid wiring', () => {
  const repository = fixture()
  rmSync(join(repository, '.chezmoitemplates', 'mcp-servers-json.tmpl'))
  writeFileSync(join(repository, '.chezmoitemplates', 'mcp-servers-json'), '{{/* render partial */}}\n')
  writeFileSync(
    join(repository, 'dot_config', 'surface.json.tmpl'),
    '{{ template "mcp-servers-json" (dict "client" "claude-code") }}\n'
  )
  const context = renderOf(repository)
  expect(context.templates).toEqual(['.chezmoitemplates/mcp-servers-json'])
  expect(context.wiredTargets).toEqual(['dot_config/surface.json.tmpl'])
  expect(family.items.find((item) => item.code === 'BINDCHEZ-4')?.mechanical?.audit.run(context)[0]?.status).toBe(
    'PASS'
  )
  expect(family.items.find((item) => item.code === 'BINDCHEZ-5')?.mechanical?.audit.run(context)[0]?.status).toBe(
    'PASS'
  )
})

test('unrelated ChezMoi YAML data is not treated as an MCP source', () => {
  const repository = fixture()
  writeFileSync(join(repository, '.chezmoidata', 'trusted-folders.yaml'), 'trustedFolders: []\n')
  const context = renderOf(repository)
  expect(context.data).toHaveLength(1)
  expect(context.data[0]?.path).toBe('.chezmoidata/mcps.yaml')
})

test('malformed renderer data cannot pass as source structure', () => {
  const repository = fixture()
  writeFileSync(
    join(repository, '.chezmoidata', 'mcps.yaml'),
    'mcpServers:\n  - name: missing-clients\n    command: node\n'
  )
  const context = renderOf(repository)
  expect(family.items.find((item) => item.code === 'BINDCHEZ-3')?.mechanical?.audit.run(context)[0]?.status).toBe(
    'VIOLATION'
  )
})

test('data-merge source data with a rigs list passes as source structure', () => {
  const repository = fixture()
  writeFileSync(
    join(repository, '.chezmoidata', 'mcps.yaml'),
    'mcpServers:\n  - name: ki-alpha\n    clients: [mcporter]\n    command: node\n    rigs: [alpha]\n'
  )
  const context = renderOf(repository)
  expect(family.items.find((item) => item.code === 'BINDCHEZ-3')?.mechanical?.audit.run(context)).toEqual([
    expect.objectContaining({ status: 'PASS', subject: '.chezmoidata/mcps.yaml' })
  ])
})
