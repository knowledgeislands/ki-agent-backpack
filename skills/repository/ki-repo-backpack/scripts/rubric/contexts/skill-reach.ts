/**
 * Bot skill reach (SKILL-REACH a, SKILL-MINIMAL a): every Orca bot holds a minimal, computed skill set, and its home
 * links match it exactly. This module is the read-only engine REACH-1 audits with; the backpack's
 * `evals/skill-reach-check.ts` command prints the same report and alone carries the `--sync` relinking, which writes
 * into bot homes outside the repository.
 *
 * The computed set per bot in `<home>/.orca/bots/<bot>/bot.json` is CORE (`ki-agentic-bots`, `ki-work-package`,
 * `ki-authoring`, `ki-git`) plus, for each work package naming the bot in `ki-workers`, the skills the package's
 * `ki-primary-repository` (resolved through the local KI registry by its registered name; an id the registry does not
 * hold is reported) declares as `[skills.<name>]` tables in its `.ki.toml`: only those, never every skill of a backpack
 * and nothing from secondary repositories. Each name resolves in the shared backpack, then in the backpacks the
 * repository lists under `backpacks`, then in the repository's own `.agents/skills` or `.claude/skills`; a name found
 * nowhere is reported as unresolved. Loaded skills are the bot home's skills folder plus the host-wide one (Claude:
 * `~/.claude/skills`; Codex: `~/.agents/skills`, symlinks followed, `SKILL.md` required). Host-wide skills count as
 * loaded but are never part of the generated set.
 *
 * The check fails when a bot misses a computed skill, holds a backpack link outside its set (drift: a symlink into a
 * `*-agent-backpack` checkout or a repository's own skills folder), or declares a skill that cannot be resolved.
 * Separately it reads the rule maps (a BOTS.md rule applies to every bot, a soul rule to the bot named in its source
 * cell) and reports each rule target outside the computed set of a bot the rule applies to.
 */
import { existsSync, lstatSync, readdirSync, readFileSync, readlinkSync, realpathSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, dirname, join, relative, resolve, sep } from 'node:path'
import type { AuditOutcome } from '../../shared/rubric.ts'

export const CORE = ['ki-agentic-bots', 'ki-work-package', 'ki-authoring', 'ki-git'] as const
export const RULEMAP_PATH = 'work/cairn/cairn.apex/86-converge-bot-rules-into-skills.rulemaps.md'
const SHARED_BACKPACK = 'ki-agent-backpack'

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
    // An unreadable registry resolves nothing.
  }
  return out
}

/** A repository id such as `group/name`, or a URL: the registry's path for its name (last segment); undefined when unregistered. */
export function resolveRepo(id: string, registry: Registry): string | undefined {
  return registry.get(id.replace(/\/+$/, '').split('/').pop() as string)
}

export type Agent = 'claude' | 'codex'

type Rule = {
  /** The source cell's id, a BOTS.md line id or a soul's actor id. */
  source: string
  /** Bots the rule applies to; `all` for a BOTS.md rule. */
  scope: 'all' | string
  targets: string[]
}

type BotReach = {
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

type RuleTargetGap = {
  skill: string
  /** Distinct rules whose target this is, across the bots they apply to. */
  rules: number
  bots: string[]
}

export type Report = {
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

export const skillsSub = (agent: Agent): string => (agent === 'claude' ? '.claude/skills' : '.agents/skills')

function loadedSkills(home: string, botHome: string, agent: Agent): string[] {
  const sub = skillsSub(agent)
  return [...new Set([...skillsIn(join(home, sub)), ...skillsIn(join(botHome, sub))])].sort()
}

/** Parses the two tables of the rule map. Rows are `| source · … | rule | home links | disposition |`. */
function parseRuleMap(text: string): Rule[] {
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
function packagesByActor(store: string): Map<string, string[]> {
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

/** The `ki-primary-repository` front-matter value (a `group/name` id) of a package's `_index.md`. */
function packagePrimary(store: string, pkg: string): string | undefined {
  const path = join(store, 'work', pkg, '_index.md')
  if (!existsSync(path)) return undefined
  const front = /^---\n([\s\S]*?)\n---/.exec(readFileSync(path, 'utf8'))?.[1] ?? ''
  const value = /^ki-primary-repository:[ \t]*(\S+)/m.exec(front)?.[1]
  return value?.replace(/^["']|["']$/g, '')
}

type RepoDeclaration = {
  /** Table names under `[skills.<name>]`, subtables folded into their skill. */
  skills: string[]
  /** Backpack names from `repo.backpacks`, owner and URL prefix removed. */
  backpacks: string[]
}

/** Reads a `.ki.toml`: declared skills and listed backpacks. */
function readKiToml(path: string): RepoDeclaration {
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

/** A registered backpack's skill directories: skill name to directory. An unregistered backpack has none. */
function backpackSkills(registry: Registry, name: string): Map<string, string> {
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
  const checkout = resolveRepo(name, registry)
  const skillsDir = checkout ? join(checkout, 'skills') : ''
  if (skillsDir && existsSync(skillsDir)) walk(skillsDir, 0)
  return out
}

type Computed = {
  packageSkills: Record<string, string[]>
  sources: Record<string, string>
  unresolved: string[]
  primaries: string[]
}

/** Computed set of a bot beyond what the caller adds: core plus each primary repository's declared skills. */
function computeSet(
  store: string,
  packages: string[],
  warnings: string[],
  shared: Map<string, string>,
  registry: Registry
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
    const repo = resolveRepo(primary, registry)
    if (!repo) {
      warnings.push(`${pkg}: primary repository ${primary} is not in the KI registry`)
      continue
    }
    const toml = join(repo, '.ki.toml')
    if (!existsSync(repo)) {
      warnings.push(`${pkg}: primary repository ${primary} is registered at ${repo}, which does not exist`)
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
      .map((b) => ({ name: b, skills: backpackSkills(registry, b) }))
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

/** Whether a link target lies in a registered backpack checkout or a registered repository's own skills folder. */
export function isManagedTarget(target: string, registry: Registry): boolean {
  const abs = resolve(target)
  for (const [name, root] of registry) {
    const rel = relative(resolve(root), abs)
    if (rel === '' || rel.startsWith('..')) continue
    if (name.endsWith('-agent-backpack')) return true
    const parts = rel.split(sep)
    if ((parts[0] === '.agents' || parts[0] === '.claude') && parts[1] === 'skills' && parts.length > 2) return true
  }
  return false
}

export function isLink(path: string): boolean {
  try {
    return lstatSync(path).isSymbolicLink()
  } catch {
    return false
  }
}

export function linkTarget(path: string): string {
  return resolve(dirname(path), readlinkSync(path))
}

/** Names of managed symlinks (backpack or repository skills) in a folder. */
export function managedLinks(folder: string, registry: Registry): string[] {
  if (!existsSync(folder)) return []
  return readdirSync(folder).filter(
    (n) => isLink(join(folder, n)) && isManagedTarget(linkTarget(join(folder, n)), registry)
  )
}

export function check(store: string, home: string, registry: Registry): Report {
  const botsDir = join(home, '.orca', 'bots')
  const rules = parseRuleMap(readFileSync(join(store, RULEMAP_PATH), 'utf8'))
  const packages = packagesByActor(store)
  const shared = backpackSkills(registry, SHARED_BACKPACK)
  const bots: BotReach[] = []
  const warnings: string[] = []
  for (const bot of readdirSync(botsDir).sort()) {
    const botHome = join(botsDir, bot)
    const manifest = join(botHome, 'bot.json')
    if (!existsSync(manifest)) continue
    const agent: Agent =
      (JSON.parse(readFileSync(manifest, 'utf8')) as { agent?: string }).agent === 'codex' ? 'codex' : 'claude'
    const botPackages = packages.get(bot) ?? []
    const computed = computeSet(store, botPackages, warnings, shared, registry)
    const required = [...new Set<string>([...CORE, ...Object.keys(computed.packageSkills)])].sort()
    const loaded = loadedSkills(home, botHome, agent)
    const drift = new Set<string>()
    for (const folder of new Set(
      ['.claude/skills', '.agents/skills']
        .map((s) => join(botHome, s))
        .filter((d) => existsSync(d))
        .map((d) => realpathSync(d))
    ))
      for (const name of managedLinks(folder, registry)) if (!required.includes(name)) drift.add(name)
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

const count = (n: number, noun: string): string => `${n} ${noun}${n === 1 ? '' : 's'}`

/** The audit outcomes for one report: one finding per bot with a gap and per rule target outside a set. */
export function reachOutcomes(report: Report): AuditOutcome[] {
  const outcomes: AuditOutcome[] = []
  const gaps = report.bots.filter((b) => b.missing.length + b.drift.length + b.unresolved.length > 0)
  for (const b of gaps) {
    const parts = [
      b.missing.length > 0 ? `misses ${b.missing.join(', ')}` : '',
      b.drift.length > 0 ? `links ${b.drift.join(', ')} outside its set` : '',
      b.unresolved.length > 0 ? `declares ${b.unresolved.join(', ')}, which resolves nowhere` : ''
    ].filter(Boolean)
    outcomes.push({ status: 'VIOLATION', message: `bot ${b.bot} ${parts.join('; ')}` })
  }
  if (gaps.length === 0)
    outcomes.push({
      status: 'PASS',
      message: `every bot holds exactly its computed skill set (${count(report.bots.length, 'bot')})`
    })
  for (const g of report.ruleTargetsOutside)
    outcomes.push({
      status: 'VIOLATION',
      message: `rule-map target ${g.skill} lies outside the computed set of ${g.bots.join(', ')} (${count(g.rules, 'rule')})`
    })
  if (report.ruleTargetsOutside.length === 0)
    outcomes.push({
      status: 'PASS',
      message: `every rule-map target lies inside the set of each bot its rule applies to (${count(report.ruleCount, 'rule')})`
    })
  if (report.unmatchedActors.length > 0)
    outcomes.push({
      status: 'INFO',
      message: `actors with rules but no bot, so unchecked: ${report.unmatchedActors.join(', ')}`
    })
  for (const warning of report.warnings) outcomes.push({ status: 'INFO', message: warning })
  return outcomes
}

const sameDirectory = (left: string, right: string): boolean => {
  try {
    return realpathSync(left) === realpathSync(right)
  } catch {
    return false
  }
}

type SkillReachOptions = {
  repository: string
  userHome: string
  environment?: NodeJS.ProcessEnv
}

/**
 * REACH-1's evidence. It applies only where the audited repository is the registered shared backpack, a registered
 * checkout holds the rule map and the user home holds Orca bot homes; anywhere else, as in CI, it does not apply.
 */
export function inspectSkillReach({
  repository,
  userHome,
  environment = process.env
}: SkillReachOptions): AuditOutcome[] {
  const registry = readRegistry(registryPath(environment, userHome))
  const shared = registry.get(SHARED_BACKPACK)
  if (!shared || !sameDirectory(shared, repository))
    return [
      {
        status: 'NOT_APPLICABLE',
        message: `bot skill reach is checked only in the registered ${SHARED_BACKPACK} checkout`
      }
    ]
  const store = [...registry.values()].find((path) => existsSync(join(path, RULEMAP_PATH)))
  if (!store)
    return [{ status: 'NOT_APPLICABLE', message: `no registered checkout holds the rule map ${RULEMAP_PATH}` }]
  if (!existsSync(join(userHome, '.orca', 'bots')))
    return [{ status: 'NOT_APPLICABLE', message: 'this machine has no Orca bot homes' }]
  try {
    return reachOutcomes(check(store, userHome, registry))
  } catch (error) {
    return [{ status: 'VIOLATION', message: `the bot skill reach could not be read: ${(error as Error).message}` }]
  }
}
