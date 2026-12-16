/**
 * Discover the repository's graphs, each a folder carrying a `_graph.md`, and read the evidence the root-definition
 * and card criteria need: the root definition's type, headings and link vocabulary, and each card's front-matter link
 * predicates and links into part of another card.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { basename, dirname, join, relative, resolve, sep } from 'node:path'

type BunYamlRuntime = { Bun: { YAML: { parse: (source: string) => unknown } } }

/** One front-matter `links` entry: its reference label and the predicate it asserts. */
export type CardPredicate = { readonly label: string; readonly predicate: string }

export type GraphCard = {
  /** Repository-relative path of the card file. */
  readonly path: string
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
  /** The graph's cards, its root definition first: each Markdown file whose front-matter `id` equals its file name. */
  readonly cards: readonly GraphCard[]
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

/** The repository's files, tracked or untracked but not ignored; outside a Git checkout, the files on disk. */
const repositoryFiles = (repository: string): readonly string[] => {
  try {
    return execFileSync('git', ['-C', repository, 'ls-files', '--cached', '--others', '--exclude-standard', '-z'], {
      encoding: 'utf8',
      maxBuffer: 256 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'ignore']
    })
      .split('\0')
      .filter((path) => path !== '' && existsSync(join(repository, path)))
  } catch {
    const files: string[] = []
    const walk = (folder: string): void => {
      for (const entry of readdirSync(join(repository, folder), { withFileTypes: true })) {
        const path = folder ? `${folder}/${entry.name}` : entry.name
        if (entry.isDirectory() && !SKIPPED_FOLDERS.has(entry.name)) walk(path)
        else if (entry.isFile()) files.push(path)
      }
    }
    walk('')
    return files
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

const predicatesOf = (document: string): CardPredicate[] => {
  if (!/^links:/m.test(document)) return []
  let parsed: unknown
  try {
    parsed = (globalThis as typeof globalThis & BunYamlRuntime).Bun.YAML.parse(document)
  } catch {
    return []
  }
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

type ReadCard = { path: string; predicates: CardPredicate[]; destinations: string[] }

/** Each graph under the repository, with its cards; a card belongs to the graph whose root folder is nearest. */
export const readGraphs = (repository: string): readonly GraphEvidence[] => {
  const files = repositoryFiles(repository)
  const roots = files
    .filter((path) => basename(path) === GRAPH_FILE)
    .map((path) => dirname(path))
    .sort((left, right) => right.length - left.length)
  if (roots.length === 0) return []
  const rootOf = (path: string): string | undefined => roots.find((root) => root === '.' || path.startsWith(`${root}/`))
  const members = new Map<string, ReadCard[]>(roots.map((root) => [root, []]))
  const texts = new Map<string, string>()
  for (const path of files) {
    if (!path.endsWith('.md')) continue
    const root = rootOf(path)
    if (root === undefined) continue
    const text = readFileSync(join(repository, path), 'utf8')
    const document = text.match(FRONT_MATTER)?.[1]
    const isDefinition = basename(path) === GRAPH_FILE && dirname(path) === root
    if (!isDefinition && frontMatterValue(document, 'id') !== basename(path, '.md')) continue
    const body = withoutCode(text.replace(FRONT_MATTER, ''))
    const destinations = [
      ...[...body.matchAll(REFERENCE_DEFINITION)].map((match) => match[2] as string),
      ...[...body.matchAll(INLINE_LINK)].map((match) => match[1] as string)
    ]
    members.get(root)?.push({ path, predicates: document ? predicatesOf(document) : [], destinations })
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
      const cards = (members.get(root) ?? []).sort((left, right) =>
        basename(left.path) === GRAPH_FILE ? -1 : basename(right.path) === GRAPH_FILE ? 1 : 0
      )
      return {
        definition: root === '.' ? GRAPH_FILE : `${root}/${GRAPH_FILE}`,
        type: frontMatterValue(text.match(FRONT_MATTER)?.[1], 'type'),
        headings: [...withoutCode(text).matchAll(/^##\s+(.+?)\s*#*\s*$/gm)].map((match) => match[1] as string),
        vocabulary: vocabulary === null ? null : readVocabulary(vocabulary),
        cards: cards.map((card) => ({
          path: card.path,
          predicates: card.predicates,
          fragmentLinks: fragmentLinks(card)
        }))
      }
    })
    .sort((left, right) => left.definition.localeCompare(right.definition))
}
