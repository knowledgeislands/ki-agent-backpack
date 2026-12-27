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
 *   bun provenance-added-lines.ts --all            every tracked source file whole, comments and test names, on demand;
 *                                                   no hook runs it, so a repository clears its older comments in its own time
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
import { existsSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { decisionCodeHits, decisionCodeScope } from './rubric/contexts/decision-codes.ts'
import {
  commitSubjectCarriesTag,
  type ProvenanceTagHit,
  provenanceInScope,
  provenanceTagHits
} from './rubric/contexts/provenance.ts'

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
    if (only.length > 0 && !only.includes(path)) return []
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

const declaredChronology = (root: string): readonly string[] => {
  const file = join(root, '.ki.toml')
  if (!existsSync(file)) return []
  const skills = (Bun.TOML.parse(readFileSync(file, 'utf8')) as { skills?: Record<string, Record<string, unknown>> })
    .skills
  const declared = skills?.['ki-authoring']?.chronology_paths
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

/**
 * The breaches on the lines a range or the staged changes add, reading each changed document, source file and changelog
 * on its own.
 */
export const checkRepository = (
  root: string,
  range: string | undefined,
  only: readonly string[] = []
): readonly ProvenanceTagHit[] => {
  const { diffArgs, newRev } = revisionSpec(range)
  const base = ['-C', root, '-c', 'core.quotepath=false']
  const paths = git(...base, 'diff', ...diffArgs, '--name-only', '-z', '--no-ext-diff', '--diff-filter=ACMR')
    .split('\0')
    .filter((path) => path !== '' && (only.length === 0 || only.includes(path)))
  const chronology = declaredChronology(root)
  return paths.flatMap((path) => {
    // A file with no extension is source only by its interpreter line, so its content decides; anything else is decided by its name.
    const extensionless = !/\.[^/.]+$/.test(path.split('/').pop() ?? '')
    if (
      !provenanceInScope(path, { chronology }) &&
      !extensionless &&
      decisionCodeScope(path, '', { chronology }) === undefined
    )
      return []
    const diff = git(...base, 'diff', ...diffArgs, '-U0', '--no-color', '--no-ext-diff', '--', `:(literal)${path}`)
    const lines = new Set<number>()
    for (const hunk of diff.matchAll(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/gm)) {
      const count = hunk[2] === undefined ? 1 : Number(hunk[2])
      for (let offset = 0; offset < count; offset += 1) lines.add(Number(hunk[1]) + offset)
    }
    let content: string
    try {
      content = git(...base, 'show', `${newRev}:${path}`)
    } catch {
      throw new Error(`cannot read ${path} at ${newRev === '' ? 'the index' : newRev}`)
    }
    return hitsOf(path, content, chronology).filter((hit) => lines.has(hit.line))
  })
}

/**
 * The decision codes in every tracked source file, read whole from the working tree: the on-demand check a lead runs to
 * find the older comments and test names a repository still has to clear. Changelogs are not read whole.
 */
export const checkAllSource = (root: string, only: readonly string[] = []): readonly ProvenanceTagHit[] => {
  const chronology = declaredChronology(root)
  return git('-C', root, '-c', 'core.quotepath=false', 'ls-files', '-z')
    .split('\0')
    .filter(
      (path) =>
        path !== '' &&
        (only.length === 0 ||
          only.some((prefix) => path === prefix || path.startsWith(`${prefix.replace(/\/+$/, '')}/`)))
    )
    .flatMap((path) => {
      const file = join(root, path)
      if (!existsSync(file) || !statSync(file).isFile()) return []
      const content = readFileSync(file, 'utf8')
      return decisionCodeScope(path, content, { chronology }) === 'source'
        ? decisionCodeHits(path, content, { chronology })
        : []
    })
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
  const only = argv
    .filter((value, index) => !value.startsWith('--') && !skip.has(index))
    .map((value) => value.replace(`${root}/`, ''))
  const all = argv.includes('--all')
  let hits: readonly ProvenanceTagHit[]
  try {
    hits = all
      ? checkAllSource(root, only)
      : checkRepository(root, range >= 0 ? (argv[range + 1] ?? '') : undefined, only)
  } catch (error) {
    console.error(`provenance check could not run: ${error instanceof Error ? error.message : String(error)}`)
    return 2
  }
  const where = all ? 'in a comment or test name' : 'on an added line'
  for (const hit of hits) {
    const what = provenanceInScope(hit.path) ? 'history' : 'decision code'
    console.error(`${hit.path}:${hit.line}: ${what} ${where}: ${hit.text}`)
  }
  if (hits.length > 0)
    console.error(
      'Write the result in plain words where it applies; tags, option letters, dates and deciders stay out of documents, source comments, test names and changelogs (standard-authoring.md 4.9).'
    )
  return hits.length > 0 ? 1 : 0
}

if (import.meta.main) process.exit(main(process.argv.slice(2)))
