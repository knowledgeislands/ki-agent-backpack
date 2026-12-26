/**
 * Lasting references to a numbered change document. A change document, `NN-<slug>.change.md`, is a working piece of a
 * Cairn-store work package until it is done and deleted, so a durable file that links to one, or names one by its
 * number, keeps a reference that breaks when the package is renumbered or the change lands.
 */

export type ChangeCitationHit = { path: string; line: number; text: string }

/** A numbered change document's file name. */
const CHANGE_FILE = String.raw`\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*\.change\.md`
/** A Markdown link whose target is a numbered change document, with or without an anchor. */
const LINK = new RegExp(String.raw`\]\([^)\s]*\b${CHANGE_FILE}(?:#[^)\s]*)?\)`)
/** A reference-style link definition whose target is a numbered change document. */
const DEFINITION = new RegExp(String.raw`^\s{0,3}\[[^\]]+\]:\s*<?[^\s>]*\b${CHANGE_FILE}`)
/** An address of a numbered change document in the Cairn store, as a URL or a store path below `work/`. */
const ADDRESS = new RegExp(
  String.raw`ki-cairn-store/(?:blob|tree|raw)/[^\s)]*/${CHANGE_FILE}|(?:^|[\s(\`'"])work/[a-z0-9]+/[^\s)\`]*/${CHANGE_FILE}`
)
/**
 * A change named by its number with the package or node it belongs to: `ki.apex change 70`, `the Cairn apex's change
 * 16`, `Cairn summit change 22`; or by its title and number, `change Skills learning (23)`.
 */
const NUMBERED =
  /(?:\b[a-z][a-z0-9-]*\.[a-z0-9.+-]*[a-z0-9]|\bCairn (?:summit|apex|store|harbour))(?:['’]s?)? [Cc]hange \d{2,3}\b|\b[Cc]hange [A-Z][\w ,'’-]{0,60}? \(\d{2}\)/

/** Folders that hold test fixtures, at any depth. */
const FIXTURES = new Set(['fixtures', '__fixtures__', 'test', 'tests', '__tests__'])

/**
 * Whether a file is read: authored Markdown outside the Cairn store's own work packages and meetings, the top-level
 * `work/` and `meetings/` folders, and outside test fixtures.
 */
export const changeCitationInScope = (path: string): boolean => {
  if (!/\.md$/i.test(path)) return false
  const folders = path.split('/').slice(0, -1)
  if (folders[0] === 'work' || folders[0] === 'meetings') return false
  return !folders.some((folder) => FIXTURES.has(folder))
}

/** One line with its inline code removed, so a file-name pattern shown as code is not read as a link. */
const withoutInlineCode = (line: string): string => line.replace(/(`+)[^`]*?\1/g, ' ')

/** Whether one line links to, addresses or names a numbered change document. */
export const citesChangeDocument = (line: string): boolean => {
  const prose = withoutInlineCode(line)
  return LINK.test(prose) || DEFINITION.test(prose) || ADDRESS.test(prose) || NUMBERED.test(line)
}

/** Each line of a file in scope, front matter included and fenced blocks excepted, that cites a change document. */
export const changeCitationHits = (path: string, content: string): readonly ChangeCitationHit[] => {
  if (!changeCitationInScope(path)) return []
  const hits: ChangeCitationHit[] = []
  let fence = ''
  for (const [index, line] of content.split('\n').entries()) {
    const marker = /^\s*(`{3,}|~{3,})(.*)$/.exec(line)
    if (marker) {
      const run = marker[1] ?? ''
      if (!fence) {
        fence = run
        continue
      }
      if (run[0] === fence[0] && run.length >= fence.length && (marker[2] ?? '').trim() === '') {
        fence = ''
        continue
      }
    }
    if (fence) continue
    if (citesChangeDocument(line)) hits.push({ path, line: index + 1, text: line.trim() })
  }
  return hits
}
