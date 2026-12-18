import { afterEach, describe, expect, spyOn, test } from 'bun:test'
import * as childProcess from 'node:child_process'
import * as fs from 'node:fs'
import { chmodSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { tempDir } from '#temp-dir'
import type { AuditOutcome } from '../../shared/rubric.ts'
import catalogue from '../items/index.ts'
import { heldWhole, idHeld, packagePath, relevantHeld } from './held.ts'
import { removedOpenOutcomes } from './set-aside.ts'
import { workLayout } from './work-package-layout.ts'

// Every path below is synthetic. A held package is made unreadable (chmod 000) and every fs and subprocess entry point
// that could reach a path is spied on, so a held path that is touched shows both ways: as a recorded call and as an
// error. The unheld `work/ki` package carries real defects as the positive control: the checks do run elsewhere.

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

const write = (root: string, path: string, text: string): void => {
  mkdirSync(dirname(join(root, path)), { recursive: true })
  writeFileSync(join(root, path), text)
}

const ENTRY = (id: string, extra = ''): string =>
  `---\nki-id: ${id}\nki-level: regular\nki-since: 2026-01-01T00:00:00Z\nki-created-at: 2026-01-01T00:00:00Z\n${extra}---\n# ${id}\n\n## Now\n\nWorking.\n`
const BAD_CHANGE = `---\nki-status: parked\n---\n# Bad\n\n## Open\n\n- [parked] a question\n\n**Do:** someone\n\n${'word '.repeat(2000)}\n`
const OPEN_CHANGE = (title: string): string => `---\nki-status: draft\n---\n# ${title}\n\nBody.\n`

const git = (root: string, args: readonly string[], date?: string): void => {
  childProcess.execFileSync('git', ['-C', root, '-c', 'user.name=T', '-c', 'user.email=t@example.test', ...args], {
    stdio: 'ignore',
    env: { ...process.env, ...(date ? { GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date } : {}) }
  })
}

type Layout = { held: readonly string[]; history?: boolean }

/** A store with a held `work/tn` of bad files and an unheld `work/ki` package with real defects. */
const store = ({ held, history = false }: Layout): string => {
  const root = tempDir('ki-work-package-held-')
  roots.push(root)
  const declared = held.length ? `held_paths = [${held.map((path) => `"${path}"`).join(', ')}]\n` : ''
  write(root, '.ki.toml', `[skills.ki-repo]\n${declared}\n[skills.ki-work-package]\n`)
  write(root, 'work/ki/ki.apex/_index.md', ENTRY('ki.apex'))
  write(root, 'work/ki/ki.apex/stray-notes.txt', 'stray\n')
  write(root, 'work/ki/ki.apex/01-open.change.md', BAD_CHANGE)
  write(root, 'work/tn/tn.apex/_index.md', ENTRY('tn.apex'))
  write(root, 'work/tn/tn.apex/held-stray.txt', 'stray\n')
  write(root, 'work/tn/tn.apex/01-held.change.md', BAD_CHANGE)
  write(root, 'work/tn/tn.apex/done/02-landed.md', 'landed\n')
  if (history) {
    write(root, 'work/ki/ki.apex/02-gone.change.md', OPEN_CHANGE('Gone visible'))
    write(root, 'work/tn/tn.apex/02-gone.change.md', OPEN_CHANGE('Gone held'))
    childProcess.execFileSync('git', ['-C', root, 'init', '-q'], { stdio: 'ignore' })
    git(root, ['add', '-A'])
    git(root, ['commit', '-q', '-m', 'add'], '2026-12-10T10:00:00Z')
    git(root, ['rm', '-q', 'work/ki/ki.apex/02-gone.change.md', 'work/tn/tn.apex/02-gone.change.md'])
    git(root, ['commit', '-q', '-m', 'remove'], '2026-12-12T10:00:00Z')
  }
  return root
}

type Run = {
  outcomes: Map<string, readonly AuditOutcome[]>
  paths: readonly string[]
  subprocesses: readonly string[]
}

const FS_SPIED = [
  'readFileSync',
  'readdirSync',
  'existsSync',
  'lstatSync',
  'statSync',
  'accessSync',
  'realpathSync',
  'openSync'
] as const
const PROCESS_SPIED = ['execFileSync', 'execSync', 'spawnSync', 'spawn', 'execFile', 'exec'] as const

type SessionLike = { subjects: readonly { families: readonly string[]; context: () => unknown }[] }

/** Runs the real catalogue, guards included, over a repository, recording every path and subprocess it reaches. */
const run = (root: string): Run => {
  const paths: string[] = []
  const subprocesses: string[] = []
  const original = { ...fs }
  const originalProcess = { ...childProcess }
  const spies = [
    ...FS_SPIED.map((name) =>
      spyOn(fs, name).mockImplementation(((...args: unknown[]) => {
        paths.push(String(args[0]))
        return (original[name] as (...a: unknown[]) => unknown)(...args)
      }) as never)
    ),
    ...PROCESS_SPIED.map((name) =>
      spyOn(childProcess, name).mockImplementation(((...args: unknown[]) => {
        subprocesses.push(JSON.stringify(args))
        return (originalProcess[name] as (...a: unknown[]) => unknown)(...args)
      }) as never)
    )
  ]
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
  }
  return { outcomes, paths, subprocesses }
}

const lock = (root: string, ...paths: string[]): void => {
  for (const path of paths) chmodSync(join(root, path), 0o000)
}

const touching = (result: Run, root: string, ...held: string[]): string[] =>
  result.paths.filter((path) =>
    held.some((name) => path === join(root, name) || path.startsWith(`${join(root, name)}/`))
  )

const isHeldOutcome = ({ status, message }: AuditOutcome): boolean =>
  status === 'INFO' && message.includes('held, not evaluated')

/** Every mechanical item of the touched families, by its code. */
const MECHANICAL = (): string[] =>
  catalogue.families
    .filter(({ code }) => ['STRUCTURE', 'RECORD', 'LIFECYCLE', 'FOLDER', 'BOUNDARY'].includes(code))
    .flatMap(({ items }) =>
      items.filter((item) => (item as { mechanical?: unknown }).mechanical).map(({ code }) => code)
    )

const messages = (result: Run, code: string): string[] =>
  (result.outcomes.get(code) ?? []).map(({ message }) => message)
const everything = (result: Run): string[] =>
  [...result.outcomes.values()].flatMap((list) => list.map((o) => o.message))
const subjectsOf = (result: Run): string[] =>
  [...result.outcomes.values()].flatMap((list) => list.map((o) => o.subject ?? ''))

describe('held paths in ki-work-package are never opened', () => {
  test('a held territory is never listed or opened, every family reports it held, and unheld work is still checked', () => {
    const root = store({ held: ['work/tn'] })
    lock(root, 'work/tn')
    const result = run(root)
    expect(touching(result, root, 'work/tn')).toEqual([])
    // Positive control: the unheld package's defects are found.
    expect(messages(result, 'FOLDER-1').join('|')).toContain('stray-notes.txt')
    expect(messages(result, 'FOLDER-3').length + messages(result, 'FOLDER-4').length).toBeGreaterThan(0)
    // Nothing from the held package is reported, and each mechanical item reports it held, not evaluated.
    for (const text of everything(result)) expect(text).not.toContain('held-stray')
    expect(
      subjectsOf(result).filter((subject) => subject.startsWith('work/tn') && !subject.endsWith('work/tn'))
    ).toEqual([])
    for (const code of MECHANICAL()) {
      const outcomes = result.outcomes.get(code) ?? []
      expect(outcomes.some(isHeldOutcome), `${code} reports held`).toBe(true)
      expect(
        outcomes.every(({ status }) => status === 'INFO' || status === 'VIOLATION'),
        `${code} neither passes nor stands down`
      ).toBe(true)
    }
  })

  test('an exact held file holds its whole package, and a reference to that package is not read as missing', () => {
    const root = store({ held: ['work/tn/tn.apex/01-held.change.md'] })
    lock(root, 'work/tn/tn.apex/01-held.change.md')
    const result = run(root)
    expect(touching(result, root, 'work/tn/tn.apex/01-held.change.md')).toEqual([])
    // The package holding it is not read as a tree, so its siblings in the folder are not opened either.
    expect(touching(result, root, 'work/tn/tn.apex')).toEqual([])
    for (const text of everything(result)) expect(text).not.toContain('held-stray')
    expect(messages(result, 'FOLDER-1').join('|')).toContain('stray-notes.txt')
    expect(messages(result, 'FOLDER-1').some((text) => text.includes('held, not evaluated'))).toBe(true)
  })

  test('a parent that is held is not read as missing, though the same parent missing is', () => {
    const build = (held: readonly string[], withParent: boolean): string => {
      const root = tempDir('ki-work-package-held-parent-')
      roots.push(root)
      const declared = held.length ? `held_paths = [${held.map((path) => `"${path}"`).join(', ')}]\n` : ''
      write(root, '.ki.toml', `[skills.ki-repo]\n${declared}\n[skills.ki-work-package]\n`)
      write(root, 'work/ki/ki.apex/_index.md', ENTRY('ki.apex'))
      write(root, 'work/ki/ki.a/_index.md', ENTRY('ki.a', 'ki-parent: ki.b\n'))
      if (withParent) {
        write(root, 'work/ki/ki.b/_index.md', ENTRY('ki.b'))
        write(root, 'work/ki/ki.b/held-note.md', 'held\n')
      }
      return root
    }
    const unresolved = (root: string): boolean =>
      messages(run(root), 'RECORD-2').some((text) => text.includes('parent does not resolve'))
    expect(unresolved(build([], false))).toBe(true)
    const root = build(['work/ki/ki.b/held-note.md'], true)
    lock(root, 'work/ki/ki.b/held-note.md')
    const held = run(root)
    expect(touching(held, root, 'work/ki/ki.b')).toEqual([])
    expect(messages(held, 'RECORD-2').some((text) => text.includes('parent does not resolve'))).toBe(false)
  })

  test('a wholly held repository reports held, not evaluated, and touches nothing', () => {
    const root = store({ held: ['.'], history: true })
    lock(root, 'work')
    const result = run(root)
    expect(touching(result, root, 'work')).toEqual([])
    expect(result.subprocesses).toEqual([])
    expect(result.paths.filter((path) => path.includes('.git'))).toEqual([])
    for (const code of MECHANICAL()) {
      const outcomes = result.outcomes.get(code) ?? []
      expect(outcomes.length).toBeGreaterThan(0)
      expect(outcomes.every(isHeldOutcome), `${code} reports only held`).toBe(true)
    }
  })

  test('a held work folder is decided before the folder is stat-ed, and Git history is not asked for', () => {
    const root = store({ held: ['work'], history: true })
    lock(root, 'work')
    const result = run(root)
    expect(touching(result, root, 'work')).toEqual([])
    expect(result.subprocesses.filter((call) => call.includes('log'))).toEqual([])
  })

  test('without a declaration nothing is held and the same package is read', () => {
    const root = store({ held: [] })
    const result = run(root)
    expect(touching(result, root, 'work/tn').length).toBeGreaterThan(0)
    expect(messages(result, 'FOLDER-1').join('|')).toContain('held-stray.txt')
    for (const code of MECHANICAL())
      expect((result.outcomes.get(code) ?? []).filter(isHeldOutcome).map(({ message }) => message)).toEqual([])
  })

  test('a removed-open change check excludes held paths from Git itself and reads no held blob', () => {
    const root = store({ held: ['work/tn'], history: true })
    lock(root, 'work/tn')
    const result = run(root)
    const calls = result.subprocesses
    expect(calls.some((call) => call.includes('"log"'))).toBe(true)
    // The held path reaches Git only as an exclude pathspec, never as a path, a revision or an object name.
    for (const call of calls.filter((entry) => entry.includes('work/tn'))) {
      expect(call).toContain(':(exclude,icase,literal)work/tn')
      expect(call.replace(':(exclude,icase,literal)work/tn', '')).not.toContain('work/tn')
    }
    expect(calls.filter((call) => call.includes('cat-file') && call.includes('tn.apex'))).toEqual([])
    // Positive control: the unheld removal is still found, and the held one is neither found nor named.
    const aside = result.outcomes.get('FOLDER-11') ?? result.outcomes.get('FOLDER-6') ?? []
    const all = [...result.outcomes.values()].flat()
    expect(all.some((o) => o.status === 'VIOLATION' && o.subject === 'work/ki/ki.apex/02-gone.change.md')).toBe(true)
    expect(all.some((o) => (o.subject ?? '').includes('work/tn') && o.status === 'VIOLATION')).toBe(false)
    expect(aside).toBeDefined()
  })

  test('a removed-open check filters held paths again from Git output', () => {
    const root = store({ held: ['work/tn/tn.apex/02-gone.change.md'], history: true })
    const outcomes = removedOpenOutcomes(root, ['work/tn/tn.apex/02-gone.change.md'])
    expect(outcomes.map(({ subject }) => subject)).toEqual(['work/ki/ki.apex/02-gone.change.md'])
  })
})

describe('held helpers', () => {
  test('relevantHeld keeps the entries the readers touch, and idHeld reads an id as its folder', () => {
    expect(relevantHeld(['work/tn', 'roster/territories/tn', 'docs'])).toEqual(['work/tn'])
    expect(relevantHeld(['.'])).toEqual(['.'])
    expect(packagePath('tn.apex+sub')).toBe('work/tn/tn.apex/sub')
    expect(idHeld(['work/tn'], 'tn.apex')).toBe(true)
    expect(idHeld(['work/tn/tn.apex/x.md'], 'tn.apex')).toBe(true)
    expect(idHeld(['work/tn'], 'ki.apex')).toBe(false)
    expect(heldWhole(['work/tn/tn.apex/x.md'], 'work/tn')).toBe(true)
    expect(heldWhole([], 'work/tn')).toBe(false)
  })

  test('workLayout leaves a held territory out of the listing, and an emptied territory is not reported empty', () => {
    const root = store({ held: ['work/tn/tn.apex'] })
    const layout = workLayout(root, ['work/tn/tn.apex'])
    expect(layout?.packages.map(({ expectedId }) => expectedId)).toEqual(['ki.apex'])
    expect(layout?.violations).toEqual([])
    expect(workLayout(root, ['work'])).toEqual({ packages: [], violations: [], skipped: [] })
  })
})
