/**
 * No history in documents (standard-authoring.md 4.9): a decision tag with its option letter, such as `NAME-STAYS a`
 * or the single word `FASTER a`, a name with a full date in brackets, and a decision with its full date, in any
 * authored operational Markdown document, in any form (`TAG a`, `TAG: a`, `TAG (a)`, `TAG a — x`, `a/b`, `a or b`) and
 * with abbreviated months, ISO dates and a named decider. Git is the only history. Not read: fenced blocks (protocol
 * examples), changelogs, active review artefacts (a `<name>.review/` folder or a `reviews/` folder), test fixtures,
 * vendored and knowledge material, and the paths a repository declares as keeping every event
 * in order, such as legal case records, under `chronology_paths` in `[skills.ki-authoring]` of its `.ki.toml`. A bare
 * tag heading an open question is not a breach.
 */

export type ProvenanceTagHit = { path: string; line: number; text: string }

export type ProvenanceOptions = {
  /** Repository-relative globs of material that keeps every event in order, declared in `.ki.toml`. */
  chronology?: readonly string[]
}

const MONTH =
  'January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept|Sep|Oct|Nov|Dec'
/** A full date: `3 December 2026`, `3 Dec. 2026`, `Dec 3, 2026`, `2026-12-03` or `03/12/2026`. */
const DATE = String.raw`(?:\d{1,2}(?:st|nd|rd|th)? (?:${MONTH})\b\.?,? 20\d\d|(?:${MONTH})\b\.? \d{1,2}(?:st|nd|rd|th)?,? 20\d\d|20\d\d-\d{2}-\d{2}|\d{1,2}/\d{1,2}/20\d\d)`
/**
 * What may follow an option letter that is also an English word (`a`, `I`): the end of the line, closing or joining
 * punctuation, a dash, a slash, or a word that continues an answer. A letter that is no English word needs none.
 */
const AFTER_WORD_LETTER = String.raw`(?=\s*(?:$|[),;:.?!*\]\`"”’/=–—]|\(|-(?:\s|$))|\s+(?:or|and|is|because|on|as|wins|chosen|stands|was|to|in|for|from|with|at|of|by|over|into)\b)`
/** A letter standing alone, not the start of a word or a contraction. */
const LETTER = String.raw`(?:[b-hj-z](?![\w'’])|[aiA](?![\w'’])${AFTER_WORD_LETTER})`
/** What joins a tag to its answer: a space, a colon, an equals sign or an arrow, after any closing mark. */
const JOIN = String.raw`[*\`_)\]]*(?:\s*(?:[:=→]|-+>|=+>)\s*|\s+)`
/**
 * A decision tag, upper-case words joined by hyphens or a single upper-case word of three or more letters, then the
 * answer's option letter in any form: `TAG a`, `TAG: a`, `TAG (a)`, `TAG a — x`, `TAG a/b`, `TAG a or b`.
 */
export const DECISION_TAG = new RegExp(
  String.raw`\b(?:[A-Z][A-Z0-9]*(?:-[A-Z0-9]+)+|[A-Z]{3,}[0-9]*)(?:${JOIN}${LETTER}|[*\`_]*\s+\([a-z]\))`
)
/** A name then a full date in brackets: `(Robin, 13 November 2026)`. */
const DATED_NAME = new RegExp(String.raw`\([A-Z][\w'’-]*(?: [A-Z][\w'’-]*)*, (?:on )?${DATE}`)
/** A decision verb with its full date: "agreed on 3 Dec 2026", "approved 2026-12-03", "signed off (23 Dec 2026". */
const DATED_DECISION = new RegExp(
  String.raw`\b(?:agreed|approv(?:ed|es)|decid(?:ed|es)|chose|chosen|answered|signed off)\b[^.\n|]{0,40}?${DATE}`,
  'i'
)
/** A decision with its decider named: "decided by Robin". */
const DECIDED_BY =
  /\b[A-Z][a-z]+ (?:agrees|approves|decides|chooses|answers)\s*:|\b(?:[Aa]greed|[Aa]pproved|[Dd]ecided|[Cc]hosen|[Aa]nswered|[Ss]igned off) by [A-Z][a-z]+/
const FRONTMATTER = /^---\n([\s\S]*?)\n---(?:\n|$)/
/** Folders whose Markdown is another source's, a test input or knowledge rather than authored operational text. */
const NOT_OPERATIONAL = new Set([
  'node_modules',
  'vendor',
  'vendored',
  'fixtures',
  '__fixtures__',
  'testdata',
  'knowledge'
])

/** Whether a repository-relative path, or a folder above it, matches one of the declared globs. */
const matchesGlobs = (path: string, globs: readonly string[]): boolean => {
  const parts = path.split('/')
  return globs.some((glob) => {
    const matcher = new Bun.Glob(glob.replace(/\/+$/, ''))
    return parts.some((_, index) => matcher.match(parts.slice(0, index + 1).join('/')))
  })
}

/**
 * Whether a document is authored operational Markdown: any Markdown file except a changelog, a review artefact, a
 * fixture, vendored or knowledge material, or a path the repository declares as keeping every event in order.
 */
export const provenanceInScope = (path: string, options: ProvenanceOptions = {}): boolean => {
  if (!/\.md$/i.test(path)) return false
  const parts = path.split('/')
  const name = parts[parts.length - 1] ?? ''
  if (/^(?:CHANGELOG|HISTORY|RELEASES?)(?:\..+)?\.md$/i.test(name)) return false
  const folders = parts.slice(0, -1)
  if (
    folders.some(
      (part) =>
        NOT_OPERATIONAL.has(part) || /^changelogs?$/.test(part) || part === 'reviews' || part.endsWith('.review')
    )
  )
    return false
  if (options.chronology && matchesGlobs(path, options.chronology)) return false
  return true
}

/** Whether one line of prose carries a decision tag with its option letter, a dated name or a dated decision. */
export const provenanceLine = (line: string): boolean =>
  DECISION_TAG.test(line) || DATED_NAME.test(line) || DATED_DECISION.test(line) || DECIDED_BY.test(line)

/** Whether a commit subject carries a decision tag with its option letter. */
export const commitSubjectCarriesTag = (subject: string): boolean => DECISION_TAG.test(subject)

/** Each line of an authored operational document that carries a provenance tag, outside fenced blocks. */
export const provenanceTagHits = (
  path: string,
  content: string,
  options: ProvenanceOptions = {}
): readonly ProvenanceTagHit[] => {
  if (!provenanceInScope(path, options)) return []
  const frontmatter = FRONTMATTER.exec(content)
  const hits: ProvenanceTagHit[] = []
  let fence = ''
  const skip = frontmatter ? frontmatter[0].split('\n').length - 1 : 0
  for (const [index, line] of content.split('\n').entries()) {
    if (index < skip) continue
    const marker = /^\s*(`{3,}|~{3,})/.exec(line)?.[1]
    if (marker) {
      if (!fence) fence = marker[0]
      else if (marker[0] === fence) fence = ''
      continue
    }
    if (fence) continue
    if (provenanceLine(line)) hits.push({ path, line: index + 1, text: line.trim() })
  }
  return hits
}
