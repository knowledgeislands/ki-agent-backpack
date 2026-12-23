/**
 * Provenance tags in rule text (standard-authoring.md 4.9): a decision id such as `NAME-STAYS a`, or a parenthesised
 * name and full date, in the rule and guidance text of a repository: AGENTS.md, CLAUDE.md, souls, skills, standards
 * and, in a Cairn store, its bot and binding pages. History lives in Git and in a change document's own decision
 * list, so records, change documents, meetings, changelogs, roadmap items, inboxes and app docs are not read, nor are
 * decision records and closed or archived documents.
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

/**
 * Whether a document holds rule or guidance text: AGENTS.md, CLAUDE.md, SOUL.md, SKILL.md, a `references/` file under
 * a `skills/` tree, a `standard-*.md` standard and, in a Cairn store (`store`, set when STORE.md is at the repository
 * root), the root BOTS.md, BINDINGS.md and STORE.md and the pages directly in `bots/` and `bindings/`.
 */
export const provenanceInScope = (path: string, store = false): boolean => {
  const parts = path.split('/')
  const name = parts[parts.length - 1] ?? ''
  if (['AGENTS.md', 'CLAUDE.md', 'SOUL.md', 'SKILL.md'].includes(name) || /^standard-.+\.md$/.test(name)) return true
  const skills = parts.indexOf('skills')
  if (skills >= 0 && parts.slice(skills + 1, -1).includes('references') && /\.md$/i.test(name)) return true
  if (!store) return false
  if (parts.length === 1) return ['BOTS.md', 'BINDINGS.md', 'STORE.md'].includes(name)
  return parts.length === 2 && (parts[0] === 'bots' || parts[0] === 'bindings') && /\.md$/i.test(name)
}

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

/** Each line of a rule or guidance document that carries a provenance tag, outside fenced blocks and a change's decision list. */
export const provenanceTagHits = (path: string, content: string, store = false): readonly ProvenanceTagHit[] => {
  if (!provenanceInScope(path, store) || provenanceExempt(path, content)) return []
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
