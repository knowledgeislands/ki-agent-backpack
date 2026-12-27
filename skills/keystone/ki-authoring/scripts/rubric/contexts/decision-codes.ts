/**
 * Decision codes outside documents (standard-authoring.md 4.9): a hyphenated question tag with its option letter, its
 * decider, or a full date beside a decision word, in the comments and test names of source files (see
 * `source-comments.ts`) and on a changelog's lines. Each hit is kind `tag`. Not read: code and string literals that
 * title no test, inline code, letters that list fixtures, test identifiers that end in a number, single-word tags, the
 * paths 4.9 exempts, declared chronology paths, and the check's own source and tests, whose examples are its subject.
 */
import { lstatSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { isHeld } from '../../shared/held-paths.ts'
import { changelogPath, DATE, exemptPath, type ProvenanceOptions, type ProvenanceTagHit } from './provenance.ts'
import { sourceLanguages, sourceTexts } from './source-comments.ts'

/** A hyphenated question tag, `SEATS-FIX`; a last part that is only digits makes it an identifier, `SANCT-EDIT-019`. */
const TAG = String.raw`\b[A-Z][A-Z0-9]*(?:-[A-Z0-9]+)*-(?!\d+\b)[A-Z0-9]+(?![\w-])`
/**
 * A tag as source text uses one: not inside a path, a URL or a variable (`a/SEATS-FIX`, `$X-Y`), and not an HTTP header
 * name, `X-API-KEY: a`.
 */
const SOURCE_TAG = String.raw`(?<![\w/.$@-])(?!X-)${TAG}`
const NAME = '[A-Z][a-z]+(?: [A-Z][a-z]+)?'
const DECIDES = '(?:decided|agreed|chose|chosen|answered|approved|signed off|picked)'
/** A lower-case option letter, a to h, standing alone: not the start of a word, a contraction or `e.g.`. */
const OPTION = String.raw`[a-h](?![\w'’]|\.\w)`
/** What follows a letter that answers a tag: the end, closing punctuation, a dash, or a word that carries the answer on. */
const AFTER_SPACE = String.raw`(?=\s*(?:$|[),;:.?!*\]"”’–—]|-(?:\s|$))|\s+(?:or|and|is|because|on|as|wins|chosen|stands|was|to|in|for|from|with|at|of|by|over|into)\b)`
/** After a colon or an arrow a label's own article ("NOTE-TO-SELF: a plan") is no answer, so fewer words carry it on. */
const AFTER_SEPARATOR = String.raw`(?=\s*(?:$|[),;:.?!*\]"”’–—]|-(?:\s|$))|\s+(?:or|and|because|wins|chosen|stands)\b)`
/**
 * A hyphenated tag with its option letter: `SEATS-FIX a`, `SEATS-FIX: a`, `SEATS-FIX -> b`, `SEATS-FIX (a)`. A single
 * upper-case word (`CDN A`, `JSON a`), an equals sign or slash (`ROUTES=a`, `a/b`) and `(c)` are not read in source.
 */
const TAG_LETTER = new RegExp(
  String.raw`${SOURCE_TAG}(?:[*_)\]]*\s*(?:[:→]|-+>|=+>)\s*${OPTION}${AFTER_SEPARATOR}|[*_)\]]*\s+${OPTION}${AFTER_SPACE}|[*_]*\s+\((?!c\))[a-h]\))`
)
/** A tag with its decider: `SEATS-FIX decided by Robin`, `SEATS-FIX: Robin agreed`. */
const TAG_DECIDER = new RegExp(
  String.raw`${SOURCE_TAG}[^.;\n]{0,40}?\b${DECIDES}\s+by\s+${NAME}|${SOURCE_TAG}[*_)\]]*\s*[:,(—–-]?\s*${NAME}\s+(?:has\s+)?${DECIDES}\b`
)
/** A tag with a full date close by: `SEATS-FIX 2026-12-03`, `SEATS-FIX decided 3 December 2026`. Read only beside a decision word. */
const TAG_DATED = new RegExp(String.raw`${SOURCE_TAG}[^.;\n]{0,30}?${DATE}`)
/** A tag with a name and full date in brackets, `SEATS-FIX (Robin, 3 Dec 2026)`, which names its decider by form. */
const TAG_NAMED_DATE = new RegExp(String.raw`${SOURCE_TAG}[*_]*\s*[([]\s*${NAME}\s*,\s*${DATE}`)
const DECISION_WORD = new RegExp(String.raw`\b${DECIDES}\b`, 'i')
/** Letters that list fixtures, "merges JSON a and b", "compares SHA a with SHA b": data, not an answer. */
const LETTER_LIST = /\b[a-h](?:\s*,\s*[a-h])*,?\s+(?:and|or|with|vs\.?|versus|to)\s+(?:[A-Z][\w-]*\s+)?[a-h]\b/g
/** Inline code quotes syntax rather than using it: "the tag format is `TAG a`". */
const INLINE_CODE = /`[^`\n]*`/g

/**
 * Whether a comment, test name or changelog line carries a decision code. A changelog line carries a dependency and its
 * date as a matter of course ("Bump REACT-DOM, Dependabot, 2026-12-03"), so a dated tag there needs a decision word.
 */
export const decisionCodeLine = (raw: string, where: 'source' | 'changelog' = 'source'): boolean => {
  const text = raw.replace(INLINE_CODE, ' ').replace(LETTER_LIST, ' ')
  if (TAG_LETTER.test(text) || TAG_DECIDER.test(text)) return true
  if (TAG_DATED.test(text) && DECISION_WORD.test(text)) return true
  return where === 'source' && TAG_NAMED_DATE.test(text)
}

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
  const hit = new Set(texts.filter(({ text }) => decisionCodeLine(text, scope)).map(({ line }) => line))
  return [...hit]
    .sort((left, right) => left - right)
    .map((line) => ({ path, line, text: (lines[line - 1] ?? '').trim(), kind: 'tag' as const }))
}

/** One folder a repository declares the whole-file reading skips, with the reason it gives. */
export type DecisionCodeException = { path: string; reason: string }
/** A declared entry the whole-file reading cannot honour, named by its path or by the key. */
export type DecisionCodeExceptionIssue = { entry: string; issue: string }
export type DecisionCodeExceptions = {
  honoured: readonly DecisionCodeException[]
  issues: readonly DecisionCodeExceptionIssue[]
}

const EXCEPTION_SHAPE =
  'must be an array of `{ path = "<folder>", reason = "<why>" }` tables under [skills.ki-authoring]'
const GLOB = /[*?[\]{}!]/

/**
 * Reads `decision_code_exceptions` under `[skills.ki-authoring]`: the folders the whole-file reading of source comments
 * and test names skips, each with its reason. An entry with no reason, a path that is not one existing folder inside the
 * repository, or a malformed entry is an issue and is not honoured, so the folder is still read. A held folder is
 * honoured without being looked at, since held scope is never opened.
 */
export const declaredDecisionCodeExceptions = (
  declared: unknown,
  repository: string,
  held: readonly string[] = []
): DecisionCodeExceptions => {
  if (declared === undefined) return { honoured: [], issues: [] }
  if (!Array.isArray(declared))
    return { honoured: [], issues: [{ entry: 'decision_code_exceptions', issue: EXCEPTION_SHAPE }] }
  const honoured: DecisionCodeException[] = []
  const issues: DecisionCodeExceptionIssue[] = []
  for (const entry of declared) {
    if (typeof entry !== 'object' || entry === null || Array.isArray(entry)) {
      issues.push({ entry: String(entry), issue: EXCEPTION_SHAPE })
      continue
    }
    const { path, reason } = entry as { path?: unknown; reason?: unknown }
    if (typeof path !== 'string' || path.trim() === '') {
      issues.push({ entry: 'decision_code_exceptions', issue: 'has an entry with no folder in `path`' })
      continue
    }
    const folder = path.replace(/^(?:\.\/)+/, '').replace(/\/+$/, '')
    if (typeof reason !== 'string' || reason.trim() === '') {
      issues.push({ entry: path, issue: 'must give its reason in `reason`' })
      continue
    }
    if (
      folder === '' ||
      folder === '.' ||
      folder.startsWith('/') ||
      folder.split('/').includes('..') ||
      GLOB.test(folder)
    ) {
      issues.push({
        entry: path,
        issue: 'must name one folder inside the repository, not a glob, the root or an outside path'
      })
      continue
    }
    if (!isHeld(held, folder)) {
      let folderExists = false
      try {
        const metadata = lstatSync(join(repository, folder))
        folderExists = metadata.isDirectory() && !metadata.isSymbolicLink()
      } catch {
        folderExists = false
      }
      if (!folderExists) {
        issues.push({ entry: path, issue: 'must name an existing folder, not a file, a link or a missing path' })
        continue
      }
    }
    honoured.push({ path: folder, reason: reason.trim() })
  }
  return { honoured, issues }
}

/** Whether a repository-relative path is inside one of the honoured exception folders. */
const excepted = (path: string, exceptions: readonly DecisionCodeException[]): boolean =>
  exceptions.some(({ path: folder }) => path === folder || path.startsWith(`${folder}/`))

/**
 * The decision codes in the comments and test names of the listed source files, each read whole: the audit's reading and
 * the on-demand `--all` reading. A held path, a declared exception folder, a link and anything that is not a regular file
 * are passed over unopened; a file whose name is no source language is not opened either. Changelogs are not read whole.
 */
export const wholeFileDecisionCodeHits = (
  root: string,
  paths: readonly string[],
  options: ProvenanceOptions & { held?: readonly string[]; exceptions?: readonly DecisionCodeException[] } = {}
): readonly ProvenanceTagHit[] => {
  const held = options.held ?? []
  const exceptions = options.exceptions ?? []
  return paths.flatMap((path) => {
    if (isHeld(held, path) || excepted(path, exceptions)) return []
    const named = /\.[^/.]+$/.test(path.split('/').pop() ?? '')
    if (named && decisionCodeScope(path, '', options) !== 'source') return []
    try {
      const metadata = lstatSync(join(root, path))
      if (!metadata.isFile() || metadata.isSymbolicLink()) return []
    } catch {
      return []
    }
    const content = readFileSync(join(root, path), 'utf8')
    return decisionCodeScope(path, content, options) === 'source' ? decisionCodeHits(path, content, options) : []
  })
}
