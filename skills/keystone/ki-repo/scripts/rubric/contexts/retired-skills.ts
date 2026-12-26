import { existsSync, readdirSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

/** Each retired skill's name, with the skill that takes in its settings. */
export type RetiredSkills = Readonly<Record<string, string>>

/**
 * The skills merged away or retired, each with the skill that takes in its settings. The `ki` command
 * resolves every declared skill table before this audit runs and stops on a name no declared backpack
 * provides unless that name is on its own retired list in tools-ki. Together, this list and the shape,
 * Knowledge Base and trades tables STRUCT-2 names in `audit.ts` mirror that list, and a skill merged
 * away or retired joins this list and the `ki` command's list in the same change, the latter released
 * by tools-ki's owner. A `.ki.toml` table for one is stale only where the backpack running the audit does not
 * provide the name, so a skill the backpack provides never warns.
 */
export const RETIRED_SKILLS: RetiredSkills = { 'ki-repo-website-app': 'ki-repo-website-interactive' }

/**
 * The nearest folder named `skills` at or above `from`, the backpack's skills folder for a file inside
 * one, or null where no such folder encloses it.
 */
export const enclosingSkillsRoot = (from: string): string | null => {
  let current = resolve(from)
  for (;;) {
    if (basename(current) === 'skills') return current
    const parent = dirname(current)
    if (parent === current) return null
    current = parent
  }
}

const OWN_SKILLS_ROOT = enclosingSkillsRoot(dirname(fileURLToPath(import.meta.url)))

/**
 * The skill names the backpack at `skillsRoot` provides, read from its `skills/<guild>/<skill>/SKILL.md`
 * folders, or null where the audit cannot tell: the root is missing, is not a backpack's `skills/` folder,
 * cannot be read, or holds no skill.
 */
export const providedSkills = (skillsRoot: string | null = OWN_SKILLS_ROOT): ReadonlySet<string> | null => {
  if (skillsRoot === null || basename(resolve(skillsRoot)) !== 'skills') return null
  const names = new Set<string>()
  try {
    for (const guild of readdirSync(skillsRoot)) {
      const guildDir = join(skillsRoot, guild)
      let entries: string[]
      try {
        entries = readdirSync(guildDir)
      } catch {
        continue
      }
      for (const skill of entries) if (existsSync(join(guildDir, skill, 'SKILL.md'))) names.add(skill)
    }
  } catch {
    return null
  }
  return names.size > 0 ? names : null
}

export type LeftoverRetiredSkill = { readonly skill: string; readonly successor: string }

/**
 * The declared skill tables that name a retired skill the backpack does not provide, each with the skill
 * that takes in its settings. Nothing is reported when the provided skills are unknown.
 */
export const leftoverRetiredSkills = (
  declared: readonly string[],
  provided: ReadonlySet<string> | null,
  retired: RetiredSkills = RETIRED_SKILLS
): readonly LeftoverRetiredSkill[] => {
  if (provided === null) return []
  return [...new Set(declared)]
    .filter((name) => Object.hasOwn(retired, name) && !provided.has(name))
    .map((skill) => ({ skill, successor: retired[skill] as string }))
}
