/**
 * No history in documents (standard-authoring.md 4.9): a decision tag with its option letter, such as `NAME-STAYS a`
 * or the single word `FASTER a`, a name with a full date in brackets, and a decision with its full date, in any
 * authored operational Markdown document. Git is the only history. Not read: fenced blocks (protocol examples),
 * decision records, changelogs, archived material, active review artefacts (a `<name>.review/` folder or a `reviews/`
 * folder), test fixtures, vendored and knowledge material, and the paths a repository declares as keeping every event
 * in order, such as legal case records, under `chronology_paths` in `[skills.ki-authoring]` of its `.ki.toml`. A bare
 * tag heading an open question is not a breach.
 */

export type ProvenanceTagHit = { path: string; line: number; text: string }

export type ProvenanceOptions = {
  /** Repository-relative globs of material that keeps every event in order, declared in `.ki.toml`. */
  chronology?: readonly string[]
}

const MONTH = 'January|February|March|April|May|June|July|August|September|October|November|December'
const TAG_END = String.raw`(?=\s*(?:[),;:.*\]\`"”’]|\(|$))`
/**
 * A decision tag, upper-case words joined by hyphens or a single upper-case word of three or more letters, then the
 * answer's option letter and a closing mark.
 */
export const DECISION_TAG = new RegExp(
  String.raw`\b(?:[A-Z][A-Z0-9]*(?:-[A-Z0-9]+)+|[A-Z]{3,}[0-9]*) [a-e]\b${TAG_END}`
)
/** A name then a full date in brackets: `(Robin, 13 November 2026)`. */
const DATED_NAME = new RegExp(String.raw`\([A-Z][\w'’-]*(?: [A-Z][\w'’-]*)*, (?:on )?\d{1,2} (?:${MONTH}) 20\d\d`)
/** A decision verb with its full date: "agreed on 3 December 2026", "approved by Robin, 3 December 2026". */
const DATED_DECISION = new RegExp(
  String.raw`\b(?:agreed|approved|decided|chose|chosen|answered|signed off)\b[^.\n]{0,50}\b\d{1,2} (?:${MONTH}) 20\d\d`,
  'i'
)
const CLOSED = new Set([
  'done',
  'cancelled',
  'canceled',
  'closed',
  'archived',
  'superseded',
  'withdrawn',
  'obsolete',
  'rejected'
])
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
/** Folders a decision record, an archive or a changelog's own dated entries live in. */
const RECORD_FOLDERS = new Set(['decisions', 'archive', 'archived', 'changelog', 'changelogs'])

const field = (frontmatter: string, name: string): string | undefined =>
  new RegExp(`^${name}:[ \\t]*(.*)$`, 'm')
    .exec(frontmatter)?.[1]
    ?.trim()
    .replace(/^(['"])(.*)\1$/, '$2')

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
  if (folders.some((part) => NOT_OPERATIONAL.has(part) || part === 'reviews' || part.endsWith('.review'))) return false
  if (options.chronology && matchesGlobs(path, options.chronology)) return false
  return true
}

/** Whether a document is a decision record, a closed or archived record, or lives where either does. */
export const provenanceExempt = (path: string, content: string): boolean => {
  const parts = path.split('/')
  const name = parts[parts.length - 1] ?? ''
  if (/^(?:ADR|XDR|DDR)-/.test(name) || parts.slice(0, -1).some((part) => RECORD_FOLDERS.has(part))) return true
  const frontmatter = FRONTMATTER.exec(content)?.[1] ?? ''
  if (field(frontmatter, 'ki-decision-type') !== undefined) return true
  return CLOSED.has((field(frontmatter, 'ki-status') ?? '').toLowerCase())
}

/** Whether one line of prose carries a decision tag with its option letter, a dated name or a dated decision. */
export const provenanceLine = (line: string): boolean =>
  DECISION_TAG.test(line) || DATED_NAME.test(line) || DATED_DECISION.test(line)

/** Whether a commit subject carries a decision tag with its option letter. */
export const commitSubjectCarriesTag = (subject: string): boolean => DECISION_TAG.test(subject)

/** Each line of an authored operational document that carries a provenance tag, outside fenced blocks. */
export const provenanceTagHits = (
  path: string,
  content: string,
  options: ProvenanceOptions = {}
): readonly ProvenanceTagHit[] => {
  if (!provenanceInScope(path, options) || provenanceExempt(path, content)) return []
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
