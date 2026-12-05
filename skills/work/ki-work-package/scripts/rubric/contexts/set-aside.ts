/**
 * Setting aside, read for FOLDER-11 and FOLDER-12. The owner's rule of 5 December 2026 (SETASIDE-NONE a) is that a
 * change is only ever open, done or cancelled, and that a question stays in its change's Open section until it is
 * answered, withdrawn, or cancelled with its change. Three things break it, each read here without writing anything:
 * a change document whose `ki-status` is neither open (`draft`, `review`, `agreed`, `rolling out`) nor closed (`done`,
 * `cancelled`), such as `on hold`; a change removed from its package while its last `ki-status` was still open, read
 * from the store's Git history when the repository has one and the change then carried a status; and a question marked parked or set aside in a change's
 * Open section, or moved to a Parked or Set-aside section. `replaced` is the retired spelling of `cancelled`, warned on.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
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

const git = (root: string, args: readonly string[]): string | undefined => {
  try {
    return execFileSync('git', ['-C', root, ...args], {
      encoding: 'utf8',
      maxBuffer: 256 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'ignore']
    })
  } catch {
    return undefined
  }
}

/**
 * The change documents removed from their package, newest removal first and each path once, as `[commit, path]`;
 * undefined when `root` is not a Git work tree with a history to read.
 */
const removedChanges = (root: string): readonly (readonly [string, string])[] | undefined => {
  if (!existsSync(join(root, '.git'))) return undefined
  const log = git(root, [
    'log',
    '--diff-filter=D',
    '--name-only',
    '--format=@@%H',
    '--',
    `:(glob)${WORK_DIRECTORY}/**/*.change.md`
  ])
  if (log === undefined) return undefined
  const seen = new Set<string>()
  const found: [string, string][] = []
  let commit = ''
  for (const line of log.split('\n')) {
    if (line.startsWith('@@')) commit = line.slice(2)
    else if (line !== '' && commit !== '' && !seen.has(line)) {
      seen.add(line)
      found.push([commit, line])
    }
  }
  return found
}

/**
 * Each change removed while its last `ki-status` was still open, or outside open and closed. A removal passes when the
 * change was `done`, `cancelled` or the retired `replaced`, or when its package still holds a change with the same title
 * and a closing status, because a bringing back renumbers a change that clashed. A path restored, or never gone from the
 * working tree, is not removed.
 */
export const removedOpenOutcomes = (root: string): AuditOutcome[] => {
  const removed = removedChanges(root)
  if (!removed) return []
  const outcomes: AuditOutcome[] = []
  for (const [commit, path] of removed) {
    if (existsSync(join(root, path))) continue
    const last = git(root, ['show', `${commit}^:${path}`])
    if (last === undefined) continue
    const { status, title } = changeIdentity(last)
    // A change with no readable `ki-status` shows no open state, so a removal of it is not detectable as open.
    if (status === undefined || CLOSED_STATUSES.includes(status) || status === RETIRED_STATUS) continue
    const folder = join(root, dirname(path))
    const closedAgain =
      title !== undefined &&
      existsSync(folder) &&
      changeDocuments(folder).some((name) => {
        const now = changeIdentity(readFileSync(join(folder, name), 'utf8'))
        return now.title === title && now.status !== undefined && CLOSED_STATUSES.includes(now.status)
      })
    if (closedAgain) continue
    outcomes.push({
      status: 'VIOLATION',
      level: 'FAIL',
      message: `this change was removed in ${commit.slice(0, 9)} while its last \`ki-status\` was ${status ?? 'absent'}, not \`done\` or \`cancelled\`: a change is closed, never removed open; bring it back from Git, close it in place as done or cancelled with its questions withdrawn, or keep it open`,
      subject: path
    })
  }
  return outcomes
}

const HEADING = /^(#{1,6})[ \t]+(.*?)[ \t]*$/
const OPEN_HEADING = /^(?:\d+(?:\.\d+)*\.?[ \t]+)?Open\b/i
const ASIDE_HEADING = /^(?:\d+(?:\.\d+)*\.?[ \t]+)?(?:Parked|Set[ -]aside)\b/i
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
