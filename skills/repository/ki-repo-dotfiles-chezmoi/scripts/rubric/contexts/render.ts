import { type Dirent, existsSync, lstatSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { readSource, type SourceState } from '../../shared/binding.ts'

export type RenderDataEvidence = { path: string; pattern: 'data-merge' | 'managed-source'; source: SourceState }
/**
 * The MCP render path's evidence, under the MCP rendering standard. `applicable` is the skill's own declaration;
 * `declared` is its `mcp_render` key; `inUse` is whether the render checks apply: rendering declared, or found
 * through render data, the render partial or a target that calls it.
 */
export type RenderContext = {
  repository: string
  repositoryState: 'absent' | 'physical' | 'unsafe'
  applicable: boolean
  declared: boolean
  inUse: boolean
  data: readonly RenderDataEvidence[]
  templates: readonly string[]
  /** Target templates that call the partial by either name, whether or not the partial exists. */
  callers: readonly string[]
  wiredTargets: readonly string[]
  unsafePaths: readonly string[]
}

const physical = (path: string): boolean =>
  existsSync(path) && lstatSync(path).isFile() && !lstatSync(path).isSymbolicLink()
const callsPartial = (content: string, partial: string): boolean =>
  new RegExp(`{{-?\\s*template\\s+${JSON.stringify(partial)}\\s+[^}]+-?}}`).test(content)
const PARTIAL_NAMES = ['mcp-servers-json', 'mcp-servers-json.tmpl'] as const

type RenderEvidence = Pick<RenderContext, 'data' | 'templates' | 'callers' | 'wiredTargets' | 'unsafePaths'>

// Only a declared skill is walked, and a declaration is read only from a physical repository directory.
const inspectRender = (repository: string): RenderEvidence => {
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
  const calling = (names: readonly string[]) =>
    targets
      .filter(({ content }) => names.some((name) => callsPartial(content, name)))
      .map(({ path }) => path)
      .sort()
  return {
    data: data.sort((left, right) => left.path.localeCompare(right.path)),
    templates: templates.sort(),
    callers: calling(PARTIAL_NAMES),
    wiredTargets: calling(templates.map((path) => path.slice('.chezmoitemplates/'.length))),
    unsafePaths: [...new Set(unsafePaths)].sort()
  }
}
/**
 * Gathers the render path's evidence once for the session. An undeclared skill walks nothing, since every render
 * criterion reports not applicable there. The render checks apply where `mcp_render` declares rendering or the
 * walk finds render data, the partial or a target calling it, so a declared or called partial that is missing
 * is reported rather than read as a repository that renders nothing.
 */
export const renderContext = (
  repository: string,
  repositoryState: RenderContext['repositoryState'],
  applicable: boolean,
  declared: boolean
): RenderContext => {
  if (!applicable)
    return {
      repository,
      repositoryState,
      applicable,
      declared: false,
      inUse: false,
      data: [],
      templates: [],
      callers: [],
      wiredTargets: [],
      unsafePaths: []
    }
  const evidence = inspectRender(repository)
  const found = evidence.data.length > 0 || evidence.templates.length > 0 || evidence.callers.length > 0
  return { repository, repositoryState, applicable, declared, inUse: declared || found, ...evidence }
}
