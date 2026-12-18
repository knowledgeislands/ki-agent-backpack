import { afterEach, describe, expect, spyOn, test } from 'bun:test'
import * as childProcess from 'node:child_process'
import * as fs from 'node:fs'
import { chmodSync, mkdirSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { tempDir } from '#temp-dir'
import type { AuditOutcome } from '../../shared/rubric.ts'
import definition from '../items/index.ts'
import {
  type AuthoringRubricContext,
  createAuthoringSession,
  declaredExclusions,
  EDITORCONFIG_DEFAULT,
  RUMDL_DEFAULT
} from './authoring.ts'

// Every path below is synthetic: the held names are made up for the fixtures and name no real territory.
const roots: string[] = []
const restores: (() => void)[] = []

afterEach(() => {
  for (const restore of restores.splice(0)) restore()
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true })
})

const write = (root: string, path: string, text: string): void => {
  mkdirSync(dirname(join(root, path)), { recursive: true })
  writeFileSync(join(root, path), text)
}

/** Front matter that MD-frontmatter flags, and a blank-line run that rumdl flags, in a note a check would read. */
const QUOTED = '---\nid: "plain"\n---\n\n# Note\n\n\n\ntext\n'

const fixture = (held: readonly string[], extra = ''): string => {
  const root = tempDir('ki-authoring-held-')
  roots.push(root)
  const declaration = held.length > 0 ? `held_paths = [${held.map((path) => JSON.stringify(path)).join(', ')}]\n` : ''
  write(root, '.ki.toml', `[skills.ki-repo]\n${declaration}${extra}`)
  write(root, '.editorconfig', EDITORCONFIG_DEFAULT)
  write(root, '.rumdl.toml', RUMDL_DEFAULT)
  write(root, 'vault/Odd Note.md', QUOTED)
  write(root, 'vault/sub/README.md', '# Held page\n')
  write(root, 'held-note.md', QUOTED)
  write(root, 'open/Quoted.md', QUOTED)
  write(root, 'open/sub/README.md', '# Open page\n')
  write(root, 'STORE.md', '# Store\n')
  write(root, '.githooks/pre-commit', '#!/bin/sh\n')
  write(root, 'package.json', '{}\n')
  childProcess.execFileSync('git', ['-C', root, 'init', '-q'])
  childProcess.execFileSync('git', ['-C', root, 'add', '.'])
  return root
}

/** Makes paths unreadable, so that opening one would fail the test twice over: the spy and the permission. */
const lock = (root: string, names: readonly string[]): void => {
  for (const name of names) chmodSync(join(root, name), 0o000)
  restores.push(() => {
    for (const name of names) {
      const path = join(root, name)
      if (fs.existsSync(path)) chmodSync(path, fs.statSync(path).isDirectory() ? 0o755 : 0o644)
    }
  })
}

type Run = {
  context: AuthoringRubricContext
  outcomes: Record<string, readonly AuditOutcome[]>
  touched: string[]
  spawned: string[]
  session: ReturnType<typeof createAuthoringSession>
}

/** Builds the session with every fs entry point and every child process recorded, then runs each mechanical audit. */
const run = (
  root: string,
  mode: 'audit' | 'conform' = 'audit',
  inspector?: Parameters<typeof createAuthoringSession>[1],
  configuration: Record<string, unknown> = {}
): Run => {
  const touched: string[] = []
  const spawned: string[] = []
  const names = ['readFileSync', 'readdirSync', 'existsSync', 'lstatSync', 'statSync', 'openSync'] as const
  const original = { ...fs }
  const spies = names.map((name) =>
    spyOn(fs, name).mockImplementation(((...args: unknown[]) => {
      touched.push(String(args[0]))
      return (original[name] as (...a: unknown[]) => unknown)(...args)
    }) as never)
  )
  const originalChild = { ...childProcess }
  const children = (['spawnSync', 'execFileSync'] as const).map((name) =>
    spyOn(childProcess, name).mockImplementation(((...args: unknown[]) => {
      spawned.push([args[0], ...(Array.isArray(args[1]) ? args[1] : [])].join(' '))
      return (originalChild[name] as (...a: unknown[]) => unknown)(...args)
    }) as never)
  )
  try {
    const session = createAuthoringSession({ mode, repository: root, userHome: root, configuration }, inspector)
    const context = session.subjects[1]?.context() as AuthoringRubricContext
    const outcomes: Record<string, readonly AuditOutcome[]> = {}
    for (const family of definition.families)
      for (const item of family.items)
        if (item.mechanical) outcomes[item.code] = item.mechanical.audit.run(family.selectContext(context) as never)
    return { context, outcomes, touched, spawned, session }
  } finally {
    for (const spy of [...spies, ...children]) spy.mockRestore()
  }
}

/** Runs each mechanical item's CONFORM over its family's context, as the host does before taking the proposal. */
const conformAll = (result: Run): void => {
  for (const family of definition.families)
    for (const item of family.items)
      (item.mechanical?.conform as { run: (context: unknown) => void } | undefined)?.run(
        family.selectContext(result.context as never)
      )
}

const under = (paths: readonly string[], root: string, name: string): string[] =>
  paths.filter((path) => path.toLowerCase().startsWith(join(root, name).toLowerCase()))

const statuses = (run: Run, code: string): string[] => (run.outcomes[code] ?? []).map(({ status }) => status)
const messages = (run: Run, code: string): string => (run.outcomes[code] ?? []).map(({ message }) => message).join('\n')
/** The subjects of the findings, not of the INFO outcomes that name held scope. */
const subjects = (run: Run, code: string): string[] =>
  (run.outcomes[code] ?? []).filter(({ status }) => status === 'VIOLATION').map(({ subject }) => subject ?? '')

describe('a held folder and a held single file', () => {
  const held = ['vault', 'held-note.md']

  test('are never opened, and each affected check reports held, not evaluated', () => {
    const root = fixture(held)
    lock(root, held)
    const result = run(root)
    for (const name of held) expect(under(result.touched, root, name)).toEqual([])
    expect(result.touched.some((path) => path.endsWith('.ki.toml'))).toBe(true)
    // What lies outside the hold is still read and still found.
    expect(subjects(result, 'MD-frontmatter')).toContain('open/Quoted.md')
    expect(subjects(result, 'PAGE-index')).toContain('open/sub/README.md')
    for (const code of ['MD-frontmatter', 'PAGE-index', 'FMT-type', 'FMT-record', 'MD-mech']) {
      expect(messages(result, code)).toContain('held, not evaluated')
      expect(statuses(result, code)).not.toContain('PASS')
      expect(statuses(result, code)).not.toContain('NOT_APPLICABLE')
    }
    expect(subjects(result, 'MD-frontmatter')).not.toContain('vault/Odd Note.md')
    expect(subjects(result, 'MD-frontmatter')).not.toContain('held-note.md')
    expect(subjects(result, 'PAGE-index')).not.toContain('vault/sub/README.md')
  })

  test('a held path is matched without regard to case, and Git is told to leave it out', () => {
    const root = fixture(['Vault', 'HELD-NOTE.md'])
    lock(root, held)
    const result = run(root)
    for (const name of held) expect(under(result.touched, root, name)).toEqual([])
    const listing = result.spawned.find((command) => command.includes('ls-files'))
    expect(listing).toContain(':(exclude,icase,literal)vault')
    expect(subjects(result, 'MD-frontmatter')).toEqual(expect.arrayContaining(['open/Quoted.md']))
  })

  test('rumdl is told to exclude them, beside the repository exclusions it replaces', () => {
    const root = fixture(held)
    lock(root, held)
    const result = run(root)
    const command = result.spawned.find((line) => line.includes('rumdl'))
    expect(command).toContain('vault')
    expect(command).toContain('held-note.md')
    // The template's own excludes are restated, since a command-line list replaces the configuration's.
    expect(command).toContain('node_modules')
    // rumdl, unable to open the held files, still reports what it found outside them.
    expect(result.context.markdown.audit.detail ?? '').not.toContain('vault')
    expect(result.context.markdown.audit.detail ?? '').not.toContain('held-note')
    expect(result.context.markdown.audit.detail ?? '').toContain('open/Quoted.md')
  })

  test('CONFORM proposes no write to them and runs rumdl with them excluded', () => {
    const root = fixture(held)
    lock(root, held)
    const result = run(root, 'conform')
    conformAll(result)
    const proposal = result.session.proposal()
    expect(proposal.writes.map(({ path }) => path)).toEqual(['open/Quoted.md'])
    expect(proposal.commands?.length).toBeGreaterThan(0)
    for (const command of proposal.commands ?? []) {
      expect(command.arguments).toContain('--exclude')
      expect(command.arguments.join(' ')).toContain('held-note.md,vault')
    }
  })

  test('without a declaration the same paths are read', () => {
    const root = fixture([])
    const result = run(root)
    expect(under(result.touched, root, 'vault').length).toBeGreaterThan(0)
    expect(under(result.touched, root, 'held-note.md').length).toBeGreaterThan(0)
    expect(subjects(result, 'MD-frontmatter')).toEqual(
      expect.arrayContaining(['vault/Odd Note.md', 'held-note.md', 'open/Quoted.md'])
    )
    expect(subjects(result, 'PAGE-index')).toContain('vault/sub/README.md')
    expect(messages(result, 'MD-frontmatter')).not.toContain('held, not evaluated')
    expect(statuses(result, 'FMT-type')).toEqual(['PASS'])
  })
})

describe('a held whole repository', () => {
  test('is read no further than its declaration, and every affected check reports held, not evaluated', () => {
    const root = fixture(['.'])
    const names = readdirSync(root).filter((name) => name !== '.ki.toml' && name !== '.git')
    lock(root, names)
    const result = run(root, 'conform')
    // The session also reads the skill's own standards, which are not the repository.
    expect(result.touched.filter((path) => path.startsWith(root) && !path.endsWith('.ki.toml'))).toEqual([])
    expect(result.spawned).toEqual([])
    const affected = (code: string): boolean =>
      code.startsWith('FMT') || ['PAGE-index', 'MD-mech', 'MD-frontmatter', 'MD-hook', 'OWN-1', 'OWN-2'].includes(code)
    expect(Object.keys(result.outcomes).filter(affected).length).toBeGreaterThan(8)
    for (const code of Object.keys(result.outcomes).filter(affected)) {
      expect({ code, statuses: statuses(result, code) }).toEqual({ code, statuses: ['INFO'] })
      expect(messages(result, code)).toContain('held, not evaluated')
    }
    conformAll(result)
    expect(result.session.proposal()).toEqual({ writes: [] })
  })

  test('the content of the repository is still there to be read when nothing is declared', () => {
    const root = fixture([])
    const result = run(root)
    expect(result.touched.length).toBeGreaterThan(5)
    expect(under(result.touched, root, 'open').length).toBeGreaterThan(0)
    expect(statuses(result, 'OWN-1')).toEqual(['PASS', 'PASS'])
  })
})

describe('a held configured path', () => {
  const configured = ['.rumdl.toml', '.editorconfig', 'STORE.md', '.githooks/pre-commit', 'package.json']

  test('is never opened by the owned-file, store, hook and rumdl checks, which report it held', () => {
    const root = fixture(configured)
    lock(root, configured)
    const result = run(root)
    for (const name of configured) expect(under(result.touched, root, name)).toEqual([])
    expect((result.outcomes['OWN-1'] ?? []).map(({ subject }) => subject)).toEqual(['.editorconfig', '.rumdl.toml'])
    expect(statuses(result, 'OWN-1')).toEqual(['INFO', 'INFO'])
    expect(messages(result, 'OWN-1')).toContain('held, not evaluated')
    expect(messages(result, 'MD-hook')).toContain('held, not evaluated')
    // rumdl would open the held .rumdl.toml itself, so it is not run at all.
    expect(result.spawned.filter((line) => line.startsWith('bunx'))).toEqual([])
    expect(result.context.markdown.audit.notRun).toContain('.rumdl.toml')
  })

  test('a held retired file is reported held and is never removed', () => {
    const root = fixture(['.prettierrc.json'])
    write(root, '.prettierrc.json', '{}\n')
    lock(root, ['.prettierrc.json'])
    const result = run(root, 'conform')
    expect(under(result.touched, root, '.prettierrc.json')).toEqual([])
    expect(messages(result, 'OWN-2')).toContain('.prettierrc.json is held, not evaluated')
    conformAll(result)
    expect(result.session.proposal().commands?.some((command) => command.program === 'rm')).toBe(false)
  })

  test('a declared Markdown exclusion is not verified through a held lock, generator or folder', () => {
    const root = fixture([])
    write(root, 'imports/feed/a.md', '# Feed\n')
    write(root, 'locks/feed-lock.json', JSON.stringify({ generator: 'tools/gen.ts', files: {} }))
    write(root, 'tools/gen.ts', 'export {}\n')
    const configuration = {
      rumdl_exclude: ['imports/feed'],
      rumdl_exclude_verifiers: { 'imports/feed': { lock: 'locks/feed-lock.json', check: 'verify' } }
    }

    // The lock is held: it is not opened, and cannot vouch for the folder.
    lock(root, ['locks'])
    const touched: string[] = []
    const spy = spyOn(fs, 'readFileSync')
    const original = { ...fs }
    spy.mockImplementation(((...args: unknown[]) => {
      touched.push(String(args[0]))
      return (original.readFileSync as (...a: unknown[]) => unknown)(...args)
    }) as never)
    try {
      const lockHeld = declaredExclusions(configuration, root, ['locks/feed-lock.json'])
      expect(lockHeld?.issues.map(({ issue }) => issue).join('\n')).toContain('is held, so it was not read')
      expect(under(touched, root, 'locks')).toEqual([])

      // The folder is held: it is not stat-ed or listed, and the entry is taken as declared.
      touched.length = 0
      const folderHeld = declaredExclusions(configuration, root, ['imports/feed'])
      expect(folderHeld?.issues).toEqual([])
      expect(folderHeld?.entries).toEqual(['imports/feed'])
      expect(under(touched, root, 'imports')).toEqual([])
    } finally {
      spy.mockRestore()
    }
    // Held nowhere, the same declaration is verified by reading the lock.
    const open = declaredExclusions(configuration, root, [])
    expect(open?.issues.length).toBeGreaterThan(0)
    expect(readFileSync(join(root, 'tools/gen.ts'), 'utf8')).toContain('export')
  })
})

describe('a hold that the rumdl exclude syntax cannot represent', () => {
  const rumdlRuns = (result: Run): string[] => result.spawned.filter((line) => /(^|\s)rumdl(\s|$)/u.test(line))

  for (const mode of ['audit', 'conform'] as const) {
    test(`a declared entry with a comma never leads to a rumdl run that opens it (${mode})`, () => {
      const root = fixture(['held,note.md'])
      write(root, 'held,note.md', QUOTED)
      lock(root, ['held,note.md'])
      const result = run(root, mode)
      conformAll(result)
      expect(rumdlRuns(result)).toEqual([])
      expect(result.context.markdown.audit.notRun).toContain('cannot represent')
      expect(messages(result, 'MD-mech')).toContain('held, not evaluated')
      expect(result.session.proposal().commands ?? []).toEqual([])
      expect(result.session.proposal().writes.map(({ path }) => path)).not.toContain('held,note.md')
    })

    test(`a name with a comma inside a held folder is excluded with the folder, never opened (${mode})`, () => {
      const root = fixture(['vault'])
      write(root, 'vault/held,note.md', QUOTED)
      lock(root, ['vault/held,note.md'])
      const result = run(root, mode)
      conformAll(result)
      expect(rumdlRuns(result).join('\n')).toContain('--exclude')
      expect(rumdlRuns(result).join('\n')).not.toContain('held,note')
      expect(under(result.touched, root, 'vault/held,note.md')).toEqual([])
    })
  }
})

describe('a configuration that rumdl discovers through a link into held scope', () => {
  const rumdlRuns = (result: Run): string[] => result.spawned.filter((line) => /(^|\s)rumdl(\s|$)/u.test(line))
  const aliased = (): string => {
    const root = fixture(['vault'])
    rmSync(join(root, '.rumdl.toml'))
    write(root, 'vault/rumdl.toml', 'not [valid toml\n')
    symlinkSync('vault', join(root, '.config'))
    lock(root, ['vault/rumdl.toml'])
    return root
  }

  for (const mode of ['audit', 'conform'] as const) {
    test(`withholds rumdl, and the held content is never printed (${mode})`, () => {
      const root = aliased()
      const result = run(root, mode)
      conformAll(result)
      expect(rumdlRuns(result)).toEqual([])
      expect(result.context.markdown.audit.notRun).toContain('resolves into a held path')
      expect(messages(result, 'MD-mech')).toContain('held, not evaluated')
      expect(messages(result, 'MD-mech')).not.toContain('valid toml')
      expect(result.session.proposal().commands ?? []).toEqual([])
    })
  }

  test('an unheld .config/rumdl.toml still lets rumdl run', () => {
    const root = fixture(['vault'])
    rmSync(join(root, '.rumdl.toml'))
    write(root, '.config/rumdl.toml', RUMDL_DEFAULT)
    const result = run(root)
    expect(rumdlRuns(result).length).toBeGreaterThan(0)
    expect(result.context.markdown.audit.notRun).toBeUndefined()
  })
})

describe('ki-authoring names no private territory', () => {
  // Assembled from parts, so that this file does not itself name what it looks for.
  const PRIVATE_NAMES = [
    new RegExp(`\\b${['t', 'n'].join('')}-(?:principal|agent-backpack)\\b`, 'u'),
    new RegExp(['UNPARK', 'TN'].join('-'), 'u'),
    new RegExp(`${['PARKED', ''].join('_')}(?:TERRITORY|REPOSITORY)`, 'u'),
    new RegExp(`\\b${['par', 'ked'].join('')}(?:Path|Repository|Outcomes)\\b`, 'u'),
    new RegExp(`\\b${['True', 'North'].join(' ')}\\b`, 'u')
  ]
  test('no file of the skill carries one', () => {
    const skill = join(import.meta.dir, '../../..')
    const walk = (dir: string): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
        entry.name === 'node_modules'
          ? []
          : entry.isDirectory()
            ? walk(join(dir, entry.name))
            : /\.(?:ts|md|json|toml)$/u.test(entry.name) && join(dir, entry.name) !== import.meta.path
              ? [join(dir, entry.name)]
              : []
      )
    for (const file of walk(skill)) {
      const text = readFileSync(file, 'utf8')
      for (const name of PRIVATE_NAMES) expect({ file, found: name.test(text) }).toEqual({ file, found: false })
    }
  })
})
