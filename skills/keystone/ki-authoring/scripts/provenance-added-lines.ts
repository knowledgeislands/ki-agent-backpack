#!/usr/bin/env bun
/**
 * Purpose: The commit-time form of PROV-tags (standard-authoring.md 4.9): refuses a decision tag with its option letter, a
 * dated name or a dated decision on any line a commit adds to a Markdown document, and a tag with its option letter
 * in a commit subject. It reads only added lines, so a repository that has not yet cleared its older text can adopt it
 * at once, and a new breach never lands.
 *
 *   bun provenance-added-lines.ts                  the staged changes (the default, for a pre-commit step)
 *   bun provenance-added-lines.ts --range A..B     the changes between two revisions
 *   bun provenance-added-lines.ts --message FILE   a commit message file's subject (for a commit-msg step)
 *
 * Paths after the options narrow the check, as lint-staged passes them. A repository adopts it by adding the command
 * to its `*.md` lint-staged entry and, for the subject, to its commit-message check. The material the repository
 * declares in `chronology_paths` under `[skills.ki-authoring]` of its `.ki.toml` is not read.
 * Run: bun scripts/provenance-added-lines.ts --help
 * Boundary: reads the Git index, a revision range or a commit message file and `.ki.toml`; it writes nothing and
 * changes no repository state.
 *
 * Usage:
 *   bun scripts/provenance-added-lines.ts [--staged | --range A..B | --message FILE] [-h | --help] [paths...]
 *
 * Exit status: 0 when no added line breaches, 1 on a breach, 2 on a usage error.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { commitSubjectCarriesTag, type ProvenanceTagHit, provenanceTagHits } from './rubric/contexts/provenance.ts'

/** The added line numbers of each file in a zero-context unified diff, by repository-relative path. */
export const addedLines = (diff: string): ReadonlyMap<string, ReadonlySet<number>> => {
  const added = new Map<string, Set<number>>()
  let path: string | undefined
  for (const line of diff.split('\n')) {
    if (line.startsWith('+++ ')) {
      path = line === '+++ /dev/null' ? undefined : line.replace(/^\+\+\+ (?:b\/)?/, '')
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
    if (content === undefined) return []
    return provenanceTagHits(path, content, { chronology }).filter((hit) => lines.has(hit.line))
  })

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

const USAGE =
  'Usage: bun scripts/provenance-added-lines.ts [--staged | --range A..B | --message FILE] [-h | --help] [paths...]\n'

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
  const revisions = range >= 0 ? (argv[range + 1] ?? '') : undefined
  const root = git('rev-parse', '--show-toplevel').trim()
  const skip = new Set(range >= 0 ? [range, range + 1] : [])
  const only = argv
    .filter((value, index) => !value.startsWith('--') && !skip.has(index))
    .map((value) => value.replace(`${root}/`, ''))
  const diff = git(
    '-C',
    root,
    'diff',
    ...(revisions === undefined ? ['--cached'] : [revisions]),
    '-U0',
    '--no-color',
    '--no-ext-diff',
    '--diff-filter=ACMR',
    '--',
    '*.md'
  )
  const rev = revisions === undefined ? '' : (revisions.split('..').pop() ?? 'HEAD')
  const hits = addedBreaches(
    diff,
    (path) => {
      try {
        return git('-C', root, 'show', `${rev}:${path}`)
      } catch {
        return undefined
      }
    },
    declaredChronology(root),
    only
  )
  for (const hit of hits) console.error(`${hit.path}:${hit.line}: decision history on an added line: ${hit.text}`)
  if (hits.length > 0)
    console.error(
      'Write the result in plain words where it applies; tags, option letters, dates and deciders stay out of documents (standard-authoring.md 4.9).'
    )
  return hits.length > 0 ? 1 : 0
}

if (import.meta.main) process.exit(main(process.argv.slice(2)))
