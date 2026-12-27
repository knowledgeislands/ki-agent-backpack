import { describe, expect, test } from 'bun:test'
import {
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  readlinkSync,
  renameSync,
  symlinkSync,
  unlinkSync,
  writeFileSync
} from 'node:fs'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import {
  CORE,
  check,
  matchHome,
  RULEMAP_PATH,
  readRegistry,
  registryPath,
  resolveRepo
} from '../skills/repository/ki-repo-backpack/scripts/rubric/contexts/skill-reach.ts'
import {
  formatTable,
  parseRetiredList,
  RETIRED_COMMAND,
  type RunCommand,
  readRetiredList,
  routeTopics,
  syncLinks
} from './skill-reach-check.ts'

const link = (name: string) => `[${name}](https://example.org/skills/work/${name}/SKILL.md)`

const RULEMAP = `# Maps

## BOTS.md rule-to-skill map

| Source | Rule | Home | Disposition |
| --- | --- | --- | --- |
| B001 · [line 1](https://x/y) | A rule | ${link('ki-coordination')} | Move |
| B002 · [line 2](https://x/y) | A rule | ${link('ki-git')} | Move |

## Soul rules and their proposed homes

| Source | Clause | Home | Disposition |
| --- | --- | --- | --- |
| alpha · [line 2](https://x/y) | Clause | ${link('ki-acquire')}; ${link('ki-delegation')} | Split |
| ghost · [line 3](https://x/y) | Clause | ${link('ki-acquire')} | Split |
`

function skill(root: string, ...path: string[]) {
  const dir = join(root, ...path)
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'SKILL.md'), '---\nname: x\n---\n')
  return dir
}

function fixture() {
  const root = tempDir('skill-reach-')
  const store = join(root, 'store')
  const home = join(root, 'home')
  const repos = join(root, 'repos')
  mkdirSync(join(store, 'work/cairn/cairn.apex'), { recursive: true })
  writeFileSync(join(store, RULEMAP_PATH), RULEMAP)
  writeFileSync(
    join(store, 'work/cairn/cairn.apex/_index.md'),
    '---\nki-primary-repository: fo/app\nki-repositories:\n  - fo/app\n  - fo/other\nki-workers:\n  - id: actor:alpha\n    role: guardian\n---\n# x\n'
  )
  for (const [bot, agent] of [
    ['alpha', 'claude'],
    ['beta', 'codex']
  ] as const) {
    mkdirSync(join(home, '.orca/bots', bot), { recursive: true })
    writeFileSync(join(home, '.orca/bots', bot, 'bot.json'), JSON.stringify({ name: bot, agent }))
  }
  // Shared backpack with the core skills and some others.
  for (const name of [...CORE, 'ki-repo', 'ki-work-roadmap', 'ki-extra', 'ki-coordination'])
    skill(repos, 'ki/ki-agent-backpack/skills/group', name)
  skill(repos, 'tn/tn-agent-backpack/skills', 'lgl-track-review')
  skill(repos, 'tn/tn-agent-backpack/skills', 'lgl-unused') // in the backpack but never declared
  mkdirSync(join(repos, 'fo/app'), { recursive: true })
  writeFileSync(
    join(repos, 'fo/app/.ki.toml'),
    '[repo]\nbackpacks = [\n  "knowledgeislands/ki-agent-backpack",\n  "https://github.com/krisb/tn-agent-backpack",\n]\n\n[skills.ki-repo]\n[skills.ki-work-roadmap.areas]\n[skills.lgl-track-review]\n[skills.app-own]\n[skills.ki-undeclared-anywhere]\n'
  )
  skill(repos, 'fo/app/.agents/skills', 'app-own')
  mkdirSync(join(repos, 'fo/other'), { recursive: true })
  writeFileSync(join(repos, 'fo/other/.ki.toml'), '[skills.ki-extra]\n') // secondary: adds nothing
  const registry = new Map([
    ['ki-agent-backpack', join(repos, 'ki/ki-agent-backpack')],
    ['tn-agent-backpack', join(repos, 'tn/tn-agent-backpack')],
    ['app', join(repos, 'fo/app')],
    ['other', join(repos, 'fo/other')]
  ])
  return { root, store, home, repos, registry }
}

const ID_A = '3cea204b-75a2-45e1-bd88-3dbcecbc4eef'
const ID_B = '3e2139dc-336f-4ba0-aa53-00ee2bde2531'

/** Writes roster actors, each with an optional `ki-orca-id`. */
function roster(store: string, actors: Record<string, string | undefined>) {
  for (const [id, orca] of Object.entries(actors)) {
    mkdirSync(join(store, 'roster/actors', id), { recursive: true })
    writeFileSync(
      join(store, 'roster/actors', id, '_index.md'),
      `---\nki-id: actor:${id}\n${orca ? `ki-orca-id: ${orca}\n` : ''}---\n# ${id}\n`
    )
  }
}

/** Renames a fixture home to a new folder and sets its manifest id. */
function rehome(home: string, from: string, to: string, id?: string, agent = 'claude') {
  renameSync(join(home, '.orca/bots', from), join(home, '.orca/bots', to))
  writeFileSync(join(home, '.orca/bots', to, 'bot.json'), JSON.stringify({ id, name: from, agent }))
}

function addHome(home: string, folder: string, id?: string) {
  mkdirSync(join(home, '.orca/bots', folder), { recursive: true })
  writeFileSync(join(home, '.orca/bots', folder, 'bot.json'), JSON.stringify({ id, name: folder, agent: 'claude' }))
}

describe('skill-reach-check', () => {
  test('resolves repository ids through the local registry alone and reports an unregistered id', () => {
    const { root, store, home, registry } = fixture()
    const elsewhere = join(root, 'elsewhere/app')
    mkdirSync(join(root, 'elsewhere'), { recursive: true })
    renameSync(registry.get('app') as string, elsewhere)
    const none = new Map([...registry].filter(([name]) => name !== 'app'))
    const unregistered = check(store, home, none)
    expect(unregistered.bots.find((b) => b.bot === 'alpha')?.required).toEqual([...CORE].sort())
    expect(unregistered.warnings.join('\n')).toContain('fo/app is not in the KI registry')
    const file = join(root, 'state/ki/registry.toml')
    mkdirSync(join(root, 'state/ki'), { recursive: true })
    writeFileSync(
      file,
      `schema = 1\n\n[repositories."app"]\nrepository = "https://github.com/fo/app"\npath = "${elsewhere}"\n`
    )
    const read = readRegistry(file)
    expect(read.get('app')).toBe(elsewhere)
    expect(resolveRepo('fo/app', read)).toBe(elsewhere)
    expect(resolveRepo('https://github.com/fo/app/', read)).toBe(elsewhere)
    expect(resolveRepo('fo/unknown', read)).toBeUndefined()
    expect(readRegistry(join(root, 'none.toml')).size).toBe(0)
    expect(registryPath({ XDG_STATE_HOME: '/s' }, '/h')).toBe('/s/ki/registry.toml')
    expect(registryPath({ KI_STATE_HOME: '/k' }, '/h')).toBe('/k/registry.toml')
    expect(registryPath({}, '/h')).toBe('/h/.local/state/ki/registry.toml')
    const moved = new Map([...registry, ['app', elsewhere]])
    const alpha = check(store, home, moved).bots.find((b) => b.bot === 'alpha')
    expect(alpha?.required).toContain('ki-repo')
    expect(alpha?.sources['app-own']).toBe(join(elsewhere, '.agents/skills/app-own'))
  })

  test('computes core plus the primary repository declarations only, and reports unresolved names', () => {
    const { store, home, registry } = fixture()
    const report = check(store, home, registry)
    const alpha = report.bots.find((b) => b.bot === 'alpha')
    const beta = report.bots.find((b) => b.bot === 'beta')
    expect(alpha?.primaries).toEqual(['fo/app'])
    expect(alpha?.required).toEqual(
      [...CORE, 'app-own', 'ki-repo', 'ki-undeclared-anywhere', 'ki-work-roadmap', 'lgl-track-review'].sort()
    )
    expect(alpha?.required).not.toContain('ki-extra') // secondary repository
    expect(alpha?.required).not.toContain('lgl-unused') // not every backpack skill
    expect(alpha?.unresolved).toEqual(['ki-undeclared-anywhere'])
    expect(alpha?.sources['app-own']).toContain('fo/app/.agents/skills/app-own')
    expect(alpha?.sources['lgl-track-review']).toContain('tn-agent-backpack')
    expect(beta?.required).toEqual([...CORE].sort()) // no package
    expect(report.setsOk).toBe(false)
    expect(formatTable(report)).toContain('FAIL')
  })

  test('counts host-wide skills as loaded and follows symlinks and the right agent folders', () => {
    const { root, store, home, registry } = fixture()
    const real = skill(root, 'elsewhere', 'ki-git')
    mkdirSync(join(home, '.claude/skills'), { recursive: true })
    symlinkSync(real, join(home, '.claude/skills/ki-git'))
    skill(home, '.agents/skills', 'ki-work-package')
    mkdirSync(join(home, '.claude/skills/ki-authoring'), { recursive: true }) // no SKILL.md: not loaded
    const report = check(store, home, registry)
    expect(report.bots.find((b) => b.bot === 'alpha')?.loaded).toEqual(['ki-git'])
    expect(report.bots.find((b) => b.bot === 'beta')?.loaded).toEqual(['ki-work-package'])
    expect(report.bots.find((b) => b.bot === 'beta')?.missing).toEqual(['ki-agentic-bots', 'ki-authoring', 'ki-git'])
  })

  test('reports rule targets outside the computed sets as their own failure', () => {
    const { store, home, registry } = fixture()
    const report = check(store, home, registry)
    const gap = (skill: string) => report.ruleTargetsOutside.find((g) => g.skill === skill)
    expect(gap('ki-coordination')).toEqual({ skill: 'ki-coordination', rules: 1, bots: ['alpha', 'beta'] })
    expect(gap('ki-acquire')?.bots).toEqual(['alpha']) // the alpha soul rule only
    expect(gap('ki-delegation')?.bots).toEqual(['alpha'])
    expect(gap('ki-git')).toBeUndefined() // core
    expect(formatTable(report)).toContain('rule targets outside bot sets')

    // Every bot's set satisfied but a rule target outside it: the check still fails, apart from setsOk.
    syncLinks(report, home, registry)
    const after = check(store, home, registry)
    expect(after.bots.find((b) => b.bot === 'beta')?.missing).toEqual([])
    expect(after.ruleTargetsOutside.length).toBeGreaterThan(0)
    expect(after.ok).toBe(false)
  })

  test('sync adds the set, removes backpack links outside it and keeps every other entry', () => {
    const { root, store, home, repos, registry } = fixture()
    const botHome = join(home, '.orca/bots/alpha')
    const own = join(botHome, 'skills')
    mkdirSync(join(botHome, '.claude'), { recursive: true })
    mkdirSync(join(botHome, '.agents'), { recursive: true })
    mkdirSync(own, { recursive: true })
    symlinkSync(own, join(botHome, '.claude/skills')) // both agent folders share one real folder
    symlinkSync(own, join(botHome, '.agents/skills'))
    const shared = join(repos, 'ki/ki-agent-backpack/skills/group')
    symlinkSync(join(shared, 'ki-extra'), join(own, 'ki-extra')) // backpack link outside the set
    symlinkSync(join(repos, 'fo/other'), join(own, 'ki-stale')) // a repository's folder, not a skills folder: kept
    const ownSkill = skill(botHome, 'private', 'bank-statements')
    symlinkSync(ownSkill, join(own, 'bank-statements')) // non-backpack link
    const elsewhere = skill(root, 'elsewhere', 'foreign')
    symlinkSync(elsewhere, join(own, 'foreign'))
    skill(own, 'real-dir-skill') // a real directory
    skill(own, 'ki-git') // a real directory sharing a set name is never replaced
    skill(home, '.claude/skills', 'ki-authoring') // host-wide: counts as loaded, so no link is made

    const report = check(store, home, registry)
    expect(report.bots.find((b) => b.bot === 'alpha')?.drift).toEqual(['ki-extra'])
    const [alpha] = syncLinks(report, home, registry)
    expect(alpha?.removed.map((r) => r.skill)).toEqual(['ki-extra'])
    expect(alpha?.added.map((a) => a.skill).sort()).toEqual([
      'app-own',
      'ki-agentic-bots',
      'ki-repo',
      'ki-work-package',
      'ki-work-roadmap',
      'lgl-track-review'
    ])
    expect(existsSync(join(own, 'ki-extra'))).toBe(false)
    expect(lstatSync(join(own, 'ki-stale')).isSymbolicLink()).toBe(true)
    expect(readlinkSync(join(own, 'bank-statements'))).toBe(ownSkill)
    expect(readlinkSync(join(own, 'foreign'))).toBe(elsewhere)
    expect(lstatSync(join(own, 'real-dir-skill')).isDirectory()).toBe(true)
    expect(lstatSync(join(own, 'ki-git')).isSymbolicLink()).toBe(false)
    expect(existsSync(join(own, 'ki-authoring'))).toBe(false)
    expect(readlinkSync(join(own, 'app-own'))).toContain('fo/app/.agents/skills/app-own')

    const after = check(store, home, registry)
    const a = after.bots.find((b) => b.bot === 'alpha')
    expect(a?.missing).toEqual([])
    expect(a?.drift).toEqual([])
    expect(a?.unresolved).toEqual(['ki-undeclared-anywhere'])
    expect(syncLinks(after, home, registry)[0]).toEqual({ bot: 'alpha', added: [], removed: [] }) // idempotent
  })

  test('matches a home named with an Orca id suffix to its actor, packages and soul rules', () => {
    const { store, home, registry } = fixture()
    roster(store, { alpha: ID_A, beta: undefined })
    rehome(home, 'alpha', `alpha-${ID_A}`, ID_A)
    const report = check(store, home, registry)
    const alpha = report.bots.find((b) => b.actor === 'alpha')
    expect(alpha?.bot).toBe(`alpha-${ID_A}`)
    expect(alpha?.matched).toBe(true)
    expect(alpha?.packages).toEqual(['cairn/cairn.apex'])
    expect(alpha?.required).toContain('lgl-track-review') // from its package, not just the core four
    expect(report.homeFindings).toEqual([])
    expect(report.homesOk).toBe(true)
    expect(report.unmatchedActors).toEqual(['ghost']) // alpha's soul rules are checked
    expect(report.ruleTargetsOutside.find((g) => g.skill === 'ki-acquire')?.bots).toEqual(['alpha'])
    expect(formatTable(report)).toContain('bot homes matched to roster actors: PASS')
  })

  test('similar names do not collide, and only an exact actor id after a full Orca id suffix matches', () => {
    const roll = new Map<string, string | undefined>([
      ['hob', undefined],
      ['hob-sol', ID_B],
      ['hob-terra', undefined]
    ])
    expect(matchHome(`hob-sol-${ID_B}`, ID_B, roll)).toEqual({ actor: 'hob-sol', matched: true })
    expect(matchHome('hob', undefined, roll)).toEqual({ actor: 'hob', matched: true })
    expect(matchHome(`hob-terra-${ID_A}`, ID_A, roll)).toEqual({ actor: 'hob-terra', matched: true })
    expect(matchHome('hob-solar', undefined, roll).matched).toBe(false) // no prefix matching
    expect(matchHome('hob-sol-3e2139dc', undefined, roll).matched).toBe(false) // a short hex is no Orca id
    expect(matchHome(`hob-sol-${ID_A}`, ID_A, roll).finding).toContain('roster ki-orca-id is') // wrong actor's id
    expect(matchHome(`hob-sol-${ID_B}`, ID_A, roll).finding).toContain('but its bot.json id is') // suffix vs manifest
    expect(matchHome(`HOB-SOL-${ID_B.toUpperCase()}`, ID_B, roll)).toEqual({ actor: 'hob-sol', matched: true })
    expect(matchHome(`x-${ID_A}`, ID_A, undefined)).toEqual({ actor: 'x', matched: true }) // no roster: name alone
    expect(matchHome('hob', ID_B, roll).finding).toBe(
      'home hob has Orca id ' + ID_B + ', which the roster gives actor hob-sol'
    )
  })

  test('an unmatched home or two homes for one actor fail the check, and sync leaves them alone', () => {
    const { store, home, registry } = fixture()
    roster(store, { alpha: ID_A, beta: undefined })
    addHome(home, `alpha-${ID_A}`, ID_A) // a second home for alpha
    addHome(home, 'alphabet') // matches no actor
    const report = check(store, home, registry)
    expect(report.homeFindings).toEqual([
      'home alphabet matches no roster actor (looked for alphabet)',
      `actor alpha has 2 homes: alpha, alpha-${ID_A}`
    ])
    expect(report.homesOk).toBe(false)
    expect(report.ok).toBe(false)
    expect(report.bots.filter((b) => !b.matched).map((b) => b.bot)).toEqual(['alpha', `alpha-${ID_A}`, 'alphabet'])
    expect(report.unmatchedActors).not.toContain('alpha') // it has homes; both are failed above
    const table = formatTable(report)
    expect(table).toContain('2 findings: FAIL')
    expect(table).toContain('alphabet (unmatched)')
    const results = syncLinks(report, home, registry)
    expect(results.filter((r) => r.skipped).map((r) => r.bot)).toEqual(['alpha', `alpha-${ID_A}`, 'alphabet'])
    expect(existsSync(join(home, '.orca/bots/alphabet/.claude'))).toBe(false)
    expect(results.find((r) => r.bot === 'beta')?.added.length).toBeGreaterThan(0)
  })

  test('a core file joins its skill pointers to every bot, and a missing link still fails', () => {
    const { store, home, registry } = fixture()
    roster(store, { alpha: undefined, beta: undefined })
    registry.set('store', store)
    const meeting = skill(store, '.agents/skills', 'ki-meeting') // the store's own copy
    const core = join(store, 'core.md')
    mkdirSync(join(store, 'work', 'x'), { recursive: true })
    writeFileSync(
      join(store, 'work', 'x', '_index.md'),
      '---\nki-method-read: 2026-01-01\nki-primary-repository: r\n---\n'
    )
    writeFileSync(
      core,
      [
        '# Bots',
        'Read `ki-meeting` for sittings and `ki-repo` for entering a repository; check `ki-method-read` and `ki-primary-repository` first; see also `ki-phantom`.',
        'Run `ki repo path store`; see [extra](https://example.org/skills/group/ki-extra/SKILL.md).'
      ].join('\n')
    )
    const report = check(store, home, registry, { core })
    expect(report.core).toEqual({ path: core, skills: ['ki-extra', 'ki-meeting', 'ki-repo'] })
    for (const b of report.bots)
      expect(b.required).toEqual(expect.arrayContaining(['ki-extra', 'ki-meeting', 'ki-repo']))
    const beta = report.bots.find((b) => b.bot === 'beta')
    expect(beta?.missing).toEqual([...CORE, 'ki-extra', 'ki-meeting', 'ki-repo'].sort())
    expect(beta?.sources['ki-meeting']).toBe(meeting)
    // Front-matter keys the store's records use are fields, not pointers; an unknown skill name still warns.
    expect(report.warnings).toHaveLength(1)
    expect(report.warnings.join('\n')).toContain('`ki-phantom`, which is no skill')
    expect(formatTable(report)).toContain(`core ${core}: ki-extra, ki-meeting, ki-repo`)

    syncLinks(report, home, registry)
    const synced = check(store, home, registry, { core })
    const betaHome = join(home, '.orca/bots/beta/.agents/skills')
    expect(readlinkSync(join(betaHome, 'ki-meeting'))).toBe(meeting)
    expect(synced.bots.find((b) => b.bot === 'beta')?.missing).toEqual([])
    expect(synced.bots.find((b) => b.bot === 'beta')?.drift).toEqual([])

    // Without the core, the same links are drift outside the set.
    expect(check(store, home, registry).bots.find((b) => b.bot === 'beta')?.drift).toEqual([
      'ki-extra',
      'ki-meeting',
      'ki-repo'
    ])

    // A link the core needs, taken away, fails again.
    unlinkSync(join(betaHome, 'ki-meeting'))
    const gap = check(store, home, registry, { core })
    expect(gap.bots.find((b) => b.bot === 'beta')?.missing).toEqual(['ki-meeting'])
    expect(gap.setsOk).toBe(false)
    expect(gap.ok).toBe(false)
  })

  test('a core link to a skill found nowhere is unresolved for every bot', () => {
    const { store, home, registry } = fixture()
    roster(store, { alpha: undefined, beta: undefined })
    const core = join(store, 'core.md')
    writeFileSync(core, 'See [ghost](https://example.org/skills/group/ki-ghost/SKILL.md).\n')
    const report = check(store, home, registry, { core })
    for (const b of report.bots) expect(b.unresolved).toContain('ki-ghost')
    expect(report.bots.find((b) => b.bot === 'beta')?.missing).not.toContain('ki-ghost')
    expect(report.setsOk).toBe(false)
  })

  test("a home whose Orca id is not its actor's, such as a stale one, fails and sync leaves it alone", () => {
    const { store, home, registry } = fixture()
    roster(store, { alpha: ID_A, beta: undefined })
    rehome(home, 'alpha', `alpha-${ID_B}`, ID_B) // a stale home: the roster now gives alpha another id
    const report = check(store, home, registry)
    expect(report.homeFindings).toEqual([
      `home alpha-${ID_B} has Orca id ${ID_B}, but actor alpha's roster ki-orca-id is ${ID_A}`
    ])
    expect(report.ok).toBe(false)
    const [stale] = syncLinks(report, home, registry)
    expect(stale).toEqual({ bot: `alpha-${ID_B}`, added: [], removed: [], skipped: true })
    expect(existsSync(join(home, '.orca/bots', `alpha-${ID_B}`, '.claude'))).toBe(false)
  })

  test('a core names a skill with its mode, and links into an unregistered store still count as managed', () => {
    const { store, home, registry } = fixture()
    roster(store, { alpha: undefined, beta: undefined })
    const meeting = skill(store, '.claude/skills', 'ki-meeting')
    const core = join(store, 'core.md')
    writeFileSync(core, 'Use `ki-meeting sit` for sittings.\n')
    expect([...registry.values()]).not.toContain(store)
    const report = check(store, home, registry, { core })
    expect(report.core?.skills).toEqual(['ki-meeting'])
    syncLinks(report, home, registry)
    expect(readlinkSync(join(home, '.orca/bots/beta/.agents/skills/ki-meeting'))).toBe(meeting)
    // Without the core the store link is drift, so the check sees the links it made.
    expect(check(store, home, registry).bots.find((b) => b.bot === 'beta')?.drift).toEqual(['ki-meeting'])
  })

  test("a plain run reads the store's BOTS.md as the core, and a named core replaces it", () => {
    const { root, store, home, registry } = fixture()
    roster(store, { alpha: undefined, beta: undefined })
    const meeting = skill(store, '.agents/skills', 'ki-meeting')
    const bootstrap = join(store, 'BOTS.md')
    writeFileSync(bootstrap, '# Bots\n\nRead `ki-meeting` for sittings and `ki-repo` for entering a repository.\n')
    const plain = check(store, home, registry)
    expect(plain.core).toEqual({ path: bootstrap, skills: ['ki-meeting', 'ki-repo'] })
    for (const b of plain.bots) expect(b.required).toEqual(expect.arrayContaining(['ki-meeting', 'ki-repo']))
    expect(formatTable(plain)).toContain(`core ${bootstrap}: ki-meeting, ki-repo`)

    // A plain sync links BOTS.md's pointers and a second plain run keeps them: nothing the core names is stripped.
    syncLinks(plain, home, registry)
    const synced = check(store, home, registry)
    const beta = synced.bots.find((b) => b.bot === 'beta')
    expect(readlinkSync(join(home, '.orca/bots/beta/.agents/skills/ki-meeting'))).toBe(meeting)
    expect(beta?.missing).toEqual([])
    expect(beta?.drift).toEqual([])
    expect(syncLinks(synced, home, registry).find((r) => r.bot === 'beta')).toEqual({
      bot: 'beta',
      added: [],
      removed: []
    })

    // A named core is read in place of BOTS.md, so what only BOTS.md points to is drift under it.
    const other = join(root, 'candidate.md')
    writeFileSync(other, 'Read `ki-repo`.\n')
    const named = check(store, home, registry, { core: other })
    expect(named.core).toEqual({ path: other, skills: ['ki-repo'] })
    expect(named.bots.find((b) => b.bot === 'beta')?.drift).toEqual(['ki-meeting'])

    // A real gap still fails a plain run.
    unlinkSync(join(home, '.orca/bots/beta/.agents/skills/ki-meeting'))
    const gap = check(store, home, registry)
    expect(gap.bots.find((b) => b.bot === 'beta')?.missing).toEqual(['ki-meeting'])
    expect(gap.ok).toBe(false)
  })

  test('a plain run still refuses a stale home with BOTS.md present, and needs no rule map', () => {
    const { store, home, registry } = fixture()
    roster(store, { alpha: ID_A, beta: undefined })
    writeFileSync(join(store, 'BOTS.md'), 'Read `ki-repo`.\n')
    rehome(home, 'alpha', `alpha-${ID_B}`, ID_B)
    const report = check(store, home, registry)
    expect(report.homeFindings).toEqual([
      `home alpha-${ID_B} has Orca id ${ID_B}, but actor alpha's roster ki-orca-id is ${ID_A}`
    ])
    expect(report.ok).toBe(false)
    expect(syncLinks(report, home, registry)[0]).toEqual({
      bot: `alpha-${ID_B}`,
      added: [],
      removed: [],
      skipped: true
    })

    unlinkSync(join(store, RULEMAP_PATH))
    const noMap = check(store, home, registry)
    expect(noMap.ruleCount).toBe(0)
    expect(noMap.ruleMap).toBe(false)
    expect(noMap.ruleTargetsOutside).toEqual([])
    expect(formatTable(noMap)).toContain('the store holds no rule map')
    expect(noMap.core?.skills).toEqual(['ki-repo'])
  })

  test('the command reads BOTS.md with no --core and the named file with one', () => {
    const { root, store, home, registry } = fixture()
    roster(store, { alpha: undefined, beta: undefined })
    writeFileSync(join(store, 'BOTS.md'), 'Read `ki-repo`.\n')
    const other = join(root, 'candidate.md')
    writeFileSync(other, 'Read `ki-extra`.\n')
    const file = join(root, 'registry.toml')
    writeFileSync(file, [...registry].map(([name, path]) => `[repositories."${name}"]\npath = "${path}"\n`).join('\n'))
    const run = (...args: string[]) =>
      JSON.parse(
        Bun.spawnSync(
          [
            'bun',
            join(import.meta.dir, 'skill-reach-check.ts'),
            store,
            '--home',
            home,
            '--registry',
            file,
            '--json',
            ...args
          ],
          { stderr: 'pipe' }
        ).stdout.toString()
      ) as { core?: { path: string; skills: string[] } }
    expect(run().core).toEqual({ path: join(store, 'BOTS.md'), skills: ['ki-repo'] })
    expect(run('--core', other).core).toEqual({ path: other, skills: ['ki-extra'] })
  })

  test('the command rejects an unknown option or a valued option with no value', () => {
    const run = (...args: string[]) =>
      Bun.spawnSync(['bun', join(import.meta.dir, 'skill-reach-check.ts'), ...args], { stderr: 'pipe' })
    const eq = run('/nowhere', '--core=x.md')
    expect(eq.exitCode).toBe(2)
    expect(eq.stderr.toString()).toContain('unknown option --core=x.md')
    const bare = run('/nowhere', '--core')
    expect(bare.exitCode).toBe(2)
    expect(bare.stderr.toString()).toContain('--core needs a value')
  })

  test('the command reads a candidate core bindings file with --bindings', () => {
    const { root, store, home, registry } = fixture()
    roster(store, { alpha: undefined, beta: undefined })
    writeFileSync(join(store, 'BINDINGS.md'), 'Read `ki-repo`.\n')
    const other = join(root, 'candidate-bindings.md')
    writeFileSync(other, 'Read `ki-extra`.\n')
    const file = join(root, 'registry.toml')
    writeFileSync(file, [...registry].map(([name, path]) => `[repositories."${name}"]\npath = "${path}"\n`).join('\n'))
    const run = (...args: string[]) =>
      JSON.parse(
        Bun.spawnSync(
          [
            'bun',
            join(import.meta.dir, 'skill-reach-check.ts'),
            store,
            '--home',
            home,
            '--registry',
            file,
            '--json',
            ...args
          ],
          { stderr: 'pipe' }
        ).stdout.toString()
      ) as { bindings?: { path: string; skills: string[] }; routing: { present: boolean } }
    expect(run().bindings).toEqual({ path: join(store, 'BINDINGS.md'), skills: ['ki-repo'] })
    expect(run('--bindings', other).bindings).toEqual({ path: other, skills: ['ki-extra'] })
    expect(run().routing.present).toBe(false)
  })
})

/** Fictional binding topics: two topic files, a core naming both, and an id index. */
function topicStore() {
  const base = fixture()
  const { store } = base
  roster(store, { alpha: undefined, beta: undefined })
  mkdirSync(join(store, 'bindings'), { recursive: true })
  writeFileSync(join(store, 'BOTS.md'), '# Bots\n\nRead `ki-repo`. Lanterns follow [X1](BINDINGS.md#core).\n')
  writeFileSync(
    join(store, 'BINDINGS.md'),
    [
      '# Bindings',
      '',
      '**C1 Lanterns** (X1). Use `ki-coordination` here.',
      '',
      '| File | Read when | Ids |',
      '| --- | --- | --- |',
      '| [bindings/kettles.md](bindings/kettles.md) | Boiling water | K1, K2 |',
      '| [bindings/gardens.md](bindings/gardens.md) | Watering plants | G1 |',
      '',
      '| Id | Where |',
      '| --- | --- |',
      '| K1 | `bindings/kettles.md` |',
      '| G1 | `bindings/gardens.md` |',
      ''
    ].join('\n')
  )
  const topic = (name: string, front: string, body = '') =>
    writeFileSync(join(store, 'bindings', name), `${front ? `---\n${front}\n---\n` : ''}# ${name}\n\n${body}`)
  topic(
    'kettles.md',
    'ki-read-when: Boiling water or descaling a kettle.\nki-triggers: [kettle, boil, descale, steam]\nki-skills: [ki-extra]\nki-binding-ids: [K1, K2]',
    '| Id | Binding |\n| --- | --- |\n| K1 | Boil once. See [X1](../BINDINGS.md). |\n'
  )
  topic(
    'gardens.md',
    'ki-read-when: Watering plants or pruning hedges.\nki-triggers:\n  - garden\n  - water\n  - prune\n  - hedge\nki-binding-ids: [G1]'
  )
  return { ...base, topic }
}

describe('binding topics', () => {
  test('a store without bindings/ has no topics and no findings', () => {
    const { store, home, registry } = fixture()
    roster(store, { alpha: undefined, beta: undefined })
    const report = check(store, home, registry)
    expect(report.topics).toEqual([])
    expect(report.topicFindings).toEqual([])
    expect(report.topicsOk).toBe(true)
    expect(formatTable(report)).not.toContain('binding topics')
  })

  test('reads core skill pointers from both BOTS.md and BINDINGS.md, and a well-formed set of topics passes', () => {
    const { store, home, registry } = topicStore()
    const report = check(store, home, registry)
    expect(report.core?.skills).toEqual(['ki-repo'])
    expect(report.bindings).toEqual({ path: join(store, 'BINDINGS.md'), skills: ['ki-coordination'] })
    for (const b of report.bots) expect(b.required).toEqual(expect.arrayContaining(['ki-repo', 'ki-coordination']))
    expect(report.topics.map((t) => [t.file, t.ids, t.triggers.length])).toEqual([
      ['bindings/gardens.md', ['G1'], 4],
      ['bindings/kettles.md', ['K1', 'K2'], 4]
    ])
    expect(report.topicFindings).toEqual([])
    expect(formatTable(report)).toContain('binding topics (2 files): PASS')
  })

  test("a topic's skills never change a computed set and are reported only", () => {
    const { store, home, registry } = topicStore()
    const withSkill = check(store, home, registry)
    writeFileSync(
      join(store, 'bindings/kettles.md'),
      '---\nki-read-when: Boiling water.\nki-binding-ids: [K1, K2]\n---\n# Kettles\n'
    )
    const without = check(store, home, registry)
    expect(withSkill.bots.map((b) => b.required)).toEqual(without.bots.map((b) => b.required))
    expect(withSkill.bots.every((b) => !b.required.includes('ki-extra'))).toBe(true)
    expect(withSkill.topicNotes).toEqual([
      'bindings/kettles.md names ki-extra, outside the set of alpha, beta; read by path, not linked'
    ])
    expect(withSkill.topicsOk).toBe(true)
  })

  test('a topic without ki-read-when or front matter, or naming an unknown skill, fails', () => {
    const { store, home, registry, topic } = topicStore()
    topic('gardens.md', 'ki-triggers: [garden]\nki-skills: [ki-nowhere]\nki-binding-ids: [G1]')
    topic('kettles.md', '')
    const report = check(store, home, registry)
    expect(report.topicFindings).toEqual(
      expect.arrayContaining([
        'bindings/gardens.md has no ki-read-when',
        'bindings/gardens.md names skill ki-nowhere, which resolves nowhere',
        'bindings/kettles.md has no front matter'
      ])
    )
    expect(report.ok).toBe(false)
  })

  test('a duplicated id fails, in two topics or in a topic and the core', () => {
    const { store, home, registry, topic } = topicStore()
    topic('gardens.md', 'ki-read-when: Watering plants.\nki-binding-ids: [G1, K2]')
    expect(check(store, home, registry).topicFindings).toContain(
      'id K2 is held by bindings/gardens.md and bindings/kettles.md'
    )
    topic('gardens.md', 'ki-read-when: Watering plants.\nki-binding-ids: [G1]')
    const core = join(store, 'BINDINGS.md')
    writeFileSync(core, `---\nki-binding-ids: [X1, G1]\n---\n${readFileSync(core, 'utf8')}`)
    expect(check(store, home, registry).topicFindings).toContain('id G1 is held by BINDINGS.md and bindings/gardens.md')
  })

  test('an unindexed topic fails, and so does a table entry with no file', () => {
    const { store, home, registry, topic } = topicStore()
    topic('orchards.md', 'ki-read-when: Picking fruit.\nki-binding-ids: [P1]')
    unlinkSync(join(store, 'bindings/gardens.md'))
    const findings = check(store, home, registry).topicFindings
    expect(findings).toContain('bindings/orchards.md is missing from the topic table in BINDINGS.md')
    expect(findings).toContain('BINDINGS.md names bindings/gardens.md, which does not exist')
    // Files the engine does not treat as topics need no entry.
    topic('_notes.md', '')
    writeFileSync(join(store, 'bindings/README.md'), '# About\n')
    expect(check(store, home, registry).topicFindings.filter((f) => /_notes|README/.test(f))).toEqual([])
  })

  test('a stale id citation fails, and an index row that disagrees fails', () => {
    const { store, home, registry } = topicStore()
    writeFileSync(
      join(store, 'BOTS.md'),
      'See [K1](BINDINGS.md) and [G1](bindings/kettles.md#g1) and [X1](BINDINGS.md).\n'
    )
    const core = join(store, 'BINDINGS.md')
    writeFileSync(
      core,
      readFileSync(core, 'utf8').replace(
        '| G1 | `bindings/gardens.md` |',
        '| G1 | `bindings/kettles.md` |\n| K2 | [Core](#k2) |'
      )
    )
    const findings = check(store, home, registry).topicFindings
    expect(findings).toEqual(
      expect.arrayContaining([
        'BOTS.md cites K1 at BINDINGS.md, but bindings/kettles.md holds it',
        'BOTS.md cites G1 at bindings/kettles.md, but bindings/gardens.md holds it',
        "BINDINGS.md's index puts G1 in bindings/kettles.md, but bindings/gardens.md holds it",
        'BINDINGS.md keeps a row for K2 in the core, but bindings/kettles.md holds it'
      ])
    )
    expect(findings.some((f) => f.includes('X1'))).toBe(false)
    expect(formatTable(check(store, home, registry))).toContain('findings: FAIL')
  })

  test('a routing case routes to its topic and a near miss loses; a case for no topic fails', () => {
    const { store, home, registry } = topicStore()
    const report = check(store, home, registry)
    expect(routeTopics(store, report.topics).present).toBe(false)
    writeFileSync(
      join(store, 'bindings/_triggers.toml'),
      '[kettles]\nyes = ["descale the kettle before it boils"]\nno = ["water the hedge after pruning"]\n\n[gardens]\nyes = ["prune the hedge and water the garden"]\n'
    )
    const passing = routeTopics(store, report.topics)
    expect(passing.results.map((r) => [r.skill, r.kind, r.ok])).toEqual([
      ['kettles', 'yes', true],
      ['kettles', 'no', true],
      ['gardens', 'yes', true]
    ])
    expect(passing.ok).toBe(true)
    expect(formatTable(report, passing)).toContain('topic routing cases: 3/3 pass: PASS')
    writeFileSync(
      join(store, 'bindings/_triggers.toml'),
      '[kettles]\nno = ["boil the kettle for steam"]\n\n[orchards]\nyes = ["pick apples"]\n'
    )
    const failing = routeTopics(store, report.topics)
    expect(failing.failures).toEqual([
      'bindings/_triggers.toml has cases for orchards, which is no topic file',
      '"boil the kettle for steam" is a near miss for kettles but ranks it first'
    ])
    expect(failing.ok).toBe(false)
  })
})

describe('retired-skill list', () => {
  const LIST =
    '[{ "skill": "ki-undeclared-anywhere", "successor": "ki-repo" }, { "skill": "ki-trades", "successor": null }]'

  test("parses ki's plain array of skills and successors, and refuses any other shape", () => {
    expect(parseRetiredList(LIST)).toEqual([
      { skill: 'ki-undeclared-anywhere', successor: 'ki-repo' },
      { skill: 'ki-trades', successor: null }
    ])
    expect(parseRetiredList('[]')).toEqual([])
    expect(() => parseRetiredList('{ "retired": [] }')).toThrow('not an array')
    expect(() => parseRetiredList('[{ "skill": "ki-x" }]')).toThrow('entry 0')
    expect(() => parseRetiredList('[{ "skill": "", "successor": null }]')).toThrow('entry 0')
  })

  test('reads the list through the injected command, and a retired name warns in the table instead of failing', () => {
    const calls: (readonly string[])[] = []
    const run: RunCommand = (command) => {
      calls.push(command)
      return { exitCode: 0, stdout: LIST, stderr: '' }
    }
    const list = readRetiredList(run)
    expect(calls).toEqual([RETIRED_COMMAND])
    expect(list.problem).toBeUndefined()
    const { store, home, registry } = fixture()
    roster(store, { alpha: undefined, beta: undefined })
    const report = check(store, home, registry, { retired: list.retired ?? [] })
    expect(report.bots.find((b) => b.bot === 'alpha')?.unresolved).toEqual([])
    expect(formatTable(report)).toContain(
      'warning: bot alpha names retired ki-undeclared-anywhere (successor ki-repo; declared by fo/app) in its skill set'
    )
  })

  test('falls back without the list when ki is missing, fails or prints an unreadable list', () => {
    const missing = readRetiredList(() => {
      throw new Error('Executable not found in $PATH: "ki"')
    })
    expect(missing).toEqual({
      problem: '`ki skill retired --format json` could not run (Executable not found in $PATH: "ki")'
    })
    const failed = readRetiredList(() => ({ exitCode: 1, stdout: '', stderr: 'unknown command retired\nmore' }))
    expect(failed.problem).toBe('`ki skill retired --format json` failed (unknown command retired)')
    const garbled = readRetiredList(() => ({ exitCode: 0, stdout: 'not json', stderr: '' }))
    expect(garbled.retired).toBeUndefined()
    expect(garbled.problem).toContain('printed an unreadable list')
    const { store, home, registry } = fixture()
    roster(store, { alpha: undefined, beta: undefined })
    const report = check(store, home, registry, garbled.retired ? { retired: garbled.retired } : {})
    expect(report.bots.find((b) => b.bot === 'alpha')?.unresolved).toEqual(['ki-undeclared-anywhere'])
    expect(formatTable(report)).not.toContain('names retired')
  })

  test('the command says plainly that ki is missing and still runs the check', () => {
    const { root, store, home, registry } = fixture()
    roster(store, { alpha: undefined, beta: undefined })
    const file = join(root, 'registry.toml')
    writeFileSync(file, [...registry].map(([name, path]) => `[repositories."${name}"]\npath = "${path}"\n`).join('\n'))
    const run = Bun.spawnSync(
      [process.execPath, join(import.meta.dir, 'skill-reach-check.ts'), store, '--home', home, '--registry', file],
      { stderr: 'pipe', env: { ...process.env, PATH: join(root, 'no-bin') } }
    )
    expect(run.stderr.toString()).toContain('running without the retired-skill list')
    expect(run.stdout.toString()).toContain('2 bots, 2 with gaps: FAIL')
    expect(run.stdout.toString()).not.toContain('names retired')
    expect(run.exitCode).toBe(1)
  })
})
