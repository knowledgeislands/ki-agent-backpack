/**
 * Setting aside, read for FOLDER-11 and FOLDER-12. The rule is that a
 * change is only ever open, done or cancelled, and that a question stays in its change's Open section until it is
 * answered, withdrawn, or cancelled with its change. Three things break it, each read here without writing anything:
 * a change document whose `ki-status` is neither open (`draft`, `review`, `agreed`, `rolling out`) nor closed (`done`,
 * `cancelled`), such as `on hold`; a change removed while its Open Questions held a question, read from the store's Git
 * history; and a question marked parked or set aside in a change's Open section, or moved to a Parked or Set-aside section. `replaced` is the retired spelling of `cancelled`, warned on.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { isHeld } from '../../shared/held-paths.ts'
import type { AuditOutcome } from '../../shared/rubric.ts'
import { changeDocuments, type PackageFolder, WORK_DIRECTORY } from './work-package-layout.ts'

/** The statuses of a change still in hand. */
export const OPEN_STATUSES: readonly string[] = ['draft', 'review', 'agreed', 'rolling out']
/** The statuses of a change that has closed: finished, or cancelled with a note naming what replaced it, if anything. */
export const CLOSED_STATUSES: readonly string[] = ['done', 'cancelled']
/** The retired spelling of `cancelled`: read as closed, and warned on. */
export const RETIRED_STATUS = 'replaced'

const STATUS_LINE = /^ki-status:[ \t]*(.*?)[ \t]*$/m
const FRONT_MATTER = /^---\r?\n([\s\S]*?)\r?\n---/
const TITLE = /^# +(.+?)[ \t]*$/m

/** A change document's `ki-status` and H1 title, read from its text, either absent as undefined. */
export const changeIdentity = (text: string): { readonly status?: string; readonly title?: string } => {
  const front = FRONT_MATTER.exec(text)?.[1] ?? ''
  const raw = STATUS_LINE.exec(front)?.[1]
  const status = raw?.replace(/^["']|["']$/g, '').trim()
  const body = text.replace(FRONT_MATTER, '')
  return { status: status === '' ? undefined : status, title: TITLE.exec(body)?.[1] }
}

/** The change documents of a package whose `ki-status` is outside open and closed, `replaced` warned on only. */
export const changeStatusOutcomes = (folder: PackageFolder): AuditOutcome[] =>
  changeDocuments(folder.path).flatMap((name): AuditOutcome[] => {
    const { status } = changeIdentity(readFileSync(join(folder.path, name), 'utf8'))
    if (status === undefined || OPEN_STATUSES.includes(status) || CLOSED_STATUSES.includes(status)) return []
    const subject = join(folder.subject, name)
    if (status === RETIRED_STATUS)
      return [
        {
          status: 'VIOLATION',
          level: 'WARN',
          message:
            '`ki-status: replaced` is retired: write `cancelled`, with a closing note naming what replaced the change',
          subject
        }
      ]
    return [
      {
        status: 'VIOLATION',
        level: 'FAIL',
        message: `\`ki-status: ${status}\` sets the change aside: a change is only ever open (\`draft\`, \`review\`, \`agreed\` or \`rolling out\`), \`done\` or \`cancelled\``,
        subject
      }
    ]
  })

/** The longest the history walk may take, in milliseconds, before FOLDER-11 reads no removals rather than stall. */
const HISTORY_TIMEOUT = 30_000

const git = (root: string, args: readonly string[], input?: string): string | undefined => {
  try {
    return execFileSync('git', ['-C', root, '-c', 'core.quotepath=off', ...args], {
      encoding: 'utf8',
      input,
      maxBuffer: 256 * 1024 * 1024,
      stdio: ['pipe', 'pipe', 'ignore'],
      timeout: HISTORY_TIMEOUT
    })
  } catch {
    return undefined
  }
}

/**
 * When the rule takes effect, 5 December 2026 at 00:00 UTC, in Unix seconds.
 * A change removed before it is not reported; one removed on or after it is read.
 */
export const RULE_TAKES_EFFECT = Date.UTC(2026, 11, 5) / 1000

/** A change removed in one commit, at that commit's time in Unix seconds. */
interface Removal {
  readonly commit: string
  readonly time: number
  readonly path: string
}

/**
 * The change documents removed from their package, newest removal first and each path once; undefined when `root` is not a Git work tree with a history to read. Git's rename
 * detection runs, so a change moved or renumbered with most of its text kept is never read as removed.
 */
const removedChanges = (root: string, held: readonly string[]): readonly Removal[] | undefined => {
  // A held `work/`, or a wholly held repository, never reaches Git: not even the history is asked for.
  if (isHeld(held, WORK_DIRECTORY)) return undefined
  if (!existsSync(join(root, '.git'))) return undefined
  // Held entries inside `work/` are excluded from the walk itself, so Git is never asked for their history or blobs,
  // and the output is filtered again below, since a pathspec is the first line of defence, not the only one.
  const excludes = held
    .filter((entry) => entry.startsWith(`${WORK_DIRECTORY}/`))
    .map((entry) => `:(exclude,icase,literal)${entry}`)
  const log = git(root, [
    'log',
    '-M',
    '-l1000',
    '--diff-filter=D',
    '--name-status',
    '--format=@@%H %ct',
    '--',
    `:(glob)${WORK_DIRECTORY}/**/*.change.md`,
    ...excludes
  ])
  if (log === undefined) return undefined
  const commits: { commit: string; time: number; removed: string[] }[] = []
  for (const line of log.split('\n')) {
    if (line.startsWith('@@')) {
      const [commit = '', time = ''] = line.slice(2).split(' ')
      commits.push({ commit, time: Number(time), removed: [] })
    } else {
      const [kind, path] = line.split('\t')
      const current = commits.at(-1)
      if (!current || path === undefined) continue
      if (isHeld(held, path)) continue
      if (kind === 'D') current.removed.push(path)
    }
  }
  const seen = new Set<string>()
  const found: Removal[] = []
  for (const { commit, time, removed } of commits)
    for (const path of removed) {
      if (seen.has(path)) continue
      seen.add(path)
      found.push({ commit, time, path })
    }
  return found
}

/** Each object's text, read in one `git cat-file` call; a name Git cannot resolve reads as undefined. */
const showAll = (root: string, names: readonly string[]): readonly (string | undefined)[] | undefined => {
  if (names.length === 0) return []
  const raw = execBatch(root, names)
  if (raw === undefined) return undefined
  const texts: (string | undefined)[] = []
  let at = 0
  for (const _ of names) {
    const end = raw.indexOf(0x0a, at)
    if (end < 0) return undefined
    const header = raw.subarray(at, end).toString('utf8')
    const size = /^\S+ blob (\d+)$/.exec(header)?.[1]
    if (size === undefined) {
      texts.push(undefined)
      at = end + 1
      continue
    }
    const length = Number(size)
    texts.push(raw.subarray(end + 1, end + 1 + length).toString('utf8'))
    at = end + 1 + length + 1
  }
  return texts
}

const execBatch = (root: string, names: readonly string[]): Buffer | undefined => {
  try {
    return execFileSync('git', ['-C', root, 'cat-file', '--batch'], {
      input: `${names.join('\n')}\n`,
      maxBuffer: 256 * 1024 * 1024,
      stdio: ['pipe', 'pipe', 'ignore'],
      timeout: HISTORY_TIMEOUT
    })
  } catch {
    return undefined
  }
}

/** A title compared without case, punctuation or spacing. */
const titleKey = (title: string | undefined): string | undefined =>
  title
    ?.toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim() || undefined
/** Every change document in the work tree now, at any depth, as its path from `root`. */
const workChanges = (root: string, held: readonly string[], folder = WORK_DIRECTORY): string[] => {
  if (isHeld(held, folder)) return []
  const absolute = join(root, folder)
  if (!existsSync(absolute)) return []
  return readdirSync(absolute, { withFileTypes: true }).flatMap((entry) => {
    const path = `${folder}/${entry.name}`
    // A held folder or file is pruned by name, before it is stat'd, listed or read.
    if (isHeld(held, path) || entry.isSymbolicLink()) return []
    if (entry.isDirectory()) return workChanges(root, held, path)
    return entry.isFile() && entry.name.endsWith('.change.md') ? [path] : []
  })
}

const HEADING = /^(#{1,6})[ \t]+(.*?)[ \t]*$/
const OPEN_HEADING = /^(?:\d+(?:\.\d+)*\.?[ \t]+)?Open\b/i
const ASIDE_HEADING = /^(?:\d+(?:\.\d+)*\.?[ \t]+)?(?:Parked|Set[ -]aside)\b/i
const QUESTIONS_HEADING = /^(?:\d+(?:\.\d+)*\.?[ \t]+)?Questions\b/i
/** The text under a change document's Open section's Questions subsection, or '' when it has none. */
export const openQuestionsText = (text: string): string => {
  let openLevel: number | undefined
  let questionsLevel: number | undefined
  let fenced = false
  const lines: string[] = []
  for (const line of text.replace(FRONT_MATTER, '').split(/\r?\n/)) {
    if (/^[ \t]*(?:```|~~~)/.test(line)) fenced = !fenced
    const heading = fenced ? null : HEADING.exec(line)
    if (heading) {
      const level = heading[1]?.length ?? 0
      const words = heading[2] ?? ''
      if (questionsLevel !== undefined && level <= questionsLevel) questionsLevel = undefined
      if (openLevel !== undefined && level <= openLevel) openLevel = undefined
      if (openLevel === undefined && OPEN_HEADING.test(words)) openLevel = level
      else if (openLevel !== undefined && questionsLevel === undefined && QUESTIONS_HEADING.test(words))
        questionsLevel = level
      continue
    }
    if (questionsLevel !== undefined) lines.push(line)
  }
  return lines.join('\n').trim()
}

/** Whether a removed change's Open Questions held a question: anything but empty or opening `None`. */
const heldQuestion = (text: string): boolean => !/^(?:none\b[\s\S]*)?$/i.test(openQuestionsText(text))

/**
 * Each change removed, on or after the date the rule took effect, whose last version's Open Questions held a question:
 * a question for the owner must be answered, withdrawn or moved to a follow-up item before its change goes. A change
 * moved or renamed, or whose title stands in the work tree now, is not removed. Without a readable history, nothing is
 * read as removed.
 */
export const removedOpenOutcomes = (root: string, held: readonly string[] = []): AuditOutcome[] => {
  const removed = removedChanges(root, held)?.filter(
    ({ path, time }) =>
      !isHeld(held, path) && !existsSync(join(root, path)) && !(Number.isFinite(time) && time < RULE_TAKES_EFFECT)
  )
  if (!removed || removed.length === 0) return []
  const lasts = showAll(
    root,
    removed.map(({ commit, path }) => `${commit}^:${path}`)
  )
  if (!lasts) return []
  const titles = new Set(
    workChanges(root, held).map((path) => titleKey(changeIdentity(readFileSync(join(root, path), 'utf8')).title))
  )
  return removed.flatMap(({ commit, path }, index): AuditOutcome[] => {
    const last = lasts[index]
    if (last === undefined || !heldQuestion(last)) return []
    const key = titleKey(changeIdentity(last).title)
    if (key !== undefined && titles.has(key)) return []
    return [
      {
        status: 'VIOLATION',
        level: 'FAIL',
        message: `this change was removed in ${commit.slice(0, 9)} with a question left in its Open Questions: answer it, withdraw it or move it to a follow-up item before the change goes`,
        subject: path
      }
    ]
  })
}

const ITEM = /^[ \t]*(?:[-*]|\d+[.)])[ \t]+(.*)$/
/** A question's own mark of being set aside: a bracketed, bold or leading word, a status, or the old glyph. */
const ASIDE_MARK =
  /(?:\*\*|__|\[|\(|_)[ \t]*(?:parked|set[ -]aside)\b|^[ \t\W]*(?:parked|set[ -]aside)\b|status:[ \t]*(?:parked|set[ -]aside)\b|🅿/i

/**
 * What is wrong in one change document: a heading that is or begins with Parked or Set aside, and each item in its Open
 * section marked parked or set aside. Fenced code is skipped.
 */
export const parkedQuestionFindings = (text: string): readonly string[] => {
  const findings: string[] = []
  let fenced = false
  let openLevel: number | undefined
  for (const line of text.replace(FRONT_MATTER, '').split(/\r?\n/)) {
    if (/^[ \t]*(?:```|~~~)/.test(line)) {
      fenced = !fenced
      continue
    }
    if (fenced) continue
    const heading = HEADING.exec(line)
    if (heading) {
      const level = heading[1]?.length ?? 0
      const words = heading[2] ?? ''
      if (level > 1 && ASIDE_HEADING.test(words)) findings.push(`a "${words}" section`)
      if (openLevel !== undefined && level <= openLevel) openLevel = undefined
      if (openLevel === undefined && OPEN_HEADING.test(words)) openLevel = level
      continue
    }
    if (openLevel === undefined) continue
    const item = ITEM.exec(line)?.[1]
    if (item !== undefined && ASIDE_MARK.test(item))
      findings.push(`an open question marked parked or set aside: "${item.slice(0, 80)}"`)
  }
  return findings
}

/** The change documents of a package holding a parked or set-aside question. */
export const parkedQuestionOutcomes = (folder: PackageFolder): AuditOutcome[] =>
  changeDocuments(folder.path).flatMap((name): AuditOutcome[] => {
    const findings = parkedQuestionFindings(readFileSync(join(folder.path, name), 'utf8'))
    if (findings.length === 0) return []
    return [
      {
        status: 'VIOLATION',
        level: 'FAIL',
        message: `a question stays in its change's Open section until it is answered, withdrawn or cancelled with its change, never parked or set aside; this change document holds ${findings.join(' and ')}`,
        subject: join(folder.subject, name)
      }
    ]
  })
