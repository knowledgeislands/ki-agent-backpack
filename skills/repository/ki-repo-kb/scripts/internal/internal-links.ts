import { readdirSync, readFileSync, realpathSync, statSync } from 'node:fs'
import { dirname, isAbsolute, join, posix, relative, resolve, sep } from 'node:path'

/** Code-unit order, the same on every file system and under every locale. */
// A copy of layout.ts's compareNames: this module imports nothing from the rubric contexts, which depend on it.
const compareNames = (left: string, right: string): number => (left < right ? -1 : left > right ? 1 : 0)

const prose = (text: string): string =>
  text.replace(/^(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\1[^\n]*$/gm, '').replace(/`[^`\n]*`|<!--[\s\S]*?-->/g, '')

/** The text before the first separator; `split` always yields at least one part. */
const first = (text: string, separator: RegExp): string => text.split(separator, 1)[0] ?? ''

// Decode spaces only: reserved URI escapes and literal percent signs remain intact.
const localTarget = (target: string): string | null => {
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(target)) return null
  return first(target, /[?#]/).replace(/%20/gi, ' ')
}

const destinations = (text: string): string[] => [
  ...[
    ...text.matchAll(
      /!?\[[^\]\n]*\]\(\s*(?:<([^>\n]*)>|([^\s)]+(?:\([^\s()]*\)[^\s)]*)*))(?:\s+["'][^\n]*?["'])?\s*\)/g
    )
  ].map((match) => match[1] ?? match[2] ?? ''),
  ...[...text.matchAll(/^ {0,3}\[(?!\^)[^\]\n]+\]:\s*(?:<([^>\n]+)>|([^\s]+))/gm)].map(
    (match) => match[1] ?? match[2] ?? ''
  )
]

/**
 * Whether a declared held entry could supply a note that a bare wikilink names, decided from the declaration alone, so
 * that no held folder is opened or listed: `.` and any entry that is not a Markdown file could hold a note of any
 * name, and a held Markdown file holds only its own.
 */
const couldSupply = (holds: readonly string[], name: string): boolean => {
  const leaf = `${name.toLowerCase()}.md`
  return holds.some((entry) => {
    const held = entry
      .toLowerCase()
      .replace(/^(?:\.\/)+/, '')
      .replace(/\/+$/, '')
    return held === '.' || !held.endsWith('.md') || held === leaf || held.endsWith(`/${leaf}`)
  })
}

/**
 * Resolve file paths only; fragment navigation is verified by the converter's client pilot. `shared` names the
 * base-relative links into a declared shared store, the only aliases out of the base that are walked, read only.
 */
export const unresolvedInternalLinks = (
  root: string,
  notes: readonly string[],
  shared: readonly string[] = [],
  held: (path: string) => boolean = () => false,
  holds: readonly string[] = [],
  onHeld: (entry: string) => void = () => undefined
): string[] => {
  const paths = new Set<string>(['.'])
  const files: string[] = []
  const canonicalRoot = realpathSync(root)
  const sharedLinks = new Set(shared)
  const contained = (base: string, target: string): boolean => {
    const path = relative(base, target)
    return path !== '..' && !path.startsWith(`..${sep}`) && !isAbsolute(path)
  }
  // `store` is the canonical folder of the shared link being walked, beyond which nothing is followed.
  const walk = (folder: string, ancestors: ReadonlySet<string>, store?: string): void => {
    if (held(join(root, folder))) return
    const directory = realpathSync(join(root, folder))
    if (!contained(store ?? canonicalRoot, directory) || ancestors.has(directory)) return
    const visited = new Set([...ancestors, directory])
    // Sorted, because directory order differs between file systems and the inventory must read the same everywhere.
    const entries = readdirSync(join(root, folder), { withFileTypes: true }).sort((left, right) =>
      compareNames(left.name, right.name)
    )
    for (const entry of entries) {
      if (entry.name === '.git' || entry.name === 'node_modules') continue
      const path = posix.join(folder, entry.name)
      // A held path is never listed, resolved or stat-ed, and so is never part of the inventory a link resolves to.
      if (held(join(root, path))) continue
      let kind: { isDirectory(): boolean; isFile(): boolean } = entry
      let next = store
      if (entry.isSymbolicLink()) {
        try {
          // Inspect identity only, never traverse an alias into another audit root, except a declared shared link.
          const target = realpathSync(join(root, path))
          if (!contained(store ?? canonicalRoot, target)) {
            if (store !== undefined || !sharedLinks.has(path)) continue
            next = target
          }
          kind = statSync(join(root, path))
        } catch (error) {
          if (['ENOENT', 'ELOOP'].includes((error as NodeJS.ErrnoException).code ?? '')) continue
          throw error
        }
      }
      if (kind.isDirectory()) {
        paths.add(path)
        walk(path, visited, next)
      } else if (kind.isFile()) {
        paths.add(path)
        files.push(path)
      }
    }
  }
  walk('', new Set())
  const rootRelative = (target: string): string => {
    // Keep literal case: realpath would conceal wrong-case destinations on macOS.
    const base = [resolve(root), canonicalRoot].find((base) => isAbsolute(target) && contained(base, target))
    return base === undefined ? target : `/${relative(base, target)}`
  }
  const wikiPaths = files.map((path) => ({ path, name: path.replace(/\.md$/i, '') }))
  const failures: string[] = []
  for (const note of notes) {
    const text = prose(readFileSync(join(root, note), 'utf8'))
    for (const raw of destinations(text)) {
      const target = localTarget(raw)
      if (target === null || !target) continue
      const destination = rootRelative(target)
      const joined = destination.startsWith('/')
        ? posix.normalize(destination.slice(1))
        : posix.join(dirname(note), destination)
      // A link to a folder may end in a slash, as `docs/roadmap/` does; the inventory names folders without one.
      const path = joined.replace(/\/+$/, '') || '.'
      // A link into held scope cannot be judged: its target was never looked for, so it is neither found nor missing.
      if (held(join(root, path))) continue
      if (!paths.has(path)) failures.push(`${note}: ${raw} (missing or wrong case)`)
    }
    for (const match of text.matchAll(/!?\[\[([^\]\n]+)\]\]/g)) {
      const raw = first(first(match[1] ?? '', /\\?\|/), /[#^]/).trim()
      const target = localTarget(raw)
      if (target === null || !target) continue
      const name = rootRelative(target).replace(/^\//, '').replace(/\.md$/i, '')
      const beside = posix.join(dirname(note), name)
      const equals = (value: string, other: string): boolean => value.toLowerCase() === other.toLowerCase()
      let candidates = wikiPaths.filter((entry) => equals(entry.name, beside))
      let expected = beside
      if (!candidates.length) {
        candidates = wikiPaths.filter((entry) => equals(entry.name, name))
        expected = name
      }
      if (!candidates.length) {
        candidates = wikiPaths.filter((entry) => entry.name.toLowerCase().endsWith(`/${name.toLowerCase()}`))
        expected = candidates[0]?.name.slice(0, -name.length) + name
      }
      // A wikilink that names a held note cannot be judged: the note was never looked for.
      // A held scope that could supply the note is why it was not found, so the link is deferred, never called missing.
      if (!candidates.length && couldSupply(holds, name)) {
        onHeld(`${note}: [[${raw}]]`)
        continue
      }
      if (!candidates.length && [beside, name].some((base) => held(join(root, `${base}.md`)) || held(join(root, base))))
        continue
      const extension = target.match(/\.md$/i)?.[0]
      const [candidate] = candidates
      if (
        candidates.length !== 1 ||
        candidate?.name !== expected ||
        (extension !== undefined && !candidate.path.endsWith(extension))
      )
        failures.push(`${note}: [[${raw}]] (${candidates.length > 1 ? 'ambiguous' : 'missing or wrong case'})`)
    }
  }
  return [...new Set(failures)]
}

// Preserve the pre-resolution audit boundary, including its note inventory and syntax.
const WIKILINK = /!?\[\[([^\]|#^\n]*)(?:[#^][^\]|\n]*)?(?:\\?\|[^\]\n]*)?\]\]/g
const CODE = /```[\s\S]*?```|~~~[\s\S]*?~~~|`[^`\n]*`/g

/**
 * Bare or partial-path wikilinks that Obsidian could resolve to more than one note. Obsidian
 * resolves a link first beside the linking note, then as a full path, and otherwise matches it
 * case-insensitively against the end of every note path, so a second note with the same leaf
 * name silently makes each existing bare link that falls through to that match ambiguous.
 * Each is returned with the lower-case, extensionless note paths it could resolve to.
 */
export const ambiguousWikilinkTargets = (
  root: string,
  notes: readonly string[]
): { note: string; name: string; candidates: string[] }[] => {
  const byLeaf = new Map<string, string[]>()
  for (const note of notes) {
    const key = note.slice(0, -'.md'.length).toLowerCase()
    const leaf = key.slice(key.lastIndexOf('/') + 1)
    byLeaf.set(leaf, [...(byLeaf.get(leaf) ?? []), key])
  }
  const ambiguous: { note: string; name: string; candidates: string[] }[] = []
  for (const note of notes) {
    const text = readFileSync(join(root, note), 'utf8')
    const folder = note.includes('/') ? `${note.slice(0, note.lastIndexOf('/')).toLowerCase()}/` : ''
    for (const match of text.replace(CODE, '').matchAll(WIKILINK)) {
      const name = (match[1] ?? '').replace(/\\$/, '').trim()
      const target = name.replace(/\.md$/i, '').toLowerCase()
      if (!target || /\.[a-z0-9]+$/.test(target) || target.startsWith('/')) continue
      const candidates = byLeaf.get(target.slice(target.lastIndexOf('/') + 1)) ?? []
      if (candidates.some((path) => path === target || path === `${folder}${target}`)) continue
      const matches = candidates.filter((path) => path.endsWith(`/${target}`))
      if (matches.length > 1) ambiguous.push({ note, name, candidates: matches })
    }
  }
  return ambiguous
}
