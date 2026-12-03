/**
 * The `[skills.ki-calendars]` declaration: the one place a repository says where its dates live, which calendar
 * sets it keeps, who each set is for, and where each hand-off file goes. Only the declaration's own shape is checked
 * here; every rule about a dated entry itself is Stoa's, applied by the consuming site's `validateSet`.
 */

import { posix } from 'node:path'

export type Audience = 'public' | 'private'
export type Visibility = 'public' | 'private'
export type Availability = 'busy' | 'free'

/** One calendar set: a Stoa calendar's own words, its audience, and the source its entries come from. */
export type SetDeclaration = {
  readonly id: string
  readonly title: string
  readonly description: string
  readonly code: string
  readonly colour: number
  readonly availability: Availability
  readonly audience: Audience
  readonly group?: string
  readonly source: string
}

/** One dated frontmatter field: which field, its logical milestone key, and the Stoa kind and status it carries. */
export type FieldMap = {
  readonly field: string
  readonly key: string
  readonly kind: string
  readonly status: string
  /** Words added to the note's title for this date, as `due` might add "due". */
  readonly label?: string
}

export type RegistrySource = {
  readonly id: string
  readonly shape: 'registry'
  /** A JSON5 file mapping each set id it serves to that set's entries. */
  readonly path: string
}

export type FrontmatterSource = {
  readonly id: string
  readonly shape: 'frontmatter'
  /** A folder of Markdown notes, read recursively. */
  readonly path: string
  /** The frontmatter field holding each note's permanent item id. */
  readonly idField: string
  /** The frontmatter field holding each note's title; the file name without `.md` when absent. */
  readonly titleField: string
  readonly fields: readonly FieldMap[]
}

export type SourceDeclaration = RegistrySource | FrontmatterSource

/** One place a hand-off file is written, how visible that place is, which sets it carries, and which fields. */
export type TargetDeclaration = {
  readonly id: string
  readonly visibility: Visibility
  readonly output: string
  readonly sets: readonly string[]
  readonly fields: readonly string[]
}

export type Declaration = {
  readonly timeZone: string
  /** Declared for Stoa to read once its fixed UID domain lands; this skill neither emits nor enforces it. */
  readonly uidDomain?: string
  readonly sets: readonly SetDeclaration[]
  readonly sources: readonly SourceDeclaration[]
  readonly targets: readonly TargetDeclaration[]
}

/** The entry fields every hand-off carries, whatever its target allows. */
export const REQUIRED_FIELDS = ['id', 'title', 'description', 'start', 'kind', 'status', 'sources'] as const

/**
 * The optional Stoa entry fields a target may allow. Series, links and tags are left out: they need the set's
 * series and tag groups, which a version 1 hand-off does not carry.
 */
export const OPTIONAL_FIELDS = [
  'url',
  'end',
  'time',
  'duration',
  'exdates',
  'repeat',
  'until',
  'availability',
  'sourceStatus',
  'startAt',
  'endAt',
  'rendering',
  'type'
] as const

/** What a target carries when it names no `fields`: the date's own shape, nothing descriptive beyond the minimum. */
export const DEFAULT_FIELDS: readonly string[] = ['end', 'time', 'duration', 'availability']

const TOP_KEYS = new Set(['time_zone', 'uid_domain', 'sets', 'sources', 'targets'])
const SET_KEYS = new Set([
  'id',
  'title',
  'description',
  'code',
  'colour',
  'availability',
  'audience',
  'group',
  'source'
])
const REGISTRY_KEYS = new Set(['id', 'shape', 'path'])
const FRONTMATTER_KEYS = new Set(['id', 'shape', 'path', 'id_field', 'title_field', 'fields'])
const FIELD_KEYS = new Set(['field', 'key', 'kind', 'status', 'label'])
const TARGET_KEYS = new Set(['id', 'visibility', 'output', 'sets', 'fields'])

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export type DeclarationResult =
  | { readonly state: 'unset'; readonly problems: readonly string[] }
  | { readonly state: 'invalid'; readonly problems: readonly string[] }
  | { readonly state: 'valid'; readonly declaration: Declaration; readonly problems: readonly [] }

type Table = Readonly<Record<string, unknown>>

const isTable = (value: unknown): value is Table => typeof value === 'object' && value !== null && !Array.isArray(value)

/** A repository-relative path that stays inside the repository: no absolute path, no `..`, no backslash. */
export const insidePath = (value: unknown): value is string =>
  typeof value === 'string' &&
  value !== '' &&
  !value.startsWith('/') &&
  !value.includes('\\') &&
  !/^[A-Za-z]:/.test(value) &&
  value.split('/').every((part) => part !== '..' && part !== '')

/** Whether two repository-relative folders are the same folder or one lies inside the other. */
export const overlaps = (first: string, second: string): boolean => {
  const parts = (path: string) =>
    posix
      .normalize(path)
      .split('/')
      .filter((part) => part !== '' && part !== '.')
  const [a, b] = [parts(first), parts(second)]
  const shorter = a.length <= b.length ? a : b
  const longer = shorter === a ? b : a
  return shorter.every((part, index) => part === longer[index])
}

class Reader {
  readonly problems: string[] = []

  unknown(where: string, table: Table, known: ReadonlySet<string>): void {
    for (const key of Object.keys(table)) if (!known.has(key)) this.problems.push(`${where}: unknown key \`${key}\``)
  }

  text(where: string, table: Table, key: string, optional = false): string | undefined {
    const value = table[key]
    if (value === undefined) {
      if (!optional) this.problems.push(`${where}: \`${key}\` is missing`)
      return undefined
    }
    if (typeof value !== 'string' || value.trim() === '') {
      this.problems.push(`${where}: \`${key}\` must be a non-empty string`)
      return undefined
    }
    return value
  }

  slug(where: string, table: Table, key: string): string | undefined {
    const value = this.text(where, table, key)
    if (value !== undefined && !SLUG.test(value)) this.problems.push(`${where}: \`${key}\` must be a lower-case slug`)
    return value
  }

  oneOf<Value extends string>(where: string, table: Table, key: string, values: readonly Value[]): Value | undefined {
    const value = this.text(where, table, key)
    if (value === undefined) return undefined
    if (!(values as readonly string[]).includes(value)) {
      this.problems.push(`${where}: \`${key}\` must be ${values.map((v) => `\`${v}\``).join(' or ')}`)
      return undefined
    }
    return value as Value
  }

  path(where: string, table: Table, key: string): string | undefined {
    const value = this.text(where, table, key)
    if (value !== undefined && !insidePath(value))
      this.problems.push(`${where}: \`${key}\` must be a relative path inside the repository`)
    return value
  }

  tables(where: string, table: Table, key: string): readonly Table[] {
    const value = table[key]
    if (value === undefined) {
      this.problems.push(`${where}: \`${key}\` is missing`)
      return []
    }
    if (!Array.isArray(value) || !value.every(isTable)) {
      this.problems.push(`${where}: \`${key}\` must be an array of tables`)
      return []
    }
    return value
  }

  unique(where: string, ids: readonly (string | undefined)[]): void {
    const seen = new Set<string>()
    for (const id of ids) {
      if (id === undefined) continue
      if (seen.has(id)) this.problems.push(`${where}: id \`${id}\` is declared twice`)
      seen.add(id)
    }
  }
}

const readSet = (reader: Reader, table: Table, index: number): SetDeclaration | undefined => {
  const where = `sets[${index}]`
  reader.unknown(where, table, SET_KEYS)
  const id = reader.slug(where, table, 'id')
  const title = reader.text(where, table, 'title')
  const description = reader.text(where, table, 'description')
  const code = reader.text(where, table, 'code')
  const colour = table.colour
  if (!Number.isInteger(colour)) reader.problems.push(`${where}: \`colour\` must be an integer`)
  const availability = reader.oneOf<Availability>(where, table, 'availability', ['busy', 'free'])
  const audience = reader.oneOf<Audience>(where, table, 'audience', ['public', 'private'])
  const group = reader.text(where, table, 'group', true)
  const source = reader.slug(where, table, 'source')
  if (
    id === undefined ||
    title === undefined ||
    description === undefined ||
    code === undefined ||
    !Number.isInteger(colour) ||
    availability === undefined ||
    audience === undefined ||
    source === undefined
  )
    return undefined
  return {
    id,
    title,
    description,
    code,
    colour: colour as number,
    availability,
    audience,
    ...(group !== undefined ? { group } : {}),
    source
  }
}

const readFieldMap = (reader: Reader, table: Table, where: string): FieldMap | undefined => {
  reader.unknown(where, table, FIELD_KEYS)
  const field = reader.text(where, table, 'field')
  const key = reader.slug(where, table, 'key')
  const kind = reader.text(where, table, 'kind')
  const status = reader.text(where, table, 'status')
  const label = reader.text(where, table, 'label', true)
  if (field === undefined || key === undefined || kind === undefined || status === undefined) return undefined
  return { field, key, kind, status, ...(label !== undefined ? { label } : {}) }
}

const readSource = (reader: Reader, table: Table, index: number): SourceDeclaration | undefined => {
  const where = `sources[${index}]`
  const shape = reader.oneOf<'registry' | 'frontmatter'>(where, table, 'shape', ['registry', 'frontmatter'])
  if (shape === undefined) return undefined
  reader.unknown(where, table, shape === 'registry' ? REGISTRY_KEYS : FRONTMATTER_KEYS)
  const id = reader.slug(where, table, 'id')
  const path = reader.path(where, table, 'path')
  if (shape === 'registry') return id !== undefined && path !== undefined ? { id, shape, path } : undefined
  const idField = reader.text(where, table, 'id_field', true) ?? 'item_id'
  const titleField = reader.text(where, table, 'title_field', true) ?? 'title'
  const fields = reader
    .tables(where, table, 'fields')
    .map((map, at) => readFieldMap(reader, map, `${where}.fields[${at}]`))
  if (fields.length === 0 && table.fields !== undefined)
    reader.problems.push(`${where}: \`fields\` must name at least one date field`)
  const keys = fields.map((map) => map?.key)
  if (new Set(keys).size !== keys.length) reader.problems.push(`${where}: a milestone key is mapped twice`)
  if (id === undefined || path === undefined || fields.some((map) => map === undefined)) return undefined
  return { id, shape, path, idField, titleField, fields: fields as FieldMap[] }
}

const readTarget = (reader: Reader, table: Table, index: number): TargetDeclaration | undefined => {
  const where = `targets[${index}]`
  reader.unknown(where, table, TARGET_KEYS)
  const id = reader.slug(where, table, 'id')
  const visibility = reader.oneOf<Visibility>(where, table, 'visibility', ['public', 'private'])
  const output = reader.path(where, table, 'output')
  if (output !== undefined && !output.endsWith('.json'))
    reader.problems.push(`${where}: \`output\` must be a \`.json\` file`)
  const sets = table.sets
  if (!Array.isArray(sets) || sets.length === 0 || !sets.every((set) => typeof set === 'string'))
    reader.problems.push(`${where}: \`sets\` must be a non-empty list of set ids`)
  else if (new Set(sets).size !== sets.length) reader.problems.push(`${where}: \`sets\` names a set twice`)
  const fields = table.fields ?? DEFAULT_FIELDS
  const known = OPTIONAL_FIELDS as readonly string[]
  if (!Array.isArray(fields) || !fields.every((field) => typeof field === 'string' && known.includes(field)))
    reader.problems.push(`${where}: \`fields\` must list optional entry fields from: ${known.join(', ')}`)
  if (id === undefined || visibility === undefined || output === undefined || !Array.isArray(sets)) return undefined
  return { id, visibility, output, sets: sets as string[], fields: fields as string[] }
}

/** Read and check the declaration's shape. A declaration with any problem yields no declaration at all. */
export const readDeclaration = (configuration: Table): DeclarationResult => {
  if (Object.keys(configuration).length === 0) return { state: 'unset', problems: [] }
  const reader = new Reader()
  reader.unknown('[skills.ki-calendars]', configuration, TOP_KEYS)
  const timeZone = reader.text('[skills.ki-calendars]', configuration, 'time_zone')
  const uidDomain = reader.text('[skills.ki-calendars]', configuration, 'uid_domain', true)
  const setTables = reader.tables('[skills.ki-calendars]', configuration, 'sets')
  const sourceTables = reader.tables('[skills.ki-calendars]', configuration, 'sources')
  const sets = setTables.map((t, i) => readSet(reader, t, i))
  const sources = sourceTables.map((t, i) => readSource(reader, t, i))
  const targets = reader
    .tables('[skills.ki-calendars]', configuration, 'targets')
    .map((t, i) => readTarget(reader, t, i))
  reader.unique(
    'sets',
    sets.map((set) => set?.id)
  )
  reader.unique(
    'sources',
    sources.map((source) => source?.id)
  )
  reader.unique(
    'targets',
    targets.map((target) => target?.id)
  )
  // References resolve against every declared id, so one faulty table is reported once, not again by its users.
  const sourceIds = new Set(sourceTables.map((table) => table.id))
  const setIds = new Set(setTables.map((table) => table.id))
  for (const set of sets)
    if (set && !sourceIds.has(set.source))
      reader.problems.push(`set \`${set.id}\`: source \`${set.source}\` is not declared`)
  for (const source of sources)
    if (source?.shape === 'frontmatter' && sets.filter((set) => set?.source === source.id).length > 1)
      reader.problems.push(`source \`${source.id}\`: a frontmatter source serves one set, so each date has one home`)
  // A folder inside another's would hand the same notes to two sets, and a private set's notes to a public one.
  const folders = sources.filter((source): source is FrontmatterSource => source?.shape === 'frontmatter')
  for (const [at, outer] of folders.entries())
    for (const inner of folders.slice(at + 1))
      if (overlaps(outer.path, inner.path))
        reader.problems.push(
          `sources \`${outer.id}\` and \`${inner.id}\`: frontmatter folders overlap, so a note would have two homes`
        )
  for (const target of targets)
    for (const id of target?.sets ?? [])
      if (!setIds.has(id)) reader.problems.push(`target \`${target?.id}\`: set \`${id}\` is not declared`)
  const outputs = targets.map((target) => target?.output)
  if (new Set(outputs).size !== outputs.length) reader.problems.push('targets: two targets write the same output')
  if (reader.problems.length > 0 || timeZone === undefined) return { state: 'invalid', problems: reader.problems }
  return {
    state: 'valid',
    declaration: {
      timeZone,
      ...(uidDomain !== undefined ? { uidDomain } : {}),
      sets: sets as SetDeclaration[],
      sources: sources as SourceDeclaration[],
      targets: targets as TargetDeclaration[]
    },
    problems: []
  }
}
