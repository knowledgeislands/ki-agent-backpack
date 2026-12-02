import { type Dirent, lstatSync, readdirSync, readFileSync } from 'node:fs'
import { basename, join, relative, resolve } from 'node:path'
import type {
  AuditOutcome,
  ConformWrite,
  RubricContextOptions,
  RubricPublicationContext,
  RubricSession
} from '../../shared/rubric.ts'
import {
  type CapabilityPublicationDraft,
  type CapabilitySource,
  prepareCapabilityPublication
} from './capability-publication.ts'
import { type BackpackGateContext, inspectCommitGate } from './commit-gate.ts'
import { prepareRootCapabilitySummary, type RootCapabilitySummaryDraft } from './root-capability-summary.ts'
import { prepareSkillDiagram, SKILL_DIAGRAMS, type SkillDiagramDraft } from './skill-diagrams.ts'
import { readSkillStats } from './skill-stats.ts'

export const BACKPACK_PARTS = ['skills', 'subagents', 'evals', 'hooks'] as const
export type BackpackPart = (typeof BACKPACK_PARTS)[number]

/**
 * A shelf's own page: `_index.md`, as every folder opens on it under cairn.summit's Repository shapes change (11), 4.4,
 * except `skills/`, whose `README.md` carries the generated capability catalogue.
 */
export const shelfPage = (part: BackpackPart): '_index.md' | 'README.md' =>
  part === 'skills' ? 'README.md' : '_index.md'

type PathState = 'missing' | 'file' | 'directory' | 'unsafe'
type RepositoryState = 'absent' | 'physical' | 'unsafe'

export type BackpackSkillEntry = {
  path: string
  directory: string
  declaredName: string | null
}

export type BackpackLayoutContext = {
  repository: string
  repositoryState: RepositoryState
  parts: readonly {
    name: BackpackPart
    state: PathState
    /** The shelf's own page, `_index.md`, or `README.md` on `skills/`. */
    page: '_index.md' | 'README.md'
    pageState: PathState
    /** A `README.md` on a shelf whose page is now `_index.md`, read in its place until it is renamed. */
    legacyReadmeState: PathState
  }[]
  rootFiles: Readonly<Record<'CLAUDE.md' | 'ROADMAP.md' | '.ki.toml', PathState>>
}

export type BackpackConfigContext = {
  repository: string
  repositoryState: RepositoryState
  state: 'missing' | 'physical' | 'unsafe'
  hasBackpackTable: boolean
  hasRepositoryTable: boolean
  prefix: string | null
  requestBackpackMarker?: () => void
}

export type BackpackSkillsContext = {
  repository: string
  repositoryState: RepositoryState
  skillsState: PathState
  skills: readonly BackpackSkillEntry[]
  unsafePaths: readonly string[]
  prefix: string | null
}

export type BackpackCapabilityPublicationContext = {
  repository: string
  state: CapabilityPublicationDraft['state']
  issues: readonly string[]
  requestUpdate?: () => void
}

export type BackpackRootCapabilitySummaryContext = {
  repository: string
  state: RootCapabilitySummaryDraft['state']
  issues: readonly string[]
  observed?: RootCapabilitySummaryDraft['observed']
  expected?: CapabilityPublicationDraft['counts']
  requestUpdate?: () => void
}

export type BackpackSkillDiagramContext = {
  repository: string
  path: string
  /** `not-applicable` when the repository does not declare `ki-diagrams`. */
  state: SkillDiagramDraft['state'] | 'not-applicable'
  issues: readonly string[]
  requestUpdate?: () => void
}

export type BackpackReviewContext = {
  repository: string
}

export type BackpackProvenanceContext = {
  repository: string
  payload: readonly AuditOutcome[]
}

export type BackpackRubricContext = {
  rubric: RubricPublicationContext
  capabilityPublication: BackpackCapabilityPublicationContext
  rootCapabilitySummary: BackpackRootCapabilitySummaryContext
  skillDiagrams: readonly BackpackSkillDiagramContext[]
  layout: BackpackLayoutContext
  config: BackpackConfigContext
  skills: BackpackSkillsContext
  review: BackpackReviewContext
  gate: BackpackGateContext
  provenance: BackpackProvenanceContext
}

const pathState = (path: string): PathState => {
  try {
    const state = lstatSync(path)
    if (state.isSymbolicLink()) return 'unsafe'
    if (state.isFile()) return 'file'
    if (state.isDirectory()) return 'directory'
    return 'unsafe'
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === 'ENOENT' ? 'missing' : 'unsafe'
  }
}

const repositoryState = (repository: string): RepositoryState => {
  const state = pathState(repository)
  return state === 'missing' ? 'absent' : state === 'directory' ? 'physical' : 'unsafe'
}

const parseFrontmatterName = (content: string): string | null => {
  const match = content.match(/^---\s*\n([\s\S]*?)\n---/)
  const nameMatch = match?.[1]?.match(/^name:\s*(.+)$/m)
  return nameMatch?.[1]?.trim() ?? null
}

const inspectSkills = (
  repository: string,
  state: RepositoryState
): Pick<BackpackSkillsContext, 'skillsState' | 'skills' | 'unsafePaths'> => {
  const root = join(repository, 'skills')
  const skillsState = state === 'physical' ? pathState(root) : 'missing'
  if (skillsState !== 'directory') return { skillsState, skills: [], unsafePaths: [] }

  const skills: BackpackSkillEntry[] = []
  const unsafePaths: string[] = []
  const walk = (directory: string, depth: number): void => {
    if (depth > 8) {
      unsafePaths.push(relative(repository, directory))
      return
    }
    let entries: Dirent[]
    try {
      entries = readdirSync(directory, { withFileTypes: true })
    } catch {
      unsafePaths.push(relative(repository, directory))
      return
    }
    const skillFile = join(directory, 'SKILL.md')
    if (pathState(skillFile) === 'file') {
      try {
        skills.push({
          path: relative(repository, directory),
          directory: basename(directory),
          declaredName: parseFrontmatterName(readFileSync(skillFile, 'utf8'))
        })
      } catch {
        unsafePaths.push(relative(repository, skillFile))
      }
      return
    }
    for (const entry of entries) {
      if (entry.name === 'node_modules' || entry.name === '.git') continue
      const path = join(directory, entry.name)
      const childState = pathState(path)
      if (childState === 'directory') walk(path, depth + 1)
      else if (childState === 'unsafe') unsafePaths.push(relative(repository, path))
    }
  }
  walk(root, 0)
  return {
    skillsState,
    skills: skills.sort((left, right) => left.path.localeCompare(right.path)),
    unsafePaths: [...new Set(unsafePaths)].sort()
  }
}

const tableIdentity = (name: string): string => name
const hasTomlTable = (toml: string, name: string): boolean =>
  new RegExp(`^\\[skills\\.${tableIdentity(name)}\\]`, 'm').test(toml)

const repositoryUrl = (toml: string | null): string | undefined => {
  if (toml === null) return undefined
  try {
    const parsed = Bun.TOML.parse(toml) as { skills?: Record<string, unknown> }
    const identity = parsed.skills?.['ki-repo']
    if (typeof identity !== 'object' || identity === null || Array.isArray(identity)) return undefined
    const url = (identity as Record<string, unknown>).repository
    return typeof url === 'string' && /^https:\/\/github\.com\//.test(url) ? url : undefined
  } catch {
    return undefined
  }
}

const headRevision = (repository: string): string | undefined => {
  try {
    const result = Bun.spawnSync(['git', '-C', repository, 'rev-parse', 'HEAD'], { stdout: 'pipe', stderr: 'ignore' })
    const output = result.stdout.toString().trim()
    return result.exitCode === 0 && /^[0-9a-f]{40}$/.test(output) ? output : undefined
  } catch {
    return undefined
  }
}

const backpackPrefix = (toml: string | null): string | null => {
  if (toml === null) return null
  try {
    const parsed = Bun.TOML.parse(toml) as { skills?: Record<string, unknown> }
    const backpack = parsed.skills?.['ki-repo-backpack']
    if (typeof backpack !== 'object' || backpack === null || Array.isArray(backpack)) return null
    const prefix = (backpack as Record<string, unknown>).prefix
    return typeof prefix === 'string' ? prefix : null
  } catch {
    return null
  }
}

export const createBackpackSession = ({
  mode,
  repository,
  publication
}: RubricContextOptions): RubricSession<BackpackRubricContext> => {
  const root = resolve(repository)
  const state = repositoryState(root)
  const configPath = join(root, '.ki.toml')
  const rawConfigState = state === 'physical' ? pathState(configPath) : 'missing'
  let configContent: string | null = null
  let configState: BackpackConfigContext['state'] =
    rawConfigState === 'missing' ? 'missing' : rawConfigState === 'file' ? 'physical' : 'unsafe'
  if (configState === 'physical') {
    try {
      configContent = readFileSync(configPath, 'utf8')
    } catch {
      configState = 'unsafe'
    }
  }
  const hasBackpackTable = configContent !== null && hasTomlTable(configContent, 'ki-repo-backpack')
  const prefix = backpackPrefix(configContent)
  let markerRequested = false
  const inspectedSkills = inspectSkills(root, state)
  const capabilitySources: CapabilitySource[] = []
  const capabilitySourceIssues: string[] = []
  for (const skill of inspectedSkills.skills) {
    const path = join(root, skill.path, 'SKILL.md')
    try {
      capabilitySources.push({ path: `${skill.path}/SKILL.md`, content: readFileSync(path, 'utf8') })
    } catch {
      capabilitySourceIssues.push(`${skill.path}/SKILL.md could not be read`)
    }
  }
  const skillsReadmePath = join(root, 'skills', 'README.md')
  const skillsReadmeState = state === 'physical' ? pathState(skillsReadmePath) : 'missing'
  let skillsReadme: string | undefined
  if (skillsReadmeState === 'file') {
    try {
      skillsReadme = readFileSync(skillsReadmePath, 'utf8')
    } catch {
      capabilitySourceIssues.push('skills/README.md could not be read')
    }
  } else {
    capabilitySourceIssues.push('skills/README.md is missing or is not a physical file')
  }
  const capabilityDraft = prepareCapabilityPublication(skillsReadme, capabilitySources, prefix ?? 'ki')
  const capabilityIssues = [...capabilitySourceIssues, ...capabilityDraft.issues].sort()
  let capabilityPublicationRequested = false
  const rootReadmePath = join(root, 'README.md')
  const rootReadmeState = state === 'physical' ? pathState(rootReadmePath) : 'missing'
  let rootReadme: string | undefined
  let rootReadmeIssue: string | undefined
  if (rootReadmeState === 'file') {
    try {
      rootReadme = readFileSync(rootReadmePath, 'utf8')
    } catch {
      rootReadmeIssue = 'README.md could not be read.'
    }
  } else if (rootReadmeState !== 'missing') rootReadmeIssue = 'README.md is not a physical regular file.'
  const rootCapabilitySummaryDraft: RootCapabilitySummaryDraft = rootReadmeIssue
    ? { state: 'unsafe', issues: [rootReadmeIssue] }
    : prepareRootCapabilitySummary(rootReadme, capabilityDraft.counts, capabilityIssues)
  let rootCapabilitySummaryRequested = false
  const diagramsDeclared = configContent !== null && hasTomlTable(configContent, 'ki-diagrams')
  const diagramOptions = diagramsDeclared
    ? {
        repositoryUrl: repositoryUrl(configContent),
        revision: headRevision(root),
        stats: readSkillStats(root, capabilitySources)
      }
    : {}
  const skillDiagramDrafts = SKILL_DIAGRAMS.map((diagram): SkillDiagramDraft | undefined => {
    if (!diagramsDeclared) return undefined
    const diagramPath = join(root, diagram.path)
    const diagramState = state === 'physical' ? pathState(diagramPath) : 'missing'
    let draft: SkillDiagramDraft
    if (diagramState === 'missing' || diagramState === 'file') {
      try {
        const committed = diagramState === 'file' ? readFileSync(diagramPath, 'utf8') : undefined
        draft = prepareSkillDiagram(diagram, committed, capabilitySources, diagramOptions)
      } catch {
        draft = { state: 'unsafe', issues: [`${diagram.path} could not be read`] }
      }
    } else draft = { state: 'unsafe', issues: [`${diagram.path} is not a physical regular file`] }
    return draft.state !== 'unsafe' && capabilitySourceIssues.length > 0
      ? { state: 'unsafe', issues: capabilitySourceIssues }
      : draft
  })
  const skillDiagramsRequested = new Set<string>()
  const parts = BACKPACK_PARTS.map((name) => {
    const partState = state === 'physical' ? pathState(join(root, name)) : 'missing'
    const page = shelfPage(name)
    return {
      name,
      state: partState,
      page,
      pageState: partState === 'directory' ? pathState(join(root, name, page)) : 'missing',
      legacyReadmeState:
        partState === 'directory' && page !== 'README.md' ? pathState(join(root, name, 'README.md')) : 'missing'
    }
  })
  const context: BackpackRubricContext = {
    rubric: { publication },
    capabilityPublication: {
      repository: root,
      state: capabilityIssues.length > 0 ? 'unsafe' : capabilityDraft.state,
      issues: capabilityIssues,
      ...(mode === 'conform' && capabilityIssues.length === 0 && capabilityDraft.state !== 'in-sync'
        ? {
            requestUpdate: () => {
              capabilityPublicationRequested = true
            }
          }
        : {})
    },
    rootCapabilitySummary: {
      repository: root,
      state: rootCapabilitySummaryDraft.state,
      issues: rootCapabilitySummaryDraft.issues,
      ...(rootCapabilitySummaryDraft.observed === undefined ? {} : { observed: rootCapabilitySummaryDraft.observed }),
      ...(capabilityDraft.counts === undefined ? {} : { expected: capabilityDraft.counts }),
      ...(mode === 'conform' &&
      rootCapabilitySummaryDraft.state === 'stale' &&
      rootCapabilitySummaryDraft.merged !== undefined
        ? {
            requestUpdate: () => {
              rootCapabilitySummaryRequested = true
            }
          }
        : {})
    },
    skillDiagrams: SKILL_DIAGRAMS.map((diagram, index) => {
      const draft = skillDiagramDrafts[index]
      return {
        repository: root,
        path: diagram.path,
        state: draft?.state ?? 'not-applicable',
        issues: draft?.issues ?? [],
        ...(mode === 'conform' && draft !== undefined && draft.state !== 'unsafe' && draft.state !== 'in-sync'
          ? {
              requestUpdate: () => {
                skillDiagramsRequested.add(diagram.path)
              }
            }
          : {})
      }
    }),
    layout: {
      repository: root,
      repositoryState: state,
      parts,
      rootFiles: {
        'CLAUDE.md': state === 'physical' ? pathState(join(root, 'CLAUDE.md')) : 'missing',
        'ROADMAP.md': state === 'physical' ? pathState(join(root, 'ROADMAP.md')) : 'missing',
        '.ki.toml': rawConfigState
      }
    },
    config: {
      repository: root,
      repositoryState: state,
      state: configState,
      hasBackpackTable,
      hasRepositoryTable: configContent !== null && hasTomlTable(configContent, 'ki-repo'),
      prefix,
      ...(mode === 'conform' && state === 'physical' && configState === 'physical' && !hasBackpackTable
        ? {
            requestBackpackMarker: () => {
              markerRequested = true
            }
          }
        : {})
    },
    skills: {
      repository: root,
      repositoryState: state,
      prefix,
      ...inspectedSkills
    },
    review: { repository: root },
    gate: inspectCommitGate(root),
    provenance: {
      repository: root,
      payload: [
        {
          status: 'NOT_APPLICABLE',
          message:
            'Source-backpack inspection does not establish verified installed payload, development-source selection, runtime activation, declared capability resolution, or execution.',
          subject: root
        }
      ]
    }
  }
  return {
    subjects: [
      {
        families: ['CAP', 'PAYLOAD', 'LAY', 'CLAUDE', 'CONFIG', 'SKILLS', 'LONG', 'COLL', 'GATE'],
        context: () => context,
        subject: root
      },
      { families: ['RUBRIC'], context: () => context, subject: root }
    ],
    proposal: () => {
      const writes: ConformWrite[] = []
      if (markerRequested && configContent !== null)
        writes.push({
          path: '.ki.toml',
          content: `${configContent.replace(/\n*$/, '\n')}\n[skills.${tableIdentity('ki-repo-backpack')}]\n`
        })
      if (capabilityPublicationRequested && capabilityDraft.merged !== undefined)
        writes.push({ path: 'skills/README.md', content: capabilityDraft.merged })
      if (rootCapabilitySummaryRequested && rootCapabilitySummaryDraft.merged !== undefined)
        writes.push({ path: 'README.md', content: rootCapabilitySummaryDraft.merged })
      SKILL_DIAGRAMS.forEach((diagram, index) => {
        const draft = skillDiagramDrafts[index]
        if (skillDiagramsRequested.has(diagram.path) && draft !== undefined && draft.state !== 'unsafe')
          writes.push({ path: diagram.path, content: draft.expected, create: draft.state === 'missing' })
      })
      return { writes }
    }
  }
}
