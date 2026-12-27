#!/usr/bin/env bun
/**
 * Purpose: The commit-time form of PROV-tags (standard-authoring.md 4.9): refuses a tag, history or state hit (see `contexts/provenance.ts`) on any line a commit adds to a
 * document; a decision code (see `contexts/decision-codes.ts`) on any line a commit adds to a source file's comments or test names, or to a changelog; and a
 * tag with its option letter in a commit subject. It reads only added lines, so a repository that has not yet cleared its older text can adopt it
 * at once, and a new breach never lands.
 *
 *   bun provenance-added-lines.ts                  the staged changes (the default, for a pre-commit step)
 *   bun provenance-added-lines.ts --range A..B     the changes between two revisions; A...B from their merge base,
 *                                                   and a single revision A for A..HEAD
 *   bun provenance-added-lines.ts --message FILE   a commit message file's subject (for a commit-msg step)
 *   bun provenance-added-lines.ts --all            every tracked source file whole, comments and test names, on demand:
 *                                                   the audit's PROV-codes reading, skipping declared exception folders
 *
 * Paths after the options narrow the check, as lint-staged passes them. The canonical pre-commit and commit-msg hooks
 * that `ki repo conform` writes call it. The exemptions 4.9 lists are not read.
 * Run: bun scripts/provenance-added-lines.ts --help
 * Boundary: reads the Git index, a revision range, the tracked working files or a commit message file and `.ki.toml`;
 * it writes nothing and changes no repository state.
 *
 * Usage:
 *   bun scripts/provenance-added-lines.ts [--staged | --range A..B | A...B | A | --all | --message FILE] [-h | --help] [paths...]
 *
 * Exit status: 0 when no added line breaches, 1 on a breach, 2 on a usage error or when a changed file cannot be read.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, realpathSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'
import {
  type DecisionCodeExceptionIssue,
  decisionCodeHits,
  decisionCodeScope,
  declaredDecisionCodeExceptions,
  exceptionIssueMessage,
  wholeFileCandidates,
  wholeFileDecisionCodeHits
} from './rubric/contexts/decision-codes.ts'
import {
  commitSubjectCarriesTag,
  type ProvenanceTagHit,
  provenanceInScope,
  provenanceTagHits
} from './rubric/contexts/provenance.ts'
import { readHeldPaths } from './shared/held-paths.ts'

/** The added line numbers of each file in a zero-context unified diff, by repository-relative path. */
export const addedLines = (diff: string): ReadonlyMap<string, ReadonlySet<number>> => {
  const added = new Map<string, Set<number>>()
  let path: string | undefined
  for (const line of diff.split('\n')) {
    if (line.startsWith('+++ ')) {
      path = line === '+++ /dev/null' ? undefined : line.replace(/^\+\+\+ (?:b\/)?/, '').replace(/\t.*$/, '')
      if (path !== undefined && !added.has(path)) added.set(path, new Set())
      continue
    }
    const hunk = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/.exec(line)
    if (hunk && path !== undefined) {
      const start = Number(hunk[1])
      const count = hunk[2] === undefined ? 1 : Number(hunk[2])
      for (let offset = 0; offset < count; offset += 1) added.get(path)?.add(start + offset)
    }
  }
  return added
}

/** The breaches on added lines: each hit the document's own check finds on a line the diff adds. */
export const addedBreaches = (
  diff: string,
  contentOf: (path: string) => string | undefined,
  chronology: readonly string[] = [],
  only: readonly string[] = []
): readonly ProvenanceTagHit[] =>
  [...addedLines(diff)].flatMap(([path, lines]) => {
    if (!within(path, only)) return []
    const content = contentOf(path)
    if (content === undefined) throw new Error(`cannot read ${path} at the revision under check`)
    return hitsOf(path, content, chronology).filter((hit) => lines.has(hit.line))
  })

/** Every hit in one file: a document's provenance hits, or a source file's or changelog's decision codes. */
const hitsOf = (path: string, content: string, chronology: readonly string[]): readonly ProvenanceTagHit[] =>
  provenanceInScope(path, { chronology })
    ? provenanceTagHits(path, content, { chronology })
    : decisionCodeHits(path, content, { chronology })

/** A commit message's subject, the first line that is not a comment. */
export const subjectOf = (message: string): string =>
  message.split('\n').find((line) => line.trim() !== '' && !line.startsWith('#')) ?? ''

const git = (...args: string[]): string =>
  execFileSync('git', args, { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] })

/** The `[skills.ki-authoring]` table of a repository's `.ki.toml`, or an empty table. */
const authoringTable = (root: string): Readonly<Record<string, unknown>> => {
  const file = join(root, '.ki.toml')
  if (!existsSync(file)) return {}
  const skills = (Bun.TOML.parse(readFileSync(file, 'utf8')) as { skills?: Record<string, Record<string, unknown>> })
    .skills
  return skills?.['ki-authoring'] ?? {}
}

const declaredChronology = (root: string): readonly string[] => {
  const declared = authoringTable(root).chronology_paths
  return Array.isArray(declared) ? declared.filter((entry): entry is string => typeof entry === 'string') : []
}

/**
 * The diff arguments and the revision that holds the new content for a range: `A..B` and `A...B` as Git reads them
 * (a side left empty is `HEAD`), and a single revision `A` as `A..HEAD`. No range means the staged changes.
 */
export const revisionSpec = (range: string | undefined): { diffArgs: string[]; newRev: string } => {
  if (range === undefined) return { diffArgs: ['--cached'], newRev: '' }
  const triple = range.includes('...')
  const [from = '', to = ''] = range.split(triple ? '...' : '..')
  if (!range.includes('..')) return { diffArgs: [range, 'HEAD'], newRev: 'HEAD' }
  return {
    diffArgs: [triple ? `${from || 'HEAD'}...${to || 'HEAD'}` : `${from || 'HEAD'}..${to || 'HEAD'}`],
    newRev: to || 'HEAD'
  }
}

/** One changed blob a diff names: its path, its new object, and whether it is a regular file. */
type ChangedBlob = { path: string; object: string }

/**
 * The regular files a range or the staged changes add or modify, from `git diff --raw -z`: a submodule (mode 160000),
 * a symbolic link and a deleted file carry no text to read and are left out.
 */
export const changedBlobs = (raw: string): readonly ChangedBlob[] => {
  const fields = raw.split('\0')
  const blobs: ChangedBlob[] = []
  for (let index = 0; index < fields.length; index += 1) {
    const header = /^:\d{6} (\d{6}) [0-9a-f]+ ([0-9a-f]+) ([A-Z])\d*$/.exec(fields[index] ?? '')
    if (!header) continue
    const [, mode = '', object = '', status = ''] = header
    // A rename or copy names its source, then its destination.
    if (status === 'R' || status === 'C') index += 1
    const path = fields[index + 1] ?? ''
    index += 1
    if (!/^10(?:0644|0755)$/.test(mode) || status === 'D' || /^0+$/.test(object)) continue
    blobs.push({ path, object })
  }
  return blobs
}

/** The contents of many blobs through one `git cat-file --batch`, by object name. */
const blobContents = (root: string, objects: readonly string[]): ReadonlyMap<string, string> => {
  const contents = new Map<string, string>()
  const unique = [...new Set(objects)]
  if (unique.length === 0) return contents
  const output = execFileSync('git', ['-C', root, 'cat-file', '--batch'], {
    input: `${unique.join('\n')}\n`,
    maxBuffer: 1024 * 1024 * 1024,
    stdio: ['pipe', 'pipe', 'pipe']
  })
  let at = 0
  while (at < output.length) {
    const newline = output.indexOf(10, at)
    if (newline < 0) break
    const header = output.subarray(at, newline).toString('utf8').split(' ')
    const [object = '', type = '', size = ''] = header
    if (type === 'missing' || size === '') {
      at = newline + 1
      continue
    }
    const length = Number(size)
    contents.set(object, output.subarray(newline + 1, newline + 1 + length).toString('utf8'))
    at = newline + 1 + length + 1
  }
  return contents
}

/** Whether a path is one the check reads, by name; a file with no extension may be source by its interpreter line. */
const readable = (path: string, chronology: readonly string[]): boolean =>
  provenanceInScope(path, { chronology }) ||
  !/\.[^/.]+$/.test(path.split('/').pop() ?? '') ||
  decisionCodeScope(path, '', { chronology }) !== undefined

/**
 * The breaches on the lines a range or the staged changes add, from one diff with rename detection, so a moved file adds
 * no line and an edit adds only the lines it touches; an edited line that still holds an older hit is refused, and
 * touching it clears it. Contents come through one `git cat-file --batch`.
 */
export const checkRepository = (
  root: string,
  range: string | undefined,
  only: readonly string[] = []
): readonly ProvenanceTagHit[] => {
  const { diffArgs } = revisionSpec(range)
  const base = [
    '-C',
    root,
    '-c',
    'core.quotepath=false',
    '-c',
    'diff.noprefix=false',
    '-c',
    'diff.mnemonicPrefix=false'
  ]
  const options = ['--no-ext-diff', '--no-color', '--no-textconv', '-M', '--diff-filter=ACMR']
  const chronology = declaredChronology(root)
  const blobs = changedBlobs(git(...base, 'diff', ...diffArgs, ...options, '--raw', '--no-abbrev', '-z')).filter(
    ({ path }) => readable(path, chronology) && within(path, only)
  )
  if (blobs.length === 0) return []
  const added = addedLines(git(...base, 'diff', ...diffArgs, ...options, '-U0'))
  const touched = blobs.filter(({ path }) => (added.get(path)?.size ?? 0) > 0)
  const contents = blobContents(
    root,
    touched.map(({ object }) => object)
  )
  return touched.flatMap(({ path, object }) => {
    const content = contents.get(object)
    if (content === undefined) throw new Error(`cannot read ${path} at ${range === undefined ? 'the index' : range}`)
    const lines = added.get(path) ?? new Set<number>()
    return hitsOf(path, content, chronology).filter((hit) => lines.has(hit.line))
  })
}

/** Whether a repository-relative path is one of the named files or inside one of the named folders; none names all. */
const within = (path: string, only: readonly string[]): boolean =>
  only.length === 0 ||
  only.some((prefix) => prefix === '' || path === prefix || path.startsWith(`${prefix.replace(/\/+$/, '')}/`))

/** Paths given on the command line, relative to the current folder or absolute, as repository-relative paths. */
export const repositoryPaths = (root: string, cwd: string, values: readonly string[]): readonly string[] => {
  const real = (path: string): string => {
    try {
      return realpathSync(path)
    } catch {
      return path
    }
  }
  const top = real(root)
  return values.map((value) => {
    const absolute = resolve(real(cwd), value)
    const resolved = existsSync(absolute) ? real(absolute) : absolute
    return relative(top, resolved).split(sep).join('/')
  })
}

/**
 * The decision codes in every tracked source file, read whole from the working tree: the on-demand form of the audit's
 * PROV-codes, so a lead can list what a repository still has to clear. The folders `decision_code_exceptions` declares
 * with a reason are skipped, as the audit skips them. Changelogs are not read whole.
 */
export const checkAllSource = (
  root: string,
  only: readonly string[] = []
): { hits: readonly ProvenanceTagHit[]; issues: readonly DecisionCodeExceptionIssue[] } => {
  const chronology = declaredChronology(root)
  const held = readHeldPaths(root)
  const { honoured, issues } = declaredDecisionCodeExceptions(authoringTable(root).decision_code_exceptions, root, held)
  const paths = (wholeFileCandidates(root, held) ?? []).filter((path) => within(path, only))
  return { hits: wholeFileDecisionCodeHits(root, paths, { chronology, held, exceptions: honoured }), issues }
}

const USAGE =
  'Usage: bun scripts/provenance-added-lines.ts [--staged | --range A..B | A...B | A | --all | --message FILE] [-h | --help] [paths...]\n'

const main = (argv: readonly string[]): number => {
  if (argv.includes('-h') || argv.includes('--help')) {
    process.stdout.write(USAGE)
    return 0
  }
  const message = argv.indexOf('--message')
  if (message >= 0) {
    const subject = subjectOf(readFileSync(argv[message + 1] ?? '', 'utf8'))
    if (!commitSubjectCarriesTag(subject)) return 0
    console.error(`commit subject carries a decision tag with its option letter: ${subject}`)
    console.error(
      'Tags and option letters stay in the conversation (standard-authoring.md 4.9); say the change in plain words.'
    )
    return 1
  }
  const range = argv.indexOf('--range')
  const root = git('rev-parse', '--show-toplevel').trim()
  const skip = new Set(range >= 0 ? [range, range + 1] : [])
  const only = repositoryPaths(
    root,
    process.cwd(),
    argv.filter((value, index) => !value.startsWith('--') && !skip.has(index))
  )
  const all = argv.includes('--all')
  let hits: readonly ProvenanceTagHit[]
  let issues: readonly DecisionCodeExceptionIssue[] = []
  try {
    if (all) ({ hits, issues } = checkAllSource(root, only))
    else hits = checkRepository(root, range >= 0 ? (argv[range + 1] ?? '') : undefined, only)
  } catch (error) {
    console.error(`provenance check could not run: ${error instanceof Error ? error.message : String(error)}`)
    return 2
  }
  const where = all ? 'in a comment or test name' : 'on an added line'
  for (const issue of issues) console.error(`.ki.toml: ${exceptionIssueMessage(issue)}`)
  for (const hit of hits) {
    const what = provenanceInScope(hit.path) ? 'history' : 'decision code'
    console.error(`${hit.path}:${hit.line}: ${what} ${where}: ${hit.text}`)
  }
  if (hits.length > 0)
    console.error(
      'Write the result in plain words where it applies; tags, option letters, dates and deciders stay out of documents, source comments, test names and changelogs (standard-authoring.md 4.9).'
    )
  return hits.length + issues.length > 0 ? 1 : 0
}

if (import.meta.main) process.exit(main(process.argv.slice(2)))
