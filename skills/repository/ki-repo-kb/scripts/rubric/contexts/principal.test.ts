import { expect, test } from 'bun:test'
import { existsSync, mkdirSync, readdirSync, renameSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import { PRINCIPAL } from '../items/principal.ts'
import { createPrincipalSession } from './principal.ts'

// These tests came from ki-repo-kb-principal, when the principal standard came to
// apply whenever the base is its territory's Capital.
const REPOSITORY = 'https://github.com/example/capital'
const capital = (prefix: string, self = true): string => {
  const repository = tempDir(prefix)
  writeFileSync(
    join(repository, '.ki.toml'),
    `[skills.ki-repo]\nrepository = "${REPOSITORY}"\ncapital = "${self ? REPOSITORY : 'https://github.com/example/other'}"\n`
  )
  return repository
}
const REQUIRED = [
  'admin/MEMORY.md',
  'admin/governance/Charter.md',
  'admin/governance/Known Lands.md',
  'admin/governance/conventions/_index.md',
  'admin/operations/processes/Enactment Process.md'
]
const surface = PRINCIPAL.items.find((item) => item.code === 'PRINCIPAL-1')

test('the principal family keeps its codes without the retired Enactment anchor', () => {
  expect(PRINCIPAL.items.map((item) => item.code)).toEqual([
    'PRINCIPAL-1',
    'PRINCIPAL-3',
    'PRINCIPAL-4',
    'PRINCIPAL-5',
    'PRINCIPAL-6',
    'PRINCIPAL-7'
  ])
  for (const item of PRINCIPAL.items.slice(1, 3)) {
    expect(item.mechanical).toBeUndefined()
    expect(item.judgment?.outcomes).toContain('owner decision required')
    expect(item.sources[0]).toStartWith('standard-principal.md#')
  }
})

test('the principal checker distinguishes a missing surface from a complete or empty one', () => {
  const repository = capital('ki-repo-kb-principal-rubric-')
  const context = () =>
    createPrincipalSession({ mode: 'audit', repository, userHome: tmpdir(), configuration: {} }).subjects[1]?.context()
  expect(context()).toMatchObject({ capital: true, missing: expect.arrayContaining(['admin/MEMORY.md']), empty: [] })
  for (const path of REQUIRED) {
    mkdirSync(join(repository, path, '..'), { recursive: true })
    writeFileSync(join(repository, path), '\n')
  }
  expect(context()?.empty).toHaveLength(5)
  for (const path of REQUIRED) writeFileSync(join(repository, path), '# Record\n\nLocal structural orientation.\n')
  const complete = context()
  expect(complete).toMatchObject({ missing: [], empty: [] })
  expect(surface?.mechanical?.audit.run(complete as never)).toMatchObject([{ status: 'PASS' }])
})

/** The required entry points under the kebab-case names new material uses. */
const KEBAB_REQUIRED = [
  'admin/MEMORY.md',
  'admin/governance/charter.md',
  'admin/governance/known-lands.md',
  'admin/governance/conventions/_index.md',
  'admin/operations/processes/enactment-process.md'
]

test('a principal entry point counts under its kebab-case name or its old one, each only in its exact case', () => {
  const repository = capital('ki-repo-kb-principal-case-')
  const context = () =>
    createPrincipalSession({ mode: 'audit', repository, userHome: tmpdir(), configuration: {} }).subjects[1]?.context()
  const move = (from: string, to: string) => renameSync(join(repository, from), join(repository, to))
  for (const path of KEBAB_REQUIRED) {
    mkdirSync(join(repository, path, '..'), { recursive: true })
    writeFileSync(join(repository, path), '# Record\n')
  }
  // The kebab-case names, which new material uses, pass.
  const kebab = context()
  expect(kebab).toMatchObject({ missing: [], empty: [], bothForms: [] })
  expect(surface?.mechanical?.audit.run(kebab as never)).toMatchObject([{ status: 'PASS' }])
  // Neither form in another case counts, though a case-insensitive file system, as macOS's, would open it.
  move('admin/governance/charter.md', 'admin/governance/CHARTER.md')
  move('admin/governance/known-lands.md', 'admin/governance/known lands.md')
  expect(readdirSync(join(repository, 'admin/governance'))).not.toContain('Charter.md')
  const wrongCase = context()
  expect(wrongCase?.missing).toEqual(['admin/governance/charter.md', 'admin/governance/known-lands.md'])
  const outcomes = surface?.mechanical?.audit.run(wrongCase as never) ?? []
  expect(outcomes).toMatchObject([
    { status: 'VIOLATION', subject: 'admin/governance/charter.md' },
    { status: 'VIOLATION', subject: 'admin/governance/known-lands.md' }
  ])
  expect(outcomes[0]?.message).toContain('Its old name, Charter.md, also counts')
  // The old Title Case names, in their exact case, count while names migrate.
  move('admin/governance/CHARTER.md', 'admin/governance/Charter.md')
  move('admin/governance/known lands.md', 'admin/governance/Known Lands.md')
  move('admin/operations/processes/enactment-process.md', 'admin/operations/processes/Enactment Process.md')
  const old = context()
  expect(old).toMatchObject({ missing: [], empty: [], bothForms: [] })
  expect(surface?.mechanical?.audit.run(old as never)).toMatchObject([{ status: 'PASS' }])
})

test('a principal entry point standing under both its names fails as ambiguous', () => {
  const repository = capital('ki-repo-kb-principal-both-')
  const context = () =>
    createPrincipalSession({ mode: 'audit', repository, userHome: tmpdir(), configuration: {} }).subjects[1]?.context()
  for (const path of KEBAB_REQUIRED) {
    mkdirSync(join(repository, path, '..'), { recursive: true })
    writeFileSync(join(repository, path), '# Record\n')
  }
  writeFileSync(join(repository, 'admin/governance/Known Lands.md'), '# Old record\n')
  writeFileSync(join(repository, 'admin/operations/processes/Enactment Process.md'), '# Old record\n')
  const both = context()
  expect(both).toMatchObject({
    missing: [],
    bothForms: [
      { name: 'admin/governance/known-lands.md', old: 'admin/governance/Known Lands.md' },
      {
        name: 'admin/operations/processes/enactment-process.md',
        old: 'admin/operations/processes/Enactment Process.md'
      }
    ]
  })
  const outcomes = surface?.mechanical?.audit.run(both as never) ?? []
  expect(outcomes).toMatchObject([
    { status: 'VIOLATION', subject: 'admin/governance/Known Lands.md' },
    { status: 'VIOLATION', subject: 'admin/operations/processes/Enactment Process.md' }
  ])
  // The default level, FAIL, applies: one entry point under two names is ambiguous to every reader.
  expect(outcomes.every((outcome) => outcome.level === undefined)).toBe(true)
  expect(outcomes[0]?.message).toContain('both stand')
})

test("a Capital's Conventions page standing as its old same-name note warns once and is not missing", () => {
  const repository = capital('ki-repo-kb-principal-old-page-')
  for (const path of REQUIRED.filter((path) => !path.endsWith('_index.md'))) {
    mkdirSync(join(repository, path, '..'), { recursive: true })
    writeFileSync(join(repository, path), '# Record\n')
  }
  mkdirSync(join(repository, 'admin/governance/conventions'), { recursive: true })
  writeFileSync(join(repository, 'admin/governance/conventions/Conventions.md'), '# Conventions\n')
  const context = createPrincipalSession({
    mode: 'audit',
    repository,
    userHome: tmpdir(),
    configuration: {}
  }).subjects[1]?.context()
  expect(context).toMatchObject({ missing: [], empty: [] })
  expect(surface?.mechanical?.audit.run(context as never)).toEqual([
    {
      status: 'VIOLATION',
      level: 'WARN',
      message:
        'admin/governance/conventions/Conventions.md is the old form of the folder page admin/governance/conventions/_index.md; the one-time migration renames it',
      subject: 'admin/governance/conventions/Conventions.md'
    }
  ])
})

test("a base that is not its territory's Capital is outside the principal standard", () => {
  const repository = capital('ki-repo-kb-principal-member-', false)
  const session = createPrincipalSession({ mode: 'conform', repository, userHome: tmpdir(), configuration: {} })
  const context = session.subjects[1]?.context()
  expect(context?.capital).toBe(false)
  expect(surface?.mechanical?.audit.run(context as never)).toMatchObject([{ status: 'NOT_APPLICABLE' }])
  PRINCIPAL.items.find((item) => item.code === 'PRINCIPAL-5')?.mechanical?.conform?.run(context as never)
  expect(session.proposal()).toEqual({ writes: [] })
})

const harbour = PRINCIPAL.items.find((item) => item.code === 'PRINCIPAL-6')
const harbourAudit = (repository: string) =>
  harbour?.mechanical?.audit.run(
    createPrincipalSession({
      mode: 'audit',
      repository,
      userHome: tmpdir(),
      configuration: {}
    }).subjects[1]?.context() as never
  )

test("a Capital's Harbour area at its old position, +/harbour/, is warned on", () => {
  const repository = capital('ki-repo-kb-principal-harbour-')
  expect(harbourAudit(repository)).toMatchObject([{ status: 'PASS' }])
  mkdirSync(join(repository, '+', '_harbour'), { recursive: true })
  expect(harbourAudit(repository)).toMatchObject([{ status: 'PASS' }])
  mkdirSync(join(repository, '+', 'harbour'))
  expect(harbour?.mechanical?.level).toBe('WARN')
  expect(harbourAudit(repository)).toMatchObject([
    { status: 'VIOLATION', subject: '+/harbour/', message: expect.stringContaining('+/_harbour/') }
  ])
  const upper = capital('ki-repo-kb-principal-harbour-case-')
  mkdirSync(join(upper, '+', '_HARBOUR'), { recursive: true })
  expect(harbourAudit(upper)).toMatchObject([{ status: 'VIOLATION', subject: '+/_HARBOUR/' }])
  const member = capital('ki-repo-kb-principal-harbour-member-', false)
  mkdirSync(join(member, '+', 'harbour'), { recursive: true })
  expect(harbourAudit(member)).toMatchObject([{ status: 'NOT_APPLICABLE' }])
})

test('a Harbour delivery folder not named <YYYY-MM-DD>-<slug> in lower case, or holding a subfolder, is warned on', () => {
  const repository = capital('ki-repo-kb-principal-harbour-delivery-')
  const area = join(repository, '+', '_harbour')
  mkdirSync(join(area, '2026-12-04-board-meeting'), { recursive: true })
  expect(harbourAudit(repository)).toMatchObject([{ status: 'PASS' }])
  mkdirSync(join(area, '2026-12-04-Board'))
  mkdirSync(join(area, 'board-meeting'))
  mkdirSync(join(area, '2026-12-05-pack', 'nested'), { recursive: true })
  expect(harbourAudit(repository)).toMatchObject([
    { status: 'VIOLATION', subject: '+/_harbour/2026-12-04-Board/' },
    { status: 'VIOLATION', subject: '+/_harbour/2026-12-05-pack/nested/' },
    { status: 'VIOLATION', subject: '+/_harbour/board-meeting/' }
  ])
  const member = capital('ki-repo-kb-principal-harbour-delivery-member-', false)
  mkdirSync(join(member, '+', '_harbour', 'Loose'), { recursive: true })
  expect(harbourAudit(member)).toMatchObject([{ status: 'NOT_APPLICABLE' }])
})

const plainProjectItem = PRINCIPAL.items.find((item) => item.code === 'PRINCIPAL-7')
const plainProjectAudit = (repository: string) =>
  plainProjectItem?.mechanical?.audit.run(
    createPrincipalSession({
      mode: 'audit',
      repository,
      userHome: tmpdir(),
      configuration: {}
    }).subjects[1]?.context() as never
  )

test('a Harbour idea naming its Project in a plain project: field warns, ki-project passing', () => {
  const repository = capital('ki-repo-kb-principal-harbour-project-')
  const area = join(repository, '+', '_harbour')
  mkdirSync(area, { recursive: true })
  writeFileSync(join(area, 'README.md'), '---\nproject: none\n---\n')
  writeFileSync(join(area, 'named.md'), '---\nki-project: territory-setup\n---\n\n# Named\n')
  writeFileSync(join(area, 'free.md'), '# No front matter\n')
  expect(plainProjectAudit(repository)).toMatchObject([{ status: 'PASS' }])
  writeFileSync(join(area, 'plain.md'), '---\nproject: company-close\n---\n\n# Plain\n')
  writeFileSync(join(area, 'both.md'), '---\nproject: company-close\nki-project: company-close\n---\n')
  expect(plainProjectItem?.mechanical?.level).toBe('WARN')
  expect(plainProjectAudit(repository)).toEqual([
    expect.objectContaining({ status: 'VIOLATION', subject: '+/_harbour/plain.md' })
  ])
  const member = capital('ki-repo-kb-principal-harbour-project-member-', false)
  mkdirSync(join(member, '+', '_harbour'), { recursive: true })
  writeFileSync(join(member, '+', '_harbour', 'plain.md'), '---\nproject: x\n---\n')
  expect(plainProjectAudit(member)).toMatchObject([{ status: 'NOT_APPLICABLE' }])
})

const retiredItem = PRINCIPAL.items.find((item) => item.code === 'PRINCIPAL-5')
const retiredAudit = (repository: string, mode: 'audit' | 'conform' = 'audit') => {
  const session = createPrincipalSession({ repository, mode, userHome: tmpdir(), configuration: {} })
  const context = session.subjects[1]?.context() as never
  return { outcomes: retiredItem?.mechanical?.audit.run(context), session }
}

test('a retired working-area folder in +/ or -/ is a warning that names it, in any case', () => {
  const repository = capital('ki-repo-kb-principal-retired-')
  expect(retiredItem?.mechanical?.level).toBe('WARN')
  expect(retiredItem?.mechanical?.conform).toBeUndefined()
  expect(retiredAudit(repository).outcomes).toMatchObject([{ status: 'PASS' }])
  for (const folder of ['+/_harbour', '-/_digests', '+/other']) mkdirSync(join(repository, folder), { recursive: true })
  expect(retiredAudit(repository).outcomes).toMatchObject([{ status: 'PASS' }])
  const retired = [
    '+/_ACQUIRED',
    '+/_acquire',
    '+/_Context',
    '+/_BATCHES',
    '+/_migration',
    '-/_TRADES',
    '-/_logs',
    '+/_WORK',
    '-/_ACQUIRE'
  ]
  for (const folder of retired) mkdirSync(join(repository, folder), { recursive: true })
  const { outcomes } = retiredAudit(repository)
  expect(outcomes?.map((outcome) => outcome.subject)).toEqual([
    '+/_ACQUIRED/',
    '+/_BATCHES/',
    '+/_Context/',
    '+/_WORK/',
    '+/_acquire/',
    '+/_migration/',
    '-/_ACQUIRE/',
    '-/_TRADES/',
    '-/_logs/'
  ])
  for (const outcome of outcomes ?? []) {
    expect(outcome.status).toBe('VIOLATION')
    expect(outcome.message).toContain('retired')
    expect(outcome.message).toContain(outcome.subject as string)
  }
})

test('conform restores no retired folder and writes nothing', () => {
  const repository = capital('ki-repo-kb-principal-retired-conform-')
  const { session } = retiredAudit(repository, 'conform')
  expect(session.proposal()).toEqual({ writes: [] })
  expect(existsSync(join(repository, '+'))).toBe(false)
})

test('a retired folder is not applicable outside a Capital', () => {
  const member = capital('ki-repo-kb-principal-retired-member-', false)
  mkdirSync(join(member, '+', '_ACQUIRED'), { recursive: true })
  expect(retiredAudit(member).outcomes).toMatchObject([{ status: 'NOT_APPLICABLE' }])
})

test('every underscore folder but the two managed ones is retired, a plain item in +/ or -/ is left alone', () => {
  const repository = capital('ki-repo-kb-principal-underscore-')
  for (const folder of ['+/_harbour', '-/_digests', '+/notes', '-/to-send', '+/2026-12-05-delivery'])
    mkdirSync(join(repository, folder), { recursive: true })
  writeFileSync(join(repository, '+', 'loose.md'), '# Loose\n')
  expect(retiredAudit(repository).outcomes).toMatchObject([{ status: 'PASS' }])
  for (const folder of ['+/_scratch', '-/_Exports', '+/_digests', '-/_harbour'])
    mkdirSync(join(repository, folder), { recursive: true })
  expect(retiredAudit(repository).outcomes).toEqual(
    ['+/_digests/', '+/_scratch/', '-/_Exports/', '-/_harbour/'].map((subject) =>
      expect.objectContaining({ status: 'VIOLATION', subject })
    )
  )
})

test('the session-digest folder spelt -/_DIGESTS/ warns as the old name, and never fails', () => {
  const repository = capital('ki-repo-kb-principal-old-digests-')
  mkdirSync(join(repository, '-', '_DIGESTS'), { recursive: true })
  expect(retiredItem?.mechanical?.level).toBe('WARN')
  expect(retiredAudit(repository).outcomes).toEqual([
    expect.objectContaining({
      status: 'VIOLATION',
      subject: '-/_DIGESTS/',
      message: expect.stringContaining('old name')
    })
  ])
})

test('the Harbour has no inbox folder: its inbox is its dated delivery folders', () => {
  const repository = capital('ki-repo-kb-principal-inbox-')
  mkdirSync(join(repository, '+', '_harbour', '2026-12-05-notes'), { recursive: true })
  expect(harbourAudit(repository)).toMatchObject([{ status: 'PASS' }])
  mkdirSync(join(repository, '+', '_harbour', 'Inbox'), { recursive: true })
  expect(harbourAudit(repository)).toEqual([
    expect.objectContaining({
      status: 'VIOLATION',
      subject: '+/_harbour/Inbox/',
      message: expect.stringContaining('inbox')
    })
  ])
})
