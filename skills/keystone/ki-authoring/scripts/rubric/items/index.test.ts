import { afterEach, expect, test } from 'bun:test'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, lstatSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import {
  createAuthoringSession,
  EDITORCONFIG_DEFAULT,
  // UNPARK-TN: remove when True North is unparked
  parkedPath,
  RUMDL_DEFAULT,
  renderRumdl
} from '../contexts/authoring.ts'
import * as deliveredModule from './delivered.ts'
import * as formatsModule from './formats.ts'
import catalogue, * as indexModule from './index.ts'
import * as markdownModule from './markdown.ts'
import * as ownedModule from './owned.ts'
import * as pagesModule from './pages.ts'
import * as readingModule from './reading.ts'
import * as synchronisationModule from './sync.ts'
import * as tomlModule from './toml.ts'
import * as whitepapersModule from './whitepapers.ts'

const temporaryDirectories: string[] = []

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) rmSync(directory, { recursive: true, force: true })
})

const temporaryRepository = (): string => {
  const repository = tempDir('ki-authoring-')
  temporaryDirectories.push(repository)
  return repository
}

test('the default export is the sole catalogue entrypoint and families are complete modules', () => {
  expect(Object.keys(indexModule)).toEqual(['default'])
  expect(Object.keys(formatsModule)).toEqual(['FORMATS'])
  expect(Object.keys(markdownModule)).toEqual(['MARKDOWN'])
  expect(Object.keys(ownedModule)).toEqual(['OWNED'])
  expect(Object.keys(pagesModule)).toEqual(['FOLDER_PAGES'])
  expect(Object.keys(readingModule)).toEqual(['READING'])
  expect(Object.keys(tomlModule)).toEqual(['TOML'])
  expect(Object.keys(whitepapersModule)).toEqual(['WHITEPAPERS'])
  expect(Object.keys(deliveredModule)).toEqual(['DELIVERED'])
  expect(Object.keys(synchronisationModule)).toEqual(['SYNCHRONISATION'])
  expect(catalogue.families.map((family) => family.code)).toEqual([
    'RUBRIC',
    'FMT',
    'PAGE',
    'MD',
    'READ',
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
    'FMT-title',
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
    'READ-modes',
    'READ-stable',
    'READ-tables',
    'READ-states',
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
    'DLV-plain',
    'DLV-titles',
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

test('the canonical rumdl template accepts an import-only CLAUDE.md and still requires a heading elsewhere', () => {
  const repository = temporaryRepository()
  mkdirSync(join(repository, 'nested'))
  writeFileSync(join(repository, 'rumdl.toml'), RUMDL_DEFAULT)
  writeFileSync(join(repository, 'CLAUDE.md'), '@AGENTS.md\n')
  writeFileSync(join(repository, 'nested/CLAUDE.md'), '@AGENTS.md\n')
  writeFileSync(join(repository, 'AGENTS.md'), '# Agents\n')
  const check = (): ReturnType<typeof spawnSync> =>
    spawnSync('bunx', ['rumdl', 'check', '--config', 'rumdl.toml', '.'], { cwd: repository, encoding: 'utf8' })
  expect(check().status, String(check().stdout)).toBe(0)
  writeFileSync(join(repository, 'AGENTS.md'), 'No heading.\n')
  const result = check()
  expect(result.status).not.toBe(0)
  expect(String(result.stdout)).toContain('AGENTS.md')
  expect(String(result.stdout)).not.toContain('CLAUDE.md')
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

test('a drifted .rumdl.toml with an undeclared exclusion is kept until the exclusion is declared', () => {
  const repository = temporaryRepository()
  writeFileSync(join(repository, '.editorconfig'), EDITORCONFIG_DEFAULT)
  writeFileSync(
    join(repository, '.rumdl.toml'),
    RUMDL_DEFAULT.replace('exclude = [\n', 'exclude = [\n  # byte-locked\n  "packages/stoa", "packages/stoa-extra",\n')
  )
  const run = (configuration: Record<string, unknown>) => {
    const session = createAuthoringSession({ mode: 'conform', repository, userHome: tmpdir(), configuration }, () => ({
      clean: true
    }))
    const context = session.subjects[1]?.context()
    const owned = ownedModule.OWNED.items[0]
    const outcomes = owned?.mechanical?.audit.run(context?.owned as NonNullable<typeof context>['owned'])
    owned?.mechanical?.conform?.run(context?.owned as NonNullable<typeof context>['owned'])
    return { outcomes, writes: session.proposal().writes }
  }

  const undeclared = run({})
  expect(undeclared.outcomes?.map(({ message }) => message)).toContainEqual(
    '.rumdl.toml excludes "packages/stoa", "packages/stoa-extra", which no rumdl_exclude declares — declare them under [skills.ki-authoring] in .ki.toml; CONFORM leaves the file as it is until then'
  )
  expect(undeclared.writes).toEqual([])

  // Declared, the entries are rendered into the file, so it is the expected one and nothing is lost.
  const declared = run(declareGenerated(repository, ['packages/stoa', 'packages/stoa-extra']))
  expect(declared.writes).toEqual([
    { path: '.rumdl.toml', content: renderRumdl(['packages/stoa', 'packages/stoa-extra']) }
  ])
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

/**
 * Makes each folder a generated one: each holds a generated card, a generator writes it, a lock outside the folder
 * records its sha256, and a package script reached from `test` runs the generator's lock check. Returns the declaration.
 */
const declareGenerated = (repository: string, folders: readonly string[], lock = 'generated.lock.json') => {
  const files: Record<string, string> = {}
  for (const folder of folders) {
    mkdirSync(join(repository, folder), { recursive: true })
    const content = `---\nid: generated\n---\n\n# Generated ${folder}\n`
    writeFileSync(join(repository, folder, 'card.md'), content)
    files[`${folder}/card.md`] = createHash('sha256').update(content).digest('hex')
  }
  mkdirSync(join(repository, 'scripts'), { recursive: true })
  writeFileSync(join(repository, 'scripts', 'generate.ts'), "console.log('write the cards')\n")
  writeFileSync(join(repository, 'scripts', 'verify-lock.ts'), `const lock = '${lock}'\nconsole.log(lock)\n`)
  writeFileSync(join(repository, lock), JSON.stringify({ generator: 'scripts/generate.ts', files }))
  writeFileSync(
    join(repository, 'package.json'),
    JSON.stringify({ scripts: { test: 'bun run verify:lock', 'verify:lock': 'bun scripts/verify-lock.ts' } })
  )
  return {
    rumdl_exclude: [...folders],
    rumdl_exclude_verifiers: Object.fromEntries(folders.map((folder) => [folder, { lock, check: 'verify:lock' }]))
  }
}

/** Runs OWN-1 over a fresh session and returns its outcomes, the context, and the session. */
const ownedRun = (repository: string, mode: 'audit' | 'conform', configuration: Record<string, unknown>) => {
  const session = createAuthoringSession({ mode, repository, userHome: tmpdir(), configuration }, () => ({
    clean: true
  }))
  const context = session.subjects[1]?.context() as NonNullable<
    ReturnType<NonNullable<(typeof session.subjects)[1]>['context']>
  >
  const owned = ownedModule.OWNED.items[0]
  return { session, context, outcomes: owned?.mechanical?.audit.run(context.owned) ?? [], owned }
}

test('a declared rumdl_exclude is rendered into .rumdl.toml, kept by conform, and honoured by the Markdown audits', () => {
  const repository = temporaryRepository()
  writeFileSync(join(repository, '.editorconfig'), EDITORCONFIG_DEFAULT)
  writeFileSync(join(repository, '.rumdl.toml'), RUMDL_DEFAULT)
  mkdirSync(join(repository, 'knowledge', 'graph'), { recursive: true })
  writeFileSync(join(repository, 'knowledge', 'graph', 'card.md'), '---\nki-kind: "card"\n---\n\n#Imported card\n')
  const verified = declareGenerated(repository, ['knowledge/graph', 'imports/feed'])
  const configuration = {
    ...verified,
    rumdl_exclude: ['knowledge/graph', 'imports/feed', 'knowledge/graph', 'node_modules']
  }

  const before = ownedRun(repository, 'conform', configuration)
  expect(before.outcomes).toContainEqual({
    status: 'VIOLATION',
    message:
      '.rumdl.toml has drifted from the house template — run "ki repo conform --skill ki-authoring" to correct it',
    subject: '.rumdl.toml'
  })
  // The declared folder is out of the in-process audits before CONFORM has rendered it.
  expect(before.context.markdown.frontmatter.files).toEqual([])
  before.owned?.mechanical?.conform?.run(before.context.owned)
  const write = before.session.proposal().writes.find((entry) => entry.path === '.rumdl.toml')
  expect(write?.content).toBe(renderRumdl(['imports/feed', 'knowledge/graph']))
  const parsed = Bun.TOML.parse(write?.content ?? '') as { global: { exclude: string[] } }
  // Sorted, without duplicates, and without restating a template entry.
  expect(parsed.global.exclude.slice(-2)).toEqual(['imports/feed', 'knowledge/graph'])
  expect(parsed.global.exclude.filter((entry) => entry === 'node_modules')).toHaveLength(1)
  writeFileSync(join(repository, '.rumdl.toml'), write?.content ?? '')

  const after = ownedRun(repository, 'conform', configuration)
  expect(after.outcomes).toContainEqual({
    status: 'PASS',
    message: '.rumdl.toml matches the house template',
    subject: '.rumdl.toml'
  })
  expect(after.outcomes).toContainEqual({
    status: 'INFO',
    message: '.rumdl.toml excludes the declared "imports/feed", "knowledge/graph", "node_modules"',
    subject: 'rumdl_exclude'
  })
  after.owned?.mechanical?.conform?.run(after.context.owned)
  expect(after.session.proposal().writes).toEqual([])

  // rumdl itself reads the rendered exclusion.
  const result = spawnSync('bunx', ['rumdl', 'check', '.'], { cwd: repository, encoding: 'utf8' })
  expect(result.status).toBe(0)
})

test('without a declaration the rendered exclusion is drift CONFORM will not drop, and a hand edit beside a declaration is still drift', () => {
  const repository = temporaryRepository()
  writeFileSync(join(repository, '.editorconfig'), EDITORCONFIG_DEFAULT)
  writeFileSync(join(repository, '.rumdl.toml'), renderRumdl(['knowledge/graph']))
  const undeclared = ownedRun(repository, 'conform', {})
  expect(undeclared.outcomes).toContainEqual({
    status: 'VIOLATION',
    message:
      '.rumdl.toml excludes "knowledge/graph", which no rumdl_exclude declares — declare them under [skills.ki-authoring] in .ki.toml; CONFORM leaves the file as it is until then',
    subject: '.rumdl.toml'
  })
  // The exclusion may be deliberate, so CONFORM does not silently drop it.
  undeclared.owned?.mechanical?.conform?.run(undeclared.context.owned)
  expect(undeclared.session.proposal().writes).toEqual([])

  writeFileSync(join(repository, '.rumdl.toml'), `${renderRumdl(['knowledge/graph'])}\n[MD041]\nenabled = false\n`)
  const edited = ownedRun(repository, 'audit', declareGenerated(repository, ['knowledge/graph']))
  expect(edited.context.owned.files.find((file) => file.name === '.rumdl.toml')?.state).toBe('drifted')
})

test('a malformed or escaping rumdl_exclude is a violation and conform leaves .rumdl.toml alone', () => {
  const repository = temporaryRepository()
  writeFileSync(join(repository, '.editorconfig'), EDITORCONFIG_DEFAULT)
  writeFileSync(join(repository, '.rumdl.toml'), '# local\n')
  const declared = ['knowledge/graph', '/etc', '../sibling', 'a/../../b', '', ' padded', 'C:/x', 'a\\b', './x', '**', 3]
  const verified = declareGenerated(repository, ['knowledge/graph'])
  const { outcomes, context, owned, session } = ownedRun(repository, 'conform', {
    ...verified,
    rumdl_exclude: declared
  })
  const messages = outcomes.filter((outcome) => outcome.subject === 'rumdl_exclude').map((outcome) => outcome.message)
  const note = ' — CONFORM leaves .rumdl.toml as it is until it is corrected'
  expect(messages).toEqual([
    `rumdl_exclude["/etc"] must be relative to the repository root, not absolute${note}`,
    `rumdl_exclude["../sibling"] must not escape the repository with ".."${note}`,
    `rumdl_exclude["a/../../b"] must not escape the repository with ".."${note}`,
    `rumdl_exclude[""] must not be empty${note}`,
    `rumdl_exclude[" padded"] must not carry surrounding whitespace${note}`,
    `rumdl_exclude["C:/x"] must be relative to the repository root, not absolute${note}`,
    `rumdl_exclude["a\\\\b"] must use forward slashes${note}`,
    `rumdl_exclude["./x"] must be a normalised path${note}`,
    `rumdl_exclude["**"] must name a folder or file, not the whole repository${note}`,
    `rumdl_exclude["3"] must be a repository-relative path string${note}`
  ])
  expect(outcomes.every((outcome) => outcome.subject !== 'rumdl_exclude' || outcome.status === 'VIOLATION')).toBe(true)
  owned?.mechanical?.conform?.run(context.owned)
  expect(session.proposal().writes.some((write) => write.path === '.rumdl.toml')).toBe(false)

  const table = ownedRun(repository, 'audit', { rumdl_exclude: { 'knowledge/graph': true } })
  expect(table.outcomes).toContainEqual({
    status: 'VIOLATION',
    message: 'rumdl_exclude must be an array of repository-relative paths under [skills.ki-authoring]',
    subject: 'rumdl_exclude'
  })
})

// Negative fixtures: an ordinary authored source never goes green solely because a path was declared excluded.
const excludedMessages = (repository: string, configuration: Record<string, unknown>) => {
  const run = ownedRun(repository, 'conform', configuration)
  run.owned?.mechanical?.conform?.run(run.context.owned)
  return {
    messages: run.outcomes.filter(({ subject }) => subject === 'rumdl_exclude').map(({ message }) => message),
    statuses: run.outcomes.filter(({ subject }) => subject === 'rumdl_exclude').map(({ status }) => status),
    wrote: run.session.proposal().writes.some((write) => write.path === '.rumdl.toml'),
    excluded: run.context.markdown.frontmatter.files
  }
}

const authoredRepository = () => {
  const repository = temporaryRepository()
  writeFileSync(join(repository, '.editorconfig'), EDITORCONFIG_DEFAULT)
  writeFileSync(join(repository, '.rumdl.toml'), '# local\n')
  mkdirSync(join(repository, 'docs'), { recursive: true })
  writeFileSync(join(repository, 'README.md'), '---\nki-kind: "card"\n---\n\n# Authored\n')
  writeFileSync(join(repository, 'docs', 'guide.md'), '---\nki-kind: "card"\n---\n\n# Authored guide\n')
  return repository
}

test('a declared README or authored Markdown file is a violation and is not excluded or rendered', () => {
  const repository = authoredRepository()
  for (const entry of ['README.md', 'docs/guide.md', 'docs/README.md']) {
    const { messages, statuses, wrote, excluded } = excludedMessages(repository, { rumdl_exclude: [entry] })
    expect(messages).toEqual([
      `rumdl_exclude[${JSON.stringify(entry)}] must name a folder of generated or imported content, not a README or an authored Markdown file — CONFORM leaves .rumdl.toml as it is until it is corrected`
    ])
    expect(statuses).toEqual(['VIOLATION'])
    expect(wrote).toBe(false)
    // The authored files are still read by the in-process audits, which flag their quoted scalars.
    expect(excluded.map(({ path }) => path)).toEqual(['README.md', 'docs/guide.md'])
  }
})

test('a declared authored folder without a recorded verifier is a violation and is not excluded', () => {
  const repository = authoredRepository()
  const { messages, wrote, excluded } = excludedMessages(repository, { rumdl_exclude: ['docs'] })
  expect(messages).toEqual([
    'rumdl_exclude["docs"] has no verifier: name the generator or lock that records and verifies this folder in rumdl_exclude_verifiers — CONFORM leaves .rumdl.toml as it is until it is corrected'
  ])
  expect(wrote).toBe(false)
  expect(excluded.map(({ path }) => path)).toContain('docs/guide.md')
})

test('a declared glob, a missing folder and a file are violations', () => {
  const repository = authoredRepository()
  writeFileSync(join(repository, 'notes'), 'a file\n')
  const { messages } = excludedMessages(repository, { rumdl_exclude: ['docs/*', 'imports/feed', 'notes'] })
  const note = ' — CONFORM leaves .rumdl.toml as it is until it is corrected'
  expect(messages).toEqual([
    `rumdl_exclude["docs/*"] must name one folder, not a glob pattern${note}`,
    `rumdl_exclude["imports/feed"] must name an existing folder${note}`,
    `rumdl_exclude["notes"] must name an existing folder, not a file or link${note}`
  ])
})

test('a stub, a lock that does not cover the folder or an unwired check is a violation', () => {
  const note = ' — CONFORM leaves .rumdl.toml as it is until it is corrected'
  // The exit-0 stub that only names the folder.
  const stub = authoredRepository()
  writeFileSync(join(stub, 'checker.sh'), '# docs\nexit 0\n')
  const stubbed = excludedMessages(stub, {
    rumdl_exclude: ['docs'],
    rumdl_exclude_verifiers: { docs: { lock: 'checker.sh', check: 'test' } }
  })
  expect(stubbed.messages).toEqual([`rumdl_exclude["docs"] verifier lock checker.sh is not JSON${note}`])
  expect(stubbed.wrote).toBe(false)
  expect(stubbed.excluded.map(({ path }) => path)).toContain('docs/guide.md')

  // An authored guide.md inside a declared folder that a lock does not cover.
  const authored = authoredRepository()
  const uncovered = excludedMessages(authored, declareGenerated(authored, ['docs']))
  expect(uncovered.messages).toEqual([
    `rumdl_exclude["docs"] verifier lock generated.lock.json does not cover docs/guide.md with its current sha256, so it is not generated content${note}`
  ])
  expect(uncovered.wrote).toBe(false)
  expect(uncovered.excluded.map(({ path }) => path)).toContain('docs/guide.md')

  // A real lock whose check is not wired into the test or verify script.
  const unwired = authoredRepository()
  const lockDeclaration = declareGenerated(unwired, ['generated'])
  writeFileSync(
    join(unwired, 'package.json'),
    JSON.stringify({ scripts: { test: 'bun test', 'verify:lock': 'bun scripts/verify-lock.ts' } })
  )
  expect(excludedMessages(unwired, lockDeclaration).messages).toEqual([
    `rumdl_exclude["generated"] verifier check "verify:lock" is not a package script reached from the test or verify script${note}`
  ])

  // A wired script that does nothing with the lock, and an empty generator.
  const inert = authoredRepository()
  const inertDeclaration = declareGenerated(inert, ['generated'])
  writeFileSync(join(inert, 'scripts', 'verify-lock.ts'), '// generated.lock.json\nprocess.exit(0)\n')
  expect(excludedMessages(inert, inertDeclaration).messages).toEqual([
    `rumdl_exclude["generated"] verifier check "verify:lock" does not run a command that names generated.lock.json${note}`
  ])
  writeFileSync(join(inert, 'scripts', 'verify-lock.ts'), "console.log('generated.lock.json')\n")
  writeFileSync(join(inert, 'scripts', 'generate.ts'), '// nothing\n')
  expect(excludedMessages(inert, inertDeclaration).messages).toEqual([
    `rumdl_exclude["generated"] verifier lock generated.lock.json must name an existing non-empty generator outside the folder${note}`
  ])

  const stale = authoredRepository()
  expect(
    excludedMessages(stale, {
      ...declareGenerated(stale, ['generated']),
      rumdl_exclude_verifiers: {
        generated: { lock: 'generated.lock.json', check: 'verify:lock' },
        unrelated: { lock: 'generated.lock.json', check: 'verify:lock' }
      }
    }).messages
  ).toEqual([`rumdl_exclude["unrelated"] is a rumdl_exclude_verifiers key that no rumdl_exclude entry names${note}`])
})

test('a folder whose lock covers it and whose check is wired into test is accepted and rendered', () => {
  const repository = authoredRepository()
  const accepted = excludedMessages(repository, declareGenerated(repository, ['knowledge/graph']))
  expect(accepted.statuses).toEqual(['INFO'])
  expect(accepted.wrote).toBe(true)
})

test('the rumdl audit and CONFORM leave a held tn folder unopened and unrewritten', () => {
  const repository = temporaryRepository()
  writeFileSync(join(repository, '.editorconfig'), EDITORCONFIG_DEFAULT)
  writeFileSync(join(repository, '.rumdl.toml'), RUMDL_DEFAULT)
  mkdirSync(join(repository, 'knowledge', 'tn'), { recursive: true })
  // Three blank lines break MD012: rumdl would report and, under CONFORM, rewrite this file if it were opened.
  writeFileSync(join(repository, 'knowledge', 'tn', 'Held.md'), '# Held\n\n\n\ntext\n')
  const session = createAuthoringSession({ mode: 'conform', repository, userHome: tmpdir(), configuration: {} })
  const context = session.subjects[1]?.context() as NonNullable<ReturnType<(typeof session.subjects)[1]['context']>>
  expect(context.markdown.audit.clean).toBe(true)
  markdownModule.MARKDOWN.items.find((item) => item.code === 'MD-mech')?.mechanical?.conform?.run(context.markdown)
  const commands = session.proposal().commands ?? []
  expect(commands.length).toBeGreaterThan(0)
  for (const command of commands) expect(command.arguments).toContain('knowledge/tn')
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
    '---\nki-document-type: standard@x\nki-revised: 2026-11-16T16:58:00Z\nki-version: 0.2.x\n---\n'
  )
  writeFileSync(
    join(standards, 'standard-formats-change.md'),
    '---\nki-document-type: standard@x\nki-revised: 2026-11-09T21:36:32Z\nki-version: 0.x.x\n---\n'
  )
  mkdirSync(join(repository, 'docs'))
  const documents: Record<string, string> = {
    'docs/current.md': '---\nki-document-type: sources@0.2.x\nki-revised: 2026-11-16T17:00:00Z\n---\n',
    'docs/moving.md': '---\nki-document-type: sources@0.x.x\nki-revised: 2026-11-16T17:00:00Z\n---\n',
    'docs/older.md': '---\nki-document-type: sources@0.1.x\nki-revised: 2026-11-15T00:22:04Z\n---\n',
    'docs/legacy.md': '---\nki-document-type: sources@2026-11-15T00:17:25Z\nki-revised: 2026-11-15T00:22:04Z\n---\n',
    'docs/ahead.md': '---\nki-document-type: change@1.x.x\nki-revised: 2026-11-14T03:00:00Z\n---\n',
    'docs/commit.md': '---\nki-document-type: change@61229e2d5\nki-revised: 2026-11-16T10:25:00Z\n---\n',
    'docs/unknown.md': '---\nki-document-type: record@2026-11-16T17:10:00Z\nki-revised: 2026-11-16T17:10:00Z\n---\n',
    'docs/unrevised.md': '---\nki-document-type: change@2026-11-09T21:36:32Z\n---\n',
    'docs/resource.md': '---\nki-id: actor:alder\nki-document-type: actor\n---\n',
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
    'docs/legacy.md',
    'docs/moving.md',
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

test('FMT-version compares major, minor then patch, the first differing fixed part deciding', () => {
  const version = formatsModule.FORMATS.items.find((item) => item.code === 'FMT-version')
  const standing = (ref: string, current: string) =>
    version?.mechanical?.audit
      .run({
        documents: [{ path: 'docs/a.md', word: 'change', ref }],
        standards: [{ word: 'change', version: current }]
      } as never)
      .map(({ status, message }) => (status === 'PASS' ? 'PASS' : message))
  expect(standing('0.9.x', '1.0.x')).toEqual(['out of date: follows change@0.9.x, the format is now at 1.0.x'])
  expect(standing('1.0.x', '0.9.x')).toEqual(["names change@1.0.x, later than the format's current version, 0.9.x"])
  expect(standing('1.2.x', '1.3.x')).toEqual(['out of date: follows change@1.2.x, the format is now at 1.3.x'])
  expect(standing('1.2.x', '1.10.x')).toEqual(['out of date: follows change@1.2.x, the format is now at 1.10.x'])
  expect(standing('0.x.x', '0.9.x')).toEqual(['PASS'])
  expect(standing('0.x.x', '0.x.x')).toEqual(['PASS'])
})

test('FMT reads only ki- kebab fields and FMT-prefix warns on the old forms, never reading them', () => {
  const repository = temporaryRepository()
  const standards = temporaryRepository()
  writeFileSync(
    join(standards, 'standard-formats-change.md'),
    '---\nki-document-type: standard@x\nki-revised: 2026-11-09T21:36:32Z\nki-version: 0.x.x\n---\n'
  )
  writeFileSync(
    join(standards, 'standard-formats-sources.md'),
    '---\ntype: standard@x\nrevised: 2026-11-09T21:36:32Z\nversion: 0.x.x\n---\n'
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
  // A standard whose version field is in an old form has no current version.
  expect(formats.standards).toEqual([{ word: 'change', version: '0.x.x' }, { word: 'sources' }])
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
  expect(context?.formats.standards.every((standard) => Boolean(standard.version))).toBe(true)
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
    'py/plain/README.md',
    'py/table/README.md',
    'py/unnamed/README.md',
    'py/other/README.md',
    'packages/vendored/assets/README.md',
    'packages/own/assets/README.md',
    'skills/repository/ki-repo-kb/assets/templates/admin/README.md'
  ]
  for (const path of files) {
    mkdirSync(join(repository, path, '..'), { recursive: true })
    writeFileSync(join(repository, path), '# T\n')
  }
  writeFileSync(join(repository, 'packages/tool/package.json'), '{}\n')
  // A README that a pyproject.toml names under [project], as a string or a table, is the package's own; others are read.
  writeFileSync(join(repository, 'py/plain/pyproject.toml'), '[project]\nname = "a"\nreadme = "README.md"\n')
  writeFileSync(
    join(repository, 'py/table/pyproject.toml'),
    '[project]\nname = "b"\nreadme = { file = "README.md", content-type = "text/markdown" }\n'
  )
  writeFileSync(join(repository, 'py/unnamed/pyproject.toml'), '[project]\nname = "c"\n')
  writeFileSync(join(repository, 'py/other/pyproject.toml'), '[project]\nname = "d"\nreadme = "docs/INTRO.md"\n')
  // A vendored package, beside its root lock, is passed over at any depth; an unlocked package folder is read.
  writeFileSync(join(repository, 'vendored-lock.json'), '{}\n')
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
    ['VIOLATION', 'knowledge/maturation/README.md'],
    ['VIOLATION', 'packages/own/assets/README.md'],
    ['VIOLATION', 'py/other/README.md'],
    ['VIOLATION', 'py/unnamed/README.md']
  ])
  // A folder carrying `_graph.md` is a graph, wherever it sits and in any repository, and nothing inside it is read.
  for (const graph of ['knowledge', 'graph/'])
    writeFileSync(join(repository, graph, '_graph.md'), '---\nid: g\ntype: graph\n---\n')
  expect(audit()).toEqual([
    ['VIOLATION', 'Admin/Governance/Governance.md'],
    ['VIOLATION', 'Pillars/Pillars.md'],
    ['VIOLATION', 'docs/guides/README.md'],
    ['VIOLATION', 'evals/README.md'],
    ['VIOLATION', 'packages/own/assets/README.md'],
    ['VIOLATION', 'py/other/README.md'],
    ['VIOLATION', 'py/unnamed/README.md']
  ])
  // A `_graph.md` at the root makes the whole repository a graph, but `docs/` is management and stays plain.
  writeFileSync(join(repository, '_graph.md'), '---\nid: base\ntype: graph\n---\n')
  expect(audit()).toEqual([['VIOLATION', 'docs/guides/README.md']])
})

test('PAGE-index skips gitignored paths, such as a vendored clone, and names the manual rename', () => {
  const repository = temporaryRepository()
  for (const path of [
    'docs/_index.md',
    'docs/guides/README.md',
    'vendor/clone/docs/README.md',
    'vendor/clone/src/src.md'
  ]) {
    mkdirSync(join(repository, path, '..'), { recursive: true })
    writeFileSync(join(repository, path), '# T\n')
  }
  const audit = () => {
    const session = createAuthoringSession(
      { mode: 'audit', repository, userHome: tmpdir(), configuration: {} },
      () => ({
        clean: true
      })
    )
    const context = session.subjects[1]?.context() as NonNullable<ReturnType<(typeof session.subjects)[1]['context']>>
    return pagesModule.FOLDER_PAGES.items[0]?.mechanical?.audit.run(context.folderPages)
  }
  // Outside Git every file is read.
  expect(audit()?.map(({ subject }) => subject)).toEqual([
    'docs/guides/README.md',
    'vendor/clone/docs/README.md',
    'vendor/clone/src/src.md'
  ])
  expect(spawnSync('git', ['init', '-q'], { cwd: repository }).status).toBe(0)
  writeFileSync(join(repository, '.gitignore'), 'vendor/\n')
  const findings = audit()
  expect(findings?.map(({ subject }) => subject)).toEqual(['docs/guides/README.md'])
  expect(findings?.[0]?.message).toContain('`git mv docs/guides/README.md docs/guides/_index.md`')
  expect(findings?.[0]?.message).not.toContain('one-time migration')
  const remediation = pagesModule.FOLDER_PAGES.items[0]?.mechanical?.remediation
  expect(remediation?.class === 'diagnostic' && remediation.guidance).toContain('git mv README.md _index.md')
})

// UNPARK-TN: remove when True North is unparked
test('PAGE-index leaves a parked tn folder, and everything below it, unread', () => {
  const repository = temporaryRepository()
  for (const path of [
    'docs/guides/README.md',
    'knowledge/curated/tn/tn-principal/Streams/README.md',
    'knowledge/curated/tn/Loose/README.md',
    'knowledge/curated/tnx/Streams/README.md',
    'knowledge/curated/tn-foo/Streams/README.md'
  ]) {
    mkdirSync(join(repository, path, '..'), { recursive: true })
    writeFileSync(join(repository, path), '# T\n')
  }
  const session = createAuthoringSession({ mode: 'audit', repository, userHome: tmpdir(), configuration: {} }, () => ({
    clean: true
  }))
  const context = session.subjects[1]?.context() as NonNullable<ReturnType<(typeof session.subjects)[1]['context']>>
  expect(
    pagesModule.FOLDER_PAGES.items[0]?.mechanical?.audit.run(context.folderPages).map(({ subject }) => subject)
  ).toEqual([
    'knowledge/curated/tn',
    'docs/guides/README.md',
    'knowledge/curated/tn-foo/Streams/README.md',
    'knowledge/curated/tnx/Streams/README.md'
  ])
  expect(parkedPath('a/tn/tn-principal/b.md')).toBe(true)
  for (const path of ['a/tnx/b.md', 'a/tn-foo/b.md', 'a/TN/b.md']) expect(parkedPath(path)).toBe(false)
})

test('PAGE-index reports a held tn folder as held, not evaluated, and never as a clean pass', () => {
  const repository = temporaryRepository()
  for (const path of ['docs/_index.md', 'knowledge/tn/Loose/README.md']) {
    mkdirSync(join(repository, path, '..'), { recursive: true })
    writeFileSync(join(repository, path), '# T\n')
  }
  const session = createAuthoringSession({ mode: 'audit', repository, userHome: tmpdir(), configuration: {} }, () => ({
    clean: true
  }))
  const context = session.subjects[1]?.context() as NonNullable<ReturnType<(typeof session.subjects)[1]['context']>>
  const outcomes = pagesModule.FOLDER_PAGES.items[0]?.mechanical?.audit.run(context.folderPages) ?? []
  expect(outcomes.map(({ status }) => status)).toEqual(['INFO'])
  expect(outcomes[0]?.subject).toBe('knowledge/tn')
  expect(outcomes[0]?.message).toContain('held and was not evaluated')
  // The same checks over a repository with no held folder still pass cleanly.
  const open = temporaryRepository()
  mkdirSync(join(open, 'docs'), { recursive: true })
  writeFileSync(join(open, 'docs/_index.md'), '# T\n')
  const clean = createAuthoringSession(
    { mode: 'audit', repository: open, userHome: tmpdir(), configuration: {} },
    () => ({
      clean: true
    })
  )
  const cleanContext = clean.subjects[1]?.context() as NonNullable<ReturnType<(typeof clean.subjects)[1]['context']>>
  expect(
    pagesModule.FOLDER_PAGES.items[0]?.mechanical?.audit.run(cleanContext.folderPages).map(({ status }) => status)
  ).toEqual(['PASS'])
})

test('MD-frontmatter and FMT-type report held scope as not evaluated, not as a clean pass', () => {
  const repository = temporaryRepository()
  mkdirSync(join(repository, 'a/tn'), { recursive: true })
  writeFileSync(join(repository, 'a/tn/Note.md'), '---\nid: "plain"\n---\n')
  const session = createAuthoringSession({ mode: 'audit', repository, userHome: tmpdir(), configuration: {} }, () => ({
    clean: true
  }))
  const context = session.subjects[1]?.context() as NonNullable<ReturnType<(typeof session.subjects)[1]['context']>>
  const frontmatter = context.markdown.frontmatter
  expect(frontmatter.held).toEqual(['a/tn'])
  expect(frontmatter.files).toEqual([])
  const outcomes = markdownModule.MARKDOWN.items
    .find((item) => item.code === 'MD-frontmatter')
    ?.mechanical?.audit.run(context.markdown)
  expect(outcomes?.map(({ status }) => status)).toEqual(['INFO'])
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
      .run({ exists: true, held: [], pages: [{ path: 'Pillars/Robots/Robots.md', kind: 'folder-note' }] })
      .map(({ message }) => message)
  ).toEqual([
    "a same-name folder note; the folder's page is Pillars/Robots/_index.md; rename it by hand with `git mv Pillars/Robots/Robots.md Pillars/Robots/_index.md`, as `ki repo conform` has no rename operation"
  ])
  expect(item?.mechanical?.audit.run({ exists: false, pages: [], held: [] }).map(({ status }) => status)).toEqual([
    'NOT_APPLICABLE'
  ])
})

test('FMT-reference warns on machine detail in a standard before its reference part, and only there', () => {
  const repository = temporaryRepository()
  const standard = (body: string) =>
    `---\nki-document-type: standard@2026-12-08T21:44:40Z\nki-revised: 2026-12-08T21:50:00Z\n---\n\n${body}`
  const block = (lines: number) => `\`\`\`json\n${'{ "a": 1 }\n'.repeat(lines)}\`\`\`\n`
  const fields = Array.from({ length: 10 }, (_, index) => `- \`field${index}\`: a field\n`).join('')
  const names = Array.from({ length: 12 }, (_, index) => `\`name${index}\``).join(', ')
  const prose = `${'A long sentence that explains a rule in words and only now and then names a thing. '.repeat(8)}${names}`
  mkdirSync(join(repository, 'docs'), { recursive: true })
  const documents: Record<string, string> = {
    'docs/plain.md': standard(`# Plain\n\n## 4. Rules\n\nProse, with a short block.\n\n${block(3)}`),
    'docs/block.md': standard(`# Block\n\n## 4. Rules\n\n${block(15)}`),
    'docs/fields.md': standard(`# Fields\n\n## 4. Rules\n\n${fields}`),
    'docs/names.md': standard(`# Names\n\n## 4. Rules\n\n${names}\n`),
    'docs/prose.md': standard(`# Prose\n\n## 4. Rules\n\n${prose}\n`),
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
    ['VIOLATION', 'docs/hash.md'],
    ['VIOLATION', 'docs/names.md']
  ])
  expect(item?.mechanical?.audit.run({ documents: [], standards: [] }).map(({ status }) => status)).toEqual(['PASS'])
  const plain = formatsModule.FORMATS.items.find((candidate) => candidate.code === 'FMT-plain')
  expect(plain?.judgment?.outcomes).toContain('reads plainly')
})
