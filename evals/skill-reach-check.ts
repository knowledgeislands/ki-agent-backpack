#!/usr/bin/env bun
/**
 * SKILL-REACH a gate — read-only check that every Orca bot loads the skills the change 86 rule map moves rules into.
 *
 *   bun evals/skill-reach-check.ts [store] [--home <dir>] [--repos <dir>] [--json] [--link]
 *
 * For each bot in `<home>/.orca/bots/<bot>/bot.json` it resolves the skills the bot's agent loads (Claude:
 * `~/.claude/skills` plus the bot home's `.claude/skills`; Codex: `~/.agents/skills` plus the bot home's
 * `.agents/skills`; symlinks followed, `SKILL.md` required), reads the packages that name the bot in `ki-workers`,
 * and reads the change 86 rule map. A rule in the BOTS.md map applies to every bot; a rule in the soul map applies to
 * the bot named in its source cell. The required set per bot is the base set plus every target skill of its rules,
 * plus (PACKAGE-SKILLS a) the skills its work packages need: each package's `ki-repositories` entries resolve under
 * the repositories root (`--repos`, default `~/kis`); each repository's `.ki.toml` contributes every `[skills.<name>]`
 * table and every skill of each backpack in `repo.backpacks` other than the shared `ki-agent-backpack` (found in a
    `<group>/<name>` checkout under the repositories root). A missing repository or `.ki.toml` is a warning, not a failure.
 *
 * `--link` adds each missing required skill to the bot home as a symlink to its directory in a backpack checkout, in
 * the real `.claude/skills` and `.agents/skills` folders that exist (deduplicated), never overwriting a name, and
 * lists declared skills found in no local backpack. Without `--link` the check is read-only.
 *
 * Exit 0 when no bot misses a required skill, 1 when any does, 2 on an unreadable input.
 */
import { existsSync, lstatSync, readdirSync, readFileSync, realpathSync, statSync, symlinkSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, join } from 'node:path'

export const BASE_REQUIRED = ['ki-authoring', 'ki-git', 'ki-meeting', 'ki-work-package'] as const
export const RULEMAP_PATH = 'work/cairn/cairn.apex/86-converge-bot-rules-into-skills.rulemaps.md'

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
  loaded: string[]
  required: string[]
  missing: string[]
  /** Skills required through work packages, each with the repositories (or backpacks) that declare it. */
  packageSkills: Record<string, string[]>
}

export interface Report {
  store: string
  bots: BotReach[]
  /** Soul-map actors with no Orca bot: their rules are not checked. */
  unmatchedActors: string[]
  ruleCount: number
  /** Missing repositories, `.ki.toml` files and backpack checkouts met while reading packages. */
  warnings: string[]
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

export function loadedSkills(home: string, botHome: string, agent: Agent): string[] {
  const sub = agent === 'claude' ? '.claude/skills' : '.agents/skills'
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

/** `ki-repositories` entries (for example `fo/apps-uk.co.familyoutcomes`) of the `_index.md` in a package folder. */
export function packageRepositories(store: string, pkg: string): string[] {
  const path = join(store, 'work', pkg, '_index.md')
  if (!existsSync(path)) return []
  const front = /^---\n([\s\S]*?)\n---/.exec(readFileSync(path, 'utf8'))?.[1] ?? ''
  const list = /^ki-repositories:[ \t]*\n((?:[ \t]+-.*\n?)*)/m.exec(front)?.[1] ?? ''
  return [...list.matchAll(/^[ \t]+-[ \t]+(\S+)/gm)].map((m) => (m[1] as string).replace(/^["']|["']$/g, ''))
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

export const SHARED_BACKPACK = 'ki-agent-backpack'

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

/** Every `*-agent-backpack` checkout's skills, the shared backpack first. */
export function allBackpackSkills(root: string): Map<string, string> {
  const out = new Map<string, string>()
  const names = new Set<string>([SHARED_BACKPACK])
  if (existsSync(root))
    for (const group of readdirSync(root, { withFileTypes: true }))
      if (group.isDirectory())
        for (const sub of readdirSync(join(root, group.name))) if (sub.endsWith('-agent-backpack')) names.add(sub)
  for (const name of names)
    for (const [skill, dir] of backpackSkills(root, name)) if (!out.has(skill)) out.set(skill, dir)
  return out
}

/** Skills a bot's work packages need, each with the repositories or backpacks that declare it. */
export function packageSkillsFor(
  store: string,
  reposRoot: string,
  packages: string[],
  warnings: string[]
): Record<string, string[]> {
  const out: Record<string, Set<string>> = {}
  const add = (skill: string, from: string): void => {
    out[skill] ??= new Set()
    out[skill].add(from)
  }
  const seen = new Set<string>()
  for (const pkg of packages)
    for (const entry of packageRepositories(store, pkg)) {
      if (seen.has(entry)) continue
      seen.add(entry)
      const toml = join(reposRoot, entry, '.ki.toml')
      if (!existsSync(join(reposRoot, entry))) {
        warnings.push(`${pkg}: repository ${entry} not found under ${reposRoot}`)
        continue
      }
      if (!existsSync(toml)) {
        warnings.push(`${pkg}: ${entry} has no .ki.toml`)
        continue
      }
      let declared: RepoDeclaration
      try {
        declared = readKiToml(toml)
      } catch (error) {
        warnings.push(`${pkg}: ${entry}/.ki.toml unreadable: ${(error as Error).message}`)
        continue
      }
      for (const skill of declared.skills) add(skill, entry)
      for (const backpack of declared.backpacks) {
        if (backpack === SHARED_BACKPACK) continue
        const skills = backpackSkills(reposRoot, backpack)
        if (skills.size === 0)
          warnings.push(`${pkg}: backpack ${backpack} (from ${entry}) has no local checkout skills`)
        for (const skill of skills.keys()) add(skill, backpack)
      }
    }
  return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, [...v].sort()]))
}

export function check(store: string, home: string, reposRoot: string = join(homedir(), 'kis')): Report {
  const botsDir = join(home, '.orca', 'bots')
  const rules = parseRuleMap(readFileSync(join(store, RULEMAP_PATH), 'utf8'))
  const packages = packagesByActor(store)
  const bots: BotReach[] = []
  const warnings: string[] = []
  for (const bot of readdirSync(botsDir).sort()) {
    const botHome = join(botsDir, bot)
    const manifest = join(botHome, 'bot.json')
    if (!existsSync(manifest)) continue
    const agent: Agent =
      (JSON.parse(readFileSync(manifest, 'utf8')) as { agent?: string }).agent === 'codex' ? 'codex' : 'claude'
    const needed = new Set<string>(BASE_REQUIRED)
    for (const rule of rules)
      if (rule.scope === 'all' || rule.scope === bot) for (const t of rule.targets) needed.add(t)
    const botPackages = packages.get(bot) ?? []
    const packageSkills = packageSkillsFor(store, reposRoot, botPackages, warnings)
    for (const skill of Object.keys(packageSkills)) needed.add(skill)
    const loaded = loadedSkills(home, botHome, agent)
    const required = [...needed].sort()
    bots.push({
      bot,
      agent,
      packages: botPackages,
      packageSkills,
      loaded,
      required,
      missing: required.filter((s) => !loaded.includes(s))
    })
  }
  const botNames = new Set(bots.map((b) => b.bot))
  const unmatchedActors = [...new Set(rules.map((r) => r.scope).filter((s) => s !== 'all' && !botNames.has(s)))].sort()
  return {
    store,
    bots,
    unmatchedActors,
    ruleCount: rules.length,
    warnings: [...new Set(warnings)],
    ok: bots.every((b) => b.missing.length === 0)
  }
}

export interface LinkResult {
  bot: string
  linked: { skill: string; folder: string }[]
  /** Missing required skills found in no local backpack checkout. */
  unfound: string[]
}

/** Symlinks each missing required skill into the bot's real skills folders; never overwrites an existing name. */
export function linkMissing(report: Report, home: string, reposRoot: string): LinkResult[] {
  const sources = allBackpackSkills(reposRoot)
  return report.bots.map((b) => {
    const botHome = join(home, '.orca', 'bots', b.bot)
    const folders = new Set<string>()
    for (const sub of ['.claude/skills', '.agents/skills'])
      if (existsSync(join(botHome, sub))) folders.add(realpathSync(join(botHome, sub)))
    const linked: LinkResult['linked'] = []
    const unfound: string[] = []
    for (const skill of b.missing) {
      const source = sources.get(skill)
      if (!source) {
        unfound.push(skill)
        continue
      }
      for (const folder of folders) {
        const target = join(folder, skill)
        if (existsSync(target) || isLink(target)) continue
        symlinkSync(source, target)
        linked.push({ skill, folder })
      }
    }
    return { bot: b.bot, linked, unfound }
  })
}

function isLink(path: string): boolean {
  try {
    return lstatSync(path).isSymbolicLink()
  } catch {
    return false
  }
}

export function formatTable(report: Report): string {
  const rows = report.bots.map((b) => [b.bot, b.agent, String(b.packages.length), b.missing.join(', ') || '-'])
  const head = ['bot', 'agent', 'packages', 'missing required skills']
  const widths = head.map((h, i) => Math.max(h.length, ...rows.map((r) => (r[i] as string).length)))
  const fmt = (r: string[]): string =>
    r
      .map((c, i) => c.padEnd(widths[i] as number))
      .join('  ')
      .trimEnd()
  const gaps = report.bots.filter((b) => b.missing.length > 0).length
  return [
    fmt(head),
    ...rows.map(fmt),
    '',
    `${report.bots.length} bots, ${report.ruleCount} rules read, ${gaps} bots with gaps: ${report.ok ? 'PASS' : 'FAIL'}`,
    ...(report.unmatchedActors.length > 0
      ? [`Actors with rules but no bot (unchecked): ${report.unmatchedActors.join(', ')}`]
      : []),
    ...report.warnings.map((w) => `warning: ${w}`)
  ].join('\n')
}

if (import.meta.main) {
  const args = process.argv.slice(2)
  const json = args.includes('--json')
  const homeAt = args.indexOf('--home')
  const home = homeAt >= 0 ? (args[homeAt + 1] as string) : homedir()
  const reposAt = args.indexOf('--repos')
  const reposRoot = reposAt >= 0 ? (args[reposAt + 1] as string) : join(homedir(), 'kis')
  const store =
    args.find(
      (a, i) => !a.startsWith('--') && (homeAt < 0 || i !== homeAt + 1) && (reposAt < 0 || i !== reposAt + 1)
    ) ?? join(homedir(), 'kis/cairn/ki-cairn-store')
  try {
    let report = check(store, home, reposRoot)
    if (args.includes('--link')) {
      const results = linkMissing(report, home, reposRoot)
      for (const r of results) {
        if (r.linked.length > 0)
          console.log(`${r.bot}: linked ${r.linked.length} (${[...new Set(r.linked.map((l) => l.skill))].join(', ')})`)
        if (r.unfound.length > 0) console.log(`${r.bot}: declared but in no local backpack: ${r.unfound.join(', ')}`)
      }
      report = check(store, home, reposRoot)
    }
    console.log(json ? JSON.stringify(report, null, 2) : formatTable(report))
    process.exit(report.ok ? 0 : 1)
  } catch (error) {
    console.error(`skill-reach-check: ${(error as Error).message}`)
    process.exit(2)
  }
}
