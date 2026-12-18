import { afterEach, describe, expect, spyOn, test } from 'bun:test'
import * as fs from 'node:fs'
import { chmodSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { tempDir } from '#temp-dir'
import type { AuditOutcome } from '../../shared/rubric.ts'
import catalogue from '../items/index.ts'
import { issueLedger, rootRoadmap } from './roadmap-evidence.ts'
import { packageHeld, packagesNaming } from './work-packages.ts'

// Every path below is synthetic. Held paths are made unreadable (chmod 000) and every fs entry point is spied on, so a
// held path that is touched shows both ways: as a recorded call and as an error. Unheld records are the positive control.

const roots: string[] = []
afterEach(() => {
  for (const root of roots.splice(0)) {
    chmodAll(root)
    rmSync(root, { recursive: true, force: true })
  }
})

const chmodAll = (root: string): void => {
  for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
    const path = join(root, entry.name)
    try {
      fs.chmodSync(path, entry.isDirectory() ? 0o755 : 0o644)
    } catch {
      // Gone already.
    }
    if (entry.isDirectory()) chmodAll(path)
  }
}

const write = (root: string, path: string, text: string): void => {
  mkdirSync(dirname(join(root, path)), { recursive: true })
  writeFileSync(join(root, path), text)
}

const record = (id: string, status: string, assignee?: string): string =>
  `---\nki-id: ${id}\ntitle: Record ${id}\nki-horizon: next\nki-status: ${status}\n${assignee ? `ki-assignee: ${assignee}\n` : ''}ki-blocks: []\nki-blocked-by: []\nki-baseline-ref: null\nki-created-at: 2026-09-13T12:00:00Z\nki-updated-at: 2026-09-13T12:00:00Z\n---\n\n## Goal\n\nBuild ${id}.\n`

/** A repository whose roadmap holds one record per entry, with the given held paths. */
const repository = (held: readonly string[], records: Record<string, string> = {}): string => {
  const root = tempDir('ki-work-roadmap-held-')
  roots.push(root)
  const declared = held.length ? `held_paths = [${held.map((path) => `"${path}"`).join(', ')}]\n` : ''
  write(root, '.ki.toml', `[skills.ki-repo]\nrepo_code = "TEST"\n${declared}\n[skills.ki-work-roadmap]\n`)
  write(root, 'ROADMAP.md', rootRoadmap())
  write(root, 'docs/roadmap/_index.md', issueLedger(9))
  write(root, 'docs/roadmap/items/_index.md', '# Roadmap records\n')
  for (const [name, text] of Object.entries(records)) write(root, `docs/roadmap/items/${name}`, text)
  return root
}

type SessionLike = { subjects: readonly { families: readonly string[]; context: () => unknown }[] }
type Run = { outcomes: Map<string, readonly AuditOutcome[]>; paths: readonly string[] }
const FS_SPIED = [
  'readFileSync',
  'readdirSync',
  'existsSync',
  'lstatSync',
  'statSync',
  'accessSync',
  'openSync'
] as const

/** Runs the real, guarded catalogue over a repository, recording every path the fs entry points are given. */
const run = (root: string, environment: Record<string, string> = {}): Run => {
  const paths: string[] = []
  const original = { ...fs }
  const spies = FS_SPIED.map((name) =>
    spyOn(fs, name).mockImplementation(((...args: unknown[]) => {
      paths.push(String(args[0]))
      return (original[name] as (...a: unknown[]) => unknown)(...args)
    }) as never)
  )
  const saved = { ...process.env }
  Object.assign(process.env, environment)
  const outcomes = new Map<string, readonly AuditOutcome[]>()
  try {
    const session = catalogue.createSession({
      mode: 'audit',
      repository: root,
      userHome: tmpdir(),
      configuration: {}
    } as never) as unknown as SessionLike
    for (const family of catalogue.families) {
      const subject = session.subjects.find(({ families }) => families.includes(family.code))
      if (!subject) throw new Error(`no subject for ${family.code}`)
      const context = (family.selectContext as (context: unknown) => unknown)(subject.context())
      for (const item of family.items as readonly {
        code: string
        mechanical?: { audit: { run: (context: unknown) => readonly AuditOutcome[] } }
      }[])
        if (item.mechanical) outcomes.set(item.code, item.mechanical.audit.run(context))
    }
  } finally {
    for (const spy of spies) spy.mockRestore()
    for (const key of Object.keys(process.env)) if (!(key in saved)) delete process.env[key]
    Object.assign(process.env, saved)
  }
  return { outcomes, paths }
}

const touching = (result: Run, root: string, ...held: string[]): string[] =>
  result.paths.filter((path) =>
    held.some((name) => path === join(root, name) || path.startsWith(`${join(root, name)}/`))
  )
const isHeldOutcome = ({ status, message }: AuditOutcome): boolean =>
  status === 'INFO' && message.includes('held, not evaluated')
const all = (result: Run): AuditOutcome[] => [...result.outcomes.values()].flat()

describe('held paths in the roadmap readers', () => {
  test('a held record is never opened, its item checks report held, and an unheld record is still checked', () => {
    const root = repository(['docs/roadmap/items/TEST-009-secret.md'], {
      'TEST-009-secret.md': 'not even front matter',
      'TEST-001-open.md': record('TEST-001', 'in-progress')
    })
    chmodSync(join(root, 'docs/roadmap/items/TEST-009-secret.md'), 0o000)
    const result = run(root)
    expect(touching(result, root, 'docs/roadmap/items/TEST-009-secret.md')).toEqual([])
    for (const outcome of all(result)) expect(outcome.subject ?? '').not.toContain('TEST-009')
    for (const code of ['ITEM-1', 'ITEM-2']) expect((result.outcomes.get(code) ?? []).some(isHeldOutcome)).toBe(true)
    // Positive control: the in-progress record with no package holder is still warned on.
    expect(all(result).some((o) => o.status === 'VIOLATION' && (o.subject ?? '').includes('TEST-001'))).toBe(true)
  })

  test('a held ledger and root orientation are neither stat-ed nor read, and every check reports held', () => {
    const root = repository(['docs/roadmap/_index.md', 'ROADMAP.md'], {
      'TEST-001-open.md': record('TEST-001', 'draft')
    })
    chmodSync(join(root, 'docs/roadmap/_index.md'), 0o000)
    chmodSync(join(root, 'ROADMAP.md'), 0o000)
    const result = run(root)
    expect(touching(result, root, 'docs/roadmap/_index.md', 'ROADMAP.md')).toEqual([])
    expect(all(result).some(isHeldOutcome)).toBe(true)
  })

  test('a held roadmap folder, and a wholly held repository, are decided before anything is read', () => {
    const root = repository(['docs/roadmap'], { 'TEST-001-open.md': record('TEST-001', 'draft') })
    chmodSync(join(root, 'docs/roadmap'), 0o000)
    const result = run(root)
    expect(touching(result, root, 'docs/roadmap')).toEqual([])
    expect(all(result).some(isHeldOutcome)).toBe(true)

    const whole = repository(['.'], { 'TEST-001-open.md': record('TEST-001', 'draft') })
    chmodSync(join(whole, 'docs'), 0o000)
    const wholeResult = run(whole)
    expect(touching(wholeResult, whole, 'docs', 'ROADMAP.md')).toEqual([])
    for (const [code, outcomes] of wholeResult.outcomes)
      if (!code.startsWith('RUBRIC')) expect(outcomes.every(isHeldOutcome), `${code} reports only held`).toBe(true)
  })

  test('a held link target is never stat-ed, and an unheld pruned link is still found', () => {
    const body = (target: string): string => `${record('TEST-001', 'draft')}\nSee [other](${target}).\n`
    const root = repository(['docs/secret'], {
      'TEST-001-open.md': body('../../secret/TEST-123-gone.md'),
      'TEST-002-open.md': body('TEST-124-gone.md')
    })
    write(root, 'docs/secret/note.md', 'held\n')
    chmodSync(join(root, 'docs/secret'), 0o000)
    const result = run(root)
    expect(touching(result, root, 'docs/secret')).toEqual([])
    const messages = (result.outcomes.get('ITEM-7') ?? []).map(({ message }) => message)
    expect(messages.some((text) => text.includes('TEST-124'))).toBe(true)
    expect(messages.some((text) => text.includes('TEST-123'))).toBe(false)
  })
})

describe('held paths in the Cairn store the roadmap reads', () => {
  /** A store declaring a held `work/tn`, registered for the roadmap, with one real package and a locked held one. */
  const store = (held: readonly string[]): { root: string; environment: Record<string, string> } => {
    const root = tempDir('ki-store-held-')
    roots.push(root)
    const declared = held.length ? `held_paths = [${held.map((path) => `"${path}"`).join(', ')}]\n` : ''
    write(root, '.ki.toml', `[skills.ki-repo]\n${declared}\n[skills.ki-work-package]\n`)
    write(root, 'work/ki/ki.apex/_index.md', '---\nki-records: [TEST-001]\n---\n# ki.apex\n')
    write(root, 'work/tn/tn.apex/_index.md', '---\nki-records: [TEST-002]\n---\n# tn.apex\n')
    const state = tempDir('ki-state-held-')
    roots.push(state)
    write(state, 'registry.toml', `[repositories.store]\npath = "${root}"\n`)
    return { root, environment: { KI_STATE_HOME: state } }
  }

  const records = {
    'TEST-001-open.md': record('TEST-001', 'in-progress', 'work/ki.apex'),
    'TEST-002-held.md': record('TEST-002', 'in-progress', 'work/tn.apex'),
    'TEST-003-gone.md': record('TEST-003', 'in-progress', 'work/ki.missing')
  }

  test('a package the store holds is never stat-ed: reported held, not evaluated, not as missing', () => {
    const { root: held, environment } = store(['work/tn'])
    chmodSync(join(held, 'work/tn'), 0o000)
    const root = repository([], records)
    const result = run(root, environment)
    expect(touching(result, held, 'work/tn')).toEqual([])
    const item2 = result.outcomes.get('ITEM-2') ?? []
    expect(item2.some((o) => isHeldOutcome(o) && (o.subject ?? '').includes('TEST-002'))).toBe(true)
    expect(item2.some((o) => o.message.includes('work/tn.apex') && o.status === 'VIOLATION')).toBe(false)
    // Positive controls: a real package resolves, a missing one is still named missing.
    expect(item2.some((o) => o.message.includes('work/ki.missing') && o.status === 'VIOLATION')).toBe(true)
    expect(item2.some((o) => o.message.includes('work/ki.apex') && o.status === 'VIOLATION')).toBe(false)
  })

  test('the ki-records walk skips held packages and reads the rest', () => {
    const { root } = store(['work/tn'])
    chmodSync(join(root, 'work/tn'), 0o000)
    expect([...packagesNaming(root)]).toEqual([['TEST-001', ['ki.apex']]])
    expect(packageHeld(root, 'tn.apex')).toBe(true)
    expect(packageHeld(root, 'tn.apex+sub')).toBe(true)
    expect(packageHeld(root, 'ki.apex')).toBe(false)
  })

  test('a store that holds all of work/ is not read at all', () => {
    const { root: held, environment } = store(['work'])
    chmodSync(join(held, 'work'), 0o000)
    const result = run(repository([], records), environment)
    expect(touching(result, held, 'work')).toEqual([])
    expect((result.outcomes.get('ITEM-2') ?? []).some((o) => o.message.includes('names no package'))).toBe(false)
  })

  test('without a declaration the same package is read', () => {
    const { root: held, environment } = store([])
    const result = run(repository([], records), environment)
    expect(
      touching(result, held, 'work/tn').length + result.paths.filter((p) => p.includes('/work/')).length
    ).toBeGreaterThan(0)
    expect(all(result).filter(isHeldOutcome)).toEqual([])
  })
})
