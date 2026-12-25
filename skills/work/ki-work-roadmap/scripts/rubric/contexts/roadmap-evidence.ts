#!/usr/bin/env bun
/** Mechanical auditor for a repository's flat work items in `docs/roadmap/items/`, in a project repository and a Knowledge Base alike. */
import { existsSync, lstatSync, readdirSync, readFileSync } from 'node:fs'
import { basename, dirname, join, relative, resolve } from 'node:path'
import { isHeld, readHeldPaths } from '../../shared/held-paths.ts'
import { inspectRoadmapAreas, matchesRoadmapArea } from '../../shared/roadmap-areas.ts'
import { isRepositoryCode, SCOPE_SEGMENT, workIdentifier, workIdentifierSource } from '../../shared/work-identifiers.ts'
import { ASSIGNEE_RE, type AssigneeRenames, carriesAssignee, lockedAssignee } from './assignee-lock.ts'
import {
  isEnforcingTerritoryRepository,
  loadProjectRegistry,
  loadTerritoryRegistry,
  type ProjectRegistry,
  parseRegistryReference,
  type RegistryLookup
} from './project-registry.ts'
import { RECORD_FIELDS as CURRENT_FIELDS, oldFormFields, oldFormMessage } from './record-fields.ts'
import { parseStrictYaml as parseYaml } from './strict-yaml.ts'
import { cairnStore, pulledRecordFindings } from './work-packages.ts'

type Level = 'FAIL' | 'WARN' | 'POLISH' | 'ADVISORY' | 'INFO' | 'NA' | 'PASS'
export type Finding = { level: Level; area: string; msg: string; ref?: string; file?: string }
export type Horizon = (typeof HORIZONS)[number] | (typeof LEGACY_HORIZONS)[number]
export type WorkItem = {
  readonly id: string
  readonly area: string | null
  readonly serial: number
  readonly title: string
  readonly theme: string | null
  readonly horizon: Horizon | null
  readonly status: string
  readonly assignee: string | undefined
  readonly kind: string | undefined
  readonly purpose: string | undefined
  readonly project: string | undefined
  readonly initiative: string | undefined
  readonly component: string | undefined
  readonly resolution: string | undefined
  readonly resolutionTarget: string | undefined
  readonly terminalTriage: boolean
  /** A dated-wait checkpoint closed on its date: `done`, resolution `fired`, a valid `milestone` `ki-target`, and kind `checkpoint`. */
  readonly firedCheckpoint: boolean
  /** The ISO date of that checkpoint's `ki-target`, which its `## Done` must name; undefined otherwise. */
  readonly checkpointDate: string | undefined
  readonly blocks: readonly string[]
  readonly blockedBy: readonly string[]
  readonly baselineRef: string | null
  readonly intakeDisposition: string | undefined
  readonly intakeDispositionTarget: string | undefined
  readonly createdAt: string | undefined
  readonly updatedAt: string | undefined
  readonly file: string
  readonly body: string
}
type RoadmapConfiguration = {
  readonly repoCode: string
  /** Issuing area codes, each with its title; a legacy bare list leaves the title undefined. */
  readonly areas: ReadonlyMap<string, string | undefined>
  readonly components: ReadonlySet<string>
  /** Set once the territory's Project rollout is done: an open record naming neither Project nor theme then fails. */
  readonly projectRequired: boolean
  /** Recorded holder renames, old to new, that carry an in-progress record's assignee across under the lock. */
  readonly assigneeRenames: AssigneeRenames
}

/** An identifier names a record of this repository: its code and, when configured, one declared area. */
const isLocalIdentifier = (id: string, configuration: RoadmapConfiguration): boolean => {
  if (!id.startsWith(`${configuration.repoCode}-`)) return false
  const area = configuration.areas.size ? id.slice(configuration.repoCode.length + 1).split('-')[0] : undefined
  return matchesRoadmapArea(id, area, configuration)
}

export const HORIZONS = ['now', 'next', 'soon', 'future', 'hold'] as const
/** Retired pre-v1 horizons, recognised only so the checker can fail them. */
export const LEGACY_HORIZONS = ['waiting-for', 'parked', 'triage'] as const

const ID_RE = workIdentifier()
const FILE_RE = new RegExp(`^(${workIdentifierSource()})-([a-z0-9]+(?:-[a-z0-9]+)*)\\.md$`)
const LEDGER_AREA_ENTRY = new RegExp(`^(${SCOPE_SEGMENT}):\\s*(\\d+)$`)
const COMMIT_RE = /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/
const TIMESTAMP_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/
const TASK_PROVIDER_RE = /^[a-z][a-z0-9-]*$/
const TASK_RELATIONS = new Set(['evaluation', 'implementation', 'review', 'integration', 'coordination', 'related'])
const TASK_FIELDS = ['authority', 'scope', 'id', 'key', 'url', 'relation'] as const
const TASK_LINKS_PARSE_ERROR = Symbol('ki-task-links parse error')
const MAX_TITLE_WORDS = 4
const STATUS = new Set(['triage', 'draft', 'ready', 'in-progress', 'awaiting-review', 'done', 'cancelled'])
const OPEN_STATUSES = new Set(['draft', 'ready', 'in-progress', 'awaiting-review'])
const TERMINAL_STATUSES = new Set(['done', 'cancelled'])
const HORIZONS_BY_STATUS: Readonly<Record<string, readonly string[]>> = {
  draft: HORIZONS,
  ready: ['now', 'next', 'hold'],
  'in-progress': ['now', 'hold'],
  'awaiting-review': ['now', 'hold']
}
const HOLD_REASONS = new Set(['waiting-for', 'pre-empted'])
/** What a record still carrying the retired `parked` hold reason or horizon is told. */
const UNPARK = 'unpark the record: hold it as waiting-for or pre-empted, or move it to now or next'
const HOLD_FIELDS = new Set(['reason', 'condition', 'review'])
const HOLD_STALE_DAYS = 31
const HOLD_PARSE_ERROR = Symbol('ki-hold parse error')
const RESOLUTIONS = new Set(['obsolete', 'rejected', 'duplicate', 'merged', 'superseded', 'returned'])
/** The resolution a dated-wait checkpoint takes when it closes `done` on its date. */
const FIRED_RESOLUTION = 'fired'
const TARGETED_RESOLUTIONS = new Set(['duplicate', 'merged', 'superseded'])
const KINDS = new Set(['deliver', 'decide', 'investigate', 'audit', 'checkpoint'])
/** The kind that marks a record as a dated roadmap checkpoint: a wait for a date, never delivery work. */
const CHECKPOINT_KIND = 'checkpoint'
const PURPOSES = new Set(['capability', 'corrective', 'debt', 'governance', 'learning', 'upkeep'])
const PRIORITIES = new Set(['high', 'medium', 'low'])
const SIZES = new Set(['s', 'm', 'l', 'xl'])
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const INTAKE_DISPOSITIONS = new Set(['rejected', 'duplicate', 'merged'])
const IMMEDIATE = new Set<string>(['now', 'next'])
/**
 * The horizons of an upcoming draft, a draft at `soon` or `future`. ITEM-2 leaves an unassigned upcoming draft out of
 * its advisory findings; a format failure on it still fails, and an assigned one keeps its warnings.
 */
const UPCOMING_HORIZONS = new Set<string>(['soon', 'future'])
const ADVISORY_LEVELS = new Set<Level>(['WARN', 'POLISH', 'ADVISORY', 'INFO'])
const RECORD_FIELDS: ReadonlySet<string> = new Set([
  ...CURRENT_FIELDS,
  // A record in a Knowledge Base is also a note, so it may carry ki-repo-kb's universal note fields.
  'ki-note-type',
  'ki-updated',
  'ki-reviewed',
  'ki-created',
  'ki-author',
  'tags',
  // Retired fields, recognised only so the checker can fail them.
  'ki-intake-disposition',
  'ki-intake-disposition-target'
])
const STANDARD = 'references/standard-repository-roadmaps.md'
const FORMAT = 'references/standard-work-item-format.md'
const RUBRIC = 'references/rubric.md'
const ROADMAP_CONFIG = 'ki-work-roadmap'
const REPO_CONFIG = 'ki-repo'
const LEGACY_AREA_LIST = 'a bare areas list is the legacy form; map each code to its title, e.g. GOV = "Governance"'

/** The legacy bare areas list fails in the Knowledge Islands territory and warns outside it. */
export const legacyAreaList = (repository: string): { level: 'FAIL' | 'WARN'; msg: string } =>
  isEnforcingTerritoryRepository(repository)
    ? { level: 'FAIL', msg: LEGACY_AREA_LIST }
    : { level: 'WARN', msg: `outside the Knowledge Islands territory, ${LEGACY_AREA_LIST}` }

const ledgerPresent = (path: string): boolean => {
  try {
    lstatSync(path)
    return true
  } catch {
    return false
  }
}
/** The roadmap folder, `docs/roadmap/`, in every repository. */
export const ROADMAP_FOLDER = join('docs', 'roadmap')
/** The folder the records sit in, flat, one file each: `docs/roadmap/items/`. */
const RECORD_FOLDER_NAME = 'items'
export const RECORD_FOLDER = join(ROADMAP_FOLDER, RECORD_FOLDER_NAME)
/** A Capital's registry folders beside `items/`, checked by `ki-work`. */
const REGISTRY_FOLDERS = new Set(['projects', 'themes'])
/** The roadmap folder's page, `docs/roadmap/_index.md`, which is also the issue-allocation ledger. */
export const ISSUE_LEDGER = '_index.md'
/** Each folder's page, never a record. */
export const FOLDER_PAGE = '_index.md'
/** The ledger's old position, warned on and never read. */
export const OLD_ISSUE_LEDGER = '_ISSUES.md'
/** The roadmap folder page's old position, warned on and never read. */
export const OLD_ROADMAP_INDEX = 'README.md'
/** Whether the roadmap folder holds its ledger. */
export const hasIssueLedger = (roadmap: string): boolean => ledgerPresent(join(roadmap, ISSUE_LEDGER))
/** The retired ideas list: never read as a record, and warned on while it remains. */
export const IDEAS_LIST = '_IDEAS.md'
/** ROAD-1's warning on a residual ideas list in `docs/roadmap/`. */
export const RETIRED_IDEAS_LIST = `${IDEAS_LIST} is retired: move each idea to the territory's ideation, naming the Project or theme it would serve, then delete the file`
/** The old position of a Knowledge Base's records, warned on and never read. */
export const OLD_KB_ROADMAP = join('Streams', 'Roadmap')
/** The one-time migration's phrase, named in every old-position warning. */
const MIGRATION = 'the one-time migration moves it'
const TOML = (globalThis as unknown as { Bun: { TOML: { parse(text: string): unknown } } }).Bun.TOML

let findings: Finding[] = []
/** The ids, from their filenames, of records on old forms, which stand on disc but are not read. */
let unread = new Set<string>()
const add = (level: Level, area: string, msg: string, ref = RUBRIC, file?: string): void => {
  findings.push({ level, area, msg, ref, file })
}

const parseScalar = (value: string): string | boolean | null | undefined => {
  const trimmed = value.trim()
  if (trimmed === 'true') return true
  if (trimmed === 'false') return false
  if (trimmed === 'null') return null
  const quoted = trimmed.match(/^(['"])(.*)\1$/)
  return quoted ? quoted[2] : trimmed || undefined
}

const canonicalTimestamp = (value: string): boolean => {
  if (!TIMESTAMP_RE.test(value)) return false
  const milliseconds = Date.parse(value)
  return Number.isFinite(milliseconds) && new Date(milliseconds).toISOString().replace('.000Z', 'Z') === value
}

const parseTaskLinks = (lines: readonly string[], display: string): unknown => {
  try {
    return (parseYaml(`links:\n${lines.join('\n')}`) as { links?: unknown } | null)?.links
  } catch (error) {
    const detail = error instanceof Error ? error.message.split('\n')[0] : 'parse failed'
    add('FAIL', 'ITEM-1', `ki-task-links YAML is invalid: ${detail}`, FORMAT, display)
    return TASK_LINKS_PARSE_ERROR
  }
}

const parseHold = (lines: readonly string[], display: string): unknown => {
  try {
    return (parseYaml(`hold:\n${lines.join('\n')}`) as { hold?: unknown } | null)?.hold
  } catch (error) {
    const detail = error instanceof Error ? error.message.split('\n')[0] : 'parse failed'
    add('FAIL', 'ITEM-2', `ki-hold YAML is invalid: ${detail}`, FORMAT, display)
    return HOLD_PARSE_ERROR
  }
}

const validateTaskLinks = (links: unknown, display: string): void => {
  if (links === TASK_LINKS_PARSE_ERROR) return
  if (!links || typeof links !== 'object' || Array.isArray(links) || !Object.keys(links).length) {
    add('FAIL', 'ITEM-1', 'ki-task-links must be a non-empty provider map', FORMAT, display)
    return
  }
  for (const [provider, references] of Object.entries(links)) {
    if (!TASK_PROVIDER_RE.test(provider))
      add('FAIL', 'ITEM-1', `ki-task-links provider '${provider}' must be lowercase kebab-case`, FORMAT, display)
    if (!Array.isArray(references) || !references.length) {
      add('FAIL', 'ITEM-1', `ki-task-links provider '${provider}' must have references`, FORMAT, display)
      continue
    }
    const identities = new Set<string>()
    for (const reference of references) {
      if (!reference || typeof reference !== 'object' || Array.isArray(reference)) {
        add('FAIL', 'ITEM-1', 'ki-task-links reference must be a field map', FORMAT, display)
        continue
      }
      const keys = Object.keys(reference)
      if (keys.length !== TASK_FIELDS.length || TASK_FIELDS.some((field) => !keys.includes(field)))
        add('FAIL', 'ITEM-1', 'ki-task-links reference must have exactly six required fields', FORMAT, display)
      const record = reference as Record<string, unknown>
      if (TASK_FIELDS.some((field) => typeof record[field] !== 'string' || !(record[field] as string).trim()))
        add('FAIL', 'ITEM-1', 'ki-task-links reference fields must be non-empty strings', FORMAT, display)
      if (typeof record.relation === 'string' && !TASK_RELATIONS.has(record.relation))
        add('FAIL', 'ITEM-1', `ki-task-links relation '${record.relation}' is invalid`, FORMAT, display)
      const identity = JSON.stringify([provider, record.authority, record.scope, record.id, record.relation])
      if (identities.has(identity))
        add('FAIL', 'ITEM-1', 'ki-task-links repeats a task identity and relation', FORMAT, display)
      identities.add(identity)
    }
  }
}

const parseFrontmatter = (
  text: string,
  display: string
): { values: Record<string, unknown>; old: readonly string[]; body: string } | undefined => {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/)
  if (!match) {
    add('FAIL', 'ITEM-1', 'work item must begin with YAML frontmatter', FORMAT, display)
    return undefined
  }
  const values: Record<string, unknown> = {}
  const old: string[] = []
  const lines = match[1].split(/\r?\n/)
  for (let index = 0; index < lines.length; index++) {
    const line = lines[index]
    const field = line.match(/^([a-z][a-z0-9_-]*):\s*(.*?)\s*$/)
    if (!field) {
      add('FAIL', 'ITEM-1', `frontmatter line is invalid: ${line}`, FORMAT, display)
      continue
    }
    const [, key, raw] = field
    // An old form is named, its nested lines passed over, and its value never read.
    if (oldFormFields([key]).length) {
      old.push(key)
      while (index + 1 < lines.length && (lines[index + 1] === '' || /^\s+/.test(lines[index + 1]))) index++
      continue
    }
    if (key in values) add('FAIL', 'ITEM-1', `frontmatter repeats '${key}'`, FORMAT, display)
    if (key === 'ki-target') {
      const nested: string[] = []
      while (index + 1 < lines.length && (lines[index + 1] === '' || /^\s+/.test(lines[index + 1])))
        nested.push(lines[++index] as string)
      try {
        values[key] = (parseYaml(`target: ${raw}\n${nested.join('\n')}`) as { target?: unknown } | null)?.target
      } catch {
        add('FAIL', 'ITEM-2', 'ki-target must be a valid YAML mapping', FORMAT, display)
        values[key] = null
      }
      continue
    }

    if (key === 'ki-hold') {
      if (raw) {
        add('FAIL', 'ITEM-2', 'ki-hold must be a nested mapping', FORMAT, display)
        values[key] = HOLD_PARSE_ERROR
        continue
      }
      const nested: string[] = []
      while (index + 1 < lines.length && (lines[index + 1] === '' || /^\s+/.test(lines[index + 1])))
        nested.push(lines[++index])
      values[key] = parseHold(nested, display)
      continue
    }
    if (key === 'ki-task-links') {
      if (raw) {
        add('FAIL', 'ITEM-1', 'ki-task-links must be a nested provider map', FORMAT, display)
        values[key] = TASK_LINKS_PARSE_ERROR
        continue
      }
      const nested: string[] = []
      while (index + 1 < lines.length && (lines[index + 1] === '' || /^\s+/.test(lines[index + 1])))
        nested.push(lines[++index])
      values[key] = parseTaskLinks(nested, display)
      continue
    }
    if (raw === '[]') values[key] = []
    else if (/^\[[^\]]*\]$/.test(raw)) {
      values[key] = raw
        .slice(1, -1)
        .split(',')
        .map((value) => value.trim().replace(/^(['"])(.*)\1$/, '$2'))
        .filter(Boolean)
    } else values[key] = parseScalar(raw)
  }
  return { values, old, body: text.slice(match[0].length) }
}

/**
 * The recorded holder renames, `assignee_renames`: a table from an old holder value to the new one, each from the
 * holder vocabulary and never the same. Returns the map, or the ROAD-6 message for a malformed declaration.
 */
const inspectAssigneeRenames = (configured: unknown): AssigneeRenames | string => {
  const renames = new Map<string, string>()
  if (configured === undefined) return renames
  const malformed =
    'ki-work-roadmap assignee_renames must be a table from an old holder value to a different new one, each owner, work/<id>, run/<name>, person/<handle> or repo/<name>'
  if (typeof configured !== 'object' || configured === null || Array.isArray(configured)) return malformed
  for (const [from, to] of Object.entries(configured)) {
    if (typeof to !== 'string' || !ASSIGNEE_RE.test(from) || !ASSIGNEE_RE.test(to) || from === to) return malformed
    renames.set(from, to)
  }
  return renames
}

const roadmapConfiguration = (repository: string): RoadmapConfiguration | undefined => {
  const config = join(repository, '.ki.toml')
  if (!existsSync(config)) {
    add('FAIL', 'ROAD-6', 'missing .ki.toml ki-work-roadmap repo_code', STANDARD, '.ki.toml')
    return undefined
  }
  try {
    const parsed = TOML.parse(readFileSync(config, 'utf8')) as Record<string, unknown>
    const repoTable = (parsed.skills as Record<string, unknown> | undefined)?.[REPO_CONFIG]
    const repoValues =
      typeof repoTable === 'object' && repoTable !== null && !Array.isArray(repoTable)
        ? (repoTable as Record<string, unknown>)
        : undefined
    const code = repoValues?.repo_code
    if (typeof code !== 'string' || !isRepositoryCode(code)) {
      add(
        'FAIL',
        'ROAD-6',
        'ki-repo repo_code must be a stable uppercase identifier for a repository declaring ki-work-roadmap',
        STANDARD,
        '.ki.toml'
      )
      return undefined
    }
    const table = (parsed.skills as Record<string, unknown> | undefined)?.[ROADMAP_CONFIG]
    const values =
      typeof table === 'object' && table !== null && !Array.isArray(table)
        ? (table as Record<string, unknown>)
        : undefined
    if (values?.project_required !== undefined && typeof values.project_required !== 'boolean') {
      add('FAIL', 'ROAD-6', 'ki-work-roadmap project_required must be true or false', STANDARD, '.ki.toml')
      return undefined
    }
    if (values?.themes !== undefined)
      retire('ki-work-roadmap themes; remove the themes list', '.ki.toml', 'ROAD-6', STANDARD)
    const { areas, legacy, error } = inspectRoadmapAreas(values?.areas)
    if (error) {
      add('FAIL', 'ROAD-6', error, STANDARD, '.ki.toml')
      return undefined
    }
    if (legacy) {
      const finding = legacyAreaList(repository)
      add(finding.level, 'ROAD-6', finding.msg, STANDARD, '.ki.toml')
    }
    const assigneeRenames = inspectAssigneeRenames(values?.assignee_renames)
    if (typeof assigneeRenames === 'string') {
      add('FAIL', 'ROAD-6', assigneeRenames, STANDARD, '.ki.toml')
      return undefined
    }
    const configuredComponents = values?.components
    const components = new Set<string>()
    if (configuredComponents !== undefined) {
      if (
        !Array.isArray(configuredComponents) ||
        configuredComponents.some((component) => typeof component !== 'string' || !SLUG_RE.test(component))
      ) {
        add(
          'FAIL',
          'ROAD-6',
          'ki-work-roadmap components must be a list of lowercase kebab-case names',
          STANDARD,
          '.ki.toml'
        )
        return undefined
      }
      if (new Set(configuredComponents).size !== configuredComponents.length) {
        add('FAIL', 'ROAD-6', 'ki-work-roadmap components must not repeat a name', STANDARD, '.ki.toml')
        return undefined
      }
      for (const component of configuredComponents) components.add(component)
    }
    return {
      repoCode: code,
      areas,
      components,
      projectRequired: values?.project_required === true,
      assigneeRenames
    }
  } catch {
    add('FAIL', 'ROAD-6', 'cannot parse .ki.toml', STANDARD, '.ki.toml')
    return undefined
  }
}

/** The six fields of a ready record's `## Pull` section, which seeds its package's first change document. */
const PULL_FIELDS = ['Approach', 'Acceptance', 'Dependencies', 'Open questions', 'Repositories', 'Package'] as const
/** Plan and progress sections a record no longer carries: its package's change documents hold both. */
const PLAN_SECTIONS = [
  'Shaping',
  'Current state',
  'Steps',
  'Files touched',
  'Verify',
  'Dependencies / blocks',
  'Documentation impact',
  'Delegation',
  'Status',
  'Progress'
] as const
const REVIEW_SECTIONS = ['Delivered', 'Verification', 'Outstanding concerns', 'Post-change review'] as const
/** The earlier six-part packet, still read but warned about. */
const LEGACY_REVIEW_SECTIONS = [
  'Delivered',
  'Change Summary',
  'Verification',
  'Outstanding concerns',
  'Post-change review',
  'Mini recap'
] as const

const requiredSections = (item: WorkItem, present: readonly string[]): readonly string[] => {
  const sections: string[] = ['Goal', 'Context', 'Boundary']
  if (item.terminalTriage) {
    sections.push('Intake disposition', 'Done', 'Discussion')
    return sections
  }
  // A Pull section, where a record has one, stands after Boundary and before any closing section.
  if (present.includes('Pull')) sections.push('Pull')
  if (item.status === 'triage' || item.status === 'cancelled') {
    if (item.status === 'cancelled') sections.push('Cancelled')
    sections.push('Discussion')
    return sections
  }
  // A fired checkpoint closes with no pull, so it carries no Review.
  if (item.status === 'awaiting-review' || (item.status === 'done' && !item.firedCheckpoint)) sections.push('Review')
  if (item.status === 'done') sections.push('Done')
  sections.push('Discussion')
  return sections
}

const headings = (body: string): readonly string[] =>
  body.split(/\r?\n/).flatMap((line) => line.match(/^##\s+(.+?)\s*#*\s*$/)?.[1] ?? [])

const sectionContent = (body: string, heading: string): string | undefined => {
  const lines = body.split(/\r?\n/)
  const start = lines.findIndex((line) => line.match(new RegExp(`^##\\s+${heading}\\s*#*\\s*$`)))
  if (start === -1) return undefined
  const end = lines.findIndex((line, index) => index > start && /^##\s+/.test(line))
  return lines
    .slice(start + 1, end === -1 ? undefined : end)
    .join('\n')
    .trim()
}

const subsectionHeadings = (content: string): readonly string[] =>
  content.split(/\r?\n/).flatMap((line) => line.match(/^###\s+(.+?)\s*#*\s*$/)?.[1] ?? [])

const subsectionContent = (content: string, heading: string): string | undefined => {
  const lines = content.split(/\r?\n/)
  const start = lines.findIndex((line) => line.match(new RegExp(`^###\\s+${heading}\\s*#*\\s*$`)))
  if (start === -1) return undefined

  const end = lines.findIndex((line, index) => index > start && /^#{1,3}\s+/.test(line))
  return lines
    .slice(start + 1, end === -1 ? undefined : end)
    .join('\n')
    .trim()
}

/** The body outside fenced code, where task lists and headings are read. */
const unfenced = (body: string): string => body.replace(/^(```|~~~)[^\n]*\n[\s\S]*?^\1[ \t]*$/gm, '')

/**
 * EXEC-5: a record ready to pull, `ready` or a `draft` at `now` or `next`, carries a `## Pull` section holding its six
 * fields in order, each saying something, under `ki-work`'s readiness procedure.
 */
const validatePull = (item: WorkItem): void => {
  const due =
    item.status === 'ready' || (item.status === 'draft' && item.horizon !== null && IMMEDIATE.has(item.horizon))
  if (!due) return
  const pull = sectionContent(item.body, 'Pull')
  const fields = PULL_FIELDS.map((field) => `### ${field}`).join(', ')
  if (pull === undefined) {
    add(
      'WARN',
      'EXEC-5',
      `a ${item.status} record at ${item.horizon} has no ## Pull section: write ${fields} under the ready-to-pull test`,
      FORMAT,
      item.file
    )
    return
  }
  if (JSON.stringify(subsectionHeadings(pull)) !== JSON.stringify(PULL_FIELDS)) {
    add('WARN', 'EXEC-5', `## Pull holds ${fields}, in that order`, FORMAT, item.file)
    return
  }
  const empty = PULL_FIELDS.filter((field) => !subsectionContent(pull, field))
  if (empty.length)
    add('WARN', 'EXEC-5', `## Pull leaves ${empty.map((field) => `### ${field}`).join(', ')} empty`, FORMAT, item.file)
}

/**
 * EXEC-6: a record carries no plan and no progress, which its package's change documents hold: no plan or progress
 * section, and no task-list item anywhere in its body.
 */
const validateNoPlan = (item: WorkItem, present: readonly string[]): void => {
  const plan = present.filter((heading) => (PLAN_SECTIONS as readonly string[]).includes(heading))
  if (plan.length)
    add(
      'WARN',
      'EXEC-6',
      `a record carries no plan or progress: remove ${plan.map((heading) => `## ${heading}`).join(', ')}, which its package's change documents hold`,
      FORMAT,
      item.file
    )
  if (/^\s*[-*+] \[[ xX]\]/m.test(unfenced(item.body)))
    add(
      'WARN',
      'EXEC-6',
      "a record tracks no progress in its body: remove its task-list items, which its package's change documents hold",
      FORMAT,
      item.file
    )
}

/** A real Review packet: its ordered subsections with a non-empty Verification, as a delivered phase leaves. */
const hasDeliveredReview = (body: string): boolean => {
  const review = sectionContent(body, 'Review')
  if (!review) return false
  const found = JSON.stringify(subsectionHeadings(review))
  if (found !== JSON.stringify(REVIEW_SECTIONS) && found !== JSON.stringify(LEGACY_REVIEW_SECTIONS)) return false
  return Boolean(subsectionContent(review, 'Verification'))
}

const validateBody = (item: WorkItem): void => {
  const present = headings(item.body)
  const required = requiredSections(item, present)
  if (item.terminalTriage || (item.status === 'cancelled' && item.baselineRef === null)) {
    const deliveryHeadings = present.filter((heading) => heading === 'Review')
    if (deliveryHeadings.length && !item.terminalTriage && hasDeliveredReview(item.body)) {
      // A cancelled record that delivered a phase keeps its Review as evidence, even with a null baseline.
    } else if (deliveryHeadings.length && item.terminalTriage)
      tolerate(
        `terminal Triage must not contain delivery sections: ${deliveryHeadings.join(', ')}`,
        item.file,
        'ITEM-3'
      )
    else if (deliveryHeadings.length)
      add(
        'FAIL',
        'ITEM-3',
        `a record cancelled before it started must not contain delivery sections: ${deliveryHeadings.join(', ')}`,
        FORMAT,
        item.file
      )
  }
  const sequence = present.filter((heading) => required.includes(heading))
  if (JSON.stringify(sequence) !== JSON.stringify(required))
    add('FAIL', 'ITEM-3', `body must contain ${required.join(' → ')} in order`, FORMAT, item.file)
  if (!sectionContent(item.body, 'Goal')) add('FAIL', 'ITEM-3', '## Goal must be non-empty', FORMAT, item.file)
  if (item.terminalTriage && !sectionContent(item.body, 'Intake disposition'))
    tolerate('terminal Triage item requires a non-empty ## Intake disposition', item.file, 'ITEM-3')
  if (item.status === 'cancelled') {
    if (!sectionContent(item.body, 'Cancelled'))
      add('FAIL', 'ITEM-3', '## Cancelled must be non-empty', FORMAT, item.file)
    else if (present.at(-2) !== 'Cancelled')
      add('FAIL', 'ITEM-3', '## Cancelled must immediately precede ## Discussion', FORMAT, item.file)
  }
  if (present.at(-1) !== 'Discussion')
    add('FAIL', 'ITEM-3', '## Discussion must be the final top-level section', FORMAT, item.file)
  if (item.firedCheckpoint && !(sectionContent(item.body, 'Done') ?? '').includes(item.checkpointDate ?? ' '))
    add('FAIL', 'ITEM-3', 'a fired checkpoint ## Done must name the date of its ki-target', FORMAT, item.file)
  validatePull(item)
  validateNoPlan(item, present)
  if (item.status === 'awaiting-review' || item.status === 'done' || item.status === 'cancelled') {
    const review = sectionContent(item.body, 'Review')
    const found = review ? JSON.stringify(subsectionHeadings(review)) : undefined
    if (review && found === JSON.stringify(LEGACY_REVIEW_SECTIONS))
      tolerate(`## Review holds the earlier six parts; keep ${REVIEW_SECTIONS.join(' → ')}`, item.file, 'ITEM-3')
    else if (review && found !== JSON.stringify(REVIEW_SECTIONS))
      add('FAIL', 'ITEM-3', `## Review must contain ${REVIEW_SECTIONS.join(' → ')} in order`, FORMAT, item.file)
  }
}

/** Residual pre-v1 shapes that still only warn; see the standard's closed migration window. */
const tolerate = (msg: string, file?: string, area = 'ITEM-2', ref = FORMAT): void =>
  add('WARN', area, `legacy: ${msg}`, ref, file)

/**
 * Shapes the field migration window set on 2026-10-19 tolerates: a missing size or kind on an open record, a theme
 * named beside a project, and the retired `initiative` and `purpose: adoption` warn until the window closes, then fail.
 */
/**
 * Every open record names a Project or a theme: a theme alone serves upkeep and other work with no
 * Project. Until the territory's rollout is done an open record naming neither warns.
 */
export const PROJECT_EXPECTED = 'an open record should name its project, or its theme where it serves no project'
export const PROJECT_REQUIRED =
  'an open record must name its project, or its theme where it serves no project: project_required is on for this repository'

const migrate = (msg: string, file?: string, area = 'ITEM-2'): void =>
  add('WARN', area, `migration window: ${msg}`, STANDARD, file)

/** The assignee tolerance window, opened on 2026-11-05: an open record without an assignee warns until it closes. */
const assigneeWindow = (msg: string, file?: string): void =>
  add('WARN', 'ITEM-2', `assignee window: ${msg}`, STANDARD, file)

/**
 * Once a record is in progress its assignee is fixed; a change since it started fails, unless a rename the
 * repository records in `assignee_renames` carries the holder it started with to the one it names now.
 */
const validateAssigneeLock = (root: string, items: readonly WorkItem[], configuration?: RoadmapConfiguration): void => {
  for (const item of items) {
    if (item.status !== 'in-progress') continue
    const locked = lockedAssignee(root, item.file)
    if (locked !== undefined && !carriesAssignee(locked, item.assignee, configuration?.assigneeRenames))
      add(
        'FAIL',
        'ITEM-2',
        `an in-progress record's assignee is fixed: it started with '${locked}', not '${item.assignee ?? 'none'}', and no rename recorded in assignee_renames carries it there`,
        FORMAT,
        item.file
      )
  }
}

/** Retired pre-v1 shapes (KI-HARNESS-GOV-150): the migration window has closed, so each one fails. */
const retire = (msg: string, file?: string, area = 'ITEM-2', ref = FORMAT): void =>
  add('FAIL', area, `retired: ${msg}`, ref, file)

/**
 * A dated roadmap checkpoint: a record held `waiting-for` with a `review` date, which brings its work
 * back into play on that date. It is the one form in which a triage record carries a horizon.
 */
const isDatedCheckpoint = (horizon: string | undefined, hold: unknown): boolean => {
  if (horizon !== 'hold' || !hold || typeof hold !== 'object' || Array.isArray(hold)) return false
  const fields = hold as Record<string, unknown>
  return fields.reason === 'waiting-for' && isoDate(fields.review)
}

const validateHorizon = (
  status: string | undefined,
  horizon: string | undefined,
  legacy: boolean,
  display: string,
  datedCheckpoint = false
): void => {
  if (!status || !STATUS.has(status)) return
  if (horizon === undefined) {
    if (OPEN_STATUSES.has(status)) add('FAIL', 'ITEM-2', `${status} record must declare a horizon`, FORMAT, display)
    return
  }
  if (legacy) {
    if (horizon === 'parked') retire(`horizon parked; ${UNPARK}`, display)
    else
      retire(
        `horizon '${horizon}'; use ${horizon === 'triage' ? 'status triage without a horizon' : 'horizon hold with a hold mapping'}`,
        display
      )
    if (horizon === 'triage' && status !== 'draft' && status !== 'done')
      add('FAIL', 'ITEM-2', 'open Triage item must remain draft until adopted', FORMAT, display)
    else if (horizon !== 'triage' && status !== 'draft')
      add('FAIL', 'ITEM-2', 'non-draft item must be in now or next', FORMAT, display)
    return
  }
  if (!(HORIZONS as readonly string[]).includes(horizon)) return
  if (status === 'done') {
    if (IMMEDIATE.has(horizon)) tolerate('a done record no longer carries a horizon', display)
    else add('FAIL', 'ITEM-2', 'a done record carries no horizon', FORMAT, display)
    return
  }
  if (status === 'triage' && datedCheckpoint) return
  if (status === 'triage' || status === 'cancelled') {
    add(
      'FAIL',
      'ITEM-2',
      status === 'triage' && horizon === 'hold'
        ? 'a held triage record is a dated roadmap checkpoint: hold it waiting-for with a review date, or drop its horizon'
        : `a ${status} record carries no horizon`,
      FORMAT,
      display
    )
    return
  }
  const allowed = HORIZONS_BY_STATUS[status] ?? []
  if (allowed.includes(horizon)) return
  if (horizon === 'next') tolerate(`${status} at next is retired; move it to now or hold`, display)
  else add('FAIL', 'ITEM-2', `${status} record must sit at ${allowed.join(', ')}`, FORMAT, display)
}

const isoDate = (value: unknown): boolean => {
  const text = value instanceof Date ? value.toISOString().slice(0, 10) : value
  return typeof text === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(Date.parse(text))
}

const validateHold = (
  values: Record<string, unknown>,
  status: string | undefined,
  horizon: string | undefined,
  updatedAt: string | undefined,
  display: string
): void => {
  if (horizon !== 'hold') {
    if ('ki-hold' in values) add('FAIL', 'ITEM-2', 'ki-hold is valid only at horizon hold', FORMAT, display)
    return
  }
  const hold = values['ki-hold']
  if (hold === HOLD_PARSE_ERROR) return
  if (!hold || typeof hold !== 'object' || Array.isArray(hold)) {
    add('FAIL', 'ITEM-2', 'horizon hold requires a ki-hold mapping with reason and condition', FORMAT, display)
    return
  }
  const fields = hold as Record<string, unknown>
  const unexpected = Object.keys(fields).filter((key) => !HOLD_FIELDS.has(key))
  if (unexpected.length)
    add('FAIL', 'ITEM-2', `ki-hold has unexpected field(s): ${unexpected.join(', ')}`, FORMAT, display)
  if (fields.reason === 'parked') add('FAIL', 'ITEM-2', `ki-hold reason parked is retired; ${UNPARK}`, FORMAT, display)
  else if (typeof fields.reason !== 'string' || !HOLD_REASONS.has(fields.reason))
    add('FAIL', 'ITEM-2', 'ki-hold reason must be waiting-for or pre-empted', FORMAT, display)
  if (typeof fields.condition !== 'string' || !fields.condition.trim())
    add('FAIL', 'ITEM-2', 'ki-hold condition must name the release condition', FORMAT, display)
  if ('review' in fields && !isoDate(fields.review))
    add('FAIL', 'ITEM-2', 'ki-hold review must be an ISO date', FORMAT, display)
  if (
    status === 'in-progress' &&
    updatedAt &&
    canonicalTimestamp(updatedAt) &&
    Date.now() - Date.parse(updatedAt) > HOLD_STALE_DAYS * 86_400_000
  )
    add(
      'WARN',
      'ITEM-2',
      `in-progress hold has not been updated for over ${HOLD_STALE_DAYS} days; review its release condition`,
      FORMAT,
      display
    )
}

const validateTarget = (values: Readonly<Record<string, unknown>>, display: string): void => {
  if (!('ki-target' in values)) return
  const target = values['ki-target']
  if (!target || typeof target !== 'object' || Array.isArray(target)) {
    add('FAIL', 'ITEM-2', 'ki-target must be a mapping of date, kind and what', FORMAT, display)
    return
  }
  const fields = target as Record<string, unknown>
  if (Object.keys(fields).length !== 3 || Object.keys(fields).some((key) => !['date', 'kind', 'what'].includes(key)))
    add('FAIL', 'ITEM-2', 'ki-target must contain exactly date, kind and what', FORMAT, display)
  const date = fields.date instanceof Date ? fields.date.toISOString().slice(0, 10) : fields.date
  if (!isoDate(date) || new Date(String(date)).toISOString().slice(0, 10) !== date)
    add('FAIL', 'ITEM-2', 'ki-target date must be an ISO calendar date', FORMAT, display)
  if (fields.kind !== 'due' && fields.kind !== 'milestone')
    add('FAIL', 'ITEM-2', 'ki-target kind must be due or milestone', FORMAT, display)
  if (typeof fields.what !== 'string' || !fields.what.trim() || /[\r\n]/.test(fields.what))
    add('FAIL', 'ITEM-2', 'ki-target what must be a non-empty single-line description', FORMAT, display)
}

/**
 * The ISO date of a dated-wait checkpoint's `ki-target`: a mapping of exactly `date`, `kind` and `what`, whose date is a
 * real calendar date, whose kind is `milestone` (the date is an aim the wait ends on, not a hard due date) and whose
 * `what` is a non-empty single line. Anything else is no checkpoint and gets ordinary delivery checks.
 */
const checkpointDate = (target: unknown): string | undefined => {
  if (!target || typeof target !== 'object' || Array.isArray(target)) return undefined
  const fields = target as Record<string, unknown>
  if (Object.keys(fields).length !== 3 || Object.keys(fields).some((key) => !['date', 'kind', 'what'].includes(key)))
    return undefined
  const date = fields.date instanceof Date ? fields.date.toISOString().slice(0, 10) : fields.date
  if (typeof date !== 'string' || !isoDate(date) || new Date(date).toISOString().slice(0, 10) !== date) return undefined
  if (fields.kind !== 'milestone') return undefined
  if (typeof fields.what !== 'string' || !fields.what.trim() || /[\r\n]/.test(fields.what)) return undefined
  return date
}

const validateResolution = (
  values: Record<string, unknown>,
  id: string | undefined,
  status: string | undefined,
  resolution: string | undefined,
  target: string | undefined,
  display: string,
  firedCheckpoint = false
): void => {
  if (status === 'cancelled') {
    if (!resolution) add('FAIL', 'ITEM-2', 'cancelled record requires a ki-resolution', FORMAT, display)
    else if (!RESOLUTIONS.has(resolution))
      add('FAIL', 'ITEM-2', 'ki-resolution must be one canonical value', FORMAT, display)
  } else if (status === 'done' && resolution === FIRED_RESOLUTION && firedCheckpoint) {
    // A dated-wait checkpoint closed on its date: the one resolution a done record carries.
  } else if ('ki-resolution' in values)
    add('FAIL', 'ITEM-2', 'ki-resolution is valid only on a cancelled record', FORMAT, display)
  if (resolution && TARGETED_RESOLUTIONS.has(resolution)) {
    // A replacement in another repository is named in plain words in ## Cancelled, so the target may be absent.
    if (!('ki-resolution-target' in values)) return
    if (!target?.trim()) add('FAIL', 'ITEM-2', `${resolution} ki-resolution-target must not be empty`, FORMAT, display)
    else if (!ID_RE.test(target))
      add('FAIL', 'ITEM-2', 'ki-resolution-target must be a canonical work-item ID', FORMAT, display)
    else if (target === id)
      add('FAIL', 'ITEM-2', 'ki-resolution-target must differ from the cancelled record', FORMAT, display)
  } else if ('ki-resolution-target' in values)
    add(
      'FAIL',
      'ITEM-2',
      'ki-resolution-target is valid only for a duplicate, merged or superseded resolution',
      FORMAT,
      display
    )
}

const validateLegacyIntake = (
  values: Record<string, unknown>,
  id: string | undefined,
  terminalTriage: boolean,
  disposition: string | undefined,
  target: string | undefined,
  display: string
): void => {
  const hasTarget = 'ki-intake-disposition-target' in values
  if ('ki-intake-disposition' in values || hasTarget)
    retire('ki-intake-disposition fields; cancel the record with a ki-resolution', display)
  if (!terminalTriage) return
  if (!disposition || !INTAKE_DISPOSITIONS.has(disposition))
    tolerate('terminal Triage ki-intake-disposition must be rejected, duplicate, or merged', display)
  if (disposition === 'rejected' && hasTarget)
    tolerate('rejected Triage disposition must not name ki-intake-disposition-target', display)
  else if ((disposition === 'duplicate' || disposition === 'merged') && (!hasTarget || !target?.trim()))
    tolerate(`${disposition} Triage disposition requires ki-intake-disposition-target`, display)
  else if ((disposition === 'duplicate' || disposition === 'merged') && target && !ID_RE.test(target))
    tolerate('ki-intake-disposition-target must be a canonical work-item ID', display)
  else if ((disposition === 'duplicate' || disposition === 'merged') && target === id)
    tolerate('ki-intake-disposition-target must differ from the disposed item', display)
}

/**
 * Drops the ITEM-2 advisory findings added since `from` for an unassigned upcoming draft, leaving its failures in place.
 * An assigned upcoming draft keeps its warnings, so assigned work stays visible.
 */
const leaveOutUpcomingDraft = (
  from: number,
  file: string,
  status?: string,
  horizon?: string,
  assignee?: string
): void => {
  if (status !== 'draft' || horizon === undefined || !UPCOMING_HORIZONS.has(horizon)) return
  if (assignee?.trim()) return
  findings = [
    ...findings.slice(0, from),
    ...findings
      .slice(from)
      .filter((finding) => !(finding.area === 'ITEM-2' && finding.file === file && ADVISORY_LEVELS.has(finding.level)))
  ]
}

const parseItem = (repository: string, name: string, configuration?: RoadmapConfiguration): WorkItem | undefined => {
  const absolute = join(repository, RECORD_FOLDER, name)
  const display = relative(repository, absolute)
  const file = FILE_RE.exec(name)
  if (!file) {
    add('FAIL', 'ITEM-1', 'work-item filename must be <id>-<slug>.md', FORMAT, display)
    return undefined
  }
  if (lstatSync(absolute).isSymbolicLink()) {
    add('FAIL', 'SAFE-1', 'work item must not be a symlink', STANDARD, display)
    return undefined
  }
  const from = findings.length
  const parsed = parseFrontmatter(readFileSync(absolute, 'utf8'), display)
  if (!parsed) return undefined
  // A record on old forms warns once and is not otherwise read, so it is never failed for a missing `ki-` field.
  if (parsed.old.length) {
    add('WARN', 'ITEM-2', oldFormMessage(parsed.old), FORMAT, display)
    unread.add(file[1])
    return undefined
  }
  const value = (key: string): string | undefined =>
    typeof parsed.values[key] === 'string' ? (parsed.values[key] as string) : undefined
  const id = value('ki-id')
  const area = value('ki-area')
  const title = value('title')
  const theme = value('ki-theme')
  const horizon = value('ki-horizon') as Horizon | undefined
  const status = value('ki-status')
  const kind = value('ki-kind')
  const purpose = value('ki-purpose')
  const priority = value('ki-priority')
  const size = value('ki-size')
  const assignee = value('ki-assignee')
  const project = value('ki-project')
  const initiative = value('ki-initiative')
  const component = value('ki-component')
  const resolution = value('ki-resolution')
  const resolutionTarget = value('ki-resolution-target')
  const blocks = Array.isArray(parsed.values['ki-blocks']) ? (parsed.values['ki-blocks'] as string[]) : undefined
  const blockedBy = Array.isArray(parsed.values['ki-blocked-by'])
    ? (parsed.values['ki-blocked-by'] as string[])
    : undefined
  const baselineRef = parsed.values['ki-baseline-ref']
  const intakeDisposition = value('ki-intake-disposition')
  const intakeDispositionTarget = value('ki-intake-disposition-target')
  const createdAt = value('ki-created-at')
  const updatedAt = value('ki-updated-at')
  for (const key of [
    'ki-id',
    'title',
    'ki-status',
    'ki-blocks',
    'ki-blocked-by',
    'ki-baseline-ref',
    'ki-created-at',
    'ki-updated-at'
  ]) {
    if (!(key in parsed.values)) add('FAIL', 'ITEM-1', `frontmatter is missing '${key}'`, FORMAT, display)
  }
  const unexpected = Object.keys(parsed.values).filter((key) => !RECORD_FIELDS.has(key))
  if (unexpected.length)
    add('FAIL', 'ITEM-1', `frontmatter has unexpected field(s): ${unexpected.join(', ')}`, FORMAT, display)
  if ('ki-task-links' in parsed.values) {
    validateTaskLinks(parsed.values['ki-task-links'], display)
  }
  if (!id || id !== file[1] || !ID_RE.test(id))
    add('FAIL', 'ITEM-1', 'frontmatter ki-id must match the filename identifier', FORMAT, display)
  if (!title?.trim()) add('FAIL', 'ITEM-1', 'title must be non-empty', FORMAT, display)
  else if (title.trim().split(/\s+/).length > MAX_TITLE_WORDS)
    add('FAIL', 'ITEM-1', `title must contain at most ${MAX_TITLE_WORDS} words`, FORMAT, display)
  // Without a readable configuration ROAD-6 has already failed; the identity is not failed against it as well.
  if (configuration && !matchesRoadmapArea(id, area, configuration))
    add(
      'FAIL',
      'ITEM-1',
      'item identifier must use configured repository code, optional configured area code, and zero-padded issue number',
      FORMAT,
      display
    )
  if (!status || !STATUS.has(status)) add('FAIL', 'ITEM-2', 'ki-status must be one lifecycle value', FORMAT, display)
  if (!blocks || !blockedBy) add('FAIL', 'ITEM-2', 'ki-blocks and ki-blocked-by must be arrays', FORMAT, display)
  const legacyHorizon = horizon !== undefined && (LEGACY_HORIZONS as readonly string[]).includes(horizon)
  const terminalTriage = horizon === 'triage' && status === 'done'
  const dateOfCheckpoint = checkpointDate(parsed.values['ki-target'])
  const firedCheckpoint =
    status === 'done' &&
    kind === CHECKPOINT_KIND &&
    resolution === FIRED_RESOLUTION &&
    !terminalTriage &&
    dateOfCheckpoint !== undefined
  if (horizon !== undefined && !legacyHorizon && !(HORIZONS as readonly string[]).includes(horizon))
    add('FAIL', 'ITEM-2', 'ki-horizon must be one canonical value', FORMAT, display)
  validateHorizon(status, horizon, legacyHorizon, display, isDatedCheckpoint(horizon, parsed.values['ki-hold']))
  validateHold(parsed.values, status, horizon, updatedAt, display)
  validateTarget(parsed.values, display)
  validateResolution(parsed.values, id, status, resolution, resolutionTarget, display, firedCheckpoint)
  if (kind !== undefined && !KINDS.has(kind))
    add('FAIL', 'ITEM-2', 'ki-kind must be one canonical value', FORMAT, display)
  if (kind === CHECKPOINT_KIND && status && ['ready', 'in-progress', 'awaiting-review'].includes(status))
    add('FAIL', 'ITEM-2', 'a checkpoint is a wait for a date and is never pulled or delivered', FORMAT, display)
  if (kind === CHECKPOINT_KIND && status === 'done' && !firedCheckpoint)
    add(
      'FAIL',
      'ITEM-2',
      'a done checkpoint closes fired, with a milestone ki-target and a null ki-baseline-ref',
      FORMAT,
      display
    )
  if (purpose === 'adoption') migrate('ki-purpose adoption is retired; use capability or upkeep', display)
  else if (purpose !== undefined && !PURPOSES.has(purpose))
    add('FAIL', 'ITEM-2', 'ki-purpose must be one canonical value', FORMAT, display)
  if ('ki-priority' in parsed.values && (priority === undefined || !PRIORITIES.has(priority)))
    add('FAIL', 'ITEM-2', 'ki-priority must be high, medium or low', FORMAT, display)
  if (!('ki-size' in parsed.values)) {
    if (!status || !TERMINAL_STATUSES.has(status)) migrate('a record should declare ki-size: s, m, l or xl', display)
  } else if (size === undefined || !SIZES.has(size))
    add('FAIL', 'ITEM-2', 'ki-size must be s, m, l or xl', FORMAT, display)
  else if (size === 'xl' && status === 'ready')
    add('FAIL', 'ITEM-2', 'a ready record must not be size xl; split it before Ready', FORMAT, display)
  // XL work is split before adoption; an adopted draft warns until it is split.
  else if (size === 'xl' && status === 'draft')
    add('WARN', 'ITEM-2', 'an adopted record must not be size xl; split it before adoption', FORMAT, display)
  if (!('ki-assignee' in parsed.values) || parsed.values['ki-assignee'] === null) {
    if (!status || !TERMINAL_STATUSES.has(status))
      assigneeWindow(
        'an open record should declare a ki-assignee: owner, work/<id>, run/<name>, person/<handle> or repo/<name>',
        display
      )
  } else if (assignee === undefined || !ASSIGNEE_RE.test(assignee))
    add(
      'FAIL',
      'ITEM-2',
      'ki-assignee must be owner, work/<id>, run/<name>, person/<handle> or repo/<name>',
      FORMAT,
      display
    )
  // A legacy `ki-initiative` reads as the theme, under its own warning.
  const named = project !== undefined || theme !== undefined || initiative !== undefined
  if (!named && (!status || !TERMINAL_STATUSES.has(status))) {
    if (configuration?.projectRequired) add('FAIL', 'ITEM-2', PROJECT_REQUIRED, FORMAT, display)
    else add('WARN', 'ITEM-2', `project rollout: ${PROJECT_EXPECTED}`, FORMAT, display)
  }
  for (const [key, slug] of [
    ['ki-project', project],
    ['ki-theme', theme],
    ['ki-initiative', initiative],
    ['ki-component', component]
  ] as const)
    if (
      key in parsed.values &&
      (!slug || !(key === 'ki-component' ? SLUG_RE.test(slug) : parseRegistryReference(slug)))
    )
      add(
        'FAIL',
        'ITEM-2',
        key === 'ki-component'
          ? `${key} must be a lowercase kebab-case slug`
          : `${key} must be a lowercase kebab-case slug, optionally qualified as <territory>/<slug>`,
        FORMAT,
        display
      )
  if (component && SLUG_RE.test(component) && configuration && !configuration.components.has(component))
    add('FAIL', 'ITEM-2', `component '${component}' must be declared in ki-work-roadmap components`, STANDARD, display)
  if (kind === undefined && status && OPEN_STATUSES.has(status) && !legacyHorizon)
    migrate('an adopted record should declare ki-kind', display)
  if ('ki-initiative' in parsed.values) migrate('ki-initiative is retired; name the theme in ki-theme', display)
  if ('ki-project' in parsed.values && ('ki-theme' in parsed.values || 'ki-initiative' in parsed.values))
    migrate('the theme comes from the project; do not name it beside the project', display)
  if ('ki-theme' in parsed.values && 'ki-initiative' in parsed.values)
    add('FAIL', 'ITEM-2', 'name a ki-theme or a ki-initiative, not both', FORMAT, display)
  validateLegacyIntake(parsed.values, id, terminalTriage, intakeDisposition, intakeDispositionTarget, display)
  if (baselineRef !== null && (typeof baselineRef !== 'string' || !COMMIT_RE.test(baselineRef)))
    add('FAIL', 'ITEM-2', 'ki-baseline-ref must be null or a full lowercase commit ID', FORMAT, display)
  if ((createdAt === undefined) !== (updatedAt === undefined))
    add('FAIL', 'ITEM-2', 'ki-created-at and ki-updated-at must be present together', FORMAT, display)
  if (createdAt !== undefined && updatedAt !== undefined) {
    if (!canonicalTimestamp(createdAt) || !canonicalTimestamp(updatedAt))
      add('FAIL', 'ITEM-2', 'timestamps must use canonical RFC 3339 UTC second precision', FORMAT, display)
    else if (Date.parse(createdAt) > Date.parse(updatedAt))
      add('FAIL', 'ITEM-2', 'ki-created-at must not be later than ki-updated-at', FORMAT, display)
  }
  if (terminalTriage && baselineRef !== null) tolerate('terminal Triage item ki-baseline-ref must remain null', display)
  if (firedCheckpoint && baselineRef !== null)
    add('FAIL', 'ITEM-2', 'a fired checkpoint closes with no pull: its ki-baseline-ref must be null', FORMAT, display)
  if ((status === 'draft' || status === 'triage') && baselineRef !== null)
    add('FAIL', 'ITEM-2', `${status} item ki-baseline-ref must be null`, FORMAT, display)
  if (
    status &&
    ['in-progress', 'awaiting-review', 'done'].includes(status) &&
    !terminalTriage &&
    !firedCheckpoint &&
    (typeof baselineRef !== 'string' || !COMMIT_RE.test(baselineRef))
  )
    add('FAIL', 'ITEM-2', 'executing or completed item needs an immutable ki-baseline-ref', FORMAT, display)
  leaveOutUpcomingDraft(from, display, status, horizon, assignee)
  const serial = Number.parseInt(id?.split('-').at(-1) ?? '', 10)
  if (!id || !title || !status || !blocks || !blockedBy || !Number.isSafeInteger(serial)) return undefined
  const item: WorkItem = {
    id,
    area: area ?? null,
    serial,
    title,
    theme: theme ?? null,
    horizon: horizon ?? null,
    status,
    assignee,
    kind,
    purpose,
    project,
    initiative,
    component,
    resolution,
    resolutionTarget,
    terminalTriage,
    firedCheckpoint,
    checkpointDate: firedCheckpoint ? dateOfCheckpoint : undefined,
    blocks,
    blockedBy,
    baselineRef: baselineRef as string | null,
    intakeDisposition,
    intakeDispositionTarget,
    createdAt,
    updatedAt,
    file: display,
    body: parsed.body
  }
  validateBody(item)
  return item
}

/** The roadmap paths a repository holds: each declared entry that covers or lies inside what the roadmap reads. */
export const roadmapHeld = (repository: string): readonly string[] =>
  readHeldPaths(resolve(repository)).filter((entry) =>
    [ROADMAP_FOLDER, 'ROADMAP.md', OLD_KB_ROADMAP].some(
      (path) => isHeld([entry], path) || entry.startsWith(`${path.toLowerCase().replaceAll('\\', '/')}/`)
    )
  )

export const workItemsFor = (repository: string, configuration?: RoadmapConfiguration): readonly WorkItem[] => {
  const root = resolve(repository)
  const held = readHeldPaths(root)
  const directory = join(root, RECORD_FOLDER)
  if (isHeld(held, RECORD_FOLDER)) return []
  if (!existsSync(directory) || !lstatSync(directory).isDirectory()) return []
  return readdirSync(directory, { withFileTypes: true })
    .filter(
      (entry) =>
        entry.isFile() &&
        entry.name.endsWith('.md') &&
        entry.name !== FOLDER_PAGE &&
        !isHeld(held, join(RECORD_FOLDER, entry.name))
    )
    .sort((left, right) => left.name.localeCompare(right.name))
    .flatMap((entry) => [parseItem(root, entry.name, configuration)].filter((item): item is WorkItem => Boolean(item)))
}

const validateDependencies = (items: readonly WorkItem[], configuration?: RoadmapConfiguration): void => {
  const byId = new Map(items.map((item) => [item.id, item]))
  for (const item of items) {
    if (
      (item.intakeDisposition === 'duplicate' || item.intakeDisposition === 'merged') &&
      item.intakeDispositionTarget &&
      ID_RE.test(item.intakeDispositionTarget) &&
      item.intakeDispositionTarget !== item.id &&
      !byId.has(item.intakeDispositionTarget)
    )
      tolerate(
        `ki-intake-disposition-target '${item.intakeDispositionTarget}' does not resolve to a retained work item`,
        item.file
      )
    if (
      item.resolutionTarget &&
      ID_RE.test(item.resolutionTarget) &&
      item.resolutionTarget !== item.id &&
      configuration &&
      !isLocalIdentifier(item.resolutionTarget, configuration)
    )
      add(
        'FAIL',
        'ITEM-2',
        `ki-resolution-target '${item.resolutionTarget}' must name a record in this repository; name another repository's work in plain words in ## Cancelled`,
        FORMAT,
        item.file
      )
    else if (
      item.resolutionTarget &&
      ID_RE.test(item.resolutionTarget) &&
      item.resolutionTarget !== item.id &&
      configuration &&
      !byId.has(item.resolutionTarget)
    )
      add(
        'WARN',
        'ITEM-2',
        `ki-resolution-target '${item.resolutionTarget}' does not resolve to a retained work item; cite its revision in ## Cancelled`,
        FORMAT,
        item.file
      )
    // A record on old forms stands on disc but is not read, so it is neither missing nor checked for reciprocity.
    for (const id of [...item.blocks, ...item.blockedBy])
      if (!byId.has(id) && !unread.has(id))
        add('FAIL', 'ITEM-5', `dependency '${id}' does not exist`, FORMAT, item.file)
    for (const id of item.blocks)
      if (!unread.has(id) && !byId.get(id)?.blockedBy.includes(item.id))
        add('FAIL', 'ITEM-5', `ki-blocks '${id}' is not reciprocal`, FORMAT, item.file)
    for (const id of item.blockedBy)
      if (!unread.has(id) && !byId.get(id)?.blocks.includes(item.id))
        add('FAIL', 'ITEM-5', `ki-blocked-by '${id}' is not reciprocal`, FORMAT, item.file)
    if (
      ['ready', 'in-progress', 'awaiting-review'].includes(item.status) &&
      item.blockedBy.some((id) => !unread.has(id) && byId.get(id)?.status !== 'done')
    )
      add('FAIL', 'ITEM-5', 'active item has a non-done blocker', FORMAT, item.file)
  }
}

/**
 * Project and theme membership, with a legacy `initiative` read as the theme: unresolvable references warn; only a
 * contradicted theme fails. A bare slug resolves in the repository's own Capital territory; `<territory>/<slug>`
 * resolves in the named territory's registry.
 */
const MARKDOWN_LINK = /\[([^\]\n]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g

/**
 * ITEM-7: a relative Markdown link in a record whose target is a work record no longer on disc
 * points at a pruned record, which opens nowhere. URLs, commit-pinned ones included, are skipped; the fix is the
 * pinned `[<ID> (pruned)](…/blob/<last revision>/…)` form that `ki link <ID>` prints.
 */
const validatePrunedLinks = (root: string, items: readonly WorkItem[]): void => {
  const held = readHeldPaths(root)
  for (const item of items) {
    const from = dirname(join(root, item.file))
    const seen = new Set<string>()
    for (const match of item.body.matchAll(MARKDOWN_LINK)) {
      const target = (match[2] ?? '').replace(/^<|>$/g, '')
      if (/^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith('#') || target.startsWith('/')) continue
      const path = target.split(/[?#]/)[0] ?? ''
      if (path === '') continue
      const file = basename(path)
      const record = FILE_RE.exec(file)
      if (!record || seen.has(path)) continue
      const resolved = resolve(from, decodeURIComponent(path))
      // A link into held scope is not followed: its target is never stat'd.
      if (isHeld(held, relative(root, resolved)) || existsSync(resolved)) continue
      seen.add(path)
      const id = record[1] ?? file
      add(
        'WARN',
        'ITEM-7',
        `links pruned record ${id} at '${target}'; replace it with the pinned form \`ki link ${id}\` prints, [${id} (pruned)](…/blob/<last revision>/…)`,
        STANDARD,
        item.file
      )
    }
  }
}

const validateClassification = (repository: string, items: readonly WorkItem[]): void => {
  const classified = items.filter((item) => item.project || item.theme || item.initiative)
  if (!classified.length) return
  const lookups = new Map<string, RegistryLookup>()
  const registryFor = (territory: string | undefined): ProjectRegistry | undefined => {
    const key = territory ?? ''
    if (!lookups.has(key)) {
      const lookup = territory === undefined ? loadProjectRegistry(repository) : loadTerritoryRegistry(territory)
      lookups.set(key, lookup)
      if (!('unavailable' in lookup)) {
        if (territory === undefined)
          for (const shape of lookup.registry.legacy)
            tolerate(`the project registry holds ${shape}`, undefined, 'ITEM-2', STANDARD)
      } else if (territory === undefined)
        add('WARN', 'ITEM-2', `project registry is unavailable: ${lookup.unavailable}`, STANDARD)
      else add('WARN', 'ITEM-2', `territory '${territory}' registry is unavailable: ${lookup.unavailable}`, STANDARD)
    }
    const lookup = lookups.get(key)
    return lookup && 'registry' in lookup ? lookup.registry : undefined
  }
  for (const item of classified) {
    const key = item.theme ? 'ki-theme' : 'ki-initiative'
    const named = item.theme ?? item.initiative
    const project = item.project ? parseRegistryReference(item.project) : undefined
    const group = named ? parseRegistryReference(named) : undefined
    const projectRegistry = project && registryFor(project.territory)
    const groupRegistry = group && registryFor(group.territory)
    // A registry note on old forms is not read, so a record naming it is neither resolved nor failed.
    if (
      project &&
      projectRegistry &&
      !projectRegistry.projects.has(project.slug) &&
      !projectRegistry.unread.has(project.slug)
    )
      add('FAIL', 'ITEM-2', `ki-project '${item.project}' is not in the project registry`, STANDARD, item.file)
    if (
      group &&
      groupRegistry &&
      !groupRegistry.themes.has(group.slug) &&
      !groupRegistry.initiatives.has(group.slug) &&
      !groupRegistry.unread.has(group.slug)
    )
      add('WARN', 'ITEM-2', `${key} '${named}' is not in the project registry`, STANDARD, item.file)
    if (!project || !group || !projectRegistry?.projects.has(project.slug) || !groupRegistry) continue
    const registered = projectRegistry.projects.get(project.slug)
    if (registered && (registered !== group.slug || projectRegistry.root !== groupRegistry.root))
      add(
        'FAIL',
        'ITEM-2',
        `${key} '${named}' contradicts ki-project '${item.project}', which serves '${project.territory ? `${project.territory}/` : ''}${registered}'`,
        STANDARD,
        item.file
      )
  }
  const members = new Map<string, WorkItem[]>()
  for (const item of items) if (item.project) members.set(item.project, [...(members.get(item.project) ?? []), item])
  for (const [project, records] of members)
    if (records.every((item) => TERMINAL_STATUSES.has(item.status)))
      add(
        'INFO',
        'ITEM-2',
        `project '${project}' has no open records here; completing it remains a human decision`,
        STANDARD
      )
}

export const rootRoadmap = (): string =>
  '# Repository roadmap\n\nThis repository manages forward work as canonical structured Markdown work items under [`docs/roadmap/`](docs/roadmap/).\n\nUse `ki` to audit and report these items; `ROADMAP.md` deliberately does not duplicate their queue.\n'

type LedgerAllocation = number | ReadonlyMap<string, number>
type LedgerBody = (allocation: LedgerAllocation, work?: string) => string

const LEDGER_KEBAB = '[a-z0-9]+(?:-[a-z0-9]+)*'
/**
 * The work package that does the roadmap's work, `ki-work: <package id>`, checked under ROAD-7:
 * packages live in the Cairn store, and the ledger names its package beside the allocation. Optional; a ledger without it is still canonical.
 * The id is a dotted work id, with at most one `+<slug>` for a sub-package, as `ki.tools+stoa`.
 */
const LEDGER_WORK_ID = new RegExp(`^${LEDGER_KEBAB}(?:\\.${LEDGER_KEBAB})*(?:\\+${LEDGER_KEBAB})?$`)

const ledgerFrontMatter = (allocationLine: string, work: string | undefined): string =>
  `---\n${allocationLine}\n${work === undefined ? '' : `ki-work: ${work}\n`}---\n`

const ledgerAreas = (allocation: ReadonlyMap<string, number>) => {
  const areas = [...allocation.entries()].sort(([left], [right]) => left.localeCompare(right))
  const values = areas.map(([area, lastId]) => `${area}: ${lastId}`).join(', ')
  const detail = areas
    .map(([area, lastId]) => `- \`${area}\` reserves through \`${lastId.toString().padStart(3, '0')}\`.`)
    .join('\n')
  return { values, detail }
}

// The ledger body before KI-HARNESS-GOV-105 added the commit-before-record ordering sentence.
const ledgerBodyAllocateOnly: LedgerBody = (allocation, work) => {
  if (typeof allocation === 'number')
    return `${ledgerFrontMatter(`ki-last-id: ${allocation}`, work)}\n# Roadmap issue ledger\n\nThis ledger reserves every repository-scoped roadmap issue number through \`${allocation.toString().padStart(3, '0')}\`. Allocate the next work item as one greater than \`ki-last-id\`; never lower this value or reuse an issued number after a record is pruned.\n`
  const { values, detail } = ledgerAreas(allocation)
  return `${ledgerFrontMatter(`ki-areas: { ${values} }`, work)}\n# Roadmap issue ledger\n\nThis ledger reserves fixed issuing-area namespaces. Allocate the next work item in its area as one greater than that area's high-water mark; never lower a value or reuse an issued number after a record is pruned. Areas are not mutable themes or groups.\n\n${detail}\n`
}

const RESERVATION_ORDER = "Reserve a number by committing this ledger's advance on its own before writing the record."

const ledgerBodyCommitFirst: LedgerBody = (allocation, work) => {
  if (typeof allocation === 'number')
    return `${ledgerFrontMatter(`ki-last-id: ${allocation}`, work)}\n# Roadmap issue ledger\n\nThis ledger reserves every repository-scoped roadmap issue number through \`${allocation.toString().padStart(3, '0')}\`. Allocate the next work item as one greater than \`ki-last-id\`; never lower this value or reuse an issued number after a record is pruned. ${RESERVATION_ORDER}\n`
  const { values, detail } = ledgerAreas(allocation)
  return `${ledgerFrontMatter(`ki-areas: { ${values} }`, work)}\n# Roadmap issue ledger\n\nThis ledger reserves fixed issuing-area namespaces. Allocate the next work item in its area as one greater than that area's high-water mark; never lower a value or reuse an issued number after a record is pruned. ${RESERVATION_ORDER} Areas are not mutable themes or groups.\n\n${detail}\n`
}

export const issueLedger: LedgerBody = ledgerBodyCommitFirst

/**
 * Earlier canonical ledger bodies. CONFORM may rewrite a ledger
 * matching one of these exactly to `issueLedger()`; any other text stays
 * unrecognised. The canonical body is always matched first.
 */
const SUPERSEDED_LEDGER_BODIES: readonly LedgerBody[] = [ledgerBodyAllocateOnly]

export type LedgerForm = 'canonical' | 'superseded'

type ParsedLedger = { readonly allocation: LedgerAllocation; readonly work?: string }

const parseLedgerAllocation = (text: string): ParsedLedger | undefined => {
  const frontMatter = text.match(/^---\r?\n([^\r\n]*)\r?\n(?:ki-work:[ \t]*([^\r\n]*?)[ \t]*\r?\n)?---\r?\n/)
  if (!frontMatter) return undefined
  const work = frontMatter[2]
  if (work !== undefined && !LEDGER_WORK_ID.test(work)) return undefined
  const allocationLine = frontMatter[1]
  const matched = allocationLine.match(/^ki-last-id:\s*(\d+)\s*$/)
  if (matched) {
    const lastId = Number.parseInt(matched[1], 10)
    return Number.isSafeInteger(lastId) && lastId >= 0 ? { allocation: lastId, work } : undefined
  }
  const areaMatch = allocationLine.match(/^ki-areas:\s*\{\s*(.*?)\s*}\s*$/)
  if (!areaMatch) return undefined
  const allocation = new Map<string, number>()
  for (const entry of areaMatch[1].split(',')) {
    const pair = entry.trim().match(LEDGER_AREA_ENTRY)
    if (!pair || allocation.has(pair[1])) return undefined
    const lastId = Number.parseInt(pair[2], 10)
    if (!Number.isSafeInteger(lastId) || lastId < 0) return undefined
    allocation.set(pair[1], lastId)
  }
  return allocation.size ? { allocation, work } : undefined
}

export const ledgerAllocation = (
  text: string
): { readonly allocation: LedgerAllocation; readonly work?: string; readonly form: LedgerForm } | undefined => {
  const parsed = parseLedgerAllocation(text)
  if (parsed === undefined) return undefined
  const { allocation, work } = parsed
  if (text === issueLedger(allocation, work)) return { allocation, work, form: 'canonical' }
  if (SUPERSEDED_LEDGER_BODIES.some((body) => text === body(allocation, work)))
    return { allocation, work, form: 'superseded' }
  return undefined
}

/** The ledger's top-level front matter fields on an old form, such as `last_id`, `areas` or `work`. */
const ledgerOldFields = (text: string): readonly string[] => {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)
  if (!match) return []
  return oldFormFields((match[1] ?? '').split(/\r?\n/).flatMap((line) => line.match(/^([a-z][a-z0-9_-]*):/)?.[1] ?? []))
}

/** The old positions of the roadmap, each warned on once and never read, the one-time migration moving them. */
const inspectOldPositions = (root: string, roadmap: string, held: readonly string[]): void => {
  if (!isHeld(held, OLD_KB_ROADMAP) && existsSync(join(root, OLD_KB_ROADMAP)))
    add(
      'WARN',
      'SCOPE-1',
      `${OLD_KB_ROADMAP}/ is the old position of the roadmap; records sit in ${RECORD_FOLDER}/, the ledger in ${ROADMAP_FOLDER}/${ISSUE_LEDGER} and ROADMAP.md at the root, and ${MIGRATION}; nothing in it is read`,
      STANDARD,
      `${OLD_KB_ROADMAP}`
    )
  if (!existsSync(roadmap) || !lstatSync(roadmap).isDirectory()) return
  for (const entry of readdirSync(roadmap, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const display = relative(root, join(roadmap, entry.name))
    if (entry.name === RECORD_FOLDER_NAME || REGISTRY_FOLDERS.has(entry.name)) {
      if (!entry.isDirectory()) add('FAIL', 'ROAD-1', `${display} must be a folder`, STANDARD, display)
    } else if (entry.name === ISSUE_LEDGER) continue
    else if (entry.name === OLD_ISSUE_LEDGER)
      add(
        'WARN',
        'ROAD-7',
        `${display} is the old position of the ledger, which is ${ROADMAP_FOLDER}/${ISSUE_LEDGER}; ${MIGRATION}, and it is not read`,
        STANDARD,
        display
      )
    else if (entry.name === OLD_ROADMAP_INDEX)
      add(
        'WARN',
        'ROAD-1',
        `${display} is the old position of the folder page, which is ${ROADMAP_FOLDER}/${FOLDER_PAGE}; ${MIGRATION}`,
        STANDARD,
        display
      )
    else if (entry.name === IDEAS_LIST) add('WARN', 'ROAD-1', RETIRED_IDEAS_LIST, STANDARD, display)
    else if (entry.isFile() && FILE_RE.test(entry.name))
      add(
        'WARN',
        'ROAD-1',
        `a record directly under ${ROADMAP_FOLDER}/ is in its old position; records sit flat in ${RECORD_FOLDER}/, ${MIGRATION}, and it is not read`,
        STANDARD,
        display
      )
    else
      add(
        'FAIL',
        'ROAD-1',
        `${ROADMAP_FOLDER}/ holds only ${ISSUE_LEDGER}, items/, and in a Capital projects/ and themes/`,
        STANDARD,
        display
      )
  }
  const records = join(root, RECORD_FOLDER)
  if (!existsSync(records) || !lstatSync(records).isDirectory()) return
  const entries = readdirSync(records, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))
  for (const entry of entries)
    if (!entry.isFile() && !entry.isSymbolicLink())
      add(
        'FAIL',
        'ROAD-1',
        `${RECORD_FOLDER}/ holds its records flat, one file each`,
        STANDARD,
        relative(root, join(records, entry.name))
      )
  if (!entries.some((entry) => entry.name === FOLDER_PAGE))
    add(
      'WARN',
      'ROAD-1',
      `${RECORD_FOLDER}/ opens on its folder page, ${FOLDER_PAGE}`,
      STANDARD,
      join(RECORD_FOLDER, FOLDER_PAGE)
    )
}

/** Whether an old position of the ledger or the records still stands, so CONFORM must not scaffold a new ledger. */
export const oldRoadmapStands = (repository: string): boolean => {
  const root = resolve(repository)
  const roadmap = join(root, ROADMAP_FOLDER)
  const held = readHeldPaths(root)
  if (isHeld(held, ROADMAP_FOLDER)) return false
  if (
    (!isHeld(held, OLD_KB_ROADMAP) && existsSync(join(root, OLD_KB_ROADMAP))) ||
    (!isHeld(held, join(ROADMAP_FOLDER, OLD_ISSUE_LEDGER)) && ledgerPresent(join(roadmap, OLD_ISSUE_LEDGER)))
  )
    return true
  return (
    existsSync(roadmap) &&
    lstatSync(roadmap).isDirectory() &&
    readdirSync(roadmap, { withFileTypes: true }).some((entry) => entry.isFile() && FILE_RE.test(entry.name))
  )
}

export const inspectRoadmap = (
  repository: string,
  environment: NodeJS.ProcessEnv = process.env
): readonly Finding[] => {
  findings = []
  unread = new Set()
  const root = resolve(repository)
  const held = readHeldPaths(root)
  // A wholly held repository is decided before anything under it is stat'd, listed or read.
  if (isHeld(held, '.')) return findings
  const roadmapIsHeld = isHeld(held, ROADMAP_FOLDER)
  const roadmap = join(root, ROADMAP_FOLDER)
  const rootIndexPath = join(root, 'ROADMAP.md')
  const configuration = roadmapConfiguration(root)
  if (!roadmapIsHeld) inspectOldPositions(root, roadmap, held)
  const ledgerPath = join(roadmap, ISSUE_LEDGER)
  const ledgerDisplay = `${ROADMAP_FOLDER}/${ISSUE_LEDGER}`
  const ledgerHeld = roadmapIsHeld || isHeld(held, ledgerDisplay)
  const oldKbHeld = isHeld(held, OLD_KB_ROADMAP)
  const oldLedger =
    !roadmapIsHeld &&
    !isHeld(held, join(ROADMAP_FOLDER, OLD_ISSUE_LEDGER)) &&
    ledgerPresent(join(roadmap, OLD_ISSUE_LEDGER))
  if (!roadmapIsHeld && (!existsSync(roadmap) || !lstatSync(roadmap).isDirectory())) {
    if (!oldKbHeld && !existsSync(join(root, OLD_KB_ROADMAP)))
      add('FAIL', 'ROAD-1', `every repository keeps its roadmap in ${ROADMAP_FOLDER}/, a folder`, STANDARD)
  }
  const items = workItemsFor(root, configuration)
  const ids = new Set<string>()
  for (const item of items) {
    if (ids.has(item.id)) add('FAIL', 'ITEM-1', `duplicate work-item id '${item.id}'`, FORMAT, item.file)
    ids.add(item.id)
  }
  validateDependencies(items, configuration)
  validateAssigneeLock(root, items, configuration)
  validateClassification(root, items)
  validatePrunedLinks(root, items)
  const store = items.some((item) => item.status === 'in-progress') ? cairnStore(environment) : undefined
  for (const item of items)
    for (const finding of pulledRecordFindings(item, store))
      add(finding.level ?? 'WARN', finding.area, finding.msg, finding.area === 'ITEM-8' ? STANDARD : FORMAT, item.file)
  if (ledgerHeld) {
    // Held, not evaluated: the ledger is neither stat'd nor read, and its allocation is not checked.
  } else if (!existsSync(ledgerPath) || lstatSync(ledgerPath).isSymbolicLink() || !lstatSync(ledgerPath).isFile()) {
    // A ledger still in its old position is warned on above; the missing one is not failed as well.
    if (!oldLedger && !oldKbHeld && !existsSync(join(root, OLD_KB_ROADMAP)))
      add('FAIL', 'ROAD-7', `${ledgerDisplay} must be a regular issue-allocation ledger`, STANDARD, ledgerDisplay)
  } else {
    const text = readFileSync(ledgerPath, 'utf8')
    const old = ledgerOldFields(text)
    const ledger = old.length ? undefined : ledgerAllocation(text)
    const allocation = ledger?.allocation
    if (old.length)
      add(
        'WARN',
        'ROAD-7',
        `old form: ${old.join(', ')} ${old.length === 1 ? 'is' : 'are'} not \`ki-\` kebab case; the one-time migration renames ${old.length === 1 ? 'it' : 'them'}, and the ledger is not read until then`,
        STANDARD,
        ledgerDisplay
      )
    else if (ledger?.form === 'superseded')
      add('WARN', 'ROAD-7', 'ledger body uses a superseded canonical form; run conform', STANDARD, ledgerDisplay)
    if (old.length) {
      // Not read: its allocation is neither checked nor failed.
    } else if (allocation === undefined)
      add('FAIL', 'ROAD-7', `${ledgerDisplay} must use the canonical immutable ledger shape`, STANDARD, ledgerDisplay)
    else if (!configuration) {
      // ROAD-6 has failed the configuration; the issuing mode and floor cannot be judged without it.
    } else if (configuration.areas.size) {
      if (
        typeof allocation === 'number' ||
        [...configuration.areas.keys()].some((area) => !allocation.has(area)) ||
        [...allocation.keys()].some((area) => !configuration.areas.has(area))
      )
        add('FAIL', 'ROAD-7', 'issue ledger areas must exactly match configured issuing areas', STANDARD, ledgerDisplay)
      else {
        for (const area of configuration.areas.keys()) {
          const highest = Math.max(0, ...items.filter((item) => item.area === area).map((item) => item.serial))
          const lastId = allocation.get(area) ?? 0
          if (lastId < highest)
            add(
              'FAIL',
              'ROAD-7',
              `issue ledger area ${area} high-water ${lastId} is below retained issue ${highest}`,
              STANDARD,
              ledgerDisplay
            )
        }
      }
    } else {
      const highest = Math.max(0, ...items.map((item) => item.serial))
      if (typeof allocation !== 'number')
        add('FAIL', 'ROAD-7', 'repository-scoped roadmap ledger must use ki-last-id', STANDARD, ledgerDisplay)
      else if (allocation < highest)
        add(
          'FAIL',
          'ROAD-7',
          `issue ledger ki-last-id ${allocation} is below retained issue ${highest}`,
          STANDARD,
          ledgerDisplay
        )
    }
  }
  if (isHeld(held, 'ROADMAP.md')) {
    // Held, not evaluated: the root orientation is neither stat'd nor read.
  } else if (!existsSync(rootIndexPath) || lstatSync(rootIndexPath).isSymbolicLink()) {
    // A roadmap still in its old position is warned on under SCOPE-1, which names ROADMAP.md; it is not failed as well.
    if (!oldKbHeld && !existsSync(join(root, OLD_KB_ROADMAP)))
      add('FAIL', 'ROOT-1', 'root ROADMAP.md must be a regular work-item orientation', STANDARD, 'ROADMAP.md')
  } else if (readFileSync(rootIndexPath, 'utf8') !== rootRoadmap())
    add('FAIL', 'ROOT-1', 'root ROADMAP.md must be the canonical work-item orientation', STANDARD, 'ROADMAP.md')
  return findings
}
