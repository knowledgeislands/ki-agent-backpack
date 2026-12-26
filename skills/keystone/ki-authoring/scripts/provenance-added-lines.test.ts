import { describe, expect, test } from 'bun:test'
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import { addedBreaches, addedLines, checkRepository, revisionSpec, subjectOf } from './provenance-added-lines.ts'

const diff = [
  'diff --git a/docs/a.md b/docs/a.md',
  '--- a/docs/a.md',
  '+++ b/docs/a.md',
  '@@ -3,0 +4,2 @@',
  '+Keep it small.',
  '+Two seats (SEATS-FIX a).',
  '@@ -9 +11 @@',
  '-old',
  '+Plain line.',
  'diff --git a/work/tn/case.md b/work/tn/case.md',
  '--- a/work/tn/case.md',
  '+++ b/work/tn/case.md',
  '@@ -1,0 +2 @@',
  '+Hearing set (HEARING-DATE a, 3 December 2026).',
  'diff --git a/gone.md b/gone.md',
  '--- a/gone.md',
  '+++ /dev/null',
  '@@ -1 +0,0 @@',
  '-removed'
].join('\n')

const files: Record<string, string> = {
  'docs/a.md': '# A\n\nline\nKeep it small.\nTwo seats (SEATS-FIX a).\n\n\n\n\n\nPlain line.\n',
  'work/tn/case.md': '# Case\nHearing set (HEARING-DATE a, 3 December 2026).\n'
}
const contentOf = (path: string): string | undefined => files[path]

describe('the commit-time provenance check', () => {
  test('reads the added line numbers of each file and ignores a deleted file', () => {
    const added = addedLines(diff)
    expect([...(added.get('docs/a.md') ?? [])]).toEqual([4, 5, 11])
    expect([...(added.get('work/tn/case.md') ?? [])]).toEqual([2])
    expect(added.has('gone.md')).toBe(false)
  })

  test('refuses a tag with its letter on an added line only', () => {
    const hits = addedBreaches(diff, contentOf, ['work/tn/**'])
    expect(hits.map((hit) => [hit.path, hit.line])).toEqual([['docs/a.md', 5]])
  })

  test('does not read declared chronology, and reads everything else', () => {
    expect(addedBreaches(diff, contentOf, ['work/tn/**', 'docs']).length).toBe(0)
    expect(addedBreaches(diff, contentOf).map((hit) => hit.path)).toEqual(['docs/a.md', 'work/tn/case.md'])
  })

  test('does not read a review record under docs/reviews/', () => {
    const review = [
      'diff --git a/docs/reviews/REV-001-x.md b/docs/reviews/REV-001-x.md',
      '--- a/docs/reviews/REV-001-x.md',
      '+++ b/docs/reviews/REV-001-x.md',
      '@@ -1,0 +2 @@',
      '+Two seats (SEATS-FIX a).'
    ].join('\n')
    expect(addedBreaches(review, () => '# Review\nTwo seats (SEATS-FIX a).\n')).toEqual([])
  })

  test('narrows to the named paths', () => {
    expect(addedBreaches(diff, contentOf, [], ['work/tn/case.md']).map((hit) => hit.path)).toEqual(['work/tn/case.md'])
  })

  test('takes the subject as the first line that is not a comment', () => {
    expect(subjectOf('# a comment\n\nfeat(x): add a thing\n\nBody (TAG-NAME a).')).toBe('feat(x): add a thing')
  })

  test('refuses an added line that cannot be read, rather than passing it', () => {
    expect(() => addedBreaches(diff, () => undefined)).toThrow('cannot read docs/a.md')
  })

  test('reads a diff header that ends in a tab', () => {
    const tabbed = '+++ b/My Docs/a b.md\t\n@@ -0,0 +1 @@\n+x'
    expect([...(addedLines(tabbed).get('My Docs/a b.md') ?? [])]).toEqual([1])
  })

  test('reads the range forms as Git does', () => {
    expect(revisionSpec(undefined)).toEqual({ diffArgs: ['--cached'], newRev: '' })
    expect(revisionSpec('A..B')).toEqual({ diffArgs: ['A..B'], newRev: 'B' })
    expect(revisionSpec('A...B')).toEqual({ diffArgs: ['A...B'], newRev: 'B' })
    expect(revisionSpec('A..')).toEqual({ diffArgs: ['A..HEAD'], newRev: 'HEAD' })
    expect(revisionSpec('A')).toEqual({ diffArgs: ['A', 'HEAD'], newRev: 'HEAD' })
  })

  test('checks real repositories: paths with spaces and non-ASCII, and every range form', () => {
    const root = tempDir('ki-authoring-added-')
    const git = (...args: string[]) =>
      execFileSync('git', ['-C', root, '-c', 'user.name=t', '-c', 'user.email=t@example.test', ...args], {
        encoding: 'utf8'
      })
    git('init', '-q', '-b', 'main')
    writeFileSync(join(root, 'plain.md'), '# Plain\n')
    git('add', '.')
    git('commit', '-q', '-m', 'first')
    git('checkout', '-q', '-b', 'side')
    mkdirSync(join(root, 'Work Process'), { recursive: true })
    writeFileSync(join(root, 'Work Process', 'a b.md'), '# A\n\nKeep it (SEATS-FIX a).\n')
    writeFileSync(join(root, 'café.md'), '# C\n\nGo faster, FASTER a — chosen.\n')
    writeFileSync(join(root, 'clean.md'), '# Clean\n\nPlain words.\n')
    git('add', '.')
    const staged = checkRepository(root, undefined).map((hit) => [hit.path, hit.line])
    expect(staged).toEqual([
      ['Work Process/a b.md', 3],
      ['café.md', 3]
    ])
    git('commit', '-q', '-m', 'second')
    for (const range of ['main..side', 'main...side', 'main'])
      expect({ range, hits: checkRepository(root, range).map((hit) => hit.path) }).toEqual({
        range,
        hits: ['Work Process/a b.md', 'café.md']
      })
    expect(checkRepository(root, 'main..side', ['café.md']).map((hit) => hit.path)).toEqual(['café.md'])
    expect(() => checkRepository(root, 'main..nosuch')).toThrow()
  })
})
