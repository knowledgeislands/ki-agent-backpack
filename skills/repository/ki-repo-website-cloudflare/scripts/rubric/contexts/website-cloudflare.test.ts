import { afterEach, describe, expect, test } from 'bun:test'
import { existsSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import type { AuditOutcome, RubricContextOptions } from '../../shared/rubric.ts'
import { WCF } from '../items/wcf.ts'
import { createWebsiteCloudflareSession, type WebsiteCloudflareRubricContext } from './website-cloudflare.ts'

const roots: string[] = []

afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true })
})

const makeRoot = (): string => {
  const root = tempDir('ki-repo-website-cloudflare-')
  roots.push(root)
  return root
}

const options = (repository: string, mode: 'audit' | 'conform' = 'audit'): RubricContextOptions => ({
  mode,
  repository,
  userHome: makeRoot(),
  configuration: {}
})

const writeCanonicalRepository = (repository: string): void => {
  mkdirSync(join(repository, 'apps', 'site'), { recursive: true })
  mkdirSync(join(repository, 'docs', 'guides', 'developer'), { recursive: true })
  writeFileSync(join(repository, '.ki.toml'), '[skills.ki-repo-website]\n\n[skills.ki-repo-website-cloudflare]\n')
  writeFileSync(
    join(repository, 'docs', 'guides', 'developer', 'cloudflare.md'),
    '# Cloudflare\n\nBuild command: `bun run ki:site:build`.\n'
  )
  writeFileSync(
    join(repository, 'apps', 'site', 'wrangler.jsonc'),
    `{
  "name": "example-site",
  "compatibility_date": "2026-07-27",
  "assets": { "directory": "dist" },
  "routes": [{ "pattern": "example.com", "custom_domain": true }],
  "observability": { "enabled": true }
}\n`
  )
  writeFileSync(
    join(repository, 'apps', 'site', 'package.json'),
    `${JSON.stringify(
      {
        scripts: {
          deploy: 'bunx wrangler deploy',
          preview: 'bun run build && bunx wrangler dev'
        }
      },
      null,
      2
    )}\n`
  )
  writeFileSync(
    join(repository, 'package.json'),
    `${JSON.stringify(
      {
        scripts: {
          'ki:site:deploy': 'bun run --cwd apps/site deploy',
          'ki:site:preview': 'bun run --cwd apps/site preview'
        }
      },
      null,
      2
    )}\n`
  )
  writeFileSync(join(repository, '.gitignore'), 'apps/site/dist/\n.wrangler/\n')
}

const outcomes = (context: WebsiteCloudflareRubricContext): readonly AuditOutcome[] =>
  WCF.items.flatMap((item) => item.mechanical?.audit.run(WCF.selectContext(context)) ?? [])

describe('ki-repo-website-cloudflare session', () => {
  test('prepares canonical hosting evidence once and keeps audit read-only', () => {
    const repository = makeRoot()
    writeCanonicalRepository(repository)
    const before = {
      config: readFileSync(join(repository, '.ki.toml'), 'utf8'),
      wrangler: readFileSync(join(repository, 'apps', 'site', 'wrangler.jsonc'), 'utf8'),
      package: readFileSync(join(repository, 'apps', 'site', 'package.json'), 'utf8'),
      rootPackage: readFileSync(join(repository, 'package.json'), 'utf8'),
      gitignore: readFileSync(join(repository, '.gitignore'), 'utf8')
    }
    const session = createWebsiteCloudflareSession(options(repository))
    const first = session.subjects[0].context()
    const second = session.subjects[0].context()

    expect(first).toBe(second)
    expect(outcomes(first).filter((outcome) => outcome.status === 'VIOLATION')).toEqual([])
    expect(session.proposal()).toEqual({ writes: [] })
    expect(readFileSync(join(repository, '.ki.toml'), 'utf8')).toBe(before.config)
    expect(readFileSync(join(repository, 'apps', 'site', 'wrangler.jsonc'), 'utf8')).toBe(before.wrangler)
    expect(readFileSync(join(repository, 'apps', 'site', 'package.json'), 'utf8')).toBe(before.package)
    expect(readFileSync(join(repository, 'package.json'), 'utf8')).toBe(before.rootPackage)
    expect(readFileSync(join(repository, '.gitignore'), 'utf8')).toBe(before.gitignore)
  })

  test('accepts only exact Cloudflare tasks declared by the root Turborepo graph', () => {
    const repository = makeRoot()
    writeCanonicalRepository(repository)
    const rootPackagePath = join(repository, 'package.json')
    const rootPackage = JSON.parse(readFileSync(rootPackagePath, 'utf8')) as {
      scripts: Record<string, string>
    }
    const deployOutcomes = () => {
      const session = createWebsiteCloudflareSession(options(repository))
      const subject = session.subjects.find((candidate) => candidate.families.includes('WCF'))
      if (!subject) throw new Error('missing Cloudflare website context')
      const context = WCF.selectContext(subject.context())
      return WCF.items.find((item) => item.code === 'WCF-13')?.mechanical?.audit.run(context) ?? []
    }

    rootPackage.scripts['ki:site:deploy'] = 'turbo run deploy'
    writeFileSync(rootPackagePath, `${JSON.stringify(rootPackage, null, 2)}\n`)
    writeFileSync(join(repository, 'turbo.json'), '{\n// deployment graph\n"tasks":{"deploy":{}}\n}\n')
    expect(deployOutcomes()).not.toContainEqual(expect.objectContaining({ status: 'VIOLATION' }))

    writeFileSync(join(repository, 'turbo.json'), '{"tasks":{"preview":{}}}\n')
    expect(deployOutcomes()).toContainEqual(expect.objectContaining({ status: 'VIOLATION' }))

    rootPackage.scripts['ki:site:deploy'] = 'turbo run preview'
    writeFileSync(rootPackagePath, `${JSON.stringify(rootPackage, null, 2)}\n`)
    expect(deployOutcomes()).toContainEqual(expect.objectContaining({ status: 'VIOLATION' }))

    rootPackage.scripts['ki:site:deploy'] = 'turbo run deploy && echo chained'
    writeFileSync(rootPackagePath, `${JSON.stringify(rootPackage, null, 2)}\n`)
    writeFileSync(join(repository, 'turbo.json'), '{"tasks":{"deploy":{}}}\n')
    expect(deployOutcomes()).toContainEqual(expect.objectContaining({ status: 'VIOLATION' }))
  })

  test('consumes an explicit site root from website core and keeps the hosting table keyless', () => {
    const repository = makeRoot()
    mkdirSync(join(repository, 'custom', 'web'), { recursive: true })
    writeFileSync(
      join(repository, '.ki.toml'),
      '[skills.ki-repo-website]\nsite-root = "custom/web"\n\n[skills.ki-repo-website-cloudflare]\n'
    )
    writeFileSync(
      join(repository, 'custom', 'web', 'wrangler.jsonc'),
      '{"name":"custom","compatibility_date":"2026-09-02","assets":{"directory":"dist"},"observability":{"enabled":true}}\n'
    )
    const context = WCF.selectContext(createWebsiteCloudflareSession(options(repository)).subjects[0].context())
    const validation = WCF.items.find((item) => item.code === 'WCF-21')?.mechanical?.audit.run(context)

    expect(context.configuration.siteRoot).toBe('custom/web')
    expect(context.siteConfigs[0]?.path).toBe('custom/web/wrangler.jsonc')
    expect(validation).toEqual([
      {
        status: 'PASS',
        message: 'The website-core site root custom/web holds a Wrangler config.',
        subject: '.ki.toml'
      }
    ])

    writeFileSync(
      join(repository, '.ki.toml'),
      '[skills.ki-repo-website]\n\n[skills.ki-repo-website-cloudflare]\nsite-root = "custom/web"\n'
    )
    const misplaced = WCF.selectContext(createWebsiteCloudflareSession(options(repository)).subjects[0].context())
    const misplacedValidation = WCF.items.find((item) => item.code === 'WCF-21')?.mechanical?.audit.run(misplaced)

    expect(misplaced.configuration.siteRoot).toBe('apps/site')
    expect(misplacedValidation?.[0]).toMatchObject({
      status: 'VIOLATION',
      message: 'Unknown key under [skills.ki-repo-website-cloudflare]: site-root.'
    })
  })

  test('fails closed on an invalid website-core site root', () => {
    const repository = makeRoot()
    writeFileSync(
      join(repository, '.ki.toml'),
      '[skills.ki-repo-website]\nsite-root = "../outside"\n\n[skills.ki-repo-website-cloudflare]\n'
    )
    const context = WCF.selectContext(createWebsiteCloudflareSession(options(repository)).subjects[0].context())
    const validation = WCF.items.find((item) => item.code === 'WCF-21')?.mechanical?.audit.run(context)

    expect(context.configuration.siteRootValid).toBe(false)
    expect(context.siteConfigs).toEqual([])
    expect(validation?.[0]).toMatchObject({
      status: 'VIOLATION',
      message: 'The [skills.ki-repo-website] site-root is missing or invalid.'
    })
  })

  test('treats custom-domain routes as optional and validates them when declared', () => {
    const withDomain = makeRoot()
    writeCanonicalRepository(withDomain)
    const withDomainContext = WCF.selectContext(
      createWebsiteCloudflareSession(options(withDomain)).subjects[0].context()
    )
    const item = WCF.items.find((candidate) => candidate.code === 'WCF-10')

    expect(item?.mechanical?.audit.run(withDomainContext)).toEqual([
      {
        status: 'PASS',
        message: 'At least one route uses custom_domain.',
        subject: 'apps/site/wrangler.jsonc'
      }
    ])

    const workersDevOnly = makeRoot()
    writeCanonicalRepository(workersDevOnly)
    const configPath = join(workersDevOnly, 'apps', 'site', 'wrangler.jsonc')
    writeFileSync(
      configPath,
      readFileSync(configPath, 'utf8').replace(
        '  "routes": [{ "pattern": "example.com", "custom_domain": true }],\n',
        ''
      )
    )
    const workersDevContext = WCF.selectContext(
      createWebsiteCloudflareSession(options(workersDevOnly)).subjects[0].context()
    )

    expect(item?.mechanical?.audit.run(workersDevContext)).toEqual([
      {
        status: 'NOT_APPLICABLE',
        message: 'No custom-domain route is declared; workers.dev-only hosting is valid.',
        subject: 'apps/site/wrangler.jsonc'
      }
    ])
  })

  test('flags a www custom domain, because www redirects to the apex', () => {
    const item = WCF.items.find((candidate) => candidate.code === 'WCF-28')
    const apexOnly = makeRoot()
    writeCanonicalRepository(apexOnly)
    expect(
      item?.mechanical?.audit.run(
        WCF.selectContext(createWebsiteCloudflareSession(options(apexOnly)).subjects[0].context())
      )
    ).toEqual([{ status: 'PASS', message: 'No www custom domain is declared.', subject: 'apps/site/wrangler.jsonc' }])

    const withWww = makeRoot()
    writeCanonicalRepository(withWww)
    const configPath = join(withWww, 'apps', 'site', 'wrangler.jsonc')
    writeFileSync(
      configPath,
      readFileSync(configPath, 'utf8').replace(
        '{ "pattern": "example.com", "custom_domain": true }',
        '{ "pattern": "example.com", "custom_domain": true }, { "pattern": "www.example.com", "custom_domain": true }'
      )
    )
    expect(
      item?.mechanical?.audit.run(
        WCF.selectContext(createWebsiteCloudflareSession(options(withWww)).subjects[0].context())
      )
    ).toEqual([
      {
        status: 'VIOLATION',
        message:
          'The site Worker serves www as a custom domain (www.example.com); www must 301 to the apex through a zone redirect rule instead.',
        subject: 'apps/site/wrangler.jsonc'
      }
    ])
  })

  test('a reason-bearing kept-www-domains declaration no longer excuses a www custom domain', () => {
    const repository = makeRoot()
    writeCanonicalRepository(repository)
    const configPath = join(repository, 'apps', 'site', 'wrangler.jsonc')
    writeFileSync(
      configPath,
      readFileSync(configPath, 'utf8').replace(
        '{ "pattern": "example.com", "custom_domain": true }',
        '{ "pattern": "example.com", "custom_domain": true }, { "pattern": "www.example.com", "custom_domain": true }'
      )
    )
    writeFileSync(
      join(repository, '.ki.toml'),
      '[skills.ki-repo-website]\n\n[skills.ki-repo-website-cloudflare]\nkept-www-domains = { "www.example.com" = "Kept." }\n'
    )
    const context = WCF.selectContext(createWebsiteCloudflareSession(options(repository)).subjects[0].context())
    expect(WCF.items.find((item) => item.code === 'WCF-28')?.mechanical?.audit.run(context)?.[0]?.status).toBe(
      'VIOLATION'
    )
    expect(
      WCF.items
        .find((item) => item.code === 'WCF-21')
        ?.mechanical?.audit.run(context)
        ?.some((outcome) => outcome.message.includes('kept-www-domains'))
    ).toBe(true)
  })

  test('keeps conform and all Wrangler or deployment operations report-only', () => {
    const repository = makeRoot()
    writeCanonicalRepository(repository)
    const marker = join(repository, 'launched')
    const packagePath = join(repository, 'apps', 'site', 'package.json')
    const packageJson = JSON.parse(readFileSync(packagePath, 'utf8')) as { scripts: Record<string, string> }
    packageJson.scripts.deploy = `touch ${marker} && bunx wrangler deploy`
    packageJson.scripts.upload = `touch ${marker} && bunx wrangler versions upload`
    writeFileSync(packagePath, `${JSON.stringify(packageJson, null, 2)}\n`)

    const session = createWebsiteCloudflareSession(options(repository, 'conform'))
    const context = WCF.selectContext(session.subjects[0].context())
    for (const item of WCF.items) {
      item.mechanical?.audit.run(context)
      item.mechanical?.conform?.run(context)
    }

    expect(session.proposal()).toEqual({ writes: [] })
    expect(existsSync(marker)).toBe(false)
  })

  test('accepts only the exact optional version-upload operation', () => {
    const repository = makeRoot()
    writeCanonicalRepository(repository)
    const item = WCF.items.find((candidate) => candidate.code === 'WCF-25')
    const audit = (): readonly AuditOutcome[] => {
      const context = WCF.selectContext(createWebsiteCloudflareSession(options(repository)).subjects[0].context())
      return item?.mechanical?.audit.run(context) ?? []
    }

    expect(audit()[0]?.status).toBe('NOT_APPLICABLE')

    const packagePath = join(repository, 'apps', 'site', 'package.json')
    const packageJson = JSON.parse(readFileSync(packagePath, 'utf8')) as {
      scripts: Record<string, string>
    }
    packageJson.scripts.upload = 'bunx wrangler versions upload'
    writeFileSync(packagePath, `${JSON.stringify(packageJson, null, 2)}\n`)
    const rootPackagePath = join(repository, 'package.json')
    const rootPackageJson = JSON.parse(readFileSync(rootPackagePath, 'utf8')) as {
      scripts: Record<string, string>
    }
    rootPackageJson.scripts['ki:site:upload'] = 'bun run --cwd apps/site upload'
    writeFileSync(rootPackagePath, `${JSON.stringify(rootPackageJson, null, 2)}\n`)
    expect(audit()[0]?.status).toBe('PASS')

    packageJson.scripts.upload = 'bunx wrangler deploy'
    writeFileSync(packagePath, `${JSON.stringify(packageJson, null, 2)}\n`)
    expect(audit()[0]).toMatchObject({
      status: 'VIOLATION',
      subject: 'apps/site/package.json'
    })
  })

  test('reads preview_urls and requires upload and preview Access only when previews are on', () => {
    const repository = makeRoot()
    writeCanonicalRepository(repository)
    const configPath = join(repository, 'apps', 'site', 'wrangler.jsonc')
    const guidePath = join(repository, 'docs', 'guides', 'developer', 'cloudflare.md')
    const canonical = readFileSync(configPath, 'utf8')
    const setPreviewUrls = (value: string | null): void =>
      writeFileSync(
        configPath,
        value === null
          ? canonical
          : canonical.replace('  "observability"', `  "preview_urls": ${value},\n  "observability"`)
      )
    const context = () => WCF.selectContext(createWebsiteCloudflareSession(options(repository)).subjects[0].context())
    const run = (code: string): readonly AuditOutcome[] =>
      WCF.items.find((item) => item.code === code)?.mechanical?.audit.run(context()) ?? []

    expect(context().siteConfigs[0]?.previewUrls).toBeNull()
    expect(run('WCF-25')[0]?.status).toBe('NOT_APPLICABLE')
    expect(run('WCF-27')[0]?.status).toBe('NOT_APPLICABLE')

    setPreviewUrls('false')
    expect(context().siteConfigs[0]?.previewUrls).toBe(false)
    expect(run('WCF-25')[0]?.status).toBe('NOT_APPLICABLE')
    expect(run('WCF-27')[0]?.status).toBe('NOT_APPLICABLE')

    setPreviewUrls('true')
    expect(context().siteConfigs[0]?.previewUrls).toBe(true)
    expect(run('WCF-25')[0]).toMatchObject({ status: 'VIOLATION', subject: 'apps/site/package.json' })
    expect(run('WCF-27')[0]).toMatchObject({ status: 'VIOLATION', subject: 'docs/guides/developer/cloudflare.md' })

    const packagePath = join(repository, 'apps', 'site', 'package.json')
    const packageJson = JSON.parse(readFileSync(packagePath, 'utf8')) as { scripts: Record<string, string> }
    packageJson.scripts.upload = 'bunx wrangler versions upload'
    writeFileSync(packagePath, `${JSON.stringify(packageJson, null, 2)}\n`)
    const rootPackagePath = join(repository, 'package.json')
    const rootPackageJson = JSON.parse(readFileSync(rootPackagePath, 'utf8')) as { scripts: Record<string, string> }
    rootPackageJson.scripts['ki:site:upload'] = 'bun run --cwd apps/site upload'
    writeFileSync(rootPackagePath, `${JSON.stringify(rootPackageJson, null, 2)}\n`)
    expect(run('WCF-25').map((outcome) => outcome.status)).toEqual(['PASS', 'PASS'])

    writeFileSync(
      guidePath,
      '# Cloudflare\n\nA self-hosted Access application covers `*-other-site.example.workers.dev`.\n'
    )
    expect(run('WCF-27')[0]?.status).toBe('VIOLATION')

    writeFileSync(
      guidePath,
      '# Cloudflare\n\nA self-hosted Access application covers `*-example-site.<account-subdomain>.workers.dev` and `example-site.<account-subdomain>.workers.dev`.\n'
    )
    expect(run('WCF-27')[0]).toMatchObject({ status: 'PASS', subject: 'docs/guides/developer/cloudflare.md' })
  })

  test('does not follow a symlinked Wrangler config', () => {
    const repository = makeRoot()
    const outside = makeRoot()
    mkdirSync(join(repository, 'apps', 'site'), { recursive: true })
    writeFileSync(join(repository, '.ki.toml'), '[skills.ki-repo-website]\n\n[skills.ki-repo-website-cloudflare]\n')
    const outsideConfig = join(outside, 'wrangler.jsonc')
    const content = '{"assets":{"directory":"dist"}}\n'
    writeFileSync(outsideConfig, content)
    symlinkSync(outsideConfig, join(repository, 'apps', 'site', 'wrangler.jsonc'))

    const session = createWebsiteCloudflareSession(options(repository))
    const context = session.subjects[0].context()
    const siteConfig = WCF.items.find((item) => item.code === 'WCF-1')
    const result = siteConfig?.mechanical?.audit.run(WCF.selectContext(context))

    expect(result?.[0]?.status).toBe('VIOLATION')
    expect(result?.[0]?.message).toContain('unsafe path')
    expect(readFileSync(outsideConfig, 'utf8')).toBe(content)
  })

  test('fails closed for assets-plus-main, malformed config, and a traversal output', () => {
    for (const [name, content] of [
      ['assets-plus-main', '{"main":"src/index.ts","assets":{"directory":"dist"}}\n'],
      ['malformed', '{"assets":{"directory":"dist"}\n'],
      ['traversal', '{"assets":{"directory":"../dist"}}\n']
    ] as const) {
      const repository = makeRoot()
      mkdirSync(join(repository, 'apps', 'site'), { recursive: true })
      writeFileSync(join(repository, '.ki.toml'), '[skills.ki-repo-website]\n\n[skills.ki-repo-website-cloudflare]\n')
      writeFileSync(join(repository, 'apps', 'site', 'wrangler.jsonc'), content)
      const context = WCF.selectContext(createWebsiteCloudflareSession(options(repository)).subjects[0].context())
      const code = name === 'assets-plus-main' ? 'WCF-23' : name === 'traversal' ? 'WCF-4' : 'WCF-1'
      const result = WCF.items.find((item) => item.code === code)?.mechanical?.audit.run(context)

      expect(result?.[0]?.status).toBe('VIOLATION')
      expect(result?.[0]?.message).toContain(
        name === 'assets-plus-main'
          ? 'Static site config has a main field'
          : name === 'traversal'
            ? 'not the exact contained local dist seam'
            : 'No site Worker config'
      )
    }
  })

  test('reports the legacy Pages marker with its Workers Static Assets replacement', () => {
    const repository = makeRoot()
    mkdirSync(join(repository, 'apps', 'site'), { recursive: true })
    writeFileSync(join(repository, '.ki.toml'), '[skills.ki-repo-website]\n\n[skills.ki-repo-website-cloudflare]\n')
    writeFileSync(join(repository, 'apps', 'site', 'wrangler.jsonc'), '{"pages_build_output_dir":"./dist"}\n')
    const context = WCF.selectContext(createWebsiteCloudflareSession(options(repository)).subjects[0].context())
    const result = WCF.items.find((item) => item.code === 'WCF-2')?.mechanical?.audit.run(context)

    expect(result?.[0]?.status).toBe('VIOLATION')
    expect(result?.[0]?.message).toContain('legacy Cloudflare Pages marker')
    expect(result?.[0]?.message).toContain('"assets": { "directory": "./dist" }')
  })

  test('requires Workers Static Assets SPA fallback for the app implementation', () => {
    const repository = makeRoot()
    mkdirSync(join(repository, 'apps', 'site'), { recursive: true })
    writeFileSync(
      join(repository, '.ki.toml'),
      '[skills.ki-repo-website]\n\n[skills.ki-repo-website-interactive]\n\n[skills.ki-repo-website-cloudflare]\n'
    )
    writeFileSync(join(repository, 'apps', 'site', 'wrangler.jsonc'), '{"assets":{"directory":"./dist"}}\n')
    const context = WCF.selectContext(createWebsiteCloudflareSession(options(repository)).subjects[0].context())
    const result = WCF.items.find((item) => item.code === 'WCF-24')?.mechanical?.audit.run(context)

    expect(result?.[0]?.status).toBe('VIOLATION')
    expect(result?.[0]?.message).toContain('single-page-application')
  })

  test('WCF-24 accepts a declared deliberate 404-page policy, and only when both halves agree', () => {
    const run = (toml: string, notFound: string) => {
      const repository = makeRoot()
      mkdirSync(join(repository, 'apps', 'site'), { recursive: true })
      writeFileSync(join(repository, '.ki.toml'), toml)
      writeFileSync(
        join(repository, 'apps', 'site', 'wrangler.jsonc'),
        `{"assets":{"directory":"./dist","not_found_handling":"${notFound}"}}\n`
      )
      const context = WCF.selectContext(createWebsiteCloudflareSession(options(repository)).subjects[0].context())
      return {
        wcf24: WCF.items.find((item) => item.code === 'WCF-24')?.mechanical?.audit.run(context),
        wcf21: WCF.items.find((item) => item.code === 'WCF-21')?.mechanical?.audit.run(context)
      }
    }
    const app = '[skills.ki-repo-website]\n\n[skills.ki-repo-website-interactive]\n\n'
    const declared = `${app}[skills.ki-repo-website-cloudflare]\nnot-found-handling = "404-page"\n`

    const accepted = run(declared, '404-page')
    expect(accepted.wcf24?.[0]?.status).toBe('PASS')
    expect(accepted.wcf21?.some((outcome) => outcome.status === 'VIOLATION')).toBe(false)

    // The declaration alone leaves the ordinary SPA fallback valid; a Wrangler 404-page or other value needs the declaration.
    expect(run(declared, 'single-page-application').wcf24?.[0]?.status).toBe('PASS')
    expect(run(declared, 'none').wcf24?.[0]?.status).toBe('VIOLATION')
    expect(run(`${app}[skills.ki-repo-website-cloudflare]\n`, '404-page').wcf24?.[0]?.status).toBe('VIOLATION')

    // Any other declared value is refused.
    const wrong = run(`${app}[skills.ki-repo-website-cloudflare]\nnot-found-handling = "none"\n`, '404-page')
    expect(wrong.wcf24?.[0]?.status).toBe('VIOLATION')
    expect(wrong.wcf21?.some((outcome) => outcome.message.includes('must be "404-page"'))).toBe(true)
  })

  test('WCF-23 accepts a Worker that runs first only on declared paths, and nothing wider', () => {
    const run = (toml: string, assets: string) => {
      const repository = makeRoot()
      mkdirSync(join(repository, 'apps', 'site'), { recursive: true })
      writeFileSync(join(repository, '.ki.toml'), toml)
      writeFileSync(
        join(repository, 'apps', 'site', 'wrangler.jsonc'),
        `{"main":"worker/index.js","assets":{"directory":"./dist"${assets}}}\n`
      )
      const context = WCF.selectContext(createWebsiteCloudflareSession(options(repository)).subjects[0].context())
      return {
        wcf23: WCF.items.find((item) => item.code === 'WCF-23')?.mechanical?.audit.run(context),
        wcf21: WCF.items.find((item) => item.code === 'WCF-21')?.mechanical?.audit.run(context)
      }
    }
    const base = '[skills.ki-repo-website]\n\n[skills.ki-repo-website-cloudflare]\n'
    const declared = `${base}worker-paths = ["/api/*"]\n`
    const first = ',"run_worker_first":["/api/*"]'

    const accepted = run(declared, first)
    expect(accepted.wcf23?.[0]?.status).toBe('PASS')
    expect(accepted.wcf21?.some((outcome) => outcome.status === 'VIOLATION')).toBe(false)

    // No declaration, a Worker first on every path, or a different path set: all still fail.
    expect(run(base, first).wcf23?.[0]?.status).toBe('VIOLATION')
    expect(run(declared, '').wcf23?.[0]?.status).toBe('VIOLATION')
    expect(run(declared, ',"run_worker_first":true').wcf23?.[0]?.status).toBe('VIOLATION')
    expect(run(declared, ',"run_worker_first":["/api/*","/other/*"]').wcf23?.[0]?.status).toBe('VIOLATION')

    // A malformed declaration is refused and does not excuse the Worker.
    const empty = run(`${base}worker-paths = []\n`, first)
    expect(empty.wcf23?.[0]?.status).toBe('VIOLATION')
    expect(empty.wcf21?.some((outcome) => outcome.message.includes('worker-paths'))).toBe(true)
    expect(run(`${base}worker-paths = ["api"]\n`, ',"run_worker_first":["api"]').wcf23?.[0]?.status).toBe('VIOLATION')
  })

  test('WCF-23 rejects a catch-all worker-paths and run_worker_first, however it is written', () => {
    const run = (paths: string, first: string, directory = '"directory":"./dist"') => {
      const repository = makeRoot()
      mkdirSync(join(repository, 'apps', 'site'), { recursive: true })
      writeFileSync(
        join(repository, '.ki.toml'),
        `[skills.ki-repo-website]\n\n[skills.ki-repo-website-cloudflare]\nworker-paths = ${paths}\n`
      )
      writeFileSync(
        join(repository, 'apps', 'site', 'wrangler.jsonc'),
        `{"main":"worker/index.js","assets":{${directory},"run_worker_first":${first}}}\n`
      )
      const context = WCF.selectContext(createWebsiteCloudflareSession(options(repository)).subjects[0].context())
      return {
        wcf23: WCF.items.find((item) => item.code === 'WCF-23')?.mechanical?.audit.run(context),
        wcf21: WCF.items.find((item) => item.code === 'WCF-21')?.mechanical?.audit.run(context)
      }
    }
    for (const pattern of ['/*', '*', '/', '**', '/**', '/**/*', '/*/*', ' /* ']) {
      const quoted = JSON.stringify(pattern)
      const result = run(`[${quoted}]`, `[${quoted}]`)
      expect(result.wcf23?.[0]?.status).toBe('VIOLATION')
      expect(result.wcf21?.some((outcome) => outcome.message.includes('worker-paths'))).toBe(true)
    }
    // A catch-all hidden among narrow patterns, or only in Wrangler beside a narrow declaration, still fails.
    expect(run('["/api/*","/*"]', '["/api/*","/*"]').wcf23?.[0]?.status).toBe('VIOLATION')
    expect(run('["/api/*"]', '["/api/*","/*"]').wcf23?.[0]?.status).toBe('VIOLATION')
    expect(run('["/api/*"]', '["/**"]').wcf23?.[0]?.status).toBe('VIOLATION')
    // The assets directory is still required for the narrow exception.
    expect(run('["/api/*"]', '["/api/*"]', '"binding":"ASSETS"').wcf23?.[0]?.status).toBe('VIOLATION')
    // The narrow case stays legitimate.
    expect(run('["/api/*"]', '["/api/*"]').wcf23?.[0]?.status).toBe('PASS')
  })

  test('declared wrangler-configs count as the site configs for WCF-1, WCF-3, WCF-21 and the per-config checks', () => {
    const run = (toml: string, files: Record<string, string>) => {
      const repository = makeRoot()
      mkdirSync(join(repository, 'apps', 'site'), { recursive: true })
      writeFileSync(join(repository, '.ki.toml'), toml)
      for (const [name, text] of Object.entries(files)) writeFileSync(join(repository, 'apps', 'site', name), text)
      const context = WCF.selectContext(createWebsiteCloudflareSession(options(repository)).subjects[0].context())
      const audit = (code: string) => WCF.items.find((item) => item.code === code)?.mechanical?.audit.run(context)
      return { wcf1: audit('WCF-1'), wcf3: audit('WCF-3'), wcf9: audit('WCF-9'), wcf21: audit('WCF-21') }
    }
    const base = '[skills.ki-repo-website]\n\n[skills.ki-repo-website-cloudflare]\n'
    const declared = `${base}wrangler-configs = ["wrangler.apex.jsonc", "wrangler.preview.jsonc"]\n`
    const apex = '{"name":"a","assets":{"directory":"./dist"},"observability":{"enabled":true}}\n'
    const preview = '{"name":"b","assets":{"directory":"./dist"},"observability":{"enabled":false}}\n'
    const files = { 'wrangler.apex.jsonc': apex, 'wrangler.preview.jsonc': preview }

    const accepted = run(declared, files)
    expect(accepted.wcf1?.[0]?.status).toBe('PASS')
    expect(accepted.wcf3?.[0]?.status).toBe('PASS')
    expect(accepted.wcf21?.some((outcome) => outcome.status === 'VIOLATION')).toBe(false)
    // The per-config checks read every declared config, so the preview config's disabled observability is found.
    expect(accepted.wcf9?.map((outcome) => outcome.status)).toEqual(['PASS', 'VIOLATION'])

    // Without the declaration the same files are invisible to Wrangler's default names.
    expect(run(base, files).wcf1?.[0]?.status).toBe('VIOLATION')

    // A declared file that is absent does not count, and an undeclared extra default config still fails WCF-3.
    expect(run(declared, {}).wcf1?.[0]?.status).toBe('VIOLATION')
    const extra = run(declared, {
      ...files,
      'wrangler.jsonc': apex,
      'wrangler.toml': 'name = "c"\n[assets]\ndirectory = "./dist"\n'
    })
    expect(extra.wcf3?.[0]?.status).toBe('VIOLATION')

    // A malformed declaration is refused and does not make the files count.
    for (const value of [
      '[]',
      '["wrangler.jsonc"]',
      '["sub/wrangler.x.jsonc"]',
      '["other.jsonc"]',
      '"wrangler.apex.jsonc"'
    ]) {
      const bad = run(`${base}wrangler-configs = ${value}\n`, files)
      expect(bad.wcf1?.[0]?.status).toBe('VIOLATION')
      expect(bad.wcf21?.some((outcome) => outcome.message.includes('wrangler-configs'))).toBe(true)
    }
  })

  test('accepts parsed JSONC with comments but rejects a misleading comment-only assets declaration', () => {
    const repository = makeRoot()
    mkdirSync(join(repository, 'apps', 'site'), { recursive: true })
    writeFileSync(join(repository, '.ki.toml'), '[skills.ki-repo-website]\n\n[skills.ki-repo-website-cloudflare]\n')
    writeFileSync(
      join(repository, 'apps', 'site', 'wrangler.jsonc'),
      '// "assets": {"directory":"dist"}\n{"name":"site"}\n'
    )
    const context = WCF.selectContext(createWebsiteCloudflareSession(options(repository)).subjects[0].context())
    const result = WCF.items.find((item) => item.code === 'WCF-1')?.mechanical?.audit.run(context)

    expect(result?.[0]?.status).toBe('VIOLATION')
  })

  test('the Cloudflare guide is required once hosting applies and satisfied by tracked content', () => {
    const repository = makeRoot()
    writeCanonicalRepository(repository)
    const guideItem = WCF.items.find((item) => item.code === 'WCF-26')?.mechanical?.audit
    const contextFor = () =>
      WCF.selectContext(createWebsiteCloudflareSession(options(repository)).subjects[0].context())

    expect(guideItem?.run(contextFor())?.[0]).toEqual({
      status: 'PASS',
      message: 'The Cloudflare guide is tracked, ready to carry the dashboard-owned settings.',
      subject: 'docs/guides/developer/cloudflare.md'
    })

    rmSync(join(repository, 'docs', 'guides', 'developer', 'cloudflare.md'))
    const missing = guideItem?.run(contextFor())
    expect(missing?.[0]?.status).toBe('VIOLATION')
    expect(missing?.[0]?.message).toContain('no reconstructable record')

    writeFileSync(join(repository, 'docs', 'guides', 'developer', 'cloudflare.md'), '\n')
    expect(guideItem?.run(contextFor())?.[0]?.status).toBe('VIOLATION')
  })

  test('audits every selected named Cloudflare site and honours a subset', () => {
    const repository = makeRoot()
    mkdirSync(join(repository, 'docs', 'guides', 'developer'), { recursive: true })
    writeFileSync(
      join(repository, 'docs', 'guides', 'developer', 'cloudflare.md'),
      '# Cloudflare\n\nBuild command: `bun run ki:site:build`.\n'
    )
    for (const site of ['site-apex', 'site-tower']) {
      mkdirSync(join(repository, 'apps', site), { recursive: true })
      writeFileSync(
        join(repository, 'apps', site, 'wrangler.jsonc'),
        `{"name":"${site}","compatibility_date":"2026-09-17","assets":{"directory":"dist"},"observability":{"enabled":true}}\n`
      )
      writeFileSync(
        join(repository, 'apps', site, 'package.json'),
        JSON.stringify({ scripts: { deploy: 'bunx wrangler deploy', preview: 'bunx wrangler dev' } })
      )
    }
    writeFileSync(
      join(repository, 'package.json'),
      JSON.stringify({
        scripts: {
          'ki:site:deploy': 'bun run self:site:apex:deploy',
          'ki:site:preview': 'bun run self:site:apex:preview',
          'self:site:apex:deploy': 'bun run --cwd apps/site-apex deploy',
          'self:site:apex:preview': 'bun run --cwd apps/site-apex preview'
        }
      })
    )
    writeFileSync(join(repository, '.gitignore'), 'apps/site-apex/dist/\napps/site-tower/dist/\n.wrangler/\n')
    writeFileSync(
      join(repository, '.ki.toml'),
      '[skills.ki-repo-website]\nprimary-site = "apex"\n\n[skills.ki-repo-website.sites]\napex = "apps/site-apex"\ntower = "apps/site-tower"\n\n[skills.ki-repo-website-cloudflare]\n'
    )

    const all = createWebsiteCloudflareSession(options(repository)).subjects.filter((subject) =>
      subject.families.includes('WCF')
    )
    expect(all.map((subject) => subject.context().hosting.siteName)).toEqual(['apex', 'tower'])
    expect(
      all.every((subject) => {
        const result = WCF.items.find((item) => item.code === 'WCF-1')?.mechanical?.audit.run(subject.context().hosting)
        return result?.[0]?.status === 'PASS'
      })
    ).toBe(true)

    writeFileSync(
      join(repository, '.ki.toml'),
      '[skills.ki-repo-website]\nprimary-site = "apex"\n\n[skills.ki-repo-website.sites]\napex = "apps/site-apex"\ntower = "apps/site-tower"\n\n[skills.ki-repo-website-cloudflare]\nsites = ["tower"]\n'
    )
    const subset = createWebsiteCloudflareSession(options(repository)).subjects.filter((subject) =>
      subject.families.includes('WCF')
    )
    expect(subset.map((subject) => subject.context().hosting.siteName)).toEqual(['tower'])
  })

  test('routes an unrelated repository through one not-applicable outcome', () => {
    const repository = makeRoot()
    const session = createWebsiteCloudflareSession(options(repository))
    const result = outcomes(session.subjects[0].context())

    expect(result).toHaveLength(1)
    expect(result[0]?.status).toBe('NOT_APPLICABLE')
  })
})
