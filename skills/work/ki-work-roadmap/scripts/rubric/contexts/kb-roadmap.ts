/**
 * The roadmap record checks for a Knowledge Base, whose records live flat in `Streams/Roadmap/`. They came from
 * `ki-repo-kb-streams` when it was split on 22 November 2026: record identity and frontmatter report
 * under ITEM-1 and ITEM-2, the issue ledger under ROAD-7, issuing areas under ROAD-6 and a residual ideas list under
 * ROAD-1, as they do for a Project.
 */
import { existsSync, lstatSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { inspectRoadmapAreas, matchesRoadmapArea } from '../../shared/roadmap-areas.ts'
import { isRepositoryCode, SCOPE_SEGMENT, workIdentifier, workIdentifierSource } from '../../shared/work-identifiers.ts'
import { oldFormFields, oldFormMessage, RECORD_FIELDS } from './record-fields.ts'
import type { Finding } from './roadmap-evidence.ts'
import { cairnStore, pulledRecordFindings } from './work-packages.ts'

type Evidence = {
  level: 'FAIL' | 'WARN' | 'INFO' | 'NOT_APPLICABLE' | 'PASS'
  message: string
  subject?: string
}

type KbRoadmapConfiguration = {
  malformed: boolean
  roadmap?: Record<string, unknown>
  repoCode?: unknown
}

const directory = (path: string): boolean => existsSync(path) && lstatSync(path).isDirectory()
const regularFile = (path: string): boolean =>
  existsSync(path) && lstatSync(path).isFile() && !lstatSync(path).isSymbolicLink()

// The repository roadmap standard's structural-validity invariant: every direct-child record
// other than the ledger, the ideas list and the KB index note carries parseable frontmatter whose `ki-id` matches
// its filename identifier, and no two records share a `ki-id`. One walk feeds both ITEM-1 and ITEM-2, so
// a record ITEM-1 cannot compare is always reported by ITEM-2.
/** The ledger, `_index.md` read before `_ISSUES.md` as `ki` reads it, until every roadmap renames it (ki.summit 11, gap 2). */
const ISSUE_LEDGERS = ['_index.md', '_ISSUES.md'] as const
/** The retired ideas list: never read as a record, and warned on while it remains. */
const IDEAS_LIST = '_IDEAS.md'
const ROADMAP_NON_RECORDS = new Set([...ISSUE_LEDGERS, IDEAS_LIST, 'Roadmap.md'])
/** ROAD-1's warning on a residual ideas list, in `docs/roadmap/` or a Knowledge Base's `Streams/Roadmap/`. */
export const RETIRED_IDEAS_LIST = `${IDEAS_LIST} is retired: move each idea to its owning Project note, its theme page or the Capital's Harbour area, then delete the file`
// Mirrors the roadmap adapter's filename identifier grammar without its slug grammar.
const FILENAME_IDENTIFIER = new RegExp(`^(${workIdentifierSource()})-.`)
const WORK_ITEM_IDENTIFIER = workIdentifier()

// The roadmap adapter's current work-item fields, shared with the project adapter; any other field is unknown here.
export { RECORD_FIELDS }

// A KB record is also a KB note, so it may carry ki-repo-kb's universal note fields beside the work-item fields.
const KB_NOTE_FIELDS: ReadonlySet<string> = new Set([
  'ki-note-type',
  'ki-updated',
  'ki-reviewed',
  'ki-created',
  'tags',
  'ki-author'
])

type RoadmapRecord = {
  path: string
  id?: string
  area?: string
  defect?: string
  /** Top-level fields on an old form; such a record is not otherwise read. */
  old?: readonly string[]
  unknown?: readonly string[]
  sizeless?: boolean
  unassigned?: boolean
  status?: string
  assignee?: string
  projectless?: boolean
  upcomingDraft?: boolean
  parked?: 'ki-horizon' | 'ki-hold reason'
  oversized?: boolean
  adoptedOversized?: boolean
}

// A closed record never needs a retrospective size or assignee.
const CLOSED_STATUSES: ReadonlySet<string> = new Set(['done', 'cancelled'])

const roadmapRecord = (root: string, path: string, name: string): RoadmapRecord => {
  const display = relative(root, path)
  const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(readFileSync(path, 'utf8'))
  if (!frontmatter) return { path: display, defect: 'does not begin with YAML frontmatter' }
  let values: unknown
  try {
    values = Bun.YAML.parse(frontmatter[1])
  } catch {
    return { path: display, defect: 'has frontmatter that is not parseable YAML' }
  }
  if (!values || typeof values !== 'object' || Array.isArray(values))
    return { path: display, defect: 'has frontmatter that is not a YAML mapping' }
  // A record on old forms warns once and is not otherwise read, so it is never failed for a missing `ki-` field.
  const old = oldFormFields(Object.keys(values))
  if (old.length) return { path: display, old }
  const fields = values as Record<string, unknown>
  const raw = fields['ki-id']
  const unknownFields = Object.keys(values).filter((key) => !RECORD_FIELDS.has(key) && !KB_NOTE_FIELDS.has(key))
  // An unassigned upcoming draft, a draft at soon or future, is left out of the advisory warnings; its defects still
  // fail, and an assigned one keeps its warnings so that assigned work stays visible.
  const status = fields['ki-status']
  const horizon = fields['ki-horizon']
  const assignee = fields['ki-assignee']
  const project = fields['ki-project']
  const size = fields['ki-size']
  const area = fields['ki-area']
  const assigned = typeof assignee === 'string' && assignee.trim() !== ''
  const upcomingDraft = status === 'draft' && (horizon === 'soon' || horizon === 'future') && !assigned
  const hold = fields['ki-hold'] as Record<string, unknown> | undefined
  // The retired parked hold reason and horizon fail until the record's keeper unparks it.
  const parked =
    horizon === 'parked'
      ? ('ki-horizon' as const)
      : hold && typeof hold === 'object' && hold.reason === 'parked'
        ? ('ki-hold reason' as const)
        : undefined
  const closed = CLOSED_STATUSES.has(String(status))
  const unknown = {
    ...(typeof area === 'string' ? { area } : {}),
    ...(parked ? { parked } : {}),
    ...((typeof project === 'string' && project.trim()) || closed ? {} : { projectless: true }),
    ...(typeof status === 'string' ? { status } : {}),
    ...(typeof assignee === 'string' ? { assignee } : {}),
    ...(size === 'xl' && status === 'ready' ? { oversized: true } : {}),
    ...(upcomingDraft
      ? { upcomingDraft: true }
      : {
          ...(unknownFields.length ? { unknown: unknownFields } : {}),
          ...('ki-size' in fields || closed ? {} : { sizeless: true }),
          ...(assigned || closed ? {} : { unassigned: true }),
          // XL work is split before adoption: an adopted draft warns until it is split.
          ...(size === 'xl' && status === 'draft' ? { adoptedOversized: true } : {})
        })
  }
  const id = typeof raw === 'string' ? raw.trim() : ''
  if (!id) return { path: display, defect: 'has no frontmatter ki-id', ...unknown }
  // A slug may begin with digits, so the identifier grammar alone cannot split every filename;
  // a record conforms when its filename begins with its own well-formed id.
  if (WORK_ITEM_IDENTIFIER.test(id) && name.startsWith(`${id}-`) && name !== `${id}-.md`)
    return { path: display, id, ...unknown }
  const fileId = FILENAME_IDENTIFIER.exec(name)?.[1]
  if (fileId !== id)
    return {
      path: display,
      id,
      ...unknown,
      defect: fileId
        ? `has ki-id ${id}, which does not match its filename identifier ${fileId}`
        : `has ki-id ${id}, but its filename is not of the form ${id}-<slug>.md`
    }
  return { path: display, id, ...unknown }
}

const roadmapRecords = (root: string, roadmapPath: string): RoadmapRecord[] =>
  (directory(roadmapPath) ? readdirSync(roadmapPath, { withFileTypes: true }) : [])
    .filter((entry) => entry.isFile() && entry.name.endsWith('.md') && !ROADMAP_NON_RECORDS.has(entry.name))
    .sort((left, right) => left.name.localeCompare(right.name))
    .map((entry) => roadmapRecord(root, join(roadmapPath, entry.name), entry.name))

const roadmapAreaEvidence = (
  configuration: KbRoadmapConfiguration,
  records: readonly RoadmapRecord[]
): { areaTitles: Evidence[]; areaDeclarations: Evidence[] } => {
  if (configuration.malformed) {
    const unavailable: Evidence[] = [{ level: 'NOT_APPLICABLE', message: 'Roadmap area configuration is unavailable.' }]
    return { areaTitles: unavailable, areaDeclarations: unavailable }
  }
  const { areas, error } = inspectRoadmapAreas(configuration.roadmap?.areas)
  const areaTitles: Evidence[] = [
    error
      ? { level: 'WARN', message: error, subject: '.ki.toml' }
      : { level: 'PASS', message: 'Roadmap area titles follow ROAD-6.', subject: '.ki.toml' }
  ]
  // Do not turn an invalid title into a cascade of record-identity warnings.
  if (error)
    return {
      areaTitles,
      areaDeclarations: [
        {
          level: 'NOT_APPLICABLE',
          message: 'Correct the roadmap area configuration before checking record declarations.'
        }
      ]
    }
  const repoCode = configuration.repoCode
  if (!isRepositoryCode(repoCode))
    return {
      areaTitles,
      areaDeclarations: [
        {
          level: 'WARN',
          message: 'ki-repo repo_code must be a stable uppercase identifier for roadmap area checks.',
          subject: '.ki.toml'
        }
      ]
    }
  const defects = records.filter(
    (record) => record.id && !matchesRoadmapArea(record.id, record.area, { repoCode, areas })
  )
  return {
    areaTitles,
    areaDeclarations: defects.length
      ? defects.map((record) => ({
          level: 'WARN',
          message:
            'item identifier must use configured repository code, optional configured area code, and zero-padded issue number',
          subject: record.path
        }))
      : [{ level: 'PASS', message: 'Roadmap records use only declared issuing areas.' }]
  }
}

const roadmapIdentityEvidence = (root: string, roadmapPath: string, records: readonly RoadmapRecord[]): Evidence[] => {
  const byId = new Map<string, string[]>()
  for (const record of records) if (record.id) byId.set(record.id, [...(byId.get(record.id) ?? []), record.path])
  if (byId.size === 0) return [{ level: 'NOT_APPLICABLE', message: 'No identified roadmap records are present.' }]
  const duplicates = [...byId.entries()].filter(([, paths]) => paths.length > 1)
  if (duplicates.length === 0)
    return [
      { level: 'PASS', message: 'Every roadmap record identifier is unique.', subject: relative(root, roadmapPath) }
    ]
  return duplicates.flatMap(([id, paths]) =>
    paths.sort().map((path) => ({
      level: 'FAIL' as const,
      message: `Roadmap identifier ${id} is shared by ${paths.length} records: ${paths.join('; ')}.`,
      subject: path
    }))
  )
}

const roadmapFrontmatterEvidence = (
  root: string,
  roadmapPath: string,
  records: readonly RoadmapRecord[]
): Evidence[] => {
  if (records.length === 0) return [{ level: 'NOT_APPLICABLE', message: 'No roadmap records are present.' }]
  const defective = records.filter((record) => record.defect)
  const oversized = records.filter((record) => record.oversized)
  const parked = records.filter((record) => record.parked)
  if (defective.length === 0 && oversized.length === 0 && parked.length === 0)
    return [
      {
        level: 'PASS',
        message: 'Every roadmap record has frontmatter whose id matches its filename identifier.',
        subject: relative(root, roadmapPath)
      }
    ]
  return [
    ...defective.map((record) => ({
      level: 'FAIL' as const,
      message: `Roadmap record ${record.path} ${record.defect}.`,
      subject: record.path
    })),
    // A size xl record is not one record: it is split before Ready.
    ...oversized.map((record) => ({
      level: 'FAIL' as const,
      message: `Roadmap record ${record.path} is ready at size xl; split it before Ready.`,
      subject: record.path
    })),
    ...parked.map((record) => ({
      level: 'FAIL' as const,
      message: `Roadmap record ${record.path} has ${record.parked} parked, which is retired; unpark it: hold it as waiting-for or pre-empted, or move it to now or next.`,
      subject: record.path
    }))
  ]
}

// The KB adapter otherwise skips frontmatter it does not read, so an undefined field such as `owner` would pass
// silently; it warns instead. An open record without the required `size` warns during the roadmap standard's field
// migration window.
const roadmapFieldEvidence = (
  root: string,
  roadmapPath: string,
  records: readonly RoadmapRecord[],
  configuration: KbRoadmapConfiguration
): Evidence[] => {
  const switchValue = configuration.roadmap?.project_required
  const badSwitch: Evidence[] =
    switchValue !== undefined && typeof switchValue !== 'boolean'
      ? [{ level: 'FAIL', message: 'ki-work-roadmap project_required must be true or false.', subject: '.ki.toml' }]
      : []
  if (records.length === 0)
    return [...badSwitch, { level: 'NOT_APPLICABLE', message: 'No roadmap records are present.' }]
  const projectRequired = switchValue === true
  // An unassigned upcoming draft is spared the project warning but still fails once project_required is on.
  const projectless = records.filter((record) => record.projectless && (projectRequired || !record.upcomingDraft))
  const unknown = records.filter((record) => record.unknown?.length)
  const sizeless = records.filter((record) => record.sizeless)
  const unassigned = records.filter((record) => record.unassigned)
  const adoptedOversized = records.filter((record) => record.adoptedOversized)
  const old = records.filter((record) => record.old?.length)
  if (
    old.length === 0 &&
    unknown.length === 0 &&
    sizeless.length === 0 &&
    unassigned.length === 0 &&
    projectless.length === 0 &&
    adoptedOversized.length === 0
  )
    return [
      ...badSwitch,
      {
        level: 'PASS',
        message:
          'Every open roadmap record carries a ki-size, a ki-assignee and a ki-project, and only work-item fields the roadmap adapter defines.',
        subject: relative(root, roadmapPath)
      }
    ]
  return [
    ...badSwitch,
    ...old.map((record) => ({
      level: 'WARN' as const,
      message: `Roadmap record ${record.path}: ${oldFormMessage(record.old ?? [])}.`,
      subject: record.path
    })),
    ...unknown.map((record) => ({
      level: 'WARN' as const,
      message: `Roadmap record ${record.path} has unknown field(s): ${record.unknown?.join(', ')}.`,
      subject: record.path
    })),
    ...sizeless.map((record) => ({
      level: 'WARN' as const,
      message: `Roadmap record ${record.path} has no ki-size; give it s, m, l or xl.`,
      subject: record.path
    })),
    ...unassigned.map((record) => ({
      level: 'WARN' as const,
      message: `Roadmap record ${record.path} has no ki-assignee; name its holder, such as owner or work/<id>.`,
      subject: record.path
    })),
    ...projectless.map((record) => ({
      level: projectRequired ? ('FAIL' as const) : ('WARN' as const),
      message: projectRequired
        ? `Roadmap record ${record.path} has no ki-project; name it, as project_required is on for this base.`
        : `Roadmap record ${record.path} has no ki-project; name it, as a theme alone is tolerated only until the territory's Project rollout is done.`,
      subject: record.path
    })),
    ...adoptedOversized.map((record) => ({
      level: 'WARN' as const,
      message: `Roadmap record ${record.path} is adopted at size xl; split it, as XL work is split before adoption.`,
      subject: record.path
    }))
  ]
}

// Mirrors the roadmap adapter's canonical issue ledger (`issueLedger` in ki-work-roadmap). The ledger holds its
// header and counters only, so any other text fails.
const RESERVATION_ORDER = "Reserve a number by committing this ledger's advance on its own before writing the record."

const canonicalLedger = (allocation: number | ReadonlyMap<string, number>): string => {
  if (typeof allocation === 'number')
    return `---\nlast_id: ${allocation}\n---\n\n# Roadmap issue ledger\n\nThis ledger reserves every repository-scoped roadmap issue number through \`${allocation.toString().padStart(3, '0')}\`. Allocate the next work item as one greater than \`last_id\`; never lower this value or reuse an issued number after a record is pruned. ${RESERVATION_ORDER}\n`
  const areas = [...allocation.entries()].sort(([left], [right]) => left.localeCompare(right))
  const values = areas.map(([area, lastId]) => `${area}: ${lastId}`).join(', ')
  const detail = areas
    .map(([area, lastId]) => `- \`${area}\` reserves through \`${lastId.toString().padStart(3, '0')}\`.`)
    .join('\n')
  return `---\nareas: { ${values} }\n---\n\n# Roadmap issue ledger\n\nThis ledger reserves fixed issuing-area namespaces. Allocate the next work item in its area as one greater than that area's high-water mark; never lower a value or reuse an issued number after a record is pruned. ${RESERVATION_ORDER} Areas are not mutable themes or groups.\n\n${detail}\n`
}

const LEDGER_AREA_ENTRY = new RegExp(`^(${SCOPE_SEGMENT}):\\s*(\\d+)$`)

const ledgerAllocation = (text: string): number | ReadonlyMap<string, number> | undefined => {
  const lastId = /^---\r?\nlast_id:\s*(\d+)\s*\r?\n---\r?\n/.exec(text)
  if (lastId) return Number.parseInt(lastId[1], 10)
  const areas = /^---\r?\nareas:\s*\{\s*(.*?)\s*}\s*\r?\n---\r?\n/.exec(text)
  if (!areas) return undefined
  const allocation = new Map<string, number>()
  for (const entry of areas[1].split(',')) {
    const pair = LEDGER_AREA_ENTRY.exec(entry.trim())
    if (!pair || allocation.has(pair[1])) return undefined
    allocation.set(pair[1], Number.parseInt(pair[2], 10))
  }
  return allocation.size ? allocation : undefined
}

const issueLedgerEvidence = (root: string, roadmapPath: string): Evidence[] => {
  const name = ISSUE_LEDGERS.find((candidate) => existsSync(join(roadmapPath, candidate))) ?? '_ISSUES.md'
  const path = join(roadmapPath, name)
  const subject = relative(root, path)
  if (!existsSync(path)) return [{ level: 'NOT_APPLICABLE', message: 'No issue ledger is present.', subject }]
  if (!regularFile(path)) return [{ level: 'FAIL', message: 'The issue ledger must be a regular file.', subject }]
  const text = readFileSync(path, 'utf8')
  const allocation = ledgerAllocation(text)
  if (allocation === undefined)
    return [
      {
        level: 'FAIL',
        message: 'The issue ledger must open with last_id or an areas map of high-water marks.',
        subject
      }
    ]
  return text === canonicalLedger(allocation)
    ? [{ level: 'PASS', message: 'The issue ledger holds only its header and counters.', subject }]
    : [{ level: 'FAIL', message: 'The issue ledger holds content beyond its canonical header and counters.', subject }]
}

const parseConfiguration = (root: string): KbRoadmapConfiguration => {
  const path = join(root, '.ki.toml')
  if (!regularFile(path)) return { malformed: false }
  try {
    const skills = (Bun.TOML.parse(readFileSync(path, 'utf8')) as Record<string, unknown>).skills as
      | Record<string, Record<string, unknown>>
      | undefined
    return { malformed: false, roadmap: skills?.['ki-work-roadmap'], repoCode: skills?.['ki-repo']?.repo_code }
  } catch {
    return { malformed: true }
  }
}

/** Work in hand has a package, and a pulled record's `work/<id>` names one standing in the Cairn store. */
const pulledEvidence = (
  records: readonly RoadmapRecord[],
  environment: NodeJS.ProcessEnv,
  standard: string,
  format: string
): Finding[] => {
  const store = records.some((record) => record.status === 'in-progress') ? cairnStore(environment) : undefined
  return records.flatMap((record) =>
    record.id
      ? pulledRecordFindings({ id: record.id, status: record.status, assignee: record.assignee }, store).map(
          (finding): Finding => ({
            level: 'WARN',
            area: finding.area,
            msg: finding.msg,
            ref: finding.area === 'ITEM-8' ? standard : format,
            file: record.path
          })
        )
      : []
  )
}

const ideasListEvidence = (root: string, roadmapPath: string): Evidence[] => {
  const path = join(roadmapPath, IDEAS_LIST)
  return regularFile(path) ? [{ level: 'WARN', message: RETIRED_IDEAS_LIST, subject: relative(root, path) }] : []
}

const LEVELS: Readonly<Record<Evidence['level'], Finding['level']>> = {
  FAIL: 'FAIL',
  WARN: 'WARN',
  INFO: 'INFO',
  NOT_APPLICABLE: 'NA',
  PASS: 'PASS'
}

const findingsFor = (code: string, ref: string, evidence: readonly Evidence[]): Finding[] =>
  evidence.map((entry) => ({
    level: LEVELS[entry.level],
    area: code,
    msg: entry.message,
    ref,
    ...(entry.subject ? { file: entry.subject } : {})
  }))

/** The Knowledge Base record checks over `Streams/Roadmap/`, reported under the roadmap codes they share. */
export const inspectKbRoadmap = (
  root: string,
  standard: string,
  format: string,
  environment: NodeJS.ProcessEnv = process.env
): Finding[] => {
  const roadmapPath = join(root, 'Streams', 'Roadmap')
  const records = roadmapRecords(root, roadmapPath)
  const configuration = parseConfiguration(root)
  const { areaTitles, areaDeclarations } = roadmapAreaEvidence(configuration, records)
  return [
    ...findingsFor('ITEM-1', format, roadmapIdentityEvidence(root, roadmapPath, records)),
    ...findingsFor('ITEM-2', format, roadmapFrontmatterEvidence(root, roadmapPath, records)),
    ...findingsFor('ITEM-2', format, roadmapFieldEvidence(root, roadmapPath, records, configuration)),
    ...findingsFor('ROAD-6', standard, [...areaTitles, ...areaDeclarations]),
    ...findingsFor('ROAD-7', standard, issueLedgerEvidence(root, roadmapPath)),
    ...findingsFor('ROAD-1', standard, ideasListEvidence(root, roadmapPath)),
    ...pulledEvidence(records, environment, standard, format)
  ]
}
