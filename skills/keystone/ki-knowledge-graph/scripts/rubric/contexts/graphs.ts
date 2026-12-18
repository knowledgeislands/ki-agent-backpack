/**
 * Discover the repository's graphs, each a folder carrying a `_graph.md`, and read the evidence the root-definition
 * and card criteria need: the root definition's type, headings, link vocabulary, card types and declared statuses,
 * each card's identifying front matter, front-matter link predicates and links into part of another card, and the
 * files that carry an id other than their file name.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { basename, dirname, join, relative, resolve, sep } from 'node:path'

type BunYamlRuntime = { Bun: { YAML: { parse: (source: string) => unknown } } }

/** One front-matter `links` entry: its reference label and the predicate it asserts. */
export type CardPredicate = { readonly label: string; readonly predicate: string }

/** The front-matter properties every card carries, each null where absent or empty. */
export type CardFrontMatter = {
  readonly id: string | null
  readonly title: string | null
  readonly type: string | null
  readonly status: string | null
}

export type GraphCard = {
  /** Repository-relative path of the card file. */
  readonly path: string
  readonly frontMatter: CardFrontMatter
  readonly predicates: readonly CardPredicate[]
  /** Link destinations that name another card's file with a fragment, as `card.md#section`. */
  readonly fragmentLinks: readonly string[]
}

export type GraphEvidence = {
  /** Repository-relative path of the graph's `_graph.md`. */
  readonly definition: string
  /** The root definition's front-matter `type`, or null where it has none. */
  readonly type: string | null
  /** The root definition's H2 headings, in order, outside code. */
  readonly headings: readonly string[]
  /** The `## Link vocabulary` section's declared prefixes and listed predicates; null where it has no such section. */
  readonly vocabulary: { readonly prefixes: readonly string[]; readonly predicates: readonly string[] } | null
  /** The card types the `## Card types` section declares; null where it has no such section. */
  readonly cardTypes: readonly string[] | null
  /** Status values a root-definition property table declares in its `status` row, beyond the standard's closed list. */
  readonly statuses: readonly string[]
  /** The graph's cards, its root definition first: each Markdown file whose front-matter `id` equals its file name. */
  readonly cards: readonly GraphCard[]
  /** Markdown files under the root, other than the root definition, whose front-matter `id` is not their file name. */
  readonly misnamed: readonly { readonly path: string; readonly id: string }[]
}

// Copied verbatim from ki-skills scripts/rubric/contexts/skill.ts (its knowledge-card reader); graphs.test.ts holds
// the two copies level while that reader stays private to ki-skills.
const FRONT_MATTER = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/
const REFERENCE_DEFINITION = /^ {0,3}\[([^\]]+)\]:\s*<?([^\s>]+)>?/gm
const INLINE_LINK = /\]\(\s*<?([^\s)>]+)>?(?:\s+"[^"]*")?\s*\)/g
// End of the first copied block.

// Copied verbatim from ki-skills scripts/rubric/contexts/skill.ts, as above.
const frontMatterValue = (document: string | undefined, key: string): string | null =>
  document?.match(new RegExp(`^${key}:\\s*['"]?([^'"\\n]*?)['"]?\\s*$`, 'm'))?.[1]?.trim() || null

/** A link destination that names a local file, without its fragment or query; null for a URL or a bare fragment. */
const localTarget = (destination: string): string | null => {
  if (/^[a-z][a-z0-9+.-]*:/i.test(destination) || destination.startsWith('#') || destination.startsWith('/'))
    return null
  const path = destination.replace(/[#?].*$/, '')
  if (!path) return null
  try {
    return decodeURIComponent(path)
  } catch {
    return path
  }
}
// End of the second copied block.

const GRAPH_FILE = '_graph.md'
const SKIPPED_FOLDERS = new Set(['.git', 'node_modules'])

// Start of the parked tn path block: keep it identical in ki-repo, ki-authoring, ki-repo-kb and ki-knowledge-graph;
// the ki-repo test holds the copies level.
// UNPARK-TN: remove when True North is unparked, with every other UNPARK-TN mark: ki-repo's standard 4.1.5 lists them.
/**
 * Parked tn material: a folder named exactly `tn`, the territory folder, and everything at and below it, `tn-*`
 * folders beneath it included, is not read while tn is parked. A `tn-*` folder elsewhere, `tnx` and `TN` are read.
 * Paths use `/` separators, relative to the repository root.
 */
export const PARKED_TERRITORY_SEGMENT = 'tn'
export const parkedPath = (path: string): boolean => path.split('/').includes(PARKED_TERRITORY_SEGMENT)
// End of the parked tn path block.

/**
 * The repository's files, tracked or untracked but not ignored, held tn material aside; outside a Git checkout, the
 * files on disk. `held` names each held folder, never opened: file names below it are listed, never read.
 */
const repositoryFiles = (
  repository: string
): { readonly files: readonly string[]; readonly held: readonly string[] } => {
  const held = new Set<string>()
  const keep = (path: string): boolean => {
    if (!parkedPath(path)) return true
    const segments = path.split('/')
    const at = segments.indexOf(PARKED_TERRITORY_SEGMENT)
    // UNPARK-TN: remove when True North is unparked
    if (at < segments.length - 1) held.add(segments.slice(0, at + 1).join('/'))
    return false
  }
  try {
    const files = execFileSync(
      'git',
      ['-C', repository, 'ls-files', '--cached', '--others', '--exclude-standard', '-z'],
      { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] }
    )
      .split('\0')
      .filter((path) => path !== '' && keep(path) && existsSync(join(repository, path)))
    return { files, held: [...held].sort() }
  } catch {
    const files: string[] = []
    held.clear()
    const walk = (folder: string): void => {
      for (const entry of readdirSync(join(repository, folder), { withFileTypes: true })) {
        const path = folder ? `${folder}/${entry.name}` : entry.name
        if (entry.isDirectory() && entry.name === PARKED_TERRITORY_SEGMENT) held.add(path)
        else if (entry.isDirectory() && !SKIPPED_FOLDERS.has(entry.name)) walk(path)
        else if (entry.isFile() && keep(path)) files.push(path)
      }
    }
    walk('')
    return { files, held: [...held].sort() }
  }
}

const withoutCode = (text: string): string => text.replace(/^(```|~~~)[\s\S]*?^\1/gm, '').replace(/`[^`\n]*`/g, '')

const sectionOf = (text: string, heading: string): string | null => {
  const match = text.match(new RegExp(`^##\\s+${heading}\\s*$([\\s\\S]*?)(?=^##\\s|$(?![\\s\\S]))`, 'im'))
  return match ? (match[1] as string) : null
}

/** The prefixes a Link vocabulary table declares in its first column and every backticked predicate the section names. */
const readVocabulary = (section: string): NonNullable<GraphEvidence['vocabulary']> => ({
  prefixes: [...section.matchAll(/^\|\s*`([A-Za-z][\w.-]*):`\s*\|/gm)].map((match) => match[1] as string),
  predicates: [...new Set([...section.matchAll(/`([A-Za-z][\w.-]*:[^\s`]+)`/g)].map((match) => match[1] as string))]
})

/** The table rows in a Markdown text, each table's header row first, without separator rows or fenced code. */
const tablesOf = (text: string): string[][][] => {
  const tables: string[][][] = []
  let current: string[][] | null = null
  for (const line of text.replace(/^(```|~~~)[\s\S]*?^\1/gm, '').split(/\r?\n/)) {
    if (!line.trim().startsWith('|')) {
      current = null
      continue
    }
    const cells = line
      .trim()
      .replace(/^\||\|$/g, '')
      .split('|')
      .map((cell) => cell.trim())
    if (cells.every((cell) => /^:?-{3,}:?$/.test(cell))) continue
    if (current === null) {
      current = []
      tables.push(current)
    }
    current.push(cells)
  }
  return tables
}

const backticked = (cell: string): string[] => [...cell.matchAll(/`([^`]+)`/g)].map((match) => match[1] as string)

/** The card types a Card types section declares: each table row's first cell, or each list item's leading code span. */
const readCardTypes = (section: string): string[] => {
  const rows = tablesOf(section).flatMap((table) => table.slice(1))
  const fromTables = rows.flatMap(([first = '']) => {
    const named = backticked(first)
    return named.length > 0 ? named : first ? [first] : []
  })
  if (fromTables.length > 0) return [...new Set(fromTables)]
  return [...new Set([...section.matchAll(/^\s*[-*]\s+\**`([^`]+)`/gm)].map((match) => match[1] as string))]
}

/**
 * Status values declared in the `status` row of any table headed Property or Field, such as the Properties table or a
 * card type's own field table, read from its Values column where it has one.
 */
const readStatuses = (text: string): string[] => {
  const statuses = new Set<string>()
  for (const [header = [], ...rows] of tablesOf(text)) {
    if (!/^(propert(y|ies)|fields?)$/i.test(header[0] ?? '')) continue
    const valuesColumn = header.findIndex((cell) => /^values?$/i.test(cell))
    for (const row of rows) {
      if (!backticked(row[0] ?? '').includes('status')) continue
      const cells = valuesColumn > 0 ? [row[valuesColumn] ?? ''] : row.slice(1)
      for (const value of cells.flatMap(backticked)) if (value !== 'status') statuses.add(value)
    }
  }
  return [...statuses]
}

const parseYaml = (document: string): unknown => {
  try {
    return (globalThis as typeof globalThis & BunYamlRuntime).Bun.YAML.parse(document)
  } catch {
    return undefined
  }
}

const scalar = (value: unknown): string | null =>
  (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') && String(value).trim()
    ? String(value).trim()
    : null

/** The identifying front matter, from the parsed YAML or, where it does not parse, from each key's own line. */
const frontMatterOf = (document: string | undefined, parsed: unknown): CardFrontMatter => {
  const record =
    parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : null
  const value = (key: string): string | null =>
    record
      ? scalar(record[key])
      : (document?.match(new RegExp(`^${key}:[ \\t]*['"]?(.*?)['"]?[ \\t]*$`, 'm'))?.[1]?.trim() ?? '') || null
  return { id: value('id'), title: value('title'), type: value('type'), status: value('status') }
}

const predicatesOf = (parsed: unknown): CardPredicate[] => {
  const links = (parsed as { links?: unknown } | null)?.links
  if (!links || typeof links !== 'object' || Array.isArray(links)) return []
  const predicates: CardPredicate[] = []
  for (const [label, value] of Object.entries(links)) {
    const declared = typeof value === 'string' ? value : (value as { predicate?: unknown } | null)?.predicate
    for (const predicate of Array.isArray(declared) ? declared : [declared])
      if (typeof predicate === 'string') predicates.push({ label, predicate })
  }
  return predicates
}

type ReadCard = { path: string; frontMatter: CardFrontMatter; predicates: CardPredicate[]; destinations: string[] }

/** The held folders under the repository, named and never opened: held, not evaluated. */
export const heldFolders = (repository: string): readonly string[] => repositoryFiles(repository).held

/** Each graph under the repository, with its cards; a card belongs to the graph whose root folder is nearest. */
export const readGraphs = (repository: string): readonly GraphEvidence[] => {
  const { files } = repositoryFiles(repository)
  const roots = files
    .filter((path) => basename(path) === GRAPH_FILE)
    .map((path) => dirname(path))
    .sort((left, right) => right.length - left.length)
  if (roots.length === 0) return []
  const rootOf = (path: string): string | undefined => roots.find((root) => root === '.' || path.startsWith(`${root}/`))
  const members = new Map<string, ReadCard[]>(roots.map((root) => [root, []]))
  const misnamed = new Map<string, { path: string; id: string }[]>(roots.map((root) => [root, []]))
  const texts = new Map<string, string>()
  for (const path of files) {
    if (!path.endsWith('.md')) continue
    const root = rootOf(path)
    if (root === undefined) continue
    const text = readFileSync(join(repository, path), 'utf8')
    const document = text.match(FRONT_MATTER)?.[1]
    const isDefinition = basename(path) === GRAPH_FILE && dirname(path) === root
    const id = frontMatterValue(document, 'id')
    if (!isDefinition && id !== basename(path, '.md')) {
      if (id !== null) misnamed.get(root)?.push({ path, id })
      continue
    }
    const body = withoutCode(text.replace(FRONT_MATTER, ''))
    const destinations = [
      ...[...body.matchAll(REFERENCE_DEFINITION)].map((match) => match[2] as string),
      ...[...body.matchAll(INLINE_LINK)].map((match) => match[1] as string)
    ]
    const parsed = document === undefined ? undefined : parseYaml(document)
    members.get(root)?.push({
      path,
      frontMatter: frontMatterOf(document, parsed),
      predicates: predicatesOf(parsed),
      destinations
    })
    if (isDefinition) texts.set(root, text)
  }
  const cardPaths = new Set([...members.values()].flatMap((cards) => cards.map(({ path }) => path)))
  const absolute = resolve(repository)
  const fragmentLinks = (card: ReadCard): string[] => [
    ...new Set(
      card.destinations.filter((destination) => {
        if (!/#./.test(destination)) return false
        const target = localTarget(destination)
        if (target === null) return false
        const path = relative(absolute, resolve(absolute, dirname(card.path), target))
          .split(sep)
          .join('/')
        return cardPaths.has(path)
      })
    )
  ]
  return roots
    .map((root): GraphEvidence => {
      const text = texts.get(root) ?? ''
      const vocabulary = sectionOf(text, 'Link vocabulary')
      const cardTypes = sectionOf(text, 'Card types')
      const cards = (members.get(root) ?? []).sort((left, right) =>
        basename(left.path) === GRAPH_FILE ? -1 : basename(right.path) === GRAPH_FILE ? 1 : 0
      )
      return {
        definition: root === '.' ? GRAPH_FILE : `${root}/${GRAPH_FILE}`,
        type: frontMatterValue(text.match(FRONT_MATTER)?.[1], 'type'),
        headings: [...withoutCode(text).matchAll(/^##\s+(.+?)\s*#*\s*$/gm)].map((match) => match[1] as string),
        vocabulary: vocabulary === null ? null : readVocabulary(vocabulary),
        cardTypes: cardTypes === null ? null : readCardTypes(cardTypes),
        statuses: readStatuses(text),
        cards: cards.map((card) => ({
          path: card.path,
          frontMatter: card.frontMatter,
          predicates: card.predicates,
          fragmentLinks: fragmentLinks(card)
        })),
        misnamed: misnamed.get(root) ?? []
      }
    })
    .sort((left, right) => left.definition.localeCompare(right.definition))
}
