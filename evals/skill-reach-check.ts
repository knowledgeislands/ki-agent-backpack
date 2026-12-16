/**
 * SKILL-REACH a gate (SKILL-MINIMAL a, change 86): every Orca bot holds a minimal, computed skill set, and its home
 * links match it exactly.
 *
 *   bun evals/skill-reach-check.ts [store] [--home <dir>] [--repos <dir>] [--registry <file>] [--json] [--sync]
 *
 * The computed set per bot in `<home>/.orca/bots/<bot>/bot.json` is CORE (`ki-agentic-bots`, `ki-work-package`,
 * `ki-authoring`, `ki-git`) plus, for each work package naming the bot in `ki-workers`, the skills the package's
 * `ki-primary-repository` (resolved through the local KI registry, `registry.toml` in the KI state folder, else under `--repos`, default `~/kis`) declares as `[skills.<name>]` tables in its
 * `.ki.toml`: only those, never every skill of a backpack and nothing from secondary repositories. Each name resolves
 * in `ki-agent-backpack`, then in the backpacks the repository lists under `backpacks` (`<group>/<name>` checkout),
 * then in the repository's own `.agents/skills` or `.claude/skills`; a name found nowhere is reported as unresolved.
 * Loaded skills are the bot home's skills folder plus the host-wide one (Claude: `~/.claude/skills`; Codex:
 * `~/.agents/skills`, symlinks followed, `SKILL.md` required). Host-wide skills count as loaded but are never part of
 * the generated set.
 *
 * The check fails when a bot misses a computed skill, holds a backpack link outside its set (drift: a symlink into a
 * `*-agent-backpack` checkout or a repository's own skills folder), or declares a skill that cannot be resolved.
 * Separately it reads the change 86 rule maps (a BOTS.md rule applies to every bot, a soul rule to the bot named in
 * its source cell) and reports each rule target outside the computed set of a bot the rule applies to, as distinct
 * target skills with counts, so the maps can be revised; that also fails the check.
 *
 * `--sync` rebuilds each home's links so the symlinks pointing into a backpack checkout or a repository's own skills
 * folder equal the computed set: it adds the missing and removes the extras, in the real `.claude/skills` and
 * `.agents/skills` folders (deduplicated). It never touches a real directory or a symlink pointing elsewhere, such as
 * a bot's own skills. It prints per bot the skills added and removed and the loaded count before and after.
 *
 * Exit 0 on pass, 1 on any failure, 2 on an unreadable input.
 */
import {
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  readlinkSync,
  realpathSync,
  statSync,
  symlinkSync,
  unlinkSync
} from 'node:fs'
import { homedir } from 'node:os'
import { basename, dirname, join, relative, resolve, sep } from 'node:path'

export const CORE = ['ki-agentic-bots', 'ki-work-package', 'ki-authoring', 'ki-git'] as const
export const RULEMAP_PATH = 'work/cairn/cairn.apex/86-converge-bot-rules-into-skills.rulemaps.md'
export const SHARED_BACKPACK = 'ki-agent-backpack'

/** Repository key to checkout path, from the local KI registry. */
export type Registry = Map<string, string>

/** The local KI registry file: `$KI_STATE_HOME`, else `$XDG_STATE_HOME/ki`, else `~/.local/state/ki`, `registry.toml`. */
export function registryPath(env: NodeJS.ProcessEnv = process.env, home: string = homedir()): string {
  const state = env.KI_STATE_HOME || join(env.XDG_STATE_HOME || join(home, '.local/state'), 'ki')
  return join(state, 'registry.toml')
}

/** Reads `[repositories.<key>] path = ...` from the registry; a missing or unreadable file gives an empty registry. */
export function readRegistry(path: string = registryPath()): Registry {
  const out: Registry = new Map()
  if (!existsSync(path)) return out
  try {
    const parsed = Bun.TOML.parse(readFileSync(path, 'utf8')) as { repositories?: Record<string, { path?: unknown }> }
    for (const [key, entry] of Object.entries(parsed.repositories ?? {}))
      if (typeof entry?.path === 'string') out.set(key, entry.path)
  } catch {
    // An unreadable registry falls back to the conventional layout.
  }
  return out
}

/** A repository id such as `personal/chezmoi`: the registry's path for its name (last segment), else `<root>/<id>`. */
export function resolveRepo(reposRoot: string, id: string, registry: Registry = new Map()): string {
  return registry.get(id.split('/').pop() as string) ?? join(reposRoot, id)
}

export type Agent = 'claude' | 'codex'

export interface Rule {
  /** The source cell's id, for example `B043` or `kitteth`. */
  source: string
  /** Bots the rule applies to; `all` for a BOTS.md rule. */
  scope: 'all' | string
  targets: string[]
}

export interface BotReach {
  bot: string
  agent: Agent
  packages: string[]
  /** Primary repositories of the bot's packages that were read. */
  primaries: string[]
  /** Skills loaded now: the home's folder plus the host-wide one. */
  loaded: string[]
  /** The computed set: core plus the skills the primary repositories declare. */
  required: string[]
  /** Declared skills with the repositories that declare them (core skills are not listed). */
  packageSkills: Record<string, string[]>
  /** Set members that resolve to a directory, with that directory. */
  sources: Record<string, string>
  missing: string[]
  /** Backpack or repository-skill links in the home that are outside the set. */
  drift: string[]
  /** Set members found in no backpack and no repository skills folder. */
  unresolved: string[]
}

export interface RuleTargetGap {
  skill: string
  /** Distinct rules whose target this is, across the bots they apply to. */
  rules: number
  bots: string[]
}

export interface Report {
  store: string
  bots: BotReach[]
  /** Soul-map actors with no Orca bot: their rules are not checked. */
  unmatchedActors: string[]
  ruleCount: number
  /** Rule-map targets outside the computed set of a bot the rule applies to. */
  ruleTargetsOutside: RuleTargetGap[]
  /** Missing repositories, `.ki.toml` files and backpack checkouts met while reading packages. */
  warnings: string[]
  /** No bot misses a skill, drifts or has an unresolved declaration. */
  setsOk: boolean
  ok: boolean
}

/** Skill names under a skills folder: each entry a directory (symlinks followed) holding a `SKILL.md`. */
export function skillsIn(dir: string): string[] {
  if (!existsSync(dir)) return []
  return readdirSync(dir)
    .filter((name) => {
      try {
        return statSync(join(dir, name)).isDirectory() && statSync(join(dir, name, 'SKILL.md')).isFile()
      } catch {
        return false
      }
    })
    .sort()
}

const skillsSub = (agent: Agent): string => (agent === 'claude' ? '.claude/skills' : '.agents/skills')

export function loadedSkills(home: string, botHome: string, agent: Agent): string[] {
  const sub = skillsSub(agent)
  return [...new Set([...skillsIn(join(home, sub)), ...skillsIn(join(botHome, sub))])].sort()
}

/** Parses the two tables of the rule map. Rows are `| source · … | rule | home links | disposition |`. */
export function parseRuleMap(text: string): Rule[] {
  const rules: Rule[] = []
  let section: 'bots' | 'souls' | undefined
  for (const line of text.split('\n')) {
    if (line.startsWith('## ')) {
      section = /^## BOTS\.md/.test(line) ? 'bots' : /^## Soul rules/.test(line) ? 'souls' : undefined
      continue
    }
    if (!section || !line.startsWith('| ')) continue
    const cells = line.split(/\s\|\s/)
    const source = /^\|\s+([A-Za-z0-9._-]+)\s+·/.exec(line)?.[1]
    if (!source || cells.length < 3) continue
    const targets = [...(cells[2] ?? '').matchAll(/skills\/(?:[^/)\s]+\/)*([a-z0-9-]+)\/SKILL\.md/g)].map(
      (m) => m[1] as string
    )
    if (targets.length === 0) continue
    rules.push({ source, scope: section === 'bots' ? 'all' : source.toLowerCase(), targets })
  }
  return rules
}

/** Bots named in `ki-workers` (as `actor:<id>`) of each `_index.md` under `work/`; returns package ids by actor. */
export function packagesByActor(store: string): Map<string, string[]> {
  const out = new Map<string, string[]>()
  const walk = (dir: string): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name)
      if (entry.isDirectory()) walk(path)
      else if (entry.name === '_index.md') {
        const front = /^---\n([\s\S]*?)\n---/.exec(readFileSync(path, 'utf8'))?.[1] ?? ''
        const workers = /^ki-workers:\n((?:[ \t]+.*\n?)*)/m.exec(front)?.[1] ?? ''
        const pkg = dir.slice(join(store, 'work').length + 1)
        for (const m of workers.matchAll(/id:\s*actor:([A-Za-z0-9._-]+)/g)) {
          const id = (m[1] as string).toLowerCase()
          out.set(id, [...(out.get(id) ?? []), pkg])
        }
      }
    }
  }
  if (existsSync(join(store, 'work'))) walk(join(store, 'work'))
  return out
}

/** The `ki-primary-repository` front-matter value (for example `tn/tn-principal`) of a package's `_index.md`. */
export function packagePrimary(store: string, pkg: string): string | undefined {
  const path = join(store, 'work', pkg, '_index.md')
  if (!existsSync(path)) return undefined
  const front = /^---\n([\s\S]*?)\n---/.exec(readFileSync(path, 'utf8'))?.[1] ?? ''
  const value = /^ki-primary-repository:[ \t]*(\S+)/m.exec(front)?.[1]
  return value?.replace(/^["']|["']$/g, '')
}

export interface RepoDeclaration {
  /** Table names under `[skills.<name>]`, subtables folded into their skill. */
  skills: string[]
  /** Backpack names from `repo.backpacks`, owner and URL prefix removed. */
  backpacks: string[]
}

/** Reads a `.ki.toml`: declared skills and listed backpacks. */
export function readKiToml(path: string): RepoDeclaration {
  const parsed = Bun.TOML.parse(readFileSync(path, 'utf8')) as {
    skills?: Record<string, unknown>
    repo?: { backpacks?: unknown }
  }
  const backpacks = Array.isArray(parsed.repo?.backpacks) ? parsed.repo.backpacks : []
  return {
    skills: Object.keys(parsed.skills ?? {}).sort(),
    backpacks: backpacks.map((b) =>
      basename(
        String(b)
          .replace(/\/+$/, '')
          .replace(/\.git$/, '')
      )
    )
  }
}

/** Backpack checkouts (`<root>/*<name>`) with their skill directories: skill name to directory, first found wins. */
export function backpackSkills(root: string, name: string): Map<string, string> {
  const out = new Map<string, string>()
  const walk = (dir: string, depth: number): void => {
    if (depth > 4) return
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (!entry.isDirectory() || entry.name.startsWith('.')) continue
      const path = join(dir, entry.name)
      if (existsSync(join(path, 'SKILL.md'))) {
        if (!out.has(entry.name)) out.set(entry.name, path)
      } else walk(path, depth + 1)
    }
  }
  if (!existsSync(root)) return out
  for (const group of readdirSync(root, { withFileTypes: true })) {
    const skillsDir = join(root, group.name, name, 'skills')
    if (group.isDirectory() && existsSync(skillsDir)) walk(skillsDir, 0)
  }
  return out
}

interface Computed {
  packageSkills: Record<string, string[]>
  sources: Record<string, string>
  unresolved: string[]
  primaries: string[]
}

/** Computed set of a bot beyond what the caller adds: core plus each primary repository's declared skills. */
export function computeSet(
  store: string,
  reposRoot: string,
  packages: string[],
  warnings: string[],
  shared: Map<string, string>,
  registry: Registry = new Map()
): Computed {
  const declared: Record<string, Set<string>> = {}
  const sources: Record<string, string> = {}
  const unresolved = new Set<string>()
  const primaries: string[] = []
  for (const name of CORE) {
    const dir = shared.get(name)
    if (dir) sources[name] = dir
    else unresolved.add(name)
  }
  for (const pkg of packages) {
    const primary = packagePrimary(store, pkg)
    if (!primary) {
      warnings.push(`${pkg}: no ki-primary-repository`)
      continue
    }
    if (primaries.includes(primary)) continue
    primaries.push(primary)
    const repo = resolveRepo(reposRoot, primary, registry)
    const toml = join(repo, '.ki.toml')
    if (!existsSync(repo)) {
      warnings.push(`${pkg}: primary repository ${primary} not found at ${repo}`)
      continue
    }
    if (!existsSync(toml)) {
      warnings.push(`${pkg}: ${primary} has no .ki.toml`)
      continue
    }
    let decl: RepoDeclaration
    try {
      decl = readKiToml(toml)
    } catch (error) {
      warnings.push(`${pkg}: ${primary}/.ki.toml unreadable: ${(error as Error).message}`)
      continue
    }
    const listed = decl.backpacks
      .filter((b) => b !== SHARED_BACKPACK)
      .map((b) => ({ name: b, skills: backpackSkills(reposRoot, b) }))
    for (const b of listed)
      if (b.skills.size === 0)
        warnings.push(`${pkg}: backpack ${b.name} (from ${primary}) has no local checkout skills`)
    for (const skill of decl.skills) {
      declared[skill] ??= new Set()
      declared[skill].add(primary)
      const found =
        shared.get(skill) ??
        listed.map((b) => b.skills.get(skill)).find((d) => d !== undefined) ??
        ['.agents/skills', '.claude/skills']
          .map((d) => join(repo, d, skill))
          .find((d) => existsSync(join(d, 'SKILL.md')))
      if (found) sources[skill] ??= found
      else unresolved.add(skill)
    }
  }
  for (const name of unresolved) if (sources[name]) unresolved.delete(name)
  return {
    packageSkills: Object.fromEntries(Object.entries(declared).map(([k, v]) => [k, [...v].sort()])),
    sources,
    unresolved: [...unresolved].sort(),
    primaries
  }
}

/** Whether a link target lies in a backpack checkout or a repository's own skills folder under the repositories root. */
export function isManagedTarget(target: string, reposRoot: string, registry: Registry = new Map()): boolean {
  const abs = resolve(target)
  for (const root of registry.values()) {
    const rel = relative(resolve(root), abs).split(sep)
    if (rel[0] === '.agents' || rel[0] === '.claude') if (rel[1] === 'skills' && rel.length > 2) return true
  }
  const rel = relative(resolve(reposRoot), resolve(target))
  if (rel.startsWith('..')) return false
  const parts = rel.split(sep)
  if (parts[1]?.endsWith('-agent-backpack')) return true
  return (parts[3] === 'skills' && (parts[2] === '.agents' || parts[2] === '.claude')) || false
}

function isLink(path: string): boolean {
  try {
    return lstatSync(path).isSymbolicLink()
  } catch {
    return false
  }
}

function linkTarget(path: string): string {
  return resolve(dirname(path), readlinkSync(path))
}

/** Real folders to sync for a bot: its `.claude/skills` and `.agents/skills`, deduplicated; the agent's own is made. */
function botFolders(botHome: string, agent: Agent): string[] {
  const folders = new Set<string>()
  for (const sub of ['.claude/skills', '.agents/skills'])
    if (existsSync(join(botHome, sub))) folders.add(realpathSync(join(botHome, sub)))
  if (folders.size === 0) {
    mkdirSync(join(botHome, skillsSub(agent)), { recursive: true })
    folders.add(realpathSync(join(botHome, skillsSub(agent))))
  }
  return [...folders]
}

/** Names of managed symlinks (backpack or repository skills) in a folder. */
function managedLinks(folder: string, reposRoot: string, registry: Registry): string[] {
  if (!existsSync(folder)) return []
  return readdirSync(folder).filter(
    (n) => isLink(join(folder, n)) && isManagedTarget(linkTarget(join(folder, n)), reposRoot, registry)
  )
}

export function check(
  store: string,
  home: string,
  reposRoot: string = join(homedir(), 'kis'),
  registry: Registry = new Map()
): Report {
  const botsDir = join(home, '.orca', 'bots')
  const rules = parseRuleMap(readFileSync(join(store, RULEMAP_PATH), 'utf8'))
  const packages = packagesByActor(store)
  const shared = backpackSkills(reposRoot, SHARED_BACKPACK)
  const bots: BotReach[] = []
  const warnings: string[] = []
  for (const bot of readdirSync(botsDir).sort()) {
    const botHome = join(botsDir, bot)
    const manifest = join(botHome, 'bot.json')
    if (!existsSync(manifest)) continue
    const agent: Agent =
      (JSON.parse(readFileSync(manifest, 'utf8')) as { agent?: string }).agent === 'codex' ? 'codex' : 'claude'
    const botPackages = packages.get(bot) ?? []
    const computed = computeSet(store, reposRoot, botPackages, warnings, shared, registry)
    const required = [...new Set<string>([...CORE, ...Object.keys(computed.packageSkills)])].sort()
    const loaded = loadedSkills(home, botHome, agent)
    const drift = new Set<string>()
    for (const folder of new Set(
      ['.claude/skills', '.agents/skills']
        .map((s) => join(botHome, s))
        .filter((d) => existsSync(d))
        .map((d) => realpathSync(d))
    ))
      for (const name of managedLinks(folder, reposRoot, registry)) if (!required.includes(name)) drift.add(name)
    bots.push({
      bot,
      agent,
      packages: botPackages,
      primaries: computed.primaries,
      packageSkills: computed.packageSkills,
      sources: computed.sources,
      loaded,
      required,
      missing: required.filter((s) => !loaded.includes(s) && !computed.unresolved.includes(s)),
      drift: [...drift].sort(),
      unresolved: computed.unresolved
    })
  }
  const botNames = new Set(bots.map((b) => b.bot))
  const unmatchedActors = [...new Set(rules.map((r) => r.scope).filter((s) => s !== 'all' && !botNames.has(s)))].sort()
  const gaps = new Map<string, { rules: Set<string>; bots: Set<string> }>()
  for (const rule of rules)
    for (const b of bots)
      if (rule.scope === 'all' || rule.scope === b.bot)
        for (const t of rule.targets)
          if (!b.required.includes(t)) {
            const g = gaps.get(t) ?? { rules: new Set<string>(), bots: new Set<string>() }
            g.rules.add(`${rule.scope}:${rule.source}`)
            g.bots.add(b.bot)
            gaps.set(t, g)
          }
  const ruleTargetsOutside = [...gaps]
    .map(([skill, g]) => ({ skill, rules: g.rules.size, bots: [...g.bots].sort() }))
    .sort((a, b) => b.rules - a.rules || a.skill.localeCompare(b.skill))
  const setsOk = bots.every((b) => b.missing.length === 0 && b.drift.length === 0 && b.unresolved.length === 0)
  return {
    store,
    bots,
    unmatchedActors,
    ruleCount: rules.length,
    ruleTargetsOutside,
    warnings: [...new Set(warnings)],
    setsOk,
    ok: setsOk && ruleTargetsOutside.length === 0
  }
}

export interface SyncResult {
  bot: string
  added: { skill: string; folder: string }[]
  removed: { skill: string; folder: string }[]
}

/** Rebuilds each home's backpack and repository-skill links to equal the computed set; leaves everything else alone. */
export function syncLinks(
  report: Report,
  home: string,
  reposRoot: string,
  registry: Registry = new Map()
): SyncResult[] {
  return report.bots.map((b) => {
    const botHome = join(home, '.orca', 'bots', b.bot)
    const hostWide = new Set(skillsIn(join(home, skillsSub(b.agent))))
    const result: SyncResult = { bot: b.bot, added: [], removed: [] }
    for (const folder of botFolders(botHome, b.agent)) {
      for (const name of managedLinks(folder, reposRoot, registry))
        if (!b.required.includes(name)) {
          unlinkSync(join(folder, name))
          result.removed.push({ skill: name, folder })
        }
      for (const skill of b.required) {
        const source = b.sources[skill]
        const target = join(folder, skill)
        if (!source || hostWide.has(skill)) continue
        if (isLink(target) && !existsSync(target) && isManagedTarget(linkTarget(target), reposRoot, registry))
          unlinkSync(target)
        if (existsSync(target) || isLink(target)) continue
        symlinkSync(source, target)
        result.added.push({ skill, folder })
      }
    }
    return result
  })
}

export function formatTable(report: Report): string {
  const rows = report.bots.map((b) => [
    b.bot,
    b.agent,
    String(b.loaded.length),
    b.required.filter((s) => !(CORE as readonly string[]).includes(s)).join(', ') || '-',
    b.missing.join(', ') || '-',
    b.drift.join(', ') || '-',
    b.unresolved.join(', ') || '-'
  ])
  const head = ['bot', 'agent', 'loaded', 'set beyond core', 'missing', 'drift', 'unresolved']
  const widths = head.map((h, i) => Math.max(h.length, ...rows.map((r) => (r[i] as string).length)))
  const fmt = (r: string[]): string =>
    r
      .map((c, i) => c.padEnd(widths[i] as number))
      .join('  ')
      .trimEnd()
  const bad = report.bots.filter((b) => b.missing.length + b.drift.length + b.unresolved.length > 0).length
  return [
    fmt(head),
    ...rows.map(fmt),
    '',
    `${report.bots.length} bots, ${bad} with gaps: ${report.setsOk ? 'PASS' : 'FAIL'}`,
    '',
    `rule targets outside bot sets (${report.ruleCount} rules read): ${report.ruleTargetsOutside.length === 0 ? 'none' : `${report.ruleTargetsOutside.length} skills: FAIL`}`,
    ...report.ruleTargetsOutside.map((g) => `  ${g.skill}: ${g.rules} rules, ${g.bots.length} bots`),
    ...(report.unmatchedActors.length > 0
      ? ['', `Actors with rules but no bot (unchecked): ${report.unmatchedActors.join(', ')}`]
      : []),
    ...report.warnings.map((w) => `warning: ${w}`),
    '',
    report.ok ? 'PASS' : 'FAIL'
  ].join('\n')
}

if (import.meta.main) {
  const args = process.argv.slice(2)
  const json = args.includes('--json')
  const homeAt = args.indexOf('--home')
  const home = homeAt >= 0 ? (args[homeAt + 1] as string) : homedir()
  const reposAt = args.indexOf('--repos')
  const reposRoot = reposAt >= 0 ? (args[reposAt + 1] as string) : join(homedir(), 'kis')
  const regAt = args.indexOf('--registry')
  const registry = readRegistry(regAt >= 0 ? (args[regAt + 1] as string) : registryPath())
  const store =
    args.find(
      (a, i) =>
        !a.startsWith('--') &&
        (homeAt < 0 || i !== homeAt + 1) &&
        (reposAt < 0 || i !== reposAt + 1) &&
        (regAt < 0 || i !== regAt + 1)
    ) ?? join(homedir(), 'kis/cairn/ki-cairn-store')
  try {
    let report = check(store, home, reposRoot, registry)
    if (args.includes('--sync')) {
      const before = new Map(report.bots.map((b) => [b.bot, b.loaded.length]))
      const results = syncLinks(report, home, reposRoot, registry)
      report = check(store, home, reposRoot, registry)
      for (const r of results) {
        const after = report.bots.find((b) => b.bot === r.bot)?.loaded.length
        const names = (l: SyncResult['added']): string => [...new Set(l.map((x) => x.skill))].join(', ') || '-'
        console.log(
          `${r.bot}: loaded ${before.get(r.bot)} -> ${after}; added ${names(r.added)}; removed ${names(r.removed)}`
        )
      }
    }
    console.log(json ? JSON.stringify(report, (k, v) => (k === 'sources' ? undefined : v), 2) : formatTable(report))
    process.exit(report.ok ? 0 : 1)
  } catch (error) {
    console.error(`skill-reach-check: ${(error as Error).message}`)
    process.exit(2)
  }
}
