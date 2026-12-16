import { readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import type { ConformWrite } from '../../shared/rubric.ts'
import {
  frontmatterLine,
  frontmatterScalar,
  insertFrontmatterLine,
  parseFrontmatter,
  replaceFrontmatterScalar
} from './frontmatter.ts'
import { hintVerbs } from './modes.ts'
import type { SkillWritableCapabilities } from './skill.ts'

export type ConformDocumentState = {
  read: () => string
  write: (content: string) => void
  proposal: () => ConformWrite | undefined
}

export type SkillConformState = {
  capabilities: SkillWritableCapabilities
  document: ConformDocumentState
}

/** Hold one mutable document in memory and expose its host-owned write proposal. */
export const createConformDocumentState = (file: string, repository: string): ConformDocumentState => {
  const original = readFileSync(file, 'utf8')
  let working = original
  return {
    read: () => working,
    write: (content) => {
      working = content
    },
    proposal: () => (working === original ? undefined : { path: relative(repository, file), content: working })
  }
}

const DOCUMENT_TYPE_LINE = /^ki-document-type:/m
const LEADING_FRONTMATTER = /^---\r?\n([\s\S]*?\r?\n)?---(?:\r?\n|$)/

/**
 * Add item-owned frontmatter transformations to the shared SKILL.md draft; `referenceDocument` gives the shared draft
 * of one of the skill's other files, by its path relative to the skill.
 */
export const createSkillConformState = (
  directory: string,
  repository: string,
  referenceDocument: (path: string) => ConformDocumentState | undefined = () => undefined
): SkillConformState => {
  const document = createConformDocumentState(join(directory, 'SKILL.md'), repository)
  const updateFrontmatter = (update: (block: string) => string): void => {
    const content = document.read()
    const block = parseFrontmatter(content).raw
    if (block !== null) document.write(content.replace(block, update(block)))
  }

  return {
    document,
    capabilities: {
      readContent: document.read,
      setName: (name) => {
        updateFrontmatter((block) => {
          const line = frontmatterLine(block, 'name')
          return line ? block.replace(line, `name: ${name}`) : insertFrontmatterLine(block, `name: ${name}`)
        })
      },
      addArgumentHintVerbs: (verbs) => {
        updateFrontmatter((block) => {
          const line = frontmatterLine(block, 'argument-hint')
          if (!line) return block
          const current = frontmatterScalar(line, 'argument-hint')
          const present = new Set(hintVerbs(current))
          const missing = verbs.filter((verb) => !present.has(verb.toUpperCase()))
          return missing.length === 0
            ? block
            : replaceFrontmatterScalar(block, 'argument-hint', `${current} | ${missing.join(' | ')}`)
        })
      },
      prefixFields: (names) => {
        updateFrontmatter((block) =>
          names.reduce(
            (current, name) =>
              frontmatterLine(current, `ki-${name}`) !== null
                ? current
                : current.replace(new RegExp(`^${name}:`, 'm'), `ki-${name}:`),
            block
          )
        )
      },
      addDocumentType: (path, value) => {
        const line = `ki-document-type: ${value}`
        if (path === 'SKILL.md') {
          updateFrontmatter((block) => {
            const name = frontmatterLine(block, 'name')
            return DOCUMENT_TYPE_LINE.test(block) || !name ? block : block.replace(name, `${name}\n${line}`)
          })
          return
        }
        const reference = referenceDocument(path)
        if (!reference) return
        const content = reference.read()
        const frontmatter = LEADING_FRONTMATTER.exec(content)
        if (!frontmatter) reference.write(`---\n${line}\n---\n\n${content}`)
        else if (!DOCUMENT_TYPE_LINE.test(frontmatter[1] ?? ''))
          reference.write(`---\n${line}\n${content.slice(content.indexOf('\n') + 1)}`)
      }
    }
  }
}
