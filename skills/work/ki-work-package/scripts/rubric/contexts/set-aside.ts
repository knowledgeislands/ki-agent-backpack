/**
 * Setting aside, read for FOLDER-11 and FOLDER-12. The owner's rule of 5 December 2026 (SETASIDE-NONE a) is that a
 * change is only ever open, done or cancelled, and that a question stays in its change's Open section until it is
 * answered, withdrawn, or cancelled with its change. Three things break it, each read here without writing anything:
 * a change document whose `ki-status` is neither open (`draft`, `review`, `agreed`, `rolling out`) nor closed (`done`,
 * `cancelled`), such as `on hold`; a change removed from its package while its last `ki-status` was still open, read
 * from the store's Git history when the repository has one and the change then carried a status, a move or rename
 * not counting as a removal; and a question marked parked or set aside in a change's Open section, or moved to a Parked or Set-aside section. `replaced` is the retired spelling of `cancelled`, warned on.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'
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
 * When the rule took effect, 5 December 2026 at 00:00 UTC, the day the owner decided SETASIDE-NONE a, in Unix seconds.
 * A change removed open before it is not reported, its history left in Git and not restored (SETASIDE-OLD a) unless it
 * held live work; one removed on or after it fails.
 */
export const RULE_TAKES_EFFECT = Date.UTC(2026, 11, 5) / 1000

/** A change removed in one commit, at that commit's time in Unix seconds, beside the change documents it added. */
interface Removal {
  readonly commit: string
  readonly time: number
  readonly path: string
  readonly added: readonly string[]
}

/**
 * The change documents removed from their package, newest removal first and each path once, each with the change
 * documents its commit added; undefined when `root` is not a Git work tree with a history to read. Git's rename
 * detection runs, so a change moved or renumbered with most of its text kept is never read as removed.
 */
const removedChanges = (root: string): readonly Removal[] | undefined => {
  if (!existsSync(join(root, '.git'))) return undefined
  const log = git(root, [
    'log',
    '-M',
    '-l1000',
    '--diff-filter=AD',
    '--name-status',
    '--format=@@%H %ct',
    '--',
    `:(glob)${WORK_DIRECTORY}/**/*.change.md`
  ])
  if (log === undefined) return undefined
  const commits: { commit: string; time: number; removed: string[]; added: string[] }[] = []
  for (const line of log.split('\n')) {
    if (line.startsWith('@@')) {
      const [commit = '', time = ''] = line.slice(2).split(' ')
      commits.push({ commit, time: Number(time), removed: [], added: [] })
    } else {
      const [kind, path] = line.split('\t')
      const current = commits.at(-1)
      if (!current || path === undefined) continue
      if (kind === 'D') current.removed.push(path)
      else if (kind === 'A') current.added.push(path)
    }
  }
  const seen = new Set<string>()
  const found: Removal[] = []
  for (const { commit, time, removed, added } of commits)
    for (const path of removed) {
      if (seen.has(path)) continue
      seen.add(path)
      found.push({ commit, time, path, added })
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

/** A change document's name without its number, `NN-<slug>.change.md` read as `<slug>`. */
const slugOf = (path: string): string => basename(path).replace(/^\d+-/, '')
/** A title compared without case, punctuation or spacing. */
const titleKey = (title: string | undefined): string | undefined =>
  title
    ?.toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim() || undefined
/** A work path's territory, `work/<territory>/…` read as `<territory>`. */
const territoryOf = (path: string): string => path.split('/')[1] ?? ''

/** Every change document in the work tree now, at any depth, as its path from `root`. */
const workChanges = (root: string, folder = WORK_DIRECTORY): string[] => {
  const absolute = join(root, folder)
  if (!existsSync(absolute)) return []
  return readdirSync(absolute, { withFileTypes: true }).flatMap((entry) => {
    if (entry.isSymbolicLink()) return []
    const path = `${folder}/${entry.name}`
    if (entry.isDirectory()) return workChanges(root, path)
    return entry.isFile() && entry.name.endsWith('.change.md') ? [path] : []
  })
}

/** The shortest commit prefix a reviewed-removal mark may use. */
const MARK_MINIMUM = 7

/** One reviewed-removal mark: a commit prefix and the file name of the one removed change document it names. */
type ReviewedRemoval = { readonly commit: string; readonly file: string }

/**
 * The removals a package's owner has reviewed, read from `ki-reviewed-removals` in the package's `_index.md` front
 * matter: a list of `<commit>:<file name>` entries, the commit a prefix of at least seven hexadecimal characters and the
 * file name that of one removed change document, such as `20-second.change.md`. A mark quiets only the removal of that
 * document in that commit: a bare commit names no document and marks nothing, and another document removed in the same
 * commit, or the same document removed in another commit, is still reported. A change is closed before it is removed,
 * so a mark is evidence the removal was reviewed, never a way to quiet the removals of a package. A missing entry file,
 * an unreadable front matter or a malformed entry marks nothing.
 */
const reviewedRemovals = (root: string, packagePath: string): readonly ReviewedRemoval[] => {
  const file = join(root, packagePath, '_index.md')
  if (!existsSync(file)) return []
  const front = FRONT_MATTER.exec(readFileSync(file, 'utf8'))?.[1]
  if (front === undefined) return []
  try {
    const marks = (Bun.YAML.parse(front) as Record<string, unknown> | null)?.['ki-reviewed-removals']
    if (!Array.isArray(marks)) return []
    return marks.flatMap((mark): ReviewedRemoval[] => {
      const match = /^([0-9a-f]+):([^/\\:]+\.change\.md)$/.exec(String(mark).trim().toLowerCase())
      return match?.[1] !== undefined && match[2] !== undefined && match[1].length >= MARK_MINIMUM
        ? [{ commit: match[1], file: match[2] }]
        : []
    })
  } catch {
    return []
  }
}

/**
 * Each change removed while its last `ki-status` was still open, or outside open and closed. A removal passes when the
 * change was `done`, `cancelled` or the retired `replaced`, or carried no `ki-status`, as older documents did. It also
 * passes when the change was moved or renamed rather than removed: Git saw it renamed; or a change of the same title
 * stands anywhere in the work tree now, open or closed, or was added by the removing commit; or a change of the same
 * slug, its number aside, stands in the same territory now or was added by the removing commit. A path restored, or
 * never gone from the working tree, is not removed. Without a readable history, in a repository without Git, a shallow
 * clone's missing parent or a walk past its time limit, nothing is read as removed. A removal committed before the rule
 * took effect, 5 December 2026, is not reported at all; one committed on or after that date fails. A removal its
 * package's `_index.md` lists in `ki-reviewed-removals`, by commit and document file name, is reviewed history and is not
 * reported; no other removal is quieted by it.
 */
export const removedOpenOutcomes = (root: string): AuditOutcome[] => {
  const removed = removedChanges(root)?.filter(({ path }) => !existsSync(join(root, path)))
  if (!removed || removed.length === 0) return []
  const lasts = showAll(
    root,
    removed.map(({ commit, path }) => `${commit}^:${path}`)
  )
  if (!lasts) return []
  const now = workChanges(root)
  const titles = new Set(now.map((path) => titleKey(changeIdentity(readFileSync(join(root, path), 'utf8')).title)))
  const slugs = new Set(now.map((path) => `${territoryOf(path)}/${slugOf(path)}`))
  const outcomes: AuditOutcome[] = []
  const marked = new Map<string, readonly ReviewedRemoval[]>()
  const open: { removal: Removal; status: string; title?: string }[] = []
  removed.forEach((removal, index) => {
    const last = lasts[index]
    if (last === undefined) return
    const { status, title } = changeIdentity(last)
    if (status === undefined || CLOSED_STATUSES.includes(status) || status === RETIRED_STATUS) return
    if (titles.has(titleKey(title)) && titleKey(title) !== undefined) return
    if (slugs.has(`${territoryOf(removal.path)}/${slugOf(removal.path)}`)) return
    open.push({ removal, status, title })
  })
  const added = [...new Set(open.flatMap(({ removal }) => removal.added.map((path) => `${removal.commit}:${path}`)))]
  const addedTexts = showAll(root, added) ?? []
  const addedTitle = new Map(
    added.map((name, index) => [name, titleKey(changeIdentity(addedTexts[index] ?? '').title)])
  )
  for (const { removal, status, title } of open) {
    const key = titleKey(title)
    const movedHere = removal.added.some(
      (path) =>
        slugOf(path) === slugOf(removal.path) ||
        (key !== undefined && addedTitle.get(`${removal.commit}:${path}`) === key)
    )
    if (movedHere) continue
    if (Number.isFinite(removal.time) && removal.time < RULE_TAKES_EFFECT) continue
    const folder = dirname(removal.path)
    const marks = marked.get(folder) ?? reviewedRemovals(root, folder)
    marked.set(folder, marks)
    if (
      marks.some((mark) => removal.commit.startsWith(mark.commit) && mark.file === basename(removal.path).toLowerCase())
    )
      continue
    outcomes.push({
      status: 'VIOLATION',
      level: 'FAIL',
      message: `this change was removed in ${removal.commit.slice(0, 9)} while its last \`ki-status\` was ${status}, not \`done\` or \`cancelled\`: a change is closed, never removed open; bring it back from Git, close it in place as done or cancelled with its questions withdrawn, keep it open, or, once the removal is reviewed and accepted as history, list ${removal.commit.slice(0, 9)}:${basename(removal.path)} under \`ki-reviewed-removals\` in the package's \`_index.md\``,
      subject: removal.path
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
