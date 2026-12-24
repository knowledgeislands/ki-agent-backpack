import { afterEach, expect, test } from 'bun:test'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import type { ServerEntry } from '../../shared/binding.ts'
import type { RubricFamily } from '../../shared/rubric.ts'
import { type ClaudeBindingContext, createClaudeBindingSession, targetMatches } from '../contexts/claude.ts'
import catalogue from './index.ts'

const temporaryDirectories: string[] = []
const originalMcpSource = process.env.KI_MCP_SOURCE
afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) rmSync(directory, { recursive: true, force: true })
  if (originalMcpSource === undefined) delete process.env.KI_MCP_SOURCE
  else process.env.KI_MCP_SOURCE = originalMcpSource
})

test('the Claude catalogue is independently complete', () => {
  expect(catalogue.contract).toBe(1)
  expect(catalogue.name).toBe('ki-env-binding-claude')
  expect('packageScripts' in catalogue).toBe(false)
  expect(catalogue.families[0]?.items.map((item) => item.code)).toEqual(['CLAUDEBIND-1', 'CLAUDEBIND-J1'])
})

test('Claude binding changes remain diagnostic apart from rubric publication', () => {
  const items = catalogue.families.flatMap((family) => family.items as readonly unknown[]) as readonly {
    code: string
    mechanical?: { remediation: { class: string } }
    judgment?: { scope: string; prompt: string; outcomes: readonly string[]; guidance: string }
  }[]
  expect(items.filter((item) => item.mechanical?.remediation.class === 'automatic').map((item) => item.code)).toEqual([
    'RUBRIC-1'
  ])
  expect(items.find((item) => item.code === 'CLAUDEBIND-1')?.mechanical?.remediation.class).toBe('diagnostic')
  expect(items.find((item) => item.code === 'CLAUDEBIND-J1')?.judgment).toMatchObject({
    scope: expect.any(String),
    outcomes: expect.any(Array),
    guidance: expect.any(String)
  })
})

test('the Claude target needs explicit URL transport and full definition equality', () => {
  const repository = tempDir('ki-binding-claude-repository-')
  const home = tempDir('ki-binding-claude-home-')
  temporaryDirectories.push(repository, home)
  const source = join(home, 'mcp-servers.yaml')
  process.env.KI_MCP_SOURCE = source
  writeFileSync(
    source,
    'mcpServers:\n  - name: ki-url\n    clients: [claude-code]\n    url: https://example.invalid/mcp\n    transports: { claude-code: http }\n'
  )
  writeFileSync(
    join(home, '.claude.json'),
    '{"mcpServers":{"ki-url":{"type":"sse","url":"https://example.invalid/mcp"}}}\n'
  )
  const context = createClaudeBindingSession({
    mode: 'audit',
    repository,
    userHome: home,
    configuration: {}
  }).subjects[0]?.context() as ClaudeBindingContext
  const family = catalogue.families[0] as RubricFamily<ClaudeBindingContext, ClaudeBindingContext>
  expect(family.items[0]?.mechanical?.audit.run(context)[0]?.status).toBe('VIOLATION')
})

test('the Claude target compares literals exactly without reading rendered secret values', () => {
  const repository = tempDir('ki-binding-claude-repository-')
  const home = tempDir('ki-binding-claude-home-')
  temporaryDirectories.push(repository, home)
  const source = join(home, 'mcp-servers.yaml')
  process.env.KI_MCP_SOURCE = source
  mkdirSync(join(home, 'Library', 'Application Support', 'Claude'), { recursive: true })
  writeFileSync(
    source,
    'mcpServers:\n  - name: ki-stdio\n    clients: [claude-desktop]\n    command: /usr/bin/node\n    args: [~/server.mjs]\n    env:\n      ACCESS_LEVEL: read\n      TOKEN: { op: op://vault/item/field }\n'
  )
  writeFileSync(
    join(home, 'Library', 'Application Support', 'Claude', 'claude_desktop_config.json'),
    `{"mcpServers":{"ki-stdio":{"command":"/usr/bin/node","args":["${home}/server.mjs"],"env":{"ACCESS_LEVEL":"read","TOKEN":"resolved-secret"}}}}\n`
  )
  const context = createClaudeBindingSession({
    mode: 'audit',
    repository,
    userHome: home,
    configuration: {}
  }).subjects[0]?.context() as ClaudeBindingContext
  const family = catalogue.families[0] as RubricFamily<ClaudeBindingContext, ClaudeBindingContext>
  expect(family.items[0]?.mechanical?.audit.run(context)[1]?.status).toBe('PASS')
})

const claudeMismatches = (
  entry: ServerEntry,
  server: Record<string, unknown>,
  home = '/home/example',
  extras: Record<string, Record<string, unknown>> = {}
) =>
  targetMatches(
    { kind: 'valid', entries: [entry] },
    'claude-code',
    { kind: 'valid', path: join(home, '.claude.json'), servers: { [entry.name]: server, ...extras } },
    home,
    'alpha'
  )

const claudeStdio = (command = 'node'): ServerEntry => ({
  name: 'ki-stdio',
  clients: ['claude-code'],
  command,
  args: ['~/server.mjs'],
  env: { ACCESS_LEVEL: 'read', TOKEN: { op: 'op://vault/item/field' } }
})

test('the Claude target accepts only the safe rendered stdio projections', () => {
  const home = '/home/example'
  const entry = claudeStdio()
  const commands = new Set(['node', Bun.which('node'), join(home, '.local', 'share', 'mise', 'shims', 'node')])

  for (const command of commands) {
    if (!command) continue
    for (const argument of ['~/server.mjs', join(home, 'server.mjs')]) {
      expect(
        claudeMismatches(
          entry,
          {
            type: 'stdio',
            command,
            args: [argument],
            env: { ACCESS_LEVEL: 'read', TOKEN: 'resolved-secret' }
          },
          home,
          { unrelated: { command: 'other' } }
        )
      ).toEqual([])
    }
  }
})

test('the Claude target rejects unsafe command, argument, and environment equivalence', () => {
  const home = '/home/example'
  const entry = claudeStdio()
  const command = join(home, '.local', 'share', 'mise', 'shims', 'node')
  const valid = {
    type: 'stdio',
    command,
    args: [join(home, 'server.mjs')],
    env: { ACCESS_LEVEL: 'read', TOKEN: 'resolved-secret' }
  }
  const invalid = [
    { ...valid, command: '/wrong/node' },
    { ...valid, args: ['/wrong/server.mjs'] },
    { ...valid, env: { ACCESS_LEVEL: 'write', TOKEN: 'resolved-secret' } },
    { ...valid, env: { ACCESS_LEVEL: 'read' } },
    { ...valid, env: { ACCESS_LEVEL: 'read', TOKEN: 'resolved-secret', EXTRA: 'value' } },
    { ...valid, env: { ACCESS_LEVEL: 'read', TOKEN: '' } }
  ]

  for (const server of invalid) expect(claudeMismatches(entry, server, home)).toEqual([entry])
  expect(claudeMismatches(claudeStdio('./node'), { ...valid, command }, home)).toEqual([claudeStdio('./node')])
  expect(
    claudeMismatches(
      claudeStdio('python'),
      { ...valid, command: join(home, '.local', 'share', 'mise', 'shims', 'python') },
      home
    )
  ).toEqual([claudeStdio('python')])
})

test('the Claude target keeps URL comparison exact and ignores unrelated native servers', () => {
  const entry = {
    name: 'ki-url',
    clients: ['claude-code', 'claude-desktop'],
    url: 'https://example.invalid/mcp',
    transports: { 'claude-code': 'http', 'claude-desktop': 'sse' }
  } as unknown as Extract<ServerEntry, { url: string }>
  const exact = { type: 'http', url: entry.url }

  expect(claudeMismatches(entry, exact, '/home/example', { unrelated: { url: 'https://other.invalid' } })).toEqual([])
  expect(
    targetMatches(
      { kind: 'valid', entries: [entry] },
      'claude-desktop',
      {
        kind: 'valid',
        path: '/home/example/claude_desktop_config.json',
        servers: { [entry.name]: { type: 'sse', url: entry.url } }
      },
      '/home/example',
      'alpha'
    )
  ).toEqual([])
  expect(claudeMismatches(entry, { ...exact, type: 'sse' })).toEqual([entry])
  expect(claudeMismatches(entry, { ...exact, type: 'url' })).toEqual([entry])
  expect(claudeMismatches(entry, { ...exact, url: 'https://wrong.invalid/mcp' })).toEqual([entry])
  expect(
    targetMatches(
      { kind: 'valid', entries: [entry] },
      'claude-code',
      { kind: 'valid', path: '/home/example/.claude.json', servers: { unrelated: exact } },
      '/home/example',
      'alpha'
    )
  ).toEqual([entry])
})

test('CLAUDEBIND-1 expects an entry with a rigs list only on a listed rig', () => {
  const entry: ServerEntry = {
    name: 'ki-alpha',
    clients: ['claude-code'],
    command: 'node',
    args: [],
    env: {},
    rigs: ['alpha']
  }
  const target = { kind: 'valid', path: '/home/example/.claude.json', servers: {} } as const
  expect(targetMatches({ kind: 'valid', entries: [entry] }, 'claude-code', target, '/home/example', 'alpha')).toEqual([
    entry
  ])
  expect(targetMatches({ kind: 'valid', entries: [entry] }, 'claude-code', target, '/home/example', 'beta')).toEqual([])
})
