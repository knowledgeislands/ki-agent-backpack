import { type Dirent, lstatSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { CODEX_RUNTIMES, type RuntimeDeclaration, runtimeChecksRun } from './runtimes.ts'

export type CodexDefinition = { file: string; values: ReadonlyMap<string, unknown>; parseError: string | null }
export type CodexContext = {
  /** Whether the `chatgpt` runtime reference's checks run in this repository. */
  declared: boolean
  runtimes: RuntimeDeclaration
  definition: CodexDefinition | null
  definitions: readonly CodexDefinition[]
  unsafePath: string | null
  rootState: 'absent' | 'physical' | 'unsafe'
}
const state = (path: string): 'missing' | 'file' | 'directory' | 'unsafe' => {
  try {
    const entry = lstatSync(path)
    return entry.isSymbolicLink() ? 'unsafe' : entry.isFile() ? 'file' : entry.isDirectory() ? 'directory' : 'unsafe'
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === 'ENOENT' ? 'missing' : 'unsafe'
  }
}
const parse = (file: string): CodexDefinition => {
  const text = readFileSync(file, 'utf8')
  try {
    const value = Bun.TOML.parse(text)
    return value && typeof value === 'object' && !Array.isArray(value)
      ? { file, values: new Map(Object.entries(value)), parseError: null }
      : { file, values: new Map(), parseError: 'TOML root must be a table.' }
  } catch (error) {
    return { file, values: new Map(), parseError: error instanceof Error ? error.message : 'TOML could not be parsed.' }
  }
}
/** One `chatgpt-codex` source subject, with the context its CODEX criteria read. */
export type CodexSubject = { readonly subject: string; readonly context: CodexContext }

/**
 * Reads the candidate `chatgpt-codex` source payload under `.codex/agents/`. Where the checks do not run, as
 * `runtimeChecksRun` sets, one subject carries the not-applicable context.
 */
export const inspectCodexSources = (
  repository: string,
  runtimes: RuntimeDeclaration,
  optedIn = false
): readonly CodexSubject[] => {
  const root = resolve(repository)
  const agentRoot = join(root, '.codex', 'agents')
  const raw = state(agentRoot)
  const rootState = raw === 'missing' ? 'absent' : raw === 'directory' ? 'physical' : 'unsafe'
  const files: string[] = []
  const unsafe: string[] = []
  const walk = (directory: string, depth: number): void => {
    if (depth > 12) {
      unsafe.push(relative(root, directory))
      return
    }
    let entries: Dirent[]
    try {
      entries = readdirSync(directory, { withFileTypes: true })
    } catch {
      unsafe.push(relative(root, directory))
      return
    }
    for (const entry of entries) {
      const path = join(directory, entry.name)
      const entryState = state(path)
      if (entryState === 'directory') walk(path, depth + 1)
      else if (entryState === 'file' && entry.name.endsWith('.toml')) files.push(path)
      else if (entryState === 'unsafe') unsafe.push(relative(root, path))
    }
  }
  if (rootState === 'physical') walk(agentRoot, 0)
  else if (rootState === 'unsafe') unsafe.push('.codex/agents')
  const declared = runtimeChecksRun(runtimes, CODEX_RUNTIMES, files.length > 0 || unsafe.length > 0, optedIn)
  const context = (
    definition: CodexDefinition | null,
    unsafePath: string | null,
    definitions: readonly CodexDefinition[]
  ): CodexContext => ({ declared, runtimes, definition, definitions, unsafePath, rootState })
  if (!declared) return [{ subject: '.codex/agents', context: context(null, null, []) }]
  const definitions: CodexDefinition[] = []
  for (const file of files.sort()) {
    try {
      definitions.push(parse(file))
    } catch {
      unsafe.push(relative(root, file))
    }
  }
  const subjects: CodexSubject[] = definitions.map((definition) => ({
    subject: relative(root, definition.file),
    context: context(definition, null, definitions)
  }))
  for (const unsafePath of [...new Set(unsafe)].sort())
    subjects.push({ subject: unsafePath, context: context(null, unsafePath, definitions) })
  if (!subjects.length) subjects.push({ subject: '.codex/agents', context: context(null, null, definitions) })
  return subjects
}
