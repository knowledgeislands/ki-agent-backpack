/**
 * Read a repository's declared date sources and build each target's hand-off: plain `StoaCalendarSet` data that the
 * consuming site passes to Stoa's Calendar and checks with its own copy of `validateSet`. Nothing here judges an
 * entry's dates, precision, timing or feed form; those are Stoa's. What is checked here is the skill's own: a source
 * reads whole or nothing is built, a date comes only from a declared field, a private set reaches no target, and a
 * target carries only the fields it allows.
 */

import { lstatSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  type Declaration,
  type FrontmatterSource,
  REQUIRED_FIELDS,
  type RegistrySource,
  type SetDeclaration,
  type SourceDeclaration,
  type TargetDeclaration
} from './declaration.ts'

/** One entry as it travels to Stoa: plain data, shaped by Stoa's `Entry`, never validated here. */
export type Entry = Readonly<Record<string, unknown>>

/** A source read whole: the entries for each set it serves, in source order. */
export type SourceRead =
  | { readonly id: string; readonly ok: true; readonly entries: ReadonlyMap<string, readonly Entry[]> }
  | { readonly id: string; readonly ok: false; readonly problem: string }

const kind = (path: string): 'missing' | 'file' | 'directory' | 'other' => {
  try {
    const state = lstatSync(path)
    if (state.isSymbolicLink()) return 'other'
    return state.isFile() ? 'file' : state.isDirectory() ? 'directory' : 'other'
  } catch {
    return 'missing'
  }
}

const isTable = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

/** The registry serves each set that names it: its entries are the array under that set's id. */
const readRegistry = (repository: string, source: RegistrySource, sets: readonly SetDeclaration[]): SourceRead => {
  const path = join(repository, source.path)
  if (kind(path) !== 'file') return { id: source.id, ok: false, problem: `\`${source.path}\` is not a file` }
  let parsed: unknown
  try {
    parsed = Bun.JSON5.parse(readFileSync(path, 'utf8'))
  } catch (error) {
    return { id: source.id, ok: false, problem: `\`${source.path}\` does not parse: ${(error as Error).message}` }
  }
  if (!isTable(parsed)) return { id: source.id, ok: false, problem: `\`${source.path}\` is not an object of sets` }
  const entries = new Map<string, readonly Entry[]>()
  for (const set of sets) {
    const list = parsed[set.id]
    if (list === undefined)
      return { id: source.id, ok: false, problem: `\`${source.path}\` holds no \`${set.id}\`; an empty set is \`[]\`` }
    if (!Array.isArray(list) || !list.every(isTable))
      return { id: source.id, ok: false, problem: `\`${source.path}\`: \`${set.id}\` is not a list of entries` }
    entries.set(set.id, list)
  }
  return { id: source.id, ok: true, entries }
}

const notesUnder = (folder: string): string[] => {
  const found: string[] = []
  for (const name of readdirSync(folder).sort()) {
    const path = join(folder, name)
    const type = kind(path)
    if (type === 'directory') found.push(...notesUnder(path))
    else if (type === 'file' && name.endsWith('.md')) found.push(path)
  }
  return found
}

const OPENING = /^---\r?\n/
const FRONTMATTER = /^---\r?\n(?:([\s\S]*?)\r?\n)?---(?:\r?\n|$)/
const TIMED = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})$/

/**
 * A mapped date field's value as the written string. A string stands as written. A bare YAML date or timestamp some
 * parsers hand back as a `Date` is read by its UTC parts, never the local time zone: midnight UTC becomes
 * `YYYY-MM-DD`, and a time with no seconds becomes `YYYY-MM-DDTHH:MM`, the same forms a quoted value gives. Anything
 * else, an invalid date or a time with seconds, is `undefined` and fails the read closed.
 */
export const dateText = (value: unknown): string | undefined => {
  if (typeof value === 'string') return value
  if (!(value instanceof Date) || Number.isNaN(value.getTime())) return undefined
  const iso = value.toISOString()
  if (iso.slice(17) !== '00.000Z') return undefined
  return iso.endsWith('T00:00:00.000Z') ? iso.slice(0, 10) : iso.slice(0, 16)
}

/**
 * Split a frontmatter block from a note: `null` when the note has none, `undefined` when it opens one and never
 * closes it, so a broken block fails the read rather than dropping the note's dates.
 */
export const frontmatterOf = (text: string): string | null | undefined => {
  const match = FRONTMATTER.exec(text)
  if (match) return match[1] ?? ''
  return OPENING.test(text) ? undefined : null
}

/**
 * Dated frontmatter: each declared field on each note becomes one entry, its id the note's item id and the field's
 * milestone key. A date is taken only from a declared field and never inferred from prose; a value written with a
 * time, `YYYY-MM-DDTHH:MM`, is split into Stoa's `start` and `time`, and nothing else about it is changed.
 */
const readFrontmatter = (
  repository: string,
  source: FrontmatterSource,
  sets: readonly SetDeclaration[]
): SourceRead => {
  const folder = join(repository, source.path)
  if (kind(folder) !== 'directory') return { id: source.id, ok: false, problem: `\`${source.path}\` is not a folder` }
  const items: Entry[] = []
  for (const path of notesUnder(folder)) {
    const relative = path.slice(repository.length + 1)
    const block = frontmatterOf(readFileSync(path, 'utf8'))
    if (block === undefined)
      return { id: source.id, ok: false, problem: `\`${relative}\`: frontmatter is opened but never closed` }
    if (block === null || block.trim() === '') continue
    let data: unknown
    try {
      data = Bun.YAML.parse(block)
    } catch (error) {
      return {
        id: source.id,
        ok: false,
        problem: `\`${relative}\`: frontmatter does not parse: ${(error as Error).message}`
      }
    }
    if (!isTable(data)) return { id: source.id, ok: false, problem: `\`${relative}\`: frontmatter is not a mapping` }
    const dated = source.fields.filter((map) => data[map.field] !== undefined && data[map.field] !== null)
    if (dated.length === 0) continue
    const itemId = data[source.idField]
    if (typeof itemId !== 'string' || itemId === '')
      return { id: source.id, ok: false, problem: `\`${relative}\`: a dated note has no \`${source.idField}\`` }
    const titleValue = data[source.titleField]
    const title =
      typeof titleValue === 'string' && titleValue !== '' ? titleValue : (path.split('/').pop() ?? '').slice(0, -3)
    for (const map of dated) {
      const value = dateText(data[map.field])
      if (value === undefined)
        return {
          id: source.id,
          ok: false,
          problem: `\`${relative}\`: \`${map.field}\` is not a date or a date string`
        }
      const timed = TIMED.exec(value)
      items.push({
        id: `${itemId}-${map.key}`,
        title: map.label ? `${title}: ${map.label}` : title,
        description: '',
        start: timed ? timed[1] : value,
        ...(timed ? { time: timed[2] } : {}),
        kind: map.kind,
        status: map.status,
        sources: [{ source: source.id, at: title }]
      })
    }
  }
  return { id: source.id, ok: true, entries: new Map(sets.map((set) => [set.id, items])) }
}

/** Read every declared source. A source that fails to read whole yields a problem and no entries. */
export const readSources = (repository: string, declaration: Declaration): readonly SourceRead[] =>
  declaration.sources.map((source: SourceDeclaration) => {
    const sets = declaration.sets.filter((set) => set.source === source.id)
    try {
      return source.shape === 'registry'
        ? readRegistry(repository, source, sets)
        : readFrontmatter(repository, source, sets)
    } catch (error) {
      return { id: source.id, ok: false, problem: `the source could not be read: ${(error as Error).message}` }
    }
  })

/** The private sets a target names. In version 1 no private set reaches any target, public or private. */
export const privateSetsIn = (declaration: Declaration, target: TargetDeclaration): readonly string[] =>
  target.sets.filter((id) => declaration.sets.find((set) => set.id === id)?.audience === 'private')

/** Keep only the fields a target allows; `description` is always present, empty when the source gives none. */
export const project = (entry: Entry, target: TargetDeclaration): Entry => {
  const allowed = new Set<string>([...REQUIRED_FIELDS, ...target.fields])
  const kept: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(entry)) if (allowed.has(key)) kept[key] = value
  if (kept.description === undefined) kept.description = ''
  return kept
}

export type Build = { readonly ok: true; readonly content: string } | { readonly ok: false; readonly problem: string }

/**
 * Build one target's hand-off. Nothing is built when any source failed to read or the target names a private set,
 * so a failed read can never yield an empty calendar that a subscriber's copy would follow.
 */
export const buildTarget = (
  declaration: Declaration,
  reads: readonly SourceRead[],
  target: TargetDeclaration
): Build => {
  const failed = reads.filter((read) => !read.ok)
  if (failed.length > 0)
    return {
      ok: false,
      problem: `not built: source ${failed.map((read) => `\`${read.id}\``).join(', ')} did not read whole`
    }
  const hidden = privateSetsIn(declaration, target)
  if (hidden.length > 0)
    return {
      ok: false,
      problem: `not built: private set ${hidden.map((id) => `\`${id}\``).join(', ')} stays unpublished`
    }
  const calendars = target.sets.map((id) => {
    const set = declaration.sets.find((candidate) => candidate.id === id) as SetDeclaration
    const read = reads.find((candidate) => candidate.id === set.source)
    const entries = read?.ok ? (read.entries.get(set.id) ?? []) : []
    return {
      id: set.id,
      title: set.title,
      description: set.description,
      ...(set.group !== undefined ? { group: set.group } : {}),
      code: set.code,
      colour: set.colour,
      availability: set.availability,
      entries: entries.map((entry) => project(entry, target))
    }
  })
  return { ok: true, content: `${JSON.stringify({ timeZone: declaration.timeZone, calendars }, null, 2)}\n` }
}

/** The entry fields in a committed hand-off that its target does not allow, each as `<calendar>/<entry>.<field>`. */
export const fieldsOffAllowlist = (content: string, target: TargetDeclaration): readonly string[] | null => {
  let parsed: unknown
  try {
    parsed = JSON.parse(content)
  } catch {
    return null
  }
  if (!isTable(parsed) || !Array.isArray(parsed.calendars)) return null
  const allowed = new Set<string>([...REQUIRED_FIELDS, ...target.fields])
  const off: string[] = []
  for (const calendar of parsed.calendars) {
    if (!isTable(calendar) || !Array.isArray(calendar.entries)) return null
    for (const entry of calendar.entries) {
      if (!isTable(entry)) return null
      for (const key of Object.keys(entry)) if (!allowed.has(key)) off.push(`${calendar.id}/${entry.id}.${key}`)
    }
  }
  return off
}

const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/
const PHONE = /(?:\+\d[\d ()-]{7,}\d)|(?:\b0\d{2,4}[ -]?\d{3,4}[ -]?\d{3,4}\b)/

/** The backstop: whether a hand-off text holds what looks like an email address or a telephone number. */
export const contactDetails = (content: string): readonly ('email address' | 'telephone number')[] => [
  ...(EMAIL.test(content) ? (['email address'] as const) : []),
  ...(PHONE.test(content) ? (['telephone number'] as const) : [])
]
