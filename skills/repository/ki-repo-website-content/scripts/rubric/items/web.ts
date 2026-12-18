import { createHash } from 'node:crypto'
import { type Dirent, readdirSync } from 'node:fs'
import { basename, dirname, join, normalize } from 'node:path'
import type { AuditOutcome, JudgmentVerdict, RubricFamily, RubricItem, ViolationLevel } from '../../shared/rubric.ts'
import type { WebsiteContext } from '../contexts/website.ts'

const SOURCE = 'standard-eleventy-site.md'

/**
 * `content` items belong to the Eleventy and Tailwind stack and stand down for a declared static stack.
 * `shared` items apply to any site whose output hosting serves, so they still run for a static stack.
 * `seo` items check Eleventy's SEO partial for the default stack and the site's HTML pages for a static stack, so they
 * run for both and branch on `context.staticStack`.
 */
type ItemScope = 'content' | 'shared' | 'seo'

const inactive = (context: WebsiteContext, scope: ItemScope = 'content'): readonly AuditOutcome[] | null => {
  if (!context.available)
    return [{ status: 'VIOLATION', message: `target path is not a physical directory: ${context.target}` }]
  if (context.staticStack) {
    if (scope === 'shared') return null
    if (scope === 'seo') return null
    return [
      {
        status: 'NOT_APPLICABLE',
        message:
          'This item is specific to the Eleventy and Tailwind stack; [skills.ki-repo-website] declares stack = "static". Shared output checks still run.'
      }
    ]
  }
  return context.applicable
    ? null
    : [
        {
          status: 'NOT_APPLICABLE',
          message:
            'ki-repo-website-content is not applicable: its repository declaration is absent. Detected Eleventy shape is handled by ki-repo coverage.'
        }
      ]
}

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

const HTML_SKIP = new Set(['node_modules', 'dist', '.git'])
const MAX_PAGES = 500
const MAX_PAGE_BYTES = 1_000_000

const walkHtml = (context: WebsiteContext, directory: string, found: string[]): void => {
  if (found.length >= MAX_PAGES) return
  let entries: Dirent[]
  try {
    entries = readdirSync(join(context.target, directory), { withFileTypes: true })
  } catch {
    return
  }
  for (const entry of entries) {
    if (entry.isSymbolicLink() || entry.name.startsWith('.')) continue
    const child = directory === '.' ? entry.name : join(directory, entry.name)
    if (entry.isDirectory()) {
      if (!HTML_SKIP.has(entry.name)) walkHtml(context, child, found)
    } else if (entry.isFile() && /\.html?$/iu.test(entry.name)) found.push(child)
  }
}

/**
 * The HTML pages a site serves, read without Eleventy: a static stack's source pages, else the built `dist/`; the default
 * stack's built `dist/` only. Bounded in count and size; each page is `{ path, html }`.
 */
const sitePages = (context: WebsiteContext): readonly { path: string; html: string }[] => {
  const paths: string[] = []
  if (context.staticStack) walkHtml(context, context.siteAt('.'), paths)
  if (paths.length === 0) {
    const dist = siteDistPath(context)
    const built: string[] = []
    const gather = (directory: string): void => {
      let entries: Dirent[]
      try {
        entries = readdirSync(join(context.target, directory), { withFileTypes: true })
      } catch {
        return
      }
      for (const entry of entries) {
        if (built.length >= MAX_PAGES || entry.isSymbolicLink()) continue
        const child = join(directory, entry.name)
        if (entry.isDirectory()) gather(child)
        else if (entry.isFile() && /\.html?$/iu.test(entry.name)) built.push(child)
      }
    }
    gather(dist)
    paths.push(...built)
  }
  return paths
    .sort()
    .map((path) => ({ path, html: context.read(path) }))
    .filter(({ html }) => html.length > 0 && html.length <= MAX_PAGE_BYTES)
}

const noPages = (context: WebsiteContext): readonly AuditOutcome[] =>
  context.staticStack
    ? [
        {
          status: 'INFO',
          message:
            'Review required: no HTML page was found in the site source or its built dist/, so this area was not evaluated. Build the site and audit again, or review the pages by hand.'
        }
      ]
    : [{ status: 'NOT_APPLICABLE', message: 'no built HTML under dist/ to read' }]

/**
 * Start tags of real elements only, following HTML recovery rules so that nothing real is hidden. One scan skips
 * comments (ended by `-->` or `--!>`, with the abrupt `<!-->` and `<!--->`), bogus comments (`<!` or `<?` not opening a
 * comment, ended by the first `>`), CDATA sections only inside `svg` or `math` (anywhere else `<![CDATA[` is a bogus
 * comment), and the bodies of `script`, `style` and `textarea`, where `<img>` is text. An unterminated comment hides
 * only its own opening, as does an unterminated CDATA section, and `svg` or `math` counts as open only while a closing tag remains after it, so what follows is still read: when unsure the element is exposed, never hidden. `noscript`
 * and `template` content stays parsed. A tag's quoted attributes may hold `>`. Every page check shares this reader.
 */
const ATTRS = String.raw`(?:"[^"]*"|'[^']*'|[^'">])*`
const TOKEN = new RegExp(
  [
    String.raw`<!--(?:-?>|[\s\S]*?--!?>)`,
    String.raw`<!\[CDATA\[[\s\S]*?\]\]>`,
    String.raw`<!(?!--)[^>]*>|<\?[^>]*>`,
    String.raw`</([a-z][a-z0-9:-]*)\b${ATTRS}>`,
    String.raw`<([a-z][a-z0-9:-]*)\b${ATTRS}>`
  ].join('|'),
  'giu'
)
const RAW_TEXT = new Set(['script', 'style', 'textarea'])
const FOREIGN = new Set(['svg', 'math'])
const startTags = (html: string): readonly { name: string; tag: string }[] => {
  const found: { name: string; tag: string }[] = []
  const scan = new RegExp(TOKEN.source, TOKEN.flags)
  const open = new Map<string, number>()
  let unclosedForeign = false
  const foreign = () => [...open.values()].some((depth) => depth > 0)
  for (let match = scan.exec(html); match !== null; match = scan.exec(html)) {
    if (match[0].startsWith('<![CDATA[')) {
      // A section hides its body only inside closed foreign content; elsewhere what is hidden is the least a parser could.
      if (foreign() && match[0].endsWith(']]>')) continue
      scan.lastIndex =
        foreign() || unclosedForeign ? match.index + '<![CDATA['.length : match.index + match[0].indexOf('>') + 1
      continue
    }
    const closing = match[1]?.toLowerCase()
    if (closing !== undefined) {
      if (FOREIGN.has(closing)) open.set(closing, Math.max(0, (open.get(closing) ?? 0) - 1))
      continue
    }
    const name = match[2]?.toLowerCase()
    if (name === undefined) continue
    found.push({ name, tag: match[0] })
    if (FOREIGN.has(name) && !match[0].endsWith('/>')) {
      // Foreign content opens only while a close tag remains to end it; otherwise ordinary HTML rules apply.
      const depth = open.get(name) ?? 0
      const closes = html.slice(scan.lastIndex).match(new RegExp(`</${name}\\b`, 'giu'))?.length ?? 0
      if (closes > depth) open.set(name, depth + 1)
      else unclosedForeign = true
    }
    if (RAW_TEXT.has(name)) {
      const close = new RegExp(`</${name}\\b`, 'iu')
      const end = close.exec(html.slice(scan.lastIndex))
      scan.lastIndex = end === null ? html.length : scan.lastIndex + end.index
    }
  }
  return found
}
const tagsOf = (html: string, tag: string): readonly string[] =>
  startTags(html)
    .filter(({ name }) => name === tag)
    .map(({ tag: text }) => text)
const attribute = (tag: string, name: string): string | null =>
  new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'iu')
    .exec(tag)
    ?.slice(1)
    .find((v) => v !== undefined) ?? null
const metaContent = (html: string, name: string): string | null => {
  for (const tag of tagsOf(html, 'meta'))
    if (attribute(tag, 'name')?.toLowerCase() === name) return attribute(tag, 'content')
  return null
}

/** One outcome per failing page (at most ten), or a single PASS naming how many pages were read. */
const pageRule = (
  context: WebsiteContext,
  what: string,
  problem: (page: { path: string; html: string }) => string | null
): readonly AuditOutcome[] => {
  const pages = sitePages(context)
  if (pages.length === 0) return noPages(context)
  const failing = pages.flatMap((page) => {
    const found = problem(page)
    return found ? [{ page, found }] : []
  })
  if (failing.length === 0) return [{ status: 'PASS', message: `${pages.length} page(s) ${what}` }]
  return [
    ...failing
      .slice(0, 10)
      .map(({ page, found }) => ({ status: 'VIOLATION' as const, message: found, subject: page.path })),
    ...(failing.length > 10
      ? [{ status: 'VIOLATION' as const, message: `${failing.length - 10} more page(s) fail the same check` }]
      : [])
  ]
}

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

/** A data-extension rule: applies only where the site keeps data files of that kind under `src/_data`. */
const dataExtensionRule = (code: string, title: string, extension: 'ts' | 'json5'): RubricItem<WebsiteContext> =>
  mechanical(
    code,
    title,
    `Where \`src/_data\` holds \`.${extension}\` files, selected configuration sources register \`addDataExtension('${extension}', …)\`.`,
    'WARN',
    (context) => {
      const stop = inactive(context)
      if (stop) return stop
      if (!context.dataFiles.some((path) => path.endsWith(`.${extension}`)))
        return [
          {
            status: 'NOT_APPLICABLE',
            message: `no .${extension} data files under src/_data, so no data extension is needed`,
            subject: context.siteAt('src', '_data')
          }
        ]
      const matched = context.configSources.find((source) =>
        new RegExp(`addDataExtension\\(\\s*["']${extension}["']`).test(source.content)
      )
      return one(
        Boolean(matched),
        `addDataExtension('${extension}') registered`,
        `.${extension} data files present but no addDataExtension('${extension}')`,
        matched?.path ?? (context.cfgName ? context.siteAt(context.cfgName) : undefined)
      )
    }
  )

const WEB_13 = dataExtensionRule('WEB-13', 'TypeScript data extension', 'ts')

const WEB_14 = dataExtensionRule('WEB-14', 'JSON5 data extension', 'json5')

/** The text of the `build` script and of each package script it runs through `bun|npm|pnpm|yarn run <name>`. */
const buildChain = (context: WebsiteContext): readonly string[] => {
  const build = script(context, 'build')
  if (!build) return []
  const referenced = [...build.matchAll(/\b(?:bun|npm|pnpm|yarn)\s+run\s+([\w:.-]+)/g)].map((match) => match[1] ?? '')
  return [build, ...referenced.map((name) => script(context, name) ?? '')]
}

const WEB_15 = mechanical(
  'WEB-15',
  'Tailwind lifecycle hook',
  'Tailwind is compiled in build mode, through `eleventy.before` in the selected configuration sources or through a script in the package `build` chain.',
  'WARN',
  (context) => {
    const stop = inactive(context)
    if (stop) return stop
    const hook = context.configSources.find((source) =>
      /on\(\s*["']eleventy\.before["'][\s\S]*tailwindcss/.test(source.content)
    )
    if (hook) return [{ status: 'PASS', message: 'Tailwind compiled through eleventy.before', subject: hook.path }]
    const chained = buildChain(context).some((text) => /\btailwindcss\b/.test(text))
    return one(
      chained,
      'Tailwind compiled through the package build script chain',
      'no eleventy.before hook or build script invoking Tailwind',
      chained ? context.packagePath : context.cfgName ? context.siteAt(context.cfgName) : undefined
    )
  }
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

/** SHA-256 of a file's text, as a vendoring lock records it. */
const sha256 = (text: string): string => createHash('sha256').update(text).digest('hex')

/** The `files` a root `<tool>-lock.json` records for each vendored package: package name, then path inside the package, then hash. */
const lockedFiles = (context: WebsiteContext): ReadonlyMap<string, ReadonlyMap<string, string>> => {
  const locked = new Map<string, Map<string, string>>()
  let locks: string[] = []
  try {
    locks = readdirSync(context.target).filter((name) => name.endsWith('-lock.json'))
  } catch {
    return locked
  }
  const hashes = (value: unknown): Map<string, string> => {
    const map = new Map<string, string>()
    if (value && typeof value === 'object' && !Array.isArray(value))
      for (const [path, hash] of Object.entries(value)) if (typeof hash === 'string') map.set(path, hash)
    return map
  }
  for (const lock of locks)
    try {
      const parsed = JSON.parse(context.read(lock)) as { package?: unknown; packages?: unknown; files?: unknown }
      if (typeof parsed.package === 'string') locked.set(parsed.package, hashes(parsed.files))
      else if (Array.isArray(parsed.packages) && parsed.files && typeof parsed.files === 'object')
        for (const name of parsed.packages)
          if (typeof name === 'string') locked.set(name, hashes((parsed.files as Record<string, unknown>)[name]))
    } catch {}
  return locked
}

/** A stylesheet with its block comments removed, so a commented-out import proves nothing. */
const withoutCssComments = (css: string): string => css.replace(/\/\*[\s\S]*?\*\//g, '')

/** A configuration source with its comments removed, so a commented-out call proves nothing. */
const withoutComments = (source: string): string =>
  source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:"'`\\])\/\/.*$/gm, '$1')

/** The `addPassthroughCopy({ '<source>': '<assets/...>' })` pairs a configuration source makes, and only those. */
const passthroughPairs = (source: string): readonly (readonly [string, string])[] =>
  [...withoutComments(source).matchAll(/addPassthroughCopy\(\s*\{([^}]*)\}/g)].flatMap((call) =>
    [...(call[1] ?? '').matchAll(/["']([^"']+)["']\s*:\s*["'](assets\/[^"']+)["']/g)].flatMap((pair) =>
      pair[1] && pair[2] ? [[pair[1], pair[2]] as const] : []
    )
  )

/**
 * The vendored package a site's `main.css` builds its design on: an `@import` that resolves, directly or through a passthrough
 * copy the build makes with `addPassthroughCopy`, to a `tokens.css` under `packages/<name>/` whose text hashes to the value the
 * root `<tool>-lock.json` records for it. Only such a verified shared tokens file stands in for the Tailwind import pair and
 * `@theme inline`; any other imported package stylesheet, an unlisted file, an edited copy or a bare string pair does not.
 */
const vendoredDesignImport = (context: WebsiteContext, mainCssPath: string, css: string): string | null => {
  const locked = lockedFiles(context)
  if (locked.size === 0) return null
  const served = new Map<string, string>()
  for (const source of context.configSources)
    for (const [from, to] of passthroughPairs(source.content))
      served.set(
        normalize(join(context.siteAt('src'), to)).replaceAll('\\', '/'),
        normalize(join(context.siteRoot, from)).replaceAll('\\', '/')
      )
  for (const match of withoutCssComments(css).matchAll(/@import\s+(?:url\(\s*)?(?:["']([^"']+)["']|([^\s"')]+))/g)) {
    const resolved = normalize(join(dirname(mainCssPath), match[1] ?? match[2] ?? '')).replaceAll('\\', '/')
    const source = resolved.startsWith('packages/') ? resolved : (served.get(resolved) ?? '')
    const found = /^packages\/([^/]+)\/(.+)$/.exec(source)
    const name = found?.[1]
    const inside = found?.[2]
    if (!name || !inside || basename(inside) !== 'tokens.css' || !context.has(source)) continue
    const expected = locked.get(name)?.get(inside)
    if (expected && expected === sha256(context.read(source))) return name
  }
  return null
}

/** The vendored package a site's `main.css` is plain CSS on, when it imports no Tailwind: the same evidence WEB-19 and WEB-20 stand down on. */
const plainStylesheet = (context: WebsiteContext): string | null => {
  const path = context.siteAt('src', 'assets', 'css', 'main.css')
  const css = context.read(path)
  return !css || /@import\s+["']tailwindcss["']/.test(withoutCssComments(css))
    ? null
    : vendoredDesignImport(context, path, css)
}

const WEB_19 = mechanical(
  'WEB-19',
  'Tailwind import pair',
  '`main.css` imports `tailwindcss`, then `tokens.css`, unless it imports a vendored `tokens.css` that its lock verifies.',
  'WARN',
  (context) => {
    const stop = inactive(context)
    if (stop) return stop
    const path = context.siteAt('src', 'assets', 'css', 'main.css')
    const css = context.read(path)
    if (!css) return [{ status: 'VIOLATION', level: 'FAIL', message: 'main.css missing', subject: path }]
    const vendored = /@import\s+["']tailwindcss["']/.test(withoutCssComments(css))
      ? null
      : vendoredDesignImport(context, path, css)
    if (vendored)
      return [
        {
          status: 'NOT_APPLICABLE',
          message: `main.css is built on the vendored ${vendored} units, which own the tokens; it has no Tailwind import to pair.`,
          subject: path
        }
      ]
    return [
      {
        status: /@import\s+["']tailwindcss["']/.test(withoutCssComments(css)) ? 'PASS' : 'VIOLATION',
        message: /@import\s+["']tailwindcss["']/.test(withoutCssComments(css))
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
  '`tokens.css` exposes variables through `@theme inline`, unless `main.css` imports a vendored `tokens.css` that its lock verifies.',
  'WARN',
  (context) => {
    const stop = inactive(context)
    if (stop) return stop
    const path = context.siteAt('src', 'assets', 'css', 'tokens.css')
    const css = context.read(path)
    const mainPath = context.siteAt('src', 'assets', 'css', 'main.css')
    const main = context.read(mainPath)
    const vendored = /@import\s+["']tailwindcss["']/.test(withoutCssComments(main))
      ? null
      : vendoredDesignImport(context, mainPath, main)
    if (vendored)
      return [
        {
          status: 'NOT_APPLICABLE',
          message: `main.css is built on the vendored ${vendored} units, whose tokens tokens.css bridges rather than exposes to Tailwind utilities.`,
          subject: path
        }
      ]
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
  'A `seo-meta` partial exists under `_includes/partials/`; a static stack instead needs every HTML page to carry a title and a meta description.',
  'WARN',
  (context) => {
    const stop = inactive(context, 'seo')
    if (stop) return stop
    if (context.staticStack)
      return pageRule(context, 'carry a title and a meta description', ({ html }) => {
        const title = /<title\b[^>]*>\s*([^<]*?)\s*<\/title>/iu.exec(html)?.[1]
        if (!title) return 'page has no non-empty <title>'
        return metaContent(html, 'description')?.trim() ? null : 'page has no non-empty meta description'
      })
    return one(
      context.seoMeta,
      'seo-meta partial present',
      'no seo-meta partial under _includes/partials/',
      context.siteAt('src', '_includes', 'partials')
    )
  }
)

const SEO_INCLUDE = /\{%-?\s*include\s+["'][^"']*seo-meta[^"']*["']/
const ROBOTS_NOINDEX = /<meta\s+name=["']robots["']\s+content=["'][^"']*noindex/i

const WEB_27 = mechanical(
  'WEB-27',
  'Site-wide SEO metadata',
  '`base.njk` includes the SEO partial; a static stack instead needs every HTML page to declare a document language and a viewport.',
  'WARN',
  (context) => {
    const stop = inactive(context, 'seo')
    if (stop) return stop
    if (context.staticStack)
      return pageRule(context, 'declare a document language and a viewport', ({ html }) => {
        const root = tagsOf(html, 'html')[0]
        if (!root || !attribute(root, 'lang')?.trim()) return 'page has no lang attribute on <html>'
        return metaContent(html, 'viewport')?.trim() ? null : 'page has no meta viewport'
      })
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
  '`noindex` front matter emits robots metadata; a static stack instead needs every robots meta tag to hold valid directives.',
  'WARN',
  (context) => {
    const stop = inactive(context, 'seo')
    if (stop) return stop
    if (context.staticStack)
      return pageRule(context, 'carry no malformed robots directive', ({ html }) => {
        const robots = metaContent(html, 'robots')
        if (robots === null) return null
        const valid =
          /^(?:index|noindex|follow|nofollow|none|all|noarchive|nosnippet|noimageindex|notranslate|max-[a-z-]+:\s*[-\w]+|unavailable_after:[^,]+)$/iu
        const bad = robots
          .split(',')
          .map((token) => token.trim())
          .filter((token) => token.length > 0 && !valid.test(token))
        return bad.length > 0 ? `robots meta has unknown directive(s): ${bad.join(', ')}` : null
      })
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
  'The selected site package has a local `build` script invoking Eleventy and a local `ki:site:dev` script using `concurrently`, which a plain stylesheet on a lock-verified vendored `tokens.css`, with no CSS watcher, does not need.',
  'WARN',
  (context) => {
    const stop = inactive(context)
    if (stop) return stop
    const build = script(context, 'build')
    const development = script(context, 'ki:site:dev')
    const plain = plainStylesheet(context)
    return [
      build && /eleventy/.test(build)
        ? { status: 'PASS', message: 'build script invokes Eleventy', subject: context.packagePath }
        : {
            status: 'VIOLATION',
            level: 'FAIL',
            message: 'no build script invoking Eleventy',
            subject: context.packagePath
          },
      plain
        ? development
          ? {
              status: 'PASS',
              message: `development script present; the plain stylesheet on the vendored ${plain} units needs no CSS watcher to run beside the server`,
              subject: context.packagePath
            }
          : { status: 'VIOLATION', message: 'no ki:site:dev development script', subject: context.packagePath }
        : development && /concurrently/.test(development)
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
    inactive(context, 'shared') ??
    one(Boolean(script(context, 'clean')), 'clean script present', 'no local clean script', context.packagePath)
)

const WEB_33 = mechanical(
  'WEB-33',
  'Dist ignore',
  'Generated site output is gitignored at the selected site-root path.',
  'FAIL',
  (context) => {
    const stop = inactive(context, 'shared')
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
    const stop = inactive(context, 'shared')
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
    inactive(context, 'shared') ??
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
  '`@tailwindcss/cli` is a dependency, unless `main.css` is plain CSS on a lock-verified vendored `tokens.css`.',
  'WARN',
  (context) => {
    const stop = inactive(context)
    if (stop) return stop
    const plain = plainStylesheet(context)
    if (plain && !context.deps['@tailwindcss/cli'])
      return [
        {
          status: 'NOT_APPLICABLE',
          message: `main.css is plain CSS on the vendored ${plain} units; no Tailwind CLI compiles it.`,
          subject: context.packagePath
        }
      ]
    return one(
      Boolean(context.deps['@tailwindcss/cli']),
      `@tailwindcss/cli ${context.deps['@tailwindcss/cli']}`,
      '@tailwindcss/cli not a dependency',
      context.packagePath
    )
  }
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

const WEB_43 = mechanical(
  'WEB-43',
  'Image alternative text',
  "Every `<img>` in the site pages carries an `alt` attribute, empty only for decoration. The pages are the static stack's source HTML, or the built `dist/` of either stack. Only real elements are read, by HTML recovery rules: text inside comments, `script`, `style`, `textarea` and CDATA in `svg` or `math` is not.",
  'WARN',
  (context) => {
    const stop = inactive(context, 'shared')
    if (stop) return stop
    return pageRule(context, 'give every image an alt attribute', ({ html }) => {
      const missing = tagsOf(html, 'img').filter((tag) => attribute(tag, 'alt') === null)
      return missing.length > 0 ? `${missing.length} <img> element(s) have no alt attribute` : null
    })
  }
)

const WEB_44 = mechanical(
  'WEB-44',
  'Safe external references',
  'Site pages load no `http://` script, stylesheet or frame, and a link opening a new tab carries `rel="noopener"` or `rel="noreferrer"`. The pages are read as for WEB-43.',
  'WARN',
  (context) => {
    const stop = inactive(context, 'shared')
    if (stop) return stop
    return pageRule(context, 'load no insecure resource and open new tabs safely', ({ html }) => {
      const insecure = [...tagsOf(html, 'script'), ...tagsOf(html, 'iframe')].filter((tag) =>
        /^http:\/\//iu.test(attribute(tag, 'src') ?? '')
      )
      const sheets = tagsOf(html, 'link').filter(
        (tag) => /stylesheet/iu.test(attribute(tag, 'rel') ?? '') && /^http:\/\//iu.test(attribute(tag, 'href') ?? '')
      )
      if (insecure.length + sheets.length > 0) return `${insecure.length + sheets.length} resource(s) load over http://`
      const unsafe = tagsOf(html, 'a').filter(
        (tag) =>
          attribute(tag, 'target')?.toLowerCase() === '_blank' &&
          !/noopener|noreferrer/iu.test(attribute(tag, 'rel') ?? '')
      )
      return unsafe.length > 0 ? `${unsafe.length} target="_blank" link(s) lack rel="noopener"` : null
    })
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
    WEB_42,
    WEB_43,
    WEB_44
  ]
}
