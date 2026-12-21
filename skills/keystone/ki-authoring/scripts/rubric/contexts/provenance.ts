/**
 * Provenance tags in rule text (standard-authoring.md 4.9): a decision id such as `NAME-STAYS a`, or a parenthesised
 * name and full date, in the live Markdown of a repository. History lives in Git and in a change document's own
 * decision list, so decision records, a change document's decision list and closed or archived records are not read.
 */

export type ProvenanceTagHit = { path: string; line: number; text: string }

const MONTH = 'January|February|March|April|May|June|July|August|September|October|November|December'
/** A decision id, upper-case words joined by hyphens, then the answer's letter. */
const DECISION_TAG = /\b[A-Z][A-Z0-9]*(?:-[A-Z0-9]+)+ [a-z]\b(?=\s*(?:[),;:.*]|\(|$))/
/** A name then a full date in brackets: `(Robin, 13 November 2026)`. */
const DATED_NAME = new RegExp(`\\([A-Z][\\w'’-]*(?: [A-Z][\\w'’-]*)*, (?:on )?\\d{1,2} (?:${MONTH}) 20\\d\\d`)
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

const field = (frontmatter: string, name: string): string | undefined =>
  new RegExp(`^${name}:[ \\t]*(.*)$`, 'm')
    .exec(frontmatter)?.[1]
    ?.trim()
    .replace(/^(['"])(.*)\1$/, '$2')

/** Whether a document is a decision record, a closed or archived record, or lives where either does. */
export const provenanceExempt = (path: string, content: string): boolean => {
  const parts = path.split('/')
  const name = parts[parts.length - 1] ?? ''
  if (
    /^(?:ADR|XDR|DDR)-/.test(name) ||
    parts.slice(0, -1).some((part) => ['decisions', 'archive', 'archived'].includes(part))
  )
    return true
  const frontmatter = FRONTMATTER.exec(content)?.[1] ?? ''
  if (field(frontmatter, 'ki-decision-type') !== undefined) return true
  return CLOSED.has((field(frontmatter, 'ki-status') ?? '').toLowerCase())
}

/** Each line of a live document that carries a provenance tag, outside fenced blocks and a change's decision list. */
export const provenanceTagHits = (path: string, content: string): readonly ProvenanceTagHit[] => {
  if (provenanceExempt(path, content)) return []
  const frontmatter = FRONTMATTER.exec(content)
  const change = /^change(?:@|$)/.test(field(frontmatter?.[1] ?? '', 'ki-document-type') ?? '')
  const hits: ProvenanceTagHit[] = []
  const lines = content.split('\n')
  let fence = ''
  let decisionLevel = 0
  const skip = frontmatter ? frontmatter[0].split('\n').length - 1 : 0
  for (const [index, line] of lines.entries()) {
    if (index < skip) continue
    const marker = /^\s*(`{3,}|~{3,})/.exec(line)?.[1]
    if (marker) {
      if (!fence) fence = marker[0]
      else if (marker[0] === fence) fence = ''
      continue
    }
    if (fence) continue
    const heading = /^(#{1,6})\s+(.*)$/.exec(line)
    if (change && heading) {
      const level = heading[1]?.length ?? 0
      if (decisionLevel > 0 && level <= decisionLevel) decisionLevel = 0
      if (decisionLevel === 0 && /decision/i.test(heading[2] ?? '')) decisionLevel = level
    }
    if (decisionLevel > 0) continue
    if (DECISION_TAG.test(line) || DATED_NAME.test(line)) hits.push({ path, line: index + 1, text: line.trim() })
  }
  return hits
}
