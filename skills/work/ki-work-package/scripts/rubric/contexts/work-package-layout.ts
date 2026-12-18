/**
 * Where work packages live and what each holds, read for the `ki-work-package` STRUCTURE and FOLDER families: the
 * packages under `work/<territory>/<work id>/`, each with its sub-packages; each package against its closed list,
 * `_index.md`, `NN-<slug>.change.md` change documents, each one's draft file `NN-<slug>.<word>.md` at most, each
 * stand-alone HTML page `<name>.html` and each review image that a Markdown page beside it links, a `<slug>/` folder
 * of review images beside a change document, each image within its size limit, and sub-packages of the same shape;
 * whether its Changes section links every change document and sub-package; change documents due a tidy, by length or
 * a Decided section; finished work still standing; and the earlier copies of packages left in the retired working
 * areas. The listings name candidates; they are never permission to delete.
 */
import { type Dirent, existsSync, lstatSync, readdirSync, readFileSync } from 'node:fs'
import { basename, join, relative } from 'node:path'
import { isHeld } from '../../shared/held-paths.ts'
import type { AuditOutcome } from '../../shared/rubric.ts'
import { heldWhole, holdsBelow } from './held.ts'
import {
  CLOSED_STATUSES,
  changeIdentity,
  changeStatusOutcomes,
  parkedQuestionOutcomes,
  removedOpenOutcomes
} from './set-aside.ts'

/** The store's folder of packages, `work/<territory>/<work id>/`. */
export const WORK_DIRECTORY = 'work'
/** The package's entry file, its leading underscore sorting it first. */
export const ENTRY_FILE = '_index.md'
const KEBAB = '[a-z0-9]+(?:-[a-z0-9]+)*'
/** A change document, `NN-<slug>.change.md`, numbered in tens by group. */
export const CHANGE_DOCUMENT = new RegExp(`^\\d{2}-${KEBAB}\\.change\\.md$`)
/** A work document, `NN-<slug>.work.md`: the work being delivered, one row per item. */
export const WORK_DOCUMENT = new RegExp(`^\\d{2}-${KEBAB}\\.work\\.md$`)
/** The words a draft file never takes: `change`, `work`, and the file kinds the closed list bars. */
export const BARRED_DRAFT_WORDS = [
  'change',
  'work',
  'state',
  'decisions',
  'discussions',
  'messages',
  'brief',
  'report',
  'findings',
  'feedback'
] as const
/**
 * A change document's draft file, `NN-<slug>.<word>.md`, its number and slug the change document's and its word one
 * lower-case word outside {@link BARRED_DRAFT_WORDS}; the first group is the `NN-<slug>` stem it shares with its change
 * document.
 */
export const DRAFT_FILE = new RegExp(`^(\\d{2}-${KEBAB})\\.(?!(?:${BARRED_DRAFT_WORDS.join('|')})\\.md$)[a-z]+\\.md$`)
/** The folder of landed evidence directly in a package, beside its change documents. */
export const DONE_FOLDER = 'done'
/** A landed-evidence file in `done/`, `NN-<slug>.md`; the first group is the `NN-<slug>` stem of its change document. */
export const DONE_FILE = new RegExp(`^(\\d{2}-${KEBAB})\\.md$`)
/** The size above which a change document is flagged for a tidy, about 30 KB, in bytes. */
export const CHANGE_DOCUMENT_WARN_BYTES = 30 * 1024
/** The size above which an `_index.md` is flagged for a tidy, about 15 KB, in bytes. */
export const INDEX_WARN_BYTES = 15 * 1024
/** A stand-alone HTML page, `<name>.html`, admitted only where a Markdown page beside it links it. */
export const HTML_PAGE = /\.html$/
/** A territory folder's name, and a sub-package folder's slug. */
export const SLUG = new RegExp(`^${KEBAB}$`)
/** The retired working areas, in each of which a package left behind is an earlier copy, listed under the tidy. */
export const EARLIER_AREAS = ['_WORK', '_WORK_REVIEW', '_THREADS', '_CHECKPOINTS'] as const

/** One package or sub-package folder, with the id its place gives it. */
export type PackageFolder = {
  readonly path: string
  readonly subject: string
  readonly name: string
  readonly territory: string
  /** The id the folder's place gives it: its own name at the top, `<parent id>+<slug>` for a sub-package. */
  readonly expectedId: string
  readonly parent?: PackageFolder
}

export type Layout = {
  readonly packages: readonly PackageFolder[]
  readonly violations: readonly AuditOutcome[]
  /** Package folders never read because a held path lies at or below them, each as its path from the root. */
  readonly skipped: readonly string[]
}

/**
 * The prose words past which a change document is flagged for a tidy. A change document carries agreed change and its
 * open points, so one this long most likely still holds settled matter that belongs in its outline, its Steps or its
 * output; the figure is a prompt to tidy, not a hard limit.
 */
export const CHANGE_WORD_LIMIT = 1500

export type FolderOutcomes = {
  /** The held scope the folder checks did not read, reported as held, not evaluated. */
  readonly held: readonly string[]
  readonly closed: readonly AuditOutcome[]
  readonly finished: readonly AuditOutcome[]
  readonly changes: readonly AuditOutcome[]
  readonly tidy: readonly AuditOutcome[]
  /** Change documents past their size that hold a ticked step, and entry files past theirs, each to check for landed evidence. */
  readonly landed: readonly AuditOutcome[]
  readonly clauses: readonly AuditOutcome[]
  /** Change documents set aside by their status, or removed while open. */
  readonly aside: readonly AuditOutcome[]
  /** Questions parked or set aside, or moved to a Parked or Set-aside section. */
  readonly parked: readonly AuditOutcome[]
  /** Open changes whose Steps or Open section wait on a date. */
  readonly dated: readonly AuditOutcome[]
  /** Packages in a supervisor state with nothing for the owner to do now. */
  readonly supervisor: readonly AuditOutcome[]
  /** Held lines that run past one line, carry a date or parking words, or link a change that is missing or closed. */
  readonly waiting: readonly AuditOutcome[]
}

const physicalDirectory = (path: string): boolean =>
  existsSync(path) && !lstatSync(path).isSymbolicLink() && lstatSync(path).isDirectory()
export const physicalFile = (path: string): boolean =>
  existsSync(path) && !lstatSync(path).isSymbolicLink() && lstatSync(path).isFile()

/** A folder's entries, bar any a held path covers: a held name is neither stat'd nor opened, only left out. */
const entries = (folder: string, held: readonly string[] = [], root = ''): Dirent[] =>
  readdirSync(folder, { withFileTypes: true })
    .filter((entry) => held.length === 0 || !isHeld(held, relative(root, join(folder, entry.name))))
    .sort((left, right) => left.name.localeCompare(right.name))

const one = (outcomes: readonly AuditOutcome[], pass: string, absent?: string): readonly AuditOutcome[] => {
  if (absent) return [{ status: 'NOT_APPLICABLE', message: absent }]
  return outcomes.length > 0 ? outcomes : [{ status: 'PASS', message: pass }]
}

const plainFile = (entry: Dirent): boolean => entry.isFile() && !entry.isSymbolicLink()

/** A folder inside a package that is a sub-package: a physical directory named by a slug, holding its entry file. */
const isSubPackage = (folder: string, entry: Dirent): boolean =>
  entry.isDirectory() &&
  !entry.isSymbolicLink() &&
  entry.name !== DONE_FOLDER &&
  SLUG.test(entry.name) &&
  physicalFile(join(folder, entry.name, ENTRY_FILE))

/** A package folder and every sub-package below it, depth first. */
const withSubPackages = (folder: PackageFolder, root: string): PackageFolder[] => [
  folder,
  ...entries(folder.path)
    .filter((entry) => isSubPackage(folder.path, entry))
    .flatMap((entry) => {
      const path = join(folder.path, entry.name)
      return withSubPackages(
        {
          path,
          subject: relative(root, path),
          name: entry.name,
          territory: folder.territory,
          expectedId: `${folder.expectedId}+${entry.name}`,
          parent: folder
        },
        root
      )
    })
]

/**
 * The packages under `work/`, or undefined when it is absent: `work/` holds only territory folders, each only package
 * folders, each a physical directory holding its entry file, with no empty folder.
 */
export const workLayout = (root: string, held: readonly string[] = []): Layout | undefined => {
  // A held `work/`, or a wholly held repository, is decided before anything under the root is touched.
  if (isHeld(held, WORK_DIRECTORY)) return { packages: [], violations: [], skipped: [] }
  const directory = join(root, WORK_DIRECTORY)
  if (!existsSync(directory)) return undefined
  const subject = (path: string): string => relative(root, path)
  if (!physicalDirectory(directory))
    return {
      packages: [],
      violations: [{ status: 'VIOLATION', message: '`work/` must be a physical directory', subject: WORK_DIRECTORY }],
      skipped: []
    }
  const packages: PackageFolder[] = []
  const violations: AuditOutcome[] = []
  const skipped: string[] = []
  for (const territory of entries(directory, held, root)) {
    const area = join(directory, territory.name)
    if (!territory.isDirectory() || territory.isSymbolicLink()) {
      violations.push({
        status: 'VIOLATION',
        message: '`work/` holds only territory folders, each a physical directory',
        subject: subject(area)
      })
      continue
    }
    if (!SLUG.test(territory.name))
      violations.push({
        status: 'VIOLATION',
        message: "a territory folder is named by its territory, the first segment of its packages' ids",
        subject: subject(area)
      })
    const listed = entries(area, held, root)
    if (listed.length === 0 && !holdsBelow(held, subject(area)))
      violations.push({ status: 'VIOLATION', message: 'no empty folders: remove it', subject: subject(area) })
    for (const entry of listed) {
      const path = join(area, entry.name)
      // A package with a held path at or below it is read as one tree, so none of it is read.
      if (heldWhole(held, subject(path))) {
        skipped.push(subject(path))
        continue
      }
      if (!entry.isDirectory() || entry.isSymbolicLink()) {
        violations.push({
          status: 'VIOLATION',
          message: 'a territory folder holds only package folders, each a physical directory',
          subject: subject(path)
        })
        continue
      }
      if (!physicalFile(join(path, ENTRY_FILE))) {
        violations.push({
          status: 'VIOLATION',
          message: `a package folder holds its entry file, \`${ENTRY_FILE}\`, as a regular file`,
          subject: subject(path)
        })
        continue
      }
      packages.push(
        ...withSubPackages(
          { path, subject: subject(path), name: entry.name, territory: territory.name, expectedId: entry.name },
          root
        )
      )
    }
  }
  return { packages, violations, skipped }
}

/**
 * The draft files a package folder admits: each `NN-<slug>.<word>.md` that sits beside its change document
 * `NN-<slug>.change.md` and is that change document's only draft. A draft with no change document, and every draft of
 * a change document that has more than one, is left out.
 */
const admittedDrafts = (listed: readonly Dirent[]): ReadonlySet<string> => {
  const changes = new Set(
    listed.filter((entry) => plainFile(entry) && CHANGE_DOCUMENT.test(entry.name)).map((e) => e.name)
  )
  const drafts = new Map<string, string[]>()
  for (const entry of listed) {
    const stem = plainFile(entry) ? DRAFT_FILE.exec(entry.name)?.[1] : undefined
    if (stem && changes.has(`${stem}.change.md`)) drafts.set(stem, [...(drafts.get(stem) ?? []), entry.name])
  }
  return new Set([...drafts.values()].flatMap((names) => (names.length === 1 ? names : [])))
}

/**
 * An image a decision's review needs, PNG, SVG, JPEG, WebP or GIF, held beside the Markdown page that links it, or in
 * the folder named by a change document's slug, only while the decision is pending.
 */
export const REVIEW_IMAGE = /\.(?:png|svg|jpe?g|webp|gif)$/i
/** The size above which a review image warns, 1 MB, and above which it fails, 5 MB, in bytes. */
export const REVIEW_IMAGE_WARN_BYTES = 1_000_000
export const REVIEW_IMAGE_FAIL_BYTES = 5_000_000

/**
 * What a review-image folder holds outside its closed list, named relative to the package: anything but plain image
 * files, or the folder itself when it is empty.
 */
const reviewImageStray = (folder: string, name: string): readonly string[] => {
  const held = entries(join(folder, name))
  if (held.length === 0) return [`${name}/`]
  return held.flatMap((entry) =>
    plainFile(entry) && REVIEW_IMAGE.test(entry.name)
      ? []
      : [`${name}/${entry.name}${entry.isDirectory() && !entry.isSymbolicLink() ? '/' : ''}`]
  )
}

/**
 * The files a package folder admits by link: each plain stand-alone HTML page `<name>.html` and each plain review image
 * that a Markdown page of the folder's closed list, its `_index.md`, a change document or an admitted draft file, links
 * by its bare name. An HTML file or image no such page links is left out.
 */
const admittedLinked = (
  folder: string,
  listed: readonly Dirent[],
  drafts: ReadonlySet<string>
): ReadonlySet<string> => {
  const pages = listed
    .filter((entry) => plainFile(entry) && (HTML_PAGE.test(entry.name) || REVIEW_IMAGE.test(entry.name)))
    .map((entry) => entry.name)
  if (pages.length === 0) return new Set()
  const linked = new Set(
    listed
      .filter(
        (entry) =>
          plainFile(entry) && (entry.name === ENTRY_FILE || CHANGE_DOCUMENT.test(entry.name) || drafts.has(entry.name))
      )
      .flatMap((entry) => [...linkTargets(readFileSync(join(folder, entry.name), 'utf8'))])
  )
  return new Set(pages.filter((name) => linked.has(name)))
}

/**
 * What a `done/` folder holds outside its closed list, named relative to the package: any entry but a plain
 * `NN-<slug>.md` file whose change document `NN-<slug>.change.md` stands in the package, or the folder itself when it
 * is empty.
 */
const doneStray = (folder: string, listed: readonly Dirent[]): readonly string[] => {
  const held = entries(join(folder, DONE_FOLDER))
  if (held.length === 0) return [`${DONE_FOLDER}/`]
  const changes = new Set(
    listed.filter((entry) => plainFile(entry) && CHANGE_DOCUMENT.test(entry.name)).map((entry) => entry.name)
  )
  return held.flatMap((entry) => {
    const stem = plainFile(entry) ? DONE_FILE.exec(entry.name)?.[1] : undefined
    if (stem && changes.has(`${stem}.change.md`)) return []
    return [`${DONE_FOLDER}/${entry.name}${entry.isDirectory() && !entry.isSymbolicLink() ? '/' : ''}`]
  })
}

/**
 * Entries of a package folder outside its closed list: anything but `_index.md`, change documents, each change
 * document's one draft file beside it, each HTML page and review image a Markdown page beside it links, the
 * review-image folder named by a change document's slug, a `done/` folder of landed evidence each file of which has its
 * change document beside it, and sub-packages, each named relative to the package.
 */
export const packageStray = (folder: string): readonly string[] => {
  const listed = entries(folder)
  const drafts = admittedDrafts(listed)
  const linked = admittedLinked(folder, listed, drafts)
  const reviewFolders = new Set(reviewImageFolders(folder, listed))
  return listed.flatMap((entry) => {
    if (
      plainFile(entry) &&
      (entry.name === ENTRY_FILE || CHANGE_DOCUMENT.test(entry.name) || WORK_DOCUMENT.test(entry.name))
    )
      return []
    if (drafts.has(entry.name) || linked.has(entry.name)) return []
    if (isSubPackage(folder, entry)) return []
    if (entry.name === DONE_FOLDER && entry.isDirectory() && !entry.isSymbolicLink()) return doneStray(folder, listed)
    if (reviewFolders.has(entry.name)) return reviewImageStray(folder, entry.name)
    return [entry.isDirectory() && !entry.isSymbolicLink() ? `${entry.name}/` : entry.name]
  })
}

/** The review-image folders of a package: each physical folder named by a change document's slug, not a sub-package. */
const reviewImageFolders = (folder: string, listed = entries(folder)): readonly string[] => {
  const slugs = new Set(
    listed
      .filter((entry) => plainFile(entry) && CHANGE_DOCUMENT.test(entry.name))
      .map((entry) => entry.name.replace(/^\d{2}-/, '').replace(/\.change\.md$/, ''))
  )
  return listed
    .filter(
      (entry) => entry.isDirectory() && !entry.isSymbolicLink() && slugs.has(entry.name) && !isSubPackage(folder, entry)
    )
    .map((entry) => entry.name)
}

const megabytes = (bytes: number): string => `${(bytes / 1_000_000).toFixed(1)} MB`

/**
 * The admitted review images of a package folder, named relative to it: each one a Markdown page beside it links, then
 * each one in a review-image folder.
 */
const reviewImages = (folder: string): readonly string[] => {
  const listed = entries(folder)
  const beside = [...admittedLinked(folder, listed, admittedDrafts(listed))].filter((name) => REVIEW_IMAGE.test(name))
  const held = reviewImageFolders(folder, listed).flatMap((name) =>
    entries(join(folder, name))
      .filter((entry) => plainFile(entry) && REVIEW_IMAGE.test(entry.name))
      .map((entry) => join(name, entry.name))
  )
  return [...beside, ...held]
}

/**
 * The review images of a package over the size limit: above 1 MB warns and above 5 MB fails, so the store keeps large
 * binary files out of Git.
 */
export const reviewImageSizeOutcomes = (folder: PackageFolder): readonly AuditOutcome[] =>
  reviewImages(folder.path).flatMap((name): AuditOutcome[] => {
    const bytes = lstatSync(join(folder.path, name)).size
    if (bytes <= REVIEW_IMAGE_WARN_BYTES) return []
    const fails = bytes > REVIEW_IMAGE_FAIL_BYTES
    return [
      {
        status: 'VIOLATION',
        level: fails ? 'FAIL' : 'WARN',
        message: `a review image over ${fails ? '5 MB fails' : '1 MB warns'}, since the store keeps large binary files out of Git: this one is ${megabytes(bytes)}; shrink or crop it`,
        subject: join(folder.subject, name)
      }
    ]
  })

/** The change documents directly in a package folder. */
export const changeDocuments = (folder: string): readonly string[] =>
  entries(folder)
    .filter((entry) => plainFile(entry) && CHANGE_DOCUMENT.test(entry.name))
    .map((entry) => entry.name)

/** The sub-package folder names directly in a package folder. */
export const subPackages = (folder: string): readonly string[] =>
  entries(folder)
    .filter((entry) => isSubPackage(folder, entry))
    .map((entry) => entry.name)

/** The text of a body's `## <heading>` section, its deeper headings included, or undefined when it has none. */
export const sectionText = (body: string, heading: string): string | undefined => {
  const match = new RegExp(`^## ${heading}[ \\t]*$([\\s\\S]*?)(?=^# |^## |(?![\\s\\S]))`, 'm').exec(body)
  return match ? (match[1] ?? '') : undefined
}

/** The relative link targets in a text, each without its anchor or a leading `./`. */
const linkTargets = (text: string): ReadonlySet<string> =>
  new Set(
    Array.from(text.matchAll(/\]\(<?([^)\s>]+)>?(?:\s+"[^"]*")?\)/g), (match) =>
      (match[1] ?? '').split('#')[0]?.replace(/^\.\//, '')
    ).filter((target): target is string => Boolean(target))
  )

/** The change documents and sub-packages a package's Changes section does not link. */
export const unlinkedChanges = (folder: string): readonly string[] => {
  const text = sectionText(readFileSync(join(folder, ENTRY_FILE), 'utf8'), 'Changes') ?? ''
  const targets = linkTargets(text)
  return [
    ...changeDocuments(folder).filter((name) => !targets.has(name)),
    ...subPackages(folder)
      .filter((name) => ![name, `${name}/`, `${name}/${ENTRY_FILE}`].some((target) => targets.has(target)))
      .map((name) => `${name}/`)
  ]
}

// A field of the entry file, read under its `ki-` name or, until packages are swept, its older bare name.
const frontField = (path: string, field: string): string | undefined => {
  if (!existsSync(path)) return undefined
  const head = /^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(path, 'utf8'))?.[1] ?? ''
  const read = (name: string) => new RegExp(`^${name}:[ \\t]*['"]?([^'"\\n]*?)['"]?[ \\t]*$`, 'm').exec(head)?.[1]
  const value = read(`ki-${field}`) ?? read(field)
  return value === undefined || value === '' ? undefined : value
}

/**
 * Whether a finished work's package is still standing and so awaits its close-out, whatever its mark: no coordinator
 * reads a Finished work's package, so territory work closes it under the `ki-work-package` close-out.
 */
export const awaitsCloseOut = (folder: string): boolean => frontField(join(folder, ENTRY_FILE), 'state') === 'finished'

/** A fence's opening line: three or more backticks or tildes, then any info string such as a language tag. */
const FENCE_OPEN = /^ {0,3}(`{3,}|~{3,})(.*)$/
/** A fence's closing line: its marker alone, with no info string. */
const FENCE_CLOSE = /^ {0,3}(`{3,}|~{3,})[ \t]*$/
const ATX_HEADING = /^ {0,3}#{1,6}[ \t]+(.*?)(?:[ \t]+#+)?[ \t]*$/
/** A heading that is or begins with Decided, after any section number and emphasis, followed by no word character. */
const DECIDED = /^decided(?![\p{L}\p{N}_])/iu

/**
 * A document's body lines: front matter is set aside only when the document opens with a `---` line, a later `---` line
 * closes it, and what lies between is a YAML mapping; otherwise every line is body.
 */
const bodyLines = (text: string): string[] => {
  const lines = text.split(/\r?\n/)
  if (lines[0]?.trimEnd() !== '---') return lines
  const closing = lines.findIndex((line, index) => index > 0 && line.trimEnd() === '---')
  if (closing < 0) return lines
  try {
    const parsed: unknown = Bun.YAML.parse(lines.slice(1, closing).join('\n'))
    if (parsed !== null && (typeof parsed !== 'object' || Array.isArray(parsed))) return lines
  } catch {
    return lines
  }
  return lines.slice(closing + 1)
}

/** A line's text outside HTML comments, a `<!--` inside an inline code span opening none. */
const outsideComments = (line: string, state: { comment: boolean }): string => {
  let kept = ''
  let rest = line
  while (rest.length > 0) {
    if (state.comment) {
      const close = rest.indexOf('-->')
      if (close < 0) return kept
      rest = rest.slice(close + 3)
      state.comment = false
      continue
    }
    const span = /(`+)[\s\S]*?\1|<!--/.exec(rest)
    if (!span) return kept + rest
    if (span[0] !== '<!--') {
      kept += rest.slice(0, span.index + span[0].length)
      rest = rest.slice(span.index + span[0].length)
      continue
    }
    kept += rest.slice(0, span.index)
    rest = rest.slice(span.index + 4)
    state.comment = true
  }
  return kept
}

/** A change document's body lines outside front matter, fenced code and HTML comments. */
const proseLines = (text: string): string[] => {
  const lines: string[] = []
  const state = { comment: false }
  let fence: string | undefined
  for (const line of bodyLines(text)) {
    if (fence) {
      const close = FENCE_CLOSE.exec(line)?.[1]
      if (close && close[0] === fence[0] && close.length >= fence.length) fence = undefined
      continue
    }
    if (!state.comment) {
      const open = FENCE_OPEN.exec(line)
      if (open?.[1] && !(open[1][0] === '`' && open[2]?.includes('`'))) {
        fence = open[1]
        continue
      }
    }
    lines.push(outsideComments(line, state))
  }
  return lines
}

/** The prose words in lines: link text counts, link targets and bare punctuation such as table rules do not. */
const proseWords = (lines: readonly string[]): number =>
  lines
    .join('\n')
    .replace(/\]\([^)]*\)/g, ']')
    .replace(/<https?:[^>\s]*>/g, '')
    .split(/\s+/)
    .filter((token) => /[\p{L}\p{N}]/u.test(token)).length

/** The text of each heading that is or begins with Decided, at any level, its section number and emphasis aside. */
const decidedHeadings = (lines: readonly string[]): string[] =>
  lines.flatMap((line) => {
    const text = ATX_HEADING.exec(line)?.[1]
    if (text === undefined) return []
    const bare = text.replace(/^\d+(?:\.\d+)*\.?[ \t]+/, '').replace(/[*_`]/g, '')
    return DECIDED.test(bare) ? [text] : []
  })

/**
 * What marks a change document for a tidy: over {@link CHANGE_WORD_LIMIT} prose words, or a Decided section. Both mean
 * settled matter still stands in it that belongs in its outline or Steps, or that has landed and can go.
 */
export const changeTidy = (file: string): { readonly words: number; readonly decided: readonly string[] } => {
  const lines = proseLines(readFileSync(file, 'utf8'))
  return { words: proseWords(lines), decided: decidedHeadings(lines) }
}

/**
 * A Defer clause in its machine form: its holder, `owner`, `run/<name>` or an actor's name, then its release, `until` an
 * ISO date with an optional UTC time, `after` a link to the change document it waits on with an optional step, or `after`
 * plain text naming an external wait. It ends its item, so nothing follows it but trailing space. The groups are the
 * date, the hour, the minute, the link and the plain text, which must hold no Markdown link nor end in `(<n>)`.
 */
export const DEFER_CLAUSE =
  /^\*\*Defer:\*\* (?:owner|run\/[a-z0-9-]+|[A-Z][A-Za-z-]*) · (?:until (\d{4}-\d{2}-\d{2})(?: (\d{2}):(\d{2}) UTC)?|after \[[^\]]+\]\(([^)]+\.change\.md)\)(?: step \d+)?|after ([^[\s].*?))\s*$/

/** An owner Do clause in its machine form: the holder is fixed as `owner`, and it ends its item. */
export const DO_CLAUSE = /^\*\*Do:\*\* owner\s*$/

/**
 * A Blocked clause in its machine form: its holder as a Defer clause's, then `since` an ISO date with an optional UTC
 * time, then `on` what blocks it, plain text or a link to the change document it waits on with an optional step. It ends
 * its item. The groups are the date, the hour, the minute and the `on` text.
 */
export const BLOCKED_CLAUSE =
  /^\*\*Blocked:\*\* (?:owner|run\/[a-z0-9-]+|[A-Z][A-Za-z-]*) · since (\d{4}-\d{2}-\d{2})(?: (\d{2}):(\d{2}) UTC)? · on (\S.*?)\s*$/

/** An inline code span's placeholder in a prose item, its index in the item's file's spans between two private-use marks. */
const CODE_SPAN = /\uE000(\d+)\uE001/g

/** A line opening a list item, with its indentation. */
const LIST_ITEM = /^([ \t]*)(?:[-*+]|\d+[.)])[ \t]/

/**
 * The items of a change document's prose, each read whole: a list item with its continuation lines, lazy or indented,
 * up to the next list item, heading or blank line, and past a blank line only into lines indented beyond its marker;
 * a paragraph outside a list likewise runs to its blank line. Each inline code span stands as a {@link CODE_SPAN}
 * placeholder holding its index in `spans`, so a clause inside one is an example and is not read, while one inside a
 * clause's plain text keeps its place and is quoted back as written.
 */
const proseItems = (lines: readonly string[], spans: string[]): string[] => {
  const items: string[] = []
  let current: { indent: number; parts: string[] } | undefined
  let blank = false
  const close = () => {
    if (current) items.push(current.parts.join(' '))
    current = undefined
  }
  for (const raw of lines) {
    const line = raw.replace(/`[^`]*`/g, (span) => `\uE000${spans.push(span) - 1}\uE001`)
    if (!line.trim()) {
      blank = true
      continue
    }
    const marker = LIST_ITEM.exec(line)
    const indent = line.length - line.trimStart().length
    const continues = current !== undefined && !marker && !ATX_HEADING.test(line) && (!blank || indent > current.indent)
    if (continues) current?.parts.push(line.trim())
    else {
      close()
      current = { indent: marker ? (marker[1] ?? '').length : indent, parts: [line.trim()] }
    }
    blank = false
  }
  close()
  return items
}

/** Whether an ISO date, with an optional hour and minute, names a real moment: a calendar date, hour 00-23, minute 00-59. */
const realMoment = (date: string, hour?: string, minute?: string): boolean => {
  const [year, month, day] = date.split('-').map(Number)
  const moment = new Date(Date.UTC(year ?? 0, (month ?? 0) - 1, day ?? 0))
  const calendar = moment.getUTCFullYear() === year && moment.getUTCMonth() + 1 === month && moment.getUTCDate() === day
  return calendar && (hour === undefined || (Number(hour) <= 23 && Number(minute) <= 59))
}

/** A Blocked clause's `on`, where it is a link: the change document it waits on, an optional step after it. */
const BLOCKED_LINK = /^\[[^\]]+\]\(([^)]+\.change\.md)\)(?: step \d+)?$/
/** A Markdown link anywhere in a Blocked clause's `on`, which then must be {@link BLOCKED_LINK} whole. */
const MARKDOWN_LINK = /\[[^\]]*\]\([^)]*\)/
/** A plain-text Defer release ending in a parenthesised number, which reads as a change document's `(<n>)`. */
const PLAIN_NUMBER_END = /\(\d+\)$/

/** What is wrong with a clause's link to the change document it waits on: not a relative path, or reaching none. */
const linkFinding = (file: string, clause: string, target: string): readonly string[] => {
  if (/^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith('/'))
    return [`a ${clause} link is not a relative path to a change document: "${target}"`]
  const path = join(file, '..', target)
  return physicalFile(path) && CHANGE_DOCUMENT.test(basename(path))
    ? []
    : [`a ${clause} link reaches no change document: "${target}"`]
}

/** What is wrong with one item's Defer clause, read from it to the item's end. */
const deferClauseFindings = (file: string, clause: string): readonly string[] => {
  const match = DEFER_CLAUSE.exec(clause)
  if (!match) return [`a Defer clause not in its machine form, ending its item: "${clause}"`]
  const [, date, hour, minute, target, plain] = match
  if (date !== undefined)
    return realMoment(date, hour, minute) ? [] : [`a Defer clause whose date names no real moment: "${clause}"`]
  if (plain !== undefined)
    return MARKDOWN_LINK.test(plain) || PLAIN_NUMBER_END.test(plain)
      ? [`a Defer clause not in its machine form, ending its item: "${clause}"`]
      : []
  return target === undefined ? [] : linkFinding(file, 'Defer clause whose `after`', target)
}

/** What is wrong with one item's Blocked clause, read from it to the item's end. */
const blockedClauseFindings = (file: string, clause: string): readonly string[] => {
  const match = BLOCKED_CLAUSE.exec(clause)
  const on = match?.[4]
  const link = on === undefined ? null : BLOCKED_LINK.exec(on)
  if (!match || on === undefined || (!link && MARKDOWN_LINK.test(on)))
    return [`a Blocked clause not in its machine form, ending its item: "${clause}"`]
  const [, date = '', hour, minute] = match
  if (!realMoment(date, hour, minute)) return [`a Blocked clause whose date names no real moment: "${clause}"`]
  return link?.[1] === undefined ? [] : linkFinding(file, 'Blocked clause whose `on`', link[1])
}

/** The clause kinds an item may carry, each with the mark that opens it; an item carries at most one. */
const CLAUSE_MARKS = [
  ['Do', '**Do:**'],
  ['Defer', '**Defer:**'],
  ['Blocked', '**Blocked:**']
] as const

/**
 * What is wrong with each Do, Defer or Blocked clause of a change document, each item read whole: two kinds on one
 * item, more than one of a kind, one not in its machine form or not at its item's end, a date that names no real
 * moment, or a link that is not a relative path to an existing change document.
 */
export const clauseFindings = (file: string): readonly string[] => {
  const spans: string[] = []
  const written = (finding: string): string =>
    finding.replace(CODE_SPAN, (_, index: string) => spans[Number(index)] ?? '')
  return proseItems(proseLines(readFileSync(file, 'utf8')), spans).flatMap((text) => {
    const present = CLAUSE_MARKS.map(([kind, mark]) => ({ kind, mark, count: text.split(mark).length - 1 })).filter(
      ({ count }) => count > 0
    )
    const first = present[0]
    if (!first) return []
    const at = Math.min(...present.map(({ mark }) => text.indexOf(mark)))
    const clause = text.slice(at).trim()
    if (present.length > 1) {
      const names = present.map(({ kind }) => `a ${kind}`)
      const last = names.pop()
      return [written(`both ${names.join(', ')} and ${last} clause on one item: "${clause}"`)]
    }
    if (first.count > 1) return [written(`more than one ${first.kind} clause on one item: "${clause}"`)]
    if (first.kind === 'Do')
      return DO_CLAUSE.test(clause)
        ? []
        : [written(`a Do clause not in its machine form, ending its item: "${clause}"`)]
    return (first.kind === 'Defer' ? deferClauseFindings(file, clause) : blockedClauseFindings(file, clause)).map(
      written
    )
  })
}

const clauseOutcomes = (folder: PackageFolder): AuditOutcome[] =>
  changeDocuments(folder.path).flatMap((name) =>
    clauseFindings(join(folder.path, name)).map((finding) => ({
      status: 'VIOLATION' as const,
      message: `this change document holds ${finding}; write \`**Defer:** <holder> · until <YYYY-MM-DD>[ <HH:MM> UTC]\`, \`**Defer:** <holder> · after [<change title> (<n>)](<path>.change.md)[ step <k>]\`, \`**Defer:** <holder> · after <plain text>\`, \`**Do:** owner\` or \`**Blocked:** <holder> · since <YYYY-MM-DD>[ <HH:MM> UTC] · on <what blocks it>\`, one only, at the end of its question or step`,
      subject: join(folder.subject, name)
    }))
  )

const SECTION_HEADING = /^(#{1,6})[ \t]+(?:\d+(?:\.\d+)*\.?[ \t]+)?(.*?)[ \t]*$/
const WAIT_SECTION = /^(?:Steps|Open)\b/i
/** A Defer clause that waits until a date, the legacy form a dated wait took. */
const DEFER_UNTIL = /\*\*Defer:\*\*[^·]*·\s*until\s+\d{4}-\d{2}-\d{2}/
const MONTHS = 'January|February|March|April|May|June|July|August|September|October|November|December'
/** A `Waits on:` note, bold or not, that opens with a date, ISO or written out, as `Waits on: 2026-12-18`. */
const WAITS_ON_DATE = new RegExp(
  `Waits on:\\*{0,2}\\s*(?:(?:until|on|from|after|not before) )?(?:\\d{4}-\\d{2}-\\d{2}|\\d{1,2}(?:st|nd|rd|th)? (?:${MONTHS})\\b|(?:${MONTHS}) \\d{1,2}\\b)`
)

/**
 * The unticked items in the Steps and Open sections of a change document that wait on a date: a Defer clause `until`
 * an ISO date, or a `Waits on:` note that opens with a date. Fenced code, ticked steps and inline code are not read.
 * A long item is quoted by its opening and the dated clause, so the finding shows the date it waits on.
 */
export const datedWaitFindings = (text: string): readonly string[] => {
  const spans: string[] = []
  const found: string[] = []
  let level: number | undefined
  let lines: string[] = []
  const flush = () => {
    for (const item of proseItems(lines, spans)) {
      if (/^\[[xX]\]/.test(item.replace(/^(?:[-*+]|\d+[.)])\s+/, '').trim())) continue
      const wait = DEFER_UNTIL.exec(item) ?? WAITS_ON_DATE.exec(item)
      if (!wait) continue
      const whole = item.replace(CODE_SPAN, (_, index: string) => spans[Number(index)] ?? '')
      found.push(whole.length <= 100 ? whole : `${whole.slice(0, 60)} … ${wait[0]}`)
    }
    lines = []
  }
  for (const line of proseLines(text)) {
    const heading = SECTION_HEADING.exec(line)
    if (heading) {
      const depth = heading[1]?.length ?? 0
      if (level !== undefined && depth <= level) {
        flush()
        level = undefined
      }
      if (level === undefined && WAIT_SECTION.test(heading[2] ?? '')) level = depth
      continue
    }
    if (level !== undefined) lines.push(line)
  }
  flush()
  return found
}

const datedWaitOutcomes = (folder: PackageFolder): AuditOutcome[] =>
  changeDocuments(folder.path).flatMap((name): AuditOutcome[] => {
    const text = readFileSync(join(folder.path, name), 'utf8')
    const { status } = changeIdentity(text)
    if (status !== undefined && CLOSED_STATUSES.includes(status)) return []
    return datedWaitFindings(text).map((item) => ({
      status: 'VIOLATION' as const,
      level: 'WARN' as const,
      message: `this open change waits on a date: "${item}"; no change in a package waits on a date, so write the work that can only move later as a dated roadmap checkpoint, which brings it back into play at that date, and close the change or keep in it only work that can move now`,
      subject: join(folder.subject, name)
    }))
  })

/** The states that mean only that the owner has something to do now. */
const SUPERVISOR_STATES: readonly string[] = ['with-supervisor', 'handoff-to-supervisor']
const STATE_LINE = /^ki-state:[ \t]*(.*?)[ \t]*$/m
const FRONT_MATTER_BLOCK = /^---\r?\n([\s\S]*?)\r?\n---/
/** A question in an Open section with nothing in it to answer, as `None.` */
const NOTHING = /^(?:[-*+]|\d+[.)])?\s*(?:none|nothing)\b[.\s]*$/i

/** A package's `ki-state`, read from its `_index.md`, or undefined when it has none. */
const packageState = (folder: PackageFolder): string | undefined => {
  const path = join(folder.path, ENTRY_FILE)
  if (!physicalFile(path)) return undefined
  const front = FRONT_MATTER_BLOCK.exec(readFileSync(path, 'utf8'))?.[1] ?? ''
  const raw = STATE_LINE.exec(front)?.[1]
    ?.replace(/^["']|["']$/g, '')
    .trim()
  return raw === '' ? undefined : raw
}

/**
 * Whether a change document holds something for the owner now: an unticked step carrying a `**Do:** owner` clause, or an
 * item of its Open section's Questions, or of the Open section itself where it has no subsections, with no Defer or
 * Blocked clause (gaps and consequences are not questions). Ticked steps, fenced code and inline code are
 * not read.
 */
export const ownerWorkFindings = (text: string): readonly string[] => {
  const spans: string[] = []
  const found: string[] = []
  let level: number | undefined
  let section = ''
  let sub = ''
  let lines: string[] = []
  const flush = () => {
    for (const item of proseItems(lines, spans)) {
      if (!LIST_ITEM.test(item)) continue
      const bare = item.replace(LIST_ITEM, '').trim()
      if (/^\[[xX]\]/.test(bare) || NOTHING.test(item) || /\*\*(?:Defer|Blocked):\*\*/.test(item)) continue
      if (
        (section === 'open' && (sub === '' || /^questions/i.test(sub))) ||
        (/^\[ \]/.test(bare) && /\*\*Do:\*\* owner/.test(item))
      )
        found.push(bare)
    }
    lines = []
  }
  for (const line of proseLines(text)) {
    const heading = SECTION_HEADING.exec(line)
    if (heading) {
      const depth = heading[1]?.length ?? 0
      if (level !== undefined && depth <= level) {
        flush()
        level = undefined
      } else if (level !== undefined) {
        flush()
        sub = heading[2] ?? ''
        continue
      }
      if (level === undefined && WAIT_SECTION.test(heading[2] ?? '')) {
        level = depth
        sub = ''
        section = /^open/i.test(heading[2] ?? '') ? 'open' : 'steps'
      }
      continue
    }
    if (level !== undefined) lines.push(line)
  }
  flush()
  return found
}

/** Whether a package, or any sub-package beneath it, has an open change with something for the owner now. */
const ownerHasWork = (folder: PackageFolder, all: readonly PackageFolder[]): boolean =>
  all
    .filter((member) => member.path === folder.path || member.path.startsWith(`${folder.path}/`))
    .some((member) =>
      changeDocuments(member.path).some((name) => {
        const text = readFileSync(join(member.path, name), 'utf8')
        const { status } = changeIdentity(text)
        return (status === undefined || !CLOSED_STATUSES.includes(status)) && ownerWorkFindings(text).length > 0
      })
    )

const supervisorOutcomes = (folder: PackageFolder, all: readonly PackageFolder[]): AuditOutcome[] => {
  const state = packageState(folder)
  if (state === undefined || !SUPERVISOR_STATES.includes(state) || ownerHasWork(folder, all)) return []
  return [
    {
      status: 'VIOLATION' as const,
      level: 'WARN' as const,
      message: `this package is \`${state}\` with nothing for the owner to do now: no open change holds a question in its Open section, or a step with \`**Do:** owner\`, that lacks a Defer clause; a supervisor state means only that the owner has something to do now, so set it \`with-worker\` if its bot has the next move, otherwise close the package, a waiting work record keeping its trigger as a roadmap checkpoint and a waiting external or life task going to the Harbour`,
      subject: join(folder.subject, ENTRY_FILE)
    }
  ]
}

const HELD_HEADING = /^Held\b/i
/** An ISO date, or a day and month written out, anywhere in a Held line. A heuristic: it can miss other wordings. */
const HELD_DATE = new RegExp(
  `\\d{4}-\\d{2}-\\d{2}|\\b\\d{1,2}(?:st|nd|rd|th)? (?:${MONTHS})\\b|\\b(?:${MONTHS}) \\d{1,2}\\b`
)
/** Words that say a Held line is parked or set aside. A heuristic: it reads words, not meaning. */
const HELD_PARKING = /\b(?:parked|set[ -]aside|on hold)\b/i
const HELD_CHANGE_LINK = /\]\(([^)\s#]+\.change\.md)(?:#[^)\s]*)?\)/g

/**
 * What is wrong with the lines of an `_index.md` Held section, read only from what the entry file's form supplies: a
 * line that runs to more than one line of text, a date in it, the words parked, set aside or on hold, and a link to a
 * change document in the package that is missing or closed. Fenced code and inline code are not read. A line with no
 * link is not checked for its release condition or its receiver, which the format does not mark.
 */
export const heldFindings = (text: string, folder: string): readonly string[] => {
  const findings: string[] = []
  let level: number | undefined
  const items: string[][] = []
  for (const line of proseLines(text)) {
    const heading = SECTION_HEADING.exec(line)
    if (heading) {
      const depth = heading[1]?.length ?? 0
      if (level !== undefined && depth <= level) level = undefined
      if (level === undefined && HELD_HEADING.test(heading[2] ?? '')) level = depth
      continue
    }
    if (level === undefined || !line.trim()) continue
    if (LIST_ITEM.test(line)) items.push([line])
    else items.at(-1)?.push(line)
  }
  for (const lines of items) {
    const item = lines.map((line) => line.replace(/`[^`]*`/g, '')).join(' ')
    const quote = (lines[0] ?? '').replace(LIST_ITEM, '').trim().slice(0, 60)
    if (lines.length > 1) findings.push(`a Held line runs over ${lines.length} lines: "${quote}"`)
    if (HELD_DATE.test(item)) findings.push(`a Held line carries a date: "${quote}"`)
    if (HELD_PARKING.test(item)) findings.push(`a Held line says parked, set aside or on hold: "${quote}"`)
    for (const [, target = ''] of item.matchAll(HELD_CHANGE_LINK)) {
      const path = join(folder, target)
      if (!physicalFile(path)) findings.push(`a Held line links a change document that does not exist: "${target}"`)
      else if (CLOSED_STATUSES.includes(changeIdentity(readFileSync(path, 'utf8')).status ?? ''))
        findings.push(`a Held line links a change document that is closed: "${target}"`)
    }
  }
  return findings
}

const waitingOutcomes = (folder: PackageFolder): AuditOutcome[] => {
  const path = join(folder.path, ENTRY_FILE)
  if (!physicalFile(path)) return []
  return heldFindings(readFileSync(path, 'utf8'), folder.path).map((finding) => ({
    status: 'VIOLATION' as const,
    level: 'WARN' as const,
    message: `this entry file holds ${finding}; a Held line is one line, names the open change it waits on or the work it owes, holds no date and sets nothing aside (waiting work), so rewrite it in one line without a date, send work owed to another actor that can wait and remove its line, and put an item waiting on a trigger where dated waits and kinds of work send it`,
    subject: join(folder.subject, ENTRY_FILE)
  }))
}

const TIDY_GUIDANCE =
  'tidy it: apply each decided point to the outline or Steps and remove it, and delete the document once its work has landed'

const changeTidyOutcomes = (folder: PackageFolder): AuditOutcome[] =>
  changeDocuments(folder.path).flatMap((name) => {
    const { words, decided } = changeTidy(join(folder.path, name))
    const found = [
      ...(words > CHANGE_WORD_LIMIT
        ? [`runs to ${words.toLocaleString('en-GB')} words, past about ${CHANGE_WORD_LIMIT.toLocaleString('en-GB')}`]
        : []),
      ...(decided.length > 0 ? [`holds a Decided section (${decided.map((text) => `"${text}"`).join(', ')})`] : [])
    ]
    if (found.length === 0) return []
    return [
      {
        status: 'VIOLATION' as const,
        message: `this change document ${found.join(' and ')}; ${TIDY_GUIDANCE}`,
        subject: join(folder.subject, name)
      }
    ]
  })

/** A ticked step, `- [x] …`, the cheap sign that a change document still carries a landed step's evidence. */
const TICKED_STEP = /^\s*(?:[-*+]|\d+[.)])\s+\[[xX]\]/

/** Whether a change document holds a ticked step outside fenced code, front matter and HTML comments. */
export const hasTickedStep = (file: string): boolean =>
  proseLines(readFileSync(file, 'utf8')).some((line) => TICKED_STEP.test(line))

const MUST_NOT_LOSE =
  'lines the owner named must-not-lose stay in the change document, and nothing is deleted, the moved text going in one commit'

const kilobytes = (bytes: number): string => `${(bytes / 1024).toFixed(1)} KB`

/**
 * Change documents past about 30 KB that hold a ticked step, and an `_index.md` past about 15 KB, each warned. Size
 * alone proves no landed evidence, so a change document warns only with a ticked step present, and its warning is
 * conditional: check what landed, move only that. An `_index.md` has no `done/` file of its own, so its warning names
 * the change documents holding ticked steps whose evidence would move, or else says to slim its state section.
 */
const landedOutcomes = (folder: PackageFolder): AuditOutcome[] => {
  const oversize = (name: string, limit: number): number | undefined => {
    const file = join(folder.path, name)
    if (!physicalFile(file)) return undefined
    const bytes = lstatSync(file).size
    return bytes > limit ? bytes : undefined
  }
  const warn = (name: string, message: string): AuditOutcome => ({
    status: 'VIOLATION' as const,
    level: 'WARN' as const,
    message,
    subject: join(folder.subject, name)
  })
  const changes = changeDocuments(folder.path).flatMap((name): AuditOutcome[] => {
    const bytes = oversize(name, CHANGE_DOCUMENT_WARN_BYTES)
    if (bytes === undefined || !hasTickedStep(join(folder.path, name))) return []
    const stem = name.replace(/\.change\.md$/, '')
    return [
      warn(
        name,
        `this change document is ${kilobytes(bytes)}, past about ${kilobytes(CHANGE_DOCUMENT_WARN_BYTES)}, and holds ticked steps; check whether it still carries landed evidence, meaning ticked steps or sections of a landed step's evidence, and move only that, in one commit, to \`done/${stem}.md\`, keeping its model, open steps, open questions and latest decisions; ${MUST_NOT_LOSE}`
      )
    ]
  })
  const indexBytes = oversize(ENTRY_FILE, INDEX_WARN_BYTES)
  if (indexBytes === undefined) return changes
  const owners = changeDocuments(folder.path).filter((name) => hasTickedStep(join(folder.path, name)))
  const advice =
    owners.length > 0
      ? `check whether it still carries landed evidence; where it does, the evidence belongs to the change document that owns it, ${owners.map((name) => `\`${name}\``).join(', ')} holding ticked steps, and moves from there to \`done/<that change's NN-slug>.md\`, since an \`${ENTRY_FILE}\` has no \`done/\` file of its own; ${MUST_NOT_LOSE}`
      : `no change document in this package holds ticked steps to name, so slim its state section instead; lines the owner named must-not-lose stay`
  return [
    warn(
      ENTRY_FILE,
      `this entry file is ${kilobytes(indexBytes)}, past about ${kilobytes(INDEX_WARN_BYTES)}; ${advice}`
    ),
    ...changes
  ]
}

export const folderOutcomes = (
  root: string,
  held: readonly string[] = [],
  layout = workLayout(root, held)
): FolderOutcomes => {
  const absent = layout ? undefined : 'No `work/` folder is present.'
  const closed: AuditOutcome[] = []
  const finished: AuditOutcome[] = []
  const changes: AuditOutcome[] = []
  const tidy: AuditOutcome[] = []
  const landed: AuditOutcome[] = []
  const clauses: AuditOutcome[] = []
  const aside: AuditOutcome[] = layout ? [...removedOpenOutcomes(root, held)] : []
  const parked: AuditOutcome[] = []
  const dated: AuditOutcome[] = []
  const supervisor: AuditOutcome[] = []
  const waiting: AuditOutcome[] = []
  for (const folder of layout?.packages ?? []) {
    tidy.push(...changeTidyOutcomes(folder))
    landed.push(...landedOutcomes(folder))
    clauses.push(...clauseOutcomes(folder))
    aside.push(...changeStatusOutcomes(folder))
    parked.push(...parkedQuestionOutcomes(folder))
    dated.push(...datedWaitOutcomes(folder))
    supervisor.push(...supervisorOutcomes(folder, layout?.packages ?? []))
    waiting.push(...waitingOutcomes(folder))
    const stray = packageStray(folder.path)
    if (stray.length > 0)
      closed.push({
        status: 'VIOLATION',
        message: `a package holds only \`${ENTRY_FILE}\`, its change documents \`NN-<slug>.change.md\`, work documents \`NN-<slug>.work.md\`, at most one draft file \`NN-<slug>.<word>.md\` beside each, stand-alone HTML pages \`<name>.html\` a Markdown page beside them links, review images a Markdown page beside them links or a \`<slug>/\` folder of them beside a change document while a decision is pending, a \`done/\` folder of landed evidence, one \`NN-<slug>.md\` for each change document \`NN-<slug>.change.md\` beside it, and sub-packages of the same shape (no empty folder, \`done/\` included); outside the closed list: ${stray.join(', ')}`,
        subject: folder.subject
      })
    closed.push(...reviewImageSizeOutcomes(folder))
    if (folder.parent && changeDocuments(folder.path).length === 0)
      closed.push({
        status: 'VIOLATION',
        message: `a sub-package holds its \`${ENTRY_FILE}\` and one or more change documents`,
        subject: folder.subject
      })
    const unlinked = unlinkedChanges(folder.path)
    if (unlinked.length > 0)
      changes.push({
        status: 'VIOLATION',
        message: `\`${ENTRY_FILE}\`'s Changes section links every change document and sub-package; not linked: ${unlinked.join(', ')}`,
        subject: join(folder.subject, ENTRY_FILE)
      })
    if (!folder.parent && awaitsCloseOut(folder.path))
      finished.push({
        status: 'VIOLATION',
        message:
          "finished work's package is still standing; territory work closes it at an owner-authorised mark whose report names it, deleting it in one commit once the close-out checks hold, and otherwise asks the owner",
        subject: folder.subject
      })
  }
  const count = layout?.packages.length ?? 0
  return {
    held: [],
    closed: one(closed, `The ${count} package(s) hold only their closed list.`, absent),
    finished: one(finished, "No finished work's package is left standing.", absent),
    changes: one(changes, 'Every package links each of its change documents and sub-packages.', absent),
    tidy: one(
      tidy,
      `Every change document keeps within about ${CHANGE_WORD_LIMIT.toLocaleString('en-GB')} words and holds no Decided section.`,
      absent
    ),
    landed: one(
      landed,
      'Every change document keeps within about 30 KB and every entry file within about 15 KB.',
      absent
    ),
    clauses: one(
      clauses,
      'Every Defer and Blocked clause is in its machine form, one at most to an item, and every link in one reaches a change document.',
      absent
    ),
    aside: one(aside, 'Every change document is open, done or cancelled, and none was removed while open.', absent),
    parked: one(parked, "No question is parked or set aside: each stays in its change's Open section.", absent),
    dated: one(dated, 'No open change waits on a date: dated work stands as a roadmap checkpoint.', absent),
    supervisor: one(supervisor, 'Every package in a supervisor state has something for the owner to do now.', absent),
    waiting: one(waiting, 'Every Held line is one line without a date, and links only open change documents.', absent)
  }
}
