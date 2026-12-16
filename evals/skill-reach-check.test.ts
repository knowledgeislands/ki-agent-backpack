import { describe, expect, test } from 'bun:test'
import { existsSync, lstatSync, mkdirSync, readlinkSync, renameSync, symlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import {
  CORE,
  check,
  RULEMAP_PATH,
  readRegistry,
  registryPath,
  resolveRepo
} from '../skills/repository/ki-repo-backpack/scripts/rubric/contexts/skill-reach.ts'
import { formatTable, syncLinks } from './skill-reach-check.ts'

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
})
