/**
 * Close-out and idea-stage evidence for the Capital's Project registry: a Project whose records have all finished is
 * due for a close-out assessment before its lead may close it, and an idea-stage Project holds no records and stays
 * within its caps. Open records are counted read-only across every locally registered checkout, so a Project served
 * from another repository is not mistaken for a finished one. Moved here from `ki-repo-kb-streams` on
 * 22 November 2026, when a Project's close-out passed to `ki-work`.
 */
import { existsSync, lstatSync, readdirSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, relative, resolve } from 'node:path'
import { fieldShape } from '../../shared/outside-fields.ts'

export type ProjectEvidence = {
  level: 'FAIL' | 'WARN' | 'INFO' | 'NOT_APPLICABLE' | 'PASS'
  message: string
  subject?: string
}

const TERMINAL_STATUSES = new Set(['done', 'cancelled'])
const OPEN_LIFECYCLES = new Set(['active', 'paused'])
const CLOSED_LIFECYCLES = new Set(['completed', 'cancelled'])
const ROADMAP_DIRECTORIES = [join('docs', 'roadmap'), join('Streams', 'Roadmap')] as const
const ROADMAP_NON_RECORDS = new Set(['_index.md', '_ISSUES.md', '_IDEAS.md', 'Roadmap.md'])
const CLOSE_OUT_HEADING = /^###\s+Close-out assessment\s*$/m
// The Project registry standard's idea-stage caps: one per theme and three across the territory.
const IDEA_STAGE_PER_THEME = 1
const IDEA_STAGE_PER_TERRITORY = 3

type ProjectNote = {
  slug: string
  lifecycle: string
  theme: string
  lead: string
  outcome: string
  assessed: boolean
  subject: string
}

const trimmed = (value: unknown): string => (typeof value === 'string' ? value.trim() : '')

const table = (value: unknown): Record<string, unknown> | undefined =>
  typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : undefined

const directory = (path: string): boolean => existsSync(path) && lstatSync(path).isDirectory()

const frontmatter = (text: string): Record<string, unknown> | undefined => {
  const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(text)
  if (!match) return undefined
  try {
    return table(Bun.YAML.parse(match[1] ?? ''))
  } catch {
    return undefined
  }
}

const repoTable = (root: string): Record<string, unknown> | undefined => {
  const config = join(root, '.ki.toml')
  if (!existsSync(config)) return undefined
  try {
    return table(table(table(Bun.TOML.parse(readFileSync(config, 'utf8')))?.skills)?.['ki-repo'])
  } catch {
    return undefined
  }
}

/** The local ki registry: `$KI_STATE_HOME`, else `$XDG_STATE_HOME/ki`, else `~/.local/state/ki`. */
const registryPath = (environment: NodeJS.ProcessEnv): string => {
  if (environment.KI_STATE_HOME) return join(environment.KI_STATE_HOME, 'registry.toml')
  if (environment.XDG_STATE_HOME) return join(environment.XDG_STATE_HOME, 'ki', 'registry.toml')
  return join(homedir(), '.local', 'state', 'ki', 'registry.toml')
}

/** Registered checkouts by registry key, or undefined when the registry cannot be read. */
const registeredCheckouts = (environment: NodeJS.ProcessEnv): Map<string, string> | undefined => {
  const path = registryPath(environment)
  if (!existsSync(path)) return undefined
  try {
    const repositories = table(table(Bun.TOML.parse(readFileSync(path, 'utf8')))?.repositories) ?? {}
    return new Map(
      Object.entries(repositories).flatMap(([key, entry]): [string, string][] => {
        const checkout = table(entry)?.path
        return typeof checkout === 'string' && directory(checkout) ? [[key, resolve(checkout)]] : []
      })
    )
  } catch {
    return undefined
  }
}

const projectNotes = (root: string, projectsPath: string): ProjectNote[] =>
  readdirSync(projectsPath, { withFileTypes: true })
    .flatMap((entry): string[] => {
      if (entry.isFile() && entry.name.endsWith('.md') && entry.name !== 'Projects.md')
        return [join(projectsPath, entry.name)]
      const folderNote = join(projectsPath, entry.name, `${entry.name}.md`)
      return entry.isDirectory() && existsSync(folderNote) && lstatSync(folderNote).isFile() ? [folderNote] : []
    })
    .sort()
    .flatMap((path): ProjectNote[] => {
      const text = readFileSync(path, 'utf8')
      const values = frontmatter(text)
      if (values?.['ki-note-type'] !== 'streams/project' || typeof values['ki-slug'] !== 'string') return []
      const notes = text.split(/^##\s+Notes\s*$/m)[1] ?? ''
      return [
        {
          slug: values['ki-slug'],
          lifecycle: trimmed(values['ki-lifecycle']),
          // A thread-model Project note names its theme as `ki-initiative`.
          theme: trimmed(values['ki-theme']) || trimmed(values['ki-initiative']),
          lead: trimmed(values['ki-lead']),
          outcome: trimmed(values['ki-outcome']),
          assessed: CLOSE_OUT_HEADING.test(notes),
          subject: relative(root, path)
        }
      ]
    })

type RecordCounts = { open: Map<string, number>; past: Map<string, number> }

/**
 * Records per Project slug: bare slugs from the Capital's members, and `<handle>/<slug>` from anywhere, where a
 * handle is the Capital's territory prefix or its registry key. `open` counts those not yet done or cancelled, and
 * `past` those past `triage` and not cancelled, so taken on.
 */
const recordCounts = (checkouts: Iterable<string>, capital: string, handles: readonly string[]): RecordCounts => {
  const counts: RecordCounts = { open: new Map(), past: new Map() }
  const add = (map: Map<string, number>, slug: string): void => {
    map.set(slug, (map.get(slug) ?? 0) + 1)
  }
  for (const checkout of new Set(checkouts)) {
    const member = repoTable(checkout)?.capital === capital
    for (const area of ROADMAP_DIRECTORIES) {
      const path = join(checkout, area)
      if (!directory(path)) continue
      for (const entry of readdirSync(path, { withFileTypes: true })) {
        if (!entry.isFile() || !entry.name.endsWith('.md') || ROADMAP_NON_RECORDS.has(entry.name)) continue
        const values = frontmatter(readFileSync(join(path, entry.name), 'utf8'))
        const project = values?.['ki-project']
        const status = typeof values?.['ki-status'] === 'string' ? values['ki-status'] : undefined
        if (typeof project !== 'string') continue
        const handle = handles.find((candidate) => project.startsWith(`${candidate}/`))
        const slug = handle ? project.slice(handle.length + 1) : member && !project.includes('/') ? project : undefined
        if (!slug) continue
        if (!status || !TERMINAL_STATUSES.has(status)) add(counts.open, slug)
        if (status && status !== 'triage' && status !== 'cancelled') add(counts.past, slug)
      }
    }
  }
  return counts
}

type RegistryScan = {
  projects: ProjectNote[]
  counts: Map<string, number>
  past: Map<string, number>
  registered: boolean
}

/** The Capital's Project notes and open-record counts, or the evidence saying why the registry is not assessed. */
const registryScan = (
  root: string,
  streamsPath: string,
  environment: NodeJS.ProcessEnv
): RegistryScan | ProjectEvidence[] => {
  const projectsPath = join(streamsPath, 'Projects')
  if (!directory(projectsPath)) return [{ level: 'NOT_APPLICABLE', message: 'No Project registry is present.' }]
  const own = repoTable(root)
  const capital = own?.capital
  if (typeof capital !== 'string' || own?.repository !== capital)
    return [
      { level: 'NOT_APPLICABLE', message: 'The base is not a Capital; its territory holds the Project registry.' }
    ]
  const projects = projectNotes(root, projectsPath)
  if (projects.length === 0) return [{ level: 'NOT_APPLICABLE', message: 'No Project notes are present.' }]
  const registered = registeredCheckouts(environment)
  const ownKey = [...(registered ?? [])].find(([, path]) => path === resolve(root))?.[0]
  const handles = [own?.territory_prefix, ownKey].filter((handle): handle is string => typeof handle === 'string')
  const { open, past } = recordCounts([resolve(root), ...(registered?.values() ?? [])], capital, handles)
  return { projects, counts: open, past, registered: registered !== undefined }
}

/**
 * An idea-stage Project is `planned` and its `outcome` is a decision its lead takes: it opens with the lead's name,
 * or their first name, followed by "decides".
 */
export const isIdeaStage = (project: Pick<ProjectNote, 'lifecycle' | 'lead' | 'outcome'>): boolean => {
  if (project.lifecycle !== 'planned' || !project.lead) return false
  const names = new Set([project.lead, project.lead.split(/\s+/)[0] ?? ''])
  return [...names].some((name) => name && project.outcome.startsWith(`${name} decides `))
}

export const closeOutEvidence = (
  root: string,
  streamsPath: string,
  environment: NodeJS.ProcessEnv = process.env
): ProjectEvidence[] => {
  const scan = registryScan(root, streamsPath, environment)
  if (Array.isArray(scan)) return scan
  const { projects, counts, registered } = scan
  // Without the registry, records outside the Capital are invisible, so a finished-looking Project is only noted.
  const due = registered ? ('WARN' as const) : ('INFO' as const)
  const findings = projects.flatMap((project): ProjectEvidence[] => {
    const open = counts.get(project.slug) ?? 0
    if (CLOSED_LIFECYCLES.has(project.lifecycle) && !project.assessed)
      return [
        {
          level: 'WARN',
          message: `Project '${project.slug}' is ${project.lifecycle} without a ### Close-out assessment in its ## Notes.`,
          subject: project.subject
        }
      ]
    if (!OPEN_LIFECYCLES.has(project.lifecycle) || open > 0) return []
    return project.assessed
      ? [
          {
            level: 'INFO',
            message: `Project '${project.slug}' has no open records and a close-out assessment; it awaits its lead's close decision.`,
            subject: project.subject
          }
        ]
      : [
          {
            level: due,
            message: `Project '${project.slug}' has no open records: write its close-out assessment in ## Notes, capturing any follow-up as records, or capture its next work.`,
            subject: project.subject
          }
        ]
  })
  return [
    ...findings,
    ...(registered
      ? []
      : [
          {
            level: 'INFO' as const,
            message: `The local ki registry ${registryPath(environment)} is unavailable; only the Capital's own records were counted.`
          }
        ]),
    ...(findings.length
      ? []
      : [{ level: 'PASS' as const, message: 'Every open Project has open records or a close-out assessment.' }])
  ]
}

/** Idea-stage Projects hold no open record and stay within one per theme and three across the territory. */
export const ideaStageEvidence = (
  root: string,
  streamsPath: string,
  environment: NodeJS.ProcessEnv = process.env
): ProjectEvidence[] => {
  const scan = registryScan(root, streamsPath, environment)
  if (Array.isArray(scan)) return scan
  const ideas = scan.projects.filter(isIdeaStage)
  if (ideas.length === 0) return [{ level: 'NOT_APPLICABLE', message: 'No idea-stage Projects are present.' }]
  const withRecords = ideas.flatMap((project): ProjectEvidence[] => {
    const open = scan.counts.get(project.slug) ?? 0
    return open
      ? [
          {
            level: 'WARN',
            message: `Idea-stage Project '${project.slug}' is named by ${open} open record(s): graduate it to active with a delivery Outcome before records name it.`,
            subject: project.subject
          }
        ]
      : []
  })
  const byTheme = Map.groupBy(ideas, (project) => project.theme || '(none)')
  const perTheme = [...byTheme].flatMap(([theme, members]): ProjectEvidence[] =>
    members.length > IDEA_STAGE_PER_THEME
      ? [
          {
            level: 'WARN',
            message: `Theme '${theme}' has ${members.length} idea-stage Projects (${members.map((project) => project.slug).join(', ')}); the cap is ${IDEA_STAGE_PER_THEME}.`,
            subject: join(relative(root, streamsPath), 'Projects')
          }
        ]
      : []
  )
  const territory: ProjectEvidence[] =
    ideas.length > IDEA_STAGE_PER_TERRITORY
      ? [
          {
            level: 'WARN',
            message: `The territory has ${ideas.length} idea-stage Projects; the cap is ${IDEA_STAGE_PER_TERRITORY}.`,
            subject: join(relative(root, streamsPath), 'Projects')
          }
        ]
      : []
  const findings = [...withRecords, ...perTheme, ...territory]
  return findings.length
    ? findings
    : [
        {
          level: 'PASS',
          message: `${ideas.length} idea-stage Project(s) hold no open record and are within the caps: ${ideas.map((project) => project.slug).join(', ')}.`
        }
      ]
}

/**
 * An outline Project, `planned` with a delivery outcome, becomes a full Project, `active`, once a record under it is
 * past `triage`. Records are counted in the Capital and, through the local ki registry, every registered checkout;
 * where the registry cannot be read only the Capital's own are counted, so nothing is said of the rest.
 */
export const outlineEvidence = (
  root: string,
  streamsPath: string,
  environment: NodeJS.ProcessEnv = process.env
): ProjectEvidence[] => {
  const scan = registryScan(root, streamsPath, environment)
  if (Array.isArray(scan)) return scan
  const outlines = scan.projects.filter((project) => project.lifecycle === 'planned' && !isIdeaStage(project))
  if (outlines.length === 0) return [{ level: 'NOT_APPLICABLE', message: 'No outline Projects are present.' }]
  const findings = outlines.flatMap((project): ProjectEvidence[] => {
    const past = scan.past.get(project.slug) ?? 0
    return past
      ? [
          {
            level: 'WARN',
            message: `Outline Project '${project.slug}' is planned while ${past} record(s) under it are past triage: it is a full Project now, so move its lifecycle to active.`,
            subject: project.subject
          }
        ]
      : []
  })
  return findings.length
    ? findings
    : [
        {
          level: 'PASS',
          message: `${outlines.length} outline Project(s) hold no record past triage: ${outlines.map((project) => project.slug).join(', ')}.`
        }
      ]
}

/** The `ki-lifecycle: planned` line of a Project note's front matter turned to `active`, or undefined where it has none. */
export const activated = (text: string): string | undefined => {
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text)
  const front = match?.[1]
  const planned = /^ki-lifecycle:[ \t]*['"]?planned['"]?[ \t]*$/m
  if (front === undefined || !planned.test(front)) return undefined
  return text.replace(front, front.replace(planned, 'ki-lifecycle: active'))
}

/** A registry note's top-level front matter fields on an old form, neither `ki-` kebab case nor an outside field. */
const oldFields = (text: string): readonly string[] =>
  Object.keys(frontmatter(text) ?? {}).filter((field) => fieldShape(field) === 'old')

/** The Capital's registry notes: Project notes, folder notes included, and theme pages, never their index notes. */
const registryNotes = (streamsPath: string): string[] =>
  (
    [
      ['Projects', 'Projects.md'],
      ['Themes', 'Themes.md']
    ] as const
  ).flatMap(([folder, index]) => {
    const path = join(streamsPath, folder)
    if (!directory(path)) return []
    return readdirSync(path, { withFileTypes: true })
      .flatMap((entry): string[] => {
        if (entry.isFile() && entry.name.endsWith('.md') && entry.name !== index) return [join(path, entry.name)]
        const folderNote = join(path, entry.name, `${entry.name}.md`)
        return entry.isDirectory() && existsSync(folderNote) && lstatSync(folderNote).isFile() ? [folderNote] : []
      })
      .sort()
  })

/**
 * PROJ-6: every Project note and theme page carries its top-level fields `ki-` and kebab case, the fields an outside
 * tool defines keeping their names. A note on an old form warns, one finding naming its old fields, and the other
 * registry checks do not read it; the one-time migration renames them.
 */
export const noteFieldEvidence = (root: string, streamsPath: string): ProjectEvidence[] => {
  if (!directory(join(streamsPath, 'Projects')) && !directory(join(streamsPath, 'Themes')))
    return [{ level: 'NOT_APPLICABLE', message: 'No Project registry is present.' }]
  const own = repoTable(root)
  if (typeof own?.capital !== 'string' || own.repository !== own.capital)
    return [
      { level: 'NOT_APPLICABLE', message: 'The base is not a Capital; its territory holds the Project registry.' }
    ]
  const notes = registryNotes(streamsPath)
  if (notes.length === 0) return [{ level: 'NOT_APPLICABLE', message: 'No registry notes are present.' }]
  const findings = notes.flatMap((path): ProjectEvidence[] => {
    const old = oldFields(readFileSync(path, 'utf8'))
    return old.length
      ? [
          {
            level: 'WARN',
            message: `Registry note on old forms: ${old.join(', ')} ${old.length === 1 ? 'is' : 'are'} not \`ki-\` kebab case; the one-time migration renames ${old.length === 1 ? 'it' : 'them'}, and the note is not read until then.`,
            subject: relative(root, path)
          }
        ]
      : []
  })
  return findings.length
    ? findings
    : [{ level: 'PASS', message: `${notes.length} registry note(s) carry only \`ki-\` kebab and outside fields.` }]
}
