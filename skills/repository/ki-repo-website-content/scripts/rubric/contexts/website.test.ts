import { afterEach, expect, test } from 'bun:test'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import type { RubricContextOptions } from '../../shared/rubric.ts'
import { WEB } from '../items/web.ts'
import { createWebsiteSession } from './website.ts'

const temporaryDirectories: string[] = []

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) rmSync(directory, { recursive: true, force: true })
})

const temporaryDirectory = (prefix: string): string => {
  const directory = tempDir(prefix)
  temporaryDirectories.push(directory)
  return directory
}

const options = (repository: string, mode: 'audit' | 'conform'): RubricContextOptions => ({
  mode,
  repository,
  userHome: tmpdir(),
  configuration: {}
})

const fixture = (): string => {
  const repository = temporaryDirectory('ki-repo-website-content-')
  mkdirSync(join(repository, 'apps', 'site'), { recursive: true })
  writeFileSync(join(repository, 'apps', 'site', 'eleventy.config.ts'), 'export default function () {}\n')
  writeFileSync(join(repository, 'apps', 'site', 'package.json'), '{"scripts":{},"dependencies":{}}\n')
  writeFileSync(join(repository, 'package.json'), '{"workspaces":["apps/*"]}\n')
  writeFileSync(join(repository, '.ki.toml'), '[skills.ki-repo-website]\n\n[skills.ki-repo-website-content]\n')
  mkdirSync(join(repository, 'apps', 'site', 'src', '_data'), { recursive: true })
  writeFileSync(join(repository, 'apps', 'site', 'src', '_data', 'nav.ts'), 'export default []\n')
  writeFileSync(join(repository, 'apps', 'site', 'src', '_data', 'order.json5'), '{}\n')
  return repository
}

const rootContext = (session: ReturnType<typeof createWebsiteSession>) => {
  const subject = session.subjects[0]
  if (!subject) throw new Error('ki-repo-website-content session did not expose its repository subject')
  return { subject, context: subject.context() }
}

const item = (
  code:
    | 'WEB-1'
    | 'WEB-6'
    | 'WEB-8'
    | 'WEB-12'
    | 'WEB-13'
    | 'WEB-14'
    | 'WEB-15'
    | 'WEB-16'
    | 'WEB-19'
    | 'WEB-20'
    | 'WEB-27'
    | 'WEB-28'
    | 'WEB-30'
    | 'WEB-31'
    | 'WEB-32'
    | 'WEB-33'
    | 'WEB-35'
    | 'WEB-26'
    | 'WEB-40'
    | 'WEB-43'
    | 'WEB-44'
    | 'WEB-41'
    | 'WEB-42'
) => {
  const candidate = WEB.items.find((entry) => entry.code === code)
  if (!candidate?.mechanical) throw new Error(`${code} mechanical item is missing`)
  return candidate.mechanical
}

const sharedBehaviour = `
const toRelativeOutputUrl = () => undefined
eleventyConfig.addTransform('explicit-index-links', toRelativeOutputUrl)
eleventyConfig.addDataExtension('ts', {})
eleventyConfig.addDataExtension('json5', {})
eleventyConfig.on('eleventy.before', () => tailwindcss())
eleventyConfig.addWatchTarget('src/assets/css')
`

const expectSharedBehaviour = (context: ReturnType<typeof rootContext>['context'], status: 'PASS' | 'VIOLATION') => {
  for (const code of ['WEB-12', 'WEB-13', 'WEB-14', 'WEB-15', 'WEB-16'] as const) {
    expect(item(code).audit.run(context)[0]?.status).toBe(status)
  }
}

test('audit is read-only, stable, and exposes no conform capabilities', () => {
  const repository = fixture()
  const session = createWebsiteSession(options(repository, 'audit'))
  const { subject, context } = rootContext(session)

  expect(subject.context()).toBe(subject.context())
  expect(context.applicable).toBe(true)
  expect(context.addDistIgnore).toBeUndefined()
  expect(item('WEB-33').audit.run(context)[0]?.status).toBe('VIOLATION')
  expect(item('WEB-41').audit.run(context)[0]?.status).toBe('PASS')
  expect(session.proposal()).toEqual({ writes: [] })
  expect(existsSync(join(repository, '.ki.toml'))).toBe(true)
  expect(existsSync(join(repository, '.gitignore'))).toBe(false)
})

test('WEB-12 through WEB-16 accept inline site configuration behaviour', () => {
  const repository = fixture()
  writeFileSync(join(repository, 'apps', 'site', 'eleventy.config.ts'), sharedBehaviour)

  const { context } = rootContext(createWebsiteSession(options(repository, 'audit')))

  expect(context.configSources.map((source) => source.path)).toEqual(['apps/site/eleventy.config.ts'])
  expectSharedBehaviour(context, 'PASS')
})

test('WEB-12 through WEB-16 follow one direct relative configuration import', () => {
  const repository = fixture()
  writeFileSync(join(repository, 'apps', 'site', 'eleventy.config.ts'), "import './shared-config.ts'\n")
  writeFileSync(join(repository, 'apps', 'site', 'shared-config.ts'), sharedBehaviour)

  const { context } = rootContext(createWebsiteSession(options(repository, 'audit')))

  expect(context.configSources.map((source) => source.path)).toEqual([
    'apps/site/eleventy.config.ts',
    'apps/site/shared-config.ts'
  ])
  expectSharedBehaviour(context, 'PASS')
})

test('WEB-12 through WEB-16 follow a direct workspace-package export', () => {
  const repository = fixture()
  mkdirSync(join(repository, 'packages', 'view-common', 'src'), { recursive: true })
  writeFileSync(join(repository, 'package.json'), '{"workspaces":["apps/*","packages/*"]}\n')
  writeFileSync(
    join(repository, 'packages', 'view-common', 'package.json'),
    '{"name":"@kit/view-common","exports":{"./eleventy":"./src/eleventy.ts"}}\n'
  )
  writeFileSync(join(repository, 'packages', 'view-common', 'src', 'eleventy.ts'), sharedBehaviour)
  writeFileSync(
    join(repository, 'apps', 'site', 'eleventy.config.ts'),
    "import { applyViewCommon } from '@kit/view-common/eleventy'\napplyViewCommon()\n"
  )

  const { context } = rootContext(createWebsiteSession(options(repository, 'audit')))

  expect(context.configSources.map((source) => source.path)).toEqual([
    'apps/site/eleventy.config.ts',
    'packages/view-common/src/eleventy.ts'
  ])
  expectSharedBehaviour(context, 'PASS')
})

test('WEB-12 through WEB-16 do not follow unsafe, installed, dynamic, or second-edge imports', () => {
  const repository = fixture()
  const outside = temporaryDirectory('ki-repo-website-content-import-outside-')
  writeFileSync(join(outside, 'shared.ts'), sharedBehaviour)
  symlinkSync(join(outside, 'shared.ts'), join(repository, 'apps', 'site', 'linked.ts'))
  mkdirSync(join(repository, 'node_modules', 'installed-package'), { recursive: true })
  writeFileSync(join(repository, 'node_modules', 'installed-package', 'shared.ts'), sharedBehaviour)
  writeFileSync(
    join(repository, 'apps', 'site', 'eleventy.config.ts'),
    "import '../../../outside.ts'\nimport './linked.ts'\nimport '../../node_modules/installed-package/shared.ts'\nimport 'installed-package'\nvoid import('./dynamic.ts')\nimport './first.ts'\n"
  )
  writeFileSync(join(repository, 'apps', 'site', 'dynamic.ts'), sharedBehaviour)
  writeFileSync(join(repository, 'apps', 'site', 'first.ts'), "import './second.ts'\n")
  writeFileSync(join(repository, 'apps', 'site', 'second.ts'), sharedBehaviour)

  const { context } = rootContext(createWebsiteSession(options(repository, 'audit')))

  expect(context.configSources.map((source) => source.path)).toEqual([
    'apps/site/eleventy.config.ts',
    'apps/site/first.ts'
  ])
  expectSharedBehaviour(context, 'VIOLATION')
})

test('WEB-13 and WEB-14 are not applicable where src/_data holds no such data files', () => {
  const repository = fixture()
  rmSync(join(repository, 'apps', 'site', 'src', '_data'), { recursive: true })
  writeFileSync(join(repository, 'apps', 'site', 'eleventy.config.ts'), 'export default function () {}\n')
  mkdirSync(join(repository, 'apps', 'site', 'src', '_data'), { recursive: true })
  writeFileSync(join(repository, 'apps', 'site', 'src', '_data', 'site.js'), 'export default {}\n')

  const { context } = rootContext(createWebsiteSession(options(repository, 'audit')))

  expect(item('WEB-13').audit.run(context)[0]?.status).toBe('NOT_APPLICABLE')
  expect(item('WEB-14').audit.run(context)[0]?.status).toBe('NOT_APPLICABLE')

  writeFileSync(join(repository, 'apps', 'site', 'src', '_data', 'nav.ts'), 'export default []\n')
  const typed = rootContext(createWebsiteSession(options(repository, 'audit'))).context
  expect(item('WEB-13').audit.run(typed)[0]?.status).toBe('VIOLATION')
  expect(item('WEB-14').audit.run(typed)[0]?.status).toBe('NOT_APPLICABLE')
})

test('WEB-15 accepts Tailwind compiled by a script in the package build chain, in either order', () => {
  const repository = fixture()
  const write = (build: string, extra: Record<string, string> = {}) =>
    writeFileSync(
      join(repository, 'apps', 'site', 'package.json'),
      JSON.stringify({
        scripts: { build, 'build:css': 'tailwindcss -i a.css -o dist/a.css --minify', ...extra },
        dependencies: {}
      })
    )

  write('eleventy && bun run build:css')
  expect(
    item('WEB-15').audit.run(rootContext(createWebsiteSession(options(repository, 'audit'))).context)[0]
  ).toMatchObject({
    status: 'PASS',
    message: 'Tailwind compiled through the package build script chain'
  })

  write('bun run build:css && eleventy')
  expect(
    item('WEB-15').audit.run(rootContext(createWebsiteSession(options(repository, 'audit'))).context)[0]?.status
  ).toBe('PASS')

  write('eleventy')
  expect(
    item('WEB-15').audit.run(rootContext(createWebsiteSession(options(repository, 'audit'))).context)[0]?.status
  ).toBe('VIOLATION')
})

test('WEB-16 and WEB-30 still require a live CSS watch and a concurrently dev script', () => {
  const repository = fixture()
  writeFileSync(
    join(repository, 'apps', 'site', 'package.json'),
    JSON.stringify({
      scripts: {
        build: 'eleventy && bun run build:css',
        'build:css': 'tailwindcss -i a.css -o dist/a.css --minify',
        'ki:site:dev': 'tailwindcss -i a.css -o dist/a.css && eleventy --serve'
      },
      dependencies: {}
    })
  )
  const { context } = rootContext(createWebsiteSession(options(repository, 'audit')))
  expect(item('WEB-16').audit.run(context)[0]?.status).toBe('VIOLATION')
  expect(
    item('WEB-30')
      .audit.run(context)
      .map((outcome) => outcome.status)
  ).toEqual(['PASS', 'VIOLATION'])
})

test('a flat content site is located but fails the workspace contract', () => {
  const repository = temporaryDirectory('ki-repo-website-content-flat-')
  writeFileSync(join(repository, 'eleventy.config.ts'), 'export default function () {}\n')
  writeFileSync(join(repository, 'package.json'), '{"scripts":{},"dependencies":{}}\n')
  writeFileSync(
    join(repository, '.ki.toml'),
    '[skills.ki-repo-website]\nsite-root = "."\n\n[skills.ki-repo-website-content]\n'
  )

  const session = createWebsiteSession(options(repository, 'audit'))
  const { context } = rootContext(session)
  const web6 = item('WEB-6')

  const [outcome] = web6.audit.run(context)
  expect(outcome).toMatchObject({
    status: 'PASS',
    subject: 'eleventy.config.ts'
  })
  expect(outcome?.message).toBeTruthy()
  expect(item('WEB-8').audit.run(context)[0]?.status).toBe('VIOLATION')
  expect(session.subjects.length).toBeGreaterThan(0)
})

test('ignore repair is delegated to the ki-repo composer', () => {
  const repository = fixture()
  const session = createWebsiteSession(options(repository, 'conform'))
  const proposal = session.proposal()
  expect(item('WEB-33').conform).toBeUndefined()
  expect(proposal.writes).toEqual([])
  expect(session.proposal()).toEqual(proposal)
  expect(existsSync(join(repository, '.ki.toml'))).toBe(true)
  expect(existsSync(join(repository, '.gitignore'))).toBe(false)
})

test('existing physical files are preserved around bounded repairs', () => {
  const repository = fixture()
  writeFileSync(join(repository, '.ki.toml'), '[skills.ki-repo]\n')
  writeFileSync(join(repository, '.gitignore'), '# generated\n/dist/\n')
  const session = createWebsiteSession(options(repository, 'conform'))
  expect(item('WEB-33').conform).toBeUndefined()
  expect(session.proposal().writes).toEqual([])
  expect(readFileSync(join(repository, '.ki.toml'), 'utf8')).toBe('[skills.ki-repo]\n')
  expect(readFileSync(join(repository, '.gitignore'), 'utf8')).toBe('# generated\n/dist/\n')
})

test('symlinked proposal targets are never traversed or replaced', () => {
  const repository = fixture()
  const outside = temporaryDirectory('ki-repo-website-content-outside-')
  const config = join(outside, 'config.toml')
  const ignore = join(outside, 'ignore')
  writeFileSync(config, '[skills.ki-repo]\n')
  writeFileSync(ignore, '/dist/\n')
  rmSync(join(repository, '.ki.toml'))
  symlinkSync(config, join(repository, '.ki.toml'))
  symlinkSync(ignore, join(repository, '.gitignore'))
  const session = createWebsiteSession(options(repository, 'conform'))
  const { context } = rootContext(session)

  item('WEB-41').conform?.run(context)
  item('WEB-33').conform?.run(context)

  expect(context.malformedConfig).toBe(true)
  expect(context.addDistIgnore).toBeUndefined()
  expect(session.proposal()).toEqual({ writes: [] })
  expect(readFileSync(config, 'utf8')).toBe('[skills.ki-repo]\n')
  expect(readFileSync(ignore, 'utf8')).toBe('/dist/\n')
})

test('the conventional apps/site shape passes WEB-6 and scopes the dist ignore', () => {
  const repository = temporaryDirectory('ki-repo-website-content-apps-')
  mkdirSync(join(repository, 'apps', 'site'), { recursive: true })
  writeFileSync(join(repository, 'apps', 'site', 'eleventy.config.ts'), 'export default function () {}\n')
  writeFileSync(join(repository, 'apps', 'site', 'package.json'), '{"scripts":{},"dependencies":{}}\n')
  writeFileSync(join(repository, 'package.json'), '{"workspaces":["apps/*"]}\n')
  writeFileSync(
    join(repository, '.ki.toml'),
    '[skills.ki-repo-website]\nsite-root = "apps/site"\n\n[skills.ki-repo-website-content]\n'
  )
  writeFileSync(join(repository, '.gitignore'), 'apps/site/dist\n')
  const session = createWebsiteSession(options(repository, 'audit'))
  const { context } = rootContext(session)

  expect(context.siteRoot).toBe('apps/site')
  expect(item('WEB-6').audit.run(context)[0]).toMatchObject({
    status: 'PASS',
    subject: join('apps/site', 'eleventy.config.ts')
  })
  expect(item('WEB-8').audit.run(context)[0]?.status).toBe('PASS')
  expect(item('WEB-33').audit.run(context)[0]?.status).toBe('PASS')
  expect(item('WEB-42').audit.run(context)[0]?.status).toBe('PASS')
})

test('a keyless website core table selects the conventional apps/site default', () => {
  const repository = temporaryDirectory('ki-repo-website-content-default-')
  mkdirSync(join(repository, 'apps', 'site'), { recursive: true })
  writeFileSync(join(repository, 'apps', 'site', 'eleventy.config.ts'), 'export default function () {}\n')
  writeFileSync(join(repository, 'apps', 'site', 'package.json'), '{"scripts":{},"dependencies":{}}\n')
  writeFileSync(join(repository, 'package.json'), '{"workspaces":["apps/*"]}\n')
  writeFileSync(join(repository, '.ki.toml'), '[skills.ki-repo-website]\n\n[skills.ki-repo-website-content]\n')

  const { context } = rootContext(createWebsiteSession(options(repository, 'audit')))

  expect(context.siteRoot).toBe('apps/site')
  expect(item('WEB-6').audit.run(context)[0]?.status).toBe('PASS')
})

test('a root workspace declaration must cover the selected site root', () => {
  const repository = fixture()
  writeFileSync(join(repository, 'package.json'), '{"workspaces":["packages/*"]}\n')

  const { context } = rootContext(createWebsiteSession(options(repository, 'audit')))

  expect(item('WEB-8').audit.run(context)[0]?.status).toBe('VIOLATION')
})

test('dependencies are inspected in the selected site package', () => {
  const repository = temporaryDirectory('ki-repo-website-content-package-')
  mkdirSync(join(repository, 'apps', 'site'), { recursive: true })
  writeFileSync(join(repository, 'apps', 'site', 'eleventy.config.ts'), 'export default function () {}\n')
  writeFileSync(
    join(repository, 'apps', 'site', 'package.json'),
    '{"scripts":{},"dependencies":{"@11ty/eleventy":"^3.1.6"}}\n'
  )
  writeFileSync(join(repository, 'package.json'), '{"scripts":{},"dependencies":{}}\n')
  writeFileSync(
    join(repository, '.ki.toml'),
    '[skills.ki-repo-website]\nsite-root = "apps/site"\n\n[skills.ki-repo-website-content]\n'
  )

  const { context } = rootContext(createWebsiteSession(options(repository, 'audit')))

  expect(context.packagePath).toBe(join('apps', 'site', 'package.json'))
  expect(item('WEB-1').audit.run(context)[0]).toMatchObject({
    status: 'PASS',
    subject: join('apps', 'site', 'package.json')
  })
})

test('the selected site package owns capability-scoped development scripts', () => {
  const repository = temporaryDirectory('ki-repo-website-content-scripts-')
  mkdirSync(join(repository, 'apps', 'site'), { recursive: true })
  writeFileSync(join(repository, 'apps', 'site', 'eleventy.config.ts'), 'export default function () {}\n')
  writeFileSync(
    join(repository, 'apps', 'site', 'package.json'),
    JSON.stringify({
      scripts: {
        build: 'eleventy --config=eleventy.config.ts',
        'ki:site:dev': 'concurrently "bun run ki:site:dev:css" "bun run ki:site:dev:serve"',
        'ki:site:dev:css': 'tailwindcss --watch',
        'ki:site:dev:serve': 'eleventy --serve',
        clean: 'rm -rf dist'
      },
      dependencies: {}
    })
  )
  writeFileSync(
    join(repository, '.ki.toml'),
    '[skills.ki-repo-website]\nsite-root = "apps/site"\n\n[skills.ki-repo-website-content]\n'
  )

  const { context } = rootContext(createWebsiteSession(options(repository, 'audit')))

  expect(
    item('WEB-30')
      .audit.run(context)
      .every((outcome) => outcome.status === 'PASS')
  ).toBe(true)
  expect(
    item('WEB-31')
      .audit.run(context)
      .every((outcome) => outcome.status === 'PASS')
  ).toBe(true)
  expect(item('WEB-32').audit.run(context)[0]?.status).toBe('PASS')
})

test('root-owned public aliases do not substitute for site-local scripts', () => {
  const repository = temporaryDirectory('ki-repo-website-content-public-aliases-')
  mkdirSync(join(repository, 'apps', 'site'), { recursive: true })
  writeFileSync(join(repository, 'apps', 'site', 'eleventy.config.ts'), 'export default function () {}\n')
  writeFileSync(
    join(repository, 'apps', 'site', 'package.json'),
    JSON.stringify({
      scripts: {
        'ki:site:build': 'eleventy --config=eleventy.config.ts',
        'ki:site:dev': 'concurrently "bun run ki:site:dev:css" "bun run ki:site:dev:serve"',
        'ki:site:dev:css': 'tailwindcss --watch',
        'ki:site:dev:serve': 'eleventy --serve',
        'ki:site:clean': 'rm -rf dist'
      },
      dependencies: {}
    })
  )
  writeFileSync(
    join(repository, '.ki.toml'),
    '[skills.ki-repo-website]\nsite-root = "apps/site"\n\n[skills.ki-repo-website-content]\n'
  )

  const { context } = rootContext(createWebsiteSession(options(repository, 'audit')))

  expect(
    item('WEB-30')
      .audit.run(context)
      .some((outcome) => outcome.status === 'VIOLATION')
  ).toBe(true)
  expect(
    item('WEB-31')
      .audit.run(context)
      .every((outcome) => outcome.status === 'PASS')
  ).toBe(true)
  expect(item('WEB-32').audit.run(context)[0]?.status).toBe('VIOLATION')
})

test('the content table stays keyless and cannot override the core site root', () => {
  const repository = temporaryDirectory('ki-repo-website-content-keyless-')
  mkdirSync(join(repository, 'apps', 'site'), { recursive: true })
  writeFileSync(join(repository, 'apps', 'site', 'eleventy.config.ts'), 'export default function () {}\n')
  writeFileSync(join(repository, 'apps', 'site', 'package.json'), '{"scripts":{},"dependencies":{}}\n')
  writeFileSync(
    join(repository, '.ki.toml'),
    '[skills.ki-repo-website]\nsite-root = "apps/site"\n\n[skills.ki-repo-website-content]\nsite-root = "elsewhere"\n'
  )

  const { context } = rootContext(createWebsiteSession(options(repository, 'audit')))

  expect(context.siteRoot).toBe('apps/site')
  expect(item('WEB-42').audit.run(context)[0]).toMatchObject({
    status: 'VIOLATION',
    subject: '.ki.toml'
  })
})

test('a non-conventional selected site root remains supported', () => {
  const repository = temporaryDirectory('ki-repo-website-content-selected-')
  mkdirSync(join(repository, 'products', 'docs'), { recursive: true })
  writeFileSync(join(repository, 'products', 'docs', 'eleventy.config.ts'), 'export default function () {}\n')
  writeFileSync(join(repository, 'products', 'docs', 'package.json'), '{"scripts":{},"dependencies":{}}\n')
  writeFileSync(
    join(repository, '.ki.toml'),
    '[skills.ki-repo-website]\nsite-root = "products/docs"\n\n[skills.ki-repo-website-content]\n'
  )
  const session = createWebsiteSession(options(repository, 'audit'))
  const { context } = rootContext(session)

  expect(context.siteRoot).toBe('products/docs')
  const [outcome] = item('WEB-6').audit.run(context)
  expect(outcome).toMatchObject({
    status: 'PASS',
    subject: join('products', 'docs', 'eleventy.config.ts')
  })
})

test('a symlinked Eleventy marker activates reporting without exposing its contents', () => {
  const repository = temporaryDirectory('ki-repo-website-content-root-')
  const outside = temporaryDirectory('ki-repo-website-content-config-')
  mkdirSync(join(repository, 'apps', 'site'), { recursive: true })
  writeFileSync(join(outside, 'eleventy.config.ts'), 'toRelativeOutputUrl\n')
  symlinkSync(join(outside, 'eleventy.config.ts'), join(repository, 'apps', 'site', 'eleventy.config.ts'))
  writeFileSync(join(repository, 'apps', 'site', 'package.json'), '{"scripts":{},"dependencies":{}}\n')
  writeFileSync(
    join(repository, '.ki.toml'),
    '[skills.ki-repo-website]\nsite-root = "apps/site"\n\n[skills.ki-repo-website-content]\n'
  )
  const session = createWebsiteSession(options(repository, 'audit'))
  const { context } = rootContext(session)

  expect(context.applicable).toBe(true)
  expect(context.cfgName).toBe('')
  expect(context.config).toBe('')
  expect(item('WEB-6').audit.run(context)[0]?.status).toBe('VIOLATION')
})

test('rejects the retired bare development family', () => {
  const repository = temporaryDirectory('ki-repo-website-content-bare-dev-')
  mkdirSync(join(repository, 'apps', 'site'), { recursive: true })
  writeFileSync(join(repository, 'apps', 'site', 'eleventy.config.ts'), 'export default function () {}\n')
  writeFileSync(
    join(repository, 'apps', 'site', 'package.json'),
    JSON.stringify({
      scripts: {
        build: 'eleventy --config=eleventy.config.ts',
        dev: 'concurrently "bun run dev:css" "bun run dev:serve"',
        'dev:css': 'tailwindcss --watch',
        'dev:serve': 'eleventy --serve',
        clean: 'rm -rf dist'
      },
      dependencies: {}
    })
  )
  writeFileSync(
    join(repository, '.ki.toml'),
    '[skills.ki-repo-website]\nsite-root = "apps/site"\n\n[skills.ki-repo-website-content]\n'
  )

  const { context } = rootContext(createWebsiteSession(options(repository, 'audit')))
  expect(
    item('WEB-30')
      .audit.run(context)
      .some((outcome) => outcome.status === 'VIOLATION')
  ).toBe(true)
  expect(item('WEB-31').audit.run(context)[0]?.status).toBe('NOT_APPLICABLE')
})

test('rejects unreferenced development fan-out keys', () => {
  const repository = temporaryDirectory('ki-repo-website-content-unreferenced-dev-')
  mkdirSync(join(repository, 'apps', 'site'), { recursive: true })
  writeFileSync(join(repository, 'apps', 'site', 'eleventy.config.ts'), 'export default function () {}\n')
  writeFileSync(
    join(repository, 'apps', 'site', 'package.json'),
    JSON.stringify({
      scripts: {
        build: 'eleventy --config=eleventy.config.ts',
        'ki:site:dev': 'concurrently "echo css" "echo server"',
        'ki:site:dev:css': 'tailwindcss --watch',
        'ki:site:dev:serve': 'eleventy --serve',
        clean: 'rm -rf dist'
      },
      dependencies: {}
    })
  )
  writeFileSync(
    join(repository, '.ki.toml'),
    '[skills.ki-repo-website]\nsite-root = "apps/site"\n\n[skills.ki-repo-website-content]\n'
  )

  const { context } = rootContext(createWebsiteSession(options(repository, 'audit')))
  expect(
    item('WEB-31')
      .audit.run(context)
      .every((outcome) => outcome.status === 'VIOLATION')
  ).toBe(true)
})

test('named registry audits every selected content site and honours a subset', () => {
  const repository = temporaryDirectory('ki-repo-website-content-multi-')
  for (const site of ['site-apex', 'site-tower']) {
    mkdirSync(join(repository, 'apps', site), { recursive: true })
    writeFileSync(join(repository, 'apps', site, 'eleventy.config.ts'), sharedBehaviour)
    writeFileSync(join(repository, 'apps', site, 'package.json'), '{"scripts":{},"dependencies":{}}\n')
  }
  writeFileSync(join(repository, 'package.json'), '{"workspaces":["apps/*"]}\n')
  writeFileSync(
    join(repository, '.ki.toml'),
    '[skills.ki-repo-website]\nprimary-site = "apex"\n\n[skills.ki-repo-website.sites]\napex = "apps/site-apex"\ntower = "apps/site-tower"\n\n[skills.ki-repo-website-content]\n'
  )

  const all = createWebsiteSession(options(repository, 'audit')).subjects.filter((subject) =>
    subject.families.includes('WEB')
  )
  expect(all.map((subject) => subject.context().siteName)).toEqual(['apex', 'tower'])
  expect(all.every((subject) => item('WEB-12').audit.run(subject.context())[0]?.status === 'PASS')).toBe(true)

  writeFileSync(
    join(repository, '.ki.toml'),
    '[skills.ki-repo-website]\nprimary-site = "apex"\n\n[skills.ki-repo-website.sites]\napex = "apps/site-apex"\ntower = "apps/site-tower"\n\n[skills.ki-repo-website-content]\nsites = ["tower"]\n'
  )
  const subset = createWebsiteSession(options(repository, 'audit')).subjects.filter((subject) =>
    subject.families.includes('WEB')
  )
  expect(subset.map((subject) => subject.context().siteName)).toEqual(['tower'])
  const tower = subset[0]
  if (!tower) throw new Error('content subset did not expose tower')
  expect(item('WEB-42').audit.run(tower.context())[0]?.status).toBe('PASS')
})

const statuses = (code: 'WEB-27' | 'WEB-28' | 'WEB-35', repository: string) =>
  item(code)
    .audit.run(rootContext(createWebsiteSession(options(repository, 'audit'))).context)
    .map((outcome) => outcome.status)

test('WEB-27 requires base.njk to include the seo-meta partial and skips a site without base.njk', () => {
  const repository = fixture()
  expect(statuses('WEB-27', repository)).toEqual(['NOT_APPLICABLE'])
  const layouts = join(repository, 'apps/site/src/_includes/layouts')
  mkdirSync(layouts, { recursive: true })
  writeFileSync(join(layouts, 'base.njk'), '<head>{% include "partials/nav.njk" %}</head>\n')
  expect(statuses('WEB-27', repository)).toEqual(['VIOLATION'])
  writeFileSync(join(layouts, 'base.njk'), '<head>{%- include "partials/seo-meta.njk" %}</head>\n')
  expect(statuses('WEB-27', repository)).toEqual(['PASS'])
})

test('WEB-28 applies only where a page sets noindex and accepts a conditional or site-wide robots tag', () => {
  const repository = fixture()
  const src = join(repository, 'apps/site/src')
  mkdirSync(join(src, '_includes/partials'), { recursive: true })
  writeFileSync(join(src, '_includes/partials/seo-meta.njk'), '<meta name="description" content="x">\n')
  writeFileSync(join(src, 'index.md'), '---\ntitle: Home\n---\nnoindex: true\n')
  expect(statuses('WEB-28', repository)).toEqual(['NOT_APPLICABLE'])
  writeFileSync(join(src, '404.njk'), '---\ntitle: Not found\nnoindex: true\n---\n<p>Missing</p>\n')
  expect(statuses('WEB-28', repository)).toEqual(['VIOLATION'])
  writeFileSync(
    join(src, '_includes/partials/seo-meta.njk'),
    '{%- if noindex %}\n<meta name="robots" content="noindex, nofollow" />\n{%- endif %}\n'
  )
  expect(statuses('WEB-28', repository)).toEqual(['PASS'])
  expect(WEB.items.find((entry) => entry.code === 'WEB-28')?.mechanical?.heuristic).toBe(true)
})

test('WEB-35 fails tracked files under the site dist and ignores untracked build output', () => {
  const repository = fixture()
  expect(statuses('WEB-35', repository)).toEqual(['NOT_APPLICABLE'])
  execFileSync('git', ['init', '--quiet', repository])
  mkdirSync(join(repository, 'apps/site/dist'), { recursive: true })
  writeFileSync(join(repository, 'apps/site/dist/index.html'), '<p>built</p>\n')
  expect(statuses('WEB-35', repository)).toEqual(['PASS'])
  execFileSync('git', ['-C', repository, 'add', '--', 'apps/site/dist/index.html'])
  expect(statuses('WEB-35', repository)).toEqual(['VIOLATION'])
  for (const code of ['WEB-27', 'WEB-28', 'WEB-35'])
    expect(WEB.items.find((entry) => entry.code === code)?.verdict).toBeUndefined()
})

const sha = (text: string): string => createHash('sha256').update(text).digest('hex')

test('WEB-19 and WEB-20 stand down for a stylesheet built on vendored package units, and only then', () => {
  const repository = fixture()
  const css = join(repository, 'apps', 'site', 'src', 'assets', 'css')
  mkdirSync(css, { recursive: true })
  mkdirSync(join(repository, 'packages', 'stoa', 'styles'), { recursive: true })
  writeFileSync(join(repository, 'packages', 'stoa', 'styles', 'tokens.css'), ':root{}\n')
  writeFileSync(join(css, 'tokens.css'), ':root{--bg:#fff}\n')
  const audit = () => {
    const { context } = rootContext(createWebsiteSession(options(repository, 'audit')))
    return { w19: item('WEB-19').audit.run(context), w20: item('WEB-20').audit.run(context) }
  }
  const main = '@import "../../../../../packages/stoa/styles/tokens.css";\n@import "./tokens.css";\n'

  // A packages/ folder no lock lists is not vendored, so the Tailwind pair is still required.
  writeFileSync(join(css, 'main.css'), main)
  expect(audit().w19.map((outcome) => outcome.status)).toEqual(['VIOLATION', 'PASS'])
  expect(audit().w20[0]?.status).toBe('VIOLATION')

  // Listed by a vendoring lock, it is a vendored unit: both items are not applicable.
  // A lock that lists the package but records no hash for the file does not verify it.
  writeFileSync(join(repository, 'stoa-lock.json'), '{"packages":["stoa","stoa-site"]}\n')
  expect(audit().w19.map((outcome) => outcome.status)).toEqual(['VIOLATION', 'PASS'])
  expect(audit().w20[0]?.status).toBe('VIOLATION')

  // A recorded hash the copy no longer matches (a local edit) does not verify it either.
  const lock = (hash: string) =>
    writeFileSync(
      join(repository, 'stoa-lock.json'),
      JSON.stringify({ version: 2, packages: ['stoa'], files: { stoa: { 'styles/tokens.css': hash } } })
    )
  lock(sha(':root{--other:1}\n'))
  expect(audit().w19.map((outcome) => outcome.status)).toEqual(['VIOLATION', 'PASS'])
  expect(audit().w20[0]?.status).toBe('VIOLATION')

  // Importing a lock-verified package stylesheet that is not the shared tokens does not count.
  mkdirSync(join(repository, 'packages', 'stoa', 'styles'), { recursive: true })
  writeFileSync(join(repository, 'packages', 'stoa', 'styles', 'theme.css'), 'a{}\n')
  writeFileSync(
    join(repository, 'stoa-lock.json'),
    JSON.stringify({ version: 2, packages: ['stoa'], files: { stoa: { 'styles/theme.css': sha('a{}\n') } } })
  )
  writeFileSync(
    join(css, 'main.css'),
    '@import "../../../../../packages/stoa/styles/theme.css";\n@import "./tokens.css";\n'
  )
  expect(audit().w19.map((outcome) => outcome.status)).toEqual(['VIOLATION', 'PASS'])
  writeFileSync(join(css, 'main.css'), main)

  // The recorded hash matches: both items are not applicable.
  lock(sha(':root{}\n'))
  expect(audit().w19.map((outcome) => outcome.status)).toEqual(['NOT_APPLICABLE'])
  expect(audit().w20.map((outcome) => outcome.status)).toEqual(['NOT_APPLICABLE'])

  // An import of a vendored unit does not excuse a missing Tailwind pair once Tailwind is imported.
  writeFileSync(join(css, 'main.css'), `@import "tailwindcss";\n${main}`)
  expect(audit().w19.map((outcome) => outcome.status)).toEqual(['PASS', 'PASS'])
  expect(audit().w20[0]?.status).toBe('VIOLATION')
})

test('a commented-out import of verified vendored tokens keeps WEB-19, WEB-20 and WEB-40 live, a live one stands them down', () => {
  const repository = fixture()
  const css = join(repository, 'apps', 'site', 'src', 'assets', 'css')
  mkdirSync(css, { recursive: true })
  mkdirSync(join(repository, 'packages', 'tokens'), { recursive: true })
  writeFileSync(join(repository, 'packages', 'tokens', 'tokens.css'), ':root{}\n')
  writeFileSync(
    join(repository, 'tokens-lock.json'),
    JSON.stringify({ version: 1, package: 'tokens', files: { 'tokens.css': sha(':root{}\n') } })
  )
  writeFileSync(join(repository, 'apps', 'site', 'package.json'), JSON.stringify({ dependencies: {} }))
  const imported = '@import "../../../../../packages/tokens/tokens.css";'
  const audit = (main: string) => {
    writeFileSync(join(css, 'main.css'), main)
    const { context } = rootContext(createWebsiteSession(options(repository, 'audit')))
    return ['WEB-19', 'WEB-20', 'WEB-40'].map((code) => item(code as 'WEB-19').audit.run(context)[0]?.status)
  }
  expect(audit(`/* ${imported} */\nbody{margin:0}\n`)).toEqual(['VIOLATION', 'VIOLATION', 'VIOLATION'])
  expect(audit(`${imported}\nbody{margin:0}\n`)).toEqual(['NOT_APPLICABLE', 'NOT_APPLICABLE', 'NOT_APPLICABLE'])
  // A commented-out Tailwind import is not an import either.
  expect(audit(`/* @import "tailwindcss"; */\n${imported}\n`)).toEqual([
    'NOT_APPLICABLE',
    'NOT_APPLICABLE',
    'NOT_APPLICABLE'
  ])
})

test('WEB-19 and WEB-20 stand down for a stylesheet importing a vendored tokens.css the build serves by passthrough copy', () => {
  const repository = fixture()
  const css = join(repository, 'apps', 'site', 'src', 'assets', 'css')
  mkdirSync(css, { recursive: true })
  mkdirSync(join(repository, 'packages', 'tower-tokens'), { recursive: true })
  writeFileSync(join(repository, 'packages', 'tower-tokens', 'tokens.css'), ':root{}\n')
  writeFileSync(join(css, 'main.css'), '@import url(tokens.css);\nbody{margin:0}\n')
  const config = join(repository, 'apps', 'site', 'eleventy.config.ts')
  const passthrough = `export default function (c) { c.addPassthroughCopy({ '../../packages/tower-tokens/tokens.css': 'assets/css/tokens.css' }) }\n`
  const audit = () => {
    const { context } = rootContext(createWebsiteSession(options(repository, 'audit')))
    return { w19: item('WEB-19').audit.run(context), w20: item('WEB-20').audit.run(context) }
  }

  // Not listed by a vendoring lock: the pair is still required.
  writeFileSync(config, passthrough)
  expect(audit().w19.map((outcome) => outcome.status)).toEqual(['VIOLATION', 'VIOLATION'])
  expect(audit().w20[0]?.status).toBe('VIOLATION')

  // Listed by a lock that records no hash for the file: still not verified.
  writeFileSync(join(repository, 'tower-tokens-lock.json'), '{"version":1,"package":"tower-tokens"}\n')
  expect(audit().w19.map((outcome) => outcome.status)).toEqual(['VIOLATION', 'VIOLATION'])
  writeFileSync(
    join(repository, 'tower-tokens-lock.json'),
    JSON.stringify({ version: 1, package: 'tower-tokens', files: { 'tokens.css': sha(':root{}\n') } })
  )

  // A string pair that no addPassthroughCopy call makes, or one inside a comment, serves nothing.
  writeFileSync(
    config,
    `const pairs = { '../../packages/tower-tokens/tokens.css': 'assets/css/tokens.css' }\nexport default function () {}\n`
  )
  expect(audit().w19.map((outcome) => outcome.status)).toEqual(['VIOLATION', 'VIOLATION'])
  writeFileSync(
    config,
    `// c.addPassthroughCopy({ '../../packages/tower-tokens/tokens.css': 'assets/css/tokens.css' })\nexport default function () {}\n`
  )
  expect(audit().w19.map((outcome) => outcome.status)).toEqual(['VIOLATION', 'VIOLATION'])
  writeFileSync(config, passthrough)

  // Listed, hash-verified and served by the passthrough copy: both are not applicable, quoted import or not.
  expect(audit().w19.map((outcome) => outcome.status)).toEqual(['NOT_APPLICABLE'])
  expect(audit().w20.map((outcome) => outcome.status)).toEqual(['NOT_APPLICABLE'])
  writeFileSync(join(css, 'main.css'), '@import "./tokens.css";\n')
  expect(audit().w19.map((outcome) => outcome.status)).toEqual(['NOT_APPLICABLE'])

  // An import inside a CSS comment is no import: the checks stay live.
  writeFileSync(join(css, 'main.css'), '/* @import "./tokens.css"; */\nbody{margin:0}\n')
  expect(audit().w19.map((outcome) => outcome.status)).toEqual(['VIOLATION', 'PASS'])
  expect(audit().w20[0]?.status).toBe('VIOLATION')
  writeFileSync(join(css, 'main.css'), '@import "./tokens.css";\n')

  // No passthrough copy, no vendored source for the import.
  writeFileSync(config, 'export default function () {}\n')
  expect(audit().w19.map((outcome) => outcome.status)).toEqual(['VIOLATION', 'PASS'])

  // Importing Tailwind brings the pair back.
  writeFileSync(config, passthrough)
  writeFileSync(join(css, 'main.css'), '@import "tailwindcss";\n@import "./tokens.css";\n')
  expect(audit().w19.map((outcome) => outcome.status)).toEqual(['PASS', 'PASS'])
})

test('WEB-30 and WEB-40 stand down for a plain stylesheet on vendored package units, and only then', () => {
  const repository = fixture()
  const css = join(repository, 'apps', 'site', 'src', 'assets', 'css')
  mkdirSync(css, { recursive: true })
  mkdirSync(join(repository, 'packages', 'tower-tokens'), { recursive: true })
  writeFileSync(join(repository, 'packages', 'tower-tokens', 'tokens.css'), ':root{}\n')
  writeFileSync(join(css, 'main.css'), '@import url(tokens.css);\nbody{margin:0}\n')
  writeFileSync(
    join(repository, 'apps', 'site', 'eleventy.config.ts'),
    `export default function (c) { c.addPassthroughCopy({ '../../packages/tower-tokens/tokens.css': 'assets/css/tokens.css' }) }\n`
  )
  writeFileSync(
    join(repository, 'apps', 'site', 'package.json'),
    JSON.stringify({ scripts: { build: 'eleventy', 'ki:site:dev': 'eleventy --serve' }, dependencies: {} })
  )
  const audit = () => {
    const { context } = rootContext(createWebsiteSession(options(repository, 'audit')))
    return { w30: item('WEB-30').audit.run(context), w40: item('WEB-40').audit.run(context) }
  }

  // The tokens are not vendored: Tailwind is still wanted.
  expect(audit().w30.map((outcome) => outcome.status)).toEqual(['PASS', 'VIOLATION'])
  expect(audit().w40[0]?.status).toBe('VIOLATION')

  // A lock that names the package but records no hash for the file does not verify it.
  writeFileSync(join(repository, 'tower-tokens-lock.json'), '{"version":1,"package":"tower-tokens"}\n')
  expect(audit().w30.map((outcome) => outcome.status)).toEqual(['PASS', 'VIOLATION'])
  expect(audit().w40[0]?.status).toBe('VIOLATION')

  // Vendored, plain CSS: only a dev script is wanted, and no Tailwind CLI.
  writeFileSync(
    join(repository, 'tower-tokens-lock.json'),
    JSON.stringify({ version: 1, package: 'tower-tokens', files: { 'tokens.css': sha(':root{}\n') } })
  )
  expect(audit().w30.map((outcome) => outcome.status)).toEqual(['PASS', 'PASS'])
  expect(audit().w40.map((outcome) => outcome.status)).toEqual(['NOT_APPLICABLE'])

  // Still a dev script is wanted.
  writeFileSync(
    join(repository, 'apps', 'site', 'package.json'),
    JSON.stringify({ scripts: { build: 'eleventy' }, dependencies: {} })
  )
  expect(audit().w30.map((outcome) => outcome.status)).toEqual(['PASS', 'VIOLATION'])

  // Importing Tailwind brings both back.
  writeFileSync(join(css, 'main.css'), '@import "tailwindcss";\n@import "./tokens.css";\n')
  expect(audit().w40[0]?.status).toBe('VIOLATION')
})

test('a static stack reads its own HTML for metadata, accessibility and security, and fails what is wrong', () => {
  const repository = fixture()
  writeFileSync(join(repository, '.ki.toml'), '[skills.ki-repo-website]\nstack = "static"\n')
  const site = join(repository, 'apps', 'site')
  mkdirSync(site, { recursive: true })
  const run = (html: string) => {
    writeFileSync(join(site, 'index.html'), html)
    const { context } = rootContext(createWebsiteSession(options(repository, 'audit')))
    return Object.fromEntries(
      ['WEB-26', 'WEB-27', 'WEB-28', 'WEB-43', 'WEB-44'].map((code) => [
        code,
        item(code as 'WEB-26')
          .audit.run(context)
          .map((outcome) => outcome.status)
      ])
    )
  }
  const good =
    '<!doctype html><html lang="en"><head><title>Home</title><meta name="description" content="A site">' +
    '<meta name="viewport" content="width=device-width"><meta name="robots" content="noindex, nofollow"></head>' +
    '<body><img src="a.png" alt="A"><a href="https://x.example" target="_blank" rel="noopener">x</a></body></html>'
  expect(Object.values(run(good)).every((statuses) => statuses.join() === 'PASS')).toBe(true)

  // Each area fails again when its fault is present, and a commented-out tag proves nothing.
  expect(run(good.replace('<title>Home</title>', ''))['WEB-26']).toEqual(['VIOLATION'])
  expect(
    run(good.replace('<meta name="description" content="A site">', '<!-- <meta name="description" content="x"> -->'))[
      'WEB-26'
    ]
  ).toEqual(['VIOLATION'])
  expect(run(good.replace(' lang="en"', ''))['WEB-27']).toEqual(['VIOLATION'])
  expect(run(good.replace('noindex, nofollow', 'noindex, nofolow'))['WEB-28']).toEqual(['VIOLATION'])
  expect(run(good.replace(' alt="A"', ''))['WEB-43']).toEqual(['VIOLATION'])
  expect(run(good.replace(' rel="noopener"', ''))['WEB-44']).toEqual(['VIOLATION'])
  expect(run(good.replace('<body>', '<body><script src="http://cdn.example/x.js"></script>'))['WEB-44']).toEqual([
    'VIOLATION'
  ])
})

test('the page checks read real elements only, not tag text in scripts, styles, comments or CDATA', () => {
  const repository = fixture()
  writeFileSync(join(repository, '.ki.toml'), '[skills.ki-repo-website]\nstack = "static"\n')
  const site = join(repository, 'apps', 'site')
  mkdirSync(site, { recursive: true })
  const run = (body: string, code: 'WEB-43' | 'WEB-44' = 'WEB-43') => {
    writeFileSync(
      join(site, 'index.html'),
      `<!doctype html><html lang="en"><head><title>T</title></head><body>${body}</body></html>`
    )
    const { context } = rootContext(createWebsiteSession(options(repository, 'audit')))
    return item(code).audit.run(context)
  }
  const inert =
    '<script>// <img> here\n/* <img src=x> */ const s = "<img src=x>"; const t = \'<a target="_blank" href="y">\'</script>' +
    '<style>/* <img src=x> */ .a::after { content: "<img>" }</style>' +
    '<!-- <img src=x> <a href="z" target="_blank"> -->' +
    '<textarea><img src=x></textarea><![CDATA[>]]>'
  expect(run(inert).map((outcome) => outcome.status)).toEqual(['PASS'])
  expect(run(inert, 'WEB-44').map((outcome) => outcome.status)).toEqual(['PASS'])

  // Real elements still fail in every form, and are counted exactly, beside the inert text.
  const bad = [
    '<img src="a.png">',
    '<IMG SRC="b.png">',
    '<img\n  src="c.png"\n  class="x"\n>',
    '<img src="d.png" />',
    '<picture><source srcset="e.webp"><img src="e.png"></picture>',
    '<noscript><img src="f.png"></noscript>',
    '<img src="g.png" title="a > b">'
  ]
  const failing = run(inert + bad.join('') + '<img src="ok.png" alt="ok"><img src="deco.png" alt="">')
  expect(failing.map((outcome) => outcome.status)).toEqual(['VIOLATION'])
  expect(failing[0]?.message).toContain('7 <img> element(s) have no alt')
  expect(run('<img src="ok.png" alt="ok"><img src="deco.png" alt="">').map((outcome) => outcome.status)).toEqual([
    'PASS'
  ])

  // The same reader keeps WEB-44 strict: a real unsafe link or http script after inert text still fails.
  expect(run(inert + '<a href="z" target="_blank">z</a>', 'WEB-44').map((outcome) => outcome.status)).toEqual([
    'VIOLATION'
  ])
  expect(
    run(inert + '<script src="http://cdn.example/x.js"></script>', 'WEB-44').map((outcome) => outcome.status)
  ).toEqual(['VIOLATION'])
})

test('the page reader follows HTML recovery rules, so nothing real is hidden', () => {
  const repository = fixture()
  writeFileSync(join(repository, '.ki.toml'), '[skills.ki-repo-website]\nstack = "static"\n')
  const site = join(repository, 'apps', 'site')
  mkdirSync(site, { recursive: true })
  const run = (body: string, code: 'WEB-26' | 'WEB-27' | 'WEB-28' | 'WEB-43' | 'WEB-44', head = '') => {
    writeFileSync(
      join(site, 'index.html'),
      `<!doctype html><html lang="en"><head>${head}<title>T</title><meta name="description" content="d"><meta name="viewport" content="w"></head><body>${body}</body></html>`
    )
    const { context } = rootContext(createWebsiteSession(options(repository, 'audit')))
    return item(code)
      .audit.run(context)
      .map((outcome) => outcome.status)
  }
  const real = '<img src=x><script src="http://example.test/x.js"></script>'
  // Comments or bogus comments that end early leave the following elements real, so WEB-43 and WEB-44 fail.
  const exposing = [
    `<!-- x --!>${real}`,
    `<![CDATA[>${real}]]>`,
    `<!-->${real}`,
    `<!--->${real}`,
    `<!---->${real}`,
    `<!-- never closed ${real}`,
    `<!DOCTYPE x>${real}`,
    `<?php echo 1 ?>${real}`,
    `<svg><![CDATA[ x ]]></svg>${real}`,
    `<svg><![CDATA[>${real}`,
    `<svg><![CDATA[ never ended ${real}`,
    `<math><svg></svg><![CDATA[>${real}`,
    `<SVG><![CDATA[ x ]]></SVG>${real}`,
    `<script>var a = "<svg>";</script><![CDATA[>${real}]]>`,
    `<!-- <svg> --><![CDATA[>${real}]]>`,
    `<svg><foreignObject><div><![CDATA[>${real}]]></div></foreignObject></svg>`,
    `<svg><p><![CDATA[>${real}]]></p></svg>`,
    `<math><mtext><![CDATA[>${real}]]></mtext></math>`,
    `<math><mtext><span><![CDATA[>${real}]]></span></mtext></math>`
  ]
  for (const body of exposing) {
    expect(run(body, 'WEB-43'), body).toEqual(['VIOLATION'])
    expect(run(body, 'WEB-44'), body).toEqual(['VIOLATION'])
  }
  // The other page checks see a real bad robots tag and a real title after the same recovery cases.
  for (const body of exposing) {
    expect(run(body, 'WEB-26')).toEqual(['PASS'])
    expect(run(body, 'WEB-27')).toEqual(['PASS'])
    expect(run(`${body}<meta name="robots" content="bogus">`, 'WEB-28'), body).toEqual(['VIOLATION'])
  }
  expect(run('<!-- x --!><meta name="robots" content="bogus">', 'WEB-28', '')).toEqual(['VIOLATION'])

  // Genuinely inert text stays inert: a proper comment and bogus comments hide what they hold up to their end.
  const inert = ['<!-- <img src=x> -->', '<!---- <img src=x> -->', '<?php echo "<img src=x>"; ?>']
  for (const body of inert) {
    expect(run(body, 'WEB-43'), body).toEqual(['PASS'])
    expect(run(body, 'WEB-44'), body).toEqual(['PASS'])
  }
  expect(run('<!-- <meta name="robots" content="bogus"> -->', 'WEB-28')).toEqual(['PASS'])
  // Documented limit: tag-like text inside CDATA is never hidden, so real svg CDATA holding it draws a false warning.
  expect(run('<svg><![CDATA[ <img src=x> ]]></svg>', 'WEB-43')).toEqual(['VIOLATION'])
})

test('a static stack keeps the shared output checks live and reports the SEO checks it cannot make', () => {
  const repository = fixture()
  writeFileSync(
    join(repository, '.ki.toml'),
    '[skills.ki-repo-website]\nstack = "static"\n\n[skills.ki-repo-website-content]\n'
  )
  const run = () => {
    const { context } = rootContext(createWebsiteSession(options(repository, 'audit')))
    return Object.fromEntries(WEB.items.map((entry) => [entry.code, entry.mechanical?.audit.run(context) ?? []]))
  }
  const outcomes = run()

  // Eleventy and Tailwind items stand down, and say why.
  for (const code of ['WEB-1', 'WEB-6', 'WEB-18', 'WEB-19', 'WEB-30', 'WEB-40', 'WEB-41'])
    expect(outcomes[code]?.map((outcome) => outcome.status)).toEqual(['NOT_APPLICABLE'])
  expect(outcomes['WEB-1']?.[0]?.message).toContain('stack = "static"')

  // With no HTML to read, the page checks say review is required, never pass or not applicable.
  for (const code of ['WEB-26', 'WEB-27', 'WEB-28', 'WEB-43', 'WEB-44']) {
    expect(outcomes[code]?.map((outcome) => outcome.status)).toEqual(['INFO'])
    expect(outcomes[code]?.[0]?.message).toContain('Review required')
  }

  // The shared output items still run and still fail.
  expect(outcomes['WEB-33']?.map((outcome) => outcome.status)).toEqual(['VIOLATION'])
  expect(outcomes['WEB-32']?.map((outcome) => outcome.status)).toEqual(['VIOLATION'])

  writeFileSync(join(repository, '.gitignore'), 'apps/site/dist/\n')
  writeFileSync(join(repository, 'apps', 'site', 'package.json'), '{"scripts":{"build":"bun build.ts","clean":"rm"}}')
  const clean = run()
  for (const code of ['WEB-32', 'WEB-33', 'WEB-39'])
    expect(clean[code]?.map((outcome) => outcome.status)).toEqual(['PASS'])

  writeFileSync(join(repository, 'apps', 'site', 'package.json'), '{not json')
  expect(run()['WEB-39']?.map((outcome) => outcome.status)).toEqual(['VIOLATION'])
  writeFileSync(join(repository, 'apps', 'site', 'package.json'), '{}')

  execFileSync('git', ['init', '--quiet', repository])
  mkdirSync(join(repository, 'apps/site/dist'), { recursive: true })
  writeFileSync(join(repository, 'apps/site/dist/index.html'), '<p>built</p>\n')
  execFileSync('git', ['-C', repository, 'add', '-f', '--', 'apps/site/dist/index.html'])
  expect(run()['WEB-35']?.map((outcome) => outcome.status)).toEqual(['VIOLATION'])
})
