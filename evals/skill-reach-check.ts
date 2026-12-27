/**
 * Skill-reach gate: every Orca bot holds a minimal, computed skill set, and its home
 * links match it exactly.
 *
 *   bun evals/skill-reach-check.ts [store] [--home <dir>] [--registry <file>] [--core <file>] [--bindings <file>]
 *     [--json] [--sync]
 *
 * The read-only engine is `ki-repo-backpack`'s REACH-1 evidence (`skills/repository/ki-repo-backpack/scripts/rubric/
 * contexts/skill-reach.ts`), so `ki repo audit` in this backpack runs the same check where the store and bot homes are
 * present. This command prints the per-bot table or JSON for any store and home, and alone carries `--sync`.
 *
 * The store's `BOTS.md`, the bots' shared bootstrap, and its `BINDINGS.md`, the core local bindings, are read as the
 * core: their skill pointers join every bot's set. `--core <file>` names another file in place of `BOTS.md`, and
 * `--bindings <file>` another in place of `BINDINGS.md`, such as a candidate, so a swap can be checked before it lands.
 *
 * Binding topic files, `bindings/*.md`, are checked as the engine sets out (front matter, ids, the core's table and
 * index, skill names, id citations) and never enlarge a set. Where the store keeps `bindings/_triggers.toml`, one table
 * per topic (the file name less `.md`) with `yes`, `no` and `known_lexical_misses` prompts, each prompt is ranked
 * against every topic's `ki-read-when` and `ki-triggers` by `ki-skills`' lexical description-trigger ranking: a `yes`
 * prompt passes when its topic ranks in the top three, a `no` prompt when its topic does not rank first. The cases
 * live in the store, not here, because they name the store's own work. Bot homes are matched to roster actors (an Orca id suffix on the folder name is
 * stripped); a home that matches no actor, or shares one, is a finding that fails the check.
 *
 * `--sync` rebuilds each home's links so the symlinks pointing into a backpack checkout or a repository's own skills
 * folder equal the computed set: it adds the missing and removes the extras, in the real `.claude/skills` and
 * `.agents/skills` folders (deduplicated). It never touches a real directory or a symlink pointing elsewhere, such as
 * a bot's own skills, and it skips a home that matched no roster actor, so a set computed for the wrong actor never
 * relinks it. It prints per bot the skills added and removed and the loaded count before and after. It writes outside
 * the repository, so it is never a rubric conform action.
 *
 * The retired-skill list comes from `ki skill retired --format json`, the list `ki` hands every rubric, so a retired
 * name the shared backpack no longer provides, in a bot's set or home links, is a warning naming its successor, as in
 * `REACH-1`. Where `ki` is missing or the command fails, the command says so on standard error and runs without the
 * list, judging such a name like any other.
 *
 * Exit 0 on pass, 1 on any failure, 2 on an unreadable input.
 */
import { existsSync, mkdirSync, readFileSync, realpathSync, symlinkSync, unlinkSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, join, resolve } from 'node:path'
import {
  parseTriggerCases,
  type TriggerCases,
  type TriggerResult,
  triggerResults
} from '../skills/keystone/ki-skills/scripts/rubric/contexts/description-trigger.ts'
import {
  type Agent,
  BINDINGS_DIR,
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
  retiredWarnings,
  skillsIn,
  skillsSub,
  type Topic,
  withStore
} from '../skills/repository/ki-repo-backpack/scripts/rubric/contexts/skill-reach.ts'
import type { RetiredSkillTable } from '../skills/repository/ki-repo-backpack/scripts/shared/rubric.ts'

/** The command that prints `ki`'s retired-skill list. */
export const RETIRED_COMMAND = ['ki', 'skill', 'retired', '--format', 'json'] as const

/** Runs a command and returns its exit code and output; injectable so tests need no `ki`. */
export type RunCommand = (command: readonly string[]) => { exitCode: number | null; stdout: string; stderr: string }

const runCommand: RunCommand = (command) => {
  const result = Bun.spawnSync([...command], { stdout: 'pipe', stderr: 'pipe' })
  return { exitCode: result.exitCode, stdout: result.stdout.toString(), stderr: result.stderr.toString() }
}

/** Parses the retired-skill list: a plain array of `{ skill, successor }`, the successor a name or null. */
export function parseRetiredList(text: string): RetiredSkillTable[] {
  const value: unknown = JSON.parse(text)
  if (!Array.isArray(value)) throw new Error('the list is not an array')
  return value.map((entry, index) => {
    const { skill, successor } = (entry ?? {}) as Record<string, unknown>
    if (typeof skill !== 'string' || skill === '' || !(successor === null || typeof successor === 'string'))
      throw new Error(`entry ${index} is not { skill, successor }`)
    return { skill, successor }
  })
}

/** The retired-skill list, or why it could not be read; a failure never stops the check. */
export function readRetiredList(
  run: RunCommand = runCommand
): { retired: RetiredSkillTable[]; problem?: undefined } | { retired?: undefined; problem: string } {
  const command = RETIRED_COMMAND.join(' ')
  let result: ReturnType<RunCommand>
  try {
    result = run(RETIRED_COMMAND)
  } catch (error) {
    return { problem: `\`${command}\` could not run (${(error as Error).message})` }
  }
  if (result.exitCode !== 0) {
    const detail = result.stderr.trim().split('\n')[0] || `exit ${result.exitCode}`
    return { problem: `\`${command}\` failed (${detail})` }
  }
  try {
    return { retired: parseRetiredList(result.stdout) }
  } catch (error) {
    return { problem: `\`${command}\` printed an unreadable list (${(error as Error).message})` }
  }
}

/** The store's topic-routing cases, beside the topic files. */
export const TOPIC_TRIGGERS_PATH = `${BINDINGS_DIR}/_triggers.toml`

export type TopicRouting = {
  /** Whether the store keeps topic-routing cases. */
  present: boolean
  results: TriggerResult[]
  /** Unreadable cases, cases for no topic, and failed prompts that are not known lexical misses. */
  failures: string[]
  ok: boolean
}

/** Ranks each topic-routing case against the topics' `ki-read-when` and `ki-triggers`; no cases file, nothing to fail. */
export function routeTopics(store: string, topics: Topic[]): TopicRouting {
  const file = join(store, TOPIC_TRIGGERS_PATH)
  if (!existsSync(file)) return { present: false, results: [], failures: [], ok: true }
  let cases: TriggerCases
  try {
    cases = parseTriggerCases(readFileSync(file, 'utf8'))
  } catch (error) {
    const failures = [`${TOPIC_TRIGGERS_PATH} is unreadable: ${(error as Error).message}`]
    return { present: true, results: [], failures, ok: false }
  }
  const docs = new Map(
    topics.map((t) => [basename(t.file, '.md'), [t.readWhen, ...t.triggers].join(' ')] as [string, string])
  )
  const failures = Object.keys(cases)
    .filter((topic) => !docs.has(topic))
    .map((topic) => `${TOPIC_TRIGGERS_PATH} has cases for ${topic}, which is no topic file`)
  const known = Object.fromEntries(Object.entries(cases).filter(([topic]) => docs.has(topic)))
  const results = triggerResults(known, docs)
  for (const r of results)
    if (!r.ok && !r.knownLexicalMiss)
      failures.push(
        r.kind === 'yes'
          ? `"${r.prompt}" should route to ${r.skill} but ranks it ${r.position || 'nowhere'} (first: ${r.first})`
          : `"${r.prompt}" is a near miss for ${r.skill} but ranks it first`
      )
  return { present: true, results, failures, ok: failures.length === 0 }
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

interface SyncResult {
  bot: string
  /** True when the home matched no roster actor and was left alone. */
  skipped?: boolean
  added: { skill: string; folder: string }[]
  removed: { skill: string; folder: string }[]
}

/**
 * Rebuilds each matched home's backpack and repository-skill links to equal the computed set; leaves everything else
 * alone, and an unmatched home wholly alone.
 */
export function syncLinks(report: Report, home: string, registry: Registry): SyncResult[] {
  return report.bots.map((b) => {
    const botHome = join(home, '.orca', 'bots', b.bot)
    const hostWide = new Set(skillsIn(join(home, skillsSub(b.agent))))
    const result: SyncResult = { bot: b.bot, added: [], removed: [] }
    if (!b.matched) return { ...result, skipped: true }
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

/** The binding topics block: each file with its ids, then findings, notes and the routing cases. */
function formatTopics(report: Report, routing?: TopicRouting): string[] {
  if (report.topics.length === 0 && report.topicFindings.length === 0) return []
  const passed = routing?.results.filter((r) => r.ok).length ?? 0
  return [
    '',
    `binding topics (${report.topics.length} files): ${report.topicsOk ? 'PASS' : `${report.topicFindings.length} findings: FAIL`}`,
    ...report.topics.map((t) => `  ${t.file}: ${t.ids.join(', ') || 'no ids'}`),
    ...report.topicFindings.map((f) => `  finding: ${f}`),
    ...report.topicNotes.map((n) => `  note: ${n}`),
    routing?.present
      ? `topic routing cases: ${passed}/${routing.results.length} pass: ${routing.ok ? 'PASS' : 'FAIL'}`
      : `topic routing cases: the store keeps no ${TOPIC_TRIGGERS_PATH}, so none are run`,
    ...(routing?.failures ?? []).map((f) => `  ${f}`)
  ]
}

export function formatTable(report: Report, routing?: TopicRouting): string {
  const rows = report.bots.map((b) => [
    b.matched ? b.actor : `${b.bot} (unmatched)`,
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
    ...(report.core ? [`core ${report.core.path}: ${report.core.skills.join(', ') || 'no skills'}`] : []),
    ...(report.bindings ? [`core ${report.bindings.path}: ${report.bindings.skills.join(', ') || 'no skills'}`] : []),
    ...(report.core || report.bindings ? [''] : []),
    fmt(head),
    ...rows.map(fmt),
    '',
    `${report.bots.length} bots, ${bad} with gaps: ${report.setsOk ? 'PASS' : 'FAIL'}`,
    `bot homes matched to roster actors: ${report.homesOk ? 'PASS' : `${report.homeFindings.length} findings: FAIL`}`,
    ...report.homeFindings.map((f) => `  ${f}`),
    '',
    report.ruleMap
      ? `rule targets outside bot sets (${report.ruleCount} rules read): ${report.ruleTargetsOutside.length === 0 ? 'none' : `${report.ruleTargetsOutside.length} skills: FAIL`}`
      : 'rule targets: the store holds no rule map, so none are checked',
    ...report.ruleTargetsOutside.map((g) => `  ${g.skill}: ${g.rules} rules, ${g.bots.length} bots`),
    ...(report.unmatchedActors.length > 0
      ? ['', `Actors with rules but no bot home on this machine (unchecked here): ${report.unmatchedActors.join(', ')}`]
      : []),
    ...formatTopics(report, routing),
    ...report.warnings.map((w) => `warning: ${w}`),
    ...retiredWarnings(report).map((w) => `warning: ${w}`),
    '',
    report.ok && (routing?.ok ?? true) ? 'PASS' : 'FAIL'
  ].join('\n')
}

if (import.meta.main) {
  const args = process.argv.slice(2)
  const json = args.includes('--json')
  const valued = ['--home', '--registry', '--core', '--bindings']
  const unknown = args.filter((a) => a.startsWith('--') && ![...valued, '--json', '--sync'].includes(a))
  if (unknown.length > 0) {
    console.error(
      `skill-reach-check: unknown option ${unknown.join(', ')}; options: ${valued.join(' <value>, ')} <value>, --json, --sync`
    )
    process.exit(2)
  }
  const value = (flag: string): string | undefined => {
    const at = args.indexOf(flag)
    return at >= 0 ? args[at + 1] : undefined
  }
  for (const flag of valued)
    if (args.includes(flag) && (value(flag) === undefined || value(flag)?.startsWith('--'))) {
      console.error(`skill-reach-check: ${flag} needs a value`)
      process.exit(2)
    }
  const home = value('--home') ?? homedir()
  const registered = readRegistry(value('--registry') ?? registryPath())
  const corePath = value('--core')
  const bindingsPath = value('--bindings')
  const checkOptions = {
    ...(corePath ? { core: resolve(corePath) } : {}),
    ...(bindingsPath ? { bindings: resolve(bindingsPath) } : {})
  }
  const store =
    args.find((a, i) => !a.startsWith('--') && !valued.includes(args[i - 1] as string)) ??
    resolveRepo('ki-cairn-store', registered)
  if (!store) {
    console.error('skill-reach-check: ki-cairn-store is not in the KI registry; pass the store folder')
    process.exit(2)
  }
  const registry = withStore(registered, store)
  const retiredList = readRetiredList()
  if (retiredList.problem)
    console.error(
      `skill-reach-check: ${retiredList.problem}; running without the retired-skill list, so a retired skill a bot still names or links is judged like any other`
    )
  const options = { ...checkOptions, ...(retiredList.retired ? { retired: retiredList.retired } : {}) }
  try {
    let report = check(store, home, registry, options)
    if (args.includes('--sync')) {
      const before = new Map(report.bots.map((b) => [b.bot, b.loaded.length]))
      const results = syncLinks(report, home, registry)
      report = check(store, home, registry, options)
      for (const r of results) {
        if (r.skipped) {
          console.log(`${r.bot}: skipped, matched no roster actor`)
          continue
        }
        const after = report.bots.find((b) => b.bot === r.bot)?.loaded.length
        const names = (l: SyncResult['added']): string => [...new Set(l.map((x) => x.skill))].join(', ') || '-'
        console.log(
          `${r.bot}: loaded ${before.get(r.bot)} -> ${after}; added ${names(r.added)}; removed ${names(r.removed)}`
        )
      }
    }
    const routing = routeTopics(store, report.topics)
    console.log(
      json
        ? JSON.stringify(
            { ...report, retiredWarnings: retiredWarnings(report), routing },
            (k, v) => (k === 'sources' ? undefined : v),
            2
          )
        : formatTable(report, routing)
    )
    process.exit(report.ok && routing.ok ? 0 : 1)
  } catch (error) {
    console.error(`skill-reach-check: ${(error as Error).message}`)
    process.exit(2)
  }
}
