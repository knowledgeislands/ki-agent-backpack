/**
 * No history in documents (standard-authoring.md 4.9). Three kinds of hit: `tag` (a decision tag with its option
 * letter, such as `NAME-STAYS a` or `FASTER a`, in any form; a name or a decision with a full date; a decider named),
 * `history` (history wording, or a full date in a change document's body) and `state` (an archive heading in meeting
 * minutes, an awaiting or approved state in a store record). Read: Markdown, and the comments of TOML and YAML. Git is
 * the only history. Not read: the exemptions 4.9 lists.
 */

export type ProvenanceKind = 'tag' | 'history' | 'state'
export type ProvenanceTagHit = { path: string; line: number; text: string; kind: ProvenanceKind }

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
/** An option letter, a to h, standing alone, not the start of a word or a contraction. */
const LETTER = String.raw`(?:[b-h](?![\w'’])|[aA](?![\w'’])${AFTER_WORD_LETTER})`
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
  'gi'
)
/** A decision with its decider named: "decided by Robin". A question word ("Who decides:") names no one. */
const DECIDED_BY =
  /\b(?!(?:Who|Whoever|Whom|Which|What)\b)[A-Z][a-z]+ (?:agrees|approves|decides|chooses|answers)\s*:|\b(?:[Aa]greed|[Aa]pproved|[Dd]ecided|[Cc]hosen|[Aa]nswered|[Ss]igned off) by [A-Z][a-z]+/g
/** What makes a decision still ahead: "if approved by", "once agreed", "to be decided". */
const FORWARD =
  /\b(?:if|when|once|until|unless|before|pending|awaits?|requires?|needs?|will|to be|must|should|shall|can|may|needs? to)\s+(?:\w+\s+){0,3}$/i
/** An external body's own approval, such as a regulator's or a funder's, which is a fact about the subject. */
const BODY =
  'Authority|Commission|Commissioner|Council|Board|Agency|Office|Ministry|Department|Regulator|Committee|Tribunal|Court|Government|Parliament|Ofcom|Ofsted|FCA|ICO|HMRC'
const EXTERNAL = new RegExp(
  String.raw`\b(?:by|from)\s+(?:the\s+)?(?:\w[\w&'’-]*\s+){0,3}(?:${BODY})\b|\b(?:${BODY})\s+(?:has |have |had )?(?:agreed|approv|decid|chose|signed)`,
  'i'
)
/** History wording; quoted and inline-code text is not read. */
const HISTORY_WORDS =
  /\b(?:formerly|was renamed|previously (?:called|named|known|was|were|had|used|stated|decided|agreed))\b/i
/** A reader-facing idiom, not an account of the document's own history. */
const READER_IDIOM = /\b(?:as|is|was|were) previously stated\b/gi
const ARCHIVE_HEADING = /^#{1,6}\s*(?:agreed|decided|decisions?|outcomes?)\b/i
const RECORD_STATE = /\b(?:awaiting|approved|sign-?off)\b/i
const FRONTMATTER = /^---\n([\s\S]*?)\n---(?:\n|$)/
/**
 * Folders whose Markdown is another source's, an inbound capture, a dated journal note, a test input or knowledge
 * rather than authored operational text.
 */
const NOT_OPERATIONAL = new Set([
  'node_modules',
  'vendor',
  'vendored',
  'fixtures',
  '__fixtures__',
  'testdata',
  'knowledge',
  'resources',
  'sources',
  'journal',
  '+'
])

/** Site copy and content describe their subject, an organisation's own past included: history wording is not read there. */
const SUBJECT_MATTER = /(?:^|\/)(?:content|public)\//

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
 * fixture, vendored, knowledge, source or inbound material, a journal note, or a path the repository declares as keeping every event in order.
 */
export const provenanceInScope = (path: string, options: ProvenanceOptions = {}): boolean => {
  if (!/\.(?:md|toml|ya?ml)$/i.test(path)) return false
  const parts = path.split('/')
  const name = parts[parts.length - 1] ?? ''
  if (/^(?:CHANGELOG|HISTORY|RELEASES?)(?:\..+)?\.md$/i.test(name)) return false
  const folders = parts.slice(0, -1)
  if (
    folders.some(
      (part) =>
        NOT_OPERATIONAL.has(part) ||
        /^sources-[\w-]+$/.test(part) ||
        /^changelogs?$/.test(part) ||
        part === 'reviews' ||
        part.endsWith('.review')
    )
  )
    return false
  if (options.chronology && matchesGlobs(path, options.chronology)) return false
  return true
}

/** Whether one line of prose carries a decision tag with its option letter, a dated name or a dated decision. */
export const provenanceLine = (line: string): boolean =>
  DECISION_TAG.test(line) ||
  DATED_NAME.test(line) ||
  [DATED_DECISION, DECIDED_BY].some((pattern) => pastDecision(line, pattern))

/** Whether a line holds a decision already made by this work: not one still ahead, nor an external body's. */
const pastDecision = (line: string, pattern: RegExp): boolean =>
  [...line.matchAll(pattern)].some((match) => !FORWARD.test(line.slice(0, match.index)) && !EXTERNAL.test(line))

/** Whether a line words how a document got to its state; text in backticks or double quotes is not read. */
export const historyLine = (line: string): boolean =>
  HISTORY_WORDS.test(line.replace(/`[^`]*`|"[^"]*"|“[^”]*”/g, '').replace(READER_IDIOM, ''))

/** Whether a commit subject carries a decision tag with its option letter. */
export const commitSubjectCarriesTag = (subject: string): boolean => DECISION_TAG.test(subject)

/** The kind of hit one body line is, if any. */
const lineKind = (path: string, line: string): ProvenanceKind | undefined => {
  if (provenanceLine(line)) return 'tag'
  if (/\.change\.md$/i.test(path) && new RegExp(DATE).test(line)) return 'history'
  if (!SUBJECT_MATTER.test(path) && historyLine(line)) return 'history'
  if (/(?:^|\/)meetings\//.test(path) && ARCHIVE_HEADING.test(line)) return 'state'
  if (/^record\/[^/]+\.md$/.test(path) && RECORD_STATE.test(line)) return 'state'
  return undefined
}

/** Each line of an authored operational document that carries a provenance hit, outside fenced blocks. */
export const provenanceTagHits = (
  path: string,
  content: string,
  options: ProvenanceOptions = {}
): readonly ProvenanceTagHit[] => {
  if (!provenanceInScope(path, options)) return []
  const hits: ProvenanceTagHit[] = []
  if (!/\.md$/i.test(path)) {
    for (const [index, line] of content.split('\n').entries()) {
      const comment = /(?:^|\s)#\s.*$/.exec(line)?.[0]
      if (comment && provenanceLine(comment)) hits.push({ path, line: index + 1, text: line.trim(), kind: 'tag' })
    }
    return hits
  }
  const frontmatter = FRONTMATTER.exec(content)
  const skip = frontmatter ? frontmatter[0].split('\n').length - 1 : 0
  let fence = ''
  for (const [index, line] of content.split('\n').entries()) {
    if (index < skip) {
      if (DECISION_TAG.test(line)) hits.push({ path, line: index + 1, text: line.trim(), kind: 'tag' })
      continue
    }
    const marker = /^\s*(`{3,}|~{3,})/.exec(line)?.[1]
    if (marker) {
      if (!fence) fence = marker[0]
      else if (marker[0] === fence) fence = ''
      continue
    }
    if (fence) continue
    const kind = lineKind(path, line)
    if (kind) hits.push({ path, line: index + 1, text: line.trim(), kind })
  }
  return hits
}
