import { type Dirent, existsSync, lstatSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { readSource, type SourceState } from '../../shared/binding.ts'

export type RenderDataEvidence = { path: string; pattern: 'data-merge' | 'managed-source'; source: SourceState }
/**
 * The MCP render path's evidence, under the MCP rendering standard. `applicable` is the skill's own declaration;
 * `inUse` is whether the repository renders MCP servers at all, shown by render data or the render partial.
 */
export type RenderContext = {
  repository: string
  repositoryState: 'absent' | 'physical' | 'unsafe'
  applicable: boolean
  inUse: boolean
  data: readonly RenderDataEvidence[]
  templates: readonly string[]
  wiredTargets: readonly string[]
  unsafePaths: readonly string[]
}

const physical = (path: string): boolean =>
  existsSync(path) && lstatSync(path).isFile() && !lstatSync(path).isSymbolicLink()
const callsPartial = (content: string, partial: string): boolean =>
  new RegExp(`{{-?\\s*template\\s+${JSON.stringify(partial)}\\s+[^}]+-?}}`).test(content)

const inspectRender = (repository: string): Omit<RenderContext, 'applicable' | 'inUse'> => {
  if (!existsSync(repository))
    return { repository, repositoryState: 'absent', data: [], templates: [], wiredTargets: [], unsafePaths: [] }
  const rootState = lstatSync(repository)
  if (!rootState.isDirectory() || rootState.isSymbolicLink())
    return {
      repository,
      repositoryState: 'unsafe',
      data: [],
      templates: [],
      wiredTargets: [],
      unsafePaths: [repository]
    }
  const data: RenderDataEvidence[] = [],
    templates: string[] = [],
    targets: { path: string; content: string }[] = [],
    unsafePaths: string[] = []
  const walk = (directory: string, depth = 0): void => {
    if (depth > 6) return
    let entries: Dirent[]
    try {
      entries = readdirSync(directory, { withFileTypes: true })
    } catch {
      unsafePaths.push(relative(repository, directory) || '.')
      return
    }
    for (const entry of entries) {
      if (entry.name === '.git' || entry.name === 'node_modules') continue
      const path = join(directory, entry.name),
        subject = relative(repository, path)
      let state: ReturnType<typeof lstatSync>
      try {
        state = lstatSync(path)
      } catch {
        unsafePaths.push(subject)
        continue
      }
      if (state.isSymbolicLink()) {
        if (
          entry.name === '.chezmoidata' ||
          entry.name === '.chezmoitemplates' ||
          /mcp/i.test(entry.name) ||
          entry.name.endsWith('.tmpl')
        )
          unsafePaths.push(subject)
        continue
      }
      if (state.isDirectory()) {
        walk(path, depth + 1)
        continue
      }
      if (!state.isFile()) {
        if (entry.name.endsWith('.tmpl')) unsafePaths.push(subject)
        continue
      }
      if (subject.startsWith('.chezmoidata/') && /mcp.*\.ya?ml$/i.test(entry.name))
        data.push({ path: subject, pattern: 'data-merge', source: readSource(path) })
      else if (entry.name === 'mcp-servers.yaml')
        data.push({ path: subject, pattern: 'managed-source', source: readSource(path) })
      if (subject === '.chezmoitemplates/mcp-servers-json' || subject === '.chezmoitemplates/mcp-servers-json.tmpl')
        templates.push(subject)
      if (entry.name.endsWith('.tmpl') && subject !== '.chezmoitemplates/mcp-servers-json.tmpl' && physical(path))
        targets.push({ path: subject, content: readFileSync(path, 'utf8') })
    }
  }
  walk(repository)
  const wiredTargets = targets
    .filter(({ content }) => templates.some((path) => callsPartial(content, path.slice('.chezmoitemplates/'.length))))
    .map(({ path }) => path)
    .sort()
  return {
    repository,
    repositoryState: 'physical',
    data: data.sort((left, right) => left.path.localeCompare(right.path)),
    templates: templates.sort(),
    wiredTargets,
    unsafePaths: [...new Set(unsafePaths)].sort()
  }
}
/**
 * Gathers the render path's evidence once for the session. An undeclared skill walks nothing, since every render
 * criterion reports not applicable there.
 */
export const renderContext = (
  repository: string,
  repositoryState: RenderContext['repositoryState'],
  applicable: boolean
): RenderContext => {
  if (!applicable)
    return {
      repository,
      repositoryState,
      applicable,
      inUse: false,
      data: [],
      templates: [],
      wiredTargets: [],
      unsafePaths: []
    }
  const evidence = inspectRender(repository)
  return { ...evidence, applicable, inUse: evidence.data.length > 0 || evidence.templates.length > 0 }
}
