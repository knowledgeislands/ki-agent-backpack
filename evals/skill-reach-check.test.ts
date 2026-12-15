import { describe, expect, test } from 'bun:test'
import { mkdirSync, symlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import { check, formatTable, RULEMAP_PATH } from './skill-reach-check.ts'

const link = (name: string) => `[${name}](https://example.org/skills/work/${name}/SKILL.md)`

const RULEMAP = `# Maps

## BOTS.md rule-to-skill map

| Source | Rule | Home | Disposition |
| --- | --- | --- | --- |
| B001 · [line 1](https://x/y) | A rule | ${link('ki-coordination')} | Move |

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
  mkdirSync(join(store, 'work/cairn/cairn.apex'), { recursive: true })
  writeFileSync(join(store, RULEMAP_PATH), RULEMAP)
  writeFileSync(
    join(store, 'work/cairn/cairn.apex/_index.md'),
    '---\nki-workers:\n  - id: actor:alpha\n    role: guardian\n---\n# x\n'
  )
  for (const [bot, agent] of [
    ['alpha', 'claude'],
    ['beta', 'codex']
  ] as const) {
    mkdirSync(join(home, '.orca/bots', bot), { recursive: true })
    writeFileSync(join(home, '.orca/bots', bot, 'bot.json'), JSON.stringify({ name: bot, agent }))
  }
  return { root, store, home }
}

describe('skill-reach-check', () => {
  test('reports missing skills per bot, following symlinks and the right agent folders', () => {
    const { root, store, home } = fixture()
    const real = skill(root, 'elsewhere', 'ki-git')
    mkdirSync(join(home, '.claude/skills'), { recursive: true })
    symlinkSync(real, join(home, '.claude/skills/ki-git'))
    skill(home, '.claude/skills', 'ki-authoring')
    skill(home, '.orca/bots/alpha/.claude/skills', 'ki-coordination')
    mkdirSync(join(home, '.claude/skills/ki-meeting'), { recursive: true }) // no SKILL.md: not loaded
    skill(home, '.agents/skills', 'ki-git')

    const report = check(store, home)
    const alpha = report.bots.find((b) => b.bot === 'alpha')
    const beta = report.bots.find((b) => b.bot === 'beta')
    expect(alpha?.agent).toBe('claude')
    expect(alpha?.packages).toEqual(['cairn/cairn.apex'])
    expect(alpha?.loaded).toEqual(['ki-authoring', 'ki-coordination', 'ki-git'])
    expect(alpha?.missing).toEqual(['ki-acquire', 'ki-delegation', 'ki-meeting', 'ki-work-package'])
    expect(beta?.agent).toBe('codex')
    expect(beta?.loaded).toEqual(['ki-git'])
    expect(beta?.missing).toEqual(['ki-authoring', 'ki-coordination', 'ki-meeting', 'ki-work-package'])
    expect(report.unmatchedActors).toEqual(['ghost'])
    expect(report.ok).toBe(false)
    expect(formatTable(report)).toContain('FAIL')
  })

  test('passes when every bot loads its required set', () => {
    const { store, home } = fixture()
    for (const name of [
      'ki-authoring',
      'ki-git',
      'ki-meeting',
      'ki-work-package',
      'ki-coordination',
      'ki-acquire',
      'ki-delegation'
    ]) {
      skill(home, '.claude/skills', name)
      skill(home, '.agents/skills', name)
    }
    const report = check(store, home)
    expect(report.ok).toBe(true)
    expect(formatTable(report)).toContain('PASS')
  })
})
