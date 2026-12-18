/**
 * Read-only discovery of a repository-specific push rule.
 *
 * Boundary: reads the root `AGENTS.md` and `CLAUDE.md` and the `[skills.ki-git]` table of the tracked `.ki.toml`
 * directly, never running Git. The estate rule, in the standard's push-rule section, is that finished, verified
 * work pushes to `main` without asking, the same in every repository, gated only by a recorded exception; a sentence that adds or removes a push
 * condition is a finding unless the tracked `.ki.toml` records an owner-granted `push-exception`.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { AuditOutcome } from '../../shared/rubric.ts'

export const PUSH_FILES = ['AGENTS.md', 'CLAUDE.md'] as const

export type PushSentence = { file: string; line: number; text: string }

export type PushException = { reason: string; granted: string }

export type PushExceptionEvidence =
  | { state: 'none' }
  | { state: 'recorded'; exception: PushException }
  | { state: 'malformed'; problem: string }

export type PushEvidence = {
  readonly sentences: readonly PushSentence[]
  readonly exception: PushExceptionEvidence
  /** Files that exist but could not be read or parsed, which leave their part unassessed. */
  readonly unread: readonly string[]
}

const read = (path: string): string | null | undefined => {
  try {
    return readFileSync(path, 'utf8')
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === 'ENOENT' ? null : undefined
  }
}

const APPROVER = `(?:approval|approve|word|permission|consent|sign-?off|say-?so|go-ahead|authori[sz]ation|confirmation)`

/**
 * Conservative push-condition forms. A sentence matches only when it speaks of pushing itself and sets a condition or
 * a ban on it; a plain mention of the estate rule, a force-push safety rule or a link to the standard does not.
 */
/** A ban names pushing itself, not an object of it such as secrets or a flag: the verb ends or takes a condition. */
const BAN_END = String.raw`(?=\s*(?:[.,;:!)]|$)|\s+(?:without|unless|until|before|except|anything|any\b|at\s+all|to\s+(?:the\s+)?(?:remote|origin|upstream)|changes|commits|code|work|yourself|directly|autonomously))`

const PATTERNS: readonly RegExp[] = [
  /\b(?:every|each|any|all)\s+(?:git\s+)?push(?:es)?\b[^.]*\b(?:needs?|requires?|must\s+(?:have|be)|depends?\s+on)\b/i,
  new RegExp(
    String.raw`\b(?:never|do\s+not|don't|must\s+not|may\s+not|cannot|can't|should\s+not)\s+(?:run\s+|use\s+)?(?:\w+\s+)?(?:git\s+)?push(?:es|ing)?${BAN_END}`,
    'i'
  ),
  /\bpush(?:es|ing)?\s+(?:is|are)\s+(?:forbidden|prohibited|banned|not\s+allowed|disallowed)\b/i,
  /\bonly\s+(?:the\s+)?\w+(?:\s+\w+)?\s+(?:may\s+|can\s+)?push(?:es)?\b/i,
  /\bask\b[^.]*\bbefore\s+(?:you\s+)?push(?:ing|es)?\b/i,
  /\bonly\s+push\b/i,
  /\bpush(?:es|ing)?\s+only\b/i,
  new RegExp(
    String.raw`\bpush(?:es|ing)?\b[^.]*\b(?:with|without|after|on|requires?|needs?)\b[^.]*\b${APPROVER}\b`,
    'i'
  ),
  new RegExp(String.raw`\b${APPROVER}\b[^.]*\b(?:before|to|for)\s+(?:any\s+|every\s+|each\s+)?push(?:ing|es)?\b`, 'i')
]

/**
 * A complete descriptive clause: a thing (a script, command or tool, or a pronoun or code span standing for one) that
 * never pushes. It states behaviour, not a rule for the agent, and ends where the push verb does, with at most a target.
 */
const DESCRIPTIVE_CLAUSE =
  /^(?:(?:\bit|\bthis|\bthat|\bwhich|\bthey|CODESPAN\d+END|(?:the|this|that|a|an)?\s*(?:\w+\s+)?(?:script|command|tool|task|recipe|hook|release|build|pipeline|workflow|job|CI))\s+(?:\w+\s+)?(?:never|does\s+not|doesn't|will\s+not|won't)\s+push(?:es)?(?:\s+(?:anything|to\s+(?:the\s+)?(?:remote|origin|upstream)|anywhere|by\s+itself|on\s+its\s+own))?)$/i

/** Clause boundaries: sentence punctuation and the conjunctions that join a second statement to a first. */
const CLAUSE_BOUNDARY = /\s*[,;:]\s*|\s+(?:and|but|so|then|yet|while|whereas|however)\s+|\s+[-–—]+\s+/i

/**
 * The sentence without its complete descriptive clauses, so a description of what a script does is exempt but an
 * imperative policy in the same sentence is still read: "The script never pushes and you must ask before pushing."
 * keeps its second clause. Code spans are masked while splitting, so a comma inside one never divides a clause.
 */
const withoutDescriptiveClauses = (sentence: string): string => {
  const spans: string[] = []
  const masked = sentence.replace(/`[^`]*`/g, (span) => `CODESPAN${spans.push(span) - 1}END`)
  return masked
    .split(CLAUSE_BOUNDARY)
    .filter((clause) => !DESCRIPTIVE_CLAUSE.test(clause.trim().replace(/[.!?]+$/, '')))
    .join(', ')
    .replace(/CODESPAN(\d+)END/g, (_, index: string) => spans[Number(index)] ?? '')
}

const SAFE = [
  /\bonly\s+(?:with|under|on)\s+(?:the\s+)?(?:owner'?s?\s+|session'?s?\s+)?authority\b/i,
  /\bforce[- ]?push/i,
  /--force/i,
  /standard-git\.md#431-the-estate-push-rule/i
]

const clean = (text: string): string =>
  text
    .replace(/`[^`]*`/g, (code) => (/push/i.test(code) ? code.replace(/`/g, '') : ''))
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_]{1,3}/g, '')
    .replace(/^\s*(?:[-*+]|\d+[.)])\s+/, '')
    .replace(/\s+/g, ' ')
    .trim()

/** Whether one sentence sets a repository-specific push condition. */
export const isPushRule = (sentence: string): boolean => {
  if (!/\bpush/i.test(sentence)) return false
  if (SAFE.some((pattern) => pattern.test(sentence))) return false
  const text = clean(withoutDescriptiveClauses(sentence))
  return /\bpush/i.test(text) && PATTERNS.some((pattern) => pattern.test(text))
}

/** The push-rule sentences of one file's text, skipping fenced code and headings. */
export const pushSentences = (file: string, text: string): readonly PushSentence[] => {
  const found: PushSentence[] = []
  let fenced = false
  for (const [index, line] of text.split('\n').entries()) {
    if (/^\s*(?:```|~~~)/.test(line)) {
      fenced = !fenced
      continue
    }
    if (fenced || /^\s*#/.test(line)) continue
    for (const sentence of line.split(/(?<=[.!?;])\s+/))
      if (isPushRule(sentence)) found.push({ file, line: index + 1, text: clean(sentence) })
  }
  return found
}

const validDate = (value: string): boolean => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return false
  const [, year, month, day] = match.map(Number) as [number, number, number, number]
  const date = new Date(Date.UTC(year, month - 1, day))
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
}

/** Validate the `push-exception` value of `[skills.ki-git]`. */
export const parsePushException = (value: unknown): PushExceptionEvidence => {
  if (value === undefined) return { state: 'none' }
  const shape = 'push-exception must be an inline table `{ reason = "...", granted = "YYYY-MM-DD" }`'
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return { state: 'malformed', problem: shape }
  const table = value as Record<string, unknown>
  const extra = Object.keys(table).filter((key) => key !== 'reason' && key !== 'granted')
  if (extra.length > 0)
    return { state: 'malformed', problem: `push-exception has unknown key ${extra.map((k) => `\`${k}\``).join(', ')}` }
  if (typeof table.reason !== 'string' || table.reason.trim() === '')
    return { state: 'malformed', problem: 'push-exception needs a non-empty `reason`' }
  if (typeof table.granted !== 'string' || !validDate(table.granted))
    return { state: 'malformed', problem: 'push-exception needs `granted` as a real date, `YYYY-MM-DD`' }
  return { state: 'recorded', exception: { reason: table.reason.trim(), granted: table.granted } }
}

export const pushEvidence = (repository: string): PushEvidence => {
  const sentences: PushSentence[] = []
  const unread: string[] = []
  for (const file of PUSH_FILES) {
    const text = read(join(repository, file))
    if (text === undefined) unread.push(file)
    else if (text !== null) sentences.push(...pushSentences(file, text))
  }
  let exception: PushExceptionEvidence = { state: 'none' }
  const config = read(join(repository, '.ki.toml'))
  if (config === undefined) unread.push('.ki.toml')
  else if (config !== null) {
    try {
      const document = Bun.TOML.parse(config) as Record<string, unknown>
      const skills = document.skills
      const table =
        skills && typeof skills === 'object' && !Array.isArray(skills)
          ? (skills as Record<string, unknown>)['ki-git']
          : undefined
      if (table && typeof table === 'object' && !Array.isArray(table))
        exception = parsePushException((table as Record<string, unknown>)['push-exception'])
    } catch {
      unread.push('.ki.toml')
    }
  }
  return { sentences, exception, unread }
}

/** One warning per push-rule sentence, unless an owner-granted exception is recorded. */
export const pushOutcomes = ({ push }: { readonly push: PushEvidence }): readonly AuditOutcome[] => {
  const notes: AuditOutcome[] = push.unread.map((file) => ({
    status: 'INFO',
    message: `unassessed: \`${file}\` exists but could not be read or parsed`
  }))
  const { exception } = push
  const malformed: AuditOutcome[] =
    exception.state === 'malformed'
      ? [
          {
            status: 'VIOLATION',
            level: 'WARN',
            subject: '.ki.toml',
            message: `${exception.problem}, so no exception is recorded`
          }
        ]
      : []
  if (exception.state === 'recorded')
    return [
      {
        status: 'PASS',
        message: `an owner-granted push exception is recorded in \`.ki.toml\` (granted ${exception.exception.granted}): ${exception.exception.reason}`
      },
      ...notes
    ]
  if (push.sentences.length > 0)
    return [
      ...push.sentences.map(
        (sentence): AuditOutcome => ({
          status: 'VIOLATION',
          level: 'WARN',
          subject: `${sentence.file}:${sentence.line}`,
          message: `${sentence.file} line ${sentence.line} sets a repository-specific push rule: "${sentence.text}"`
        })
      ),
      ...malformed,
      ...notes
    ]
  return [
    ...(malformed.length > 0
      ? malformed
      : [
          {
            status: 'PASS',
            message: 'no root `AGENTS.md` or `CLAUDE.md` sets a repository-specific push rule'
          } satisfies AuditOutcome
        ]),
    ...notes
  ]
}
