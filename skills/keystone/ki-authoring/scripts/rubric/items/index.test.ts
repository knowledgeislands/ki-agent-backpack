import { afterEach, expect, test } from 'bun:test'
import { spawnSync } from 'node:child_process'
import {
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createAuthoringSession, EDITORCONFIG_DEFAULT, RUMDL_DEFAULT } from '../contexts/authoring.ts'
import * as deliveredModule from './delivered.ts'
import * as formatsModule from './formats.ts'
import catalogue, * as indexModule from './index.ts'
import * as markdownModule from './markdown.ts'
import * as ownedModule from './owned.ts'
import * as pagesModule from './pages.ts'
import * as synchronisationModule from './sync.ts'
import * as tomlModule from './toml.ts'
import * as whitepapersModule from './whitepapers.ts'

const temporaryDirectories: string[] = []

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) rmSync(directory, { recursive: true, force: true })
})

const temporaryRepository = (): string => {
  const repository = mkdtempSync(join(tmpdir(), 'ki-authoring-'))
  temporaryDirectories.push(repository)
  return repository
}

test('the default export is the sole catalogue entrypoint and families are complete modules', () => {
  expect(Object.keys(indexModule)).toEqual(['default'])
  expect(Object.keys(formatsModule)).toEqual(['FORMATS'])
  expect(Object.keys(markdownModule)).toEqual(['MARKDOWN'])
  expect(Object.keys(ownedModule)).toEqual(['OWNED'])
  expect(Object.keys(pagesModule)).toEqual(['FOLDER_PAGES'])
  expect(Object.keys(tomlModule)).toEqual(['TOML'])
  expect(Object.keys(whitepapersModule)).toEqual(['WHITEPAPERS'])
  expect(Object.keys(deliveredModule)).toEqual(['DELIVERED'])
  expect(Object.keys(synchronisationModule)).toEqual(['SYNCHRONISATION'])
  expect(catalogue.families.map((family) => family.code)).toEqual([
    'RUBRIC',
    'FMT',
    'PAGE',
    'MD',
    'OWN',
    'TOML',
    'WP',
    'DLV',
    'SYNC'
  ])
  expect(
    catalogue.families
      .filter((family) => family.code !== 'RUBRIC')
      .flatMap((family) => family.items.map((item) => item.code))
  ).toEqual([
    'FMT-type',
    'FMT-prefix',
    'FMT-version',
    'FMT-record',
    'FMT-shape',
    'FMT-reference',
    'FMT-plain',
    'PAGE-index',
    'MD-mech',
    'MD-frontmatter',
    'MD-table',
    'MD-footnote',
    'MD-link',
    'MD-cell-prose',
    'MD-callout',
    'MD-hook',
    'OWN-1',
    'OWN-2',
    'TOML-values',
    'TOML-structure',
    'TOML-comments',
    'WP-argument',
    'WP-evidence',
    'WP-review',
    'DLV-current',
    'DLV-sources',
    'DLV-authorship',
    'DLV-check',
    'SYNC-1'
  ])
})

test('the owned rumdl template enables MD005 and MD075 and prevents the standard-flavor MD056 destructive fix', () => {
  expect(RUMDL_DEFAULT).toContain('".git"')
  expect(RUMDL_DEFAULT).not.toMatch(/disable = \[[^\]]*"MD005"/)
  expect(RUMDL_DEFAULT).not.toMatch(/disable = \[[^\]]*"MD075"/)
  expect(RUMDL_DEFAULT).not.toMatch(/disable = \[[^\]]*"MD056"/)
  expect(RUMDL_DEFAULT).toContain('unfixable = ["MD056"]')
})

test('rumdl leaves valid list-nested blockquotes unchanged with the canonical template', () => {
  const repository = temporaryRepository()
  const configuration = join(repository, 'rumdl.toml')
  const markdown = join(repository, 'fixture.md')
  const contents =
    '# Fixture\n\n1. Item\n\n   > Quoted content:\n   >\n   > 1. First nested point\n   > 2. Second nested point\n'
  writeFileSync(configuration, RUMDL_DEFAULT)
  writeFileSync(markdown, contents)

  const result = spawnSync('bunx', ['rumdl', 'check', '--config', configuration, '--fix', markdown], {
    encoding: 'utf8'
  })

  expect(result.status).toBe(0)
  expect(readFileSync(markdown, 'utf8')).toBe(contents)
})

test('rumdl leaves pipe rows after a blockquote unchanged with the canonical template', () => {
  const repository = temporaryRepository()
  const configuration = join(repository, 'rumdl.toml')
  const markdown = join(repository, 'fixture.md')
  const contents =
    '# Fixture\n\n> | Type | Meaning |\n> | --- | --- |\n> | `one` | First value |\n>\n| `two` | Second value |\n'
  writeFileSync(configuration, RUMDL_DEFAULT)
  writeFileSync(markdown, contents)

  const result = spawnSync('bunx', ['rumdl', 'check', '--config', configuration, '--fix', markdown], {
    encoding: 'utf8'
  })

  expect(result.status).toBe(0)
  expect(readFileSync(markdown, 'utf8')).toBe(contents)
})

test('rumdl 0.2.54 reports a standard-flavor wikilink table without truncating it during fix', () => {
  const repository = temporaryRepository()
  const configuration = join(repository, 'rumdl.toml')
  const markdown = join(repository, 'fixture.md')
  const contents = '# Fixture\n\n| Link | Value |\n| --- | --- |\n| [[Target|Label]] | Keep me |\n'
  writeFileSync(configuration, RUMDL_DEFAULT)
  writeFileSync(markdown, contents)

  const result = spawnSync('bunx', ['rumdl', 'check', '--config', configuration, '--fix', markdown], {
    encoding: 'utf8'
  })

  expect(result.status).toBe(1)
  expect(`${result.stdout}${result.stderr}`).toContain('[MD056]')
  expect(readFileSync(markdown, 'utf8')).toBe(contents)
})

test('conform retains drafts, coalesces writes, and leaves publication to the host', () => {
  const repository = temporaryRepository()
  writeFileSync(join(repository, '.prettierrc.json'), '{}\n')
  let inspections = 0
  const session = createAuthoringSession({ mode: 'conform', repository, userHome: tmpdir(), configuration: {} }, () => {
    inspections += 1
    return { clean: false, detail: 'formatter drift' }
  })
  const subject = session.subjects[1]
  const context = subject?.context()
  const markdown = markdownModule.MARKDOWN.items[0]
  const owned = ownedModule.OWNED.items[0]
  const retired = ownedModule.OWNED.items[1]

  expect(inspections).toBe(1)
  expect(subject?.context()).toBe(context)
  expect(markdown?.mechanical?.audit.run(context?.markdown as NonNullable<typeof context>['markdown'])[0]?.status).toBe(
    'VIOLATION'
  )
  expect(
    owned?.mechanical?.audit
      .run(context?.owned as NonNullable<typeof context>['owned'])
      .map((outcome) => outcome.status)
  ).toEqual(['VIOLATION', 'VIOLATION'])
  expect(
    retired?.mechanical?.audit
      .run(context?.owned as NonNullable<typeof context>['owned'])
      .map((outcome) => outcome.status)
  ).toEqual(['VIOLATION', 'PASS', 'PASS'])

  owned?.mechanical?.conform?.run(context?.owned as NonNullable<typeof context>['owned'])
  owned?.mechanical?.conform?.run(context?.owned as NonNullable<typeof context>['owned'])
  retired?.mechanical?.conform?.run(context?.owned as NonNullable<typeof context>['owned'])
  retired?.mechanical?.conform?.run(context?.owned as NonNullable<typeof context>['owned'])
  markdown?.mechanical?.conform?.run(context?.markdown as NonNullable<typeof context>['markdown'])

  expect(session.proposal()).toEqual({
    writes: [
      { path: '.editorconfig', content: EDITORCONFIG_DEFAULT, create: true },
      { path: '.rumdl.toml', content: RUMDL_DEFAULT, create: true }
    ],
    commands: [
      { program: 'rm', arguments: ['-f', '--', '.prettierrc.json'] },
      { program: 'bunx', arguments: ['rumdl', 'check', '--fix', '--preflight', '.'] }
    ]
  })
  expect(readFileSync(join(repository, '.prettierrc.json'), 'utf8')).toBe('{}\n')
  expect(existsSync(join(repository, '.editorconfig'))).toBe(false)
  expect(existsSync(join(repository, '.rumdl.toml'))).toBe(false)
})

test('working-area records are normalized like any other authored Markdown', () => {
  const repository = temporaryRepository()
  const inbound = join(repository, '+', '_BATCHES', 'batch-1')
  const outbound = join(repository, '-', '_digests')
  mkdirSync(inbound, { recursive: true })
  mkdirSync(outbound, { recursive: true })
  writeFileSync(join(inbound, 'note.md'), '---\nid: "batch-note"\n---\n\n# Batch note\n')
  writeFileSync(join(outbound, 'digest.md'), '---\nid: "digest"\n---\n\n# Digest\n')
  writeFileSync(join(repository, '+', '_BATCHES', 'README.md'), '---\nid: "batches-readme"\n---\n\n# Batches README\n')

  const session = createAuthoringSession(
    { mode: 'conform', repository, userHome: tmpdir(), configuration: {} },
    () => ({ clean: true })
  )
  const context = session.subjects[1]?.context()

  expect(context?.markdown.frontmatter.files.map((file) => file.path)).toEqual([
    '+/_BATCHES/README.md',
    '+/_BATCHES/batch-1/note.md',
    '-/_digests/digest.md'
  ])
})

test('frontmatter conform removes only safely unnecessary scalar quotes', () => {
  const repository = temporaryRepository()
  writeFileSync(
    join(repository, 'guide.md'),
    '---\nid: \'PERSONAL-DOTFILES-UE-001\'\nname: "agent"\nenabled: "true"\nrelease: "2026-08-05"\ntitle: "A value: with punctuation"\n---\n\n# Guide\n'
  )
  const session = createAuthoringSession(
    { mode: 'conform', repository, userHome: tmpdir(), configuration: {} },
    () => ({ clean: true })
  )
  const context = session.subjects[1]?.context()
  const frontmatter = markdownModule.MARKDOWN.items.find((item) => item.code === 'MD-frontmatter')

  expect(frontmatter?.mechanical?.audit.run(context?.markdown as NonNullable<typeof context>['markdown'])).toEqual([
    {
      status: 'VIOLATION',
      message: 'frontmatter has 2 unnecessarily quoted bare-safe scalars',
      subject: 'guide.md'
    }
  ])

  frontmatter?.mechanical?.conform?.run(context?.markdown as NonNullable<typeof context>['markdown'])

  expect(session.proposal().writes).toEqual([
    {
      path: 'guide.md',
      content:
        '---\nid: PERSONAL-DOTFILES-UE-001\nname: agent\nenabled: "true"\nrelease: "2026-08-05"\ntitle: "A value: with punctuation"\n---\n\n# Guide\n'
    }
  ])
})

/** Writes `owned_file_exceptions` as `.ki.toml` declares it and returns the parsed skill table. */
const declareExceptions = (repository: string, entries: readonly (readonly [string, string?])[]) => {
  const lines = entries.flatMap(([name, reason]) => [...(reason ? [`  # ${reason}`] : []), `  "${name}",`])
  writeFileSync(
    join(repository, '.ki.toml'),
    `[skills.ki-authoring]\nowned_file_exceptions = [\n${lines.join('\n')}\n]\n`
  )
  return { owned_file_exceptions: entries.map(([name]) => name) }
}

test('a declared owned-file exception reports information and suppresses only its drifted-file write', () => {
  const repository = temporaryRepository()
  writeFileSync(join(repository, '.editorconfig'), EDITORCONFIG_DEFAULT)
  writeFileSync(join(repository, '.rumdl.toml'), '# evidence-preserving variation\n')
  const session = createAuthoringSession(
    {
      mode: 'conform',
      repository,
      userHome: tmpdir(),
      configuration: declareExceptions(repository, [
        ['.rumdl.toml', 'Preserves verbatim correspondence whose list markers are source evidence.']
      ])
    },
    () => ({ clean: true })
  )
  const context = session.subjects[1]?.context()
  const owned = ownedModule.OWNED.items[0]

  expect(owned?.mechanical?.audit.run(context?.owned as NonNullable<typeof context>['owned'])).toContainEqual({
    status: 'INFO',
    message:
      '.rumdl.toml uses a declared owned-file exception: Preserves verbatim correspondence whose list markers are source evidence.',
    subject: '.rumdl.toml'
  })

  owned?.mechanical?.conform?.run(context?.owned as NonNullable<typeof context>['owned'])
  expect(session.proposal().writes).toEqual([])
})

test('unexplained owned-file drift remains a warning and is proposed for repair', () => {
  const repository = temporaryRepository()
  writeFileSync(join(repository, '.editorconfig'), EDITORCONFIG_DEFAULT)
  writeFileSync(join(repository, '.rumdl.toml'), '# unexplained variation\n')
  const session = createAuthoringSession(
    { mode: 'conform', repository, userHome: tmpdir(), configuration: {} },
    () => ({ clean: true })
  )
  const context = session.subjects[1]?.context()
  const owned = ownedModule.OWNED.items[0]

  expect(owned?.mechanical?.audit.run(context?.owned as NonNullable<typeof context>['owned'])).toContainEqual({
    status: 'VIOLATION',
    message:
      '.rumdl.toml has drifted from the house template — run "ki repo conform --skill ki-authoring" to correct it',
    subject: '.rumdl.toml'
  })

  owned?.mechanical?.conform?.run(context?.owned as NonNullable<typeof context>['owned'])
  expect(session.proposal().writes).toEqual([{ path: '.rumdl.toml', content: RUMDL_DEFAULT }])
})

test('owned-file exceptions do not suppress missing or unsafe paths', () => {
  const missingRepository = temporaryRepository()
  writeFileSync(join(missingRepository, '.editorconfig'), EDITORCONFIG_DEFAULT)
  const missing = createAuthoringSession(
    {
      mode: 'conform',
      repository: missingRepository,
      userHome: tmpdir(),
      configuration: declareExceptions(missingRepository, [['.rumdl.toml', 'Evidence preservation.']])
    },
    () => ({ clean: true })
  )
  const missingContext = missing.subjects[1]?.context()
  ownedModule.OWNED.items[0]?.mechanical?.conform?.run(
    missingContext?.owned as NonNullable<typeof missingContext>['owned']
  )
  expect(missing.proposal().writes).toEqual([{ path: '.rumdl.toml', content: RUMDL_DEFAULT, create: true }])

  const unsafeRepository = temporaryRepository()
  const outside = join(temporaryRepository(), 'outside')
  writeFileSync(join(unsafeRepository, '.editorconfig'), EDITORCONFIG_DEFAULT)
  writeFileSync(outside, '# do not replace\n')
  symlinkSync(outside, join(unsafeRepository, '.rumdl.toml'))
  const unsafe = createAuthoringSession(
    {
      mode: 'conform',
      repository: unsafeRepository,
      userHome: tmpdir(),
      configuration: declareExceptions(unsafeRepository, [['.rumdl.toml', 'Evidence preservation.']])
    },
    () => ({ clean: true })
  )
  const unsafeContext = unsafe.subjects[1]?.context()
  ownedModule.OWNED.items[0]?.mechanical?.conform?.run(
    unsafeContext?.owned as NonNullable<typeof unsafeContext>['owned']
  )
  expect(unsafe.proposal().writes).toEqual([])
  expect(readFileSync(outside, 'utf8')).toBe('# do not replace\n')
})

test('owned-file exception declarations reject unknown, unexplained, stale, and table-form entries', () => {
  const repository = temporaryRepository()
  writeFileSync(join(repository, '.editorconfig'), EDITORCONFIG_DEFAULT)
  writeFileSync(join(repository, '.rumdl.toml'), RUMDL_DEFAULT)
  const session = createAuthoringSession(
    {
      mode: 'audit',
      repository,
      userHome: tmpdir(),
      configuration: declareExceptions(repository, [
        ['.rumdl.toml', 'No longer needed.'],
        ['.unknown', 'Not owned.'],
        ['.editorconfig']
      ])
    },
    () => ({ clean: true })
  )
  const context = session.subjects[1]?.context()
  const outcomes = ownedModule.OWNED.items[0]?.mechanical?.audit.run(
    context?.owned as NonNullable<typeof context>['owned']
  )

  expect(outcomes).toContainEqual({
    status: 'VIOLATION',
    message:
      '.rumdl.toml matches the house template but retains a declared exception — remove it because No longer needed.',
    subject: '.rumdl.toml'
  })
  expect(outcomes).toContainEqual({
    status: 'VIOLATION',
    message: 'owned_file_exceptions[".unknown"] is not a currently owned file',
    subject: 'owned_file_exceptions'
  })
  expect(outcomes).toContainEqual({
    status: 'VIOLATION',
    message: 'owned_file_exceptions[".editorconfig"] must have its reason as a comment on the line above',
    subject: 'owned_file_exceptions'
  })

  const table = createAuthoringSession(
    {
      mode: 'audit',
      repository,
      userHome: tmpdir(),
      configuration: { owned_file_exceptions: { '.rumdl.toml': 'Grouped as a table.' } }
    },
    () => ({ clean: true })
  )
  const tableContext = table.subjects[1]?.context()
  expect(
    ownedModule.OWNED.items[0]?.mechanical?.audit.run(tableContext?.owned as NonNullable<typeof tableContext>['owned'])
  ).toContainEqual({
    status: 'VIOLATION',
    message:
      'owned_file_exceptions["owned_file_exceptions"] must be an array of owned filenames under [skills.ki-authoring], each with its reason as a comment on the line above',
    subject: 'owned_file_exceptions'
  })
})

test('owned-file conform refuses to propose a write through a symlink', () => {
  const repository = temporaryRepository()
  const outside = join(temporaryRepository(), 'outside')
  writeFileSync(outside, 'do not replace\n')
  symlinkSync(outside, join(repository, '.editorconfig'))
  const session = createAuthoringSession(
    { mode: 'conform', repository, userHome: tmpdir(), configuration: {} },
    () => ({ clean: true })
  )
  const context = session.subjects[1]?.context()
  const owned = ownedModule.OWNED.items[0]

  expect(context?.owned.files.find((file) => file.name === '.editorconfig')?.state).toBe('unsafe')
  owned?.mechanical?.conform?.run(context?.owned as NonNullable<typeof context>['owned'])

  expect(session.proposal().writes.some((write) => write.path === '.editorconfig')).toBe(false)
  expect(readFileSync(outside, 'utf8')).toBe('do not replace\n')
})

test('the repository Markdown audit inspects the selected checkout but never physical Git metadata', () => {
  const repository = temporaryRepository()
  const malformed = '# Fixture\n\n#Missing heading space\n'
  const git = (cwd: string, ...args: string[]) =>
    spawnSync('git', ['-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', ...args], {
      cwd,
      encoding: 'utf8'
    })
  const markdownAudit = (checkout: string) => {
    const context = createAuthoringSession({
      mode: 'audit',
      repository: checkout,
      userHome: tmpdir(),
      configuration: {}
    }).subjects[1]?.context()
    return markdownModule.MARKDOWN.items[0]?.mechanical?.audit.run(
      context?.markdown as NonNullable<typeof context>['markdown']
    )[0]?.status
  }
  writeFileSync(join(repository, '.rumdl.toml'), RUMDL_DEFAULT)
  writeFileSync(join(repository, 'README.md'), '# Fixture\n')
  expect(git(repository, 'init', '--quiet').status).toBe(0)
  expect(git(repository, 'add', '.').status).toBe(0)
  expect(git(repository, 'commit', '--quiet', '-m', 'fixture').status).toBe(0)

  // A sibling linked worktree stored inside physical Git metadata, as some agent tools retain them.
  const sibling = join(repository, '.git', 'tool-worktrees', 'task-0-fixture')
  expect(git(repository, 'worktree', 'add', '--quiet', '-b', 'fixture', sibling).status).toBe(0)
  writeFileSync(join(sibling, 'sibling.md'), malformed)
  mkdirSync(join(repository, '.git', 'notes-fixture'), { recursive: true })
  writeFileSync(join(repository, '.git', 'notes-fixture', 'metadata.md'), malformed)
  expect(markdownAudit(repository)).toBe('PASS')

  // The selected checkout's own Markdown still fails, including in a linked worktree whose
  // `.git` is a pointer file rather than a directory.
  writeFileSync(join(repository, 'selected.md'), malformed)
  expect(markdownAudit(repository)).toBe('VIOLATION')
  expect(lstatSync(join(sibling, '.git')).isFile()).toBe(true)
  expect(markdownAudit(sibling)).toBe('VIOLATION')
})

test('MD-hook requires a package-less hook to check staged Markdown, check-only', () => {
  const repository = temporaryRepository()
  const outcome = () => {
    const context = createAuthoringSession({
      mode: 'audit',
      repository,
      userHome: tmpdir(),
      configuration: {}
    }).subjects[1]?.context()
    const item = markdownModule.MARKDOWN.items.find((candidate) => candidate.code === 'MD-hook')
    return item?.mechanical?.audit.run(context?.markdown as NonNullable<typeof context>['markdown'])[0]
  }
  expect(outcome()?.status).toBe('NOT_APPLICABLE')

  mkdirSync(join(repository, '.githooks'))
  const hook = join(repository, '.githooks', 'pre-commit')
  const staged =
    "git diff --cached --name-only --diff-filter=ACMR -z -- '*.md' | xargs -0 -r rumdl check --quiet -- || exit 1"
  writeFileSync(hook, `#!/bin/sh\n${staged}\n`)
  expect(outcome()?.status).toBe('PASS')

  writeFileSync(hook, `#!/bin/sh\n# ${staged}\n`)
  expect(outcome()?.status).toBe('VIOLATION')
  writeFileSync(hook, `#!/bin/sh\n${staged.replace('--quiet', '--fix')}\n`)
  expect(outcome()?.status).toBe('VIOLATION')

  writeFileSync(join(repository, 'package.json'), '{}\n')
  expect(outcome()?.message).toContain('SCR-11')
})

test('frontmatter honours repository Markdown exclusions and preserves capture bytes', () => {
  const repository = temporaryRepository()
  writeFileSync(
    join(repository, '.rumdl.toml'),
    '[global]\nexclude = ["captures/**", "**/vendor/**", "archive", "**/saved-*.md"]\n'
  )
  const capture = '---\nid: "capture"\n---\n\n# Verbatim capture\n'
  for (const path of [
    'captures/one/README.md',
    'docs/vendor/note.md',
    'archive/note.md',
    'docs/saved-report.md',
    'docs/new-report.md'
  ]) {
    mkdirSync(join(repository, path, '..'), { recursive: true })
    writeFileSync(join(repository, path), capture)
  }
  const session = createAuthoringSession(
    { mode: 'conform', repository, userHome: tmpdir(), configuration: {} },
    () => ({ clean: true })
  )
  const context = session.subjects[1]?.context()
  expect(context?.markdown.frontmatter.files.map((file) => file.path)).toEqual(['docs/new-report.md'])
  const item = markdownModule.MARKDOWN.items.find((candidate) => candidate.code === 'MD-frontmatter')
  item?.mechanical?.conform?.run(context?.markdown as NonNullable<typeof context>['markdown'])
  expect(session.proposal().writes.filter((write) => write.path.endsWith('.md'))).toEqual([
    { path: 'docs/new-report.md', content: capture.replace('"capture"', 'capture') }
  ])
  expect(readFileSync(join(repository, 'captures/one/README.md'), 'utf8')).toBe(capture)
})

test('FMT checks typed documents against the format standards beside the rubric', () => {
  const repository = temporaryRepository()
  const standards = temporaryRepository()
  writeFileSync(
    join(standards, 'standard-formats-sources.md'),
    '---\nki-document-type: standard@x\nki-revised: 2026-11-16T16:58:00Z\n---\n'
  )
  writeFileSync(
    join(standards, 'standard-formats-change.md'),
    '---\nki-document-type: standard@x\nki-revised: 2026-11-09T21:36:32Z\n---\n'
  )
  mkdirSync(join(repository, 'docs'))
  const documents: Record<string, string> = {
    'docs/current.md': '---\nki-document-type: sources@2026-11-16T16:58:00Z\nki-revised: 2026-11-16T17:00:00Z\n---\n',
    'docs/older.md': '---\nki-document-type: sources@2026-11-15T00:17:25Z\nki-revised: 2026-11-15T00:22:04Z\n---\n',
    'docs/ahead.md': '---\nki-document-type: change@2026-11-14T03:00:00Z\nki-revised: 2026-11-14T03:00:00Z\n---\n',
    'docs/commit.md': '---\nki-document-type: change@61229e2d5\nki-revised: 2026-11-16T10:25:00Z\n---\n',
    'docs/unknown.md': '---\nki-document-type: record@2026-11-16T17:10:00Z\nki-revised: 2026-11-16T17:10:00Z\n---\n',
    'docs/unrevised.md': '---\nki-document-type: change@2026-11-09T21:36:32Z\n---\n',
    'docs/resource.md': '---\nki-id: actor:wayland\nki-document-type: actor\n---\n',
    'docs/card.md': '---\nid: industry.tool\ntype: term\n---\n',
    'docs/SKILL.md':
      '---\nname: ki-example\nki-document-type: skill@2026-11-17T01:00:00Z\ndescription: An example.\n---\n',
    'docs/mode-audit.md': '---\nki-document-type: mode@2026-11-17T01:00:00Z\n---\n'
  }
  for (const [path, content] of Object.entries(documents)) writeFileSync(join(repository, path), content)
  const session = createAuthoringSession(
    { mode: 'audit', repository, userHome: tmpdir(), configuration: {} },
    () => ({ clean: true }),
    standards
  )
  const context = session.subjects[1]?.context()
  const formats = context?.formats as NonNullable<typeof context>['formats']
  // The skill files' formats are `ki-skills`', which its own rubric checks.
  expect(formats.documents.map((document) => document.path)).toEqual([
    'docs/ahead.md',
    'docs/commit.md',
    'docs/current.md',
    'docs/older.md',
    'docs/unknown.md',
    'docs/unrevised.md'
  ])
  const type = formatsModule.FORMATS.items.find((item) => item.code === 'FMT-type')
  const version = formatsModule.FORMATS.items.find((item) => item.code === 'FMT-version')
  expect(
    type?.mechanical?.audit.run(formats).map(({ status, subject, message }) => [status, subject, message])
  ).toEqual([
    ['VIOLATION', 'docs/unknown.md', '`ki-document-type` names "record", which has no format standard'],
    ['VIOLATION', 'docs/unrevised.md', 'typed document has no `ki-revised`']
  ])
  expect(version?.mechanical?.audit.run(formats).map(({ status, subject }) => [status, subject])).toEqual([
    ['VIOLATION', 'docs/ahead.md'],
    ['VIOLATION', 'docs/older.md']
  ])
  expect(
    type?.mechanical?.audit.run({ documents: formats.documents, standards: [] }).map(({ status }) => status)
  ).toEqual(['NOT_APPLICABLE'])
})

test("FMT-type warns when `revised` is behind the file's last commit, and skips a file Git cannot date", () => {
  const repository = temporaryRepository()
  const standards = temporaryRepository()
  writeFileSync(
    join(standards, 'standard-formats-change.md'),
    '---\nki-document-type: standard@x\nki-revised: 2026-11-09T21:36:32Z\n---\n'
  )
  const typed = (revised: string) => `---\nki-document-type: change@2026-11-09T21:36:32Z\n${revised}---\n`
  const documents: Record<string, string> = {
    'behind.md': typed('ki-revised: 2026-11-16T10:00:00Z\n'),
    'tolerated.md': typed('ki-revised: 2026-11-16T11:57:00Z\n'),
    'ahead.md': typed('ki-revised: 2026-11-16T12:30:00Z\n'),
    'quoted.md': typed("ki-revised: '2026-11-16T10:00:00Z'\n"),
    'day.md': typed('ki-revised: 2026-11-16\n'),
    'unrevised.md': typed(''),
    'untracked.md': typed('ki-revised: 2026-11-01T00:00:00Z\n')
  }
  for (const [path, content] of Object.entries(documents)) writeFileSync(join(repository, path), content)
  const git = (...args: string[]) =>
    spawnSync('git', ['-c', 'user.name=T', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', ...args], {
      cwd: repository,
      encoding: 'utf8',
      env: {
        PATH: process.env.PATH ?? '',
        HOME: tmpdir(),
        GIT_CONFIG_NOSYSTEM: '1',
        GIT_AUTHOR_DATE: '2026-11-16T12:00:00Z',
        GIT_COMMITTER_DATE: '2026-11-16T13:00:00+01:00'
      }
    })
  expect(git('init', '-q').status).toBe(0)
  const audit = () => {
    const session = createAuthoringSession(
      { mode: 'audit', repository, userHome: tmpdir(), configuration: {} },
      () => ({ clean: true }),
      standards
    )
    const formats = session.subjects[1]?.context()?.formats as NonNullable<
      ReturnType<NonNullable<(typeof session.subjects)[1]>['context']>
    >['formats']
    const type = formatsModule.FORMATS.items.find((item) => item.code === 'FMT-type')
    expect(type?.mechanical?.level).toBe('WARN')
    return type?.mechanical?.audit.run(formats).map(({ subject, message }) => [subject, message])
  }
  expect(audit()).toEqual([['unrevised.md', 'typed document has no `ki-revised`']])
  expect(git('add', '--', ...Object.keys(documents).filter((path) => path !== 'untracked.md')).status).toBe(0)
  expect(git('commit', '-q', '-m', 'fixture').status).toBe(0)
  expect(audit()).toEqual([
    [
      'behind.md',
      "`ki-revised` 2026-11-16T10:00:00Z is behind the file's last commit, 2026-11-16T12:00:00Z: move it if that commit changed the substance, or mark a mechanical commit `Revised-Unchanged: true`"
    ],
    [
      'quoted.md',
      "`ki-revised` 2026-11-16T10:00:00Z is behind the file's last commit, 2026-11-16T12:00:00Z: move it if that commit changed the substance, or mark a mechanical commit `Revised-Unchanged: true`"
    ],
    ['unrevised.md', 'typed document has no `ki-revised`']
  ])
})

test('FMT-type passes over a commit carrying the Revised-Unchanged trailer', () => {
  const repository = temporaryRepository()
  const standards = temporaryRepository()
  writeFileSync(
    join(standards, 'standard-formats-change.md'),
    '---\nki-document-type: standard@x\nki-revised: 2026-11-09T21:36:32Z\n---\n'
  )
  const git = (date: string, ...args: string[]) =>
    spawnSync('git', ['-c', 'user.name=T', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', ...args], {
      cwd: repository,
      encoding: 'utf8',
      env: {
        PATH: process.env.PATH ?? '',
        HOME: tmpdir(),
        GIT_CONFIG_NOSYSTEM: '1',
        GIT_AUTHOR_DATE: date,
        GIT_COMMITTER_DATE: date
      }
    })
  const document = (body: string) =>
    `---\nki-document-type: change@2026-11-09T21:36:32Z\nki-revised: 2026-11-16T12:00:00Z\n---\n\n${body}\n`
  expect(git('2026-11-16T12:00:00Z', 'init', '-q').status).toBe(0)
  for (const path of ['mechanical.md', 'substance.md']) writeFileSync(join(repository, path), document('First.'))
  expect(git('2026-11-16T12:00:00Z', 'add', '--', 'mechanical.md', 'substance.md').status).toBe(0)
  expect(git('2026-11-16T12:00:00Z', 'commit', '-q', '-m', 'first').status).toBe(0)
  writeFileSync(join(repository, 'mechanical.md'), document('Renamed.'))
  expect(git('2026-11-16T14:00:00Z', 'add', '--', 'mechanical.md').status).toBe(0)
  expect(
    git(
      '2026-11-16T14:00:00Z',
      'commit',
      '-q',
      '-m',
      'sweep\n\nRename.\n\nRevised-Unchanged: true\nCo-Authored-By: T <t@example.com>'
    ).status
  ).toBe(0)
  writeFileSync(join(repository, 'substance.md'), document('Changed.'))
  expect(git('2026-11-16T15:00:00Z', 'add', '--', 'substance.md').status).toBe(0)
  expect(git('2026-11-16T15:00:00Z', 'commit', '-q', '-m', 'change\n\nRevised-Unchanged: false').status).toBe(0)
  const session = createAuthoringSession(
    { mode: 'audit', repository, userHome: tmpdir(), configuration: {} },
    () => ({ clean: true }),
    standards
  )
  const formats = session.subjects[1]?.context()?.formats as NonNullable<
    ReturnType<NonNullable<(typeof session.subjects)[1]>['context']>
  >['formats']
  expect(formats.documents.map((entry) => [entry.path, entry.committed])).toEqual([
    ['mechanical.md', '2026-11-16T12:00:00Z'],
    ['substance.md', '2026-11-16T15:00:00Z']
  ])
  const type = formatsModule.FORMATS.items.find((item) => item.code === 'FMT-type')
  expect(type?.mechanical?.audit.run(formats).map(({ subject }) => subject)).toEqual(['substance.md'])
})

test('FMT reads only ki- kebab fields and FMT-prefix warns on the old forms, never reading them', () => {
  const repository = temporaryRepository()
  const standards = temporaryRepository()
  writeFileSync(
    join(standards, 'standard-formats-change.md'),
    '---\nki-document-type: standard@x\nki-revised: 2026-11-09T21:36:32Z\n---\n'
  )
  writeFileSync(
    join(standards, 'standard-formats-sources.md'),
    '---\ntype: standard@x\nrevised: 2026-11-09T21:36:32Z\n---\n'
  )
  const documents: Record<string, string> = {
    'older.md': '---\ntype: change@2026-11-09T21:36:32Z\nrevised: 2026-11-10T00:00:00Z\nstatus: draft\ntitle: T\n---\n',
    'mixed.md': '---\nki-document-type: change@2026-11-09T21:36:32Z\nrevised: 2026-11-10T00:00:00Z\n---\n',
    'snake.md':
      '---\nki-document-type: change@2026-11-09T21:36:32Z\nki-revised: 2026-11-10T00:00:00Z\nki-created_at: 2026-11-01\n---\n',
    'current.md':
      '---\nki-document-type: change@2026-11-09T21:36:32Z\nki-revised: 2026-11-10T00:00:00Z\nki-status: draft\ntitle: T\ntags: [a]\ndate: 2026-11-10\nki-inputs:\n  - a/b@c\nki-workers:\n  - id: one\n    role_name: lead\n---\n',
    'card.md': '---\nid: industry.tool\ntype: term\n---\n'
  }
  for (const [path, content] of Object.entries(documents)) writeFileSync(join(repository, path), content)
  const session = createAuthoringSession(
    { mode: 'audit', repository, userHome: tmpdir(), configuration: {} },
    () => ({ clean: true }),
    standards
  )
  const formats = session.subjects[1]?.context()?.formats as NonNullable<
    ReturnType<NonNullable<(typeof session.subjects)[1]>['context']>
  >['formats']
  // A standard whose version is in the old-form `revised` has no current version.
  expect(formats.standards).toEqual([{ word: 'change', revised: '2026-11-09T21:36:32Z' }, { word: 'sources' }])
  // The old `type` names no typed document, and the old `revised` is never read as `ki-revised`.
  expect(formats.documents.map((entry) => [entry.path, entry.revisedAt])).toEqual([
    ['current.md', '2026-11-10T00:00:00Z'],
    ['mixed.md', undefined],
    ['snake.md', '2026-11-10T00:00:00Z']
  ])
  expect(formats.oldFormDocuments?.map((entry) => entry.path)).toEqual(['older.md'])
  const type = formatsModule.FORMATS.items.find((item) => item.code === 'FMT-type')
  // A `ki-revised` missing beside its old form is FMT-prefix's warning, not FMT-type's finding.
  expect(type?.mechanical?.audit.run(formats).map(({ status }) => status)).toEqual(['PASS'])
  const prefix = formatsModule.FORMATS.items.find((item) => item.code === 'FMT-prefix')
  expect(prefix?.mechanical?.level).toBe('WARN')
  expect(prefix?.mechanical?.audit.run(formats).map(({ subject, message }) => [subject, message])).toEqual([
    ['mixed.md', 'old-form fields, not read; the one-time migration renames them: revised to ki-revised'],
    ['snake.md', 'old-form fields, not read; the one-time migration renames them: ki-created_at to ki-created-at'],
    [
      'older.md',
      'old-form fields, not read; the one-time migration renames them: type to ki-document-type, revised to ki-revised, status to ki-status'
    ]
  ])
  expect(
    prefix?.mechanical?.audit
      .run({ documents: formats.documents.filter((entry) => entry.path === 'current.md'), standards: [] })
      .map(({ status }) => status)
  ).toEqual(['PASS'])
})

test('FMT-record fails a record that breaks the record format, lets ki-revised follow ki-at, checks theme records and reads an older record as written', () => {
  const repository = temporaryRepository()
  mkdirSync(join(repository, 'record'))
  const front = (name: string, extra = '') =>
    `---\nki-id: record:${name}\nki-document-type: record@2026-11-16T23:15:00Z\nki-revised: 2026-11-16T23:15:00Z\nki-at: 2026-11-16T23:15:00Z\ntitle: T\nki-theme: store\nki-packages:\n  - cairn.summit\nki-review: awaiting\n${extra}---\n\n# T\n\n`
  const themed = (name: string, theme: string, sections: string) =>
    `---\nki-id: record:${name}\nki-document-type: record@2026-11-17T02:23:23Z\nki-revised: 2026-11-17T02:23:23Z\ntitle: T\n${theme}ki-packages:\n  - cairn.summit\nki-review: approved\n---\n\n# T\n\nWhat the theme covers.\n\n${sections}`
  const lessons = (name: string) =>
    front(name)
      .replace('record@2026-11-16T23:15:00Z', 'record@2026-11-22T17:40:00Z')
      .replaceAll('2026-11-16T23:15:00Z', '2026-11-22T17:40:00Z')
      .concat('Lead.\n\n')
  const pinned = 'https://github.com/krisb/ki-cairn-store/blob/9968877/record/20261114T0339Z-overnight.md'
  const records: Record<string, string> = {
    '20261116T2315Z-a-batch': `${front('20261116T2315Z-a-batch')}Lead.\n\n## Purpose\n\n## Goals\n\n## What changed\n`,
    '20261116T2315Z-a-batch-as-review': `${front('20261116T2315Z-a-batch-as-review')}Lead.\n\n## What stands today\n\n## Left open\n`,
    '20261116T2315Z-review-good': `${front('20261116T2315Z-review-good')}It replaces [one](${pinned}).\n\n## What stands today\n\n## Left open\n`,
    '20261116T2315Z-review-old-parts': `${front('20261116T2315Z-review-old-parts')}It replaces [one](20261114T0339Z-overnight.md).\n\n## What stands today\n\n## Replaced since\n\n## Detail\n\n## Left open\n`,
    '20261116T2315Z-review-no-links': `${front('20261116T2315Z-review-no-links')}It replaces nothing linked.\n\n## What stands today\n\n## Left open\n`,
    '20261116T2315Z-one-two-three-four-five-six': `${front('20261116T2315Z-one-two-three-four-five-six').replace('ki-review: awaiting', 'ki-review: changes wanted')}Lead.\n\n## Purpose\n\n## Goals\n\n## What changed\n`,
    '20261116T2315Z-no-theme': `${front('20261116T2315Z-no-theme').replace('ki-theme: store\n', '')}Lead.\n\n## Purpose\n\n## Goals\n\n## What changed\n`,
    '20261116T2315Z-written-later': `${front('20261116T2315Z-written-later').replace('ki-revised: 2026-11-16T23:15:00Z', 'ki-revised: 2026-11-17T03:00:00Z')}Lead.\n\n## Purpose\n\n## Goals\n\n## What changed\n`,
    '20261116T2315Z-earlier-revised': `${front('20261116T2315Z-earlier-revised').replace('ki-revised: 2026-11-16T23:15:00Z', 'ki-revised: 2026-11-16T23:00:00Z')}Lead.\n\n## Purpose\n\n## Goals\n\n## What changed\n`,
    // From the version that added Lessons, a batch record needs it; an earlier one may carry it.
    '20261122T1740Z-with-lessons': `${lessons('20261122T1740Z-with-lessons')}## Purpose\n\n## Goals\n\n## What changed\n\n## Lessons\n`,
    '20261122T1740Z-no-lessons': `${lessons('20261122T1740Z-no-lessons')}## Purpose\n\n## Goals\n\n## What changed\n`,
    '20261116T2315Z-early-lessons': `${front('20261116T2315Z-early-lessons')}Lead.\n\n## Purpose\n\n## Goals\n\n## What changed\n\n## Lessons\n`,
    // A theme record following a version before New since may leave it out.
    store: themed('store', 'ki-theme: store\n', '## What stands today\n\n## Left open\n\n## History\n'),
    skills: themed('skills', 'ki-theme: estate\n', '## What stands today\n\n## Left open\n'),
    legal: themed('legal', '', '## What stands today\n\n## Left open\n\n## History\n'),
    '20261114T0339Z-an-older-record-with-a-long-slug':
      '---\nki-document-type: record\nki-at: 2026-11-14T03:39:00Z\ntitle: T\nki-packages:\n  - cairn.summit\nki-review: approved\n---\n\n# T\n\nLead.\n\n## What stands today\n\n## Replaced since\n\n## Detail\n\n## Left open\n',
    '20261114T0400Z-older-and-wrong':
      '---\nki-document-type: record\nki-at: 2026-11-14T05:00:00Z\ntitle: T\nki-packages: []\nki-review: maybe\n---\n\n# T\n',
    // Old-form fields are not read: the missing `ki-at`, `ki-review` and `ki-theme` are left to FMT-prefix's warning,
    // and the wrong time in `at` is not checked.
    '20261116T2315Z-old-form-fields': `${front('20261116T2315Z-old-form-fields')
      .replace('ki-at: 2026-11-16T23:15:00Z', 'at: 2026-11-16T05:00:00Z')
      .replace('ki-review: awaiting', 'review: maybe')
      .replace('ki-theme: store', 'theme: store')}Lead.\n\n## Purpose\n\n## Goals\n\n## What changed\n`,
    // A record named only in the old `type` is no record here: FMT-prefix warns on it.
    '20261114T0500Z-old-type': '---\ntype: record\nat: 2026-11-14T06:00:00Z\nreview: maybe\n---\n\n# T\n'
  }
  for (const [name, content] of Object.entries(records))
    writeFileSync(join(repository, 'record', `${name}.md`), content)
  const session = createAuthoringSession({ mode: 'audit', repository, userHome: tmpdir(), configuration: {} }, () => ({
    clean: true
  }))
  const formats = session.subjects[1]?.context()?.formats as NonNullable<
    ReturnType<NonNullable<(typeof session.subjects)[1]>['context']>
  >['formats']
  expect(formats.records?.some((entry) => entry.path.endsWith('-old-type.md'))).toBe(false)
  expect(formats.oldFormDocuments?.map((entry) => entry.path)).toEqual(['record/20261114T0500Z-old-type.md'])
  const record = formatsModule.FORMATS.items.find((item) => item.code === 'FMT-record')
  expect(record?.mechanical?.level).toBe('FAIL')
  expect(record?.mechanical?.audit.run(formats).map(({ subject, message }) => [subject, message])).toEqual([
    ['record/20261114T0400Z-older-and-wrong.md', "`ki-at` is missing or differs from the file name's time"],
    ['record/20261114T0400Z-older-and-wrong.md', '`ki-review` is not awaiting or approved'],
    ['record/20261116T2315Z-earlier-revised.md', '`ki-revised` is earlier than `ki-at`'],
    ['record/20261116T2315Z-no-theme.md', '`ki-theme` is missing or not a lower-case word'],
    ['record/20261116T2315Z-one-two-three-four-five-six.md', '`ki-review` is not awaiting or approved'],
    ['record/20261116T2315Z-review-no-links.md', 'the opening line links no record it replaces'],
    [
      'record/20261116T2315Z-review-old-parts.md',
      'a consolidated review has What stands today and Left open, and no other section'
    ],
    ['record/20261116T2315Z-review-old-parts.md', 'a record the opening line links is not pinned at a commit'],
    [
      'record/20261122T1740Z-no-lessons.md',
      "a batch record has Purpose, Goals, What changed and Lessons, or the review's What stands today and Left open, and no other section"
    ],
    ['record/legal.md', '`ki-theme` is missing or not a lower-case word'],
    ['record/skills.md', "a theme record's `ki-theme` is not skills"],
    [
      'record/skills.md',
      'a theme record has What stands today, New since <owner> last approved, Left open and History, and no other section'
    ]
  ])
  expect(
    record?.mechanical?.audit.run({ documents: [], standards: [], records: [] }).map(({ status }) => status)
  ).toEqual(['NOT_APPLICABLE'])
})

test('FMT-record takes a theme record with New since and a History with no list, and warns on a dated record in a themed store', () => {
  const repository = temporaryRepository()
  mkdirSync(join(repository, 'record'))
  const theme = (name: string, version: string, sections: string) =>
    `---\nki-id: record:${name}\nki-document-type: record@${version}\nki-revised: ${version}\ntitle: T\nki-theme: ${name}\nki-packages:\n  - cairn.summit\nki-review: awaiting\n---\n\n# T\n\nWhat the theme covers.\n\n${sections}`
  const current = '2026-12-04T10:05:00Z'
  const history =
    "## History\n\nGit keeps the history: [this record's commits](https://github.com/o/r/commits/main/record/x.md).\n"
  const records: Record<string, string> = {
    // New since names the owner by role, whatever the store calls them, and History is a pointer with no list.
    wayfinder: theme(
      'wayfinder',
      current,
      `## What stands today\n\nToday.\n\n## New since the owner last approved\n\n- **A topic.** What landed.\n\n## Left open\n\n${history}`
    ),
    estate: theme(
      'estate',
      current,
      `## What stands today\n\n## New since the steward last approved\n\nNothing yet.\n\n## Left open\n\n${history}`
    ),
    // From the version that added New since, a theme record needs it.
    store: theme('store', current, `## What stands today\n\n## Left open\n\n${history}`),
    // New since in the wrong place, or under another name, is no theme record's section.
    skills: theme(
      'skills',
      current,
      `## What stands today\n\n## Left open\n\n## New since the owner last approved\n\n${history}`
    ),
    legal: theme('legal', current, `## What stands today\n\n## New since last time\n\n## Left open\n\n${history}`),
    '20261204T1000Z-a-batch': `---\nki-id: record:20261204T1000Z-a-batch\nki-document-type: record@${current}\nki-revised: 2026-12-04T10:00:00Z\nki-at: 2026-12-04T10:00:00Z\ntitle: T\nki-theme: store\nki-packages:\n  - cairn.summit\nki-review: awaiting\n---\n\n# T\n\nLead.\n\n## Purpose\n\n## Goals\n\n## What changed\n\n## Lessons\n`
  }
  for (const [name, content] of Object.entries(records))
    writeFileSync(join(repository, 'record', `${name}.md`), content)
  const context = () => {
    const session = createAuthoringSession(
      { mode: 'audit', repository, userHome: tmpdir(), configuration: {} },
      () => ({
        clean: true
      })
    )
    return session.subjects[1]?.context()?.formats as NonNullable<
      ReturnType<NonNullable<(typeof session.subjects)[1]>['context']>
    >['formats']
  }
  const record = formatsModule.FORMATS.items.find((item) => item.code === 'FMT-record')
  const sections =
    'a theme record has What stands today, New since <owner> last approved, Left open and History, and no other section'
  const failures = [
    ['record/legal.md', sections, undefined],
    ['record/skills.md', sections, undefined],
    ['record/store.md', sections, undefined]
  ]
  // With no STORE.md listing themes, a dated record is a store's own business.
  expect(context().themed).toBe(false)
  expect(
    record?.mechanical?.audit.run(context()).map(({ subject, message, level }) => [subject, message, level])
  ).toEqual(failures)
  // A table shown in a code block is an example, not the store's list of themes.
  writeFileSync(
    join(repository, 'STORE.md'),
    '# Store\n\n```markdown\n| Theme | Title |\n| --- | --- |\n| `store` | The store |\n```\n'
  )
  expect(context().themed).toBe(false)
  // A bold header and Windows line endings still list the themes.
  writeFileSync(
    join(repository, 'STORE.md'),
    '# Store\r\n\r\n| **Theme** | Title |\r\n| :-- | --- |\r\n| `store` | The store |\r\n'
  )
  expect(context().themed).toBe(true)
  writeFileSync(
    join(repository, 'STORE.md'),
    '# Store\n\n## Records\n\n| Theme | Title | Covers |\n| --- | --- | --- |\n| `store` | The store | This store |\n'
  )
  expect(context().themed).toBe(true)
  expect(
    record?.mechanical?.audit.run(context()).map(({ subject, message, level }) => [subject, message, level])
  ).toEqual([
    [
      'record/20261204T1000Z-a-batch.md',
      "a dated record in a themed store: its work belongs in its theme record's New since",
      'WARN'
    ],
    ...failures
  ])
})

test('FMT reads the real format standards beside the rubric', () => {
  const session = createAuthoringSession(
    { mode: 'audit', repository: temporaryRepository(), userHome: tmpdir(), configuration: {} },
    () => ({ clean: true })
  )
  const context = session.subjects[1]?.context()
  expect(context?.formats.standards.map((standard) => standard.word)).toEqual([
    'change',
    'design',
    'format',
    'presentation',
    'record',
    'sources',
    'standard'
  ])
  expect(context?.formats.standards.every((standard) => Boolean(standard.revised))).toBe(true)
})

test('PAGE-index warns on a README.md folder page below the root and a same-name folder note', () => {
  const repository = temporaryRepository()
  const files = [
    'README.md',
    'docs/_index.md',
    'docs/guides/README.md',
    'evals/README.md',
    'Pillars/Pillars.md',
    'Pillars/Robots/_index.md',
    'Pillars/Robots/notes.md',
    'Admin/Governance/Governance.md',
    '+/README.md',
    '+/_harbour/README.md',
    '-/_digests/README.md',
    '-/_digests/_digests.md',
    'knowledge/maturation/README.md',
    'graph/graph.md',
    '.github/README.md',
    'packages/tool/README.md',
    'skills/repository/ki-repo-kb/assets/templates/admin/README.md'
  ]
  for (const path of files) {
    mkdirSync(join(repository, path, '..'), { recursive: true })
    writeFileSync(join(repository, path), '# T\n')
  }
  writeFileSync(join(repository, 'packages/tool/package.json'), '{}\n')
  const audit = () => {
    const session = createAuthoringSession(
      { mode: 'audit', repository, userHome: tmpdir(), configuration: {} },
      () => ({
        clean: true
      })
    )
    const context = session.subjects[1]?.context()
    const item = pagesModule.FOLDER_PAGES.items[0]
    expect(item?.mechanical?.level).toBe('WARN')
    return item?.mechanical?.audit
      .run(pagesModule.FOLDER_PAGES.selectContext(context as NonNullable<typeof context>))
      .map(({ status, subject }) => [status, subject])
  }
  // A `knowledge/` or `graph/` folder without `_graph.md` is plain Markdown and is read like any other folder.
  expect(audit()).toEqual([
    ['VIOLATION', 'Admin/Governance/Governance.md'],
    ['VIOLATION', 'Pillars/Pillars.md'],
    ['VIOLATION', 'docs/guides/README.md'],
    ['VIOLATION', 'evals/README.md'],
    ['VIOLATION', 'graph/graph.md'],
    ['VIOLATION', 'knowledge/maturation/README.md']
  ])
  // A folder carrying `_graph.md` is a graph, wherever it sits and in any repository, and nothing inside it is read.
  for (const graph of ['knowledge', 'graph/'])
    writeFileSync(join(repository, graph, '_graph.md'), '---\nid: g\ntype: graph\n---\n')
  expect(audit()).toEqual([
    ['VIOLATION', 'Admin/Governance/Governance.md'],
    ['VIOLATION', 'Pillars/Pillars.md'],
    ['VIOLATION', 'docs/guides/README.md'],
    ['VIOLATION', 'evals/README.md']
  ])
  // A `_graph.md` at the root makes the whole repository a graph, but `docs/` is management and stays plain.
  writeFileSync(join(repository, '_graph.md'), '---\nid: base\ntype: graph\n---\n')
  expect(audit()).toEqual([['VIOLATION', 'docs/guides/README.md']])
})

test('PAGE-index passes a repository whose folders open on _index.md and names the page each old one becomes', () => {
  const repository = temporaryRepository()
  for (const path of ['README.md', 'docs/_index.md', 'docs/roadmap/_index.md', '-/_digests/README.md']) {
    mkdirSync(join(repository, path, '..'), { recursive: true })
    writeFileSync(join(repository, path), '# T\n')
  }
  const item = pagesModule.FOLDER_PAGES.items[0]
  const session = createAuthoringSession({ mode: 'audit', repository, userHome: tmpdir(), configuration: {} }, () => ({
    clean: true
  }))
  const context = session.subjects[1]?.context() as NonNullable<ReturnType<(typeof session.subjects)[1]['context']>>
  expect(item?.mechanical?.audit.run(context.folderPages).map(({ status }) => status)).toEqual(['PASS'])
  expect(
    item?.mechanical?.audit
      .run({ exists: true, pages: [{ path: 'Pillars/Robots/Robots.md', kind: 'folder-note' }] })
      .map(({ message }) => message)
  ).toEqual([
    "a same-name folder note; the folder's page is Pillars/Robots/_index.md, to which the one-time migration renames it"
  ])
  expect(item?.mechanical?.audit.run({ exists: false, pages: [] }).map(({ status }) => status)).toEqual([
    'NOT_APPLICABLE'
  ])
})

test('FMT-reference warns on machine detail in a standard before its reference part, and only there', () => {
  const repository = temporaryRepository()
  const standard = (body: string) =>
    `---\nki-document-type: standard@2026-12-08T21:44:40Z\nki-revised: 2026-12-08T21:50:00Z\n---\n\n${body}`
  const block = (lines: number) => `\`\`\`json\n${'{ "a": 1 }\n'.repeat(lines)}\`\`\`\n`
  const fields = Array.from({ length: 10 }, (_, index) => `- \`field${index}\`: a field\n`).join('')
  mkdirSync(join(repository, 'docs'), { recursive: true })
  const documents: Record<string, string> = {
    'docs/plain.md': standard(`# Plain\n\n## 4. Rules\n\nProse, with a short block.\n\n${block(3)}`),
    'docs/block.md': standard(`# Block\n\n## 4. Rules\n\n${block(15)}`),
    'docs/fields.md': standard(`# Fields\n\n## 4. Rules\n\n${fields}`),
    'docs/hash.md': standard(`# Hash\n\n## 4. Rules\n\nThe digest is ${'a1'.repeat(16)}.\n`),
    'docs/link.md': standard(`# Link\n\n## 4. Rules\n\nSee [commit](https://example.com/blob/${'a1'.repeat(16)}).\n`),
    'docs/moved.md': standard(`# Moved\n\n## 4. Rules\n\nSee 5.1.\n\n## 5. Reference\n\n${block(40)}${fields}`),
    'docs/change.md': `---\nki-document-type: change@2026-12-08T21:44:40Z\nki-revised: 2026-12-08T21:50:00Z\n---\n\n${block(40)}`
  }
  for (const [path, content] of Object.entries(documents)) writeFileSync(join(repository, path), content)
  const session = createAuthoringSession({ mode: 'audit', repository, userHome: tmpdir(), configuration: {} }, () => ({
    clean: true
  }))
  const formats = session.subjects[1]?.context()?.formats as NonNullable<
    ReturnType<NonNullable<(typeof session.subjects)[1]>['context']>
  >['formats']
  const item = formatsModule.FORMATS.items.find((candidate) => candidate.code === 'FMT-reference')
  expect(item?.mechanical?.level).toBe('WARN')
  expect(item?.mechanical?.audit.run(formats).map(({ status, subject }) => [status, subject])).toEqual([
    ['VIOLATION', 'docs/block.md'],
    ['VIOLATION', 'docs/fields.md'],
    ['VIOLATION', 'docs/hash.md']
  ])
  expect(item?.mechanical?.audit.run({ documents: [], standards: [] }).map(({ status }) => status)).toEqual(['PASS'])
  const plain = formatsModule.FORMATS.items.find((candidate) => candidate.code === 'FMT-plain')
  expect(plain?.judgment?.outcomes).toContain('reads plainly')
})
