/**
 * The `ki-work-package` audit context: every package under `work/<territory>/<work id>/`, sub-packages included, read
 * against the standard's entry file, state, closed list and boundary, and the earlier copies of packages left in the
 * retired working areas. The audit reads; it never authors, moves or deletes a package.
 */
import { existsSync, lstatSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { isHeld, readHeldPaths } from '../../shared/held-paths.ts'
import type {
  AuditOutcome,
  RubricContextOptions,
  RubricPublicationContext,
  RubricSession
} from '../../shared/rubric.ts'
import { workIdentifier } from '../../shared/work-identifiers.ts'
import { idHeld, relevantHeld } from './held.ts'
import { pulledRecordOutcomes } from './pulled-records.ts'
import {
  isRoot,
  isSummit,
  otherTopForm,
  ROOT_FORMS,
  ROOT_IDS,
  SUMMIT_FORMS,
  SUMMIT_SEGMENTS,
  sameWorkId,
  TOP_FORM
} from './top-forms.ts'
import {
  CHANGE_DOCUMENT,
  EARLIER_AREAS,
  ENTRY_FILE,
  type FolderOutcomes,
  folderOutcomes,
  type PackageFolder,
  WORK_DIRECTORY,
  workLayout
} from './work-package-layout.ts'

const WORK_LEVELS: readonly unknown[] = ['root', 'territory', 'regular', 'project']
const WORK_STATES: readonly unknown[] = [
  'with-worker',
  'handoff-to-supervisor',
  'with-supervisor',
  'handoff-to-worker',
  'handoff',
  'finished'
]
/** The retired package-hold state, read and warned on so existing packages can move to the state their work lies in. */
const RETIRED_STATE = 'on-hold'
const KEBAB = '[a-z0-9]+(?:-[a-z0-9]+)*'
/**
 * The kind words an id's second segment carried before ids dropped their kind, read under the role migration file and
 * warned on: a node is `<territory>.<slug>`, its kind its `level`.
 */
const KIND_SEGMENTS: ReadonlySet<string> = new Set(['sop', 'prj', 'reg', 'regular'])
const WORK_ID = new RegExp(`^${KEBAB}(?:\\.${KEBAB})*$`)
/** A package's id: a dotted work id, and `+<slug>` for each strand a sub-package adds. */
const PACKAGE_ID = new RegExp(`^${KEBAB}(?:\\.${KEBAB})*(?:\\+${KEBAB})*$`)
/** The levels whose sub-packages take `level: regular`, the one exception to a parent's level. */
const SUMMIT_LEVELS: readonly unknown[] = ['root', 'territory']
const SLUG = new RegExp(`^${KEBAB}$`)
const HOLDER = new RegExp(
  `^(?:owner|agent|(?:run|person|repo)/[A-Za-z0-9_.-]+|work/${KEBAB}(?:\\.${KEBAB})*(?:\\+${KEBAB})*)$`
)
/** The definition fields of `_index.md`, each required one listed first. */
const DEFINITION_REQUIRED = ['id', 'level', 'description', 'worker', 'supervisor', 'repositories'] as const
const DEFINITION_FIELDS: readonly string[] = [
  ...DEFINITION_REQUIRED,
  'label',
  'project',
  'parent',
  'role',
  'primary-repository',
  'created-at',
  'records',
  'territory-mode'
]
/** The thread capability fields. */
const CAPABILITIES = ['listening', 'syncing'] as const
const CAPABILITY_FIELDS = CAPABILITIES.flatMap((capability) => [`${capability}-enabled`, `${capability}-status`])
const CAPABILITY_STATUSES: readonly unknown[] = ['on', 'off']
/** The state fields that stand beside the definition in `_index.md`. */
const STATE_REQUIRED = ['state', 'since'] as const
const STATE_FIELDS: readonly string[] = [
  ...STATE_REQUIRED,
  'target',
  'hold',
  'blocking',
  'received',
  'beat',
  'mark',
  'method-read',
  'raised',
  'workers',
  ...CAPABILITY_FIELDS
]
const ENTRY_FIELDS: ReadonlySet<string> = new Set([...DEFINITION_FIELDS, ...STATE_FIELDS])
/** The owner's explicitly stored territory kind; no absent value or obsolete alias is accepted. */
const TERRITORY_MODES: readonly unknown[] = ['delivery', 'maintenance', 'unattended']
/**
 * The raised-interrupt field, `raised`: a list of entries, each only a query's tag and the UTC time it was raised, carried
 * by a guardian's package alone for now and absent when nothing is raised.
 */
const RAISED_KEYS: readonly string[] = ['tag', 'since']
const RAISED_ROLE = 'guardian'
const QUERY_TAG = /^[A-Z][A-Z0-9]*(?:-[A-Z0-9]+)*$/
/**
 * Entry fields the work package standard has dropped, tolerated and warned on under the role migration file: `covers`,
 * whose register is now the tree beneath each node, read from `parent`, and `theme`, which stays on records while a
 * Project's theme comes from its Project note.
 */
const ENTRY_RETIRED_FIELDS: ReadonlySet<string> = new Set(['covers', 'theme'])
const ENTRY_REQUIRED: readonly string[] = [...DEFINITION_REQUIRED, ...STATE_REQUIRED]
/** The body of `_index.md`: the id H1, then these sections, with an optional `## Values` after Scope. */
const BODY_BEFORE_VALUES = ['Goals', 'Scope'] as const
const VALUES_HEADING = 'Values'
const BODY_AFTER_VALUES = ['Now', 'Changes'] as const
/**
 * Sections an earlier version of the standard kept in the entry file, `## Held` and, on an apex, `## Focus`: set aside
 * when the outline is read and warned on, never failed, until packages are swept.
 */
const LEFTOVER_HEADINGS = ['Held', 'Focus'] as const
/** Scope's Signposts line, plain or bold; its absence warns. */
const SIGNPOSTS_LINE = /^\s*(?:\*\*)?Signposts:?(?:\*\*)?:?\s/m
/**
 * The role standard, whose Role catalogue table is the one home of each role's tier and glyph. The checker reads it at
 * audit time and holds no copy.
 */
const ROLE_STANDARD = fileURLToPath(new URL('../../../references/standard-roles.md', import.meta.url))
const ROLE_MIGRATION = 'migration-roles.md'
const TIERS: readonly string[] = ['leaders', 'managers', 'makers']
/**
 * The closed keys of a `workers` entry, its binding under the role standard, and the keys the role migration file
 * tolerates; presence, host, rig and last seen, is the roster's, and listening is read from meetings alone. The entry
 * points at its actor by typed id, never a copy of its name, so a leftover `name` or `actor` warns. A vacant seat may
 * name its carrier in `carried_by`, which is acting, not a seat.
 */
const WORKER_FIELDS: ReadonlySet<string> = new Set(['id', 'role', 'tier', 'since', 'status', 'carried_by'])
const WORKER_RETIRED_FIELDS: ReadonlySet<string> = new Set([
  'uri',
  'designation',
  'focus',
  'listening',
  'name',
  'actor'
])
/**
 * An actor's typed id, `actor:<id>`: a name such as `alder`, or for an actor with no name its seat's id,
 * `<package>@<role>` or `<package>+<slug>@<role>` in a sub-package, such as `ki.cairn@information-architect`.
 */
const ACTOR_ID = new RegExp(`^actor:(?:${KEBAB}(?:\\.${KEBAB})*(?:\\+${KEBAB})*@${KEBAB}|[a-z0-9][a-z0-9.-]*)$`)
/** A seat's id in its earlier form, `<work id>+<role>`, read as `<work id>@<role>` and warned on. */
const LEGACY_SEAT_ID = new RegExp(`^actor:${KEBAB}(?:\\.${KEBAB})*\\+${KEBAB}$`)
/** A seat's status; a vacant seat is set up but not yet allocated. */
const WORKER_STATUSES: readonly unknown[] = ['active', 'idle', 'vacant']
/**
 * Old role and tier words read under the role migration file, each warned on; `architect`, split into two makers, is
 * read as the information architect it was defined as, and `illustrator`, renamed, as the graphic designer;
 * `gatekeeper`, renamed, is read as the harbourmaster.
 */
const ROLE_ALIASES: Readonly<Record<string, string>> = {
  assistant: 'harbourmaster',
  keeper: 'warden',
  steward: 'warden',
  architect: 'information-architect',
  illustrator: 'graphic-designer',
  gatekeeper: 'harbourmaster'
}
const TIER_ALIASES: Readonly<Record<string, string>> = { enablers: 'managers', doers: 'makers' }
const REVISION = /^[0-9a-f]{7,40}$/
/** The two limits the standard keeps, warned and never failed. */
const LIMITS = { description: 500, nowLines: 3 } as const
const DATED_LINE = /^\s*(?:[-*]|\d+\.)?\s*(?:\*\*)?\d{4}-\d{2}-\d{2}/gm
const COMMIT_ID = /\b(?=[0-9a-f]*\d)(?=[0-9a-f]*[a-f])[0-9a-f]{7,40}\b/g
// A zero count, such as the "0 FAIL" of a clean audit tally, is a state, not a log of test runs.
const TEST_COUNT = /\b[1-9]\d*\s+(?:tests?|pass(?:ed|es)?|fail(?:ed|s|ures?)?)\b/gi
const UTC_TIMESTAMP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const OPAQUE_SESSION_NAME = /^(?:sess(?:ion)?|conversation)[_-][a-z0-9]{12,}$/i
const FORBIDDEN_KEY = /^(?:claude[_-]|codex[_-])?(?:session|conversation|transcript)(?:[_-](?:id|url|ref))?$/i
const TRANSCRIPT_LINE = /^(?:user|assistant|human|agent):\s+\S/im
const SESSION_CONTINUITY =
  /\b(?:resume|reopen|reattach|reconnect|authenticate|connect)\b[^\n.]{0,60}\b(?:conversation|session)\b/i
/** A vendor's chat host, whose addresses reopen a conversation; repository paths and note titles naming a session do not. */
const VENDOR_CHAT_HOST =
  '(?:claude\\.ai|claude\\.com|chatgpt\\.com|chat\\.openai\\.com|gemini\\.google\\.com|copilot\\.microsoft\\.com|(?:www\\.)?perplexity\\.ai|grok\\.com|chat\\.mistral\\.ai|poe\\.com)'
const SESSION_LOCATOR = new RegExp(
  `https?:\\/\\/${VENDOR_CHAT_HOST}\\/(?:chat|c|share|code|sessions?|conversations?|app|g|search)\\/\\S+|\\b(?:claude|codex)[_-]?(?:session|conversation)[_-]?[a-z0-9-]{8,}\\b`,
  'i'
)

type ParsedRecord = {
  readonly path: string
  /** The front matter, each `ki-` field under its kebab name without the prefix, so the checks below read one name. */
  readonly fields: Readonly<Record<string, unknown>> | null
  /**
   * The fields written in an old form, without the `ki-` prefix or in snake case, each written key by the name it is
   * read as, and warned on.
   */
  readonly oldForms: Readonly<Record<string, string>>
  readonly body: string
}

/** A package read for the audit: its folder and its parsed entry file. */
type Package = { readonly folder: PackageFolder; readonly entry: ParsedRecord }

/**
 * The held scope a family reports: the declared entries the readers touch, and each package left unread because a held
 * path lies inside it. The guarded families report it as held, not evaluated, and never as clean or not applicable.
 */
export type HeldScope = { readonly held: readonly string[] }
export type OutcomeContext = HeldScope & { readonly outcomes: readonly AuditOutcome[] }
export type StructureContext = OutcomeContext & { readonly earlier: readonly AuditOutcome[] }
export type RecordContext = HeldScope & {
  readonly identity: readonly AuditOutcome[]
  readonly schema: readonly AuditOutcome[]
  readonly mode: readonly AuditOutcome[]
}
export type LifecycleContext = HeldScope & {
  readonly mechanical: readonly AuditOutcome[]
  readonly size: readonly AuditOutcome[]
}

export type WorkPackageRubricContext = {
  readonly rubric: RubricPublicationContext
  readonly configuration: OutcomeContext
  readonly structure: StructureContext
  readonly records: RecordContext
  readonly lifecycle: LifecycleContext
  readonly boundary: OutcomeContext
  readonly folder: FolderOutcomes
}

type Evidence = {
  identity: AuditOutcome[]
  schema: AuditOutcome[]
  mode: AuditOutcome[]
  lifecycle: AuditOutcome[]
  size: AuditOutcome[]
  boundary: AuditOutcome[]
}

const table = (value: unknown): Readonly<Record<string, unknown>> | null =>
  value && typeof value === 'object' && !Array.isArray(value) ? (value as Readonly<Record<string, unknown>>) : null

const one = (outcomes: readonly AuditOutcome[], pass: string, absent?: string): readonly AuditOutcome[] => {
  if (absent) return [{ status: 'NOT_APPLICABLE', message: absent }]
  return outcomes.length > 0 ? outcomes : [{ status: 'PASS', message: pass }]
}

/** The prefix every field of the entry file takes, as KI defines them all. */
const KI_PREFIX = 'ki-'

/**
 * The entry file's top-level fields under their kebab names without the `ki-` prefix, and those written in an old form,
 * without the prefix, as `since`, or in snake case after it, as `ki-created_at`, which are read the same while packages
 * are swept; where a field is written both ways, the `ki-` kebab one stands. Keys nested inside a field's value, such as
 * a `ki-hold`'s `set_by`, keep their names and are not read here.
 */
const unprefix = (
  raw: Readonly<Record<string, unknown>> | null
): { fields: Readonly<Record<string, unknown>> | null; oldForms: Readonly<Record<string, string>> } => {
  if (!raw) return { fields: raw, oldForms: {} }
  const fields: Record<string, unknown> = {}
  const oldForms: Record<string, string> = {}
  for (const [key, value] of Object.entries(raw)) {
    const name = (key.startsWith(KI_PREFIX) ? key.slice(KI_PREFIX.length) : key).replaceAll('_', '-')
    if (key === `${KI_PREFIX}${name}`) {
      fields[name] = value
      delete oldForms[name]
    } else if (!(`${KI_PREFIX}${name}` in raw) && !(name in oldForms && oldForms[name]?.startsWith(KI_PREFIX))) {
      fields[name] = value
      oldForms[name] = key
    }
  }
  return { fields, oldForms }
}

const parseRecord = (path: string, root: string): ParsedRecord => {
  const text = readFileSync(path, 'utf8')
  const lines = text.split(/\r?\n/)
  let fields: Readonly<Record<string, unknown>> | null = null
  let oldForms: Readonly<Record<string, string>> = {}
  let body = text
  if (lines[0]?.trim() === '---') {
    const closing = lines.findIndex((line, index) => index > 0 && line.trim() === '---')
    if (closing > 0) {
      try {
        ;({ fields, oldForms } = unprefix(table(Bun.YAML.parse(lines.slice(1, closing).join('\n')))))
      } catch {
        fields = null
      }
      body = lines.slice(closing + 1).join('\n')
    }
  }
  return { path: relative(root, path), fields, oldForms, body }
}

const validTimestamp = (value: unknown): value is string =>
  typeof value === 'string' && UTC_TIMESTAMP.test(value) && !Number.isNaN(Date.parse(value))

const singleLine = (value: unknown): boolean =>
  typeof value === 'string' && value.trim().length > 0 && !/[\r\n]/.test(value)

/** The H1 and H2 headings of a body, in order. */
const outline = (body: string): { level: number; title: string }[] =>
  [...body.matchAll(/^(#{1,2})\s+(.+?)\s*$/gm)].map((match) => ({
    level: match[1]?.length ?? 0,
    title: match[2] ?? ''
  }))

const sameOutline = (body: string, h1: string, h2: readonly string[], ignored: readonly string[] = []): boolean =>
  JSON.stringify(outline(body).filter(({ level, title }) => level !== 2 || !ignored.includes(title))) ===
  JSON.stringify([{ level: 1, title: h1 }, ...h2.map((title) => ({ level: 2, title }))])

/** The content under each H2 heading, keyed by its title. */
const h2Sections = (body: string): Map<string, string> => {
  const sections = new Map<string, string>()
  const matches = [...body.matchAll(/^## (.+?)\s*$/gm)]
  for (const [index, match] of matches.entries()) {
    const start = (match.index ?? 0) + match[0].length
    const end = matches[index + 1]?.index ?? body.length
    sections.set(match[1] ?? '', body.slice(start, end))
  }
  return sections
}

const nonEmptyLines = (text: string): number => text.split(/\r?\n/).filter((line) => line.trim().length > 0).length

/**
 * Session-continuity material a package file must not carry. An entry file's finding fails; a change document's warns,
 * since the heuristic also matches its prose about sessions.
 */
const boundaryOutcomes = (
  record: ParsedRecord,
  fields: Readonly<Record<string, unknown>>,
  level?: 'WARN'
): AuditOutcome[] => {
  const outcomes: AuditOutcome[] = []
  const flag = (message: string): void => {
    outcomes.push({ status: 'VIOLATION', ...(level ? { level } : {}), message, subject: record.path })
  }
  const forbiddenFields = Object.keys(fields).filter((key) => FORBIDDEN_KEY.test(key))
  if (forbiddenFields.length > 0)
    flag(`record carries forbidden session or transcript field(s): ${forbiddenFields.join(', ')}`)
  if (TRANSCRIPT_LINE.test(record.body)) flag('record body appears to contain role-by-role transcript content')
  if (SESSION_CONTINUITY.test(record.body)) flag('record body appears to claim continuity with the originating session')
  if (SESSION_LOCATOR.test(record.body)) flag('record body appears to carry a session or conversation locator')
  return outcomes
}

/** The boundary scan of a package's change documents, `NN-<slug>.change.md` beside its entry file, each warning. */
const changeDocumentBoundary = (folder: PackageFolder, root: string): AuditOutcome[] =>
  readdirSync(folder.path, { withFileTypes: true })
    .filter((entry) => entry.isFile() && !entry.isSymbolicLink() && CHANGE_DOCUMENT.test(entry.name))
    .map((entry) => entry.name)
    .sort()
    .flatMap((name) => {
      const record = parseRecord(join(folder.path, name), root)
      return boundaryOutcomes(record, record.fields ?? {}, 'WARN')
    })

/**
 * A top-level package's place in the tree: the root, the estate package, carries no parent and stands apart from the
 * tree rather than over it, so each territory's apex carries none either; other work names a node of its own
 * territory, a `cairn.*` node the root among them; the tree beneath a node is its register.
 */
const placementFailures = (id: string, fields: Readonly<Record<string, unknown>>): readonly string[] => {
  const segments = id.split('.')
  const territory = segments[0] ?? ''
  const root = isRoot(id)
  const summit = isSummit(id)
  const failures: string[] = []
  if (root ? fields.level !== 'root' : fields.level === 'root')
    failures.push(`level root belongs to the root, ${ROOT_FORMS}, and only to it`)
  if (fields.level === 'territory' && !summit) failures.push(`territory work id must be its apex, ${SUMMIT_FORMS}`)
  if (summit && fields.level !== 'territory')
    failures.push(`a ${SUMMIT_FORMS} id is its territory's top, level territory`)
  const parent = fields.parent
  if (root) {
    if ('parent' in fields) failures.push(`the root, ${ROOT_FORMS}, carries no parent`)
  } else if (summit) {
    if ('parent' in fields)
      failures.push(`a territory's apex carries no parent, standing apart from the root, ${ROOT_FORMS}`)
  } else if (typeof parent !== 'string' || !WORK_ID.test(parent) || parent.split('.')[0] !== territory || parent === id)
    failures.push('parent must name a different node of the same territory')
  return failures
}

/**
 * The id a sub-package once carried, `<parent id>.<slug>`, read as `<parent id>+<slug>` and
 * warned on under the role migration file; undefined at the top.
 */
const legacySubPackageId = (folder: PackageFolder): string | undefined =>
  folder.parent ? `${folder.parent.expectedId}.${folder.name}` : undefined

/**
 * A sub-package's placement: its parent package named as `parent`, and its parent's level, except under the root or a
 * summit, where a sub-package takes `level: regular`.
 */
const subPackageFailures = (
  folder: PackageFolder,
  fields: Readonly<Record<string, unknown>>,
  parentFields: Readonly<Record<string, unknown>> | null | undefined
): readonly string[] => {
  const failures: string[] = []
  const parentId = folder.parent?.expectedId
  const named = typeof fields.parent === 'string' ? fields.parent : undefined
  const names = (id: unknown): boolean => typeof id === 'string' && named !== undefined && sameWorkId(named, id)
  if (!names(parentId) && !names(parentFields?.id))
    failures.push(`parent must name the sub-package's parent package, ${parentId}`)
  if (parentFields && SUMMIT_LEVELS.includes(parentFields.level)) {
    if (fields.level !== 'regular')
      failures.push(`a sub-package of the root or an apex takes level regular, not its parent's`)
  } else if (parentFields && fields.level !== parentFields.level)
    failures.push(`a sub-package's level is its parent's, ${String(parentFields.level)}`)
  return failures
}

/** A full record id, as `KI-HARNESS-GOV-152`, found by its prefix through the ki registry. */
const RECORD_ID = workIdentifier()

/** The definition fields: level, label, project, placement, holders, created-at, repositories and records. */
const definitionChecks = (
  item: Package,
  fields: Readonly<Record<string, unknown>>,
  parentFields: Readonly<Record<string, unknown>> | null | undefined,
  evidence: Evidence
): void => {
  const { folder, entry } = item
  const fail = (list: AuditOutcome[], message: string): void => {
    list.push({ status: 'VIOLATION', message, subject: entry.path })
  }
  if (
    !(folder.parent ? PACKAGE_ID : WORK_ID).test(folder.expectedId) ||
    UUID.test(folder.name) ||
    OPAQUE_SESSION_NAME.test(folder.name)
  )
    fail(evidence.identity, 'a package folder is named by a dotted id of lower-case kebab segments')
  if (fields.id !== folder.expectedId) {
    if (folder.parent && fields.id === legacySubPackageId(folder))
      evidence.identity.push(
        warning(entry, `sub-package id ${String(fields.id)} is read as ${folder.expectedId}, <parent id>+<slug>`)
      )
    else
      fail(
        evidence.identity,
        folder.parent
          ? `id must be ${folder.expectedId}, the parent's id, + and the sub-package's folder name`
          : 'id must exactly match the package folder name'
      )
  }
  const kind = folder.expectedId.split('.')[1]
  if (!folder.parent && kind !== undefined && KIND_SEGMENTS.has(kind))
    evidence.identity.push(
      warning(
        entry,
        `id ${folder.expectedId} carries the kind ${kind}, which ids no longer name: a node is <territory>.<slug>, its kind its level`
      )
    )
  if (!folder.parent && folder.expectedId.split('.')[0] !== folder.territory)
    fail(
      evidence.identity,
      `a package stands in the territory folder of its id's first segment, not ${folder.territory}`
    )
  if (!WORK_LEVELS.includes(fields.level)) fail(evidence.schema, 'level must be root, territory, regular or project')
  if ('label' in fields && !singleLine(fields.label))
    fail(evidence.schema, 'label must be a non-empty single-line string')
  if (fields.level === 'project' ? !SLUG.test(String(fields.project ?? '')) : 'project' in fields)
    fail(evidence.schema, 'project names the Project slug at project level and is absent otherwise')
  const placement = folder.parent
    ? subPackageFailures(folder, fields, parentFields)
    : placementFailures(String(fields.id ?? ''), fields)
  for (const message of placement) fail(evidence.schema, message)
  for (const field of ['worker', 'supervisor'] as const)
    if (!HOLDER.test(String(fields[field] ?? '')))
      fail(evidence.schema, `${field} must be a holder: owner, agent, run/, work/, person/ or repo/`)
  if ('created-at' in fields && fields['created-at'] !== null && !validTimestamp(fields['created-at']))
    fail(evidence.schema, 'created-at must be a UTC RFC 3339 timestamp or null')
  if (
    'repositories' in fields &&
    (!Array.isArray(fields.repositories) || fields.repositories.some((name) => !singleLine(name)))
  )
    fail(evidence.schema, 'repositories must be a list of repository names, empty where the package works in none')
  const listed = Array.isArray(fields.repositories) ? fields.repositories : []
  const primary = fields['primary-repository']
  if (listed.length > 0 && primary === undefined)
    fail(evidence.schema, 'missing: ki-primary-repository, required whenever ki-repositories is not empty')
  else if (primary !== undefined && (!singleLine(primary) || !listed.includes(primary)))
    fail(evidence.schema, 'primary-repository must be one entry of repositories, the package main repository')
  if (
    'records' in fields &&
    (!Array.isArray(fields.records) || fields.records.some((id) => typeof id !== 'string' || !RECORD_ID.test(id)))
  )
    fail(evidence.schema, 'records must be a list of full record ids, as KI-HARNESS-GOV-152')
}

/** The state fields: state, target, the retired hold, blocking, the move times, method-read and raised. */
const stateChecks = (record: ParsedRecord, fields: Readonly<Record<string, unknown>>, evidence: Evidence): void => {
  const fail = (message: string): void => {
    evidence.schema.push({ status: 'VIOLATION', message, subject: record.path })
  }
  if (fields.state === RETIRED_STATE)
    evidence.schema.push({
      status: 'VIOLATION',
      level: 'WARN',
      message: `state ${RETIRED_STATE} is retired, as nothing is set aside: move the package to the state its work lies in, each open change staying open and saying what it waits on`,
      subject: record.path
    })
  else if (!WORK_STATES.includes(fields.state)) fail(`state must be one of ${WORK_STATES.join(', ')}`)
  if (fields.state === 'handoff' ? !HOLDER.test(String(fields.target ?? '')) : 'target' in fields)
    fail('target names a holder in handoff and is absent otherwise')
  if ('hold' in fields)
    evidence.schema.push({
      status: 'VIOLATION',
      level: 'WARN',
      message:
        'hold is retired along with the on-hold state: remove it, the release condition living in the open change that waits',
      subject: record.path
    })
  if (
    'blocking' in fields &&
    (typeof fields.blocking !== 'boolean' || (fields.blocking && fields.state !== 'handoff-to-supervisor'))
  )
    fail('blocking is a boolean, true only in handoff-to-supervisor')
  if (!validTimestamp(fields.since)) fail('since must be a UTC RFC 3339 timestamp')
  for (const field of ['received', 'beat', 'mark'] as const)
    if (field in fields && fields[field] !== null && !validTimestamp(fields[field]))
      fail(`${field} must be a UTC RFC 3339 timestamp or null`)
  if (
    'method-read' in fields &&
    fields['method-read'] !== null &&
    (typeof fields['method-read'] !== 'string' || !REVISION.test(fields['method-read']))
  )
    fail('method-read must be a short backpack revision or null')
  if ('raised' in fields) {
    const raised = fields.raised
    if (
      !Array.isArray(raised) ||
      raised.length === 0 ||
      raised.some((entry) => {
        const raise = table(entry)
        return (
          !raise ||
          Object.keys(raise).some((key) => !RAISED_KEYS.includes(key)) ||
          typeof raise.tag !== 'string' ||
          !QUERY_TAG.test(raise.tag) ||
          !validTimestamp(raise.since)
        )
      })
    )
      fail('raised is a list of entries, each only a query tag and its UTC since, and is absent when nothing is raised')
    if (fields.role !== RAISED_ROLE) fail(`raised is carried only by a ${RAISED_ROLE}'s package`)
  }
}

/**
 * Every territory apex explicitly stores its kind. Missing, obsolete and misplaced values fail; none is defaulted.
 */
const territoryModeChecks = (item: Package, fields: Readonly<Record<string, unknown>>, evidence: Evidence): void => {
  const summit = !item.folder.parent && isSummit(item.folder.expectedId)
  const present = 'territory-mode' in fields
  const fail = (message: string): void => {
    evidence.mode.push({ status: 'VIOLATION', level: 'FAIL', message, subject: item.entry.path })
  }
  if (!summit) {
    if (present) fail(`territory-mode stands only on a territory's apex, ${SUMMIT_FORMS}`)
    return
  }
  if (!present) fail('territory-mode is required on every territory apex; no kind is assumed')
  else if (!TERRITORY_MODES.includes(fields['territory-mode']))
    fail('territory-mode must be delivery, maintenance or unattended; no other value is accepted')
}

/**
 * The thread capability fields, whose meaning `ki-coordination` owns: each `-enabled` a boolean, absent reading false;
 * each `-status` `on` or `off`, required while its capability is enabled, optional otherwise and `on` only while it is
 * enabled; and a syncing thread is always a listening thread.
 */
const capabilityChecks = (
  record: ParsedRecord,
  fields: Readonly<Record<string, unknown>>,
  evidence: Evidence
): void => {
  const fail = (message: string): void => {
    evidence.schema.push({ status: 'VIOLATION', message, subject: record.path })
  }
  for (const capability of CAPABILITIES) {
    const enabled = fields[`${capability}-enabled`]
    const status = `${capability}-status`
    if (`${capability}-enabled` in fields && typeof enabled !== 'boolean')
      fail(`${capability}-enabled must be true or false`)
    if (status in fields ? !CAPABILITY_STATUSES.includes(fields[status]) : enabled === true)
      fail(`${status} is on or off, and required while ${capability}-enabled is true`)
    else if (fields[status] === 'on' && enabled !== true)
      fail(`${status} is on only while ${capability}-enabled is true`)
  }
  if (fields['syncing-enabled'] === true && fields['listening-enabled'] !== true)
    fail('syncing-enabled true requires listening-enabled true: a syncing thread is always a listening thread')
}

export type CatalogueRole = { readonly tier: string; readonly rank: number; readonly glyph: string }

/**
 * The Role catalogue table of the role standard: each role's tier, rank and glyph, by role name, in the table's order,
 * tier by tier and by rank within each tier, highest first, the tier's default role lowest. Columns are found by their
 * header, so the table may gain columns without moving these.
 */
export const roleCatalogue = (standard = readFileSync(ROLE_STANDARD, 'utf8')): ReadonlyMap<string, CatalogueRole> => {
  const section = standard.split(/^#{2,3} (?:[\d.]+ )?Role catalogue$/m)[1]?.split(/^#{2,3} /m)[0] ?? ''
  const roles = new Map<string, CatalogueRole>()
  let columns: readonly string[] = []
  for (const line of section.split(/\r?\n/)) {
    const cells = line
      .split('|')
      .slice(1, -1)
      .map((cell) => cell.trim())
    if (cells[0] === 'Role') {
      columns = cells.map((cell) => cell.toLowerCase())
      continue
    }
    const cell = (name: string): string => cells[columns.indexOf(name)] ?? ''
    const [role, tier, glyph, rank] = [cell('role'), cell('tier'), cell('glyph'), Number(cell('rank'))]
    if (
      /^[a-z]+(?:-[a-z]+)*$/.test(role) &&
      TIERS.includes(tier) &&
      glyph.length > 0 &&
      Number.isInteger(rank) &&
      rank > 0
    )
      roles.set(role, { tier, rank, glyph })
  }
  return roles
}

const warning = (record: ParsedRecord, message: string): AuditOutcome => ({
  status: 'VIOLATION',
  level: 'WARN',
  message: `tolerance: ${message}, under ${ROLE_MIGRATION}`,
  subject: record.path
})

/** A `role` value against the catalogue: a catalogue role passes, an old word warns, anything else fails. */
const roleOutcome = (
  record: ParsedRecord,
  value: unknown,
  where: string,
  catalogue: ReadonlyMap<string, CatalogueRole>
): AuditOutcome | undefined => {
  if (typeof value === 'string' && catalogue.has(value)) return undefined
  if (typeof value === 'string' && ROLE_ALIASES[value])
    return warning(record, `${where} role ${value} is read as ${ROLE_ALIASES[value]}`)
  return {
    status: 'VIOLATION',
    message: `${where} role must be one catalogue role: ${[...catalogue.keys()].join(', ')}`,
    subject: record.path
  }
}

/**
 * `workers` under the role standard: a list of live seats, each one catalogue role with its catalogue tier and at most
 * the actor's id, since and status, and on a vacant seat its carrier's typed id in `carried_by`, warned on elsewhere or
 * when it is not `actor:<id>`. The retired entry keys, focus, listening and name among them, warn.
 */
const workersChecks = (
  record: ParsedRecord,
  fields: Readonly<Record<string, unknown>>,
  evidence: Evidence,
  catalogue: ReadonlyMap<string, CatalogueRole>,
  actors: ReadonlySet<string> | undefined
): void => {
  const fail = (message: string): void => {
    evidence.schema.push({ status: 'VIOLATION', message, subject: record.path })
  }
  const warn = (message: string): void => {
    evidence.schema.push(warning(record, message))
  }
  if (!('workers' in fields) || fields.workers === null) return
  if (!Array.isArray(fields.workers)) {
    fail('workers must be a list of seats, each a mapping with role and tier')
    return
  }
  fields.workers.forEach((value, index) => {
    const entry = table(value)
    const at = `workers[${index}]`
    if (!entry) {
      fail(`${at} must be a mapping with role and tier`)
      return
    }
    const unknown = Object.keys(entry).filter((key) => !WORKER_FIELDS.has(key) && !WORKER_RETIRED_FIELDS.has(key))
    if (unknown.length > 0)
      fail(`${at} carries field(s) outside id, role, tier, since, status and carried_by: ${unknown.join(', ')}`)
    const retired = Object.keys(entry).filter((key) => WORKER_RETIRED_FIELDS.has(key))
    if (retired.length > 0) warn(`${at} carries ${retired.join(', ')}, which the role standard drops`)
    const roleResult = roleOutcome(record, entry.role, at, catalogue)
    if (roleResult) evidence.schema.push(roleResult)
    const role = typeof entry.role === 'string' ? (ROLE_ALIASES[entry.role] ?? entry.role) : undefined
    const expected = role ? catalogue.get(role)?.tier : undefined
    const tier = typeof entry.tier === 'string' ? entry.tier : undefined
    if (tier && TIER_ALIASES[tier]) warn(`${at} tier ${tier} is read as ${TIER_ALIASES[tier]}`)
    const resolved = tier ? (TIER_ALIASES[tier] ?? tier) : undefined
    if (!resolved || !TIERS.includes(resolved)) fail(`${at} tier must be one of ${TIERS.join(', ')}`)
    else if (expected && resolved !== expected) fail(`${at} tier must be ${expected}, the catalogue tier of ${role}`)
    if ('since' in entry && !validTimestamp(entry.since)) fail(`${at} since must be a UTC RFC 3339 timestamp`)
    if ('status' in entry && !WORKER_STATUSES.includes(entry.status))
      fail(`${at} status must be active, idle or vacant`)
    if (entry.status === 'vacant' && ('id' in entry || 'since' in entry))
      fail(`${at} is a vacant seat and carries no id or since`)
    if ('id' in entry && typeof entry.id === 'string' && LEGACY_SEAT_ID.test(entry.id))
      warn(`${at} id ${entry.id} is a seat's id in the earlier <work id>+<role> form, read as <package>@<role>`)
    else if ('id' in entry && (typeof entry.id !== 'string' || !ACTOR_ID.test(entry.id)))
      fail(`${at} id must be the actor's typed id, actor:<id>`)
    if ('carried_by' in entry) {
      const carrier = (message: string): void => {
        evidence.schema.push({ status: 'VIOLATION', level: 'WARN', message, subject: record.path })
      }
      if (entry.status !== 'vacant')
        carrier(`${at} carries carried_by, which only a vacant seat may carry; a filled seat's id names its actor`)
      if (typeof entry.carried_by !== 'string' || !ACTOR_ID.test(entry.carried_by))
        carrier(`${at} carried_by must be the carrying actor's typed id, actor:<id>`)
      else if (actors && !actors.has(entry.carried_by.slice('actor:'.length)))
        carrier(`${at} carried_by names ${entry.carried_by}, an actor the roster does not know, roster/actors/<id>/`)
    }
  })
}

/** Bulk history in the state's Now: dated log lines, runs of commit identifiers or test counts. */
const historyOutcome = (record: ParsedRecord, state: string): AuditOutcome | undefined => {
  const dated = state.match(DATED_LINE)?.length ?? 0
  const commits = state.match(COMMIT_ID)?.length ?? 0
  const counts = state.match(TEST_COUNT)?.length ?? 0
  if (dated < 3 && commits < 3 && counts < 2) return undefined
  return {
    status: 'VIOLATION',
    message:
      'Now appears to carry history (dated log lines, commit identifiers or test counts); the Git log and the commit hold it, so link one rather than copy it',
    subject: record.path
  }
}

/** One package's entry file: its closed fields, the definition and the state, its body and its boundary. */
const packageEvidence = (
  item: Package,
  parentFields: Readonly<Record<string, unknown>> | null | undefined,
  catalogue: ReadonlyMap<string, CatalogueRole>,
  evidence: Evidence,
  actors: ReadonlySet<string> | undefined
): void => {
  const { folder, entry } = item
  const fields = entry.fields
  const fail = (message: string): void => {
    evidence.schema.push({ status: 'VIOLATION', message, subject: entry.path })
  }
  const warn = (message: string): void => {
    evidence.size.push({ status: 'VIOLATION', message, subject: entry.path })
  }
  if (!fields) {
    fail(`${ENTRY_FILE} front matter must be a valid YAML mapping`)
    return
  }
  const keys = Object.keys(fields)
  const written = (field: string) => entry.oldForms[field] ?? `${KI_PREFIX}${field}`
  const missing = ENTRY_REQUIRED.filter((field) => !keys.includes(field))
  const unknown = keys.filter((field) => !ENTRY_FIELDS.has(field) && !ENTRY_RETIRED_FIELDS.has(field))
  if (missing.length > 0 || unknown.length > 0)
    fail(
      `${ENTRY_FILE} front matter must use only its closed field set${missing.length > 0 ? `; missing: ${missing.map((field) => `${KI_PREFIX}${field}`).join(', ')}` : ''}${unknown.length > 0 ? `; outside it: ${unknown.map(written).join(', ')}` : ''}`
    )
  const old = Object.keys(entry.oldForms).filter((field) => ENTRY_FIELDS.has(field) || ENTRY_RETIRED_FIELDS.has(field))
  if (old.length > 0)
    evidence.schema.push({
      status: 'VIOLATION',
      level: 'WARN',
      message: `tolerance: ${ENTRY_FILE} writes ${old.map(written).join(', ')} outside the \`${KI_PREFIX}\` kebab form, read as ${old.map((field) => `${KI_PREFIX}${field}`).join(', ')} until packages are swept`,
      subject: entry.path
    })
  const retired = keys.filter((field) => ENTRY_RETIRED_FIELDS.has(field))
  if (retired.length > 0)
    evidence.schema.push(
      warning(entry, `${ENTRY_FILE} carries ${retired.join(', ')}, which the work package standard drops`)
    )
  const legacy = legacySubPackageId(folder)
  const h1 = legacy !== undefined && fields.id === legacy ? legacy : folder.expectedId
  const sections = h2Sections(entry.body)
  const leftovers = LEFTOVER_HEADINGS.filter((heading) => sections.has(heading))
  const optionals: readonly (readonly string[])[] = [[], [VALUES_HEADING]]
  const middle = optionals.find((optional) =>
    sameOutline(entry.body, h1, [...BODY_BEFORE_VALUES, ...optional, ...BODY_AFTER_VALUES], leftovers)
  )
  if (!middle)
    fail(`${ENTRY_FILE} headings must be the id H1 "# ${h1}", then Goals, Scope, an optional Values, Now and Changes`)
  if (leftovers.length > 0)
    evidence.schema.push({
      status: 'VIOLATION',
      level: 'WARN',
      message: `tolerance: ${ENTRY_FILE} keeps ${leftovers.map((heading) => `a \`## ${heading}\` section`).join(' and ')} from an earlier version of the standard, which has neither: what waits is a clause on its step in a change document, or a roadmap item, and a focus goes to the store's focus file; until packages are swept this warns, never fails`,
      subject: entry.path
    })
  for (const heading of [...BODY_BEFORE_VALUES, ...BODY_AFTER_VALUES])
    if (sections.has(heading) && (sections.get(heading)?.trim().length ?? 0) === 0)
      fail(`${heading} must say something, if only None`)
  const scope = sections.get('Scope')
  if (scope !== undefined && scope.trim().length > 0 && !SIGNPOSTS_LINE.test(scope))
    evidence.schema.push({
      status: 'VIOLATION',
      level: 'WARN',
      message: `tolerance: ${ENTRY_FILE}'s Scope names no Signposts; write "Signposts: the standard's defaults." where the package adds none`,
      subject: entry.path
    })
  const values = sections.get(VALUES_HEADING)
  if (values !== undefined && nonEmptyLines(values) !== 1)
    fail('Values is one line, linking the shared values and adding any of the work its own')
  if (typeof fields.description !== 'string' || fields.description.trim().length === 0)
    fail('description must be a non-empty routing description')
  else if (fields.description.trim().length > LIMITS.description)
    warn(`description runs past ${LIMITS.description} characters`)
  if (nonEmptyLines(sections.get('Now') ?? '') > LIMITS.nowLines) warn(`Now runs past ${LIMITS.nowLines} lines`)
  const history = historyOutcome(entry, sections.get('Now') ?? '')
  if (history) evidence.size.push(history)

  definitionChecks(item, fields, parentFields, evidence)
  if (!('role' in fields)) evidence.schema.push(warning(entry, `${ENTRY_FILE} names no role from the role catalogue`))
  else {
    const outcome = roleOutcome(entry, fields.role, ENTRY_FILE, catalogue)
    if (outcome) evidence.schema.push(outcome)
  }
  stateChecks(entry, fields, evidence)
  territoryModeChecks(item, fields, evidence)
  capabilityChecks(entry, fields, evidence)
  workersChecks(entry, fields, evidence, catalogue, actors)
  if (
    validTimestamp(fields['created-at']) &&
    validTimestamp(fields.since) &&
    Date.parse(fields['created-at']) > Date.parse(fields.since)
  )
    evidence.lifecycle.push({
      status: 'VIOLATION',
      message: 'created-at must not be later than since',
      subject: entry.path
    })
  evidence.boundary.push(...boundaryOutcomes(entry, fields))
}

/** The top-level packages' tree: each parent resolves and no parent chain loops; the tree is the register. */
const relationshipEvidence = (
  packages: readonly Package[],
  evidence: Evidence,
  unread: (id: string) => boolean = () => false
): void => {
  const top = packages.filter((item) => !item.folder.parent && item.entry.fields)
  const id = (item: Package): string => item.folder.expectedId
  const byId = new Map<string, Package>()
  const fail = (item: Package, message: string): void => {
    evidence.schema.push({ status: 'VIOLATION', message, subject: item.entry.path })
  }
  for (const item of top) {
    const existing = byId.get(id(item))
    if (existing) fail(item, `ambiguous work home ${id(item)}: ${id(existing)} and ${id(item)}`)
    else byId.set(id(item), item)
  }
  // One package in both forms, `<x>.summit` beside `<x>.apex`, is one work home written twice: the store keeps one, and
  // the summit form is named, as the one a session on an old path would have written. A territory's top or the root in
  // both forms fails, as its apex form already failed before apex was read; a deeper id, as `personal.rig.summit`
  // beside `personal.rig.apex`, passed before, so it warns.
  for (const item of top) {
    const twin = otherTopForm(id(item))
    if (!twin || TOP_FORM.exec(id(item))?.[2] !== 'summit' || !byId.has(twin)) continue
    const message = `ambiguous work home ${id(item)}: ${id(item)} and ${twin}, one package in both forms`
    if (isRoot(id(item)) || isSummit(id(item))) fail(item, message)
    else evidence.schema.push({ status: 'VIOLATION', level: 'WARN', message, subject: item.entry.path })
  }
  /** A package by its id, or by the id's other top form, `<x>.summit` for `<x>.apex` and back. */
  const lookup = (key: string): Package | undefined => {
    const twin = otherTopForm(key)
    return byId.get(key) ?? (twin ? byId.get(twin) : undefined)
  }
  const parentOf = (item: Package): Package | undefined => {
    const parent = item.entry.fields?.parent
    return typeof parent === 'string' ? lookup(parent) : undefined
  }
  for (const item of top) {
    const fields = item.entry.fields
    if (!fields) continue
    const territory = id(item).split('.')[0] ?? ''
    const summit = SUMMIT_SEGMENTS.map((segment) => byId.get(`${territory}.${segment}`)).find(Boolean)
    const parent = parentOf(item)
    const anchor = fields.level === 'territory' ? ROOT_IDS.map((root) => byId.get(root)).find(Boolean) : summit
    // A parent that is held, or has something held in it, was never read, so it is not missing.
    if (anchor && typeof fields.parent === 'string' && !parent && !unread(fields.parent))
      fail(item, 'parent does not resolve to a package in the store')
    const seen = new Set<Package>([item])
    for (let next = parent; next; next = parentOf(next)) {
      if (next === item) {
        fail(item, 'the parent chain loops back to this package')
        break
      }
      if (seen.has(next)) break
      seen.add(next)
    }
  }
  oneSeatEvidence(packages, evidence)
}

/**
 * An actor holds exactly one seat, and so one title, across the store's packages:
 * a package a node carries is an acting place, written as a vacant seat under its `ki-parent`, never a second seat.
 * Warned on under the role migration file while live packages are brought into line.
 */
const oneSeatEvidence = (packages: readonly Package[], evidence: Evidence): void => {
  const seats = new Map<string, Package[]>()
  for (const item of packages) {
    const workers = item.entry.fields?.workers
    if (!Array.isArray(workers)) continue
    for (const value of workers) {
      const actor = table(value)?.id
      if (typeof actor !== 'string' || !ACTOR_ID.test(actor)) continue
      seats.set(actor, [...(seats.get(actor) ?? []), item])
    }
  }
  for (const [actor, held] of seats) {
    if (held.length < 2) continue
    const where = held.map((item) => item.folder.expectedId).join(', ')
    for (const item of held)
      evidence.schema.push(
        warning(
          item.entry,
          `${actor} holds ${held.length} seats, at ${where}; an actor holds one seat, and a package another node carries keeps its ki-workers empty or its seat vacant, its ki-parent naming the carrier, or its vacant seat's carried_by naming the carrier where it is not the nearest filled seat above`
        )
      )
  }
}

/**
 * The actors the roster knows, by the folder names under `roster/actors/`, read only where the audit runs in the Cairn
 * store, which keeps the roster; elsewhere undefined, and no carrier is checked against it.
 */
const rosterActors = (root: string, held: readonly string[]): ReadonlySet<string> | undefined => {
  if (isHeld(held, 'roster/actors')) return undefined
  const path = join(root, 'roster', 'actors')
  if (!existsSync(path) || !lstatSync(path).isDirectory()) return undefined
  return new Set(
    readdirSync(path, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'))
      .map((entry) => entry.name)
  )
}

/** Each earlier copy of packages left in a retired working area, listed for its owner and never deleted by the audit. */
const earlierCopies = (root: string, held: readonly string[]): AuditOutcome[] =>
  EARLIER_AREAS.filter((area) => !isHeld(held, `+/${area}`) && existsSync(join(root, '+', area))).map((area) => ({
    status: 'VIOLATION',
    message: `+/${area}/ is a retired working area: each live package in it moves to work/<territory>/<id>/ in the Cairn store, and the earlier copy is removed only on its owner's word`,
    subject: `+/${area}`
  }))

export const createWorkPackageSession = ({
  repository,
  configuration,
  publication
}: RubricContextOptions): RubricSession<WorkPackageRubricContext> => {
  const root = resolve(repository)
  // The host resolves declaration presence before passing this selected capability table.
  const declared = Boolean(configuration)
  const declaredHeld = declared ? readHeldPaths(root) : []
  const layout = declared ? workLayout(root, declaredHeld) : undefined
  const held = [
    ...new Set([...relevantHeld(declaredHeld), ...(layout?.skipped.map((path) => path.toLowerCase()) ?? [])])
  ]
  const absent = !declared
    ? 'ki-work-package is not declared, so `work/` is not read.'
    : layout
      ? undefined
      : 'No `work/` folder is present.'
  const packages: Package[] = (layout?.packages ?? []).map((folder) => ({
    folder,
    entry: parseRecord(join(folder.path, ENTRY_FILE), root)
  }))
  const byFolder = new Map(packages.map((item) => [item.folder, item]))
  const catalogue = roleCatalogue()
  const actors = declared ? rosterActors(root, declaredHeld) : undefined
  const evidence: Evidence = { identity: [], schema: [], mode: [], lifecycle: [], size: [], boundary: [] }
  for (const item of packages) {
    const parent = item.folder.parent ? byFolder.get(item.folder.parent) : undefined
    packageEvidence(item, parent?.entry.fields, catalogue, evidence, actors)
    evidence.boundary.push(...changeDocumentBoundary(item.folder, root))
  }
  relationshipEvidence(
    packages,
    evidence,
    (id) => idHeld(declaredHeld, id) || (layout?.skipped ?? []).some((path) => idHeld([path.toLowerCase()], id))
  )
  evidence.schema.push(
    ...pulledRecordOutcomes(
      packages.map((item) => ({
        id: item.folder.expectedId,
        path: item.entry.path,
        records: Array.isArray(item.entry.fields?.records)
          ? item.entry.fields.records.filter((id): id is string => typeof id === 'string' && RECORD_ID.test(id))
          : []
      }))
    )
  )

  const configOutcomes: AuditOutcome[] = Object.keys(configuration ?? {}).map((key) => ({
    status: 'VIOLATION' as const,
    level: 'WARN' as const,
    message: `unrecognised ki-work-package configuration key ${key}`,
    subject: '.ki.toml'
  }))
  const notRead = absent ? { status: 'NOT_APPLICABLE' as const, message: absent } : undefined
  const context: WorkPackageRubricContext = {
    rubric: { publication },
    configuration: {
      held,
      outcomes: one(
        configOutcomes,
        declared
          ? 'The ki-work-package declaration is an empty capability marker.'
          : 'No ki-work-package declaration is active.'
      )
    },
    structure: {
      held,
      outcomes: one(
        layout?.violations ?? [],
        '`work/` holds only territory folders, each holding only packages with their entry file.',
        absent
      ),
      earlier: one(
        declared ? earlierCopies(root, declaredHeld) : [],
        'No earlier copy of a package is left in a retired working area.',
        declared ? undefined : absent
      )
    },
    records: {
      held,
      identity: one(evidence.identity, 'Every package and sub-package has one consistent identity.', absent),
      schema: one(evidence.schema, "Every package's entry file uses its closed schema.", absent),
      mode: one(
        evidence.mode,
        'Every territory apex stores delivery, maintenance or unattended, and no other package carries the field.',
        absent
      )
    },
    lifecycle: {
      held,
      mechanical: one(evidence.lifecycle, 'Every package keeps its timestamps in order.', absent),
      size: one(evidence.size, 'Every package keeps within its limits and carries no history.', absent)
    },
    folder: notRead
      ? {
          closed: [notRead],
          finished: [notRead],
          changes: [notRead],
          tidy: [notRead],
          current: [notRead],
          clauses: [notRead],
          aside: [notRead],
          parked: [notRead],
          dated: [notRead],
          supervisor: [notRead],
          held
        }
      : { ...folderOutcomes(root, declaredHeld, layout), held },
    boundary: {
      held,
      outcomes: one(
        evidence.boundary,
        'No mechanically recognisable transcript or session-continuity dependency is present.',
        absent
      )
    }
  }

  return {
    subjects: [
      {
        subject: WORK_DIRECTORY,
        families: ['RUBRIC', 'CONFIG', 'STRUCTURE', 'RECORD', 'LIFECYCLE', 'FOLDER', 'BOUNDARY'],
        context: () => context
      }
    ],
    proposal: () => ({ writes: [] })
  }
}
