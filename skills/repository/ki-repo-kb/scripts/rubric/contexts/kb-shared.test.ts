import { afterEach, expect, test } from 'bun:test'
import { createHash } from 'node:crypto'
import { mkdirSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { tempDir } from '#temp-dir'
import catalogue from '../items/index.ts'
// UNPARK-TN: remove when True North is unparked: the parkedPath import
import {
  collectKbAuditEvidence,
  createKbSession,
  digestReadme,
  heldFolders,
  type KbEvidenceFinding,
  type KbRubricContext,
  parkedPath
} from './kb.ts'

const temporaryDirectories: string[] = []

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) rmSync(directory, { recursive: true, force: true })
})

const temporary = (prefix: string): string => {
  const directory = tempDir(prefix)
  temporaryDirectories.push(directory)
  return directory
}

const write = (root: string, path: string, content: string): void => {
  mkdirSync(dirname(join(root, path)), { recursive: true })
  writeFileSync(join(root, path), content)
}

const CONFIG = (roles: readonly string[]): string =>
  `[skills.ki-repo]\nstore_roles = [${roles.map((role) => `"${role}"`).join(', ')}]\n\n[skills.ki-repo-kb]\n`

/**
 * A host base whose Resources zone and one Pillar are symbolic links into another repository, the shared store,
 * as a principal links its team's repository in.
 */
const fixture = (roles: readonly string[]): { host: string; store: string } => {
  const host = temporary('ki-repo-kb-host-')
  const store = temporary('ki-repo-kb-shared-')
  writeFileSync(join(host, '.ki.toml'), CONFIG(roles))
  writeFileSync(join(host, 'AGENTS.md'), '# Base guidance\n\nLoad admin/MEMORY.md before work.\n')
  for (const zone of ['journal', 'pillars', 'resources', 'admin'])
    if (zone !== 'resources') mkdirSync(join(host, zone), { recursive: true })
  write(host, digestReadme.path, digestReadme.content)
  write(host, 'admin/MEMORY.md', '# MEMORY\n')
  write(host, 'pillars/Own/_index.md', '---\nki-note-type: index\n---\n\n# Own\n')
  // The host's own notes: one links into the shared Pillar, one is ambiguous with a shared note, one only with its own.
  write(host, 'admin/Linking.md', '---\nki-note-type: note\n---\n\n[[pillars/Team/Plan]] and [[Topic]].\n')
  write(host, 'pillars/Own/Topic.md', '---\nki-note-type: note\n---\n\n# Topic\n')
  write(host, 'admin/Local.md', '---\nki-note-type: note\n---\n\n# Local\n')
  write(host, 'journal/Duplicate.md', '---\nki-note-type: note\n---\n\n# Duplicate\n')
  write(host, 'admin/Duplicate.md', '---\nki-note-type: note\n---\n\n# Duplicate\n')
  write(host, 'pillars/Day.md', '---\nki-note-type: note\n---\n\n[[Duplicate]]\n')
  // The shared store's notes, the team's: no note type, old fields, broken fences, links and a misplaced digest.
  write(store, 'pillars/Team/Plan.md', '---\ntype: plan\nstatus: open\n---\n\n[[Missing]] and [[Duplicate]].\n')
  write(store, 'pillars/Team/Topic.md', '# Topic\n')
  write(store, 'pillars/Team/Team.md', '---\nauthor: A Colleague\n---\n\n# Team\n')
  write(store, 'pillars/Team/Broken.md', '---\ntitle: broken\n')
  write(store, 'pillars/Team/Digest.md', '---\nki-note-type: session-digest\n---\n\n# Digest\n')
  write(store, 'resources/Source.md', '---\nki-mirrors: ../secret.pdf\n---\n')
  symlinkSync(join(store, 'pillars', 'Team'), join(host, 'pillars', 'Team'))
  symlinkSync(join(store, 'resources'), join(host, 'resources'))
  return { host, store }
}

const fingerprint = (root: string): string => {
  const hash = createHash('sha256')
  const walk = (folder: string): void => {
    for (const name of readdirSync(folder).sort()) {
      const path = join(folder, name)
      hash.update(path.slice(root.length))
      if (statSync(path).isDirectory()) walk(path)
      else hash.update(readFileSync(path))
    }
  }
  walk(root)
  return hash.digest('hex')
}

const byCode = (findings: readonly KbEvidenceFinding[], code: string): KbEvidenceFinding[] =>
  findings.filter((finding) => finding.code === code && finding.level !== 'PASS' && finding.level !== 'INFO')

test('without the shared role, links out of the base stay unfollowed, exactly as before', () => {
  for (const roles of [['notes'], ['notes', 'sources']]) {
    const { host } = fixture(roles)
    const findings = collectKbAuditEvidence(host)
    const messages = findings.map((finding) => finding.message).join('\n')

    expect(messages).not.toContain('In the shared store')
    // Nothing inside the linked Pillar is read: no note-type, field, fence or folder-note finding names it.
    expect(messages).not.toContain('pillars/Team/Plan.md')
    expect(messages).not.toContain('pillars/Team/Broken.md')
    expect(byCode(findings, 'NOTE-1c')).toEqual([])
    expect(byCode(findings, 'NOTE-1a')).toEqual([])
    expect(byCode(findings, 'ZONE-5')).toEqual([])
    // The host's link into the shared Pillar does not resolve, warning as before, and its own ambiguity fails.
    const link = byCode(findings, 'LINK-1')
    expect(link).toEqual([
      expect.objectContaining({ level: 'FAIL', message: expect.stringContaining('pillars/Day.md: [[Duplicate]]') }),
      expect.objectContaining({
        level: 'WARN',
        message: expect.stringContaining('admin/Linking.md: [[pillars/Team/Plan]] (missing or wrong case)')
      })
    ])
    expect(link[0]?.message).not.toContain('[[Topic]]')
    // The linked zone still counts as present.
    expect(findings).toContainEqual(expect.objectContaining({ level: 'PASS', code: 'ZONE-1', subject: 'resources/' }))
  }
})

test('a declared shared store is read through its links, each rule counted under one warning', () => {
  const { host } = fixture(['notes', 'shared', 'sources'])
  const findings = collectKbAuditEvidence(host)
  const shared = findings.filter((finding) => finding.message.startsWith('In the shared store'))

  // Every finding in the part is a warning, one per rule, with its count and the notes beneath.
  expect(shared.every((finding) => finding.level === 'WARN')).toBe(true)
  expect(shared.map((finding) => finding.code)).toEqual(['ZONE-2', 'ZONE-5', 'NOTE-1a', 'NOTE-1b', 'NOTE-4', 'LINK-1'])
  const message = (code: string): string => shared.find((finding) => finding.code === code)?.message ?? ''
  expect(message('NOTE-1b')).toBe(
    'In the shared store, read only, notes with frontmatter fields not in `ki-` kebab case: 2.\npillars/Team/Plan.md: type, status\npillars/Team/Team.md: author'
  )
  expect(message('NOTE-1a')).toBe(
    'In the shared store, read only, notes with malformed or unterminated frontmatter: 1.\npillars/Team/Broken.md'
  )
  expect(message('ZONE-2')).toContain(': 1.\npillars/Team/Team.md')
  expect(message('ZONE-5')).toContain(': 1.\npillars/Team/Digest.md')
  expect(message('NOTE-4')).toContain(': 1.\nresources/Source.md: ')
  expect(message('LINK-1')).toBe(
    'In the shared store, read only, notes with ambiguous, missing or wrong-case internal links: 1.\npillars/Team/Plan.md: [[Duplicate]]; [[Missing]] (missing or wrong case)'
  )
  // The note type is the team's, so NOTE-1c reads none of the part.
  expect(byCode(findings, 'NOTE-1c')).toEqual([])
  // The only failure is the host's own ambiguous link; nothing in the part fails.
  expect(findings.filter((finding) => finding.level === 'FAIL')).toEqual([
    expect.objectContaining({ code: 'LINK-1', message: expect.stringContaining('pillars/Day.md: [[Duplicate]].') })
  ])
})

test('host links into a shared store resolve, and host ambiguity it causes warns apart', () => {
  const { host } = fixture(['notes', 'shared'])
  const link = byCode(collectKbAuditEvidence(host), 'LINK-1')

  expect(link).toEqual([
    expect.objectContaining({ level: 'FAIL', message: expect.stringContaining('pillars/Day.md: [[Duplicate]]') }),
    expect.objectContaining({
      level: 'WARN',
      message: expect.stringContaining(
        'counted apart and warned only (1); qualify a unique path: admin/Linking.md: [[Topic]]'
      )
    }),
    expect.objectContaining({
      level: 'WARN',
      message: expect.stringContaining(': pillars/Day.md: [[Duplicate]] (ambiguous).')
    }),
    expect.objectContaining({ level: 'WARN', message: expect.stringMatching(/^In the shared store/) })
  ])
  expect(link.map((finding) => finding.message).join('\n')).not.toContain('[[pillars/Team/Plan]]')
})

test('a shared store is never written, and its counted warnings stay warnings in the hosted rubric', () => {
  const { host, store } = fixture(['notes', 'shared', 'sources'])
  rmSync(join(store, 'resources', 'Source.md'))
  const before = fingerprint(store)
  for (const mode of ['audit', 'conform'] as const) {
    const session = catalogue.createSession({ mode, repository: host, userHome: tmpdir(), configuration: {} })
    const context = session.subjects[1]?.context() as KbRubricContext
    for (const family of catalogue.families.filter((family) => family.code !== 'RUBRIC')) {
      const familyContext = (family.selectContext as (context: KbRubricContext) => unknown)(context)
      for (const item of family.items as readonly {
        code: string
        mechanical?: { level: string; audit: { run: (context: unknown) => unknown } }
      }[]) {
        const outcomes = item.mechanical?.audit.run(familyContext) as
          | readonly { status: string; level?: string; message: string }[]
          | undefined
        for (const outcome of outcomes ?? [])
          if (outcome.message.startsWith('In the shared store')) {
            expect(outcome.status).toBe('VIOLATION')
            expect(outcome.level ?? item.mechanical?.level).toBe('WARN')
          }
      }
    }
    // CONFORM proposes nothing through a link, not even the linked Resources zone's missing folder page.
    expect(session.proposal().writes.map((write) => write.path)).not.toContainEqual(
      expect.stringMatching(/^resources\//)
    )
    expect(session.proposal().writes.map((write) => write.path)).not.toContainEqual(
      expect.stringMatching(/^pillars\/Team\//)
    )
  }
  expect(fingerprint(store)).toBe(before)
})

test('only links in the zones lead into a shared store; a link elsewhere stays unfollowed', () => {
  const { host } = fixture(['notes', 'shared'])
  const elsewhere = temporary('ki-repo-kb-elsewhere-')
  write(elsewhere, 'Stray.md', '---\ntype: stray\n---\n')
  mkdirSync(join(host, '+'), { recursive: true })
  symlinkSync(elsewhere, join(host, '+', 'Stray'))
  symlinkSync(elsewhere, join(host, 'Elsewhere'))
  symlinkSync(join(host, 'admin'), join(host, 'pillars', 'Inside'))

  const messages = collectKbAuditEvidence(host)
    .map((finding) => finding.message)
    .join('\n')
  expect(messages).not.toContain('Stray.md')
  expect(messages).not.toContain('pillars/Inside/')
})

// UNPARK-TN: remove when True North is unparked
test('a parked tn folder in a base is not read, and a tnx or tn-* folder still is', () => {
  const { host } = fixture(['notes'])
  const broken = '---\nbroken: [\n'
  for (const path of ['pillars/tn/tn-principal/Parked.md', 'pillars/tnx/Read.md', 'pillars/tn-foo/Also Read.md']) {
    mkdirSync(dirname(join(host, path)), { recursive: true })
    writeFileSync(join(host, path), broken)
  }
  const messages = collectKbAuditEvidence(host)
    .map((finding) => finding.message)
    .join('\n')
  expect(messages).not.toContain('Parked.md')
  expect(messages).toContain('Read.md')
  expect(parkedPath('pillars/tn/tn-principal/Parked.md')).toBe(true)
  for (const path of ['pillars/tnx/a.md', 'pillars/tn-foo/a.md', 'pillars/TN/a.md'])
    expect(parkedPath(path)).toBe(false)
})

// Negative fixtures: held scope is reported as held, not evaluated, never as a clean audit.
test('a held tn folder in a base is named, never opened, and every reading check reports it as not evaluated', () => {
  const { host } = fixture(['notes'])
  mkdirSync(join(host, 'pillars/tn/tn-principal'), { recursive: true })
  writeFileSync(join(host, 'pillars/tn/tn-principal/Held.md'), '---\nbroken: [\n')
  expect(heldFolders(host)).toEqual(['pillars/tn'])
  const session = createKbSession({
    mode: 'audit',
    repository: host,
    userHome: host,
    configuration: {},
    publication: undefined
  } as unknown as Parameters<typeof createKbSession>[0])
  const context = session.subjects[1]?.context() as KbRubricContext
  for (const outcomes of [
    context.notes.requiredFrontmatter,
    context.zones.requiredLayout,
    context.links.uniqueTargets
  ]) {
    const held = outcomes.filter(({ status, subject }) => status === 'INFO' && subject === 'pillars/tn')
    expect(held).toHaveLength(1)
    expect(held[0]?.message).toContain('held and was not evaluated')
  }
  expect(context.notes.requiredFrontmatter.map(({ message }) => message).join('\n')).not.toContain('Held.md')
})

test('a base with no held folder reports no held outcome', () => {
  const { host } = fixture(['notes'])
  expect(heldFolders(host)).toEqual([])
})
