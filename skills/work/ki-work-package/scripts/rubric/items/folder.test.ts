import { afterEach, describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { BARRED_DRAFT_WORDS, folderOutcomes } from '../contexts/work-package-layout.ts'
import { FOLDER } from './folder.ts'

const roots: string[] = []

afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true })
})

const write = (root: string, path: string, text: string): void => {
  const file = join(root, path)
  mkdirSync(join(file, '..'), { recursive: true })
  writeFileSync(file, text)
}

const PACKAGE = join('work', 'ki', 'ki.reg.held')

describe('FOLDER family levels', () => {
  test('every outcome level is one its item declares', () => {
    const root = mkdtempSync(join(tmpdir(), 'ki-folder-levels-'))
    roots.push(root)
    write(root, join(PACKAGE, '_index.md'), '---\nid: ki.reg.held\nstate: finished\n---\n# ki.reg.held\n')
    write(root, join(PACKAGE, '10-held.change.md'), '# Held\n\n## Decided\n')
    write(root, join(PACKAGE, 'state.md'), '# state\n')
    const outcomes = folderOutcomes(root)
    const found = FOLDER.items.flatMap(({ code, mechanical }) => {
      if (!mechanical) return []
      const declared = [mechanical.level, ...(mechanical.overrideLevels ?? [])]
      return mechanical.audit
        .run(outcomes)
        .flatMap((outcome) =>
          outcome.status === 'VIOLATION'
            ? [{ code, declared: declared.includes(outcome.level ?? mechanical.level) }]
            : []
        )
    })
    expect(found.map(({ code }) => code)).toEqual(['FOLDER-1', 'FOLDER-4', 'FOLDER-8', 'FOLDER-9'])
    expect(found.filter(({ declared }) => !declared)).toEqual([])
  })
})

describe('FOLDER-1 text', () => {
  test('names every word a draft file never takes', () => {
    const description = FOLDER.items.find(({ code }) => code === 'FOLDER-1')?.description ?? ''
    for (const word of BARRED_DRAFT_WORDS) expect(description).toContain(`\`${word}\``)
  })

  test('admits an HTML page only where a Markdown page beside it links it', () => {
    const description = FOLDER.items.find(({ code }) => code === 'FOLDER-1')?.description ?? ''
    expect(description).toContain('stand-alone HTML page `<name>.html`')
    expect(description).toContain('an HTML file no Markdown page beside it links')
  })

  test('admits a review image only where a Markdown page beside it links it, or in its review-image folder', () => {
    const description = FOLDER.items.find(({ code }) => code === 'FOLDER-1')?.description ?? ''
    expect(description).toContain(
      'any review image (PNG, SVG, JPEG, WebP or GIF) that such a Markdown page beside it links'
    )
    expect(description).toContain('an image no Markdown page beside it links outside such a folder')
  })
})
