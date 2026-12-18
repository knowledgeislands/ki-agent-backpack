import { afterEach, describe, expect, spyOn, test } from 'bun:test'
import * as fs from 'node:fs'
import { chmodSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { tempDir } from '#temp-dir'
import { isHeld } from '../../shared/held-paths.ts'
import type { AuditOutcome } from '../../shared/rubric.ts'
import catalogue from '../items/index.ts'
import { heldScope, withHeldScope } from './held.ts'

// Negative fixtures. Every held path below is synthetic. Each is made unreadable (chmod 000) and every fs entry point
// that could open a path is spied on, so a held path that is touched shows both ways: as a recorded call and as an error.

const roots: string[] = []
afterEach(() => {
  for (const root of roots.splice(0)) {
    chmodAll(root, 0o755)
    rmSync(root, { recursive: true, force: true })
  }
})

const chmodAll = (root: string, mode: number): void => {
  for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
    const path = join(root, entry.name)
    try {
      fs.chmodSync(path, entry.isDirectory() ? 0o755 : mode === 0o755 ? 0o644 : mode)
    } catch {
      // The path is already gone.
    }
    if (entry.isDirectory()) chmodAll(path, mode)
  }
}

const REPOSITORY = 'https://github.com/example/capital'
const NOTE = '---\nki-status: active\nki-realization: manual\nki-author: Test\n---\n# Note\n'

const write = (root: string, path: string, text: string): void => {
  mkdirSync(dirname(join(root, path)), { recursive: true })
  writeFileSync(join(root, path), text)
}

/** A Capital base with an Activity, a Live Artifact pair and every required principal page. */
const base = (config: { held?: readonly string[]; artifacts?: string } = {}): string => {
  const root = tempDir('ki-repo-kb-held-')
  roots.push(root)
  const held = config.held ? `held_paths = [${config.held.map((path) => `"${path}"`).join(', ')}]\n` : ''
  write(
    root,
    '.ki.toml',
    `[skills.ki-repo]\nrepository = "${REPOSITORY}"\ncapital = "${REPOSITORY}"\n${held}\n[skills.ki-repo-kb]\n${config.artifacts ? `artifacts_dir = "${config.artifacts}"\n` : ''}`
  )
  const artifacts = config.artifacts ?? 'admin/operations/live-artifacts'
  for (const path of [
    'admin/MEMORY.md',
    'admin/governance/charter.md',
    'admin/governance/conformance.md',
    'admin/governance/known-lands.md',
    'admin/governance/conventions/_index.md',
    'admin/operations/processes/enactment-process.md',
    'admin/governance/_index.md',
    'admin/operations/_index.md',
    'admin/templates/note.md',
    'admin/_index.md',
    'journal/_index.md',
    'pillars/_index.md',
    'resources/_index.md',
    '-/_digests/README.md'
  ])
    write(root, path, '# Page\n\nOrientation.\n')
  write(root, 'admin/operations/activities/_index.md', '# Activities\n\n- [Briefing](Briefing.md)\n')
  write(root, 'admin/operations/activities/Briefing.md', NOTE)
  write(root, `${artifacts}/_index.md`, '# Live Artifacts\n\n- [board](board.md)\n')
  write(root, `${artifacts}/board.md`, '---\nki-status: active\nki-renders: html\nki-author: Ops\n---\n# Board\n')
  write(root, `${artifacts}/board.html`, '<p>board</p>\n')
  write(root, 'AGENTS.md', '# Agents\n\nmemory anchor\n')
  return root
}

type Run = {
  /** Every audit outcome, by item code. */
  outcomes: Map<string, readonly AuditOutcome[]>
  writes: readonly string[]
  paths: readonly string[]
}

const SPIED = [
  'readFileSync',
  'readdirSync',
  'existsSync',
  'lstatSync',
  'statSync',
  'accessSync',
  'realpathSync',
  'openSync'
] as const

type SessionLike = {
  subjects: readonly { families: readonly string[]; context: () => unknown }[]
  proposal: () => { writes: readonly { path: string }[] }
}

/** Runs the whole catalogue, audit and conform, over a repository, recording every path the fs entry points are given. */
const run = (root: string): Run => {
  const paths: string[] = []
  const original = { ...fs }
  const spies = SPIED.map((name) =>
    spyOn(fs, name).mockImplementation(((...args: unknown[]) => {
      paths.push(String(args[0]))
      return (original[name] as (...a: unknown[]) => unknown)(...args)
    }) as never)
  )
  const outcomes = new Map<string, readonly AuditOutcome[]>()
  const writes: string[] = []
  try {
    for (const mode of ['audit', 'conform'] as const) {
      const session = catalogue.createSession({
        mode,
        repository: root,
        userHome: tmpdir(),
        configuration: {}
      }) as unknown as SessionLike
      for (const family of catalogue.families) {
        const subject = (
          session as { subjects: readonly { families: readonly string[]; context: () => unknown }[] }
        ).subjects.find(({ families }) => families.includes(family.code))
        if (!subject) throw new Error(`no subject for ${family.code}`)
        const context = (family.selectContext as (context: unknown) => unknown)(subject.context())
        for (const item of family.items as readonly {
          code: string
          mechanical?: {
            audit: { run: (context: unknown) => readonly AuditOutcome[] }
            conform?: { run: (context: unknown) => void }
          }
        }[]) {
          if (mode === 'audit' && item.mechanical) outcomes.set(item.code, item.mechanical.audit.run(context))
          if (mode === 'conform') item.mechanical?.conform?.run(context)
        }
      }
      writes.push(...session.proposal().writes.map((w) => w.path))
    }
  } finally {
    for (const spy of spies) spy.mockRestore()
  }
  return { outcomes, writes, paths }
}

const lock = (root: string, ...paths: string[]): void => {
  for (const path of paths) chmodSync(join(root, path), 0o000)
}

const touching = (result: Run, root: string, ...held: string[]): string[] =>
  result.paths.filter((path) =>
    held.some((name) => path === join(root, name) || path.startsWith(`${join(root, name)}/`))
  )

const isHeldOutcome = ({ status, message }: AuditOutcome): boolean =>
  status === 'INFO' && message.startsWith('held, not evaluated')

const codes = (family: string): string[] =>
  (catalogue.families.find(({ code }) => code === family)?.items ?? [])
    .filter((item) => (item as { mechanical?: unknown }).mechanical)
    .map(({ code }) => code)

/** Every mechanical item of the families shows held outcomes, and none passes or stands down as not applicable. */
const expectHeld = (result: Run, families: readonly string[], whole: boolean): void => {
  for (const family of families)
    for (const code of codes(family)) {
      const outcomes = result.outcomes.get(code) ?? []
      expect(outcomes.some(isHeldOutcome), `${code} reports held`).toBe(true)
      if (whole)
        expect(
          outcomes.every(isHeldOutcome),
          `${code} reports only held: ${outcomes.map(({ message }) => message).join('|')}`
        ).toBe(true)
    }
}

describe('held paths in ki-repo-kb are never opened', () => {
  test('a held Activities root reports ACT held, not evaluated, and is never opened', () => {
    const root = base({ held: ['admin/operations/activities'] })
    lock(root, 'admin/operations/activities')
    const result = run(root)
    expect(touching(result, root, 'admin/operations/activities')).toEqual([])
    expectHeld(result, ['ACT'], true)
    expect(result.writes.filter((path) => path.startsWith('admin/operations/activities'))).toEqual([])
    // What is not held is still read: the Live Artifact collection passes.
    expect(result.outcomes.get('LA-S-1')?.some(({ status }) => status === 'PASS')).toBe(true)
  })

  test('a held configured Live Artifact folder reports LA and LA-F held, not evaluated, and is never opened', () => {
    const root = base({ held: ['ops/artifacts'], artifacts: 'ops/artifacts' })
    lock(root, 'ops/artifacts')
    const result = run(root)
    expect(touching(result, root, 'ops/artifacts')).toEqual([])
    expectHeld(result, ['LA', 'LA-F'], true)
    expect(result.writes.filter((path) => path.startsWith('ops/'))).toEqual([])
  })

  test('a held single configured artifact is never opened, and its render is not judged an orphan', () => {
    const root = base({ held: ['ops/artifacts/board.md'], artifacts: 'ops/artifacts' })
    lock(root, 'ops/artifacts/board.md')
    const result = run(root)
    expect(touching(result, root, 'ops/artifacts/board.md')).toEqual([])
    expectHeld(result, ['LA', 'LA-F'], false)
    expect(result.outcomes.get('LA-S-4')?.some(({ status }) => status === 'VIOLATION')).toBe(false)
  })

  test('a held required principal page is neither missing nor present, and is never opened', () => {
    const root = base({ held: ['admin/governance/charter.md'] })
    lock(root, 'admin/governance/charter.md')
    const result = run(root)
    expect(touching(result, root, 'admin/governance/charter.md')).toEqual([])
    const surface = result.outcomes.get('PRINCIPAL-1') ?? []
    expect(surface.some(isHeldOutcome)).toBe(true)
    expect(surface.map(({ message }) => message).join('\n')).not.toContain('charter.md is missing')
    // The same page, declared nowhere, is read and passes.
    const open = run(base())
    expect(open.outcomes.get('PRINCIPAL-1')?.some(({ status }) => status === 'PASS')).toBe(true)
    expect(open.outcomes.get('PRINCIPAL-1')?.some(isHeldOutcome)).toBe(false)
  })

  test('a held whole repository skips every read, and every check reports held, not evaluated', () => {
    const root = base({ held: ['.'] })
    lock(root, 'admin', 'journal', 'pillars', 'resources', '-', 'AGENTS.md')
    const result = run(root)
    // Only the declaration is opened: nothing else in the repository, the root itself included, is touched.
    expect(result.paths.filter((path) => path.startsWith(root) && path !== join(root, '.ki.toml'))).toEqual([])
    expect(result.writes).toEqual([])
    // RUBRIC-1 reads the host's publication evidence, not the repository.
    for (const [code, outcomes] of [...result.outcomes].filter(([code]) => code !== 'RUBRIC-1'))
      expect(
        outcomes.length > 0 && outcomes.every(isHeldOutcome),
        `${code} reports only held: ${outcomes.map(({ message }) => message).join('|')}`
      ).toBe(true)
  })

  test('a held Admin page leaves the zone checks held, and a held digest folder is never listed', () => {
    const root = base({ held: ['admin/governance', '-/_digests', 'AGENTS.md'] })
    lock(root, 'admin/governance', '-/_digests', 'AGENTS.md')
    const result = run(root)
    expect(touching(result, root, 'admin/governance', '-/_digests', 'AGENTS.md')).toEqual([])
    for (const code of ['ZONE-6', 'ZONE-9', 'MEM-2', 'ADMIN-2', 'ADMIN-3'])
      expect((result.outcomes.get(code) ?? []).some(isHeldOutcome), code).toBe(true)
    const messages = [...result.outcomes.values()]
      .flat()
      .map(({ message }) => message)
      .join('\n')
    expect(messages).not.toContain('No root CLAUDE.md or AGENTS.md')
    expect(messages).not.toContain('session-digest directory is absent')
  })

  test('without a declaration nothing is held, and the same paths are read', () => {
    const root = base()
    const result = run(root)
    expect(touching(result, root, 'admin/operations/activities').length).toBeGreaterThan(0)
    expect(touching(result, root, 'admin/governance/charter.md').length).toBeGreaterThan(0)
    expect([...result.outcomes.values()].flat().some(isHeldOutcome)).toBe(false)
    expect(result.outcomes.get('ACT-S-1')?.some(({ status }) => status === 'PASS')).toBe(true)
  })
})

describe('the held scope and its family wrapper', () => {
  test('a scope is whole when every scope is held, and otherwise names the entries it skips', () => {
    expect(heldScope([], ['admin'])).toEqual({ whole: false, entries: [] })
    expect(heldScope(['.'], ['admin'])).toEqual({ whole: true, entries: ['.'] })
    expect(heldScope(['admin/ops'], ['admin'])).toEqual({ whole: false, entries: ['admin/ops'] })
    expect(heldScope(['admin'], ['admin/ops'])).toEqual({ whole: true, entries: ['admin'] })
    expect(heldScope(['pillars/x'], ['admin'])).toEqual({ whole: false, entries: [] })
    expect(isHeld(['admin'], 'Admin/x')).toBe(true)
  })

  test('the wrapper adds held outcomes beside a partly held run and replaces a wholly held one', () => {
    const family = withHeldScope(
      {
        code: 'X',
        title: 'x',
        description: 'x',
        standard: 'x.md',
        selectContext: (root: { held: ReturnType<typeof heldScope> }) => root,
        items: [
          {
            code: 'X-1',
            title: 'x',
            description: 'x',
            sources: ['x.md'],
            mechanical: {
              level: 'WARN',
              remediation: { class: 'diagnostic', guidance: 'x' },
              audit: { phase: 'INSPECT', run: () => [{ status: 'PASS', message: 'clean' }] }
            }
          }
        ]
      },
      (context) => context.held
    )
    const run = (held: ReturnType<typeof heldScope>) => family.items[0]?.mechanical?.audit.run({ held })
    expect(run(heldScope([], ['a']))).toEqual([{ status: 'PASS', message: 'clean' }])
    expect(run(heldScope(['a/b'], ['a']))?.map(({ status }) => status)).toEqual(['PASS', 'INFO'])
    expect(run(heldScope(['a'], ['a']))?.map(({ status }) => status)).toEqual(['INFO'])
  })
})
