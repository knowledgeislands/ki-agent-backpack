/**
 * Mechanical evidence for a Capital's ideas folder, `docs/ideas/`: one file per idea and an `_index.md` that lists
 * them. It reads only that folder, and only once it exists, so a territory whose ideas still wait elsewhere is not
 * applicable here rather than warned on.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, posix, resolve } from 'node:path'
import { isHeld, readHeldPaths } from '../../shared/held-paths.ts'
import { memberOfCapital } from './project-registry.ts'
import type { Finding } from './roadmap-evidence.ts'
import { parseStrictYaml } from './strict-yaml.ts'

export const IDEAS_FOLDER = join('docs', 'ideas')
const IDEAS_PATH = 'docs/ideas'
const CODE = 'ROAD-10'
const STANDARD = 'references/standard-repository-roadmaps.md#46-ideas-and-graduation'
const INDEX = '_index.md'
const IDEA_FILE = /^[a-z0-9]+(?:-[a-z0-9]+)*\.md$/
const FRONT_MATTER = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/
/** The fields that make a record of an idea: it has no identifier, horizon or status. */
const RECORD_FIELDS = ['ki-id', 'ki-horizon', 'ki-status'] as const

const warn = (msg: string, file?: string): Finding => ({
  level: 'WARN',
  area: CODE,
  msg,
  ref: STANDARD,
  ...(file ? { file } : {})
})

/** A held path is named, never opened, so the result says nothing about it, as the other roadmap checks report. */
const heldInfo = (path: string): Finding => ({
  level: 'INFO',
  area: CODE,
  msg: `${path} is held, not evaluated: nothing in it was read, so this result does not cover it`,
  ref: STANDARD,
  file: path
})

/** What a path is once any link is followed, or undefined where it cannot be read. */
const kindOf = (path: string): 'folder' | 'file' | undefined => {
  try {
    const stat = statSync(path)
    return stat.isDirectory() ? 'folder' : stat.isFile() ? 'file' : undefined
  } catch {
    return undefined
  }
}

/** The idea's front matter as a plain map, or a reason it cannot be read. */
const frontMatter = (text: string): Record<string, unknown> | string => {
  const match = FRONT_MATTER.exec(text.replace(/^\uFEFF/u, ''))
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
  const display = `${IDEAS_PATH}/${name}`
  const values = frontMatter(readFileSync(join(root, IDEAS_FOLDER, name), 'utf8'))
  if (typeof values === 'string') return [warn(`${display} ${values}: an idea opens with a title`, display)]
  const findings: Finding[] = []
  if (typeof values.title !== 'string' || !values.title.trim())
    findings.push(warn(`${display} has no title in its front matter`, display))
  if ('project' in values && !('ki-project' in values))
    findings.push(
      warn(`${display} names its Project in a plain project: field; an idea names it in ki-project`, display)
    )
  const recordFields = RECORD_FIELDS.filter((field) => field in values)
  if (recordFields.length)
    findings.push(
      warn(
        `${display} carries ${recordFields.join(' and ')}: an idea has no identifier, horizon or status, which a roadmap record carries once it graduates`,
        display
      )
    )
  return findings
}

/** The index with what never links blanked out: fenced code, inline code and HTML comments. */
const linkableText = (text: string): string =>
  text
    .replace(/^ {0,3}(`{3,}|~{3,})[^\n]*\n[\s\S]*?(?:^ {0,3}\1[`~]*[ \t]*$|(?![\s\S]))/gmu, '')
    .replace(/<!--[\s\S]*?(?:-->|(?![\s\S]))/gu, '')
    .replace(/(`+)[\s\S]*?\1/gu, '')

// An inline link's destination, `[Title](target "title")` or `[Title](<target>)`, and a reference definition's,
// `[label]: target "title"` or `[label]: <target>`, so that a reference link counts through its definition.
const INLINE_LINK = /\]\(\s*(<[^>\n]*>|[^)\s]+)(?:\s+(?:"[^"]*"|'[^']*'|\([^)]*\)))?\s*\)/gu
const REFERENCE_DEFINITION = /^ {0,3}\[[^\]\n]+\]:\s*(<[^>\n]*>|\S+)/gmu

/** A link target's file name where it resolves to a file directly in the ideas folder, else undefined. */
const ideasTarget = (raw: string): string | undefined => {
  let target = raw.startsWith('<') && raw.endsWith('>') ? raw.slice(1, -1).trim() : raw
  if (/^[a-z][a-z0-9+.-]*:/iu.test(target) || target.startsWith('//')) return undefined
  target = target.replace(/[?#].*$/u, '')
  try {
    target = decodeURIComponent(target)
  } catch {
    return undefined
  }
  if (!target) return undefined
  const path = target.startsWith('/') ? posix.normalize(target.slice(1)) : posix.join(IDEAS_PATH, target)
  return posix.dirname(path) === IDEAS_PATH ? posix.basename(path) : undefined
}

/** Every file directly in the ideas folder that the index links, through any link form. */
const listedIn = (text: string): ReadonlySet<string> => {
  const body = linkableText(text.replace(/^\uFEFF/u, ''))
  const targets = [...body.matchAll(INLINE_LINK), ...body.matchAll(REFERENCE_DEFINITION)].map((match) => match[1] ?? '')
  return new Set(targets.map(ideasTarget).filter((name): name is string => Boolean(name)))
}

export const inspectIdeas = (repository: string): readonly Finding[] => {
  const root = resolve(repository)
  const held = readHeldPaths(root)
  // A wholly held repository is reported held by every roadmap check's guard; a held folder is reported here.
  if (isHeld(held, '.')) return []
  if (isHeld(held, IDEAS_PATH)) return [heldInfo(IDEAS_PATH)]
  const folder = join(root, IDEAS_FOLDER)
  if (kindOf(folder) !== 'folder')
    return [{ level: 'NA', area: CODE, msg: `The repository keeps no ${IDEAS_PATH}/ folder.`, ref: STANDARD }]
  const capital = memberOfCapital(root)
  if (capital)
    return [
      warn(
        `${IDEAS_PATH}/ stands outside the territory's Capital: ideas belong in the Capital's ${IDEAS_PATH}/, in ${capital}`,
        `${IDEAS_PATH}/`
      )
    ]
  const findings: Finding[] = []
  const ideas: string[] = []
  // Every name in the folder, so an index line to a file that is there but misnamed is not warned on twice.
  const present = new Set<string>()
  let indexHeld = false
  let index: string | undefined
  for (const name of readdirSync(folder).sort((a, b) => a.localeCompare(b))) {
    const display = `${IDEAS_PATH}/${name}`
    if (name.startsWith('.')) continue
    present.add(name)
    if (isHeld(held, display)) {
      indexHeld ||= name === INDEX
      findings.push(heldInfo(display))
      continue
    }
    const kind = kindOf(join(folder, name))
    if (kind === 'folder') findings.push(warn(`${display}/ is a folder: ideas sit flat, one file each`, `${display}/`))
    else if (kind === 'file' && name === INDEX) index = join(folder, INDEX)
    else if (kind === 'file' && IDEA_FILE.test(name)) {
      ideas.push(name)
      findings.push(...ideaFindings(root, name))
    } else
      findings.push(
        warn(`${display} is not an idea file: each idea is one lowercase kebab-case Markdown file`, display)
      )
  }
  if (indexHeld) return findings
  if (!index) {
    findings.push(warn(`${IDEAS_PATH}/ opens on its folder page, ${INDEX}, which lists every idea`))
    return findings
  }
  const listed = listedIn(readFileSync(index, 'utf8'))
  for (const idea of ideas)
    if (!listed.has(idea))
      findings.push(warn(`${IDEAS_PATH}/${idea} is not listed in ${INDEX}`, `${IDEAS_PATH}/${idea}`))
  for (const link of [...listed].sort())
    if (link !== INDEX && link.endsWith('.md') && !present.has(link))
      findings.push(warn(`${IDEAS_PATH}/${INDEX} lists ${link}, which is not in the folder`, `${IDEAS_PATH}/${INDEX}`))
  return findings
}
