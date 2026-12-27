/**
 * Mechanical evidence for a Capital's ideas folder, `docs/ideas/`: one file per idea and an `_index.md` that lists
 * them. It reads only that folder, and only once it exists, so a territory whose ideas still wait elsewhere is not
 * applicable here rather than warned on.
 */
import { existsSync, lstatSync, readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { isHeld, readHeldPaths } from '../../shared/held-paths.ts'
import type { Finding } from './roadmap-evidence.ts'
import { parseStrictYaml } from './strict-yaml.ts'

export const IDEAS_FOLDER = join('docs', 'ideas')
const CODE = 'ROAD-10'
const STANDARD = 'references/standard-repository-roadmaps.md#46-ideas-and-graduation'
const INDEX = '_index.md'
const IDEA_FILE = /^[a-z0-9]+(?:-[a-z0-9]+)*\.md$/
const FRONT_MATTER = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/
// An inline Markdown link to a file beside the index: `[Title](slug.md)`, with an optional `./` and heading anchor.
const INDEX_LINK = /\]\(\s*(?:\.\/)?([^)\s/#]+\.md)(?:#[^)\s]*)?\s*\)/g

const warn = (msg: string, file?: string): Finding => ({
  level: 'WARN',
  area: CODE,
  msg,
  ref: STANDARD,
  ...(file ? { file } : {})
})

/** The idea's front matter as a plain map, or a reason it cannot be read. */
const frontMatter = (text: string): Record<string, unknown> | string => {
  const match = FRONT_MATTER.exec(text)
  if (!match) return 'opens with no front matter'
  try {
    const values = parseStrictYaml(match[1] ?? '')
    return values && typeof values === 'object' && !Array.isArray(values)
      ? (values as Record<string, unknown>)
      : 'has front matter that is not a map'
  } catch {
    return 'has front matter that is not valid YAML'
  }
}

const ideaFindings = (root: string, name: string): readonly Finding[] => {
  const display = `${IDEAS_FOLDER}/${name}`
  const values = frontMatter(readFileSync(join(root, IDEAS_FOLDER, name), 'utf8'))
  if (typeof values === 'string') return [warn(`${display} ${values}: an idea opens with a title`, display)]
  const findings: Finding[] = []
  if (typeof values.title !== 'string' || !values.title.trim())
    findings.push(warn(`${display} has no title in its front matter`, display))
  if ('project' in values && !('ki-project' in values))
    findings.push(
      warn(`${display} names its Project in a plain project: field; an idea names it in ki-project`, display)
    )
  return findings
}

export const inspectIdeas = (repository: string): readonly Finding[] => {
  const root = resolve(repository)
  const held = readHeldPaths(root)
  if (isHeld(held, '.') || isHeld(held, IDEAS_FOLDER)) return []
  const folder = join(root, IDEAS_FOLDER)
  if (!existsSync(folder) || !lstatSync(folder).isDirectory())
    return [{ level: 'NA', area: CODE, msg: `The repository keeps no ${IDEAS_FOLDER}/ folder.`, ref: STANDARD }]
  const findings: Finding[] = []
  const ideas: string[] = []
  let index: string | undefined
  for (const entry of readdirSync(folder, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const display = `${IDEAS_FOLDER}/${entry.name}`
    if (entry.name.startsWith('.')) continue
    if (entry.isDirectory())
      findings.push(warn(`${display}/ is a folder: ideas sit flat, one file each`, `${display}/`))
    else if (entry.name === INDEX) index = join(folder, INDEX)
    else if (IDEA_FILE.test(entry.name)) {
      ideas.push(entry.name)
      findings.push(...ideaFindings(root, entry.name))
    } else
      findings.push(
        warn(`${display} is not an idea file: each idea is one lowercase kebab-case Markdown file`, display)
      )
  }
  if (!index) {
    findings.push(warn(`${IDEAS_FOLDER}/ opens on its folder page, ${INDEX}, which lists every idea`))
    return findings
  }
  const listed = new Set([...readFileSync(index, 'utf8').matchAll(INDEX_LINK)].map((match) => match[1] ?? ''))
  for (const idea of ideas)
    if (!listed.has(idea))
      findings.push(warn(`${IDEAS_FOLDER}/${idea} is not listed in ${INDEX}`, `${IDEAS_FOLDER}/${idea}`))
  for (const link of [...listed].sort())
    if (link !== INDEX && !ideas.includes(link))
      findings.push(
        warn(`${IDEAS_FOLDER}/${INDEX} lists ${link}, which is not an idea in the folder`, `${IDEAS_FOLDER}/${INDEX}`)
      )
  return findings
}
