import { afterEach, expect, test } from 'bun:test'
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  realpathSync,
  renameSync,
  rmSync,
  symlinkSync,
  writeFileSync
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { tempDir } from '#temp-dir'
import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import { collectKbAuditEvidence, digestNameForm, digestReadme, type KbRubricContext, ZONES } from '../contexts/kb.ts'
import catalogue from './index.ts'

const temporaryDirectories: string[] = []
const families = catalogue.families.filter((family) => family.code !== 'RUBRIC') as unknown as readonly RubricFamily<
  KbRubricContext,
  unknown
>[]
const items = families.flatMap((family) => family.items) as readonly RubricItem<unknown>[]
const familyModules = readdirSync(import.meta.dir)
  .filter((file) => file.endsWith('.ts') && file !== 'index.ts' && !file.endsWith('.test.ts'))
  .sort()

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) rmSync(directory, { recursive: true, force: true })
})

const createBase = (): string => {
  const repository = tempDir('ki-repo-kb-session-')
  temporaryDirectories.push(repository)
  writeFileSync(join(repository, '.ki.toml'), '[skills.ki-repo-kb]\n')
  writeFileSync(join(repository, 'AGENTS.md'), '# Base guidance\n\nLoad admin/MEMORY.md before work.\n')
  for (const zone of ZONES) mkdirSync(join(repository, zone), { recursive: true })
  mkdirSync(join(repository, '-', '_digests'), { recursive: true })
  writeFileSync(join(repository, digestReadme.path), digestReadme.content)
  return repository
}

test('the structured catalogue preserves every KB criterion', () => {
  expect(catalogue.contract).toBe(1)
  expect(catalogue.name).toBe('ki-repo-kb')
  expect(catalogue.createSession).toBeFunction()
  // ENACT to PRINCIPAL are the folded standards' families.
  expect(catalogue.families.map((family) => family.code)).toEqual([
    'RUBRIC',
    'ZONE',
    'CONFIG',
    'ADMIN',
    'ROUTE',
    'NOTE',
    'MEM',
    'LINK',
    'GATE',
    'ENACT',
    'ACT',
    'LA',
    'LA-F',
    'PRINCIPAL'
  ])
  expect(items.map((item) => item.code)).toEqual([
    'ZONE-1',
    'ZONE-2',
    'ZONE-3',
    'ZONE-4',
    'ZONE-5',
    'ZONE-6',
    'ZONE-7',
    'ZONE-8',
    'ZONE-9',
    'CONFIG-0',
    'CONFIG-1',
    'CONFIG-2',
    'CONFIG-3',
    'CONFIG-4',
    'CONFIG-5',
    'CONFIG-6',
    'ADMIN-1',
    'ADMIN-2',
    'ADMIN-3',
    'ADMIN-4',
    'ADMIN-5',
    'ROUTE-1',
    'NOTE-1',
    'NOTE-1a',
    'NOTE-1b',
    'NOTE-1c',
    'NOTE-2',
    'NOTE-3',
    'NOTE-4',
    'MEM-1',
    'MEM-2',
    'LINK-1',
    'GATE-1',
    'ENACT-1',
    'ENACT-2',
    'ACT-S-1',
    'ACT-S-2',
    'ACT-S-3',
    'ACT-F-1',
    'ACT-F-2',
    'ACT-F-3',
    'ACT-F-4',
    'ACT-F-5',
    'ACT-R-1',
    'ACT-R-2',
    'ACT-R-3',
    'ACT-R-4',
    'ACT-R-5',
    'ACT-J-1',
    'ACT-J-2',
    'ACT-J-3',
    'ACT-J-4',
    'ACT-J-5',
    'LA-S-0',
    'LA-S-1',
    'LA-S-2',
    'LA-S-3',
    'LA-S-4',
    'LA-J-1',
    'LA-J-2',
    'LA-J-3',
    'LA-J-4',
    'LA-F-1',
    'LA-F-2',
    'LA-F-3',
    'PRINCIPAL-1',
    'PRINCIPAL-3',
    'PRINCIPAL-4',
    'PRINCIPAL-5',
    'PRINCIPAL-6',
    'PRINCIPAL-7'
  ])
  expect(items.filter((item) => item.judgment)).toHaveLength(21)
  expect(items.find((item) => item.code === 'LINK-1')?.mechanical?.level).toBe('FAIL')
  expect(items.filter((item) => item.judgment).every((item) => Boolean(item.judgment?.prompt.trim()))).toBe(true)
})

test('each family module exports one complete family', async () => {
  for (const file of familyModules) {
    const module = (await import(`./${file}`)) as Record<string, unknown>
    expect(Object.keys(module)).toHaveLength(1)
    const family = Object.values(module)[0] as { code?: unknown; items?: unknown }
    expect(typeof family.code).toBe('string')
    expect(Array.isArray(family.items)).toBe(true)
  }
})

test('audit is read-only and returns one stable focused context', () => {
  const repository = createBase()
  const session = catalogue.createSession({ mode: 'audit', repository, userHome: tmpdir(), configuration: {} })
  const subject = session.subjects[1]
  const context = subject?.context()

  expect(subject?.context()).toBe(context)
  for (const family of families) {
    const familyContext = family.selectContext(context as KbRubricContext)
    for (const item of family.items) item.mechanical?.audit.run(familyContext)
  }

  expect(session.proposal()).toEqual({ writes: [] })
  expect(existsSync(join(repository, 'admin', '_index.md'))).toBe(false)
  expect(existsSync(join(repository, 'admin', 'MEMORY.md'))).toBe(false)
})

test('source mirror diagnostics bind only to a declared sources role', () => {
  const repository = createBase()
  const note = join(repository, 'resources', 'Mirror.md')
  writeFileSync(
    note,
    '---\nki-note-type: resource\nki-mirrors: kit-example-sources/Records/Example.pdf\nki-mirror-type: summarised\n---\n\n# Mirror\n\nSee source.\n'
  )
  expect(collectKbAuditEvidence(repository).find((finding) => finding.code === 'NOTE-4')?.level).toBe('NOT_APPLICABLE')
  writeFileSync(
    join(repository, '.ki.toml'),
    '[skills.ki-repo]\nstore_roles = ["notes", "sources"]\n\n[skills.ki-repo-kb]\n'
  )
  const before = readFileSync(note, 'utf8')
  expect(collectKbAuditEvidence(repository).find((finding) => finding.code === 'NOTE-4')).toMatchObject({
    level: 'WARN',
    subject: 'resources/Mirror.md',
    message: expect.stringContaining('ki-mirror-sha256')
  })
  expect(readFileSync(note, 'utf8')).toBe(before)
  writeFileSync(
    note,
    `---\nki-note-type: resource\nki-mirrors: kit-example-sources/Records/Example.pdf\nki-mirror-type: summarised\nki-mirror-sha256: ${'a'.repeat(64)}\n---\n\n# Mirror\n\n**Source:** \`kit-example-sources/Records/Example.pdf\`\n`
  )
  expect(collectKbAuditEvidence(repository).find((finding) => finding.code === 'NOTE-4')).toMatchObject({
    level: 'WARN',
    subject: 'resources/Mirror.md',
    message: expect.stringContaining('no content')
  })
  writeFileSync(
    note,
    `---\nki-note-type: resource\nki-mirrors: kit-example-sources/Records/Example.pdf\nki-mirror-type: summarised\nki-mirror-sha256: ${'a'.repeat(64)}\n---\n\n# Mirror\n\nReceipt for one laptop.\n`
  )
  expect(collectKbAuditEvidence(repository).find((finding) => finding.code === 'NOTE-4')?.level).toBe('PASS')
  writeFileSync(
    note,
    `---\nki-note-type: resource\nki-mirrors: kit-example-sources/Records/Example.xlsx\nki-mirror-type: indexed\nki-mirror-sha256: ${'a'.repeat(64)}\n---\n\n# Mirror\n\nTimesheet for April.\n`
  )
  writeFileSync(
    join(repository, 'resources', 'Derived.md'),
    `---\nki-note-type: resource\nki-source-path: kit-example-sources/Records/Export.txt\nki-source-sha256: ${'b'.repeat(64)}\n---\n\n# Derived\n\nOne day.\n`
  )
  expect(collectKbAuditEvidence(repository).find((finding) => finding.code === 'NOTE-4')?.level).toBe('PASS')
  writeFileSync(
    join(repository, 'resources', 'Old.md'),
    `---\nki-note-type: resource\nmirrors: kit-example-sources/Records/Old.pdf\nmirror_type: summarised\nmirror_sha256: ${'c'.repeat(64)}\n---\n\n# Old\n\nA durable fact.\n`
  )
  expect(collectKbAuditEvidence(repository).filter((finding) => finding.code === 'NOTE-4')).toEqual([
    {
      level: 'WARN',
      code: 'NOTE-4',
      message:
        'Source mirror: `mirrors` is the old form of `ki-mirrors`; the one-time migration renames it; `mirror_type` is the old form of `ki-mirror-type`; the one-time migration renames it; `mirror_sha256` is the old form of `ki-mirror-sha256`; the one-time migration renames it.',
      subject: 'resources/Old.md'
    }
  ])
})

test('wikilink resolution honours local precedence and rejects ambiguous targets', () => {
  const repository = createBase()
  const write = (path: string, text: string): void => {
    mkdirSync(dirname(join(repository, path)), { recursive: true })
    writeFileSync(join(repository, path), text)
  }
  const link = () => collectKbAuditEvidence(repository).filter((finding) => finding.code === 'LINK-1')
  write('pillars/Process/Process.md', '# Process\n\nSee [[Activities]] and [[Glossary|terms]].\n')
  write('admin/Activities/Activities.md', '# Activities\n')
  write('resources/Glossary.md', '# Glossary\n')
  expect(link()).toEqual([expect.objectContaining({ level: 'PASS', message: expect.stringContaining('+/ and -/') })])

  write('pillars/Activities/Activities.md', '# Activities\n\nSee [[pillars/Activities/Activities]] here.\n')
  write('+/Glossary.md', '# Staged glossary\n\nSee [[Activities]].\n')
  expect(link()).toEqual([
    expect.objectContaining({
      level: 'FAIL',
      message: expect.stringContaining('pillars/Process/Process.md: [[Activities]]')
    }),
    expect.objectContaining({ level: 'WARN', message: expect.stringContaining('[[Glossary]]') })
  ])
  // Preserve the legacy ambiguity inventory: working-area notes are excluded.
  expect(link()[0]?.message.split(' Resolution findings:')[0]).not.toContain('[[Glossary]]')
  expect(link()[0]?.message).not.toContain('+/')

  write('pillars/Process/diagram.svg', '<svg/>')
  write(
    'pillars/Process/Process.md',
    '# Process\n\nSee [[admin/Activities/Activities|Activities]], ![[diagram.svg]] and `[[Activities]]`.\n\n```\n[[activities]]\n```\n'
  )
  write('pillars/Activities/Notes.md', '# Notes\n\nSee [[Activities#Scope]] beside this note.\n')
  expect(link()[0]?.level).toBe('PASS')

  write('journal/Day.md', '# Day\n\nSee [[ACTIVITIES\\|table alias]].\n')
  expect(link()[0]?.message).toContain('journal/Day.md: [[ACTIVITIES]]')
})

test('source mirror auditing skips external symlinked Markdown without following sources', () => {
  const repository = createBase()
  writeFileSync(
    join(repository, '.ki.toml'),
    '[skills.ki-repo]\nstore_roles = ["notes", "sources"]\n\n[skills.ki-repo-kb]\n'
  )
  const outside = tempDir('ki-mirror-outside-')
  temporaryDirectories.push(outside)
  writeFileSync(join(outside, 'Private.md'), '---\nki-mirrors: ../secret.pdf\n---\n')
  symlinkSync(join(outside, 'Private.md'), join(repository, 'resources', 'Linked.md'))
  expect(collectKbAuditEvidence(repository).find((finding) => finding.code === 'NOTE-4')?.level).toBe('PASS')
})

test('unassessable provenance warns and sources-role binding survives an absent KB table', () => {
  const repository = createBase()
  writeFileSync(join(repository, '.ki.toml'), '[skills.ki-repo]\nstore_roles = ["notes", "sources"]\n')
  writeFileSync(join(repository, 'resources', 'Unknown.md'), '---\nki-mirrors: [\n---\n\n# Unknown\n')
  const findings = collectKbAuditEvidence(repository)
  expect(findings.find((finding) => finding.code === 'NOTE-4')).toMatchObject({
    level: 'WARN',
    subject: 'resources/Unknown.md',
    message: expect.stringContaining('unknown')
  })
  expect(findings.some((finding) => finding.code === 'NOTE-4' && finding.level === 'PASS')).toBe(false)
  expect(findings.find((finding) => finding.code === 'NOTE-1a')?.level).toBe('FAIL')
})

test('duplicate provenance keys are unassessable rather than accepting the last value', () => {
  const repository = createBase()
  writeFileSync(
    join(repository, '.ki.toml'),
    '[skills.ki-repo]\nstore_roles = ["notes", "sources"]\n\n[skills.ki-repo-kb]\n'
  )
  writeFileSync(
    join(repository, 'resources', 'Duplicate.md'),
    `---\nki-note-type: resource\nki-mirrors: ../Outside.pdf\nki-mirrors: kit-example-sources/Records/Example.pdf\nki-mirror-type: summarised\nki-mirror-sha256: ${'a'.repeat(64)}\n---\n\n${'A durable fact about the synthetic source record. '.repeat(8)}`
  )
  const findings = collectKbAuditEvidence(repository)
  expect(findings.find((finding) => finding.code === 'NOTE-1a')?.level).toBe('FAIL')
  expect(findings.find((finding) => finding.code === 'NOTE-4')).toMatchObject({
    level: 'WARN',
    subject: 'resources/Duplicate.md',
    message: expect.stringContaining('unknown')
  })
  expect(findings.some((finding) => finding.code === 'NOTE-4' && finding.level === 'PASS')).toBe(false)
})

test('index and MEMORY actions aggregate safe creates behind one session proposal', () => {
  const repository = createBase()
  const session = catalogue.createSession({ mode: 'conform', repository, userHome: tmpdir(), configuration: {} })
  const context = session.subjects[1]?.context() as KbRubricContext
  const zone = families.find((family) => family.code === 'ZONE')
  const zoneContext = zone?.selectContext(context)
  for (const code of ['ZONE-2', 'ZONE-3'])
    zone?.items.find((item) => item.code === code)?.mechanical?.conform?.run(zoneContext)

  // In code-unit order, so `MEMORY.md` comes before `_index.md` under every locale.
  expect(session.proposal().writes).toEqual([
    {
      path: 'admin/MEMORY.md',
      content: '# MEMORY\n\n## Active Pillars\n\n<!-- list active Pillars here -->\n',
      create: true
    },
    { path: 'admin/_index.md', content: '# Admin\n', create: true },
    { path: 'journal/_index.md', content: '# Journal\n', create: true },
    { path: 'pillars/_index.md', content: '# Pillars\n', create: true },
    { path: 'resources/_index.md', content: '# Resources\n', create: true }
  ])
  expect(existsSync(join(repository, 'admin', '_index.md'))).toBe(false)
  expect(existsSync(join(repository, 'admin', 'MEMORY.md'))).toBe(false)
})

test('a symlinked output is never proposed or followed', () => {
  const repository = createBase()
  const outside = join(repository, 'outside.md')
  writeFileSync(outside, 'outside\n')
  symlinkSync(outside, join(repository, 'admin', '_index.md'))
  const session = catalogue.createSession({ mode: 'conform', repository, userHome: tmpdir(), configuration: {} })
  const context = session.subjects[1]?.context() as KbRubricContext
  const zone = families.find((family) => family.code === 'ZONE')
  zone?.items.find((item) => item.code === 'ZONE-2')?.mechanical?.conform?.run(zone.selectContext(context))

  expect(session.proposal().writes.some((write) => write.path === 'admin/_index.md')).toBe(false)
  expect(readFileSync(outside, 'utf8')).toBe('outside\n')
})

test('a base still keeping -/_DIGESTS/ reads its scaffold there and is given no second digest folder', () => {
  const repository = createBase()
  rmSync(join(repository, '-', '_digests'), { recursive: true })
  mkdirSync(join(repository, '-', '_DIGESTS'))
  writeFileSync(join(repository, '-', '_DIGESTS', 'README.md'), digestReadme.content)
  expect(collectKbAuditEvidence(repository).find((finding) => finding.code === 'ZONE-6')?.level).toBe('PASS')
  const session = catalogue.createSession({ mode: 'conform', repository, userHome: tmpdir(), configuration: {} })
  const context = session.subjects[1]?.context() as KbRubricContext
  const zone = families.find((family) => family.code === 'ZONE')
  zone?.items.find((candidate) => candidate.code === 'ZONE-6')?.mechanical?.conform?.run(zone.selectContext(context))
  expect(session.proposal().writes).toEqual([])
})

test('a declared KB can restore the retained session-digest scaffold', () => {
  const repository = createBase()
  rmSync(join(repository, '-', '_digests'), { recursive: true })
  const session = catalogue.createSession({ mode: 'conform', repository, userHome: tmpdir(), configuration: {} })
  const context = session.subjects[1]?.context() as KbRubricContext
  const zone = families.find((family) => family.code === 'ZONE')
  const zoneContext = zone?.selectContext(context)
  const item = zone?.items.find((candidate) => candidate.code === 'ZONE-6')

  expect(item?.mechanical?.audit.run(zoneContext)[0]?.status).toBe('VIOLATION')
  item?.mechanical?.conform?.run(zoneContext)
  expect(session.proposal().writes).toContainEqual({
    path: digestReadme.path,
    content: digestReadme.content,
    create: true
  })
})

test('a zone alias through an intermediate symlink produces no unsafe proposal', () => {
  const repository = createBase()
  const outside = tempDir('ki-repo-kb-outside-')
  temporaryDirectories.push(outside)
  mkdirSync(join(outside, 'resources', 'linked'), { recursive: true })
  symlinkSync(outside, join(repository, 'linked'))
  writeFileSync(
    join(repository, '.ki.toml'),
    ['[skills.ki-repo-kb]', '', '[skills.ki-repo-kb.zones]', 'Resources = "linked/Resources"', ''].join('\n')
  )
  const session = catalogue.createSession({ mode: 'conform', repository, userHome: tmpdir(), configuration: {} })
  const context = session.subjects[1]?.context() as KbRubricContext
  const zone = families.find((family) => family.code === 'ZONE')
  zone?.items.find((item) => item.code === 'ZONE-2')?.mechanical?.conform?.run(zone.selectContext(context))

  expect(session.proposal().writes.some((write) => write.path.startsWith('linked/'))).toBe(false)
  expect(existsSync(join(outside, 'resources', '_index.md'))).toBe(false)
})

test('ZONE-1 accepts a readable zone symlink resolving to a directory', () => {
  const repository = createBase()
  const outside = tempDir('ki-repo-kb-resources-')
  temporaryDirectories.push(outside)
  rmSync(join(repository, 'resources'), { recursive: true })
  symlinkSync(outside, join(repository, 'resources'))

  expect(
    collectKbAuditEvidence(repository).filter(
      (finding) => finding.code === 'ZONE-1' && finding.subject === 'resources/'
    )
  ).toEqual([
    {
      level: 'PASS',
      code: 'ZONE-1',
      message: 'Required zone resources is present.',
      subject: 'resources/'
    }
  ])
})

test('ZONE-1 rejects dangling and file-valued zone symlinks', () => {
  for (const target of ['missing', 'file']) {
    const repository = createBase()
    const destination = join(repository, `${target}-target`)
    if (target === 'file') writeFileSync(destination, 'not a directory\n')
    rmSync(join(repository, 'resources'), { recursive: true })
    symlinkSync(destination, join(repository, 'resources'))

    expect(
      collectKbAuditEvidence(repository).filter(
        (finding) => finding.code === 'ZONE-1' && finding.subject === 'resources/'
      )
    ).toEqual([
      {
        level: 'FAIL',
        code: 'ZONE-1',
        message: 'Required zone resources is missing.',
        subject: 'resources/'
      }
    ])
  }
})

test('governed note frontmatter requires ki-note-type and warns on its old forms without reading them', () => {
  const repository = createBase()
  const note = join(repository, 'pillars', 'Note.md')
  const noteType = () => collectKbAuditEvidence(repository).filter((finding) => finding.code === 'NOTE-1c')
  writeFileSync(note, '---\nki-note-type: pillars/note\n---\n\n# Note\n')
  expect(noteType()).toEqual([{ level: 'PASS', code: 'NOTE-1c', message: 'KB-owned notes declare ki-note-type.' }])

  writeFileSync(note, '---\nki-updated: 2026-12-02T00:00:00Z\n---\n\n# Note\n')
  expect(noteType()).toEqual([
    { level: 'FAIL', code: 'NOTE-1c', message: 'Invalid note-type metadata: missing ki-note-type: pillars/Note.md.' }
  ])

  for (const old of ['note_type: pillars/note', 'type: pillars/note', 'note_type: handoff']) {
    writeFileSync(note, `---\n${old}\n---\n\n# Note\n`)
    expect(noteType()).toEqual([
      {
        level: 'WARN',
        code: 'NOTE-1c',
        message: `The note type stands in an old form, which the one-time migration renames to ki-note-type: pillars/Note.md (${old.split(':')[0]}).`
      }
    ])
  }
})

test('NOTE-1b warns on old-form top-level fields only, passing ki- kebab, outside and nested keys', () => {
  const repository = createBase()
  const note = join(repository, 'pillars', 'Note.md')
  const keys = () => collectKbAuditEvidence(repository).filter((finding) => finding.code === 'NOTE-1b')
  writeFileSync(
    note,
    '---\nki-note-type: pillars/note\nki-reading-until: 2026-12-31\ntags: [topic/x]\naliases: [N]\ntitle: Note\nki-housekeeping:\n  last_run: null\n---\n\n# Note\n'
  )
  expect(keys()).toEqual([
    {
      level: 'PASS',
      code: 'NOTE-1b',
      message: 'Top-level frontmatter fields are `ki-` kebab case or fields an outside tool defines.'
    }
  ])
  writeFileSync(
    note,
    '---\nki-note-type: pillars/note\nupdated: 2026-12-02\nki-created_at: 2026-12-01\n---\n\n# Note\n'
  )
  expect(keys()).toEqual([
    {
      level: 'WARN',
      code: 'NOTE-1b',
      message:
        'Old-form frontmatter fields, which the one-time migration renames to `ki-` kebab case: pillars/Note.md: updated; pillars/Note.md: ki-created_at.'
    }
  ])
})

test('NOTE-1 checks declared fields as written and warns, never fails, on an old form', () => {
  const repository = createBase()
  const note = join(repository, 'pillars', 'Note.md')
  const required = () => collectKbAuditEvidence(repository).filter((finding) => finding.code === 'NOTE-1')
  writeFileSync(join(repository, '.ki.toml'), '[skills.ki-repo-kb]\nrequired_frontmatter = ["ki-status"]\n')
  writeFileSync(note, '---\nki-note-type: pillars/note\nki-status: active\n---\n\n# Note\n')
  expect(required()).toEqual([{ level: 'PASS', code: 'NOTE-1', message: 'Declared required frontmatter is present.' }])
  writeFileSync(note, '---\nki-note-type: pillars/note\nstatus: active\n---\n\n# Note\n')
  expect(required()).toEqual([
    {
      level: 'WARN',
      code: 'NOTE-1',
      message:
        'Required frontmatter stands in an old form, which the one-time migration renames: pillars/Note.md (status for ki-status).'
    }
  ])
  writeFileSync(note, '---\nki-note-type: pillars/note\n---\n\n# Note\n')
  expect(required()).toEqual([
    { level: 'FAIL', code: 'NOTE-1', message: 'Required frontmatter is missing: pillars/Note.md (ki-status).' }
  ])
  writeFileSync(join(repository, '.ki.toml'), '[skills.ki-repo-kb]\nrequired_frontmatter = ["status"]\n')
  writeFileSync(note, '---\nki-note-type: pillars/note\nstatus: active\n---\n\n# Note\n')
  expect(required()).toEqual([
    {
      level: 'WARN',
      code: 'NOTE-1',
      message: 'required_frontmatter names old-form fields; declare their `ki-` kebab forms: status.',
      subject: '.ki.toml'
    }
  ])
})

test('ZONE-2 reads each zone and folder page as _index.md and warns on a same-name folder note', () => {
  const repository = createBase()
  const pages = () => collectKbAuditEvidence(repository).filter((finding) => finding.code === 'ZONE-2')
  for (const zone of ZONES) writeFileSync(join(repository, zone, '_index.md'), `# ${zone}\n`)
  expect(pages().every((finding) => finding.level === 'PASS')).toBe(true)

  rmSync(join(repository, 'pillars', '_index.md'))
  writeFileSync(join(repository, 'pillars', 'Pillars.md'), '# Pillars\n')
  mkdirSync(join(repository, 'pillars', 'Law', 'Cases'), { recursive: true })
  writeFileSync(join(repository, 'pillars', 'Law', 'Law.md'), '# Law\n')
  writeFileSync(join(repository, 'pillars', 'Law', 'Cases', '_index.md'), '# Cases\n')
  expect(pages().filter((finding) => finding.level === 'WARN')).toEqual([
    {
      level: 'WARN',
      code: 'ZONE-2',
      message:
        'pillars/Pillars.md is the old form of the folder page pillars/_index.md; the one-time migration renames it.',
      subject: 'pillars/Pillars.md'
    },
    {
      level: 'WARN',
      code: 'ZONE-2',
      message:
        "Same-name folder notes are the old form of each folder's _index.md; the one-time migration renames them: pillars/Law/Law.md."
    }
  ])

  const session = catalogue.createSession({ mode: 'conform', repository, userHome: tmpdir(), configuration: {} })
  const zone = families.find((family) => family.code === 'ZONE')
  zone?.items
    .find((item) => item.code === 'ZONE-2')
    ?.mechanical?.conform?.run(zone.selectContext(session.subjects[1]?.context() as KbRubricContext))
  expect(session.proposal().writes.some((write) => write.path.startsWith('pillars/'))).toBe(false)
})

test('ZONE-2 leaves the folder pages other checks warn on to those checks, so one old file earns one warning', () => {
  const repository = createBase()
  for (const zone of ZONES) writeFileSync(join(repository, zone, '_index.md'), `# ${zone}\n`)
  for (const folder of [
    'governance',
    'operations',
    'Governance/Conventions',
    'Operations/Activities',
    'Operations/Live Artifacts'
  ]) {
    mkdirSync(join(repository, 'admin', folder), { recursive: true })
    writeFileSync(join(repository, 'admin', folder, `${folder.split('/').at(-1)}.md`), '# Old page\n')
  }
  expect(
    collectKbAuditEvidence(repository).filter((finding) => finding.code === 'ZONE-2' && finding.level === 'WARN')
  ).toEqual([])
})

test('ADMIN-1 reads each subdivision page as _index.md and warns on its same-name note', () => {
  const repository = createBase()
  mkdirSync(join(repository, 'admin', 'governance'))
  mkdirSync(join(repository, 'admin', 'operations'))
  writeFileSync(join(repository, 'admin', 'governance', '_index.md'), '# Governance\n')
  writeFileSync(join(repository, 'admin', 'operations', 'Operations.md'), '# Operations\n')
  expect(collectKbAuditEvidence(repository).filter((finding) => finding.code === 'ADMIN-1')).toEqual([
    {
      level: 'PASS',
      code: 'ADMIN-1',
      message: 'The Admin subdivision folder page is present.',
      subject: 'admin/governance/_index.md'
    },
    {
      level: 'WARN',
      code: 'ADMIN-1',
      message:
        'admin/operations/Operations.md is the old form of the folder page admin/operations/_index.md; the one-time migration renames it.',
      subject: 'admin/operations/Operations.md'
    }
  ])
})

test('ZONE-5 reads ki-note-type and leaves an old-form session digest unread', () => {
  const repository = createBase()
  const placement = () => collectKbAuditEvidence(repository).find((finding) => finding.code === 'ZONE-5')?.level
  writeFileSync(join(repository, 'pillars', 'Digest.md'), '---\nnote_type: session-digest\n---\n\n# Digest\n')
  expect(placement()).toBe('PASS')
  writeFileSync(join(repository, 'pillars', 'Digest.md'), '---\nki-note-type: session-digest\n---\n\n# Digest\n')
  expect(placement()).toBe('FAIL')
})

test('roadmap records and active checkpoints delegate note-type metadata to their owning skills', () => {
  const repository = createBase()
  const records = [
    'docs/roadmap/items/KI-EXAMPLE-OPS-001-item.md',
    'docs/roadmap/projects/example.md',
    '+/_CHECKPOINTS/active-thread.md'
  ]
  for (const relativePath of records) {
    const path = join(repository, relativePath)
    mkdirSync(dirname(path), { recursive: true })
    const classification = relativePath.includes('/_CHECKPOINTS/') ? 'type: ki-checkpoint\n' : ''
    writeFileSync(path, `---\n${classification}ki-status: active\n---\n\n# Delegated record\n`)
  }

  expect(collectKbAuditEvidence(repository).filter((finding) => finding.code === 'NOTE-1c')).toEqual([
    {
      level: 'PASS',
      code: 'NOTE-1c',
      message: 'KB-owned notes declare ki-note-type.'
    }
  ])
})

test("the roadmap standard's example idea in docs/ideas/ passes the KB audit", () => {
  const repository = createBase()
  const standard = readFileSync(
    join(import.meta.dir, '../../../../../work/ki-work-roadmap/references/standard-repository-roadmaps.md'),
    'utf8'
  )
  const example = /\*\*The ideas folder\.\*\*[\s\S]*?```markdown\n([\s\S]*?)```/u.exec(standard)?.[1]
  expect(example).toContain('title: Lantern views')
  mkdirSync(join(repository, 'docs', 'ideas'), { recursive: true })
  writeFileSync(join(repository, 'docs', 'ideas', 'lantern-views.md'), example ?? '')
  writeFileSync(
    join(repository, 'docs', 'ideas', '_index.md'),
    '# Ideas\n\n- [Lantern views](lantern-views.md): the phone shows the views.\n'
  )

  const findings = collectKbAuditEvidence(repository)
  expect(findings.filter((finding) => finding.code === 'NOTE-1c')).toEqual([
    { level: 'PASS', code: 'NOTE-1c', message: 'KB-owned notes declare ki-note-type.' }
  ])
  expect(
    findings.filter(
      (finding) =>
        finding.level !== 'PASS' &&
        finding.level !== 'NOT_APPLICABLE' &&
        `${finding.subject ?? ''} ${finding.message}`.includes('docs/ideas')
    )
  ).toEqual([])
})

test('package files left under the retired +/_WORK/ area are out of place, pointing to the Cairn store', () => {
  const repository = createBase()
  const records = [
    '+/_WORK/ki.ways-of-working/_index.md',
    '+/_WORK/ki.ways-of-working/state.md',
    '+/_WORK/ki.other/discussions.md'
  ]
  for (const relativePath of records) {
    const path = join(repository, relativePath)
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, '---\nki-status: active\n---\n\n# Earlier copy\n')
  }

  const finding = collectKbAuditEvidence(repository).find((candidate) => candidate.code === 'NOTE-1c')
  expect(finding?.level).toBe('FAIL')
  expect(finding?.message).toContain("earlier work-package copy, out of place (a package lives in the Cairn store's")
  expect(finding?.message).not.toContain('missing ki-note-type')
  for (const relativePath of records) expect(finding?.message).toContain(relativePath)
})

test('other files under the retired +/_WORK/ area keep the note-type metadata check', () => {
  const repository = createBase()
  const path = join(repository, '+/_WORK/ki.ways-of-working/sweep.report.md')
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, '---\nki-status: active\n---\n\n# Report\n')

  expect(collectKbAuditEvidence(repository).find((finding) => finding.code === 'NOTE-1c')).toMatchObject({
    level: 'FAIL',
    message: expect.stringContaining('missing ki-note-type: +/_WORK/ki.ways-of-working/sweep.report.md')
  })
})

const DESIGN =
  '---\nki-id: design:cairn\nki-document-type: design@0.x.x\ntitle: Cairn\nki-status: current\nki-revised: 2026-12-25T18:55:00Z\nki-owner: actor:ki.cairn\n---\n\n# Cairn\n'
const PRESENTATION =
  '---\nki-id: presentation:launch\nki-document-type: presentation@0.x.x\ntitle: Launch\nki-status: ready\nki-revised: 2026-12-25T18:55:00Z\nki-owner: actor:ki.cairn\nki-inputs: []\n---\n\n# Launch\n'

const writeAt = (repository: string, relativePath: string, content: string): void => {
  const path = join(repository, relativePath)
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, content)
}

test('a typed document follows its own format, passing NOTE-1 and NOTE-1c while a plain note beside it fails both', () => {
  const repository = createBase()
  writeFileSync(join(repository, '.ki.toml'), '[skills.ki-repo-kb]\nrequired_frontmatter = ["ki-note-type"]\n')
  writeAt(repository, 'docs/design/cairn.design.md', DESIGN)
  writeAt(repository, 'pillars/Launch/launch.presentation.md', PRESENTATION)
  const findings = (code: string) => collectKbAuditEvidence(repository).filter((finding) => finding.code === code)
  expect(findings('NOTE-1')).toEqual([
    { level: 'PASS', code: 'NOTE-1', message: 'Declared required frontmatter is present.' }
  ])
  expect(findings('NOTE-1c')).toEqual([
    { level: 'PASS', code: 'NOTE-1c', message: 'KB-owned notes declare ki-note-type.' }
  ])

  writeAt(repository, 'pillars/Plain.md', '---\nki-status: active\n---\n\n# Plain\n')
  expect(findings('NOTE-1')).toEqual([
    { level: 'FAIL', code: 'NOTE-1', message: 'Required frontmatter is missing: pillars/Plain.md (ki-note-type).' }
  ])
  expect(findings('NOTE-1c')).toEqual([
    { level: 'FAIL', code: 'NOTE-1c', message: 'Invalid note-type metadata: missing ki-note-type: pillars/Plain.md.' }
  ])
})

test('a ki-document-type with no @ names no format, so the file stays a note under NOTE-1 and NOTE-1c', () => {
  const repository = createBase()
  writeFileSync(join(repository, '.ki.toml'), '[skills.ki-repo-kb]\nrequired_frontmatter = ["ki-note-type"]\n')
  writeAt(repository, 'pillars/Actor.md', '---\nki-document-type: x\n---\n\n# Actor\n')
  const findings = collectKbAuditEvidence(repository)
  expect(findings.find((finding) => finding.code === 'NOTE-1')).toEqual({
    level: 'FAIL',
    code: 'NOTE-1',
    message: 'Required frontmatter is missing: pillars/Actor.md (ki-note-type).'
  })
  expect(findings.find((finding) => finding.code === 'NOTE-1c')).toEqual({
    level: 'FAIL',
    code: 'NOTE-1c',
    message: 'Invalid note-type metadata: missing ki-note-type: pillars/Actor.md.'
  })
})

test('a quoted or commented ki-document-type names its format, as ki-authoring reads it', () => {
  const repository = createBase()
  writeFileSync(join(repository, '.ki.toml'), '[skills.ki-repo-kb]\nrequired_frontmatter = ["ki-note-type"]\n')
  writeAt(repository, 'docs/design/quoted.design.md', DESIGN.replace('design@0.x.x', '"design@0.x.x"'))
  writeAt(
    repository,
    'docs/design/commented.design.md',
    DESIGN.replace('design@0.x.x', 'design@0.x.x # the design format')
  )
  const findings = collectKbAuditEvidence(repository)
  expect(findings.filter((finding) => finding.code === 'NOTE-1').map(({ level }) => level)).toEqual(['PASS'])
  expect(findings.filter((finding) => finding.code === 'NOTE-1c').map(({ level }) => level)).toEqual(['PASS'])

  // A quoted bare kind still names no format.
  writeAt(repository, 'pillars/Actor.md', '---\nki-document-type: "actor"\n---\n\n# Actor\n')
  expect(collectKbAuditEvidence(repository).find((finding) => finding.code === 'NOTE-1c')?.message).toBe(
    'Invalid note-type metadata: missing ki-note-type: pillars/Actor.md.'
  )
})

test('a typed document is still out of place under +/_WORK/ and still fails a retired handoff note type', () => {
  const repository = createBase()
  writeFileSync(join(repository, '.ki.toml'), '[skills.ki-repo-kb]\nrequired_frontmatter = ["ki-note-type"]\n')
  writeAt(repository, '+/_WORK/ki.example/_index.md', '---\nki-document-type: change@0.x.x\n---\n\n# Package\n')
  writeAt(repository, 'pillars/Handoff.design.md', DESIGN.replace('ki-owner:', 'ki-note-type: handoff\nki-owner:'))
  const finding = collectKbAuditEvidence(repository).find((candidate) => candidate.code === 'NOTE-1c')
  expect(finding?.level).toBe('FAIL')
  expect(finding?.message).toContain('earlier work-package copy, out of place')
  expect(finding?.message).toContain('+/_WORK/ki.example/_index.md')
  expect(finding?.message).toContain('retired handoff ki-note-type: pillars/Handoff.design.md')
  expect(finding?.message).not.toContain('missing ki-note-type')
})

test('a document naming its format in the old-form type draws no NOTE-1c warning', () => {
  const repository = createBase()
  writeFileSync(join(repository, '.ki.toml'), '[skills.ki-repo-kb]\nrequired_frontmatter = ["ki-note-type"]\n')
  writeAt(repository, 'docs/design/old.design.md', '---\ntype: design@0.x.x\nki-status: current\n---\n\n# Old\n')
  expect(collectKbAuditEvidence(repository).filter((finding) => finding.code === 'NOTE-1c')).toEqual([
    { level: 'PASS', code: 'NOTE-1c', message: 'KB-owned notes declare ki-note-type.' }
  ])
})

test('a document naming its format in the old-form type is not told under NOTE-1 to rename type to ki-note-type', () => {
  const repository = createBase()
  writeFileSync(join(repository, '.ki.toml'), '[skills.ki-repo-kb]\nrequired_frontmatter = ["ki-note-type"]\n')
  writeAt(repository, 'docs/design/old.design.md', '---\ntype: design@0.x.x\nki-status: current\n---\n\n# Old\n')
  const required = () => collectKbAuditEvidence(repository).filter((finding) => finding.code === 'NOTE-1')
  expect(required()).toEqual([{ level: 'PASS', code: 'NOTE-1', message: 'Declared required frontmatter is present.' }])

  // Its other declared fields are still checked as written.
  writeFileSync(
    join(repository, '.ki.toml'),
    '[skills.ki-repo-kb]\nrequired_frontmatter = ["ki-note-type", "ki-owner"]\n'
  )
  expect(required()).toEqual([
    {
      level: 'FAIL',
      code: 'NOTE-1',
      message: 'Required frontmatter is missing: docs/design/old.design.md (ki-owner).'
    }
  ])
})

test('an old Streams/ warns once under ZONE-1, and nothing inside it is read', () => {
  const repository = createBase()
  for (const path of ['Streams/Roadmap/KI-OPS-001-item.md', 'Streams/Projects/example.md']) {
    mkdirSync(dirname(join(repository, path)), { recursive: true })
    writeFileSync(join(repository, path), '---\nstatus: active\n---\n\n# Record\n\n[[Missing]]\n')
  }
  const findings = collectKbAuditEvidence(repository)
  expect(findings.filter((finding) => finding.code === 'ZONE-1' && finding.level !== 'PASS')).toEqual([
    {
      level: 'WARN',
      code: 'ZONE-1',
      message:
        'Streams/ is the old position of the roadmap and the Project registry, which sit in docs/roadmap/items/, docs/roadmap/projects/ and docs/roadmap/themes/; the one-time migration moves its contents.',
      subject: 'Streams/'
    }
  ])
  for (const code of ['NOTE-1b', 'NOTE-1c', 'LINK-1'])
    expect(findings.find((finding) => finding.code === code)?.level, code).toBe('PASS')
})

test('ZONE-1 accepts docs/ideas/ in a Capital and warns on it in a repository that names another Capital', () => {
  const repository = createBase()
  const zoneOne = () =>
    collectKbAuditEvidence(repository).filter((finding) => finding.code === 'ZONE-1' && finding.level !== 'PASS')
  mkdirSync(join(repository, 'docs', 'ideas'), { recursive: true })
  writeFileSync(join(repository, 'docs', 'ideas', '_index.md'), '# Ideas\n')
  expect(zoneOne()).toEqual([])
  writeFileSync(
    join(repository, '.ki.toml'),
    '[skills.ki-repo]\nrepository = "ki-principal"\ncapital = "ki-principal"\n\n[skills.ki-repo-kb]\n'
  )
  expect(zoneOne()).toEqual([])
  writeFileSync(
    join(repository, '.ki.toml'),
    '[skills.ki-repo]\nrepository = "tools-ki"\ncapital = "ki-principal"\n\n[skills.ki-repo-kb]\n'
  )
  expect(zoneOne()).toEqual([
    expect.objectContaining({
      level: 'WARN',
      message: expect.stringContaining("docs/ideas/ stands outside the territory's Capital"),
      subject: 'docs/ideas/'
    })
  ])
})

test('ZONE-1 accepts the shared folders, the zones and any graph folder, and warns on any other folder', () => {
  const repository = createBase()
  const zoneOne = () =>
    collectKbAuditEvidence(repository).filter((finding) => finding.code === 'ZONE-1' && finding.level !== 'PASS')
  for (const folder of [
    '+',
    'docs/design',
    'docs/diagrams',
    'docs/guides',
    'docs/specs',
    'docs/roadmap/items',
    'research/cards',
    'graph/evidence',
    'docs/atlas',
    '.github',
    '.claude',
    'tmp'
  ])
    mkdirSync(join(repository, folder), { recursive: true })
  writeFileSync(join(repository, 'docs', '_index.md'), '# Docs\n')
  // A graph is accepted wherever it sits, docs/ included.
  for (const graph of ['research', 'graph', 'docs/atlas'])
    writeFileSync(join(repository, graph, '_graph.md'), '---\nid: g\ntype: graph\n---\n\n# Graph\n')
  expect(zoneOne()).toEqual([])

  // A folder named knowledge/ without _graph.md is plain Markdown, not an accepted graph folder; the name is exact in
  // case, so a _Graph.md makes no graph even on a case-insensitive file system.
  mkdirSync(join(repository, 'knowledge'))
  writeFileSync(join(repository, 'knowledge', '_Graph.md'), '---\nid: g\ntype: graph\n---\n\n# Graph\n')
  mkdirSync(join(repository, 'scripts'))
  mkdirSync(join(repository, 'docs', 'decisions'))
  writeFileSync(join(repository, 'docs', 'notes.md'), '# Notes\n')
  expect(zoneOne()).toEqual([
    {
      level: 'WARN',
      code: 'ZONE-1',
      message:
        'knowledge/ is not a folder a Knowledge Base keeps at its top level: +/, -/, docs/, the four zones, and a graph folder carrying _graph.md.',
      subject: 'knowledge/'
    },
    {
      level: 'WARN',
      code: 'ZONE-1',
      message:
        'scripts/ is not a folder a Knowledge Base keeps at its top level: +/, -/, docs/, the four zones, and a graph folder carrying _graph.md.',
      subject: 'scripts/'
    },
    {
      level: 'WARN',
      code: 'ZONE-1',
      message:
        "docs/decisions is not one of docs/'s folders: design/, diagrams/, guides/, ideas/, specs/ and roadmap/.",
      subject: 'docs/decisions/'
    },
    {
      level: 'WARN',
      code: 'ZONE-1',
      message: "docs/notes.md is not one of docs/'s folders: design/, diagrams/, guides/, ideas/, specs/ and roadmap/.",
      subject: 'docs/notes.md'
    }
  ])
})

test('ZONE-1 reads the top level from Git, passing over ignored folders', () => {
  const repository = createBase()
  const git = (...args: string[]) => Bun.spawnSync(['git', '-C', repository, ...args], { stdout: 'ignore' })
  git('init', '--quiet')
  writeFileSync(join(repository, '.gitignore'), 'build/\n')
  for (const path of ['build/out.md', 'scratch/note.md']) {
    mkdirSync(dirname(join(repository, path)), { recursive: true })
    writeFileSync(join(repository, path), '# File\n')
  }
  expect(
    collectKbAuditEvidence(repository)
      .filter((finding) => finding.code === 'ZONE-1' && finding.level === 'WARN')
      .map((finding) => finding.subject)
  ).toEqual(['scratch/'])
})

test('nothing inside a graph folder is read by the plain-Markdown checks, wherever the graph sits', () => {
  const repository = createBase()
  for (const path of ['research/cards/term.md', 'pillars/topic/cards/claim.md']) {
    mkdirSync(dirname(join(repository, path)), { recursive: true })
    writeFileSync(join(repository, path), '---\ntype: term\nbroken: [\n---\n\n# Card\n\n[[Missing]]\n')
  }
  for (const graph of ['research', 'pillars/topic'])
    writeFileSync(join(repository, graph, '_graph.md'), '---\nid: g\ntype: graph\n---\n\n# Graph\n')
  const findings = collectKbAuditEvidence(repository)
  for (const code of ['NOTE-1a', 'NOTE-1b', 'NOTE-1c', 'LINK-1'])
    expect(findings.find((finding) => finding.code === code)?.level, code).toBe('PASS')
  expect(
    findings.filter((finding) => finding.code === 'ZONE-7').map((finding) => [finding.level, finding.subject])
  ).toEqual([
    ['PASS', 'pillars/topic/'],
    ['PASS', 'research/']
  ])
})

test('a folder without _graph.md is plain Markdown and its notes are read, even named knowledge/', () => {
  const repository = createBase()
  mkdirSync(join(repository, 'pillars', 'knowledge'), { recursive: true })
  writeFileSync(join(repository, 'pillars', 'knowledge', 'term.md'), '---\ntype: term\nbroken: [\n---\n\n# Card\n')
  const findings = collectKbAuditEvidence(repository)
  expect(findings.find((finding) => finding.code === 'NOTE-1a')?.level).toBe('FAIL')
  expect(findings.find((finding) => finding.code === 'ZONE-7')?.level).toBe('NOT_APPLICABLE')
})

test('a _graph.md at the root makes the base a graph: card checks stand down, structural checks stay', () => {
  const repository = createBase()
  writeFileSync(join(repository, '_graph.md'), '---\nid: base\ntype: graph\n---\n\n# Base\n')
  const broken = '---\ntype: term\nbroken: [\n---\n\n# Card\n\n[[Missing]]\n'
  const digest = '---\nki-note-type: session-digest\n---\n\n# Digest\n'
  for (const [path, text] of [
    ['pillars/topic/card.md', broken],
    ['pillars/topic/misplaced-digest.md', digest],
    ['+/inbound.md', broken],
    ['docs/guides/guide.md', broken]
  ] as const) {
    mkdirSync(dirname(join(repository, path)), { recursive: true })
    writeFileSync(join(repository, path), text)
  }
  const findings = collectKbAuditEvidence(repository)
  // The card in a zone is the graph's, so NOTE-1a reads only the broken notes in the working area and in docs/,
  // which is management and stays plain.
  const malformed = findings.filter((finding) => finding.code === 'NOTE-1a' && finding.level === 'FAIL')
  expect(malformed.map((finding) => finding.message).join('\n')).toContain('+/inbound.md')
  expect(malformed.map((finding) => finding.message).join('\n')).toContain('docs/guides/guide.md')
  expect(malformed.map((finding) => finding.message).join('\n')).not.toContain('pillars/')
  // LINK-1 likewise reads the broken link in docs/ and none in the zone.
  const links = findings.filter((finding) => finding.code === 'LINK-1' && finding.level !== 'PASS')
  expect(links.map((finding) => `${finding.subject} ${finding.message}`).join('\n')).toContain('docs/guides/guide.md')
  expect(links.map((finding) => `${finding.subject} ${finding.message}`).join('\n')).not.toContain('pillars/')
  // Where a note lives is structural: a digest outside the outbound area still fails, and a missing zone too.
  expect(findings.find((finding) => finding.code === 'ZONE-5')?.level).toBe('FAIL')
  expect(
    findings.filter((finding) => finding.code === 'ZONE-7').map((finding) => [finding.level, finding.subject])
  ).toEqual([['PASS', './']])
  rmSync(join(repository, 'resources'), { recursive: true })
  expect(
    collectKbAuditEvidence(repository).some((finding) => finding.code === 'ZONE-1' && finding.level === 'FAIL')
  ).toBe(true)
})

test('ZONE-7 warns on a _graph.md that is not a root definition of card type graph', () => {
  const repository = createBase()
  mkdirSync(join(repository, 'research'))
  writeFileSync(join(repository, 'research', '_graph.md'), '---\ntype: note\n---\n\n# Not a graph\n')
  expect(collectKbAuditEvidence(repository).filter((finding) => finding.code === 'ZONE-7')).toEqual([
    {
      level: 'WARN',
      code: 'ZONE-7',
      message:
        'The _graph.md is not a root definition: it needs front matter with type: graph, as ki-knowledge-graph sets.',
      subject: 'research/_graph.md'
    }
  ])
})

test('CONFIG-3 warns on a Streams zone alias as an old form', () => {
  const repository = createBase()
  writeFileSync(join(repository, '.ki.toml'), '[skills.ki-repo-kb]\n\n[skills.ki-repo-kb.zones]\nStreams = "Work"\n')
  expect(collectKbAuditEvidence(repository).filter((finding) => finding.code === 'CONFIG-3')).toEqual([
    {
      level: 'WARN',
      code: 'CONFIG-3',
      message:
        'Zone alias Streams names the retired Streams/ zone, an old form; drop it, as the one-time migration moves its contents to docs/roadmap/.',
      subject: '.ki.toml'
    }
  ])
})

test('ENACT-1 reads the roadmap records in docs/roadmap/items/', () => {
  const repository = createBase()
  const anchor = () => {
    const session = catalogue.createSession({ mode: 'audit', repository, userHome: tmpdir(), configuration: {} })
    const context = session.subjects[1]?.context() as KbRubricContext
    return context.enactment.anchor[0]?.level
  }
  expect(anchor()).toBe('NOT_APPLICABLE')
  mkdirSync(join(repository, 'docs', 'roadmap', 'items'), { recursive: true })
  writeFileSync(join(repository, 'docs', 'roadmap', 'items', 'KI-OPS-001-item.md'), '# Item\n')
  expect(anchor()).toBe('WARN')
  writeFileSync(
    join(repository, 'AGENTS.md'),
    '# Base\n\nRoute every canonical change through docs/roadmap/ before editing pillars/.\n'
  )
  expect(anchor()).toBe('PASS')
  // The anchor may name the Enactment Process note by its kebab-case name or its old Title Case one.
  for (const note of ['admin/operations/processes/enactment-process.md', 'Enactment Process']) {
    writeFileSync(join(repository, 'AGENTS.md'), `# Base\n\nRoute every canonical change through ${note} first.\n`)
    expect(anchor()).toBe('PASS')
  }
})

test('direct KB digests and other outbound files require ki-note-type', () => {
  const repository = createBase()
  const digest = join(repository, '-', '_digests', 'Digest.md')
  const handoff = join(repository, '-', 'Handoff.md')
  mkdirSync(dirname(digest), { recursive: true })
  mkdirSync(dirname(handoff), { recursive: true })
  writeFileSync(digest, '---\ntype: session-digest\n---\n\n# Digest\n')
  writeFileSync(handoff, '---\nki-status: ready\n---\n\n# Handoff\n')

  const findings = collectKbAuditEvidence(repository).filter((candidate) => candidate.code === 'NOTE-1c')
  expect(findings).toEqual([
    {
      level: 'WARN',
      code: 'NOTE-1c',
      message:
        'The note type stands in an old form, which the one-time migration renames to ki-note-type: -/_digests/Digest.md (type).'
    },
    {
      level: 'FAIL',
      code: 'NOTE-1c',
      message: 'Invalid note-type metadata: missing ki-note-type: -/Handoff.md.'
    }
  ])
})

test('retired handoff classification fails anywhere while local digests remain valid', () => {
  const repository = createBase()
  const digest = join(repository, '-', '_digests', 'Digest.md')
  mkdirSync(dirname(digest), { recursive: true })
  writeFileSync(digest, '---\nki-note-type: session-digest\nki-retain-until: 2026-10-14\n---\n\n# Digest\n')
  expect(collectKbAuditEvidence(repository).find((finding) => finding.code === 'NOTE-1c')?.level).toBe('PASS')
  expect(collectKbAuditEvidence(repository).find((finding) => finding.code === 'ZONE-5')?.level).toBe('PASS')
  const records = ['-/2026-09-14T143000Z Recipient.md', 'pillars/Legacy.md']
  for (const relativePath of records) {
    const path = join(repository, relativePath)
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(
      path,
      '---\nki-note-type: handoff\nki-intended-for: recipient\nki-retain-until: 2026-10-14\n---\n\n# Handoff\n'
    )
  }
  const finding = collectKbAuditEvidence(repository).find((candidate) => candidate.code === 'NOTE-1c')
  expect(finding?.level).toBe('FAIL')
  expect(finding?.message).toContain('retired handoff ki-note-type:')
  for (const relativePath of records) expect(finding?.message).toContain(relativePath)
})

test('active checkpoint delegation preserves YAML and configured field validation', () => {
  const repository = createBase()
  writeFileSync(join(repository, '.ki.toml'), '[skills.ki-repo-kb]\nrequired_frontmatter = ["ki-author"]\n')
  const active = join(repository, '+', '_CHECKPOINTS', 'Active.md')
  mkdirSync(dirname(active), { recursive: true })
  writeFileSync(active, '---\ntype: ki-checkpoint\ninvalidKey: value\n---\n\n# Active\n')
  writeFileSync(join(dirname(active), 'Malformed.md'), '---\ntype: [\n---\n\n# Malformed\n')
  const findings = collectKbAuditEvidence(repository)
  expect(findings.find((finding) => finding.code === 'NOTE-1c')?.level).toBe('PASS')
  expect(findings.find((finding) => finding.code === 'NOTE-1a')?.level).toBe('FAIL')
  expect(findings.find((finding) => finding.code === 'NOTE-1')?.level).toBe('FAIL')
  expect(findings.find((finding) => finding.code === 'NOTE-1b')?.level).toBe('WARN')
})

test("a retired working-area folder's contents are left to its folder warning, never read as notes", () => {
  const repository = createBase()
  writeFileSync(join(repository, '.ki.toml'), '[skills.ki-repo-kb]\nrequired_frontmatter = ["ki-author"]\n')
  const records = [
    '+/_ACQUIRE/x.md',
    '+/_ACQUIRE/granola/2026-07-28--example.md',
    '+/_acquired/packet/README.md',
    '+/_BATCHES/nested/KI-EXAMPLE-BATCH-002.md',
    '+/_TRADES/ki/TRD-0000000a.md',
    '-/trades/out.md',
    '-/_Context/chatgpt/README.md',
    '-/_LOGS/2026-09-15.md',
    '+/_MIGRATION/receipt.md'
  ]
  for (const relativePath of records) {
    const path = join(repository, relativePath)
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, '---\ntype: granola-meeting\ninvalidKey: value\n---\n\n# Record\n')
  }
  writeFileSync(join(repository, '+', '_ACQUIRE', 'Malformed.md'), '---\ntype: [\n---\n\n# Malformed\n')
  const findings = collectKbAuditEvidence(repository)
  for (const code of ['NOTE-1', 'NOTE-1a', 'NOTE-1b', 'NOTE-1c'])
    expect(findings.filter((finding) => finding.code === code).map(({ level }) => level)).toEqual(['PASS'])
})

test('delegation does not cover noncanonical checkpoint nesting, and a retired underscore folder is not read', () => {
  const repository = createBase()
  const retired = '+/_AUTHORISATIONS/KI-EXAMPLE-BATCH-001.md'
  const records = [
    '+/_CHECKPOINTS/nested/Thread.md',
    '+/_CHECKPOINTS/_RETIRED/Thread.md',
    '+/_CHECKPOINTS/_RETIRED/nested/Thread.md',
    '-/_CHECKPOINTS/Thread.md'
  ]
  for (const relativePath of [retired, ...records]) {
    const path = join(repository, relativePath)
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, '---\nki-status: active\n---\n\n# Record\n')
  }
  const finding = collectKbAuditEvidence(repository).find((candidate) => candidate.code === 'NOTE-1c')
  expect(finding?.level).toBe('FAIL')
  expect(finding?.message).not.toContain(retired)
  for (const relativePath of records) expect(finding?.message).toContain(relativePath)
})

test('GATE-1 requires a committed gate to be check-only, with no audit at commit time', () => {
  const repository = createBase()
  const gate = () => collectKbAuditEvidence(repository).find((finding) => finding.code === 'GATE-1')
  expect(gate()?.level).toBe('NOT_APPLICABLE')

  mkdirSync(join(repository, '.githooks'))
  const hook = join(repository, '.githooks', 'pre-commit')
  writeFileSync(hook, '#!/bin/sh\n# ki repo audit\n')
  expect(gate()?.level).toBe('PASS')

  for (const line of [
    'ki repo audit --skill ki-repo-kb --staged || exit 1',
    'quiet_audit --skill ki-repo-kb || exit 1',
    'ki repo conform',
    'ki repo repair --repo "$root"',
    'rumdl check --fix --preflight'
  ]) {
    writeFileSync(hook, `#!/bin/sh\n${line}\n`)
    expect(gate()?.level, line).toBe('FAIL')
    expect(gate()?.message, line).toContain('check-only')
  }

  // The canonical hook is check-only staged Markdown.
  writeFileSync(hook, readFileSync(join(import.meta.dir, '../../../assets/githooks/no-package/pre-commit'), 'utf8'))
  expect(gate()?.level).toBe('PASS')

  rmSync(hook)
  symlinkSync(join(repository, 'AGENTS.md'), hook)
  expect(gate()?.message).toContain('not a safe regular file')
})

test('LINK-1 resolves both link forms in exact case without global percent-decoding', () => {
  const repository = createBase()
  const write = (path: string, text: string): void => {
    mkdirSync(dirname(join(repository, path)), { recursive: true })
    writeFileSync(join(repository, path), text)
  }
  write('resources/Some Note.md', '# Some Note')
  write('resources/Literal%23.md', '# Literal escape')
  write('resources/100%.md', '# Literal percent')
  write('.ki-link-fixture', 'configuration')
  write('resources/picture.png', 'image')
  const audit = (body: string) => {
    write('pillars/Source.md', `# Source\n\n${body}\n`)
    return collectKbAuditEvidence(repository).find((finding) => finding.code === 'LINK-1')
  }
  for (const body of [
    '[space](<../resources/Some Note.md>)',
    '[encoded](../resources/Some%20Note.md)',
    '[reference][note]\n\n[note]: <../resources/Some Note.md> "Title"',
    '[reference][note]\n\n[note]: ../resources/Some%20Note.md',
    '| Link |\n| --- |\n| [[Some Note\\|table alias]] |',
    '[[Some Note#Some Note]] and [[#Source]]',
    '[config](../.ki-link-fixture) and [[Some Note.md]]',
    '![picture](../resources/picture.png)',
    '[reserved](../resources/Literal%23.md) and [percent](../resources/100%.md)',
    '[self](#source) and [web](https://example.com/missing) and [mail](mailto:owner@example.com)',
    '`[code](missing.md)`\n\n```md\n[[Missing]]\n```\n<!-- [comment](missing.md) -->'
  ])
    expect(audit(body)).toMatchObject({ level: 'PASS' })
  for (const body of [
    '[[Missing]]',
    '[[some note]]',
    '[[Some Note.MD]]',
    '[missing](../resources/Missing.md)',
    '[case](<../Resources/Some Note.md>)',
    '[case](../resources/some%20Note.md)',
    '[reference][note]\n\n[note]: <../resources/Missing Note.md>',
    '| Link |\n| --- |\n| [[Missing\\|table alias]] |',
    '![[missing.png]]'
  ])
    expect(audit(body)).toMatchObject({ level: 'WARN' })
})

test('LINK-1 resolves contained absolute targets and aliases without losing exact case or cycle protection', () => {
  const repository = createBase()
  mkdirSync(join(repository, 'resources', 'Folder'))
  for (const name of ['Some Note.md', 'Literal%23.md', '100%.md'])
    writeFileSync(join(repository, 'resources', 'Folder', name), '# Note\n')
  symlinkSync('Folder', join(repository, 'resources', 'Alias'))
  symlinkSync('Folder/Some Note.md', join(repository, 'resources', 'Linked.md'))
  symlinkSync('..', join(repository, 'resources', 'Folder', 'Cycle'))
  symlinkSync('Missing.md', join(repository, 'resources', 'Dangling.md'))
  symlinkSync('Self.md', join(repository, 'resources', 'Self.md'))
  const audit = (body: string) => {
    writeFileSync(join(repository, 'pillars', 'Source.md'), `# Source\n\n${body}\n`)
    return collectKbAuditEvidence(repository).find((finding) => finding.code === 'LINK-1')
  }
  for (const body of [
    `[absolute](<${repository}/resources/Folder/Some Note.md>)`,
    `![[${repository}/resources/Alias/Some Note]]`,
    `[absolute](<${realpathSync(repository)}/resources/Folder/Some Note.md>)`,
    `[reference][note]\n\n[note]: ${repository}/resources/Folder/Some%20Note.md`,
    `![embed](<${repository}/resources/Alias/Some Note.md>)`,
    `[reserved](${repository}/resources/Folder/Literal%23.md) and [percent](${repository}/resources/Folder/100%.md)`,
    '[vault](</resources/Folder/Some Note.md>)',
    '[alias](<../resources/Alias/Some Note.md>) and [[resources/Linked]]',
    '[[resources/Alias/Some Note]] and ![[resources/Folder/100%]]',
    '[cycle directory](../resources/Folder/Cycle)'
  ])
    expect(audit(body), body).toMatchObject({ level: 'PASS' })
  for (const body of [
    `[case](<${repository}/Resources/Folder/Some Note.md>)`,
    `[[${repository}/resources/alias/Some Note]]`,
    `[reference][note]\n\n[note]: ${repository}/resources/Folder/some%20Note.md`,
    `![embed](<${repository}/resources/alias/Some Note.md>)`,
    '[case](<../resources/Alias/some Note.md>)',
    '[[resources/alias/Some Note]]',
    '[dangling](../resources/Dangling.md) and [self](../resources/Self.md)',
    '[missing through cycle](../resources/Folder/Cycle/resources/Missing.md)'
  ])
    expect(audit(body), body).toMatchObject({ level: 'WARN' })
})

test('LINK-1 strict resolution is a typed repository opt-in and reaches hosted outcomes', async () => {
  const repository = createBase()
  writeFileSync(join(repository, 'pillars', 'Source.md'), '# Source\n\n[missing](missing.md) and [[Missing]].\n')
  const finding = () => collectKbAuditEvidence(repository).find((entry) => entry.code === 'LINK-1')
  const hosted = async () => {
    const session = await catalogue.createSession({ repository, mode: 'audit', userHome: tmpdir(), configuration: {} })
    const context = (await session.subjects
      .find((entry) => entry.families.includes('LINK'))
      ?.context()) as KbRubricContext
    return items.find((entry) => entry.code === 'LINK-1')?.mechanical?.audit.run(context.links)
  }
  expect(finding()?.level).toBe('WARN')
  expect(await hosted()).toEqual([expect.objectContaining({ status: 'VIOLATION', level: 'WARN' })])
  for (const strict of [false, true]) {
    writeFileSync(join(repository, '.ki.toml'), `[skills.ki-repo-kb]\nstrict_link_resolution = ${strict}\n`)
    expect(finding()?.level).toBe(strict ? 'FAIL' : 'WARN')
    expect(await hosted()).toEqual([expect.objectContaining({ status: 'VIOLATION', level: strict ? 'FAIL' : 'WARN' })])
    expect(
      collectKbAuditEvidence(repository).some((entry) => entry.code === 'CONFIG-1' && entry.level !== 'PASS')
    ).toBe(false)
  }
  writeFileSync(join(repository, '.ki.toml'), '[skills.ki-repo-kb]\nstrict_link_resolution = "true"\n')
  expect(collectKbAuditEvidence(repository).find((entry) => entry.code === 'CONFIG-1')?.level).toBe('FAIL')
  const session = await catalogue.createSession({ repository, mode: 'audit', userHome: tmpdir(), configuration: {} })
  const context = session.subjects[1]?.context() as KbRubricContext
  const item = items.find((entry) => entry.code === 'CONFIG-1')
  expect(item?.mechanical?.audit.run(context.config)).toEqual([
    expect.objectContaining({ status: 'VIOLATION', level: 'FAIL' })
  ])
})

test('LINK-1 retains legacy ambiguity failures regardless of strict resolution', () => {
  const repository = createBase()
  for (const note of ['resources/Topic.md', 'admin/Topic.md']) writeFileSync(join(repository, note), '# Topic\n')
  writeFileSync(join(repository, 'pillars', 'Source.md'), '# Source\n\n[[Topic]]\n')
  for (const setting of ['', '\nstrict_link_resolution = false', '\nstrict_link_resolution = true']) {
    writeFileSync(join(repository, '.ki.toml'), `[skills.ki-repo-kb]${setting}\n`)
    expect(collectKbAuditEvidence(repository).find((entry) => entry.code === 'LINK-1')).toMatchObject({
      level: 'FAIL',
      message: expect.stringContaining('[[Topic]]')
    })
  }
})

const write = (repository: string, path: string, text = '# Page\n'): void => {
  mkdirSync(dirname(join(repository, path)), { recursive: true })
  writeFileSync(join(repository, path), text)
}
const findingsFor = (repository: string, code: string) =>
  collectKbAuditEvidence(repository).filter((finding) => finding.code === code)
const warnings = (repository: string, code: string): string[] =>
  findingsFor(repository, code)
    .filter((finding) => finding.level === 'WARN')
    .map((finding) => finding.subject ?? finding.message)

/** A Capital's settled layout, every zone with its page, admin/ with its folders and the memory index. */
const settledLayout = (): string => {
  const repository = createBase()
  for (const zone of ZONES) write(repository, `${zone}/_index.md`)
  write(repository, 'admin/MEMORY.md', '# MEMORY\n')
  write(repository, 'admin/governance/_index.md')
  write(repository, 'admin/operations/_index.md')
  mkdirSync(join(repository, 'admin', 'templates'), { recursive: true })
  return repository
}

test('the settled layout passes ZONE-1, ADMIN-1, ADMIN-4 and ADMIN-5 without a warning', () => {
  const repository = settledLayout()
  write(repository, 'admin/governance/decisions/_index.md')
  write(repository, 'admin/operations/live-artifacts/_index.md')
  write(repository, 'admin/operations/Scripts/check.sh', '#!/bin/sh\n')
  write(repository, 'pillars/Law/_index.md')
  for (const code of ['ZONE-1', 'ADMIN-1', 'ADMIN-4', 'ADMIN-5']) expect(warnings(repository, code)).toEqual([])
  expect(collectKbAuditEvidence(repository).filter((finding) => finding.level === 'FAIL')).toEqual([])
})

test('ZONE-9 reads a session digest name in either form, each in its exact case', () => {
  // The kebab-case form, an ISO 8601 basic timestamp keeping its T and Z.
  expect(digestNameForm('20261216T121500Z-fy-workbooks-review-pack.md')).toBe('kebab')
  // The old form counts while names migrate.
  expect(digestNameForm('2026-08-19T224536Z FY Workbooks Review Pack.md')).toBe('old')
  expect(digestNameForm('2026-05-22T003218Z FoF Appeal Filing - Post-Filing Washup.md')).toBe('old')
  // Neither form: each form only in its exact case, and no mixing of the two.
  for (const name of [
    '20261216t121500z-review-pack.md',
    '20261216T121500Z-Review-Pack.md',
    '20261216T121500Z review-pack.md',
    '2026-12-16T121500Z-review-pack.md',
    '2026-12-16t121500z-review-pack.md',
    '2026-12-16T121500Z review pack.md',
    '20261216T1215Z-review-pack.md',
    'Review Pack.md',
    'digest.md'
  ])
    expect([name, digestNameForm(name)]).toEqual([name, undefined])
})

test('ZONE-9 passes both forms while names migrate and warns on a digest named in neither', () => {
  const repository = settledLayout()
  const level = () => findingsFor(repository, 'ZONE-9').map((finding) => finding.level)
  expect(findingsFor(repository, 'ZONE-9').map((finding) => finding.message)).toEqual([
    'The session-digest folder holds no digest.'
  ])
  write(repository, '-/_digests/20261216T121500Z-review-pack.md')
  expect(level()).toEqual(['PASS'])
  write(repository, '-/_digests/2026-08-19T224536Z FY Workbooks Review Pack.md')
  write(repository, '-/_digests/.gitkeep', '')
  expect(level()).toEqual(['PASS'])
  // A name in neither form warns, read from the listing in its exact case, and never fails.
  write(repository, '-/_digests/2026-12-16t121500z-review-pack.md')
  write(repository, '-/_digests/Notes.md')
  expect(warnings(repository, 'ZONE-9').sort()).toEqual([
    '-/_digests/2026-12-16t121500z-review-pack.md',
    '-/_digests/Notes.md'
  ])
  expect(collectKbAuditEvidence(repository).filter((finding) => finding.level === 'FAIL')).toEqual([])
  // A base without the folder has nothing to read.
  rmSync(join(repository, '-', '_digests'), { recursive: true })
  expect(level()).toEqual(['NOT_APPLICABLE'])
})

test('ZONE-9 reads the digests where a base still spells the folder -/_DIGESTS/', () => {
  const repository = settledLayout()
  rmSync(join(repository, '-', '_digests'), { recursive: true })
  write(repository, '-/_DIGESTS/README.md', digestReadme.content)
  write(repository, '-/_DIGESTS/2026-08-19T224536Z FY Workbooks Review Pack.md')
  expect(findingsFor(repository, 'ZONE-9').map((finding) => finding.level)).toEqual(['PASS'])
  write(repository, '-/_DIGESTS/fy workbooks.md')
  expect(warnings(repository, 'ZONE-9')).toEqual(['-/_DIGESTS/fy workbooks.md'])
})

test('an unmigrated Capital warns on its old names and never fails on them', () => {
  const repository = tempDir('ki-repo-kb-old-layout-')
  temporaryDirectories.push(repository)
  writeFileSync(join(repository, '.ki.toml'), '[skills.ki-repo-kb]\n')
  for (const zone of ['Admin', 'Calendar', 'Pillars', 'Resources']) write(repository, `${zone}/_index.md`)
  write(repository, 'Admin/MEMORY.md', '# MEMORY\n')
  write(repository, 'Admin/Governance/_index.md')
  write(repository, 'Admin/Operations/_index.md')
  write(repository, 'Admin/Operations/Activities/_index.md')
  write(repository, 'Admin/Templates/Note.md')
  write(repository, 'Pillars/Productivity/Templates/Daily.md')
  write(repository, '-/_digests/README.md', digestReadme.content)
  const findings = collectKbAuditEvidence(repository)
  expect(findings.filter((finding) => finding.level === 'FAIL')).toEqual([])
  expect(warnings(repository, 'ZONE-1').sort()).toEqual(['Admin/', 'Calendar/', 'Pillars/', 'Resources/'])
  expect(warnings(repository, 'ADMIN-1')).toEqual(
    expect.arrayContaining(['Admin/Governance/', 'Admin/Operations/', 'Admin/Templates/'])
  )
  expect(warnings(repository, 'ADMIN-4')).toEqual(['Admin/Operations/Activities/'])
  expect(warnings(repository, 'ADMIN-5')).toEqual(['Admin/Pillars/Productivity/Templates/'.replace('Admin/', '')])
})

test('ZONE-1 keeps the four zones at the top level and the root to its fixed list', () => {
  const repository = settledLayout()
  write(repository, 'base/pillars/_index.md')
  write(repository, 'HOMEPAGE.md')
  write(repository, 'package.json', '{}\n')
  write(repository, '.mgit.toml', '')
  write(repository, '.meta/tool.ts', '')
  write(repository, 'LICENSE', 'MIT\n')
  const zone1 = warnings(repository, 'ZONE-1')
  expect(zone1.sort()).toEqual(['HOMEPAGE.md', 'base/', 'package.json'])
  expect(findingsFor(repository, 'ZONE-1').find((finding) => finding.subject === 'base/')?.message).toContain(
    'wraps the zone'
  )
  // An engineering toolchain is allowed only where the base declares ki-engineering.
  writeFileSync(join(repository, '.ki.toml'), '[skills.ki-repo-kb]\n\n[skills.ki-engineering]\n')
  expect(warnings(repository, 'ZONE-1').sort()).toEqual(['HOMEPAGE.md', 'base/'])
})

test('ZONE-1 reads a zone symlinked from a shared repository as a zone, not a root file', () => {
  const repository = settledLayout()
  const shared = tempDir('ki-repo-kb-shared-')
  temporaryDirectories.push(shared)
  rmSync(join(repository, 'resources'), { recursive: true })
  symlinkSync(shared, join(repository, 'resources'))
  // Git records the link as a file, so the top level read from Git must still see a folder.
  Bun.spawnSync(['git', '-C', repository, 'init', '--quiet'], { stdout: 'ignore' })
  expect(warnings(repository, 'ZONE-1')).toEqual([])
})

test('ADMIN-1 passes without admin/templates/ and warns on an absent governance/ or any other folder', () => {
  const repository = settledLayout()
  rmSync(join(repository, 'admin', 'templates'), { recursive: true })
  expect(warnings(repository, 'ADMIN-1')).toEqual([])
  // Any other folder in admin/ moves into governance/ or operations/, or to a Pillar.
  write(repository, 'admin/Tools/_index.md')
  expect(warnings(repository, 'ADMIN-1')).toEqual(['admin/Tools/'])
})

test('ADMIN-5 finds a templates folder anywhere but admin/templates/, a Pillar own included', () => {
  const repository = settledLayout()
  write(repository, 'admin/templates/Note.md')
  write(repository, 'pillars/Finance/TEMPLATES/Invoice.md')
  write(repository, 'pillars/Productivity/Templates/Daily.md')
  write(repository, '+/templates/Inbound.md')
  write(repository, 'docs/design/templates/Design.md')
  // A folder whose name only contains the word is a subject folder, as a governance note's Note Templates/.
  write(repository, 'admin/governance/Note Templates/Note Templates.md')
  expect(warnings(repository, 'ADMIN-5').sort()).toEqual([
    'pillars/Finance/TEMPLATES/',
    'pillars/Productivity/Templates/'
  ])
})

test('ADMIN-4 warns on an old-capital fixed folder beneath admin/, leaving subject folders their case', () => {
  const repository = settledLayout()
  write(repository, 'admin/governance/Decisions/_index.md')
  write(repository, 'admin/governance/Note Formats/_index.md')
  write(repository, 'admin/operations/Live Artifacts/_index.md')
  write(repository, 'admin/operations/Knowledge Management/_index.md')
  expect(warnings(repository, 'ADMIN-4').sort()).toEqual([
    'admin/governance/Decisions/',
    'admin/operations/Live Artifacts/'
  ])
})

test('a required capitalised name counts only in its exact case, read from the listing rather than a stat', () => {
  const repository = settledLayout()
  rmSync(join(repository, 'admin', 'MEMORY.md'))
  rmSync(join(repository, 'AGENTS.md'))
  write(repository, 'admin/memory.md', '# MEMORY\n')
  write(repository, 'agents.md', '# Base guidance\n\nLoad admin/MEMORY.md before work.\n')
  write(repository, 'admin/governance/CHARTER.md')
  write(repository, 'admin/governance/CONFORMANCE.md')
  rmSync(join(repository, digestReadme.path))
  write(repository, '-/_digests/readme.md', digestReadme.content)
  const level = (code: string) => findingsFor(repository, code).map((finding) => finding.level)
  // A case-insensitive file system, as macOS's, opens each file under its required name; none counts.
  expect(level('ADMIN-2')).toEqual(['WARN'])
  expect(level('ADMIN-3')).toEqual(['WARN'])
  expect(findingsFor(repository, 'ADMIN-2')[0]?.message).toContain('Its old name, Charter.md, also counts')
  expect(level('ZONE-3')).toEqual(['FAIL'])
  expect(level('ZONE-6')).toEqual(['FAIL'])
  expect(level('MEM-2')).toEqual(['WARN'])
  for (const [from, to] of [
    ['admin/memory.md', 'admin/MEMORY.md'],
    ['agents.md', 'AGENTS.md'],
    ['admin/governance/CHARTER.md', 'admin/governance/charter.md'],
    ['admin/governance/CONFORMANCE.md', 'admin/governance/conformance.md'],
    ['-/_digests/readme.md', digestReadme.path]
  ] as const)
    renameSync(join(repository, from), join(repository, to))
  for (const code of ['ADMIN-2', 'ADMIN-3', 'ZONE-3', 'ZONE-6', 'MEM-2']) expect(level(code)).toEqual(['PASS'])
  expect(findingsFor(repository, 'ADMIN-2')[0]?.subject).toBe('admin/governance/charter.md')
})

test('ADMIN-2 and ADMIN-3 accept the old Title Case name while names migrate, and warn on both at once', () => {
  const repository = settledLayout()
  write(repository, 'admin/governance/Charter.md')
  write(repository, 'admin/governance/Conformance.md')
  const findings = (code: string) => findingsFor(repository, code)
  expect(findings('ADMIN-2')).toMatchObject([{ level: 'PASS', subject: 'admin/governance/Charter.md' }])
  expect(findings('ADMIN-3')).toMatchObject([{ level: 'PASS', subject: 'admin/governance/Conformance.md' }])
  // The two names differ only in case, so both stand at once only where the file system keeps case apart, as Linux CI.
  write(repository, 'admin/governance/charter.md', '# Charter\n')
  if (
    readdirSync(join(repository, 'admin/governance')).filter((name) => name.toLowerCase() === 'charter.md').length > 1
  )
    expect(findings('ADMIN-2')).toMatchObject([
      { level: 'WARN', subject: 'admin/governance/Charter.md', message: expect.stringContaining('both stand') }
    ])
  else expect(findings('ADMIN-2')).toMatchObject([{ level: 'PASS' }])
})
