import { afterEach, expect, test } from 'bun:test'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import type { ServerEntry } from '../../shared/binding.ts'
import { createBindingSession } from '../contexts/binding.ts'
import { type CodexBindingContext, mismatches } from '../contexts/codex.ts'
import { CODEXBIND } from './codexbind.ts'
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
  const repository = tempDir('ki-binding-codex-repository-')
  temporaryDirectories.push(repository)
  if (runtimes)
    writeFileSync(
      join(repository, '.ki.toml'),
      `[skills.ki-repo]\nsupported_runtimes = [${runtimes.map((runtime) => `"${runtime}"`).join(', ')}]\n`
    )
  return repository
}

const codexContext = (
  repository: string,
  home: string,
  configuration: Readonly<Record<string, unknown>> = {}
): CodexBindingContext =>
  createBindingSession({ mode: 'audit', repository, userHome: home, configuration })
    .subjects.find(({ families }) => families[0] === 'CODEXBIND')
    ?.context().codex as CodexBindingContext

test('the merged catalogue carries the Codex runtime reference family', () => {
  expect(catalogue.contract).toBe(1)
  expect(catalogue.name).toBe('ki-env-binding')
  expect(catalogue.families.find((family) => family.code === 'CODEXBIND')).toBe(CODEXBIND as never)
  expect(CODEXBIND.items.map((item) => item.code)).toEqual(['CODEXBIND-1', 'CODEXBIND-J1'])
})

test('the Codex criteria expose complete v1 remediation and review metadata', () => {
  const items = CODEXBIND.items
  const mechanical = items.find((item) => item.code === 'CODEXBIND-1')?.mechanical
  const judgment = items.find((item) => item.code === 'CODEXBIND-J1')?.judgment

  expect(mechanical?.remediation.class).toBe('diagnostic')
  expect(judgment?.scope).not.toBeEmpty()
  expect(judgment?.outcomes.length).toBeGreaterThan(0)
  expect(judgment?.guidance).not.toBeEmpty()
})

test('the Codex target compares complete definitions rather than names', () => {
  const repository = repositoryDeclaring(['chatgpt-codex'])
  const home = tempDir('ki-binding-codex-home-')
  temporaryDirectories.push(home)
  const source = join(home, 'mcp-servers.yaml')
  process.env.KI_MCP_SOURCE = source
  mkdirSync(join(home, '.codex'), { recursive: true })
  writeFileSync(
    source,
    'mcpServers:\n  - name: ki-url\n    clients: [chatgpt-codex]\n    url: https://example.invalid/mcp\n    transports: { chatgpt-codex: streamable_http }\n'
  )
  writeFileSync(join(home, '.codex', 'config.toml'), '[mcp_servers.ki-url]\nurl = "https://wrong.invalid/mcp"\n')
  expect(CODEXBIND.items[0]?.mechanical?.audit.run(codexContext(repository, home))[0]?.status).toBe('VIOLATION')
})

test('CODEXBIND-1 is not applicable where the repository declares no Codex runtime', () => {
  const home = tempDir('ki-binding-codex-home-')
  temporaryDirectories.push(home)
  process.env.KI_MCP_SOURCE = join(home, 'mcp-servers.yaml')
  writeFileSync(
    process.env.KI_MCP_SOURCE,
    'mcpServers:\n  - name: ki-url\n    clients: [chatgpt-codex]\n    url: https://example.invalid/mcp\n    transports: { chatgpt-codex: streamable_http }\n'
  )
  const statuses = (repository: string, configuration: Readonly<Record<string, unknown>> = {}) =>
    CODEXBIND.items[0]?.mechanical?.audit
      .run(codexContext(repository, home, configuration))
      ?.map(({ status }) => status)
  expect(statuses(repositoryDeclaring(['claude-code', 'claude-desktop']))).toEqual(['NOT_APPLICABLE'])
  expect(statuses(repositoryDeclaring(['claude-code', 'claude-desktop']), { chatgpt_binding: false })).toEqual([
    'NOT_APPLICABLE'
  ])
  expect(statuses(repositoryDeclaring(['claude-code', 'claude-desktop']), { claude_binding: true })).toEqual([
    'NOT_APPLICABLE'
  ])
})

test('CODEXBIND-1 runs where the family key is set or supported_runtimes cannot be read', () => {
  const home = tempDir('ki-binding-codex-home-')
  temporaryDirectories.push(home)
  process.env.KI_MCP_SOURCE = join(home, 'mcp-servers.yaml')
  writeFileSync(
    process.env.KI_MCP_SOURCE,
    'mcpServers:\n  - name: ki-stdio\n    clients: [claude-code, claude-desktop, chatgpt-codex]\n    command: node\n'
  )
  const statuses = (repository: string, configuration: Readonly<Record<string, unknown>> = {}) =>
    CODEXBIND.items[0]?.mechanical?.audit
      .run(codexContext(repository, home, configuration))
      ?.map(({ status }) => status)
  expect(statuses(repositoryDeclaring(['chatgpt-codex']))).toEqual(['INFO'])
  // The family's own key on [skills.ki-env-binding] selects it where supported_runtimes leaves it out.
  expect(statuses(repositoryDeclaring(['claude-code', 'claude-desktop']), { chatgpt_binding: true })).toEqual(['INFO'])
  // A value other than false counts as set, so a mistyped value runs the checks rather than skipping them.
  expect(statuses(repositoryDeclaring(['claude-code', 'claude-desktop']), { chatgpt_binding: 'yes' })).toEqual(['INFO'])
  // An absent .ki.toml, an unparsable one, and one without a readable list all fail closed.
  expect(statuses(repositoryDeclaring(null))).toEqual(['INFO'])
  const unparsable = repositoryDeclaring(null)
  writeFileSync(join(unparsable, '.ki.toml'), '[skills.ki-repo\nsupported_runtimes = \n')
  expect(statuses(unparsable)).toEqual(['INFO'])
  const unlisted = repositoryDeclaring(null)
  writeFileSync(join(unlisted, '.ki.toml'), '[skills.ki-repo]\nsupported_runtimes = "chatgpt-codex"\n')
  expect(statuses(unlisted)).toEqual(['INFO'])
})

const codexMismatches = (
  entry: ServerEntry,
  server: Record<string, unknown>,
  home = '/home/example',
  extras: Record<string, Record<string, unknown>> = {}
) =>
  mismatches(
    { kind: 'valid', entries: [entry] },
    { kind: 'valid', path: join(home, '.codex', 'config.toml'), servers: { [entry.name]: server, ...extras } },
    'alpha'
  )

const codexStdio = (command = 'node'): ServerEntry => ({
  name: 'ki-stdio',
  clients: ['chatgpt-codex'],
  command,
  args: ['~/server.mjs'],
  env: { ACCESS_LEVEL: 'read', TOKEN: { op: 'op://vault/item/field' } }
})

test('the Codex target accepts only the safe rendered stdio projections', () => {
  const home = '/home/example'
  const entry = codexStdio()
  const commands = new Set(['node', Bun.which('node'), join(home, '.local', 'share', 'mise', 'shims', 'node')])

  for (const command of commands) {
    if (!command) continue
    for (const argument of ['~/server.mjs', join(home, 'server.mjs')]) {
      expect(
        codexMismatches(
          entry,
          {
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

test('the Codex target rejects unsafe command, argument, and environment equivalence', () => {
  const home = '/home/example'
  const entry = codexStdio()
  const command = join(home, '.local', 'share', 'mise', 'shims', 'node')
  const valid = {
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

  for (const server of invalid) expect(codexMismatches(entry, server, home)).toEqual([entry])
  expect(codexMismatches(codexStdio('./node'), { ...valid, command }, home)).toEqual([codexStdio('./node')])
  expect(
    codexMismatches(
      codexStdio('python'),
      { ...valid, command: join(home, '.local', 'share', 'mise', 'shims', 'python') },
      home
    )
  ).toEqual([codexStdio('python')])
})

test('the Codex target keeps URL comparison exact and ignores unrelated native servers', () => {
  const entry = {
    name: 'ki-url',
    clients: ['chatgpt-codex'],
    url: 'https://example.invalid/mcp',
    transports: { 'chatgpt-codex': 'streamable_http' }
  } as unknown as Extract<ServerEntry, { url: string }>

  expect(
    codexMismatches(entry, { url: entry.url }, '/home/example', { unrelated: { url: 'https://other.invalid' } })
  ).toEqual([])
  expect(codexMismatches(entry, { url: 'https://wrong.invalid/mcp' })).toEqual([entry])
  expect(
    mismatches(
      { kind: 'valid', entries: [entry] },
      {
        kind: 'valid',
        path: '/home/example/.codex/config.toml',
        servers: { unrelated: { url: entry.url } }
      },
      'alpha'
    )
  ).toEqual([entry])
})

test('CODEXBIND-1 expects an entry with a rigs list only on a listed rig', () => {
  const entry: ServerEntry = {
    name: 'ki-alpha',
    clients: ['chatgpt-codex'],
    command: 'node',
    args: [],
    env: {},
    rigs: ['alpha']
  }
  const target = { kind: 'valid', path: '/home/example/.codex/config.toml', servers: {} } as const
  expect(mismatches({ kind: 'valid', entries: [entry] }, target, 'alpha')).toEqual([entry])
  expect(mismatches({ kind: 'valid', entries: [entry] }, target, 'beta')).toEqual([])
})
