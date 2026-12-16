/**
 * SKILL-REACH a gate (SKILL-MINIMAL a, change 86): every Orca bot holds a minimal, computed skill set, and its home
 * links match it exactly.
 *
 *   bun evals/skill-reach-check.ts [store] [--home <dir>] [--registry <file>] [--json] [--sync]
 *
 * The read-only engine is `ki-repo-backpack`'s REACH-1 evidence (`skills/repository/ki-repo-backpack/scripts/rubric/
 * contexts/skill-reach.ts`), so `ki repo audit` in this backpack runs the same check where the store and bot homes are
 * present. This command prints the per-bot table or JSON for any store and home, and alone carries `--sync`.
 *
 * `--sync` rebuilds each home's links so the symlinks pointing into a backpack checkout or a repository's own skills
 * folder equal the computed set: it adds the missing and removes the extras, in the real `.claude/skills` and
 * `.agents/skills` folders (deduplicated). It never touches a real directory or a symlink pointing elsewhere, such as
 * a bot's own skills. It prints per bot the skills added and removed and the loaded count before and after. It writes
 * outside the repository, so it is never a rubric conform action.
 *
 * Exit 0 on pass, 1 on any failure, 2 on an unreadable input.
 */
import { existsSync, mkdirSync, realpathSync, symlinkSync, unlinkSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import {
  type Agent,
  CORE,
  check,
  isLink,
  isManagedTarget,
  linkTarget,
  managedLinks,
  type Registry,
  type Report,
  readRegistry,
  registryPath,
  resolveRepo,
  skillsIn,
  skillsSub
} from '../skills/repository/ki-repo-backpack/scripts/rubric/contexts/skill-reach.ts'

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

interface SyncResult {
  bot: string
  added: { skill: string; folder: string }[]
  removed: { skill: string; folder: string }[]
}

/** Rebuilds each home's backpack and repository-skill links to equal the computed set; leaves everything else alone. */
export function syncLinks(report: Report, home: string, registry: Registry): SyncResult[] {
  return report.bots.map((b) => {
    const botHome = join(home, '.orca', 'bots', b.bot)
    const hostWide = new Set(skillsIn(join(home, skillsSub(b.agent))))
    const result: SyncResult = { bot: b.bot, added: [], removed: [] }
    for (const folder of botFolders(botHome, b.agent)) {
      for (const name of managedLinks(folder, registry))
        if (!b.required.includes(name)) {
          unlinkSync(join(folder, name))
          result.removed.push({ skill: name, folder })
        }
      for (const skill of b.required) {
        const source = b.sources[skill]
        const target = join(folder, skill)
        if (!source || hostWide.has(skill)) continue
        if (isLink(target) && !existsSync(target) && isManagedTarget(linkTarget(target), registry)) unlinkSync(target)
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
  const regAt = args.indexOf('--registry')
  const registry = readRegistry(regAt >= 0 ? (args[regAt + 1] as string) : registryPath())
  const store =
    args.find((a, i) => !a.startsWith('--') && (homeAt < 0 || i !== homeAt + 1) && (regAt < 0 || i !== regAt + 1)) ??
    resolveRepo('ki-cairn-store', registry)
  if (!store) {
    console.error('skill-reach-check: ki-cairn-store is not in the KI registry; pass the store folder')
    process.exit(2)
  }
  try {
    let report = check(store, home, registry)
    if (args.includes('--sync')) {
      const before = new Map(report.bots.map((b) => [b.bot, b.loaded.length]))
      const results = syncLinks(report, home, registry)
      report = check(store, home, registry)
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
