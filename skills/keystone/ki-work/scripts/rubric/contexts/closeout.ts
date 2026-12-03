/**
 * Close-out and idea-stage evidence for the Capital's Project registry: an `active` or `paused` Project whose records
 * have all finished steps back to `planned` or, if it is closing, gets its close-out assessment before its lead closes it, and an
 * idea-stage Project holds no records and stays within its caps. Open records are counted read-only across every locally registered checkout, so a Project served
 * from another repository is not mistaken for a finished one. Moved here from `ki-repo-kb-streams` on
 * 22 November 2026, when a Project's close-out passed to `ki-work`. The registry sits in the Capital's
 * `docs/roadmap/projects/` and `docs/roadmap/themes/`, each folder opening on `_index.md`, and records in every
 * repository's `docs/roadmap/items/`.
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
/** PROJ-1 asks an `active` or `paused` Project with no open record to step back to `planned`, unless it is closing. */
const STEP_BACK_LIFECYCLES = new Set(['active', 'paused'])
const CLOSED_LIFECYCLES = new Set(['completed', 'cancelled'])
/** Every repository's records, flat in `docs/roadmap/items/`; its `_index.md` folder page is not a record. */
const RECORDS = join('docs', 'roadmap', 'items')
/** A registry folder's own page, never a registry note. */
const FOLDER_PAGE = '_index.md'
/** The registry folders under `docs/roadmap/`, with the old index note each replaced. */
const REGISTRY_FOLDERS = [
  ['projects', 'Projects.md'],
  ['themes', 'Themes.md']
] as const
/** The registry's old positions, warned on and never read; the one-time migration moves them. */
const OLD_REGISTRY_FOLDERS = [join('Streams', 'Projects'), join('Streams', 'Themes')] as const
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

/** The flat registry notes directly in a registry folder, never its `_index.md` folder page. */
const notesIn = (path: string): string[] =>
  directory(path)
    ? readdirSync(path, { withFileTypes: true })
        .filter((entry) => entry.isFile() && entry.name.endsWith('.md') && entry.name !== FOLDER_PAGE)
        .map((entry) => join(path, entry.name))
        .sort()
    : []

const projectNotes = (root: string, projectsPath: string): ProjectNote[] =>
  notesIn(projectsPath).flatMap((path): ProjectNote[] => {
    const text = readFileSync(path, 'utf8')
    const values = frontmatter(text)
    // The folder makes a note a Project; no note type is required.
    if (typeof values?.['ki-slug'] !== 'string') return []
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

type RecordCounts = { open: Map<string, number>; adopted: Map<string, number> }

/**
 * Records per Project slug: bare slugs from the Capital's members, and `<handle>/<slug>` from anywhere, where a
 * handle is the Capital's territory prefix or its registry key. `open` counts those not yet done or cancelled, and
 * `adopted` the open ones past `triage`: draft, ready, in progress or awaiting review.
 */
const recordCounts = (checkouts: Iterable<string>, capital: string, handles: readonly string[]): RecordCounts => {
  const counts: RecordCounts = { open: new Map(), adopted: new Map() }
  const add = (map: Map<string, number>, slug: string): void => {
    map.set(slug, (map.get(slug) ?? 0) + 1)
  }
  for (const checkout of new Set(checkouts)) {
    const member = repoTable(checkout)?.capital === capital
    for (const path of notesIn(join(checkout, RECORDS))) {
      const values = frontmatter(readFileSync(path, 'utf8'))
      const project = values?.['ki-project']
      const status = typeof values?.['ki-status'] === 'string' ? values['ki-status'] : undefined
      if (typeof project !== 'string') continue
      const handle = handles.find((candidate) => project.startsWith(`${candidate}/`))
      const slug = handle ? project.slice(handle.length + 1) : member && !project.includes('/') ? project : undefined
      if (!slug) continue
      if (status && TERMINAL_STATUSES.has(status)) continue
      add(counts.open, slug)
      if (status && status !== 'triage') add(counts.adopted, slug)
    }
  }
  return counts
}

type RegistryScan = {
  projects: ProjectNote[]
  counts: Map<string, number>
  adopted: Map<string, number>
  registered: boolean
}

/** The Capital's Project notes and open-record counts, or the evidence saying why the registry is not assessed. */
const registryScan = (
  root: string,
  roadmapPath: string,
  environment: NodeJS.ProcessEnv
): RegistryScan | ProjectEvidence[] => {
  const projectsPath = join(roadmapPath, 'projects')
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
  const { open, adopted } = recordCounts([resolve(root), ...(registered?.values() ?? [])], capital, handles)
  return { projects, counts: open, adopted, registered: registered !== undefined }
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
  roadmapPath: string,
  environment: NodeJS.ProcessEnv = process.env
): ProjectEvidence[] => {
  const scan = registryScan(root, roadmapPath, environment)
  if (Array.isArray(scan)) return scan
  const { projects, counts, registered } = scan
  // Without the registry, records outside the Capital are invisible, so a finished-looking Project is only noted.
  // A close-out assessment is written only for closing, so an assessed Project awaits its lead's close decision.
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
    if (!STEP_BACK_LIFECYCLES.has(project.lifecycle) || open > 0) return []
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
            message: `Project '${project.slug}' is ${project.lifecycle} with no open records: step it back to planned with one line in ## Notes on what it has delivered, or, if it is closing, write its close-out assessment.`,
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
      : [
          {
            level: 'PASS' as const,
            message: 'Every active or paused Project has open records or a close-out assessment for its closing.'
          }
        ])
  ]
}

/** Idea-stage Projects hold no open record and stay within one per theme and three across the territory. */
export const ideaStageEvidence = (
  root: string,
  roadmapPath: string,
  environment: NodeJS.ProcessEnv = process.env
): ProjectEvidence[] => {
  const scan = registryScan(root, roadmapPath, environment)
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
            subject: join(relative(root, roadmapPath), 'projects')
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
            subject: join(relative(root, roadmapPath), 'projects')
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
 * A `planned` Project with a delivery outcome becomes `active` once an open record under it is adopted: draft, ready,
 * in progress or awaiting review. A done record does not count, so a Project stepped back to `planned` stays there
 * until new work is adopted. Records are counted in the Capital and, through the local ki registry, every registered checkout;
 * where the registry cannot be read only the Capital's own are counted, so nothing is said of the rest.
 */
export const plannedEvidence = (
  root: string,
  roadmapPath: string,
  environment: NodeJS.ProcessEnv = process.env
): ProjectEvidence[] => {
  const scan = registryScan(root, roadmapPath, environment)
  if (Array.isArray(scan)) return scan
  const planned = scan.projects.filter((project) => project.lifecycle === 'planned' && !isIdeaStage(project))
  if (planned.length === 0)
    return [{ level: 'NOT_APPLICABLE', message: 'No planned Projects with a delivery outcome are present.' }]
  const findings = planned.flatMap((project): ProjectEvidence[] => {
    const adopted = scan.adopted.get(project.slug) ?? 0
    return adopted
      ? [
          {
            level: 'WARN',
            message: `Project '${project.slug}' is planned while ${adopted} open record(s) under it are adopted: move its lifecycle to active.`,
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
          message: `${planned.length} planned Project(s) hold no open adopted record: ${planned.map((project) => project.slug).join(', ')}.`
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

/** The registry notes: the flat Project notes and theme pages, never the folders' `_index.md` pages. */
const registryNotes = (roadmapPath: string): string[] =>
  REGISTRY_FOLDERS.flatMap(([folder]) => notesIn(join(roadmapPath, folder)))

/**
 * PROJ-6: every Project note and theme page carries its top-level fields `ki-` and kebab case, the fields an outside
 * tool defines keeping their names. A note on an old form warns, one finding naming its old fields, and the other
 * registry checks do not read it; the one-time migration renames them.
 */
export const noteFieldEvidence = (root: string, roadmapPath: string): ProjectEvidence[] => {
  if (!directory(join(roadmapPath, 'projects')) && !directory(join(roadmapPath, 'themes')))
    return [{ level: 'NOT_APPLICABLE', message: 'No Project registry is present.' }]
  const own = repoTable(root)
  if (typeof own?.capital !== 'string' || own.repository !== own.capital)
    return [
      { level: 'NOT_APPLICABLE', message: 'The base is not a Capital; its territory holds the Project registry.' }
    ]
  const notes = registryNotes(roadmapPath)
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

const WORK_RECORD_REFERENCE = /(?<![\w-])(?!(?:[SPADXOGRK]DR)-)[A-Z][A-Z0-9]*(?:-[A-Z0-9]+)*-\d{3}(?!\d)/g
const UPDATE_SECTION = /^##\s+Update\b/m

/**
 * PROJ-7: links point upwards. A Project note or theme page names no work-record identifier, Decision Record
 * identifiers apart, and carries no dated `## Update` section; records name their Project or theme instead. A note on
 * old forms is left to PROJ-6 and not read. Formerly `ki-repo-kb`'s STREAM-9.
 */
export const upwardEvidence = (root: string, roadmapPath: string): ProjectEvidence[] => {
  const notes = registryNotes(roadmapPath).filter((path) => oldFields(readFileSync(path, 'utf8')).length === 0)
  if (notes.length === 0) return [{ level: 'NOT_APPLICABLE', message: 'No Project notes or theme pages are present.' }]
  const findings = notes.flatMap((path): ProjectEvidence[] => {
    const subject = relative(root, path)
    const body = readFileSync(path, 'utf8').replace(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/, '')
    const references = [...new Set(body.match(WORK_RECORD_REFERENCE) ?? [])]
    const sample = references.slice(0, 3).join(', ') + (references.length > 3 ? ', …' : '')
    return [
      ...(references.length
        ? [
            {
              level: 'FAIL' as const,
              message: `Registry note lists work records (${sample}); records name their Project or theme instead.`,
              subject
            }
          ]
        : []),
      ...(UPDATE_SECTION.test(body)
        ? [
            {
              level: 'FAIL' as const,
              message: 'Registry note carries a dated ## Update section; status lives in the records and lifecycle.',
              subject
            }
          ]
        : [])
    ]
  })
  return findings.length
    ? findings
    : [{ level: 'PASS', message: `${notes.length} Project note(s) and theme page(s) link upwards only.` }]
}

/**
 * PROJ-8: the registry folders. Each present `docs/roadmap/projects/` and `docs/roadmap/themes/` opens on its
 * `_index.md` and holds flat notes; an old `Projects.md` or `Themes.md` index note, a subfolder, and the old
 * `Streams/Projects/` and `Streams/Themes/` positions warn, never read.
 */
export const registryFolderEvidence = (root: string, roadmapPath: string): ProjectEvidence[] => {
  const findings: ProjectEvidence[] = []
  let present = 0
  for (const [folder, oldIndex] of REGISTRY_FOLDERS) {
    const path = join(roadmapPath, folder)
    if (!directory(path)) continue
    present++
    const subject = relative(root, path)
    if (!existsSync(join(path, FOLDER_PAGE)))
      findings.push({ level: 'WARN', message: `${subject}/ has no ${FOLDER_PAGE} folder page.`, subject })
    if (existsSync(join(path, oldIndex)))
      findings.push({
        level: 'WARN',
        message: `${join(subject, oldIndex)} is the old form of the folder page ${join(subject, FOLDER_PAGE)}; the one-time migration renames it.`,
        subject: join(subject, oldIndex)
      })
    for (const entry of readdirSync(path, { withFileTypes: true }))
      if (entry.isDirectory() && !entry.name.startsWith('.'))
        findings.push({
          level: 'WARN',
          message: `${join(subject, entry.name)}/ is a folder; registry notes are flat, one file each in ${subject}/.`,
          subject: join(subject, entry.name)
        })
  }
  for (const old of OLD_REGISTRY_FOLDERS)
    if (directory(join(root, old)))
      findings.push({
        level: 'WARN',
        message: `${old}/ is the old position of the registry; it sits in docs/roadmap/${old.endsWith('Projects') ? 'projects' : 'themes'}/, and the one-time migration moves it.`,
        subject: old
      })
  if (findings.length) return findings
  return present
    ? [{ level: 'PASS', message: 'The registry folders open on _index.md and hold flat notes.' }]
    : [{ level: 'NOT_APPLICABLE', message: 'No Project registry is present.' }]
}
