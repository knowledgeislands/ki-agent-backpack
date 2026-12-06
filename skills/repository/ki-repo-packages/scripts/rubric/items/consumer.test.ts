import { afterEach, expect, test } from 'bun:test'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import type { AuditOutcome, RubricFamily } from '../../shared/rubric.ts'
import { digest } from '../contexts/consumer.ts'
import { createPackagesSession, type PackagesContext, placeSyncParagraph } from '../contexts/packages.ts'
import catalogue from './index.ts'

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
  const path = mkdtempSync(join(tmpdir(), 'ki-repo-packages-estate-'))
  temporaryDirectories.push(path)
  return path
}

const run = (repository: string, mode: 'audit' | 'conform' = 'audit') => {
  const session = createPackagesSession({
    mode,
    repository,
    userHome: tmpdir(),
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
  expect(outcome?.message).toContain('checkout is absent')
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
