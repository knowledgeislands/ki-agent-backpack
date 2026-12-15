#!/usr/bin/env bun
/**
 * SKILL-REACH a gate — read-only check that every Orca bot loads the skills the change 86 rule map moves rules into.
 *
 *   bun evals/skill-reach-check.ts [store] [--home <dir>] [--json]
 *
 * For each bot in `<home>/.orca/bots/<bot>/bot.json` it resolves the skills the bot's agent loads (Claude:
 * `~/.claude/skills` plus the bot home's `.claude/skills`; Codex: `~/.agents/skills` plus the bot home's
 * `.agents/skills`; symlinks followed, `SKILL.md` required), reads the packages that name the bot in `ki-workers`,
 * and reads the change 86 rule map. A rule in the BOTS.md map applies to every bot; a rule in the soul map applies to
 * the bot named in its source cell. The required set per bot is the base set plus every target skill of its rules.
 * Exit 0 when no bot misses a required skill, 1 when any does, 2 on an unreadable input.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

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
}

export interface Report {
  store: string
  bots: BotReach[]
  /** Soul-map actors with no Orca bot: their rules are not checked. */
  unmatchedActors: string[]
  ruleCount: number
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

export function check(store: string, home: string): Report {
  const botsDir = join(home, '.orca', 'bots')
  const rules = parseRuleMap(readFileSync(join(store, RULEMAP_PATH), 'utf8'))
  const packages = packagesByActor(store)
  const bots: BotReach[] = []
  for (const bot of readdirSync(botsDir).sort()) {
    const botHome = join(botsDir, bot)
    const manifest = join(botHome, 'bot.json')
    if (!existsSync(manifest)) continue
    const agent: Agent =
      (JSON.parse(readFileSync(manifest, 'utf8')) as { agent?: string }).agent === 'codex' ? 'codex' : 'claude'
    const needed = new Set<string>(BASE_REQUIRED)
    for (const rule of rules)
      if (rule.scope === 'all' || rule.scope === bot) for (const t of rule.targets) needed.add(t)
    const loaded = loadedSkills(home, botHome, agent)
    const required = [...needed].sort()
    bots.push({
      bot,
      agent,
      packages: packages.get(bot) ?? [],
      loaded,
      required,
      missing: required.filter((s) => !loaded.includes(s))
    })
  }
  const botNames = new Set(bots.map((b) => b.bot))
  const unmatchedActors = [...new Set(rules.map((r) => r.scope).filter((s) => s !== 'all' && !botNames.has(s)))].sort()
  return { store, bots, unmatchedActors, ruleCount: rules.length, ok: bots.every((b) => b.missing.length === 0) }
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
      : [])
  ].join('\n')
}

if (import.meta.main) {
  const args = process.argv.slice(2)
  const json = args.includes('--json')
  const homeAt = args.indexOf('--home')
  const home = homeAt >= 0 ? (args[homeAt + 1] as string) : homedir()
  const store =
    args.find((a, i) => !a.startsWith('--') && (homeAt < 0 || i !== homeAt + 1)) ??
    join(homedir(), 'kis/cairn/ki-cairn-store')
  try {
    const report = check(store, home)
    console.log(json ? JSON.stringify(report, null, 2) : formatTable(report))
    process.exit(report.ok ? 0 : 1)
  } catch (error) {
    console.error(`skill-reach-check: ${(error as Error).message}`)
    process.exit(2)
  }
}
