import { afterEach, describe, expect, test } from 'bun:test'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { tempDir } from '#temp-dir'
import { inspectIdeas } from './ideas.ts'

const roots: string[] = []
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true })
})

const repository = (files: Record<string, string>): string => {
  const root = tempDir('ki-work-roadmap-ideas-')
  roots.push(root)
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), text)
  }
  return root
}

const idea = (fields: string): string => `---\n${fields}\n---\n\n# An idea\n\nWhat it is and why it waits.\n`

const warnings = (root: string): readonly string[] =>
  inspectIdeas(root)
    .filter((finding) => finding.level === 'WARN')
    .map((finding) => finding.msg)

describe('ROAD-10 the ideas folder', () => {
  test('does not apply where no docs/ideas/ folder stands, whatever the Harbour holds', () => {
    const root = repository({
      '+/_harbour/an-idea.md': idea('ki-project: cairn'),
      '+/_harbour/README.md': '# Harbour\n'
    })
    expect(inspectIdeas(root)).toEqual([expect.objectContaining({ level: 'NA', area: 'ROAD-10' })])
  })

  test('passes a folder whose page lists every idea file', () => {
    const root = repository({
      'docs/ideas/_index.md':
        '# Ideas\n\n- [Lantern views](lantern-views.md): the phone shows the views.\n- [Tile set](./tile-set.md#overview): painted tiles.\n',
      'docs/ideas/lantern-views.md': idea('title: Lantern views\nki-project: cairn'),
      'docs/ideas/tile-set.md': idea('title: Tile set\nki-theme: foundations')
    })
    expect(inspectIdeas(root)).toEqual([])
  })

  test('warns on an unlisted idea, a listed file that has gone, a folder and a misnamed file', () => {
    const root = repository({
      'docs/ideas/_index.md': '# Ideas\n\n- [Gone](gone.md)\n',
      'docs/ideas/kept.md': idea('title: Kept'),
      'docs/ideas/Bad Name.md': idea('title: Bad'),
      'docs/ideas/nested/inner.md': idea('title: Inner')
    })
    const found = warnings(root)
    expect(found).toContainEqual(expect.stringContaining('docs/ideas/kept.md is not listed'))
    expect(found).toContainEqual(expect.stringContaining('lists gone.md'))
    expect(found).toContainEqual(expect.stringContaining('docs/ideas/nested/ is a folder'))
    expect(found).toContainEqual(expect.stringContaining('docs/ideas/Bad Name.md is not an idea file'))
    expect(found).toHaveLength(4)
  })

  test('warns on a missing page, a missing title and a plain project field', () => {
    const root = repository({
      'docs/ideas/untitled.md': idea('ki-theme: foundations'),
      'docs/ideas/plain.md': idea('title: Plain\nproject: cairn'),
      'docs/ideas/bare.md': '# Bare\n'
    })
    const found = warnings(root)
    expect(found).toContainEqual(expect.stringContaining('opens on its folder page, _index.md'))
    expect(found).toContainEqual(expect.stringContaining('untitled.md has no title'))
    expect(found).toContainEqual(expect.stringContaining('plain.md names its Project in a plain project: field'))
    expect(found).toContainEqual(expect.stringContaining('bare.md opens with no front matter'))
  })

  test('reads nothing in a held ideas folder', () => {
    const root = repository({
      '.ki.toml': '[skills.ki-repo]\nheld_paths = ["docs/ideas"]\n',
      'docs/ideas/unlisted.md': '# No front matter\n'
    })
    expect(inspectIdeas(root)).toEqual([])
  })
})
