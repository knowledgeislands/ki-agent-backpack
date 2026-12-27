/**
 * Decision codes outside documents (standard-authoring.md 4.9): a question tag with its option letter, or a hyphenated
 * tag with a decider or a full date, in the comments and test names of source files (see `source-comments.ts`) and on
 * a changelog's lines. Each hit is kind `tag`. Not read: code and string literals that title no test, test identifiers
 * that end in a number, the paths 4.9 exempts, declared chronology paths, and the check's own source and tests, whose
 * examples are its subject.
 */
import {
  changelogPath,
  DATE,
  DECISION_TAG,
  exemptPath,
  type ProvenanceOptions,
  type ProvenanceTagHit
} from './provenance.ts'
import { sourceLanguages, sourceTexts } from './source-comments.ts'

/** A hyphenated question tag, `SEATS-FIX`; a last part that is only digits makes it an identifier, `SANCT-EDIT-019`. */
const TAG = String.raw`\b[A-Z][A-Z0-9]*(?:-[A-Z0-9]+)*-(?!\d+\b)[A-Z0-9]+(?![\w-])`
const NAME = '[A-Z][a-z]+(?: [A-Z][a-z]+)?'
const DECIDES = '(?:decided|agreed|chose|chosen|answered|approved|signed off|picked)'
/** A tag with a full date: `SEATS-FIX 2026-12-03`, `SEATS-FIX: 3 December 2026`, `SEATS-FIX (Robin, 3 Dec 2026)`. */
const TAG_DATED = new RegExp(
  String.raw`${TAG}[*\`_]*(?:\s*[:=—–]\s*|\s+-\s+|\s*,\s*(?:${NAME}\s*,\s*)?|\s+|\s*[([]\s*(?:${NAME}\s*,\s*)?)${DATE}`
)
/** A tag with its decider: `SEATS-FIX decided by Robin`, `SEATS-FIX: Robin agreed`. */
const TAG_DECIDER = new RegExp(
  String.raw`${TAG}[^.;\n]{0,40}?\b${DECIDES}\s+by\s+${NAME}|${TAG}[*\`_)\]]*\s*[:,(—–-]?\s*${NAME}\s+(?:has\s+)?${DECIDES}\b`
)

/** Whether a comment, test name or changelog line carries a decision code. */
export const decisionCodeLine = (text: string): boolean =>
  DECISION_TAG.test(text) || TAG_DATED.test(text) || TAG_DECIDER.test(text)

/** The check's own source and tests, in the backpack: their examples and fixtures are what the check is about. */
const CHECK_ITSELF =
  /^skills\/keystone\/ki-authoring\/scripts\/(?:provenance-added-lines|rubric\/contexts\/(?:provenance|decision-codes|source-comments))(?:\.test)?\.ts$/

/** Which reading a path gets: `source` for comments and test names, `changelog` for every line, or none. */
export const decisionCodeScope = (
  path: string,
  content: string,
  options: ProvenanceOptions = {}
): 'source' | 'changelog' | undefined => {
  if (CHECK_ITSELF.test(path) || exemptPath(path, options)) return undefined
  if (changelogPath(path)) return 'changelog'
  return sourceLanguages(path, content).length > 0 ? 'source' : undefined
}

/**
 * Each line of a source file's comments and test names, or of a changelog, that carries a decision code. The commit-time
 * check keeps the hits on added lines; a changelog is read only there, since its older lines are its record.
 */
export const decisionCodeHits = (
  path: string,
  content: string,
  options: ProvenanceOptions = {}
): readonly ProvenanceTagHit[] => {
  const scope = decisionCodeScope(path, content, options)
  if (scope === undefined) return []
  const lines = content.split('\n')
  const texts =
    scope === 'changelog' ? lines.map((text, index) => ({ line: index + 1, text })) : sourceTexts(path, content)
  const hit = new Set(texts.filter(({ text }) => decisionCodeLine(text)).map(({ line }) => line))
  return [...hit]
    .sort((left, right) => left - right)
    .map((line) => ({ path, line, text: (lines[line - 1] ?? '').trim(), kind: 'tag' as const }))
}
