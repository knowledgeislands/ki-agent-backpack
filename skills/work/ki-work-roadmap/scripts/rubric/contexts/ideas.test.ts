import { afterEach, describe, expect, test } from 'bun:test'
import { mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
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
    expect(found).toContainEqual(expect.stringContaining('lists gone.md, which is not in the folder'))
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

  test('reports a held ideas folder as held, never as a pass, and reads nothing in it', () => {
    const root = repository({
      '.ki.toml': '[skills.ki-repo]\nheld_paths = ["docs/ideas"]\n',
      'docs/ideas/unlisted.md': '# No front matter\n'
    })
    expect(inspectIdeas(root)).toEqual([
      expect.objectContaining({ level: 'INFO', area: 'ROAD-10', msg: expect.stringContaining('docs/ideas is held') })
    ])
  })

  test('reports a held idea as held and counts it present for the index', () => {
    const root = repository({
      '.ki.toml': '[skills.ki-repo]\nheld_paths = ["docs/ideas/private.md"]\n',
      'docs/ideas/_index.md': '# Ideas\n\n- [Private](private.md)\n',
      'docs/ideas/private.md': '# No front matter\n'
    })
    expect(inspectIdeas(root)).toEqual([
      expect.objectContaining({ level: 'INFO', msg: expect.stringContaining('docs/ideas/private.md is held') })
    ])
  })

  test('passes the standard example idea', () => {
    const standard = readFileSync(join(import.meta.dir, '../../../references/standard-repository-roadmaps.md'), 'utf8')
    const example = /\*\*The ideas folder\.\*\*[\s\S]*?```markdown\n([\s\S]*?)```/u.exec(standard)?.[1]
    expect(example).toContain('title: Lantern views')
    const root = repository({
      'docs/ideas/_index.md': '# Ideas\n\n- [Lantern views](lantern-views.md): the phone shows the views.\n',
      'docs/ideas/lantern-views.md': example ?? ''
    })
    expect(inspectIdeas(root)).toEqual([])
  })

  test('reads titled, angle-bracket, reference and relative links, and none in code or comments', () => {
    const files = ['a-one', 'b-two', 'c-three', 'd-four', 'e-five', 'f-six', 'g-seven', 'h-eight']
    const root = repository({
      'docs/ideas/_index.md': [
        '# Ideas',
        '',
        '- [One](a-one.md "The first")',
        '- [Two](<b-two.md>)',
        '- [Three][three]',
        '- [Four](../ideas/d-four.md)',
        '- [Five](./e-five.md#why)',
        '- [Six](/docs/ideas/f-six.md)',
        '- [Seven](g-seven.md)',
        '- [Eight](h-eight.md)',
        '- [Elsewhere](../guides/other.md) and [a site](https://example.com/x.md)',
        '',
        '[three]: <c-three.md> "Third"',
        '',
        '`[Code](inline-code.md)` <!-- [Comment](commented.md) -->',
        '',
        '```markdown',
        '- [Fenced](fenced.md)',
        '```',
        ''
      ].join('\n'),
      ...Object.fromEntries(files.map((name) => [`docs/ideas/${name}.md`, idea(`title: ${name}`)])),
      'docs/ideas/inline-code.md': idea('title: Inline'),
      'docs/ideas/commented.md': idea('title: Commented'),
      'docs/ideas/fenced.md': idea('title: Fenced')
    })
    expect(warnings(root)).toEqual([
      'docs/ideas/commented.md is not listed in _index.md',
      'docs/ideas/fenced.md is not listed in _index.md',
      'docs/ideas/inline-code.md is not listed in _index.md'
    ])
  })

  test('warns once on a listed misnamed file', () => {
    const root = repository({
      'docs/ideas/_index.md': '# Ideas\n\n- [Bad](Bad_Name.md)\n',
      'docs/ideas/Bad_Name.md': idea('title: Bad')
    })
    expect(warnings(root)).toEqual([expect.stringContaining('docs/ideas/Bad_Name.md is not an idea file')])
  })

  test('warns on an idea carrying a record field', () => {
    const root = repository({
      'docs/ideas/_index.md': '# Ideas\n\n- [Early](early.md)\n',
      'docs/ideas/early.md': idea('title: Early\nki-id: KI-OPS-001\nki-status: triage')
    })
    expect(warnings(root)).toEqual([expect.stringContaining('early.md carries ki-id and ki-status')])
  })

  test('reads front matter behind a byte-order mark', () => {
    const root = repository({
      'docs/ideas/_index.md': '\uFEFF# Ideas\n\n- [Marked](marked.md)\n',
      'docs/ideas/marked.md': `\uFEFF${idea('title: Marked')}`
    })
    expect(inspectIdeas(root)).toEqual([])
  })

  test('follows a linked ideas folder and treats a linked subfolder as a folder', () => {
    const target = repository({
      '_index.md': '# Ideas\n\n- [Linked](linked.md)\n',
      'linked.md': idea('title: Linked'),
      'elsewhere/inner.md': idea('title: Inner')
    })
    const root = repository({ 'docs/README.md': '# Docs\n' })
    symlinkSync(target, join(root, 'docs/ideas'))
    symlinkSync(join(target, 'elsewhere'), join(target, 'nested'))
    expect(warnings(root)).toEqual([
      'docs/ideas/elsewhere/ is a folder: ideas sit flat, one file each',
      'docs/ideas/nested/ is a folder: ideas sit flat, one file each'
    ])
  })

  test('warns that ideas belong in the Capital where the repository names another Capital', () => {
    const root = repository({
      '.ki.toml': '[skills.ki-repo]\nrepository = "tools-ki"\ncapital = "ki-principal"\n',
      'docs/ideas/_index.md': '# Ideas\n',
      'docs/ideas/stray.md': idea('title: Stray')
    })
    expect(warnings(root)).toEqual([expect.stringContaining('ideas belong in the Capital')])
  })
})
