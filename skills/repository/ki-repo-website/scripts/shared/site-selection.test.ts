import { afterEach, expect, test } from 'bun:test'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import { inspectWebsiteImplementation, inspectWebsiteOverlay, inspectWebsiteSelection } from './site-selection.ts'

const roots: string[] = []

afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true })
})

const repository = (): string => {
  const root = tempDir('ki-website-selection-')
  roots.push(root)
  return root
}

test('preserves keyless and explicit single-site modes', () => {
  const root = repository()
  mkdirSync(join(root, 'apps', 'site'), { recursive: true })
  writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo-website]\n')
  expect(inspectWebsiteSelection(root)).toMatchObject({
    applicable: true,
    mode: 'single',
    primarySite: null,
    violations: [],
    sites: [{ name: null, root: 'apps/site', primary: true, physical: true }]
  })

  writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo-website]\nsite-root = "."\n')
  expect(inspectWebsiteSelection(root).sites[0]?.root).toBe('.')
})

test('orders a valid named registry with its primary site first', () => {
  const root = repository()
  mkdirSync(join(root, 'apps', 'site-apex'), { recursive: true })
  mkdirSync(join(root, 'apps', 'site-tower'), { recursive: true })
  writeFileSync(
    join(root, '.ki.toml'),
    '[skills.ki-repo-website]\nprimary-site = "apex"\n\n[skills.ki-repo-website.sites]\ntower = "apps/site-tower"\napex = "apps/site-apex"\n'
  )

  const selection = inspectWebsiteSelection(root)

  expect(selection.violations).toEqual([])
  expect(selection.sites.map((site) => [site.name, site.root, site.primary])).toEqual([
    ['apex', 'apps/site-apex', true],
    ['tower', 'apps/site-tower', false]
  ])
})

test('rejects conflicting, malformed, duplicate, and non-physical registry entries', () => {
  const root = repository()
  mkdirSync(join(root, 'apps', 'one'), { recursive: true })
  writeFileSync(
    join(root, '.ki.toml'),
    '[skills.ki-repo-website]\nsite-root = "."\nprimary-site = "missing"\n\n[skills.ki-repo-website.sites]\nBad_Name = "apps/one"\none = "apps/one"\ntwo = "apps/one"\nthree = "../outside"\nfour = "apps/missing"\n'
  )

  expect(inspectWebsiteSelection(root).violations).toEqual([
    'site-root is mutually exclusive with primary-site and sites.',
    'Site name Bad_Name must use lower-kebab-case.',
    'Site root apps/one is declared more than once.',
    'Site three must select a canonical safe relative root.',
    'Site four root apps/missing must be a physical repository directory.',
    'primary-site missing must name a declared site.'
  ])
})

test('overlay selection defaults to every site and validates bounded subsets', () => {
  const root = repository()
  mkdirSync(join(root, 'apps', 'site-apex'), { recursive: true })
  mkdirSync(join(root, 'apps', 'site-tower'), { recursive: true })
  const registry =
    '[skills.ki-repo-website]\nimplementation = "content"\nprimary-site = "apex"\n\n[skills.ki-repo-website.sites]\napex = "apps/site-apex"\ntower = "apps/site-tower"\n\n'
  writeFileSync(join(root, '.ki.toml'), `${registry}[skills.ki-repo-website-cloudflare]\nsites = ["tower"]\n`)
  const selection = inspectWebsiteSelection(root)

  expect(inspectWebsiteOverlay(root, 'ki-repo-website-other', selection)).toMatchObject({ applicable: false })
  expect(inspectWebsiteOverlay(root, 'ki-repo-website-cloudflare', selection)).toMatchObject({
    applicable: true,
    violations: [],
    sites: [{ name: 'tower', root: 'apps/site-tower' }]
  })

  writeFileSync(
    join(root, '.ki.toml'),
    `${registry}[skills.ki-repo-website-cloudflare]\nsites = ["tower", "tower", "unknown"]\n`
  )
  expect(inspectWebsiteOverlay(root, 'ki-repo-website-cloudflare', inspectWebsiteSelection(root)).violations).toEqual([
    '[skills.ki-repo-website-cloudflare].sites must not repeat a site name.',
    '[skills.ki-repo-website-cloudflare].sites names unknown site unknown.'
  ])
})

test('implementation selection applies only to the selected implementation and validates its subset', () => {
  const root = repository()
  mkdirSync(join(root, 'apps', 'site-apex'), { recursive: true })
  mkdirSync(join(root, 'apps', 'site-tower'), { recursive: true })
  const registry = (extra: string) =>
    `[skills.ki-repo-website]\nimplementation = "content"\n${extra}primary-site = "apex"\n\n[skills.ki-repo-website.sites]\napex = "apps/site-apex"\ntower = "apps/site-tower"\n`
  writeFileSync(join(root, '.ki.toml'), registry(''))
  let selection = inspectWebsiteSelection(root)
  expect(selection.violations).toEqual([])
  expect(inspectWebsiteImplementation(root, 'interactive', selection)).toMatchObject({ applicable: false, sites: [] })
  expect(inspectWebsiteImplementation(root, 'content', selection).sites.map((site) => site.name)).toEqual([
    'apex',
    'tower'
  ])

  writeFileSync(join(root, '.ki.toml'), registry('implementation-sites = ["tower"]\n'))
  selection = inspectWebsiteSelection(root)
  expect(inspectWebsiteImplementation(root, 'content', selection)).toMatchObject({
    applicable: true,
    violations: [],
    sites: [{ name: 'tower', root: 'apps/site-tower' }]
  })

  writeFileSync(join(root, '.ki.toml'), registry('implementation-sites = ["tower", "tower", "unknown"]\n'))
  expect(inspectWebsiteImplementation(root, 'content', inspectWebsiteSelection(root)).violations).toEqual([
    '[skills.ki-repo-website].implementation-sites must not repeat a site name.',
    '[skills.ki-repo-website].implementation-sites names unknown site unknown.'
  ])

  writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo-website]\nimplementation = "eleventy"\nstack = "static"\n')
  expect(inspectWebsiteSelection(root).violations).toEqual([
    'implementation must be "content" or "interactive".',
    'stack = "static" selects no implementation; remove stack or implementation.'
  ])
})

test('reads the static stack declaration and rejects any other value', () => {
  const root = repository()
  mkdirSync(join(root, 'apps', 'site'), { recursive: true })
  writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo-website]\n')
  expect(inspectWebsiteSelection(root)).toMatchObject({ stack: 'default', violations: [] })

  writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo-website]\nstack = "static"\n')
  const selection = inspectWebsiteSelection(root)
  expect(selection).toMatchObject({ stack: 'static', violations: [] })
  expect(inspectWebsiteImplementation(root, 'content', selection).stack).toBe('static')

  writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo-website]\nstack = "eleventy"\n')
  expect(inspectWebsiteSelection(root)).toMatchObject({
    stack: 'default',
    violations: [expect.stringContaining('stack must be "static"')]
  })
})
