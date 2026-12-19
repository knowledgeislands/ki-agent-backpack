import { afterEach, describe, expect, test } from 'bun:test'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { tempDir } from '#temp-dir'
import { declaredExclusions } from './authoring.ts'

const temporaryDirectories: string[] = []

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) rmSync(directory, { recursive: true, force: true })
})

const sha = (content: string): string => createHash('sha256').update(content).digest('hex')
const treeDigest = (files: Record<string, string>): string =>
  sha(
    Object.keys(files)
      .sort()
      .map((path) => `${path}\0${files[path]}\n`)
      .join('')
  )
const REVISION = 'a'.repeat(40)
const readJson = (path: string) => JSON.parse(readFileSync(path, 'utf8'))

const put = (repository: string, path: string, content: string): void => {
  mkdirSync(dirname(join(repository, path)), { recursive: true })
  writeFileSync(join(repository, path), content)
}

const putLock = (repository: string, name: string, lock: unknown): void =>
  put(repository, name, `${JSON.stringify(lock, null, 2)}\n`)

const STOA_TOOL = 'bun packages/stoa/tooling/stoa.js verify'
const HNR_TOOL = 'bun packages/hnr-site-profile/tooling/hnr.ts verify'

/** Writes a synthetic vendored package folder and returns its digests by path inside the folder. */
const vendorFolder = (repository: string, folder: string, files: Record<string, string>): Record<string, string> => {
  for (const [path, content] of Object.entries(files)) put(repository, `${folder}/${path}`, content)
  return Object.fromEntries(Object.entries(files).map(([path, content]) => [path, sha(content)]))
}

const stoaFiles = { 'README.md': '# Stoa\n', 'tooling/stoa.js': '// verify\n', 'tooling/lock.js': '// lock\n' }
const siteFiles = { 'README.md': '# Stoa site\n', 'src/page.md': '# Page\n', 'package.json': '{}\n' }

/** A consumer vendoring Stoa as the real lock records it, with no generator field. */
const stoaConsumer = (version: 1 | 2 = 2) => {
  const repository = tempDir('ki-authoring-exclusions-')
  temporaryDirectories.push(repository)
  const stoa = vendorFolder(repository, 'packages/stoa', stoaFiles)
  const site = vendorFolder(repository, 'packages/stoa-site', siteFiles)
  const common = { source: '../packages-stoa', release: '0.65.0', revision: REVISION, vendored: '2026-12-13' }
  putLock(
    repository,
    'stoa-lock.json',
    version === 2
      ? { version, ...common, packages: ['stoa', 'stoa-site'], files: { stoa, 'stoa-site': site }, deferred: [] }
      : { version, ...common, files: stoa, deferred: [] }
  )
  put(
    repository,
    'package.json',
    JSON.stringify({ scripts: { test: 'bun run self:stoa:verify && turbo run test', 'self:stoa:verify': STOA_TOOL } })
  )
  return repository
}

const profileFiles = { 'README.md': '# Profile\n', 'ADOPTING.md': '# Adopting\n', 'tooling/hnr.ts': 'export {}\n' }

/** A consumer vendoring the HNR site profile as its real lock records it, with no generator field. */
const hnrConsumer = () => {
  const repository = tempDir('ki-authoring-exclusions-')
  temporaryDirectories.push(repository)
  const files = vendorFolder(repository, 'packages/hnr-site-profile', profileFiles)
  putLock(repository, 'hnr-site-profile-lock.json', hnrLock(files))
  put(
    repository,
    'package.json',
    JSON.stringify({ scripts: { test: 'bun run self:hnr:verify', 'self:hnr:verify': HNR_TOOL } })
  )
  return repository
}

const hnrLock = (files: Record<string, string>, overrides: Record<string, unknown> = {}) => ({
  version: 1,
  source: '../packages-hnr-site-profile',
  release: '0.39.0',
  revision: REVISION,
  vendored: '2026-12-17',
  stoa: '0.65.0',
  digest: treeDigest(files),
  files,
  ...overrides
})

const issuesFor = (
  repository: string,
  folder: string,
  lock: string,
  check: string,
  held: readonly string[] = []
): string[] =>
  (
    declaredExclusions(
      { rumdl_exclude: [folder], rumdl_exclude_verifiers: { [folder]: { lock, check } } },
      repository,
      held
    )?.issues ?? []
  ).map(({ issue }) => issue)

const stoaIssues = (repository: string, folder = 'packages/stoa', check = 'self:stoa:verify') =>
  issuesFor(repository, folder, 'stoa-lock.json', check)
const hnrIssues = (repository: string, check = 'self:hnr:verify') =>
  issuesFor(repository, 'packages/hnr-site-profile', 'hnr-site-profile-lock.json', check)

const setScripts = (repository: string, scripts: Record<string, string>): void =>
  put(repository, 'package.json', JSON.stringify({ scripts }))

/** A consumer of Stoa after the base package was renamed to `stoa-base-elements`. */
const renamedStoaConsumer = () => {
  const repository = tempDir('ki-authoring-exclusions-')
  temporaryDirectories.push(repository)
  const base = vendorFolder(repository, 'packages/stoa-base-elements', stoaFiles)
  const site = vendorFolder(repository, 'packages/stoa-site', siteFiles)
  putLock(repository, 'stoa-lock.json', {
    version: 2,
    source: '../packages-stoa',
    release: '0.71.0',
    revision: REVISION,
    vendored: '2026-12-19',
    packages: ['stoa-base-elements', 'stoa-site'],
    files: { 'stoa-base-elements': base, 'stoa-site': site },
    deferred: []
  })
  put(
    repository,
    'package.json',
    JSON.stringify({
      scripts: {
        test: 'bun run self:stoa:verify && turbo run test',
        'self:stoa:verify': 'bun packages/stoa-base-elements/tooling/stoa.js verify'
      }
    })
  )
  return repository
}

describe('a Stoa lock whose base package was renamed', () => {
  test('the base is stoa-base-elements, and the check runs its tool', () => {
    const repository = renamedStoaConsumer()
    expect(stoaIssues(repository, 'packages/stoa-base-elements')).toEqual([])
    expect(stoaIssues(repository, 'packages/stoa-site')).toEqual([])
  })

  test('a lock listing neither base name still fails', () => {
    const repository = renamedStoaConsumer()
    const lock = readJson(join(repository, 'stoa-lock.json'))
    lock.packages = ['stoa-site']
    putLock(repository, 'stoa-lock.json', lock)
    expect(stoaIssues(repository, 'packages/stoa-site').join('\n')).toContain('must list its packages')
  })
})

describe('a genuine vendoring lock with no generator field', () => {
  test('the Stoa version 2 lock verifies each package it lists, and its storybook folder', () => {
    const repository = stoaConsumer()
    expect(stoaIssues(repository)).toEqual([])
    expect(stoaIssues(repository, 'packages/stoa-site')).toEqual([])

    const folder = vendorFolder(repository, 'site/storybook', { 'index.md': '# Built\n', 'app.js': '1\n' })
    const lock = JSON.parse(JSON.stringify({ ...readJson(join(repository, 'stoa-lock.json')) }))
    lock.storybook = {
      path: 'site/storybook',
      release: '0.65.0',
      revision: REVISION,
      vendored: '2026-12-13',
      hash: treeDigest(folder),
      files: folder
    }
    putLock(repository, 'stoa-lock.json', lock)
    expect(stoaIssues(repository, 'site/storybook')).toEqual([])
  })

  test('the Stoa version 1 lock verifies the one package it vendors', () => {
    expect(stoaIssues(stoaConsumer(1))).toEqual([])
  })

  test('the HNR profile lock verifies the profile folder it is relative to', () => {
    expect(hnrIssues(hnrConsumer())).toEqual([])
  })

  test('Markdown the lock records but the vendoring walker would skip is covered by its digest', () => {
    const repository = stoaConsumer()
    const stoa = vendorFolder(repository, 'packages/stoa', { ...stoaFiles, 'test/case.md': '# Case\n' })
    const lock = readJson(join(repository, 'stoa-lock.json'))
    lock.files.stoa = stoa
    putLock(repository, 'stoa-lock.json', lock)
    expect(stoaIssues(repository)).toEqual([])
  })
})

describe('a vendoring lock that does not cover the folder fails', () => {
  test('extra authored Markdown, including where the vendoring walker does not look', () => {
    for (const extra of ['packages/stoa/docs/notes.md', 'packages/stoa/test/case.md', 'packages/stoa/dist/out.md']) {
      const repository = stoaConsumer()
      put(repository, extra, '# Authored\n')
      expect(stoaIssues(repository).join('\n')).toContain(`does not cover ${extra} with its current sha256`)
    }
    const profile = hnrConsumer()
    put(profile, 'packages/hnr-site-profile/node_modules/x/README.md', '# Nested\n')
    expect(hnrIssues(profile).join('\n')).toContain('does not cover')
  })

  test('a stale hash on Markdown or on any other locked file', () => {
    const repository = stoaConsumer()
    put(repository, 'packages/stoa/README.md', '# Edited\n')
    expect(stoaIssues(repository).join('\n')).toContain('stale sha256 for packages/stoa/README.md')
    const other = stoaConsumer()
    put(other, 'packages/stoa-site/package.json', '{"edited":true}\n')
    expect(stoaIssues(other, 'packages/stoa-site').join('\n')).toContain('stale sha256')
    const profile = hnrConsumer()
    put(profile, 'packages/hnr-site-profile/ADOPTING.md', '# Edited\n')
    expect(hnrIssues(profile).join('\n')).toContain('stale sha256 for packages/hnr-site-profile/ADOPTING.md')
  })

  test('a locked file that is missing', () => {
    const repository = stoaConsumer()
    rmSync(join(repository, 'packages/stoa-site/package.json'))
    expect(stoaIssues(repository, 'packages/stoa-site').join('\n')).toContain('not a readable regular file')
  })

  test('a folder the lock does not list', () => {
    const repository = stoaConsumer()
    vendorFolder(repository, 'packages/other', { 'README.md': '# Other\n' })
    expect(stoaIssues(repository, 'packages/other').join('\n')).toContain('lists no package or storybook folder')
    const profile = hnrConsumer()
    vendorFolder(profile, 'packages/stoa', { 'README.md': '# Elsewhere\n' })
    expect(issuesFor(profile, 'packages/stoa', 'hnr-site-profile-lock.json', 'self:hnr:verify').join('\n')).toContain(
      'covers packages/hnr-site-profile, not packages/stoa'
    )
  })

  test('an unrelated lock, an arbitrary JSON lock with hashes, or a wrong schema', () => {
    // The original loophole: a generator plus hashes, under a vendoring lock's name.
    const arbitrary = stoaConsumer()
    putLock(arbitrary, 'stoa-lock.json', {
      generator: 'packages/stoa/tooling/stoa.js',
      files: { 'packages/stoa/README.md': sha(stoaFiles['README.md']) }
    })
    expect(stoaIssues(arbitrary).join('\n')).toContain('is not a Stoa lock of version 1 or 2')

    const unrelated = hnrConsumer()
    putLock(unrelated, 'hnr-site-profile-lock.json', { hello: 'world' })
    expect(hnrIssues(unrelated).join('\n')).toContain('is not an HNR profile lock of version 1')

    for (const [mutation, message] of [
      [{ version: 3 }, 'is not a Stoa lock'],
      [{ source: '../elsewhere' }, 'must name its source as ../packages-stoa'],
      [{ release: 'latest' }, 'must record a release'],
      [{ revision: 'abc' }, 'must record the 40-character commit'],
      [
        { packages: ['stoa-site'] },
        'must list its packages, the base package (stoa-base-elements, or stoa in an older lock) among them'
      ],
      [{ files: { stoa: { 'README.md': 'nope' } } }, 'must record each package file digest']
    ] as const) {
      const repository = stoaConsumer()
      putLock(repository, 'stoa-lock.json', { ...readJson(join(repository, 'stoa-lock.json')), ...mutation })
      expect(stoaIssues(repository).join('\n')).toContain(message)
    }
    for (const [mutation, message] of [
      [{ version: 2 }, 'is not an HNR profile lock'],
      [{ source: '../packages-stoa' }, 'must name its source as ../packages-hnr-site-profile'],
      [{ revision: 'main' }, 'must record the 40-character commit'],
      [{ digest: 'f'.repeat(64) }, 'whole-tree digest']
    ] as const) {
      const repository = hnrConsumer()
      putLock(repository, 'hnr-site-profile-lock.json', {
        ...readJson(join(repository, 'hnr-site-profile-lock.json')),
        ...mutation
      })
      expect(hnrIssues(repository).join('\n')).toContain(message)
    }
  })

  test('a lock path that escapes the folder, or is absolute', () => {
    for (const key of ['../escape.md', '/etc/hosts', 'a/../../b', 'a\\b']) {
      const repository = stoaConsumer()
      const lock = readJson(join(repository, 'stoa-lock.json'))
      lock.files.stoa[key] = sha('x')
      putLock(repository, 'stoa-lock.json', lock)
      expect(stoaIssues(repository).join('\n')).toContain('which is not a path inside packages/stoa')
    }
  })

  test('a link anywhere on the way: lock, folder, file or nested folder', () => {
    const linkedLock = stoaConsumer()
    rmSync(join(linkedLock, 'stoa-lock.json'))
    putLock(linkedLock, 'elsewhere.json', { version: 2 })
    symlinkSync(join(linkedLock, 'elsewhere.json'), join(linkedLock, 'stoa-lock.json'))
    expect(stoaIssues(linkedLock).join('\n')).toContain('is not a readable regular file')

    const linkedFile = stoaConsumer()
    rmSync(join(linkedFile, 'packages/stoa/README.md'))
    put(linkedFile, 'outside.md', '# Stoa\n')
    symlinkSync(join(linkedFile, 'outside.md'), join(linkedFile, 'packages/stoa/README.md'))
    expect(stoaIssues(linkedFile).join('\n')).toContain('not a readable regular file')

    const linkedDirectory = hnrConsumer()
    put(linkedDirectory, 'outside/notes.md', '# Notes\n')
    symlinkSync(join(linkedDirectory, 'outside'), join(linkedDirectory, 'packages/hnr-site-profile/docs'))
    expect(hnrIssues(linkedDirectory).join('\n')).toContain('holds a link')

    const linkedParent = stoaConsumer()
    mkdirSync(join(linkedParent, 'real'))
    rmSync(join(linkedParent, 'packages/stoa-site'), { recursive: true })
    put(linkedParent, 'real/README.md', '# Stoa site\n')
    symlinkSync(join(linkedParent, 'real'), join(linkedParent, 'packages/stoa-site'))
    expect(stoaIssues(linkedParent, 'packages/stoa-site').join('\n')).toContain('must name an existing folder')
  })

  test('a vendoring tool that is not the locked one', () => {
    const repository = stoaConsumer()
    put(repository, 'packages/stoa/tooling/stoa.js', 'process.exit(0)\n')
    expect(stoaIssues(repository).join('\n')).toContain('stale sha256 for packages/stoa/tooling/stoa.js')
    const profile = hnrConsumer()
    const lock = readJson(join(profile, 'hnr-site-profile-lock.json'))
    delete lock.files['tooling/hnr.ts']
    lock.digest = treeDigest(lock.files)
    putLock(profile, 'hnr-site-profile-lock.json', lock)
    expect(hnrIssues(profile).join('\n')).toContain('must record the vendoring tool file tooling/hnr.ts')
  })

  test('a held lock or folder is never opened', () => {
    const repository = stoaConsumer()
    expect(issuesFor(repository, 'packages/stoa', 'stoa-lock.json', 'self:stoa:verify', ['stoa-lock.json'])).toEqual([
      'verifier lock stoa-lock.json is held, so it was not read and cannot verify the folder'
    ])
    expect(issuesFor(repository, 'packages/stoa', 'stoa-lock.json', 'self:stoa:verify', ['packages/stoa'])).toEqual([])
  })
})

describe('the check must actually run the real vendoring tool', () => {
  const insufficient: Record<string, string> = {
    echo: `echo ${STOA_TOOL}`,
    quoted: `echo "x && ${STOA_TOOL} && y"`,
    'quoted-only': `"${STOA_TOOL}"`,
    comment: `# ${STOA_TOOL}`,
    'lock name only': 'cat stoa-lock.json',
    'failure hidden by ||': `${STOA_TOOL} || true`,
    'failure hidden by a pipe': `${STOA_TOOL} | cat`,
    'failure hidden by ;': `${STOA_TOOL}; true`,
    background: `${STOA_TOOL} &`,
    'wrong subcommand': 'bun packages/stoa/tooling/stoa.js drift',
    'another file': 'bun scripts/stoa.js verify',
    'a shell wrapper': `sh -c '${STOA_TOOL}'`
  }
  for (const [name, command] of Object.entries(insufficient))
    test(`${name} is not an invocation`, () => {
      const repository = stoaConsumer()
      setScripts(repository, { test: 'bun run self:stoa:verify', 'self:stoa:verify': command })
      expect(stoaIssues(repository).join('\n')).toContain('does not run `bun packages/stoa/tooling/stoa.js verify`')
    })

  test('a check that no test, verify, check or validate script reaches, or reaches only by echo', () => {
    const unwired = stoaConsumer()
    setScripts(unwired, { test: 'bun test', 'self:stoa:verify': STOA_TOOL })
    expect(stoaIssues(unwired).join('\n')).toContain('is not a package script reached from')
    const echoed = stoaConsumer()
    setScripts(echoed, { test: 'echo bun run self:stoa:verify', 'self:stoa:verify': STOA_TOOL })
    expect(stoaIssues(echoed).join('\n')).toContain('is not a package script reached from')
    const hidden = stoaConsumer()
    setScripts(hidden, { test: 'bun run self:stoa:verify || true', 'self:stoa:verify': STOA_TOOL })
    expect(stoaIssues(hidden).join('\n')).toContain('is not a package script reached from')
  })

  test('the check may be reached from verify, check or validate and chained with &&', () => {
    for (const root of ['verify', 'check', 'validate']) {
      const repository = stoaConsumer()
      setScripts(repository, {
        [root]: 'bun run self:all',
        'self:all': `bun run lint && ${STOA_TOOL}`,
        lint: 'biome check'
      })
      expect(stoaIssues(repository, 'packages/stoa', 'self:all')).toEqual([])
    }
  })

  test('the HNR check runs the profile tool, not the Stoa one', () => {
    const repository = hnrConsumer()
    setScripts(repository, { test: 'bun run self:hnr:verify', 'self:hnr:verify': STOA_TOOL })
    expect(hnrIssues(repository).join('\n')).toContain(
      'does not run `bun packages/hnr-site-profile/tooling/hnr.ts verify`'
    )
  })
})

describe('the generic lock and generator form keeps its strict byte coverage', () => {
  const generic = (check: string, scriptText = "const lock = 'generated.lock.json'\nconsole.log(lock)\n") => {
    const repository = tempDir('ki-authoring-exclusions-')
    temporaryDirectories.push(repository)
    const card = '---\nid: generated\n---\n\n# Generated\n'
    put(repository, 'generated/card.md', card)
    put(repository, 'scripts/generate.ts', "console.log('write')\n")
    put(repository, 'scripts/verify-lock.ts', scriptText)
    putLock(repository, 'generated.lock.json', {
      generator: 'scripts/generate.ts',
      files: { 'generated/card.md': sha(card) }
    })
    setScripts(repository, { test: 'bun run verify:lock', 'verify:lock': check })
    return repository
  }
  const genericIssues = (repository: string) => issuesFor(repository, 'generated', 'generated.lock.json', 'verify:lock')

  test('a runner on a file that names the lock is accepted', () => {
    expect(genericIssues(generic('bun scripts/verify-lock.ts'))).toEqual([])
    expect(genericIssues(generic('bun scripts/verify-lock.ts generated.lock.json', '// nothing\n'))).toEqual([])
  })

  test('an echo, a quoted mention, a comment or a hidden failure is not a check', () => {
    for (const check of [
      'echo generated.lock.json',
      'echo "bun scripts/verify-lock.ts generated.lock.json"',
      '# bun scripts/verify-lock.ts',
      'bun scripts/verify-lock.ts || true',
      'cat generated.lock.json'
    ])
      expect(genericIssues(generic(check)).join('\n')).toContain(
        'does not run a command that names generated.lock.json'
      )
    expect(
      genericIssues(generic('bun scripts/verify-lock.ts', '// generated.lock.json\nprocess.exit(0)\n')).join('\n')
    ).toContain('does not run a command that names')
  })

  test('extra authored Markdown or a stale hash is not covered', () => {
    const extra = generic('bun scripts/verify-lock.ts')
    put(extra, 'generated/notes.md', '# Authored\n')
    expect(genericIssues(extra).join('\n')).toContain('does not cover generated/notes.md')
    const stale = generic('bun scripts/verify-lock.ts')
    put(stale, 'generated/card.md', '# Edited\n')
    expect(genericIssues(stale).join('\n')).toContain('does not cover generated/card.md')
  })

  test('a link inside the folder cannot be covered', () => {
    const repository = generic('bun scripts/verify-lock.ts')
    put(repository, 'outside/notes.md', '# Notes\n')
    symlinkSync(join(repository, 'outside'), join(repository, 'generated/linked'))
    expect(genericIssues(repository).join('\n')).toContain('holds a link')
  })
})

describe('a verifier in a nested package', () => {
  /** A knowledge-graph layout: its only package.json is `knowledge/package.json`, with no root package.json. */
  const nestedRepository = (
    scripts: Record<string, string> = { test: 'bun run verify:graph', 'verify:graph': 'bun src/verify-graph.ts' }
  ) => {
    const repository = tempDir('ki-authoring-exclusions-')
    temporaryDirectories.push(repository)
    const card = '---\nid: card\n---\n\n# Card\n'
    put(repository, 'knowledge/graph/card.md', card)
    put(repository, 'knowledge/src/import.ts', "console.log('write')\n")
    put(repository, 'knowledge/src/verify-graph.ts', "const lock = 'graph.lock.json'\nconsole.log(lock)\n")
    putLock(repository, 'knowledge/graph.lock.json', {
      generator: 'knowledge/src/import.ts',
      files: { 'knowledge/graph/card.md': sha(card) }
    })
    put(repository, 'knowledge/package.json', JSON.stringify({ scripts }))
    return repository
  }
  const nestedIssues = (
    repository: string,
    verifier: Record<string, unknown> = {},
    held: readonly string[] = [],
    lock = 'knowledge/graph.lock.json'
  ): string[] =>
    (
      declaredExclusions(
        {
          rumdl_exclude: ['knowledge/graph'],
          rumdl_exclude_verifiers: {
            'knowledge/graph': { lock, check: 'verify:graph', package: 'knowledge', ...verifier }
          }
        },
        repository,
        held
      )?.issues ?? []
    ).map(({ issue }) => issue)

  test('the nested package, its script chain and its lock verify the folder', () => {
    expect(nestedIssues(nestedRepository())).toEqual([])
    expect(
      nestedIssues(
        nestedRepository({
          verify: 'bun run kg:check && bun test',
          'kg:check': 'bun run verify:graph',
          'verify:graph': 'bun src/verify-graph.ts graph.lock.json'
        })
      )
    ).toEqual([])
  })

  test('without `package`, a root package.json is still required', () => {
    const repository = nestedRepository()
    const issues = declaredExclusions(
      {
        rumdl_exclude: ['knowledge/graph'],
        rumdl_exclude_verifiers: { 'knowledge/graph': { lock: 'knowledge/graph.lock.json', check: 'verify:graph' } }
      },
      repository
    )?.issues
    expect(issues?.map(({ issue }) => issue).join('\n')).toContain(
      'is not a package script reached from the test or verify script'
    )
  })

  test('the wrong package, a missing script or a script no test reaches fails', () => {
    expect(nestedIssues(nestedRepository(), { package: 'knowledge/src' }).join('\n')).toContain(
      'must contain the excluded folder'
    )
    expect(nestedIssues(nestedRepository(), { check: 'missing' }).join('\n')).toContain(
      'is not a package script of knowledge'
    )
    expect(
      nestedIssues(nestedRepository({ test: 'bun test', 'verify:graph': 'bun src/verify-graph.ts' })).join('\n')
    ).toContain('is not a package script of knowledge')
    expect(
      nestedIssues(
        nestedRepository({ test: 'bun run verify:graph || true', 'verify:graph': 'bun src/verify-graph.ts' })
      ).join('\n')
    ).toContain('is not a package script of knowledge')
  })

  test('an echo, a quoted mention or a file that does not name the lock is not a check', () => {
    for (const script of ['echo graph.lock.json', 'bun src/other.ts', 'bun src/verify-graph.ts || true'])
      expect(
        nestedIssues(nestedRepository({ test: 'bun run verify:graph', 'verify:graph': script })).join('\n')
      ).toContain('does not run a command that names graph.lock.json')
  })

  test('a package that does not hold the folder and the lock is refused', () => {
    const repository = nestedRepository()
    put(
      repository,
      'other/package.json',
      JSON.stringify({ scripts: { test: 'bun run verify:graph', 'verify:graph': 'bun src/verify-graph.ts' } })
    )
    expect(nestedIssues(repository, { package: 'other' }).join('\n')).toContain('must contain the excluded folder')
    // A lock outside the package that runs it is not the package's own lock.
    put(repository, 'locks/graph.lock.json', readFileSync(join(repository, 'knowledge/graph.lock.json'), 'utf8'))
    expect(nestedIssues(repository, {}, [], 'locks/graph.lock.json').join('\n')).toContain('must contain the lock')
    // A vendoring lock lives at the repository root, so it cannot belong to a nested package.
    expect(nestedIssues(repository, { lock: 'stoa-lock.json' }, [], 'stoa-lock.json').join('\n')).toContain(
      'must contain the lock'
    )
  })

  test('a package that escapes, is absolute, is a glob or has no package.json is refused', () => {
    const repository = nestedRepository()
    for (const bad of ['../knowledge', '/knowledge', 'know*', 'knowledge/', './knowledge', '', 42, true])
      expect(nestedIssues(repository, { package: bad }).length).toBeGreaterThan(0)
    rmSync(join(repository, 'knowledge/package.json'))
    expect(nestedIssues(repository).join('\n')).toContain('has no readable regular package.json')
  })

  test('a symlinked or held package.json is never read', () => {
    const repository = nestedRepository()
    expect(nestedIssues(repository, {}, ['knowledge/package.json']).join('\n')).toContain('package.json')
    const linked = nestedRepository()
    rmSync(join(linked, 'knowledge/package.json'))
    put(
      linked,
      'elsewhere/package.json',
      JSON.stringify({ scripts: { test: 'bun run verify:graph', 'verify:graph': 'bun src/verify-graph.ts' } })
    )
    symlinkSync(join(linked, 'elsewhere/package.json'), join(linked, 'knowledge/package.json'))
    expect(nestedIssues(linked).join('\n')).toContain('has no readable regular package.json')
  })

  test('the folder keeps its strict coverage under a nested package', () => {
    const extra = nestedRepository()
    put(extra, 'knowledge/graph/notes.md', '# Authored\n')
    expect(nestedIssues(extra).join('\n')).toContain('does not cover knowledge/graph/notes.md')
    const stale = nestedRepository()
    put(stale, 'knowledge/graph/card.md', '# Edited\n')
    expect(nestedIssues(stale).join('\n')).toContain('does not cover knowledge/graph/card.md')
  })
})
