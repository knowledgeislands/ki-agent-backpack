import { existsSync, lstatSync, readFileSync } from 'node:fs'
import { hostname } from 'node:os'
import { join, resolve } from 'node:path'

declare const Bun: { YAML: { parse(input: string): unknown }; which(command: string): string | null }

export const CLIENTS = ['mcporter', 'claude-code', 'claude-desktop', 'chatgpt-codex'] as const
export type Client = (typeof CLIENTS)[number]
export type Transport = 'stdio' | 'http' | 'sse' | 'streamable_http'
export type Lifecycle = 'ephemeral' | 'keep-alive'
export type SecretReference = { op: string }
export type EnvValue = string | SecretReference
export type ServerEntry =
  | {
      name: string
      clients: readonly Client[]
      command: string
      args: readonly string[]
      env: Readonly<Record<string, EnvValue>>
      lifecycle?: Lifecycle
      rigs?: readonly string[]
    }
  | {
      name: string
      clients: readonly Client[]
      url: string
      auth?: 'oauth'
      transports: Readonly<Partial<Record<Client, Transport>>>
      headers?: Readonly<Record<string, EnvValue>>
      lifecycle?: Lifecycle
      rigs?: readonly string[]
    }
export type SourceState =
  | { kind: 'absent' }
  | { kind: 'invalid'; message: string }
  | { kind: 'valid'; entries: readonly ServerEntry[] }

const CLIENT_TRANSPORTS: Readonly<Record<Client, readonly Transport[]>> = {
  mcporter: ['http', 'sse'],
  'claude-code': ['http', 'sse'],
  'claude-desktop': ['http', 'sse'],
  'chatgpt-codex': ['streamable_http']
}
const LIFECYCLES: readonly Lifecycle[] = ['ephemeral', 'keep-alive']

export const physicalFile = (path: string): boolean =>
  existsSync(path) && lstatSync(path).isFile() && !lstatSync(path).isSymbolicLink()

export const resolveSource = ({
  home,
  override = process.env.KI_MCP_SOURCE,
  xdg = process.env.XDG_CONFIG_HOME
}: {
  home: string
  override?: string
  xdg?: string
}): string => {
  if (override) return resolve(override)
  return join(xdg && /^\//.test(xdg) ? xdg : join(resolve(home), '.config'), 'ki', 'mcp-servers.yaml')
}

const record = (value: unknown): Record<string, unknown> | null =>
  value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : null

const values = (value: unknown): Readonly<Record<string, EnvValue>> | null => {
  if (value === undefined) return {}
  const entries = record(value)
  if (!entries) return null
  const result: Record<string, EnvValue> = {}
  for (const [key, item] of Object.entries(entries)) {
    if (!key) return null
    const secret = record(item)
    if (typeof item === 'string') result[key] = item
    else if (
      secret &&
      Object.keys(secret).length === 1 &&
      typeof secret.op === 'string' &&
      secret.op.startsWith('op://') &&
      secret.op.length > 'op://'.length
    )
      result[key] = { op: secret.op }
    else return null
  }
  return result
}

const parseEntry = (value: unknown, index: number): ServerEntry => {
  const entry = record(value)
  if (!entry) throw new Error(`entry ${index + 1} must be a mapping`)
  const keys = Object.keys(entry)
  if (
    keys.some(
      (key) =>
        ![
          'name',
          'clients',
          'command',
          'args',
          'env',
          'url',
          'transports',
          'headers',
          'auth',
          'lifecycle',
          'rigs'
        ].includes(key)
    )
  )
    throw new Error(`entry ${index + 1} has an unsupported field`)
  if (typeof entry.name !== 'string' || !entry.name) throw new Error(`entry ${index + 1} has no non-empty name`)
  if (
    !Array.isArray(entry.clients) ||
    !entry.clients.length ||
    !entry.clients.every((client) => CLIENTS.includes(client as Client))
  )
    throw new Error(`entry ${index + 1} has invalid clients`)
  const clients = entry.clients as Client[]
  if (new Set(clients).size !== clients.length) throw new Error(`entry ${index + 1} repeats a client`)
  if (entry.lifecycle !== undefined && !LIFECYCLES.includes(entry.lifecycle as Lifecycle))
    throw new Error(`entry ${index + 1} has an invalid lifecycle`)
  const lifecycle = entry.lifecycle as Lifecycle | undefined
  if (
    entry.rigs !== undefined &&
    (!Array.isArray(entry.rigs) ||
      !entry.rigs.length ||
      !entry.rigs.every((rig) => typeof rig === 'string' && rig.length > 0) ||
      new Set(entry.rigs).size !== entry.rigs.length)
  )
    throw new Error(`entry ${index + 1} has invalid rigs`)
  const rigs = entry.rigs as string[] | undefined
  if ((typeof entry.command === 'string') === (typeof entry.url === 'string'))
    throw new Error(`entry ${index + 1} must define exactly one command or url`)
  if (typeof entry.command === 'string') {
    if (
      !entry.command ||
      entry.transports !== undefined ||
      entry.url !== undefined ||
      entry.headers !== undefined ||
      entry.auth !== undefined
    )
      throw new Error(`entry ${index + 1} has invalid stdio fields`)
    if (entry.args !== undefined && (!Array.isArray(entry.args) || !entry.args.every((arg) => typeof arg === 'string')))
      throw new Error(`entry ${index + 1} has invalid args`)
    const variables = values(entry.env)
    if (!variables) throw new Error(`entry ${index + 1} has invalid env`)
    return {
      name: entry.name,
      clients,
      command: entry.command,
      args: (entry.args as string[] | undefined) ?? [],
      env: variables,
      ...(lifecycle ? { lifecycle } : {}),
      ...(rigs ? { rigs } : {})
    }
  }
  if (!entry.url || entry.args !== undefined || entry.env !== undefined)
    throw new Error(`entry ${index + 1} has invalid URL fields`)
  if (entry.auth !== undefined && entry.auth !== 'oauth') throw new Error(`entry ${index + 1} has invalid auth`)
  const transports = record(entry.transports)
  const headers = values(entry.headers)
  if (!headers) throw new Error(`entry ${index + 1} has invalid headers`)
  if (
    !transports ||
    Object.keys(transports).length !== clients.length ||
    clients.some(
      (client) =>
        typeof transports[client] !== 'string' || !CLIENT_TRANSPORTS[client].includes(transports[client] as Transport)
    )
  )
    throw new Error(`entry ${index + 1} must declare one supported transport for each URL client`)
  return {
    name: entry.name,
    clients,
    url: entry.url as string,
    ...(entry.auth ? { auth: entry.auth } : {}),
    transports: transports as Partial<Record<Client, Transport>>,
    headers,
    ...(lifecycle ? { lifecycle } : {}),
    ...(rigs ? { rigs } : {})
  }
}

export const readSource = (path: string): SourceState => {
  if (!existsSync(path)) return { kind: 'absent' }
  if (!physicalFile(path)) return { kind: 'invalid', message: 'the source is not a physical regular file' }
  try {
    const parsed = record(Bun.YAML.parse(readFileSync(path, 'utf8')))
    if (!parsed || Object.keys(parsed).some((key) => key !== 'mcpServers') || !Array.isArray(parsed.mcpServers))
      throw new Error('mcpServers must be the only top-level list')
    const entries = parsed.mcpServers.map(parseEntry)
    if (new Set(entries.map(({ name }) => name)).size !== entries.length) throw new Error('server names must be unique')
    return { kind: 'valid', entries }
  } catch (error) {
    return { kind: 'invalid', message: error instanceof Error ? error.message : 'unknown parse error' }
  }
}

/**
 * The rig this machine is: its host name up to the first dot, as chezmoi's `.chezmoi.hostname` gives it. Throws when
 * the host name is empty, so a caller fails rather than guessing which rig it runs on.
 */
export const currentRig = (name: string = hostname()): string => {
  const rig = name.split('.')[0]?.trim() ?? ''
  if (!rig) throw new Error('cannot tell which rig this is: the host name is empty')
  return rig
}

/** The entries targeting `client` on `rig`: an entry without a `rigs` list belongs on every rig. */
export const targeted = (entries: readonly ServerEntry[], client: Client, rig: string): readonly ServerEntry[] =>
  entries.filter((entry) => entry.clients.includes(client) && (!entry.rigs || entry.rigs.includes(rig)))
