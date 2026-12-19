import { afterEach, expect, test } from 'bun:test'
import { execFileSync } from 'node:child_process'
import { mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { tempDir } from '#temp-dir'
import type { AuditOutcome, RubricFamily } from '../../shared/rubric.ts'
import { digest } from '../contexts/consumer.ts'
import { createPackagesSession, type PackagesContext, placeSyncParagraph } from '../contexts/packages.ts'
import catalogue from './index.ts'

// The registry is read from the test's own estate, never the machine's.
delete process.env.KI_STATE_HOME
delete process.env.XDG_STATE_HOME

const temporaryDirectories: string[] = []
afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) rmSync(directory, { recursive: true, force: true })
})

const PARAGRAPH =
  '`packages/demo/` is a vendored copy of `packages-demo` at the release in `demo-lock.json`. Never edit it here. Change it upstream first, then re-vendor with `bun run self:demo:sync`. `self:demo:verify` fails the build on any local edit; `self:demo:drift` shows what upstream has changed since, to accept with `sync` or reject with `defer`.'

const VENDORED: Record<string, string> = {
  'package.json': '{"name":"demo","version":"1.0.0"}\n',
  'tooling/lock.js': 'export const LOCK_FILE = "demo-lock.json"\n',
  'tooling/demo.js': '// The vendoring tools: verify, drift, sync and defer.\nexport const verify = () => 0\n',
  'styles/header.css':
    '.demo-header {\n  color: var(--demo-ink);\n  padding: 0.5rem 1rem;\n  margin: 0;\n  border-bottom: 1px solid var(--demo-rule);\n  background: var(--demo-paper);\n}\n'
}

const write = (path: string, content: string) => {
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, content)
}

const daysAgo = (days: number): string => new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10)

const git = (cwd: string, args: string[], date?: string) =>
  execFileSync('git', ['-C', cwd, '-c', 'user.name=Test', '-c', 'user.email=test@example.invalid', ...args], {
    env: {
      ...process.env,
      ...(date ? { GIT_COMMITTER_DATE: `${date}T12:00:00Z`, GIT_AUTHOR_DATE: `${date}T12:00:00Z` } : {})
    },
    stdio: ['ignore', 'pipe', 'ignore']
  })
    .toString()
    .trim()

/** A package checkout at `<estate>/ki/packages-demo` with one tag per release, each dated `days` ago. */
const checkout = (estate: string, releases: readonly (readonly [string, number])[]): string => {
  const path = join(estate, 'ki', 'packages-demo')
  for (const [file, content] of Object.entries(VENDORED)) write(join(path, 'packages', 'demo', file), content)
  write(join(path, 'AGENTS.md'), `# Working here\n\n## The sync rule\n\n> ${PARAGRAPH}\n`)
  git(path, ['init', '-q', '-b', 'main'])
  for (const [version, days] of releases) {
    write(join(path, 'CHANGELOG.md'), `# Changelog\n\n## ${version}\n`)
    git(path, ['add', '-A'])
    git(path, ['commit', '-q', '-m', `release ${version}`], daysAgo(days))
    git(path, ['tag', `v${version}`])
  }
  return path
}

type ConsumerOptions = {
  release?: string
  revision?: string
  deferred?: readonly { version: string; reason: string }[]
  agents?: string
  test?: string
  turbo?: Record<string, unknown> | null
  name?: string
}

/** A consumer at `<estate>/<territory>/<name>` holding a whole, locked copy of `packages/demo/`. */
const consumer = (estate: string, options: ConsumerOptions = {}): string => {
  const root = join(estate, 'site', options.name ?? 'apps-site')
  for (const [file, content] of Object.entries(VENDORED)) write(join(root, 'packages', 'demo', file), content)
  const files = Object.fromEntries(Object.entries(VENDORED).map(([file, content]) => [file, digest(content)]))
  write(
    join(root, 'demo-lock.json'),
    `${JSON.stringify(
      {
        version: 1,
        source: '../packages-demo',
        release: options.release ?? '1.0.0',
        revision: options.revision ?? '0000000000000000000000000000000000000000',
        vendored: daysAgo(1),
        files,
        deferred: options.deferred ?? []
      },
      null,
      2
    )}\n`
  )
  write(join(root, 'AGENTS.md'), options.agents ?? `# Working here\n\n## The sync rule\n\n> ${PARAGRAPH}\n`)
  write(
    join(root, 'package.json'),
    `${JSON.stringify(
      {
        name: 'site',
        scripts: {
          'self:demo:verify': 'bun packages/demo/tooling/demo.js verify',
          ...(options.test === undefined
            ? { test: 'bun run self:demo:verify && turbo run test' }
            : options.test
              ? { test: options.test }
              : {})
        }
      },
      null,
      2
    )}\n`
  )
  if (options.turbo !== null)
    write(
      join(root, 'turbo.json'),
      `${JSON.stringify(options.turbo ?? { globalDependencies: ['demo-lock.json'] }, null, 2)}\n`
    )
  return root
}

const estate = (): string => {
  const path = tempDir('ki-repo-packages-estate-')
  temporaryDirectories.push(path)
  return path
}

/** The estate's local registry, listing every `<territory>/<repository>` folder, as `ki` registers checkouts. */
const register = (estate: string, skip: readonly string[] = []) => {
  const entries = readdirSync(estate)
    .filter((territory) => !territory.startsWith('.') && statSync(join(estate, territory)).isDirectory())
    .flatMap((territory) =>
      readdirSync(join(estate, territory)).map((name) => ({ name, path: join(estate, territory, name) }))
    )
    .filter(({ name, path }) => statSync(path).isDirectory() && !skip.includes(name))
  write(
    join(estate, '.local', 'state', 'ki', 'registry.toml'),
    entries
      .map(({ name, path }) => `[repositories.${JSON.stringify(name)}]\npath = ${JSON.stringify(path)}\n`)
      .join('\n')
  )
}

const run = (repository: string, mode: 'audit' | 'conform' = 'audit', registry: 'all' | 'consumers' = 'all') => {
  const home = join(repository, '..', '..')
  register(home, registry === 'all' ? [] : ['packages-demo'])
  const session = createPackagesSession({
    mode,
    repository,
    userHome: home,
    configuration: {},
    packageScriptClaims: []
  })
  const context = session.subjects[0]?.context() as PackagesContext
  const families = catalogue.families as readonly RubricFamily<PackagesContext, PackagesContext>[]
  const outcomes = new Map<string, readonly AuditOutcome[]>()
  for (const family of families)
    for (const item of family.items)
      if (item.mechanical) outcomes.set(item.code, item.mechanical.audit.run(family.selectContext(context)))
  const conform = () => {
    for (const family of families)
      for (const item of family.items)
        if (item.mechanical && 'conform' in item.mechanical && item.mechanical.conform)
          item.mechanical.conform.run(family.selectContext(context))
    return session.proposal()
  }
  return {
    context,
    session,
    conform,
    outcomes: (code: string) => outcomes.get(code) ?? [],
    statuses: (code: string) => outcomes.get(code)?.map((outcome) => outcome.status)
  }
}

const MECHANICAL = ['CONSUMER-1', 'CONSUMER-2', 'CONSUMER-3', 'CONSUMER-4', 'CONSUMER-5', 'CONSUMER-6'] as const

test('a conforming consumer passes every consumer criterion, takes no package-repository criterion and proposes nothing', () => {
  const place = estate()
  const source = checkout(place, [['1.0.0', 30]])
  const root = consumer(place, { revision: git(source, ['rev-parse', 'HEAD']) })
  const { statuses, session, conform, context } = run(root)
  for (const code of MECHANICAL) expect(statuses(code)).toEqual(['PASS'])
  expect(context.consumed[0]?.canonical?.from).toContain("the package's AGENTS.md")
  expect(session.subjects.map((subject) => subject.families)).toEqual([['CONSUMER'], ['RUBRIC']])
  expect(conform().writes).toEqual([])
})

test('a repository with no lock beside a vendored folder takes no consumer subject', () => {
  const place = estate()
  const root = join(place, 'site', 'plain')
  write(join(root, 'demo-lock.json'), '{}\n')
  const { statuses, session } = run(root)
  expect(statuses('CONSUMER-1')).toEqual(['NOT_APPLICABLE'])
  expect(session.subjects.map((subject) => subject.families)).toEqual([['CONFIG', 'PKG'], ['RUBRIC']])
})

test('a missing paragraph, verify and turbo entry fail, and conform fixes exactly those three', () => {
  const place = estate()
  const source = checkout(place, [['1.0.0', 30]])
  const root = consumer(place, {
    revision: git(source, ['rev-parse', 'HEAD']),
    agents: '# Working here\n\nSee the README.\n',
    test: 'turbo run test',
    turbo: { globalDependencies: ['tsconfig.json'] }
  })
  const { statuses, conform } = run(root)
  expect(statuses('CONSUMER-1')).toEqual(['VIOLATION'])
  expect(statuses('CONSUMER-2')).toEqual(['VIOLATION'])
  expect(statuses('CONSUMER-3')).toEqual(['VIOLATION'])
  const { writes } = conform()
  expect(writes.map((entry) => entry.path).sort()).toEqual(['AGENTS.md', 'package.json', 'turbo.json'])
  for (const entry of writes) writeFileSync(join(root, entry.path), entry.content)
  expect(JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).scripts.test).toBe(
    'bun run self:demo:verify && turbo run test'
  )
  expect(JSON.parse(readFileSync(join(root, 'turbo.json'), 'utf8')).globalDependencies).toEqual([
    'tsconfig.json',
    'demo-lock.json'
  ])
  expect(readFileSync(join(root, 'AGENTS.md'), 'utf8')).toContain(`## Vendored packages\n\n> ${PARAGRAPH}\n`)
  const again = run(root)
  for (const code of MECHANICAL) expect(again.statuses(code)).toEqual(['PASS'])
  expect(again.conform().writes).toEqual([])
})

test('conform adds a missing verify script from the vendored tool and replaces an older paragraph in place', () => {
  const place = estate()
  const source = checkout(place, [['1.0.0', 30]])
  const root = consumer(place, {
    revision: git(source, ['rev-parse', 'HEAD']),
    agents: '# Working here\n\n`packages/demo/` is vendored; verify, drift, sync or defer it.\n\n## More\n',
    test: ''
  })
  const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
  delete manifest.scripts['self:demo:verify']
  writeFileSync(join(root, 'package.json'), JSON.stringify(manifest))
  const { statuses, conform } = run(root)
  expect(statuses('CONSUMER-1')).toEqual(['VIOLATION'])
  expect(statuses('CONSUMER-2')).toEqual(['VIOLATION'])
  const writes = new Map(conform().writes.map((entry) => [entry.path, entry.content]))
  expect(JSON.parse(writes.get('package.json') ?? '{}').scripts).toEqual({
    'self:demo:verify': 'bun packages/demo/tooling/demo.js verify',
    test: 'bun run self:demo:verify'
  })
  expect(writes.get('AGENTS.md')).toBe(`# Working here\n\n> ${PARAGRAPH}\n\n## More\n`)
})

test('the paragraph is read offline from the vendored README, and only its structure is checked when neither source reads', () => {
  const place = estate()
  const root = consumer(place, { agents: '# Working here\n\nNothing here.\n' })
  expect(run(root).statuses('CONSUMER-1')).toEqual(['VIOLATION'])
  write(join(root, 'packages', 'demo', 'README.md'), `# Demo\n\n> ${PARAGRAPH}\n`)
  const offline = run(root)
  expect(offline.context.consumed[0]?.canonical?.from).toBe('packages/demo/README.md')
  expect(offline.statuses('CONSUMER-1')).toEqual(['VIOLATION'])
  const structural = consumer(estate(), {
    agents: '# Working here\n\n`packages/demo/` is vendored: run verify, drift, sync or defer.\n'
  })
  expect(run(structural).statuses('CONSUMER-1')).toEqual(['PASS'])
})

test('a verify reached through a script the test runs passes, and a turbo glob or task input covers the lock', () => {
  const place = estate()
  const root = consumer(place, { test: 'bun run self:checks', turbo: { globalDependencies: ['*-lock.json'] } })
  const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
  manifest.scripts['self:checks'] = 'bun run self:demo:verify'
  writeFileSync(join(root, 'package.json'), JSON.stringify(manifest))
  expect(run(root).statuses('CONSUMER-2')).toEqual(['PASS'])
  expect(run(root).statuses('CONSUMER-3')).toEqual(['PASS'])
  writeFileSync(
    join(root, 'turbo.json'),
    JSON.stringify({ tasks: { build: { inputs: ['$TURBO_ROOT$/demo-lock.json'] } } })
  )
  expect(run(root).statuses('CONSUMER-3')).toEqual(['PASS'])
  rmSync(join(root, 'turbo.json'))
  expect(run(root).statuses('CONSUMER-3')).toEqual(['NOT_APPLICABLE'])
})

test('an edited, missing or extra vendored file fails the lock check', () => {
  const root = consumer(estate())
  writeFileSync(join(root, 'packages', 'demo', 'styles', 'header.css'), '.demo-header { color: red; }\n')
  writeFileSync(join(root, 'packages', 'demo', 'extra.js'), 'export {}\n')
  rmSync(join(root, 'packages', 'demo', 'tooling', 'lock.js'))
  const [outcome] = run(root).outcomes('CONSUMER-4')
  expect(outcome?.status).toBe('VIOLATION')
  expect(outcome?.message).toContain('3 files')
  writeFileSync(join(root, 'demo-lock.json'), '{"files":{"a":"b"}}')
  expect(run(root).outcomes('CONSUMER-4')[0]?.message).toContain('not a SHA-256 hash')
})

test('a copy of a vendored file outside its folder fails, and a small or data file does not', () => {
  const root = consumer(estate())
  write(join(root, 'apps', 'site', 'header.css'), VENDORED['styles/header.css'] ?? '')
  write(join(root, 'apps', 'site', 'package.json'), VENDORED['package.json'] ?? '')
  const outcomes = run(root).outcomes('CONSUMER-5')
  expect(outcomes).toEqual([
    {
      status: 'VIOLATION',
      message: 'apps/site/header.css is a copy of packages/demo/styles/header.css.',
      subject: 'apps/site/header.css'
    }
  ])
})

test('the release window passes within three releases or 14 days, and fails outside it with no deferral', () => {
  const place = estate()
  checkout(place, [
    ['1.0.0', 60],
    ['1.1.0', 40],
    ['1.2.0', 35],
    ['1.3.0', 30],
    ['1.4.0', 25],
    ['1.5.0', 20]
  ])
  const outside = run(consumer(place, { release: '1.0.0' })).outcomes('CONSUMER-6')
  expect(outside[0]?.status).toBe('VIOLATION')
  expect(outside[0]?.level).toBeUndefined()
  expect(outside[0]?.message).toContain('5 releases behind 1.5.0')
  expect(run(consumer(place, { release: '1.2.0', name: 'b' })).statuses('CONSUMER-6')).toEqual(['PASS'])
  expect(run(consumer(place, { release: '1.5.0', name: 'c' })).statuses('CONSUMER-6')).toEqual(['PASS'])
})

test('five releases behind but the oldest untaken release under 14 days old is within the window', () => {
  const place = estate()
  checkout(place, [
    ['1.0.0', 60],
    ['1.1.0', 10],
    ['1.2.0', 8],
    ['1.3.0', 6],
    ['1.4.0', 4],
    ['1.5.0', 2]
  ])
  expect(run(consumer(place, { release: '1.0.0' })).outcomes('CONSUMER-6')[0]?.message).toContain('within the window')
})

test('a deferral on record keeps a consumer in order until more than two releases follow it, then warns', () => {
  const place = estate()
  checkout(place, [
    ['1.0.0', 90],
    ['1.1.0', 80],
    ['1.2.0', 70],
    ['1.3.0', 60],
    ['1.4.0', 50],
    ['1.5.0', 40],
    ['1.6.0', 30]
  ])
  const deferred = run(
    consumer(place, { release: '1.0.0', deferred: [{ version: '1.5.0', reason: 'waiting on the Header' }] })
  ).outcomes('CONSUMER-6')
  expect(deferred[0]?.status).toBe('PASS')
  expect(deferred[0]?.message).toContain('waiting on the Header')
  const stale = run(
    consumer(place, { release: '1.0.0', deferred: [{ version: '1.2.0', reason: 'later' }], name: 'b' })
  ).outcomes('CONSUMER-6')
  expect(stale[0]).toMatchObject({ status: 'VIOLATION', level: 'WARN' })
  const reasonless = run(
    consumer(place, { release: '1.0.0', deferred: [{ version: '1.6.0', reason: '' }], name: 'c' })
  ).outcomes('CONSUMER-6')
  expect(reasonless[0]).toMatchObject({ status: 'VIOLATION' })
  expect(reasonless[0]?.level).toBeUndefined()
})

test('an absent package checkout warns that the release cannot be read', () => {
  const [outcome] = run(consumer(estate())).outcomes('CONSUMER-6')
  expect(outcome).toMatchObject({ status: 'VIOLATION', level: 'WARN' })
  expect(outcome?.message).toContain('checkout is not found')
})

test('the judgment counts report shared files, rules on the package classes and roll-forwards, and never fail', () => {
  const place = estate()
  const root = consumer(place)
  const sibling = consumer(place, { name: 'apps-other' })
  const lightbox = `export const lightbox = (image) => {\n  const dialog = document.createElement('dialog')\n  dialog.append(image.cloneNode())\n  return dialog\n}\n`
  write(join(root, 'apps', 'site', 'lightbox.js'), lightbox)
  write(join(sibling, 'src', 'lightbox.js'), lightbox)
  write(
    join(root, 'apps', 'site', 'nav.css'),
    `/* .demo-ignored { } */\n.demo-header__brand { gap: 1rem !important; }\n.site a, .demo-header { color: red; }\n:root { --demo-ink: navy; }\n`
  )
  git(root, ['init', '-q', '-b', 'main'])
  git(root, ['add', '-A'])
  git(root, ['commit', '-q', '-m', 'vendor demo'], daysAgo(5))
  const lock = readFileSync(join(root, 'demo-lock.json'), 'utf8')
  writeFileSync(join(root, 'demo-lock.json'), lock.replace('"release": "1.0.0"', '"release": "1.1.0"'))
  git(root, ['commit', '-q', '-am', 'sync demo'], daysAgo(2))
  const { outcomes } = run(root)
  const [shared] = outcomes('CONSUMER-J1')
  expect(shared?.status).toBe('INFO')
  expect(shared?.message).toContain(
    '1 file shared byte for byte with another of 1 consumer of demo: apps/site/lightbox.js (site/apps-other)'
  )
  expect(outcomes('CONSUMER-J2')).toEqual([
    {
      status: 'INFO',
      message:
        '2 rules on .demo- classes in 1 stylesheet (apps/site/nav.css 2); 1 --demo-* declaration; 1 !important flag in those stylesheets.'
    }
  ])
  const [parity] = outcomes('CONSUMER-J3')
  expect(parity?.status).toBe('INFO')
  expect(parity?.message).toContain(`2 changes of demo's release`)
  expect(parity?.message).toContain(daysAgo(2))
})

test('a sync paragraph goes under an existing Vendored packages heading', () => {
  expect(placeSyncParagraph('# A\n\n## Vendored packages\n\nOther.\n', 'demo', PARAGRAPH)).toBe(
    `# A\n\n## Vendored packages\n\n> ${PARAGRAPH}\n\nOther.\n`
  )
})

test('the checkout is found at the lock source, else in the registry, else by the tool variable, and never by a search', () => {
  const place = estate()
  const source = checkout(place, [['1.0.0', 30]])
  const tool = 'export const checkout = () => process.env.DEMO_CHECKOUT\n// verify, drift, sync and defer.\n'
  const root = consumer(place)
  write(join(root, 'packages', 'demo', 'tooling', 'demo.js'), tool)
  const files = JSON.parse(readFileSync(join(root, 'demo-lock.json'), 'utf8'))
  files.files['tooling/demo.js'] = digest(tool)
  writeFileSync(join(root, 'demo-lock.json'), JSON.stringify(files))
  expect(run(root).context.consumed[0]?.checkout?.via).toBe("the local registry's packages-demo")
  // Unregistered, and not at `../packages-demo` from the consumer: the release cannot be read.
  expect(run(root, 'audit', 'consumers').context.consumed[0]?.checkout).toBeNull()
  process.env.DEMO_CHECKOUT = source
  try {
    expect(run(root, 'audit', 'consumers').context.consumed[0]?.checkout?.via).toBe('DEMO_CHECKOUT')
  } finally {
    delete process.env.DEMO_CHECKOUT
  }
  const beside = consumer(place, { name: 'packages-demo-consumer' })
  writeFileSync(
    join(beside, 'demo-lock.json'),
    readFileSync(join(beside, 'demo-lock.json'), 'utf8').replace('../packages-demo', '../../ki/packages-demo')
  )
  expect(run(beside, 'audit', 'consumers').context.consumed[0]?.checkout?.via).toBe(
    "the lock's source, ../../ki/packages-demo"
  )
})

test('a lock that records no release of a packages-* repository only warns, with the reason', () => {
  const place = estate()
  const root = consumer(place, {
    agents: '# Working here\n',
    test: 'turbo run test',
    turbo: { globalDependencies: [] }
  })
  const lock = JSON.parse(readFileSync(join(root, 'demo-lock.json'), 'utf8'))
  lock.source = '../principal'
  delete lock.release
  lock.files['tooling/demo.js'] = '0'.repeat(64)
  writeFileSync(join(root, 'demo-lock.json'), JSON.stringify(lock))
  const { outcomes } = run(root)
  for (const code of ['CONSUMER-2', 'CONSUMER-3', 'CONSUMER-4']) {
    const [outcome] = outcomes(code)
    expect(outcome).toMatchObject({ status: 'VIOLATION', level: 'WARN' })
    expect(outcome?.message).toContain('records no release of a packages-* repository')
  }
  // A source name alone is not a contract: without a path and a full revision the copy is still read as a package.
  for (const code of ['CONSUMER-1', 'CONSUMER-6']) expect(outcomes(code)[0]?.status).not.toBe('NOT_APPLICABLE')
  // A verified source contract has no sync paragraph or release tag to hold, but its hashes are still checked.
  lock.path = 'knowledge'
  lock.revision = 'a'.repeat(40)
  writeFileSync(join(root, 'demo-lock.json'), JSON.stringify(lock))
  const verified = run(root)
  for (const code of ['CONSUMER-1', 'CONSUMER-6'])
    expect(verified.outcomes(code)[0]).toMatchObject({ status: 'NOT_APPLICABLE' })
  expect(verified.outcomes('CONSUMER-4')[0]).toMatchObject({ status: 'VIOLATION' })
  lock.revision = 'abc'
  writeFileSync(join(root, 'demo-lock.json'), JSON.stringify(lock))
  expect(run(root).outcomes('CONSUMER-1')[0]?.status).not.toBe('NOT_APPLICABLE')
  // A lock that is not a file map at all warns the same way.
  writeFileSync(join(root, 'demo-lock.json'), JSON.stringify({ schema: 1, ref: 'abc' }))
  expect(run(root).outcomes('CONSUMER-4')[0]).toMatchObject({ status: 'VIOLATION', level: 'WARN' })
})

test('files the lock declares as host files are not extra', () => {
  const root = consumer(estate(), { agents: '# Working here\n' })
  const lock = JSON.parse(readFileSync(join(root, 'demo-lock.json'), 'utf8'))
  lock.source = '../principal'
  delete lock.release
  lock.host = ['config/host.json5']
  writeFileSync(join(root, 'demo-lock.json'), JSON.stringify(lock))
  write(join(root, 'packages', 'demo', 'config', 'host.json5'), '{}\n')
  expect(run(root).outcomes('CONSUMER-4')[0]?.message ?? '').not.toContain('extra')
  write(join(root, 'packages', 'demo', 'config', 'other.json5'), '{}\n')
  expect(run(root).outcomes('CONSUMER-4')[0]?.message).toContain('extra config/other.json5')
})

test('a turbo.json with comments that lists the lock passes', () => {
  const root = consumer(estate(), { turbo: null })
  write(
    join(root, 'turbo.json'),
    '{\n  /* Inputs. */\n  "globalDependencies": [\n    // The vendored copy.\n    "demo-lock.json",\n  ],\n}\n'
  )
  const { statuses, conform } = run(root, 'conform')
  expect(statuses('CONSUMER-3')).toEqual(['PASS'])
  expect(conform().writes.find((entry) => entry.path === 'turbo.json')).toBeUndefined()
})

test('a turbo.json with comments is read, and conform adds the lock keeping them', () => {
  const place = estate()
  const root = consumer(place, { turbo: null })
  const commented = '{\n  // Cache inputs.\n  "globalDependencies": ["tsconfig.json",],\n  "tasks": {}\n}\n'
  write(join(root, 'turbo.json'), commented)
  const { outcomes, conform } = run(root, 'conform')
  expect(outcomes('CONSUMER-3')[0]?.status).toBe('VIOLATION')
  const turbo = conform().writes.find((entry) => entry.path === 'turbo.json')?.content
  expect(turbo).toContain('// Cache inputs.')
  expect(turbo).toContain('"globalDependencies": ["tsconfig.json", "demo-lock.json"]')
  write(join(root, 'turbo.json'), turbo ?? '')
  expect(run(root).statuses('CONSUMER-3')).toEqual(['PASS'])
})

test('a verify run by any vendored script path counts, under whatever script name', () => {
  const place = estate()
  const root = consumer(place, { test: 'bun run self:graph:verify && turbo run test' })
  const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
  manifest.scripts['self:graph:verify'] = 'bun packages/demo/src/vendor.ts verify'
  writeFileSync(join(root, 'package.json'), JSON.stringify(manifest))
  expect(run(root).statuses('CONSUMER-2')).toEqual(['PASS'])
})

/** The sync paragraph of package `name` in a repository publishing several; `alpha` needs `beta` beside it. */
const multiParagraph = (name: string, needs = ''): string =>
  `\`packages/${name}/\` is a vendored copy of \`${name}\` from \`packages-multi\`, at the release in \`${name}-lock.json\`${needs}. Never edit it here. Re-vendor with \`bun run self:${name}:sync\`. \`self:${name}:verify\` fails the build on any local edit; \`self:${name}:drift\` shows what changed upstream, to accept with \`sync\` or reject with \`defer\`.`
const ALPHA = multiParagraph('alpha', ' and needs `packages/beta/` beside it')
const BETA = multiParagraph('beta')

/** A source repository `packages-multi` publishing `alpha` and `beta`, one paragraph each, `alpha` first. */
const multiSource = (place: string): string => {
  const path = join(place, 'ki', 'packages-multi')
  for (const name of ['alpha', 'beta']) write(join(path, 'packages', name, 'package.json'), `{"name":"${name}"}\n`)
  write(
    join(path, 'AGENTS.md'),
    `# Working here\n\n## The sync rule\n\n### alpha\n\n> ${ALPHA}\n\n### beta\n\n> ${BETA}\n`
  )
  git(path, ['init', '-q', '-b', 'main'])
  git(path, ['add', '-A'])
  git(path, ['commit', '-q', '-m', 'release 1.0.0'], daysAgo(30))
  git(path, ['tag', 'v1.0.0'])
  return path
}

/** A consumer vendoring the named packages of `packages-multi`, locked to its HEAD. */
const multiConsumer = (place: string, source: string, vendors: readonly string[], agents: string): string => {
  const root = join(place, 'site', 'apps-multi')
  for (const name of vendors) {
    const content = `{"name":"${name}"}\n`
    write(join(root, 'packages', name, 'package.json'), content)
    write(
      join(root, `${name}-lock.json`),
      `${JSON.stringify({ version: 1, source: '../packages-multi', release: '1.0.0', revision: git(source, ['rev-parse', 'HEAD']), vendored: daysAgo(1), files: { 'package.json': digest(content) }, deferred: [] }, null, 2)}\n`
    )
  }
  write(join(root, 'AGENTS.md'), agents)
  write(join(root, 'package.json'), '{"name":"site","scripts":{}}\n')
  return root
}

test('a consumer vendoring the second package of a multi-package source is held to the second paragraph', () => {
  const place = estate()
  const source = multiSource(place)
  const root = multiConsumer(place, source, ['beta'], `# Working here\n\n> ${BETA}\n`)
  const passing = run(root)
  expect(passing.context.consumed[0]?.canonical?.text).toBe(BETA)
  expect(passing.statuses('CONSUMER-1')).toEqual(['PASS'])
  expect(passing.conform().writes.map((entry) => entry.path)).not.toContain('AGENTS.md')

  const other = estate()
  const wrong = multiConsumer(other, multiSource(other), ['beta'], `# Working here\n\n> ${ALPHA}\n`)
  const failing = run(wrong)
  expect(failing.statuses('CONSUMER-1')).toEqual(['VIOLATION'])
  const agents = failing.conform().writes.find((entry) => entry.path === 'AGENTS.md')
  expect(agents?.content).toContain(BETA)
})

test('a consumer vendoring two packages needs both paragraphs, and conform adds the missing one', () => {
  const place = estate()
  const source = multiSource(place)
  const root = multiConsumer(place, source, ['alpha', 'beta'], `# Working here\n\n> ${ALPHA}\n`)
  const partial = run(root)
  expect(partial.outcomes('CONSUMER-1').map((outcome) => outcome.status)).toEqual(['PASS', 'VIOLATION'])
  const agents = partial.conform().writes.find((entry) => entry.path === 'AGENTS.md')
  // The alpha paragraph names packages/beta/ as a dependency, yet stays alpha's and is kept, with beta's added.
  expect(agents?.content).toContain(ALPHA)
  expect(agents?.content).toContain(BETA)
  if (agents) writeFileSync(join(root, 'AGENTS.md'), agents.content)
  expect(
    run(root)
      .outcomes('CONSUMER-1')
      .map((outcome) => outcome.status)
  ).toEqual(['PASS', 'PASS'])
})

test('a source repository with a single paragraph is read as before', () => {
  const place = estate()
  const source = checkout(place, [['1.0.0', 30]])
  const root = consumer(place, { revision: git(source, ['rev-parse', 'HEAD']), agents: '# Working here\n' })
  const read = run(root)
  expect(read.context.consumed[0]?.canonical?.text).toBe(PARAGRAPH)
  expect(read.statuses('CONSUMER-1')).toEqual(['VIOLATION'])
})

test('a source checkout whose base folder was renamed still gives the release tags to CONSUMER-6', () => {
  const place = estate()
  const source = checkout(place, [
    ['1.0.0', 60],
    ['1.1.0', 40]
  ])
  renameSync(join(source, 'packages', 'demo'), join(source, 'packages', 'demo-base'))
  const read = run(consumer(place, { release: '1.0.0' }))
  expect(read.context.consumed[0]?.checkout?.releases).toHaveLength(2)
})

const SITE_FILES: Record<string, string> = {
  'package.json': '{"name":"demo-site"}\n',
  'styles/page.css':
    '.demo-page {\n  color: var(--demo-ink);\n  padding: 0.5rem 1rem;\n  margin: 0;\n  border-bottom: 1px solid var(--demo-rule);\n  background: var(--demo-paper);\n}\n'
}
const V2_PARAGRAPH = PARAGRAPH.replace(
  '`packages/demo/` is a vendored copy of `packages-demo` at the release in `demo-lock.json`.',
  '`packages/demo*/` are vendored copies of `packages-demo` at the one release in `demo-lock.json`, which lists the packages the site uses.'
)

/** A consumer holding `packages/demo/` and `packages/demo-site/`, locked as version 2. */
const consumerV2 = (place: string): string => {
  const root = consumer(place, { agents: `# Working here\n\n> ${V2_PARAGRAPH}\n` })
  for (const [file, content] of Object.entries(SITE_FILES)) write(join(root, 'packages', 'demo-site', file), content)
  const hashes = (files: Record<string, string>) =>
    Object.fromEntries(Object.entries(files).map(([file, content]) => [file, digest(content)]))
  const lock = JSON.parse(readFileSync(join(root, 'demo-lock.json'), 'utf8'))
  write(
    join(root, 'demo-lock.json'),
    `${JSON.stringify({ ...lock, version: 2, packages: ['demo', 'demo-site'], files: { demo: hashes(VENDORED), 'demo-site': hashes(SITE_FILES) } }, null, 2)}\n`
  )
  return root
}

test('a version 2 lock over two package folders passes, and its paragraph with a glob satisfies CONSUMER-1', () => {
  const root = consumerV2(estate())
  const result = run(root)
  expect(result.statuses('CONSUMER-1')).toEqual(['PASS'])
  expect(result.statuses('CONSUMER-4')).toEqual(['PASS'])
  expect(result.statuses('CONSUMER-5')).toEqual(['PASS'])
  expect(result.context.consumed).toHaveLength(1)
})

test('a family lock whose base folder was renamed still marks a consumer and passes CONSUMER-4', () => {
  const root = consumerV2(estate())
  renameSync(join(root, 'packages', 'demo'), join(root, 'packages', 'demo-base'))
  const lockPath = join(root, 'demo-lock.json')
  const lock = JSON.parse(readFileSync(lockPath, 'utf8'))
  lock.packages = ['demo-base', 'demo-site']
  lock.files = { 'demo-base': lock.files.demo, 'demo-site': lock.files['demo-site'] }
  writeFileSync(lockPath, `${JSON.stringify(lock, null, 2)}\n`)
  const result = run(root)
  expect(result.context.consumed).toHaveLength(1)
  expect(result.statuses('CONSUMER-4')).toEqual(['PASS'])
})

test('an edit in the second package of a version 2 lock fails CONSUMER-4', () => {
  const root = consumerV2(estate())
  writeFileSync(join(root, 'packages', 'demo-site', 'styles', 'page.css'), '.demo-page { color: red; }\n')
  const [outcome] = run(root).outcomes('CONSUMER-4')
  expect(outcome?.status).toBe('VIOLATION')
  expect(outcome?.message).toContain('modified demo-site/styles/page.css')
})

test('a package folder the version 2 lock does not list fails CONSUMER-4', () => {
  const root = consumerV2(estate())
  write(join(root, 'packages', 'demo-plan', 'package.json'), '{"name":"demo-plan"}\n')
  const [outcome] = run(root).outcomes('CONSUMER-4')
  expect(outcome?.status).toBe('VIOLATION')
  expect(outcome?.message).toContain("demo-plan/ (not in the lock's packages)")
})

test('a version 1 lock still passes, and an unlisted sibling folder is not read against it', () => {
  const root = consumer(estate())
  write(join(root, 'packages', 'demo-plan', 'package.json'), '{"name":"demo-plan"}\n')
  expect(run(root).statuses('CONSUMER-4')).toEqual(['PASS'])
})

test('a copy of a second package file outside the vendored folders fails CONSUMER-5', () => {
  const root = consumerV2(estate())
  write(join(root, 'apps', 'site', 'page.css'), SITE_FILES['styles/page.css'] ?? '')
  const [outcome] = run(root).outcomes('CONSUMER-5')
  expect(outcome?.status).toBe('VIOLATION')
  expect(outcome?.message).toContain('packages/demo-site/styles/page.css')
})
