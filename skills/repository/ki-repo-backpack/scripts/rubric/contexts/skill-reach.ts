/**
 * Bot skill reach: every Orca bot holds a minimal, computed skill set, and its home
 * links match it exactly. This module is the read-only engine REACH-1 audits with; the backpack's
 * `evals/skill-reach-check.ts` command prints the same report and alone carries the `--sync` relinking, which writes
 * into bot homes outside the repository.
 *
 * Each bot home `<home>/.orca/bots/<folder>/bot.json` is matched to its roster actor, `<store>/roster/actors/<id>/`: the
 * folder name, less a trailing `-<Orca id>` suffix (a UUID), must equal the actor id exactly, and where both the roster
 * entry's `ki-orca-id` and the manifest's `id` are present they must agree, and no other actor may hold that id. A home
 * matching no actor, two homes matching one actor, or an id that disagrees is a home finding, fails the check, and
 * `--sync` leaves that home alone.
 *
 * The computed set per bot is CORE (`ki-agentic-bots`, `ki-work-package`, `ki-authoring`, `ki-git`), plus the skills
 * the core file points to (each backticked name that resolves to a skill and each `skills/…/<name>/SKILL.md` link,
 * which must resolve), plus, for each work package naming the actor in `ki-workers`, the skills the package's
 * `ki-primary-repository` (resolved through the local KI registry by its registered name; an id the registry does not
 * hold is reported) declares as `[skills.<name>]` tables in its `.ki.toml`: only those, never every skill of a backpack
 * and nothing from secondary repositories. A core-file name resolves in the shared backpack, then in the store's own
 * `.agents/skills` or `.claude/skills`. A declared name resolves in the shared backpack, then in the backpacks the
 * repository lists under `backpacks`, then in the repository's own `.agents/skills` or `.claude/skills`; a name found
 * nowhere is reported as unresolved. The core is the store's `BOTS.md`, the bots' shared bootstrap, and its
 * `BINDINGS.md`, the local bindings every wake reads in full; `check`'s `core` option names another file in place of
 * `BOTS.md` and its `bindings` option another in place of `BINDINGS.md`, and a file absent from the store adds no
 * pointers. Loaded
 * skills are the bot home's skills folder plus the host-wide one (Claude: `~/.claude/skills`; Codex:
 * `~/.agents/skills`, symlinks followed, `SKILL.md` required). Host-wide skills count as loaded but are never part of
 * the generated set.
 *
 * The check fails when a bot misses a computed skill, holds a backpack link outside its set (drift: a symlink into a
 * `*-agent-backpack` checkout or a repository's own skills folder), or declares a skill that cannot be resolved, and
 * on any home finding. Separately, where the store still holds the rule map, it reads it (a BOTS.md rule applies to
 * every bot, a soul rule to the actor named in its source cell) and reports each rule target outside the computed set
 * of a bot the rule applies to; a store without the rule map has no rule targets to check. An actor with rules but no
 * home on this machine is reported, not failed: it may live on another machine. Given the `ki` command's retired-skill
 * list, a retired name the shared backpack no longer provides that a set names or a home links is neither missing,
 * unresolved nor drift: it is a warning naming its successor. A retired name the shared backpack still provides, and
 * every name without the list, is judged like any other.
 *
 * Binding topic files, `bindings/*.md`, hold the local detail a bot reads by path when its job touches the topic. Each
 * opens with front matter: `ki-read-when` and `ki-binding-ids` (required), `ki-triggers` and `ki-skills`. A topic file
 * fails when its front matter or either required key is missing, when an id it holds is held by another topic file or
 * by the core's own `ki-binding-ids`, when the core (`BINDINGS.md`) never names it, when a `ki-skills` name resolves to
 * no skill, or when the core's id index puts one of its ids elsewhere; the core naming a topic file that does not exist
 * fails too. A link cited by an id, such as `[L6](BINDINGS.md)`, in `BOTS.md`, `BINDINGS.md` or a topic file fails when
 * it points anywhere but the file now holding that id. A topic's `ki-skills` never join a bot's set: a name outside a
 * set is reported, not failed. A store with no `bindings/` folder has no topics and no topic findings.
 */
import { existsSync, lstatSync, readdirSync, readFileSync, readlinkSync, realpathSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, dirname, join, relative, resolve, sep } from 'node:path'
import type { AuditOutcome, RetiredSkillTable } from '../../shared/rubric.ts'

export const CORE = ['ki-agentic-bots', 'ki-work-package', 'ki-authoring', 'ki-git'] as const
export const RULEMAP_PATH = 'work/cairn/cairn.apex/86-converge-bot-rules-into-skills.rulemaps.md'
/** The store's shared bootstrap for its bots, read as the core file unless another is named. */
export const CORE_FILE = 'BOTS.md'
/** The store's core local bindings, read with `BOTS.md` on every wake. */
export const BINDINGS_FILE = 'BINDINGS.md'
/** The folder of binding topic files, each read by path when a job touches its topic. */
export const BINDINGS_DIR = 'bindings'
const STORE = 'ki-cairn-store'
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
  /** The home's folder name under `.orca/bots`. */
  bot: string
  /** The roster actor the home matches; for an unmatched home, its folder name less any Orca id suffix. */
  actor: string
  /** Whether the home matched exactly one roster actor (always true when the store has no roster). */
  matched: boolean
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
  /** Retired skills the set names, each with its successor; never missing, drift or unresolved. */
  retired: RetiredSkillTable[]
  /** Retired skills the home still links, each with its successor; never drift. */
  retiredLinks: RetiredSkillTable[]
}

type RuleTargetGap = {
  skill: string
  /** Distinct rules whose target this is, across the bots they apply to. */
  rules: number
  bots: string[]
}

/** One binding topic file, read from its front matter. */
export type Topic = {
  /** Store-relative path, such as `bindings/runs.md`. */
  file: string
  readWhen: string
  triggers: string[]
  skills: string[]
  ids: string[]
}

export type Report = {
  store: string
  bots: BotReach[]
  /** Homes matching no roster actor, two homes matching one actor, and Orca ids disagreeing with the roster. */
  homeFindings: string[]
  /** The named core file read, if any, and the skills it points to (joined to every bot's set). */
  core?: { path: string; skills: string[] }
  /** The core bindings file read, if any, and the skills it points to (joined to every bot's set). */
  bindings?: { path: string; skills: string[] }
  /** Binding topic files read from `bindings/`; empty when the store has none. */
  topics: Topic[]
  /** Failures among the topic files, the core's table and index, and id citations. */
  topicFindings: string[]
  /** Topic skills outside a bot's set: reported only, since topics never enlarge a set. */
  topicNotes: string[]
  /** Soul-map actors with no Orca home on this machine: their rules are not checked here. */
  unmatchedActors: string[]
  ruleCount: number
  /** Whether the store holds the rule map; without it there are no rule targets to check. */
  ruleMap: boolean
  /** Rule-map targets outside the computed set of a bot the rule applies to. */
  ruleTargetsOutside: RuleTargetGap[]
  /** Missing repositories, `.ki.toml` files and backpack checkouts met while reading packages. */
  warnings: string[]
  /** No bot misses a skill, drifts or has an unresolved declaration. */
  setsOk: boolean
  /** Every home matched exactly one roster actor. */
  homesOk: boolean
  /** No topic finding. */
  topicsOk: boolean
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

const ORCA_ID_SUFFIX = /-([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i

/** Roster actors, `roster/actors/<id>/_index.md`, with their `ki-orca-id`; undefined when the store has no roster. */
function readRoster(store: string): Map<string, string | undefined> | undefined {
  const dir = join(store, 'roster', 'actors')
  if (!existsSync(dir)) return undefined
  const out = new Map<string, string | undefined>()
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue
    const index = join(dir, entry.name, '_index.md')
    const front = existsSync(index) ? (/^---\n([\s\S]*?)\n---/.exec(readFileSync(index, 'utf8'))?.[1] ?? '') : ''
    const id = /^ki-orca-id:[ \t]*["']?([0-9a-f-]+)["']?[ \t]*$/im.exec(front)?.[1]?.toLowerCase()
    out.set(entry.name.toLowerCase(), id)
  }
  return out
}

type HomeMatch = { actor: string; matched: boolean; finding?: string }

/**
 * A home folder's actor: the folder name, less a trailing `-<UUID>` Orca id suffix, equal to a roster actor id. Where
 * the suffix, the manifest's `id` or the roster's `ki-orca-id` are present, every pair of them must agree.
 */
export function matchHome(
  folder: string,
  manifestId: string | undefined,
  roster: Map<string, string | undefined> | undefined
): HomeMatch {
  const suffix = ORCA_ID_SUFFIX.exec(folder)?.[1]?.toLowerCase()
  const actor = (suffix ? folder.slice(0, -suffix.length - 1) : folder).toLowerCase()
  const id = manifestId?.toLowerCase()
  if (suffix && id && suffix !== id)
    return { actor, matched: false, finding: `home ${folder} carries Orca id ${suffix}, but its bot.json id is ${id}` }
  if (!roster) return { actor, matched: true }
  if (!roster.has(actor))
    return { actor, matched: false, finding: `home ${folder} matches no roster actor (looked for ${actor})` }
  const rosterId = roster.get(actor)
  const seen = id ?? suffix
  if (rosterId && seen && rosterId !== seen)
    return {
      actor,
      matched: false,
      finding: `home ${folder} has Orca id ${seen}, but actor ${actor}'s roster ki-orca-id is ${rosterId}`
    }
  const owner = seen ? [...roster].find(([other, orca]) => other !== actor && orca === seen)?.[0] : undefined
  if (owner)
    return {
      actor,
      matched: false,
      finding: `home ${folder} has Orca id ${seen}, which the roster gives actor ${owner}`
    }
  return { actor, matched: true }
}

/**
 * The `ki-` front-matter keys the store's own records use (`work/`, `roster/` and `bindings/`): field names, which a core may name
 * in backticks without pointing to a skill. Read from the store, so the list is whatever its records define.
 */
function storeFieldNames(store: string): Set<string> {
  const fields = new Set<string>()
  for (const area of ['work', 'roster', BINDINGS_DIR]) {
    const dir = join(resolve(store), area)
    if (!existsSync(dir)) continue
    for (const rel of readdirSync(dir, { recursive: true }) as string[]) {
      if (!rel.endsWith('.md')) continue
      const front = /^---\n([\s\S]*?)\n---/.exec(readFileSync(join(dir, rel), 'utf8'))?.[1] ?? ''
      for (const m of front.matchAll(/^(ki-[a-z0-9]+(?:-[a-z0-9]+)*):/gm)) fields.add(m[1] as string)
    }
  }
  return fields
}

type CoreRead = { skills: Map<string, string>; unresolved: string[]; warnings: string[] }

/**
 * The skills a core file points to: each backticked name that resolves to a skill in the shared backpack or the
 * store's own skills folders, and each `skills/…/<name>/SKILL.md` link, which must resolve. A backticked `ki-` name
 * that resolves nowhere is warned about, unless the store's records use it as a front-matter key (a field name, such as
 * `ki-method-read`, is no skill pointer); a skill of the same name still wins.
 */
/** A skill directory for a name: the shared backpack's, else the store's own `.agents/skills` or `.claude/skills`. */
const findSkill = (name: string, store: string, shared: Map<string, string>): string | undefined =>
  shared.get(name) ??
  ['.agents/skills', '.claude/skills']
    .map((d) => join(resolve(store), d, name))
    .find((d) => existsSync(join(d, 'SKILL.md')))

export function readCore(path: string, store: string, shared: Map<string, string>): CoreRead {
  const text = readFileSync(path, 'utf8')
  const find = (name: string): string | undefined => findSkill(name, store, shared)
  const skills = new Map<string, string>()
  const unresolved = new Set<string>()
  const unknown = new Set<string>()
  const fieldNames = storeFieldNames(store)
  // A name alone in backticks, or followed by a mode or arguments (`ki-work implement`).
  for (const m of text.matchAll(/`([a-z][a-z0-9]*(?:-[a-z0-9]+)+)(?: [^`]*)?`/g)) {
    const name = m[1] as string
    const dir = find(name)
    if (dir) skills.set(name, dir)
    else if (name.startsWith('ki-') && !fieldNames.has(name)) unknown.add(name)
  }
  for (const m of text.matchAll(/skills\/(?:[^/)\s]+\/)*([a-z0-9-]+)\/SKILL\.md/g)) {
    const name = m[1] as string
    const dir = find(name)
    if (dir) skills.set(name, dir)
    else unresolved.add(name)
  }
  return {
    skills,
    unresolved: [...unresolved].sort(),
    warnings: [...unknown]
      .sort()
      .map((n) => `core ${basename(path)} names \`${n}\`, which is no skill in the shared backpack or the store`)
  }
}

/** The registry with the store added when no entry holds it, so links into the store's own skills count as managed. */
export function withStore(registry: Registry, store: string): Registry {
  const root = resolve(store)
  if ([...registry.values()].some((path) => resolve(path) === root)) return registry
  return new Map([...registry, [`store:${root}`, root]])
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

export type CheckOptions = {
  /** A core file whose skill pointers join every bot's set, in place of the store's `BOTS.md`. */
  core?: string
  /** A core bindings file read in place of the store's `BINDINGS.md`, such as a candidate core. */
  bindings?: string
  /**
   * Retired skill names, each with its successor (null where none). A set member or home link with one of these names
   * that the shared backpack does not provide is reported as retired, naming its successor, rather than as missing,
   * unresolved or drift; a name the shared backpack still provides is judged like any other.
   */
  retired?: readonly RetiredSkillTable[]
}

/** The core file to read: the named one, else the store's `BOTS.md` where it exists. */
export function corePath(store: string, options: CheckOptions = {}): string | undefined {
  if (options.core) return options.core
  const bootstrap = join(store, CORE_FILE)
  return existsSync(bootstrap) ? bootstrap : undefined
}

/** The core bindings file to read: the named one, else the store's `BINDINGS.md` where it exists. */
export function bindingsPath(store: string, options: CheckOptions = {}): string | undefined {
  if (options.bindings) return options.bindings
  const file = join(store, BINDINGS_FILE)
  return existsSync(file) ? file : undefined
}

const ID = /^[A-Z]{1,3}\d+$/

/** A front-matter value as a list of strings: a YAML list, or one scalar; anything else is empty. */
const stringList = (value: unknown): string[] =>
  Array.isArray(value) ? value.map((v) => String(v).trim()).filter(Boolean) : typeof value === 'string' ? [value] : []

/** Front matter parsed as YAML; `undefined` when absent, `null` when unreadable. */
function frontMatter(text: string): Record<string, unknown> | undefined | null {
  const block = /^---\n([\s\S]*?)\n---/.exec(text)?.[1]
  if (block === undefined) return undefined
  try {
    const parsed = Bun.YAML.parse(block)
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : null
  } catch {
    return null
  }
}

export type TopicsRead = { topics: Topic[]; findings: string[] }

/**
 * Reads the store's binding topic files and checks them against the core bindings file: front matter, duplicated ids,
 * the core's naming of each file and its id index, skill names, and id citations in `BOTS.md`, the core and the
 * topics. Files in `bindings/` whose name starts with `_`, and a README, are not topics. No `bindings/` folder, no
 * topics and no findings.
 */
export function readTopics(
  store: string,
  shared: Map<string, string>,
  files: { core?: string; bindings?: string } = {}
): TopicsRead {
  const dir = join(store, BINDINGS_DIR)
  const findings: string[] = []
  const topics: Topic[] = []
  const coreFile = files.bindings ?? join(store, BINDINGS_FILE)
  const coreText = existsSync(coreFile) ? readFileSync(coreFile, 'utf8') : ''
  const named = new Set(
    [...coreText.matchAll(/(?:^|[\s(`[/])bindings\/([A-Za-z0-9._-]+\.md)\b/gm)].map((m) => `${BINDINGS_DIR}/${m[1]}`)
  )
  if (existsSync(dir)) {
    const names = readdirSync(dir)
      .filter((n) => n.endsWith('.md') && !n.startsWith('_') && n.toLowerCase() !== 'readme.md')
      .sort()
    for (const name of names) {
      const file = `${BINDINGS_DIR}/${name}`
      const text = readFileSync(join(dir, name), 'utf8')
      const front = frontMatter(text)
      if (front === undefined) {
        findings.push(`${file} has no front matter`)
        continue
      }
      if (front === null) {
        findings.push(`${file} has front matter that is not readable YAML`)
        continue
      }
      const readWhen = typeof front['ki-read-when'] === 'string' ? (front['ki-read-when'] as string).trim() : ''
      const ids = stringList(front['ki-binding-ids'])
      if (!readWhen) findings.push(`${file} has no ki-read-when`)
      if (ids.length === 0) findings.push(`${file} has no ki-binding-ids`)
      for (const id of ids) if (!ID.test(id)) findings.push(`${file} lists ${id}, which is not a binding id`)
      const skills = stringList(front['ki-skills'])
      for (const skill of skills)
        if (!findSkill(skill, store, shared)) findings.push(`${file} names skill ${skill}, which resolves nowhere`)
      topics.push({ file, readWhen, triggers: stringList(front['ki-triggers']), skills, ids })
      if (!named.has(file)) findings.push(`${file} is missing from the topic table in ${basename(coreFile)}`)
    }
  }
  for (const file of named)
    if (!existsSync(join(store, file))) findings.push(`${basename(coreFile)} names ${file}, which does not exist`)

  // Who holds each id: the topic files, and the core where its front matter lists its own.
  const holders = new Map<string, string[]>()
  const hold = (id: string, file: string): void => {
    holders.set(id, [...(holders.get(id) ?? []), file])
  }
  const coreFront = frontMatter(coreText)
  for (const id of stringList(coreFront?.['ki-binding-ids'])) hold(id, BINDINGS_FILE)
  for (const topic of topics) for (const id of topic.ids) hold(id, topic.file)
  for (const [id, where] of [...holders].sort(([a], [b]) => a.localeCompare(b)))
    if (where.length > 1) findings.push(`id ${id} is held by ${where.join(' and ')}`)
  const owner = (id: string): string => {
    const where = holders.get(id)
    return where?.length === 1 ? (where[0] as string) : BINDINGS_FILE
  }

  // The core's id index: a table row opening with an id names the topic file holding it, or, naming none, keeps
  // the id in the core, which no topic file may then hold.
  for (const line of coreText.split('\n')) {
    const id = /^\|\s*\**([A-Z]{1,3}\d+)\**\s*\|/.exec(line)?.[1]
    if (!id || !ID.test(id)) continue
    const indexed = /bindings\/([A-Za-z0-9._-]+\.md)/.exec(line)?.[1]
    const held = holders.get(id)
    if (!indexed) {
      const topic = held?.find((file) => file !== BINDINGS_FILE)
      if (topic) findings.push(`${basename(coreFile)} keeps a row for ${id} in the core, but ${topic} holds it`)
      continue
    }
    if (!held)
      findings.push(`${basename(coreFile)}'s index puts ${id} in ${BINDINGS_DIR}/${indexed}, which does not hold it`)
    else if (!held.includes(`${BINDINGS_DIR}/${indexed}`))
      findings.push(
        `${basename(coreFile)}'s index puts ${id} in ${BINDINGS_DIR}/${indexed}, but ${held.join(' and ')} holds it`
      )
  }

  // Id citations: a link whose text is an id points to the file now holding that id.
  const root = resolve(store)
  const cited: { file: string; path: string }[] = [
    ...(files.core ? [{ file: basename(files.core), path: files.core }] : []),
    ...(existsSync(coreFile) ? [{ file: basename(coreFile), path: coreFile }] : []),
    ...topics.map((t) => ({ file: t.file, path: join(store, t.file) }))
  ]
  for (const { file, path } of cited) {
    const text = readFileSync(path, 'utf8').replace(/```[\s\S]*?```/g, '')
    for (const m of text.matchAll(/\[`?\**([A-Z]{1,3}\d+)\**`?\]\(([^)\s#]*)(?:#[^)\s]*)?\)/g)) {
      const id = m[1] as string
      const target = m[2] as string
      if (!target || /^[a-z]+:/i.test(target)) continue
      // A core named outside the store is read as if it sat at the store root.
      const from = resolve(path).startsWith(root + sep) ? dirname(resolve(path)) : root
      const rel = relative(root, resolve(from, target)).split(sep).join('/')
      if (rel !== BINDINGS_FILE && !rel.startsWith(`${BINDINGS_DIR}/`)) continue
      const holds = owner(id)
      if (rel !== holds) findings.push(`${file} cites ${id} at ${rel}, but ${holds} holds it`)
    }
  }
  return { topics, findings: [...new Set(findings)] }
}

export function check(store: string, home: string, registry: Registry, options: CheckOptions = {}): Report {
  const botsDir = join(home, '.orca', 'bots')
  const ruleMapFile = join(store, RULEMAP_PATH)
  const ruleMap = existsSync(ruleMapFile)
  const rules = ruleMap ? parseRuleMap(readFileSync(ruleMapFile, 'utf8')) : []
  const packages = packagesByActor(store)
  registry = withStore(registry, store)
  const shared = backpackSkills(registry, SHARED_BACKPACK)
  const roster = readRoster(store)
  const coreFile = corePath(store, options)
  const coreRead = coreFile ? readCore(coreFile, store, shared) : undefined
  const bindingsFile = bindingsPath(store, options)
  const bindingsRead = bindingsFile ? readCore(bindingsFile, store, shared) : undefined
  // Both core files' pointers join every set, as one core.
  const core: CoreRead | undefined =
    coreRead || bindingsRead
      ? {
          skills: new Map([...(coreRead?.skills ?? []), ...(bindingsRead?.skills ?? [])]),
          unresolved: [...new Set([...(coreRead?.unresolved ?? []), ...(bindingsRead?.unresolved ?? [])])].sort(),
          warnings: [...(coreRead?.warnings ?? []), ...(bindingsRead?.warnings ?? [])]
        }
      : undefined
  const topicsRead = readTopics(store, shared, {
    ...(coreFile ? { core: coreFile } : {}),
    ...(bindingsFile ? { bindings: bindingsFile } : {})
  })
  // A retired name the shared backpack still provides is a live skill until its folder goes, as `ki` skips only a
  // retired name no backpack provides.
  const retiredNames = new Map(
    (options.retired ?? []).filter((entry) => !shared.has(entry.skill)).map((entry) => [entry.skill, entry.successor])
  )
  const asRetired = (names: Iterable<string>): RetiredSkillTable[] =>
    [...new Set(names)].sort().map((skill) => ({ skill, successor: retiredNames.get(skill) ?? null }))
  const bots: BotReach[] = []
  const warnings: string[] = [...(core?.warnings ?? [])]
  const homeFindings: string[] = []
  if (!roster) warnings.push('the store has no roster/actors, so bot homes are matched by folder name unverified')
  for (const bot of readdirSync(botsDir).sort()) {
    const botHome = join(botsDir, bot)
    const manifest = join(botHome, 'bot.json')
    if (!existsSync(manifest)) continue
    const parsed = JSON.parse(readFileSync(manifest, 'utf8')) as { agent?: string; id?: unknown }
    const agent: Agent = parsed.agent === 'codex' ? 'codex' : 'claude'
    const match = matchHome(bot, typeof parsed.id === 'string' ? parsed.id : undefined, roster)
    if (match.finding) homeFindings.push(match.finding)
    const actor = match.actor
    const botPackages = packages.get(actor) ?? []
    const computed = computeSet(store, botPackages, warnings, shared, registry)
    for (const [name, dir] of core?.skills ?? []) computed.sources[name] ??= dir
    // A core link no shared or store skill answers may still resolve through this bot's own packages.
    const unresolved = [...new Set([...computed.unresolved, ...(core?.unresolved ?? [])])]
      .filter((name) => !computed.sources[name] && !retiredNames.has(name))
      .sort()
    const required = [
      ...new Set<string>([
        ...CORE,
        ...(core?.skills.keys() ?? []),
        ...(core?.unresolved ?? []),
        ...Object.keys(computed.packageSkills)
      ])
    ].sort()
    const loaded = loadedSkills(home, botHome, agent)
    const drift = new Set<string>()
    const retiredLinks = new Set<string>()
    for (const folder of new Set(
      ['.claude/skills', '.agents/skills']
        .map((s) => join(botHome, s))
        .filter((d) => existsSync(d))
        .map((d) => realpathSync(d))
    ))
      for (const name of managedLinks(folder, registry))
        if (retiredNames.has(name)) retiredLinks.add(name)
        else if (!required.includes(name)) drift.add(name)
    bots.push({
      bot,
      actor,
      matched: match.matched,
      agent,
      packages: botPackages,
      primaries: computed.primaries,
      packageSkills: computed.packageSkills,
      sources: computed.sources,
      loaded,
      required,
      missing: required.filter((s) => !loaded.includes(s) && !unresolved.includes(s) && !retiredNames.has(s)),
      drift: [...drift].sort(),
      unresolved,
      retired: asRetired(required.filter((s) => retiredNames.has(s))),
      retiredLinks: asRetired(retiredLinks)
    })
  }
  const byActor = new Map<string, string[]>()
  for (const b of bots) if (b.matched) byActor.set(b.actor, [...(byActor.get(b.actor) ?? []), b.bot])
  for (const [actor, homes] of byActor)
    if (homes.length > 1) {
      homeFindings.push(`actor ${actor} has ${homes.length} homes: ${homes.join(', ')}`)
      for (const b of bots) if (b.actor === actor) b.matched = false
    }
  const actorNames = new Set(bots.map((b) => b.actor))
  const unmatchedActors = [
    ...new Set(rules.map((r) => r.scope).filter((s) => s !== 'all' && !actorNames.has(s)))
  ].sort()
  const gaps = new Map<string, { rules: Set<string>; bots: Set<string> }>()
  for (const rule of rules)
    for (const b of bots)
      if (rule.scope === 'all' || rule.scope === b.actor)
        for (const t of rule.targets)
          if (!b.required.includes(t)) {
            const g = gaps.get(t) ?? { rules: new Set<string>(), bots: new Set<string>() }
            g.rules.add(`${rule.scope}:${rule.source}`)
            g.bots.add(b.actor)
            gaps.set(t, g)
          }
  const ruleTargetsOutside = [...gaps]
    .map(([skill, g]) => ({ skill, rules: g.rules.size, bots: [...g.bots].sort() }))
    .sort((a, b) => b.rules - a.rules || a.skill.localeCompare(b.skill))
  const setsOk = bots.every((b) => b.missing.length === 0 && b.drift.length === 0 && b.unresolved.length === 0)
  const homesOk = homeFindings.length === 0
  const topicNotes: string[] = []
  for (const topic of topicsRead.topics)
    for (const skill of topic.skills) {
      const outside = bots.filter((b) => b.matched && !b.required.includes(skill)).map((b) => b.actor)
      if (outside.length > 0)
        topicNotes.push(
          `${topic.file} names ${skill}, outside the set of ${outside.join(', ')}; read by path, not linked`
        )
    }
  const topicsOk = topicsRead.findings.length === 0
  return {
    store,
    bots,
    homeFindings,
    ...(coreFile && coreRead ? { core: { path: coreFile, skills: [...coreRead.skills.keys()].sort() } } : {}),
    ...(bindingsFile && bindingsRead
      ? { bindings: { path: bindingsFile, skills: [...bindingsRead.skills.keys()].sort() } }
      : {}),
    topics: topicsRead.topics,
    topicFindings: topicsRead.findings,
    topicNotes,
    unmatchedActors,
    ruleMap,
    ruleCount: rules.length,
    ruleTargetsOutside,
    warnings: [...new Set(warnings)],
    setsOk,
    homesOk,
    topicsOk,
    ok: setsOk && homesOk && topicsOk && ruleTargetsOutside.length === 0
  }
}

const count = (n: number, noun: string): string => `${n} ${noun}${n === 1 ? '' : 's'}`

const successorNote = (entry: RetiredSkillTable): string =>
  entry.successor ? `successor ${entry.successor}` : 'no successor'

/**
 * One warning per bot that still names or links a retired skill, naming each successor; the check command prints the
 * same lines.
 */
export function retiredWarnings(report: Report): string[] {
  const warnings: string[] = []
  for (const b of report.bots) {
    const named = b.retired.map((entry) => {
      const by = b.packageSkills[entry.skill]
      return `${entry.skill} (${successorNote(entry)}; ${by && by.length > 0 ? `declared by ${by.join(', ')}` : 'named by the core'})`
    })
    const linked = b.retiredLinks.map((entry) => `${entry.skill} (${successorNote(entry)})`)
    const parts = [
      named.length > 0 ? `names retired ${named.join(', ')} in its skill set` : '',
      linked.length > 0 ? `links retired ${linked.join(', ')} in its home` : ''
    ].filter(Boolean)
    if (parts.length > 0) warnings.push(`bot ${b.matched ? b.actor : `home ${b.bot}`} ${parts.join('; ')}`)
  }
  return warnings
}

/** The audit outcomes for one report: one finding per bot with a gap and per rule target outside a set. */
export function reachOutcomes(report: Report): AuditOutcome[] {
  const outcomes: AuditOutcome[] = []
  for (const finding of report.homeFindings) outcomes.push({ status: 'VIOLATION', message: finding })
  const gaps = report.bots.filter((b) => b.missing.length + b.drift.length + b.unresolved.length > 0)
  for (const b of gaps) {
    const parts = [
      b.missing.length > 0 ? `misses ${b.missing.join(', ')}` : '',
      b.drift.length > 0 ? `links ${b.drift.join(', ')} outside its set` : '',
      b.unresolved.length > 0 ? `declares ${b.unresolved.join(', ')}, which resolves nowhere` : ''
    ].filter(Boolean)
    const name = b.matched ? b.actor : `home ${b.bot}`
    outcomes.push({ status: 'VIOLATION', message: `bot ${name} ${parts.join('; ')}` })
  }
  if (gaps.length === 0)
    outcomes.push({
      status: 'PASS',
      message: `every bot holds exactly its computed skill set (${count(report.bots.length, 'bot')})`
    })
  for (const message of retiredWarnings(report)) outcomes.push({ status: 'VIOLATION', level: 'WARN', message })
  for (const g of report.ruleTargetsOutside)
    outcomes.push({
      status: 'VIOLATION',
      message: `rule-map target ${g.skill} lies outside the computed set of ${g.bots.join(', ')} (${count(g.rules, 'rule')})`
    })
  if (!report.ruleMap)
    outcomes.push({
      status: 'INFO',
      message: `the store holds no rule map ${RULEMAP_PATH}, so no rule targets are checked`
    })
  else if (report.ruleTargetsOutside.length === 0)
    outcomes.push({
      status: 'PASS',
      message: `every rule-map target lies inside the set of each bot its rule applies to (${count(report.ruleCount, 'rule')})`
    })
  for (const finding of report.topicFindings)
    outcomes.push({ status: 'VIOLATION', message: `binding topics: ${finding}` })
  // A store with no topic files stays silent here, as it did before topics existed.
  if (report.topics.length > 0 && report.topicFindings.length === 0)
    outcomes.push({
      status: 'PASS',
      message: `every binding topic file is indexed, well formed and cited where its ids live (${count(report.topics.length, 'topic')})`
    })
  for (const note of report.topicNotes) outcomes.push({ status: 'INFO', message: note })
  if (report.unmatchedActors.length > 0)
    outcomes.push({
      status: 'INFO',
      message: `actors with rules but no bot home on this machine, so unchecked here: ${report.unmatchedActors.join(', ')}`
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
  /**
   * The `ki` command's whole retired-skill list. A retired name in a bot's set or home links is a warning naming its
   * successor; without the list such a name is judged like any other.
   */
  retiredSkillNames?: readonly RetiredSkillTable[]
}

/**
 * REACH-1's evidence. It applies only where the audited repository is the registered shared backpack, the store is
 * registered and the user home holds Orca bot homes; anywhere else, as in CI, it does not apply. The store is the
 * registered `ki-cairn-store` checkout, else a registered checkout holding the rule map, or a `BOTS.md` beside a roster.
 */
export function inspectSkillReach({
  repository,
  userHome,
  environment = process.env,
  retiredSkillNames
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
  const isStore = (path: string): boolean =>
    existsSync(join(path, RULEMAP_PATH)) ||
    (existsSync(join(path, CORE_FILE)) && existsSync(join(path, 'roster', 'actors')))
  const registered = resolveRepo(STORE, registry)
  const store = registered && existsSync(registered) ? registered : [...registry.values()].find((path) => isStore(path))
  if (!store)
    return [
      {
        status: 'NOT_APPLICABLE',
        message: `no registered checkout is the store: no ${STORE}, rule map ${RULEMAP_PATH} or ${CORE_FILE} beside a roster`
      }
    ]
  if (!existsSync(join(userHome, '.orca', 'bots')))
    return [{ status: 'NOT_APPLICABLE', message: 'this machine has no Orca bot homes' }]
  try {
    return reachOutcomes(check(store, userHome, registry, retiredSkillNames ? { retired: retiredSkillNames } : {}))
  } catch (error) {
    return [{ status: 'VIOLATION', message: `the bot skill reach could not be read: ${(error as Error).message}` }]
  }
}
