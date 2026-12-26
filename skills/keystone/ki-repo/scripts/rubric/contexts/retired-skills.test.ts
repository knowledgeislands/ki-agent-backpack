import { describe, expect, test } from 'bun:test'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import { enclosingSkillsRoot, leftoverRetiredSkills, providedSkills, RETIRED_SKILLS } from './retired-skills.ts'

/** A backpack `skills/` folder holding each named skill under its guild folder. */
const skillsRoot = (skills: Record<string, readonly string[]>): string => {
  const root = tempDir('retired-skills-')
  const skillsDir = join(root, 'skills')
  mkdirSync(skillsDir)
  for (const [guild, names] of Object.entries(skills))
    for (const name of names) {
      mkdirSync(join(skillsDir, guild, name), { recursive: true })
      writeFileSync(join(skillsDir, guild, name, 'SKILL.md'), `---\nname: ${name}\n---\n`)
    }
  return skillsDir
}

/** Fixture names only: the real list is independent of these tests. */
const retired = { 'ki-old-widget': 'ki-widget', 'ki-old-gadget': 'ki-widget' }

describe('retired skill tables', () => {
  test('reads the skills a backpack provides from its guild folders', () => {
    const root = skillsRoot({ environment: ['ki-widget', 'ki-old-widget'], keystone: ['ki-repo'] })
    mkdirSync(join(root, 'environment', 'not-a-skill'))
    writeFileSync(join(root, '_index.md'), '# Skills\n')
    expect([...(providedSkills(root) ?? [])].sort()).toEqual(['ki-old-widget', 'ki-repo', 'ki-widget'])
  })

  test('cannot tell outside a readable backpack skills folder', () => {
    const root = skillsRoot({ keystone: ['ki-repo'] })
    expect(providedSkills(join(root, 'keystone'))).toBeNull()
    expect(providedSkills(join(root, '..', 'missing', 'skills'))).toBeNull()
    expect(providedSkills(skillsRoot({}))).toBeNull()
    expect(providedSkills(null)).toBeNull()
  })

  test('the default root is the running backpack, which provides ki-repo itself', () => {
    expect(providedSkills()?.has('ki-repo')).toBe(true)
  })

  test('the backpack provides no retired skill and every successor', () => {
    const provided = providedSkills()
    for (const [skill, successor] of Object.entries(RETIRED_SKILLS)) {
      expect(provided?.has(skill)).toBe(false)
      expect(provided?.has(successor)).toBe(true)
    }
  })

  test('finds the skills folder enclosing a file at any depth', () => {
    const root = skillsRoot({ keystone: ['ki-repo'] })
    const nested = join(root, 'keystone', 'ki-repo', 'scripts', 'rubric', 'contexts')
    mkdirSync(nested, { recursive: true })
    expect(enclosingSkillsRoot(nested)).toBe(root)
    expect(enclosingSkillsRoot(root)).toBe(root)
    expect(enclosingSkillsRoot(join(root, '..'))).toBeNull()
  })

  test('warns only on a retired table whose skill the backpack does not provide', () => {
    const provided = new Set(['ki-widget', 'ki-old-gadget'])
    expect(
      leftoverRetiredSkills(['ki-repo', 'ki-old-widget', 'ki-old-gadget', 'ki-old-widget'], provided, retired)
    ).toEqual([{ skill: 'ki-old-widget', successor: 'ki-widget' }])
  })

  test('never warns when the provided skills are unknown', () => {
    expect(leftoverRetiredSkills(['ki-old-widget', 'ki-old-gadget'], null, retired)).toEqual([])
  })

  test('ignores a name that only shares an object property', () => {
    expect(leftoverRetiredSkills(['toString', 'constructor'], new Set(['ki-repo']), retired)).toEqual([])
  })
})
