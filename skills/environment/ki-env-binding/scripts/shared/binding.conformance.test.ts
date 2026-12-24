import { expect, test } from 'bun:test'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'

/**
 * Holds every vendored copy of the shared binding module to its provider. The test only reads files, so it adds no
 * cross-skill import.
 */
const SKILLS = resolve(import.meta.dir, '../../../..')
const PROVIDER = resolve(import.meta.dir, 'binding.ts')
const DEPENDENCY = 'ki-env-binding:binding'

/** The adapters that consume the module when this test was written; each must go on declaring it. */
const CONSUMERS = [
  'environment/ki-env-binding-chezmoi',
  'environment/ki-env-binding-claude',
  'environment/ki-env-binding-chatgpt'
] as const

const skillDirectories = (): string[] =>
  readdirSync(SKILLS, { withFileTypes: true })
    .filter((group) => group.isDirectory())
    .flatMap((group) =>
      readdirSync(join(SKILLS, group.name), { withFileTypes: true })
        .filter((skill) => skill.isDirectory() && existsSync(join(SKILLS, group.name, skill.name, 'SKILL.md')))
        .map((skill) => `${group.name}/${skill.name}`)
    )

test('every declaring skill carries a byte-identical copy of the provider, and no other skill carries one', () => {
  const provider = readFileSync(PROVIDER, 'utf8')
  const problems: string[] = []
  const declaring = skillDirectories().filter((skill) =>
    readFileSync(join(SKILLS, skill, 'SKILL.md'), 'utf8').includes(DEPENDENCY)
  )
  for (const skill of declaring) {
    const copy = join(SKILLS, skill, 'scripts/shared/binding.ts')
    if (!existsSync(copy)) problems.push(`${skill}: declares ${DEPENDENCY} but has no scripts/shared/binding.ts`)
    else if (readFileSync(copy, 'utf8') !== provider)
      problems.push(`${relative(SKILLS, copy)} diverges from the provider`)
  }
  for (const skill of skillDirectories()) {
    const copy = join(SKILLS, skill, 'scripts/shared/binding.ts')
    if (existsSync(copy) && copy !== PROVIDER && !declaring.includes(skill))
      problems.push(`${skill}: carries a copy without declaring ${DEPENDENCY}`)
  }
  expect(problems).toEqual([])
  for (const skill of CONSUMERS) expect(declaring).toContain(skill)
})
