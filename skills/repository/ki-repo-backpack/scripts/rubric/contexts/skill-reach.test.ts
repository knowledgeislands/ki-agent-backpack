import { describe, expect, test } from 'bun:test'
import { mkdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import type { RubricFamily } from '../../shared/rubric.ts'
import catalogue from '../items/index.ts'
import type { BackpackReachContext, BackpackRubricContext } from './backpack.ts'
import { CORE, inspectSkillReach, RULEMAP_PATH, reachOutcomes } from './skill-reach.ts'

const RULEMAP = `# Maps

## BOTS.md rule-to-skill map

| Source | Rule | Home | Disposition |
| --- | --- | --- | --- |
| B001 · [line 1](https://example.org) | A rule | [ki-git](https://example.org/skills/work/ki-git/SKILL.md) | Move |
`

const fixture = () => {
  const root = tempDir('skill-reach-rubric-')
  const backpack = join(root, 'repos/ki-agent-backpack')
  const store = join(root, 'store')
  const home = join(root, 'home')
  for (const name of CORE) {
    mkdirSync(join(backpack, 'skills/group', name), { recursive: true })
    writeFileSync(join(backpack, 'skills/group', name, 'SKILL.md'), `---\nname: ${name}\n---\n`)
  }
  mkdirSync(join(store, 'work/cairn/cairn.apex'), { recursive: true })
  writeFileSync(join(store, RULEMAP_PATH), RULEMAP)
  mkdirSync(join(store, 'roster/actors/alpha'), { recursive: true })
  writeFileSync(join(store, 'roster/actors/alpha/_index.md'), '---\nki-id: actor:alpha\n---\n# Alpha\n')
  mkdirSync(join(home, '.orca/bots/alpha/.claude/skills'), { recursive: true })
  writeFileSync(join(home, '.orca/bots/alpha/bot.json'), JSON.stringify({ name: 'alpha', agent: 'claude' }))
  for (const name of CORE)
    symlinkSync(join(backpack, 'skills/group', name), join(home, '.orca/bots/alpha/.claude/skills', name))
  mkdirSync(join(root, 'state'))
  writeFileSync(
    join(root, 'state/registry.toml'),
    `[repositories."ki-agent-backpack"]\npath = "${backpack}"\n\n[repositories."store"]\npath = "${store}"\n`
  )
  const environment = { KI_STATE_HOME: join(root, 'state') }
  return { root, backpack, store, home, environment }
}

describe('REACH-1 evidence', () => {
  test('passes when every bot holds exactly its computed set', () => {
    const { backpack, home, environment } = fixture()
    const outcomes = inspectSkillReach({ repository: backpack, userHome: home, environment })
    expect(outcomes.map((o) => o.status)).toEqual(['PASS', 'PASS'])
    expect(outcomes[0]?.message).toBe('every bot holds exactly its computed skill set (1 bot)')
  })

  test('fails a home that matches no roster actor', () => {
    const { backpack, home, environment } = fixture()
    mkdirSync(join(home, '.orca/bots/stray'), { recursive: true })
    writeFileSync(join(home, '.orca/bots/stray/bot.json'), JSON.stringify({ name: 'stray', agent: 'claude' }))
    const outcomes = inspectSkillReach({ repository: backpack, userHome: home, environment })
    expect(outcomes[0]).toEqual({
      status: 'VIOLATION',
      message: 'home stray matches no roster actor (looked for stray)'
    })
  })

  test('fails a bot that misses a skill and a rule target outside a set', () => {
    const { backpack, home, environment } = fixture()
    rmSync(join(home, '.orca/bots/alpha/.claude/skills/ki-git'))
    const missing = inspectSkillReach({ repository: backpack, userHome: home, environment })
    expect(missing[0]).toEqual({ status: 'VIOLATION', message: 'bot alpha misses ki-git' })

    const gap = reachOutcomes({
      store: '',
      bots: [],
      homeFindings: ['home stray matches no roster actor (looked for stray)'],
      unmatchedActors: ['ghost'],
      ruleMap: true,
      ruleCount: 1,
      ruleTargetsOutside: [{ skill: 'ki-extra', rules: 1, bots: ['alpha'] }],
      warnings: ['pkg: no ki-primary-repository'],
      setsOk: true,
      homesOk: false,
      topics: [],
      topicFindings: [],
      topicNotes: [],
      topicsOk: true,
      ok: false
    })
    expect(gap.map((o) => o.status)).toEqual(['VIOLATION', 'PASS', 'VIOLATION', 'INFO', 'INFO'])
    expect(gap[0]?.message).toBe('home stray matches no roster actor (looked for stray)')
    expect(gap[2]?.message).toBe('rule-map target ki-extra lies outside the computed set of alpha (1 rule)')
  })

  test('a binding topic finding fails, and a topic skill outside a set is information only', () => {
    const outcomes = reachOutcomes({
      store: '',
      bots: [],
      homeFindings: [],
      unmatchedActors: [],
      ruleMap: false,
      ruleCount: 0,
      ruleTargetsOutside: [],
      warnings: [],
      setsOk: true,
      homesOk: true,
      topics: [{ file: 'bindings/runs.md', readWhen: 'Launching a run.', triggers: [], skills: [], ids: ['X1'] }],
      topicFindings: ['id X1 is held by bindings/runs.md and bindings/rigs.md'],
      topicNotes: ['bindings/runs.md names ki-extra, outside the set of alpha; read by path, not linked'],
      topicsOk: false,
      ok: false
    })
    expect(outcomes.filter((o) => o.message.includes('bindings/')).map((o) => o.status)).toEqual(['VIOLATION', 'INFO'])
  })

  test('does not apply outside the shared backpack, without the store or without bot homes', () => {
    const { root, backpack, store, home, environment } = fixture()
    const elsewhere = inspectSkillReach({ repository: root, userHome: home, environment })
    expect(elsewhere.map((o) => o.status)).toEqual(['NOT_APPLICABLE'])
    const noRegistry = inspectSkillReach({ repository: backpack, userHome: home, environment: { KI_STATE_HOME: home } })
    expect(noRegistry.map((o) => o.status)).toEqual(['NOT_APPLICABLE'])
    rmSync(join(home, '.orca'), { recursive: true })
    expect(inspectSkillReach({ repository: backpack, userHome: home, environment })[0]?.message).toBe(
      'this machine has no Orca bot homes'
    )
    rmSync(join(store, RULEMAP_PATH))
    expect(inspectSkillReach({ repository: backpack, userHome: home, environment })[0]?.status).toBe('NOT_APPLICABLE')
  })

  test("finds the store by its BOTS.md and roster when the rule map is gone, and reads BOTS.md's pointers", () => {
    const { backpack, store, home, environment } = fixture()
    rmSync(join(store, RULEMAP_PATH))
    writeFileSync(join(store, 'BOTS.md'), 'Read `ki-meeting`.\n')
    mkdirSync(join(backpack, 'skills/group/ki-meeting'), { recursive: true })
    writeFileSync(join(backpack, 'skills/group/ki-meeting/SKILL.md'), '---\nname: ki-meeting\n---\n')
    const missing = inspectSkillReach({ repository: backpack, userHome: home, environment })
    expect(missing[0]).toEqual({ status: 'VIOLATION', message: 'bot alpha misses ki-meeting' })
    symlinkSync(join(backpack, 'skills/group/ki-meeting'), join(home, '.orca/bots/alpha/.claude/skills/ki-meeting'))
    const outcomes = inspectSkillReach({ repository: backpack, userHome: home, environment })
    expect(outcomes.map((o) => o.status)).toEqual(['PASS', 'INFO'])
    expect(outcomes[1]?.message).toContain('holds no rule map')
  })

  test('finds the store registered as ki-cairn-store with neither the rule map nor BOTS.md', () => {
    const { root, backpack, store, home, environment } = fixture()
    rmSync(join(store, RULEMAP_PATH))
    writeFileSync(
      join(root, 'state/registry.toml'),
      `[repositories."ki-agent-backpack"]\npath = "${backpack}"\n\n[repositories."ki-cairn-store"]\npath = "${store}"\n`
    )
    const outcomes = inspectSkillReach({ repository: backpack, userHome: home, environment })
    expect(outcomes.map((o) => o.status)).toEqual(['PASS', 'INFO'])
    rmSync(join(home, '.orca/bots/alpha/.claude/skills/ki-git'))
    expect(inspectSkillReach({ repository: backpack, userHome: home, environment })[0]).toEqual({
      status: 'VIOLATION',
      message: 'bot alpha misses ki-git'
    })
  })

  const withRetiredDeclaration = () => {
    const f = fixture()
    const repo = join(f.root, 'repos/work-repo')
    mkdirSync(repo, { recursive: true })
    writeFileSync(join(repo, '.ki.toml'), '[skills.ki-old-binding]\n')
    mkdirSync(join(f.store, 'work/area/pkg'), { recursive: true })
    writeFileSync(
      join(f.store, 'work/area/pkg/_index.md'),
      '---\nki-primary-repository: group/work-repo\nki-workers:\n  - id: actor:alpha\n---\n# Package\n'
    )
    writeFileSync(
      join(f.root, 'state/registry.toml'),
      `[repositories."ki-agent-backpack"]\npath = "${f.backpack}"\n\n[repositories."store"]\npath = "${f.store}"\n\n[repositories."work-repo"]\npath = "${repo}"\n`
    )
    symlinkSync(
      join(f.backpack, 'skills/group/ki-old-binding'),
      join(f.home, '.orca/bots/alpha/.claude/skills/ki-old-binding')
    )
    return f
  }

  test('without the retired list, a retired skill a set names fails as unresolved', () => {
    const { backpack, home, environment } = withRetiredDeclaration()
    const [outcome] = inspectSkillReach({ repository: backpack, userHome: home, environment })
    expect(outcome).toEqual({
      status: 'VIOLATION',
      message: 'bot alpha declares ki-old-binding, which resolves nowhere'
    })
  })

  test("with the retired list, a retired skill in a set or a home's links warns and names its successor", () => {
    const { backpack, home, environment } = withRetiredDeclaration()
    const retiredSkillNames = [
      { skill: 'ki-old-binding', successor: 'ki-git' },
      { skill: 'ki-trades', successor: null }
    ]
    const outcomes = inspectSkillReach({ repository: backpack, userHome: home, environment, retiredSkillNames })
    expect(outcomes.slice(0, 2)).toEqual([
      { status: 'PASS', message: 'every bot holds exactly its computed skill set (1 bot)' },
      {
        status: 'VIOLATION',
        level: 'WARN',
        message:
          'bot alpha names retired ki-old-binding (successor ki-git; declared by group/work-repo) in its skill set; links retired ki-old-binding (successor ki-git) in its home'
      }
    ])
    expect(outcomes.some((o) => o.status === 'VIOLATION' && o.level !== 'WARN')).toBe(false)

    symlinkSync(join(backpack, 'skills/group/ki-trades'), join(home, '.orca/bots/alpha/.claude/skills/ki-trades'))
    const linked = inspectSkillReach({ repository: backpack, userHome: home, environment, retiredSkillNames })
    expect(linked.map((o) => o.message)).toContain(
      'bot alpha names retired ki-old-binding (successor ki-git; declared by group/work-repo) in its skill set; links retired ki-old-binding (successor ki-git), ki-trades (no successor) in its home'
    )
    expect(inspectSkillReach({ repository: backpack, userHome: home, environment }).map((o) => o.message)).toContain(
      'bot alpha links ki-trades outside its set; declares ki-old-binding, which resolves nowhere'
    )
  })

  test('a retired name the shared backpack still provides stays silent', () => {
    const { backpack, home, environment } = fixture()
    const retiredSkillNames = [{ skill: 'ki-git', successor: 'ki-authoring' }]
    const outcomes = inspectSkillReach({ repository: backpack, userHome: home, environment, retiredSkillNames })
    expect(outcomes.map((o) => o.status)).toEqual(['PASS', 'PASS'])
    rmSync(join(home, '.orca/bots/alpha/.claude/skills/ki-git'))
    expect(inspectSkillReach({ repository: backpack, userHome: home, environment, retiredSkillNames })[0]).toEqual({
      status: 'VIOLATION',
      message: 'bot alpha misses ki-git'
    })
  })

  test('fails closed on an unreadable bot manifest', () => {
    const { backpack, home, environment } = fixture()
    writeFileSync(join(home, '.orca/bots/alpha/bot.json'), '{')
    const [outcome] = inspectSkillReach({ repository: backpack, userHome: home, environment })
    expect(outcome?.status).toBe('VIOLATION')
    expect(outcome?.message).toStartWith('the bot skill reach could not be read')
  })

  test('REACH-1 is a diagnostic FAIL item reading the lazily prepared outcomes', () => {
    const family = catalogue.families.find((f) => f.code === 'REACH') as
      | RubricFamily<BackpackRubricContext, BackpackReachContext>
      | undefined
    const item = family?.items[0]
    expect(item?.code).toBe('REACH-1')
    expect(item?.mechanical?.level).toBe('FAIL')
    expect(item?.mechanical?.overrideLevels).toEqual(['WARN'])
    expect(item?.mechanical?.remediation.class).toBe('diagnostic')
    let reads = 0
    const context: BackpackReachContext = {
      outcomes: () => {
        reads++
        return [{ status: 'NOT_APPLICABLE', message: 'n/a' }]
      }
    }
    expect(item?.mechanical?.audit.run(context)).toEqual([{ status: 'NOT_APPLICABLE', message: 'n/a' }])
    expect(reads).toBe(1)
  })
})
