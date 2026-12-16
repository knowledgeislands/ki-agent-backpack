import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { basename, dirname, join, resolve, sep } from 'node:path'
import { stripCode } from './text.ts'

export const discoverSkillDirs = (path: string): string[] => {
  const absolutePath = resolve(path)
  if (!existsSync(absolutePath)) return []
  if (!statSync(absolutePath).isDirectory()) return []
  if (existsSync(join(absolutePath, 'SKILL.md'))) return [absolutePath]

  const root =
    basename(absolutePath) === 'skills' || !existsSync(join(absolutePath, 'skills'))
      ? absolutePath
      : join(absolutePath, 'skills')
  if (!existsSync(root)) return []

  const skillDirs: string[] = []
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith('.') || entry.name === 'node_modules' || entry.name === 'scripts')
      continue
    const first = join(root, entry.name)
    if (existsSync(join(first, 'SKILL.md'))) {
      skillDirs.push(first)
      continue
    }
    for (const child of readdirSync(first, { withFileTypes: true })) {
      if (!child.isDirectory()) continue
      const second = join(first, child.name)
      if (existsSync(join(second, 'SKILL.md'))) skillDirs.push(second)
    }
  }
  return skillDirs.sort()
}

export const listMarkdownFiles = (directory: string): string[] => {
  const markdownFiles: string[] = []
  const walk = (path: string): void => {
    for (const entry of readdirSync(path, { withFileTypes: true })) {
      if (entry.name.startsWith('.') || entry.name === 'node_modules') continue
      const entryPath = join(path, entry.name)
      if (entry.isDirectory()) walk(entryPath)
      else if (entry.name.endsWith('.md')) markdownFiles.push(entryPath)
    }
  }
  walk(directory)
  return markdownFiles
}

/** Relative link targets in Markdown outside code, inline and reference-definition forms, without anchors. */
const relativeMarkdownTargets = (markdown: string): string[] =>
  [...stripCode(markdown).matchAll(/\[[^\]]*\]\(([^)]+)\)|^[ \t]*\[[^\]]+\]:[ \t]*(\S+)/gm)].flatMap((match) => {
    let target = (match[1] ?? match[2] ?? '').trim()
    if (target.startsWith('<') && target.includes('>')) target = target.slice(1, target.indexOf('>'))
    else target = target.split(/\s+/)[0] ?? ''
    if (/^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith('#')) return []
    target = target.split('#')[0] ?? ''
    if (!target) return []
    try {
      return [decodeURIComponent(target)]
    } catch {
      return [target]
    }
  })

/**
 * The skill's Markdown files reachable from its `SKILL.md` through relative links, followed transitively through
 * every reached Markdown file inside the skill directory.
 */
export const markdownReachableFromSkill = (skillDirectory: string): Set<string> => {
  const root = resolve(skillDirectory)
  const reached = new Set<string>()
  const queue = [join(root, 'SKILL.md')]
  for (let file = queue.shift(); file !== undefined; file = queue.shift()) {
    if (reached.has(file)) continue
    reached.add(file)
    let markdown: string
    try {
      markdown = readFileSync(file, 'utf8')
    } catch {
      continue
    }
    for (const target of relativeMarkdownTargets(markdown)) {
      const path = resolve(dirname(file), target)
      if (path.endsWith('.md') && path.startsWith(`${root}${sep}`) && !reached.has(path)) queue.push(path)
    }
  }
  return reached
}
