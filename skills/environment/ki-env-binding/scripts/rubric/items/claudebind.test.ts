import { afterEach, expect, test } from 'bun:test'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import type { ServerEntry } from '../../shared/binding.ts'
import { createBindingSession } from '../contexts/binding.ts'
import { type ClaudeBindingContext, targetMatches } from '../contexts/claude.ts'
import { CLAUDEBIND } from './claudebind.ts'
import catalogue from './index.ts'

const temporaryDirectories: string[] = []
const originalMcpSource = process.env.KI_MCP_SOURCE
afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) rmSync(directory, { recursive: true, force: true })
  if (originalMcpSource === undefined) delete process.env.KI_MCP_SOURCE
  else process.env.KI_MCP_SOURCE = originalMcpSource
})

/** A repository whose `.ki.toml` declares the given runtimes. */
const repositoryDeclaring = (runtimes: readonly string[] | null): string => {
  const repository = tempDir('ki-binding-claude-repository-')
  temporaryDirectories.push(repository)
  if (runtimes)
    writeFileSync(
      join(repository, '.ki.toml'),
      `[skills.ki-repo]\nsupported_runtimes = [${runtimes.map((runtime) => `"${runtime}"`).join(', ')}]\n`
    )
  return repository
}

const claudeContext = (
  repository: string,
  home: string,
  configuration: Readonly<Record<string, unknown>> = {}
): ClaudeBindingContext =>
  createBindingSession({ mode: 'audit', repository, userHome: home, configuration })
    .subjects.find(({ families }) => families[0] === 'CLAUDEBIND')
    ?.context().claude as ClaudeBindingContext

test('the merged catalogue carries the Claude runtime reference family', () => {
  expect(catalogue.contract).toBe(1)
  expect(catalogue.name).toBe('ki-env-binding')
  expect('packageScripts' in catalogue).toBe(false)
  expect(catalogue.families.map((family) => family.code)).toEqual(['BIND', 'CLAUDEBIND', 'CODEXBIND', 'RUBRIC'])
  expect(CLAUDEBIND.items.map((item) => item.code)).toEqual(['CLAUDEBIND-1', 'CLAUDEBIND-J1'])
})

test('binding changes remain diagnostic apart from rubric publication', () => {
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
  const repository = repositoryDeclaring(['claude-code', 'claude-desktop'])
  const home = tempDir('ki-binding-claude-home-')
  temporaryDirectories.push(home)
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
  expect(CLAUDEBIND.items[0]?.mechanical?.audit.run(claudeContext(repository, home))[0]?.status).toBe('VIOLATION')
})

test('the Claude target compares literals exactly without reading rendered secret values', () => {
  const repository = repositoryDeclaring(['claude-code', 'claude-desktop'])
  const home = tempDir('ki-binding-claude-home-')
  temporaryDirectories.push(home)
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
  expect(CLAUDEBIND.items[0]?.mechanical?.audit.run(claudeContext(repository, home))[1]?.status).toBe('PASS')
})

test('CLAUDEBIND-1 is not applicable where the repository declares no Claude runtime', () => {
  const home = tempDir('ki-binding-claude-home-')
  temporaryDirectories.push(home)
  process.env.KI_MCP_SOURCE = join(home, 'mcp-servers.yaml')
  writeFileSync(
    process.env.KI_MCP_SOURCE,
    'mcpServers:\n  - name: ki-stdio\n    clients: [claude-code]\n    command: node\n'
  )
  const statuses = (repository: string, configuration: Readonly<Record<string, unknown>> = {}) =>
    CLAUDEBIND.items[0]?.mechanical?.audit
      .run(claudeContext(repository, home, configuration))
      ?.map(({ status }) => status)
  expect(statuses(repositoryDeclaring(['chatgpt-codex']))).toEqual(['NOT_APPLICABLE'])
  expect(statuses(repositoryDeclaring(['chatgpt-codex']), { claude_binding: false })).toEqual(['NOT_APPLICABLE'])
  expect(statuses(repositoryDeclaring(['chatgpt-codex']), { chatgpt_binding: true })).toEqual(['NOT_APPLICABLE'])
  const declared = CLAUDEBIND.items[0]?.mechanical?.audit.run(
    claudeContext(repositoryDeclaring(['claude-desktop']), home)
  )
  expect(declared?.map(({ status }) => status)).toEqual(['INFO', 'INFO'])
})

test('CLAUDEBIND-1 runs where the family key is set or supported_runtimes cannot be read', () => {
  const home = tempDir('ki-binding-claude-home-')
  temporaryDirectories.push(home)
  process.env.KI_MCP_SOURCE = join(home, 'mcp-servers.yaml')
  writeFileSync(
    process.env.KI_MCP_SOURCE,
    'mcpServers:\n  - name: ki-stdio\n    clients: [claude-code, claude-desktop, chatgpt-codex]\n    command: node\n'
  )
  const statuses = (repository: string, configuration: Readonly<Record<string, unknown>> = {}) =>
    CLAUDEBIND.items[0]?.mechanical?.audit
      .run(claudeContext(repository, home, configuration))
      ?.map(({ status }) => status)
  // The family's own key on [skills.ki-env-binding] selects it where supported_runtimes leaves it out.
  expect(statuses(repositoryDeclaring(['chatgpt-codex']), { claude_binding: true })).toEqual(['INFO', 'INFO'])
  // A value other than false counts as set, so a mistyped value runs the checks rather than skipping them.
  expect(statuses(repositoryDeclaring(['chatgpt-codex']), { claude_binding: 'yes' })).toEqual(['INFO', 'INFO'])
  // An absent .ki.toml, an unparsable one, and one without a readable list all fail closed.
  expect(statuses(repositoryDeclaring(null))).toEqual(['INFO', 'INFO'])
  const unparsable = repositoryDeclaring(null)
  writeFileSync(join(unparsable, '.ki.toml'), '[skills.ki-repo\nsupported_runtimes = \n')
  expect(statuses(unparsable)).toEqual(['INFO', 'INFO'])
  const unlisted = repositoryDeclaring(null)
  writeFileSync(join(unlisted, '.ki.toml'), '[skills.ki-repo]\nsupported_runtimes = "claude-code"\n')
  expect(statuses(unlisted)).toEqual(['INFO', 'INFO'])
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
