import type { AuditOutcome, JudgmentVerdict, RubricFamily, RubricItem, ViolationLevel } from '../../shared/rubric.ts'
import type { WebsiteContext } from '../contexts/website.ts'

const SOURCE = 'standard-eleventy-site.md'

const inactive = (context: WebsiteContext): readonly AuditOutcome[] | null =>
  !context.available
    ? [{ status: 'VIOLATION', message: `target path is not a physical directory: ${context.target}` }]
    : !context.applicable
      ? [
          {
            status: 'NOT_APPLICABLE',
            message:
              'ki-repo-website-content is not applicable: its repository declaration is absent. Detected Eleventy shape is handled by ki-repo coverage.'
          }
        ]
      : null

type MechanicalOptions = {
  overrideLevels?: readonly ViolationLevel[]
  conform?: (context: WebsiteContext) => void
  guidance?: string
  heuristic?: boolean
}

const mechanical = (
  code: string,
  title: string,
  description: string,
  level: ViolationLevel,
  audit: (context: WebsiteContext) => readonly AuditOutcome[],
  options: MechanicalOptions = {}
): RubricItem<WebsiteContext> => {
  const base = { code, title, description, sources: [SOURCE] as const }
  const shared = {
    level,
    ...(options.overrideLevels ? { overrideLevels: options.overrideLevels } : {}),
    ...(options.heuristic ? { heuristic: true } : {}),
    audit: { phase: 'INSPECT' as const, run: audit }
  }
  return options.conform
    ? {
        ...base,
        mechanical: {
          ...shared,
          remediation: { class: 'automatic' },
          conform: { phase: 'NORMALISE', run: options.conform }
        }
      }
    : {
        ...base,
        mechanical: {
          ...shared,
          remediation: {
            class: 'diagnostic',
            guidance:
              options.guidance ??
              'Inspect the affected website surface and apply the standard through a reviewable, site-owned change.'
          }
        }
      }
}

const judgment = (
  code: string,
  title: string,
  description: string,
  prompt: string,
  verdict: JudgmentVerdict
): RubricItem<WebsiteContext> => ({
  code,
  title,
  description,
  sources: [SOURCE],
  judgment: {
    scope: description,
    prompt,
    outcomes: ['conforming', 'revision required', 'design decision required'],
    guidance:
      'Revise the affected website surface to meet the standard, or record the owning design decision before accepting a deliberate exception.'
  },
  verdict
})

const one = (condition: boolean, pass: string, violation: string, subject?: string): readonly AuditOutcome[] => [
  { status: condition ? 'PASS' : 'VIOLATION', message: condition ? pass : violation, ...(subject ? { subject } : {}) }
]

const configRule = (
  code: string,
  title: string,
  description: string,
  level: ViolationLevel,
  pass: RegExp,
  passMessage: string,
  failMessage: string
): RubricItem<WebsiteContext> =>
  mechanical(code, title, description, level, (context) => {
    const matched = context.configSources.find((source) => pass.test(source.content))
    return (
      inactive(context) ??
      one(
        Boolean(matched),
        passMessage,
        failMessage,
        matched?.path ?? (context.cfgName ? context.siteAt(context.cfgName) : undefined)
      )
    )
  })

const script = (context: WebsiteContext, name: string): string | undefined => context.scripts[name]

const siteDistPath = (context: WebsiteContext): string =>
  context.siteRoot === '.' ? 'dist' : `${context.siteRoot}/dist`

const WEB_1 = mechanical(
  'WEB-1',
  'Eleventy dependency',
  '`@11ty/eleventy` `^3.x` is a dependency.',
  'FAIL',
  (context) =>
    inactive(context) ??
    one(
      /^\^3\./.test(context.deps['@11ty/eleventy'] ?? ''),
      `@11ty/eleventy ${context.deps['@11ty/eleventy']}`,
      '@11ty/eleventy not a dependency',
      context.packagePath
    )
)

const WEB_2 = mechanical(
  'WEB-2',
  'Eleventy rather than SPA stack',
  'Application-framework and React/Vite dependencies are absent.',
  'FAIL',
  (context) => {
    const stop = inactive(context)
    if (stop) return stop
    const found = ['astro', 'next', 'react', 'react-dom', 'vite', '@vitejs/plugin-react'].filter(
      (name) => context.deps[name]
    )
    return found.length
      ? found.map((name) => ({
          status: 'VIOLATION' as const,
          message: `${name} present — this skill governs Eleventy sites, not ${name}`,
          subject: context.packagePath
        }))
      : [{ status: 'PASS', message: 'no application-framework or React/Vite dependency', subject: context.packagePath }]
  }
)

const WEB_3 = mechanical(
  'WEB-3',
  'Native TypeScript runner',
  'TypeScript runner is declared in package scripts as modern Node or Bun; the legacy `tsx` runner is absent. Runtime execution remains separate evidence.',
  'WARN',
  (context) => {
    const stop = inactive(context)
    if (stop) return stop
    const usesTsx =
      context.deps.tsx !== undefined ||
      Object.values(context.scripts).some((value) => /tsx\/esm|--import\s+tsx/.test(value))
    const nativeRunner = Object.values(context.scripts).some((value) =>
      /\b(?:bun|node(?:\s+--experimental-strip-types)?)\b/.test(value)
    )
    return one(
      !usesTsx && nativeRunner,
      'package scripts declare a modern native TypeScript runner',
      usesTsx
        ? 'tsx detected (legacy TypeScript runner)'
        : 'no modern Bun or Node runner is declared in package scripts',
      context.packagePath
    )
  }
)

const WEB_4 = judgment(
  'WEB-4',
  'Nunjucks template engine',
  'Nunjucks is the HTML and Markdown template engine; content is Markdown and template logic is Nunjucks.',
  'Does the configuration use Nunjucks and keep content and template logic in their intended forms?',
  'mechanical-unbuilt'
)

const WEB_5 = judgment(
  'WEB-5',
  'Lucide icon source',
  'Lucide is delivered by passthrough and initialized client-side.',
  'Is Lucide the icon source and is it wired through the intended passthrough/client pattern?',
  'judgment'
)

const WEB_6 = mechanical(
  'WEB-6',
  'Site-root configuration',
  'One Eleventy configuration lives at the site root selected by `[skills.ki-repo-website].site-root`.',
  'FAIL',
  (context) => {
    const stop = inactive(context)
    if (stop) return stop
    if (!context.siteRoot)
      return [
        {
          status: 'VIOLATION',
          message: 'no valid site-root selected by [skills.ki-repo-website]'
        }
      ]
    if (!context.cfgName)
      return [
        {
          status: 'VIOLATION',
          message: `no physical eleventy.config.{ts,js,mjs,cjs} at selected site root ${context.siteRoot}/`
        }
      ]
    return [
      {
        status: 'PASS',
        message: `${context.siteAt(context.cfgName)} present at the selected site root`,
        subject: context.siteAt(context.cfgName)
      }
    ]
  }
)

const WEB_8 = mechanical(
  'WEB-8',
  'Workspace declaration',
  'The root package manifest declares a workspace covering the selected site root.',
  'FAIL',
  (context) => {
    const stop = inactive(context)
    if (stop) return stop
    if (!context.rootPackageOk)
      return [{ status: 'VIOLATION', message: 'root package.json unavailable or malformed', subject: 'package.json' }]
    if (context.siteRoot === '.')
      return [
        {
          status: 'VIOLATION',
          message: 'content website must use a selected application workspace rather than the repository root',
          subject: '.ki.toml'
        }
      ]
    return one(
      context.workspaceCoversSiteRoot,
      `root workspace declaration covers ${context.siteRoot}`,
      `root workspace declaration does not cover ${context.siteRoot}`,
      'package.json'
    )
  }
)

const WEB_9 = mechanical(
  'WEB-9',
  'Source layout',
  '`src/` has `_data/`, `_includes/layouts/`, `_includes/partials/`, and `assets/css/`.',
  'FAIL',
  (context) =>
    inactive(context) ??
    ['_data', '_includes/layouts', '_includes/partials', 'assets/css'].map((path) => ({
      status: context.isDir(context.siteAt('src', ...path.split('/'))) ? ('PASS' as const) : ('VIOLATION' as const),
      message: context.isDir(context.siteAt('src', ...path.split('/')))
        ? `src/${path}/ present`
        : `src/${path}/ missing`,
      subject: context.siteAt('src', ...path.split('/'))
    }))
)

const WEB_10 = judgment(
  'WEB-10',
  'Local script ownership',
  'The selected site workspace uses the content skill local script names without root `script_exclusions`, while the repository root owns public `ki:site:*` aliases.',
  'Does the selected site package keep the exact local script contract while the root exposes only the public `ki:site:*` seam?',
  'mechanical-unbuilt'
)

const WEB_11 = judgment(
  'WEB-11',
  'Typed structure data',
  'Navigation and ordering live in a typed `_data/*.ts` source.',
  'Does typed `_data` own navigation and ordering rather than repeated template literals?',
  'mechanical-unbuilt'
)

const WEB_12 = configRule(
  'WEB-12',
  'Portable URL transform',
  'Selected configuration sources include a transform that rewrites absolute internal URLs to relative URLs.',
  'FAIL',
  /toRelativeOutputUrl|explicit-index-links|addTransform[\s\S]*\brelative\(/,
  'portable dist URL transform present',
  'no absolute-to-relative URL transform'
)

const WEB_13 = configRule(
  'WEB-13',
  'TypeScript data extension',
  "Selected configuration sources register `addDataExtension('ts', …)`.",
  'WARN',
  /addDataExtension\(\s*["']ts["']/,
  "addDataExtension('ts') registered",
  "no addDataExtension('ts')"
)

const WEB_14 = configRule(
  'WEB-14',
  'JSON5 data extension',
  "Selected configuration sources register `addDataExtension('json5', …)`.",
  'WARN',
  /addDataExtension\(\s*["']json5["']/,
  "addDataExtension('json5') registered",
  "no addDataExtension('json5')"
)

const WEB_15 = configRule(
  'WEB-15',
  'Tailwind lifecycle hook',
  'Selected configuration sources use `eleventy.before` to compile Tailwind in build mode.',
  'WARN',
  /on\(\s*["']eleventy\.before["'][\s\S]*tailwindcss/,
  'Tailwind compiled through eleventy.before',
  'no eleventy.before hook invoking Tailwind'
)

const WEB_16 = configRule(
  'WEB-16',
  'CSS watch target',
  'Selected configuration sources use `addWatchTarget` to observe the compiled CSS.',
  'WARN',
  /addWatchTarget/,
  'addWatchTarget present',
  'no addWatchTarget for compiled CSS'
)

const WEB_17 = judgment(
  'WEB-17',
  'Configuration helpers',
  'Filters and ordered collections use the documented patterns where needed.',
  'Where the content needs them, do filters and ordered collections use the documented patterns?',
  'judgment'
)

const WEB_18 = mechanical('WEB-18', 'Config-less Tailwind', 'No `tailwind.config.*` exists.', 'FAIL', (context) => {
  const stop = inactive(context)
  if (stop) return stop
  const files = ['tailwind.config.js', 'tailwind.config.ts', 'tailwind.config.cjs', 'tailwind.config.mjs'].filter(
    (file) => context.has(file) || Boolean(context.siteRoot && context.has(context.siteRoot, file))
  )
  return one(files.length === 0, 'no tailwind.config.*', `config-less Tailwind expected; found ${files.join(', ')}`)
})

const WEB_19 = mechanical(
  'WEB-19',
  'Tailwind import pair',
  '`main.css` imports `tailwindcss`, then `tokens.css`.',
  'WARN',
  (context) => {
    const stop = inactive(context)
    if (stop) return stop
    const path = context.siteAt('src', 'assets', 'css', 'main.css')
    const css = context.read(path)
    if (!css) return [{ status: 'VIOLATION', level: 'FAIL', message: 'main.css missing', subject: path }]
    return [
      {
        status: /@import\s+["']tailwindcss["']/.test(css) ? 'PASS' : 'VIOLATION',
        message: /@import\s+["']tailwindcss["']/.test(css)
          ? 'main.css imports tailwindcss'
          : 'main.css does not import tailwindcss',
        subject: path
      },
      {
        status: /@import\s+["']\.\/tokens\.css["']/.test(css) ? 'PASS' : 'VIOLATION',
        message: /@import\s+["']\.\/tokens\.css["']/.test(css)
          ? 'main.css imports tokens.css'
          : 'main.css does not import tokens.css',
        subject: path
      }
    ]
  },
  { overrideLevels: ['FAIL'] }
)

const WEB_20 = mechanical(
  'WEB-20',
  'Token utility exposure',
  '`tokens.css` exposes variables through `@theme inline`.',
  'WARN',
  (context) => {
    const stop = inactive(context)
    if (stop) return stop
    const path = context.siteAt('src', 'assets', 'css', 'tokens.css')
    const css = context.read(path)
    return one(
      /@theme\s+inline/.test(css),
      'tokens.css exposes variables through @theme inline',
      css ? 'tokens.css has no @theme inline' : 'tokens.css missing',
      path
    )
  }
)

const WEB_21 = judgment(
  'WEB-21',
  'Semantic design tokens',
  'Semantic palette and self-hosted fonts follow the standard.',
  'Do semantic tokens and self-hosted fonts follow the standard rather than embedding arbitrary presentation values?',
  'judgment'
)

const WEB_22 = judgment(
  'WEB-22',
  'Template token use',
  'Templates consume semantic tokens without hard-coded hex values.',
  'Do templates consume semantic tokens without hard-coded hex colours?',
  'mechanical-unbuilt'
)

const WEB_23 = judgment(
  'WEB-23',
  'Markdown content',
  'Pages are Markdown with YAML front matter and sensible content folders.',
  'Are pages Markdown with YAML front matter and grouped into sensible content folders?',
  'judgment'
)

const WEB_24 = judgment(
  'WEB-24',
  'Folder data cascade',
  'Cascade files own repeated folder-level front matter.',
  'Do cascade data files own repeated folder-level front matter?',
  'judgment'
)

const WEB_25 = judgment(
  'WEB-25',
  'JSON5 validation',
  'Structured JSON5 is validated during the build.',
  'Where structured JSON5 exists, is it validated during the build and does invalid data stop the build?',
  'judgment'
)

const WEB_26 = mechanical(
  'WEB-26',
  'SEO metadata partial',
  'A `seo-meta` partial exists under `_includes/partials/`.',
  'WARN',
  (context) =>
    inactive(context) ??
    one(
      context.seoMeta,
      'seo-meta partial present',
      'no seo-meta partial under _includes/partials/',
      context.siteAt('src', '_includes', 'partials')
    )
)

const SEO_INCLUDE = /\{%-?\s*include\s+["'][^"']*seo-meta[^"']*["']/
const ROBOTS_NOINDEX = /<meta\s+name=["']robots["']\s+content=["'][^"']*noindex/i

const WEB_27 = mechanical(
  'WEB-27',
  'Site-wide SEO metadata',
  '`base.njk` includes the SEO partial.',
  'WARN',
  (context) => {
    const stop = inactive(context)
    if (stop) return stop
    if (!context.baseLayoutPath)
      return [{ status: 'NOT_APPLICABLE', message: 'no src/_includes/layouts/base.njk to include the SEO partial' }]
    return one(
      SEO_INCLUDE.test(context.read(context.baseLayoutPath)),
      'base.njk includes the seo-meta partial',
      'base.njk does not include the seo-meta partial',
      context.baseLayoutPath
    )
  },
  { guidance: 'Add `{% include "partials/seo-meta.njk" %}` to the `<head>` of `base.njk`.' }
)

const WEB_28 = mechanical(
  'WEB-28',
  'Noindex metadata',
  '`noindex` front matter emits robots metadata.',
  'WARN',
  (context) => {
    const stop = inactive(context)
    if (stop) return stop
    if (!context.noindexPages.length)
      return [{ status: 'NOT_APPLICABLE', message: 'no site page sets noindex: true in its front matter' }]
    const emitter = [context.seoMetaPath, context.baseLayoutPath].find(
      (path): path is string => path !== null && ROBOTS_NOINDEX.test(context.read(path))
    )
    return one(
      emitter !== undefined,
      `${emitter} emits robots noindex metadata for ${context.noindexPages.length} noindex page(s)`,
      `${context.noindexPages.length} page(s) set noindex but neither seo-meta nor base.njk emits a robots noindex meta tag: ${context.noindexPages.slice(0, 3).join(', ')}`,
      emitter ?? context.seoMetaPath ?? context.baseLayoutPath ?? undefined
    )
  },
  {
    heuristic: true,
    guidance:
      'Emit `<meta name="robots" content="noindex, nofollow">` from the seo-meta partial under `{% if noindex %}`, or drop the noindex front matter.'
  }
)

const WEB_29 = judgment(
  'WEB-29',
  'Public site discovery assets',
  'Public sites ship scoped discovery and application assets.',
  'Where the site is public, does it ship and scope the required discovery and application assets?',
  'judgment'
)

const WEB_30 = mechanical(
  'WEB-30',
  'Local build and development scripts',
  'The selected site package has a local `build` script invoking Eleventy and a local `ki:site:dev` script using `concurrently`.',
  'WARN',
  (context) => {
    const stop = inactive(context)
    if (stop) return stop
    const build = script(context, 'build')
    const development = script(context, 'ki:site:dev')
    return [
      build && /eleventy/.test(build)
        ? { status: 'PASS', message: 'build script invokes Eleventy', subject: context.packagePath }
        : {
            status: 'VIOLATION',
            level: 'FAIL',
            message: 'no build script invoking Eleventy',
            subject: context.packagePath
          },
      development && /concurrently/.test(development)
        ? { status: 'PASS', message: 'development script uses concurrently', subject: context.packagePath }
        : { status: 'VIOLATION', message: 'no concurrently development script', subject: context.packagePath }
    ]
  },
  { overrideLevels: ['FAIL'] }
)

const WEB_31 = mechanical(
  'WEB-31',
  'Local development script fan-out',
  'The local `ki:site:dev` script fans out to local `ki:site:dev:css` and `ki:site:dev:serve` scripts.',
  'WARN',
  (context) => {
    const stop = inactive(context)
    if (stop) return stop
    const development = script(context, 'ki:site:dev')
    return development && /concurrently/.test(development)
      ? ['ki:site:dev:css', 'ki:site:dev:serve'].map((part) => {
          const present = Boolean(script(context, part))
          const referenced = development.includes(part)
          return {
            status: present && referenced ? ('PASS' as const) : ('VIOLATION' as const),
            message:
              present && referenced
                ? `${part} present and referenced`
                : `${part} ${present ? 'is not referenced by ki:site:dev' : 'missing'}`,
            subject: context.packagePath
          }
        })
      : [{ status: 'NOT_APPLICABLE', message: 'development script has no concurrently fan-out' }]
  }
)

const WEB_32 = mechanical(
  'WEB-32',
  'Local cleanup script',
  'A local `clean` script is present in the selected site package.',
  'WARN',
  (context) =>
    inactive(context) ??
    one(Boolean(script(context, 'clean')), 'clean script present', 'no local clean script', context.packagePath)
)

const WEB_33 = mechanical(
  'WEB-33',
  'Dist ignore',
  'Generated site output is gitignored at the selected site-root path.',
  'FAIL',
  (context) => {
    const stop = inactive(context)
    if (stop) return stop
    const text = context.read('.gitignore')
    const distPath = siteDistPath(context)
    const escapedDistPath = distPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const correct = new RegExp(String.raw`^\s*/?${escapedDistPath}/?\s*$`, 'm').test(text)
    const globalDist = /^\s*dist\/?\s*$/m.test(text)
    if (correct || globalDist)
      return [{ status: 'PASS', message: `${distPath}/ is correctly gitignored`, subject: '.gitignore' }]
    return [{ status: 'VIOLATION', message: `${distPath}/ is not gitignored`, subject: '.gitignore' }]
  }
)

const WEB_34 = judgment(
  'WEB-34',
  'Portable generated links',
  'Built HTML contains portable relative internal links.',
  'Does the built HTML actually contain portable relative internal links?',
  'judgment'
)

const WEB_35 = mechanical(
  'WEB-35',
  'Generated dist boundary',
  '`dist/` is fully generated and never hand-edited: Git tracks no file under `<site-root>/dist`.',
  'FAIL',
  (context) => {
    const stop = inactive(context)
    if (stop) return stop
    const distPath = siteDistPath(context)
    if (context.trackedDist === null)
      return [{ status: 'NOT_APPLICABLE', message: 'Git cannot list tracked files for this target' }]
    return one(
      context.trackedDist.length === 0,
      `Git tracks no file under ${distPath}/`,
      `Git tracks ${context.trackedDist.length} generated file(s) under ${distPath}/: ${context.trackedDist.slice(0, 3).join(', ')}`,
      distPath
    )
  },
  {
    guidance:
      'Untrack the generated output with `git rm -r --cached <site-root>/dist`, keep it gitignored (WEB-33), and move any hand edits into the site source.'
  }
)

const WEB_36 = judgment(
  'WEB-36',
  'Hosting seam handoff',
  'The exact `<site-root>/dist` output is consumed by the separately selected hosting projection without claiming deployment or runtime success.',
  'Does the selected hosting projection consume `<site-root>/dist`, with parsed configuration and runtime/deployment evidence kept separate?',
  'judgment'
)

const WEB_37 = judgment(
  'WEB-37',
  'Volatile facts have one home',
  'Volatile versions and idioms have one canonical home.',
  'Do volatile facts live in package metadata or the standard rather than being scattered through implementation?',
  'judgment'
)

const WEB_38 = judgment(
  'WEB-38',
  'Current standard',
  'Mode REFRESH has recently confirmed the cited sources.',
  'Has Mode REFRESH confirmed the cited sources and updated the review record recently enough?',
  'judgment'
)

const WEB_39 = mechanical(
  'WEB-39',
  'Parseable package manifest',
  'The selected site package manifest is physical and parseable.',
  'FAIL',
  (context) =>
    inactive(context) ??
    one(
      context.packageOk,
      'package.json present and parseable',
      'package.json missing, unsafe, or unparseable',
      context.packagePath
    )
)

const WEB_40 = mechanical(
  'WEB-40',
  'Tailwind CLI dependency',
  '`@tailwindcss/cli` is a dependency.',
  'WARN',
  (context) =>
    inactive(context) ??
    one(
      Boolean(context.deps['@tailwindcss/cli']),
      `@tailwindcss/cli ${context.deps['@tailwindcss/cli']}`,
      '@tailwindcss/cli not a dependency',
      context.packagePath
    )
)

const WEB_41 = mechanical(
  'WEB-41',
  'Website opt-in',
  'Applicable sites declare `[skills.ki-repo-website-content]`.',
  'WARN',
  (context) =>
    inactive(context) ??
    one(
      Boolean(context.kiWebsiteTable),
      '[skills.ki-repo-website-content] table present',
      'no [skills.ki-repo-website-content] table in .ki.toml',
      '.ki.toml'
    )
)

const WEB_42 = mechanical(
  'WEB-42',
  'Website opt-in validation',
  'The marker table has no unknown keys.',
  'WARN',
  (context) => {
    const stop = inactive(context)
    if (stop) return stop
    if (!context.kiWebsiteTable)
      return [{ status: 'NOT_APPLICABLE', message: '[skills.ki-repo-website-content] table is absent' }]
    return context.overlayViolations.length
      ? context.overlayViolations.map((message) => ({
          status: 'VIOLATION' as const,
          message,
          subject: '.ki.toml'
        }))
      : [
          {
            status: 'PASS',
            message: '[skills.ki-repo-website-content] contains no unknown keys',
            subject: '.ki.toml'
          }
        ]
  }
)

export const WEB: RubricFamily<WebsiteContext, WebsiteContext> = {
  code: 'WEB',
  title: 'Eleventy website standard',
  description: 'The static-site stack, workspace layout, generated output, and sustainable operating boundary.',
  standard: SOURCE,
  selectContext: (context) => context,
  items: [
    WEB_1,
    WEB_2,
    WEB_3,
    WEB_4,
    WEB_5,
    WEB_6,
    WEB_8,
    WEB_9,
    WEB_10,
    WEB_11,
    WEB_12,
    WEB_13,
    WEB_14,
    WEB_15,
    WEB_16,
    WEB_17,
    WEB_18,
    WEB_19,
    WEB_20,
    WEB_21,
    WEB_22,
    WEB_23,
    WEB_24,
    WEB_25,
    WEB_26,
    WEB_27,
    WEB_28,
    WEB_29,
    WEB_30,
    WEB_31,
    WEB_32,
    WEB_33,
    WEB_34,
    WEB_35,
    WEB_36,
    WEB_37,
    WEB_38,
    WEB_39,
    WEB_40,
    WEB_41,
    WEB_42
  ]
}
