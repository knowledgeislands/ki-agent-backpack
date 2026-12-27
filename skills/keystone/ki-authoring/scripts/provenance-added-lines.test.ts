import { describe, expect, test } from 'bun:test'
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import {
  addedBreaches,
  addedLines,
  changedBlobs,
  checkAllSource,
  checkRepository,
  repositoryPaths,
  revisionSpec,
  subjectOf
} from './provenance-added-lines.ts'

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

  test('reads the raw diff: renames by destination, and no submodule, symbolic link or deletion', () => {
    const sha = (digit: string) => digit.repeat(40)
    const raw = [
      `:100644 100644 ${sha('1')} ${sha('2')} M`,
      'a.ts',
      `:100644 100644 ${sha('1')} ${sha('3')} R087`,
      'old.ts',
      'new.ts',
      `:000000 160000 ${sha('0')} ${sha('4')} A`,
      'sub',
      `:000000 120000 ${sha('0')} ${sha('5')} A`,
      'link',
      `:000000 100755 ${sha('0')} ${sha('6')} A`,
      'bin/run',
      ''
    ].join('\0')
    expect(changedBlobs(raw)).toEqual([
      { path: 'a.ts', object: sha('2') },
      { path: 'new.ts', object: sha('3') },
      { path: 'bin/run', object: sha('6') }
    ])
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

describe('the commit-time decision-code check on source files and changelogs', () => {
  const repository = () => {
    const root = tempDir('ki-authoring-codes-')
    const git = (...args: string[]) =>
      execFileSync('git', ['-C', root, '-c', 'user.name=t', '-c', 'user.email=t@example.test', ...args], {
        encoding: 'utf8'
      })
    git('init', '-q', '-b', 'main')
    mkdirSync(join(root, 'src'), { recursive: true })
    writeFileSync(join(root, 'src', 'old.ts'), '// OLD-TAG a\nexport const x = 1\n')
    writeFileSync(join(root, 'CHANGELOG.md'), '# Changelog\n\n- First (FIRST-PICK a)\n')
    git('add', '.')
    git('commit', '-q', '-m', 'first')
    return { root, git }
  }

  test('refuses a decision code on an added comment, test name or changelog line, and leaves older lines', () => {
    const { root, git } = repository()
    writeFileSync(join(root, 'src', 'old.ts'), '// OLD-TAG a\nexport const x = 1\n// plain note\n')
    writeFileSync(join(root, 'src', 'new.test.ts'), "test('SEATS-FIX b is kept', () => {})\nconst f = 'SEATS-FIX a'\n")
    writeFileSync(join(root, 'CHANGELOG.md'), '# Changelog\n\n- First (FIRST-PICK a)\n- Second (SECOND-PICK b)\n')
    mkdirSync(join(root, 'bin'), { recursive: true })
    writeFileSync(join(root, 'bin', 'run'), '#!/bin/sh\n# RUN-MODE c\n')
    git('add', '.')
    expect(checkRepository(root, undefined).map((hit) => [hit.path, hit.line])).toEqual([
      ['CHANGELOG.md', 4],
      ['bin/run', 2],
      ['src/new.test.ts', 1]
    ])
  })

  test('reads a moved file as adding nothing, and only the touched lines of a moved and edited one', () => {
    const { root, git } = repository()
    git('mv', 'src/old.ts', 'src/moved.ts')
    expect(checkRepository(root, undefined)).toEqual([])
    git('commit', '-q', '-m', 'move')
    writeFileSync(join(root, 'src', 'moved.ts'), '// OLD-TAG a\nexport const x = 2\n')
    git('mv', 'src/moved.ts', 'src/again.ts')
    expect(checkRepository(root, undefined)).toEqual([])
    writeFileSync(join(root, 'src', 'again.ts'), '// OLD-TAG a, kept\nexport const x = 2\n')
    git('add', '.')
    expect(checkRepository(root, undefined).map((hit) => [hit.path, hit.line])).toEqual([['src/again.ts', 1]])
  })

  test('skips a submodule added or bumped, rather than failing to read it', () => {
    const { root, git } = repository()
    const inner = tempDir('ki-authoring-sub-')
    execFileSync('git', ['-C', inner, 'init', '-q', '-b', 'main'])
    execFileSync('git', [
      '-C',
      inner,
      '-c',
      'user.name=t',
      '-c',
      'user.email=t@example.test',
      'commit',
      '-q',
      '--allow-empty',
      '-m',
      'x'
    ])
    const head = execFileSync('git', ['-C', inner, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
    git('update-index', '--add', '--cacheinfo', `160000,${head},vendor-lib`)
    git('update-index', '--add', '--cacheinfo', `160000,${head},tools/sub`)
    writeFileSync(join(root, 'src', 'ok.ts'), '// SEATS-FIX a\n')
    git('add', 'src/ok.ts')
    expect(checkRepository(root, undefined).map((hit) => hit.path)).toEqual(['src/ok.ts'])
  })

  test('checks thousands of staged files in one diff', () => {
    const { root, git } = repository()
    mkdirSync(join(root, 'many'), { recursive: true })
    for (let index = 0; index < 3000; index += 1)
      writeFileSync(join(root, 'many', `f${index}.ts`), `// note ${index}\nexport const v${index} = ${index}\n`)
    writeFileSync(join(root, 'many', 'f1500.ts'), '// SEATS-FIX a\n')
    git('add', '.')
    const started = performance.now()
    expect(checkRepository(root, undefined).map((hit) => hit.path)).toEqual(['many/f1500.ts'])
    expect(performance.now() - started).toBeLessThan(15_000)
  }, 60_000)

  test('resolves named paths from the current folder', () => {
    const { root } = repository()
    expect(repositoryPaths(root, join(root, 'src'), ['.'])).toEqual(['src'])
    expect(repositoryPaths(root, join(root, 'src'), ['old.ts', join(root, 'CHANGELOG.md')])).toEqual([
      'src/old.ts',
      'CHANGELOG.md'
    ])
    expect(repositoryPaths(root, root, ['.'])).toEqual([''])
    expect(checkAllSource(root, repositoryPaths(root, join(root, 'src'), ['.'])).hits.map((hit) => hit.path)).toEqual([
      'src/old.ts'
    ])
  })

  test('reads every tracked source file whole on demand, but no changelog', () => {
    const { root } = repository()
    expect(checkAllSource(root).hits.map((hit) => [hit.path, hit.line])).toEqual([['src/old.ts', 1]])
    expect(checkAllSource(root, ['docs']).hits).toEqual([])
    expect(checkAllSource(root, ['src/']).hits).toHaveLength(1)
  })

  test('skips on demand a folder declared with its reason, and reports and reads one declared without', () => {
    const { root } = repository()
    const declare = (entry: string) =>
      writeFileSync(join(root, '.ki.toml'), `[skills.ki-authoring]\ndecision_code_exceptions = [\n  ${entry},\n]\n`)
    declare('{ path = "src", reason = "Older source kept as it is." }')
    expect(checkAllSource(root)).toEqual({ hits: [], issues: [] })
    declare('{ path = "src" }')
    const { hits, issues } = checkAllSource(root)
    expect(hits).toHaveLength(1)
    expect(issues).toEqual([{ entry: 'src', issue: 'must give its reason in `reason`' }])
  })

  test('reads untracked, unignored source as the audit does, and leaves ignored trees unread', () => {
    const { root } = repository()
    writeFileSync(join(root, '.gitignore'), '.venv/\n')
    mkdirSync(join(root, '.venv'), { recursive: true })
    writeFileSync(join(root, '.venv', 'lib.py'), '# VENV-PICK a\n')
    writeFileSync(join(root, 'src', 'fresh.ts'), '// FRESH-PICK b\n')
    expect(checkAllSource(root).hits.map((hit) => hit.path)).toEqual(['src/fresh.ts', 'src/old.ts'])
  })
})
