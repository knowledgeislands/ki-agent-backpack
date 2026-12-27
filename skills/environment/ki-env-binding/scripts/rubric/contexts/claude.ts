import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { physicalFile, type ServerEntry, type SourceState, targeted } from '../../shared/binding.ts'
import type { RuntimeDeclaration } from './runtimes.ts'

type ClaudeTarget =
  | { kind: 'unavailable'; path: string }
  | { kind: 'invalid'; path: string }
  | { kind: 'valid'; path: string; servers: Readonly<Record<string, Record<string, unknown>>> }
export type ClaudeBindingContext = {
  home: string
  source: string
  sourceState: SourceState
  /** The repository's declared runtimes; the Claude criteria apply only where they name a Claude runtime. */
  runtimes: RuntimeDeclaration
  code: ClaudeTarget
  desktop: ClaudeTarget
  /** The rig the audit runs on, by short host name; entries whose `rigs` list leaves it out are not expected here. */
  rig: string
}

const target = (path: string): ClaudeTarget => {
  if (!physicalFile(path)) return { kind: 'unavailable', path }
  try {
    const parsed = JSON.parse(readFileSync(path, 'utf8')) as { mcpServers?: unknown }
    if (!parsed.mcpServers || typeof parsed.mcpServers !== 'object' || Array.isArray(parsed.mcpServers))
      return { kind: 'invalid', path }
    const servers: Record<string, Record<string, unknown>> = {}
    for (const [name, value] of Object.entries(parsed.mcpServers as Record<string, unknown>)) {
      if (!value || typeof value !== 'object' || Array.isArray(value)) return { kind: 'invalid', path }
      servers[name] = value as Record<string, unknown>
    }
    return { kind: 'valid', path, servers }
  } catch {
    return { kind: 'invalid', path }
  }
}
const sameEnvironment = (expected: Readonly<Record<string, string | { op: string }>>, actual: unknown): boolean => {
  if (actual !== undefined && (!actual || typeof actual !== 'object' || Array.isArray(actual))) return false
  const received = (actual ?? {}) as Record<string, unknown>
  if (JSON.stringify(Object.keys(received).sort()) !== JSON.stringify(Object.keys(expected).sort())) return false
  return Object.entries(expected).every(([key, value]) =>
    typeof value === 'string' ? received[key] === value : typeof received[key] === 'string' && received[key].length > 0
  )
}
const sameCommand = (expected: string, actual: unknown, home: string): boolean => {
  if (typeof actual !== 'string') return false
  if (expected.includes('/')) return actual === expected
  return (
    actual === expected ||
    actual === Bun.which(expected) ||
    (expected === 'node' && actual === join(home, '.local', 'share', 'mise', 'shims', 'node'))
  )
}
const renderedArgument = (argument: string, home: string): string =>
  argument === '~' ? home : argument.startsWith('~/') ? join(home, argument.slice(2)) : argument
const sameArguments = (expected: readonly string[], actual: unknown, home: string): boolean =>
  Array.isArray(actual) &&
  actual.length === expected.length &&
  expected.every(
    (argument, index) =>
      typeof actual[index] === 'string' &&
      (actual[index] === argument || actual[index] === renderedArgument(argument, home))
  )
const same = (
  entry: ServerEntry,
  actual: Record<string, unknown> | undefined,
  home: string,
  client: 'claude-code' | 'claude-desktop'
): boolean => {
  if (!actual) return false
  if ('url' in entry) return actual.type === entry.transports[client] && actual.url === entry.url
  return (
    (actual.type === undefined || actual.type === 'stdio') &&
    sameCommand(entry.command, actual.command, home) &&
    sameArguments(entry.args, actual.args ?? [], home) &&
    sameEnvironment(entry.env, actual.env)
  )
}

/** The Claude runtime reference's evidence: the Claude Code and Claude Desktop JSON surfaces under `home`. */
export const claudeBindingContext = (
  home: string,
  source: string,
  sourceState: SourceState,
  runtimes: RuntimeDeclaration,
  rig: string
): ClaudeBindingContext => ({
  home,
  source,
  sourceState,
  runtimes,
  code: target(join(home, '.claude.json')),
  desktop: target(join(home, 'Library', 'Application Support', 'Claude', 'claude_desktop_config.json')),
  rig
})
export const targetMatches = (
  sourceState: SourceState,
  client: 'claude-code' | 'claude-desktop',
  targetState: ClaudeTarget,
  home: string,
  rig: string
): ReturnType<typeof targeted> | null =>
  sourceState.kind === 'valid' && targetState.kind === 'valid'
    ? targeted(sourceState.entries, client, rig).filter(
        (entry) => !same(entry, targetState.servers[entry.name], home, client)
      )
    : null
