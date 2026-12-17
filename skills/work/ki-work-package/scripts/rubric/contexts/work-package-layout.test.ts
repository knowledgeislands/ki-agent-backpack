import { afterEach, describe, expect, test } from 'bun:test'
import { mkdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import type { AuditOutcome } from '../../shared/rubric.ts'
import {
  BARRED_DRAFT_WORDS,
  CHANGE_DOCUMENT_WARN_BYTES,
  CHANGE_WORD_LIMIT,
  changeTidy,
  folderOutcomes,
  INDEX_WARN_BYTES,
  packageStray,
  REVIEW_IMAGE_FAIL_BYTES,
  REVIEW_IMAGE_WARN_BYTES,
  sectionText,
  unlinkedChanges,
  workLayout
} from './work-package-layout.ts'

const roots: string[] = []

afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true })
})

const fixture = (): string => {
  const root = tempDir('ki-work-package-')
  roots.push(root)
  return root
}

const write = (root: string, path: string, text: string): string => {
  const file = join(root, path)
  mkdirSync(join(file, '..'), { recursive: true })
  writeFileSync(file, text)
  return file
}

const PACKAGE = join('work', 'ki', 'ki.pilot')

const statuses = (outcomes: readonly AuditOutcome[]): string[] =>
  outcomes.map((outcome) => (outcome.status === 'VIOLATION' ? (outcome.level ?? 'VIOLATION') : outcome.status))

const index = (changes: readonly string[], state = 'with-worker'): string =>
  `---\nki-id: ki.pilot\nki-state: ${state}\n---\n# ki.pilot\n\n## Now\n\nNone\n\n## Changes\n\n${
    changes.length > 0 ? changes.map((target) => `- [${target}](${target}) - in hand.`).join('\n') : 'None'
  }\n`

/** A package with one change document and the given links. */
const pkg = (root: string, changes: readonly string[] = ['10-pilot.change.md'], state?: string): string => {
  write(root, join(PACKAGE, '_index.md'), index(changes, state))
  write(root, join(PACKAGE, '10-pilot.change.md'), '# Pilot\n')
  return join(root, PACKAGE)
}

describe('the layout under work/', () => {
  test('is absent without `work/`', () => {
    expect(workLayout(fixture())).toBeUndefined()
  })

  test('finds packages and their sub-packages, each with the id its place gives it', () => {
    const root = fixture()
    pkg(root, ['10-pilot.change.md', 'viewer/'])
    write(root, join(PACKAGE, 'viewer', '_index.md'), '# ki.pilot+viewer\n')
    write(root, join(PACKAGE, 'viewer', 'deep', '_index.md'), '# ki.pilot+viewer+deep\n')
    const layout = workLayout(root)
    expect(layout?.violations).toEqual([])
    expect(layout?.packages.map((folder) => [folder.subject, folder.expectedId, folder.territory])).toEqual([
      ['work/ki/ki.pilot', 'ki.pilot', 'ki'],
      ['work/ki/ki.pilot/viewer', 'ki.pilot+viewer', 'ki'],
      ['work/ki/ki.pilot/viewer/deep', 'ki.pilot+viewer+deep', 'ki']
    ])
  })

  test('a territory folder not named by a kebab slug fails', () => {
    const root = fixture()
    write(root, join('work', 'KI_Main', 'ki.pilot', '_index.md'), '# ki.pilot\n')
    expect(workLayout(root)?.violations.map((outcome) => outcome.subject)).toEqual(['work/KI_Main'])
  })
})

describe('FOLDER-1 closed list', () => {
  test('a package holding only its closed list passes', () => {
    const root = fixture()
    pkg(root)
    expect(statuses(folderOutcomes(root).closed)).toEqual(['PASS'])
  })

  test('a work document is admitted', () => {
    const root = fixture()
    const folder = pkg(root)
    write(root, join(PACKAGE, '20-feature-status.work.md'), '# x\n')
    expect(packageStray(folder)).toEqual([])
  })

  test('change numbers of 100 and above are admitted', () => {
    const root = fixture()
    const folder = pkg(root)
    for (const name of ['100-big-change.change.md', '101-other.work.md', '100-big-change.review.md'])
      write(root, join(PACKAGE, name), '# x\n')
    write(root, join(PACKAGE, 'done/100-big-change.md'), '# x\n')
    expect(packageStray(folder)).toEqual([])
  })

  test('the retired package files and folders fail', () => {
    const root = fixture()
    const folder = pkg(root)
    for (const name of ['state.md', 'decisions.md', 'discussions.md', 'messages.md', 'notes.md', '1-bad.change.md'])
      write(root, join(PACKAGE, name), '# x\n')
    for (const name of ['reports/run.report.md', 'pilot/run.brief.md', 'findings/TAG.md', 'scratch/x.txt'])
      write(root, join(PACKAGE, name), '# x\n')
    expect(packageStray(folder)).toEqual([
      '1-bad.change.md',
      'decisions.md',
      'discussions.md',
      'findings/',
      'messages.md',
      'notes.md',
      'pilot/run.brief.md',
      'reports/',
      'scratch/',
      'state.md'
    ])
    expect(statuses(folderOutcomes(root).closed)).toEqual(['VIOLATION'])
  })

  test('one draft file beside its change document passes, in a sub-package too', () => {
    const root = fixture()
    const folder = pkg(root, ['10-pilot.change.md', 'viewer/'])
    write(root, join(PACKAGE, '10-pilot.draft.md'), '# Pilot draft\n')
    write(root, join(PACKAGE, 'viewer', '_index.md'), '# ki.pilot+viewer\n\n## Changes\n\n- [x](20-view.change.md)\n')
    write(root, join(PACKAGE, 'viewer', '20-view.change.md'), '# View\n')
    write(root, join(PACKAGE, 'viewer', '20-view.layout.md'), '# View layout\n')
    expect(packageStray(folder)).toEqual([])
    expect(packageStray(join(folder, 'viewer'))).toEqual([])
    expect(statuses(folderOutcomes(root).closed)).toEqual(['PASS'])
  })

  test('review images in the folder named by a change document slug pass, and nothing else there', () => {
    const root = fixture()
    const folder = pkg(root)
    for (const name of ['01-loop.svg', '01-loop.png', 'banner.JPG', 'crop.webp'])
      write(root, join(PACKAGE, 'pilot', name), 'x')
    expect(packageStray(folder)).toEqual([])
    expect(statuses(folderOutcomes(root).closed)).toEqual(['PASS'])
    write(root, join(PACKAGE, 'pilot', 'LICENSE.txt'), 'x')
    write(root, join(PACKAGE, 'pilot', 'nav', 'a.png'), 'x')
    write(root, join(PACKAGE, 'other', 'a.png'), 'x')
    expect(packageStray(folder)).toEqual(['other/', 'pilot/LICENSE.txt', 'pilot/nav/'])
    expect(statuses(folderOutcomes(root).closed)).toEqual(['VIOLATION'])
  })

  test('a review image over 1 MB warns and one over 5 MB fails', () => {
    const root = fixture()
    pkg(root)
    write(root, join(PACKAGE, 'pilot', 'small.png'), 'x'.repeat(REVIEW_IMAGE_WARN_BYTES))
    expect(statuses(folderOutcomes(root).closed)).toEqual(['PASS'])
    write(root, join(PACKAGE, 'pilot', 'large.png'), 'x'.repeat(REVIEW_IMAGE_WARN_BYTES + 1))
    const warned = folderOutcomes(root).closed
    expect(statuses(warned)).toEqual(['WARN'])
    expect(warned[0]?.subject).toBe(join(PACKAGE, 'pilot', 'large.png'))
    write(root, join(PACKAGE, 'pilot', 'huge.png'), 'x'.repeat(REVIEW_IMAGE_FAIL_BYTES + 1))
    const outcomes = folderOutcomes(root).closed
    expect(statuses(outcomes)).toEqual(['FAIL', 'WARN'])
    expect(outcomes[0]?.subject).toBe(join(PACKAGE, 'pilot', 'huge.png'))
    expect(outcomes[0]?.message).toContain('5.0 MB')
  })

  test('a draft file without its change document fails', () => {
    const root = fixture()
    const folder = pkg(root)
    for (const name of ['20-other.draft.md', '10-pilots.draft.md', '11-pilot.draft.md'])
      write(root, join(PACKAGE, name), '# x\n')
    expect(packageStray(folder)).toEqual(['10-pilots.draft.md', '11-pilot.draft.md', '20-other.draft.md'])
    const outcomes = folderOutcomes(root).closed
    expect(statuses(outcomes)).toEqual(['VIOLATION'])
    expect(outcomes[0]?.message).toContain('at most one draft file `NN-<slug>.<word>.md` beside each')
  })

  test('a second draft file beside one change document fails, and both are named', () => {
    const root = fixture()
    const folder = pkg(root)
    write(root, join(PACKAGE, '10-pilot.draft.md'), '# x\n')
    write(root, join(PACKAGE, '10-pilot.layout.md'), '# x\n')
    expect(packageStray(folder)).toEqual(['10-pilot.draft.md', '10-pilot.layout.md'])
    expect(statuses(folderOutcomes(root).closed)).toEqual(['VIOLATION'])
  })

  test('a draft whose word names a barred file kind fails', () => {
    const root = fixture()
    const folder = pkg(root)
    const names = BARRED_DRAFT_WORDS.filter((word) => word !== 'change' && word !== 'work').map(
      (word) => `10-pilot.${word}.md`
    )
    for (const name of names) write(root, join(PACKAGE, name), '# x\n')
    expect([...packageStray(folder)].sort()).toEqual(names.sort())
  })

  test('a symlinked or folder draft, or a draft beside a symlinked change document, fails', () => {
    const root = fixture()
    const folder = pkg(root)
    write(root, join(PACKAGE, 'source.txt'), 'x\n')
    symlinkSync(join(root, PACKAGE, 'source.txt'), join(root, PACKAGE, '10-pilot.draft.md'))
    write(root, join(PACKAGE, '10-pilot.layout.md', 'inner.md'), '# x\n')
    write(root, join('outside', '20-linked.change.md'), '# Linked\n')
    symlinkSync(join(root, 'outside', '20-linked.change.md'), join(root, PACKAGE, '20-linked.change.md'))
    write(root, join(PACKAGE, '20-linked.draft.md'), '# x\n')
    expect([...packageStray(folder)].sort()).toEqual(
      ['10-pilot.draft.md', '10-pilot.layout.md/', '20-linked.change.md', '20-linked.draft.md', 'source.txt'].sort()
    )
  })

  test('a stand-alone HTML page beside the Markdown page that links it passes', () => {
    const root = fixture()
    const folder = pkg(root, ['10-pilot.change.md', 'viewer/'])
    write(root, join(PACKAGE, '10-pilot.change.md'), '# Pilot\n\n- [Assembly view](10-pilot.assembly.html)\n')
    write(root, join(PACKAGE, '10-pilot.assembly.html'), '<!doctype html>\n')
    write(root, join(PACKAGE, '10-pilot.draft.md'), '# Pilot draft\n\n[Parts](./parts.html#top)\n')
    write(root, join(PACKAGE, 'parts.html'), '<!doctype html>\n')
    write(
      root,
      join(PACKAGE, 'viewer', '_index.md'),
      '# x\n\n## Changes\n\n- [x](20-view.change.md)\n- [Map](map.html)\n'
    )
    write(root, join(PACKAGE, 'viewer', '20-view.change.md'), '# View\n')
    write(root, join(PACKAGE, 'viewer', 'map.html'), '<!doctype html>\n')
    expect(packageStray(folder)).toEqual([])
    expect(packageStray(join(folder, 'viewer'))).toEqual([])
    expect(statuses(folderOutcomes(root).closed)).toEqual(['PASS'])
  })

  test('an HTML file no Markdown page beside it links fails', () => {
    const root = fixture()
    const folder = pkg(root, ['10-pilot.change.md', 'viewer/'])
    write(root, join(PACKAGE, 'orphan.html'), '<!doctype html>\n')
    write(root, join(PACKAGE, 'stray.md'), '# Stray\n\n[View](linked-by-stray.html)\n')
    write(root, join(PACKAGE, 'linked-by-stray.html'), '<!doctype html>\n')
    write(
      root,
      join(PACKAGE, 'viewer', '_index.md'),
      '# x\n\n## Changes\n\n- [x](20-view.change.md)\n- [Up](../up.html)\n'
    )
    write(root, join(PACKAGE, 'viewer', '20-view.change.md'), '# View\n')
    write(root, join(PACKAGE, 'up.html'), '<!doctype html>\n')
    write(root, join(PACKAGE, 'source.html'), '<!doctype html>\n')
    symlinkSync(join(root, PACKAGE, 'source.html'), join(root, PACKAGE, 'linked.html'))
    write(root, join(PACKAGE, '10-pilot.change.md'), '# Pilot\n\n[Linked](linked.html)\n')
    expect(packageStray(folder)).toEqual([
      'linked-by-stray.html',
      'linked.html',
      'orphan.html',
      'source.html',
      'stray.md',
      'up.html'
    ])
    const outcomes = folderOutcomes(root).closed
    expect(statuses(outcomes)).toEqual(['VIOLATION'])
    expect(outcomes[0]?.message).toContain('stand-alone HTML pages `<name>.html` a Markdown page beside them links')
  })

  test('a review image beside the Markdown page that links it passes', () => {
    const root = fixture()
    const folder = pkg(root, ['10-pilot.change.md', 'viewer/'])
    write(
      root,
      join(PACKAGE, '10-pilot.change.md'),
      '# Pilot\n\n![On a phone](10-pilot.phone.png)\n\n[Crop](<crop.JPG>)\n'
    )
    write(root, join(PACKAGE, '10-pilot.phone.png'), 'x')
    write(root, join(PACKAGE, 'crop.JPG'), 'x')
    write(root, join(PACKAGE, '10-pilot.draft.md'), '# Pilot draft\n\n![Loop](./loop.svg#top)\n')
    write(root, join(PACKAGE, 'loop.svg'), '<svg/>')
    write(
      root,
      join(PACKAGE, 'viewer', '_index.md'),
      '# x\n\n## Changes\n\n- [x](20-view.change.md)\n- ![Banner](banner.webp)\n- [Spin](spin.gif)\n- [Shot](shot.jpeg)\n'
    )
    write(root, join(PACKAGE, 'viewer', '20-view.change.md'), '# View\n')
    for (const name of ['banner.webp', 'spin.gif', 'shot.jpeg']) write(root, join(PACKAGE, 'viewer', name), 'x')
    expect(packageStray(folder)).toEqual([])
    expect(packageStray(join(folder, 'viewer'))).toEqual([])
    expect(statuses(folderOutcomes(root).closed)).toEqual(['PASS'])
  })

  test('an image no Markdown page beside it links fails', () => {
    const root = fixture()
    const folder = pkg(root, ['10-pilot.change.md', 'viewer/'])
    write(root, join(PACKAGE, 'orphan.png'), 'x')
    write(root, join(PACKAGE, 'stray.md'), '# Stray\n\n![Banner](linked-by-stray.webp)\n')
    write(root, join(PACKAGE, 'linked-by-stray.webp'), 'x')
    write(
      root,
      join(PACKAGE, 'viewer', '_index.md'),
      '# x\n\n## Changes\n\n- [x](20-view.change.md)\n- ![Up](../up.svg)\n'
    )
    write(root, join(PACKAGE, 'viewer', '20-view.change.md'), '# View\n')
    write(root, join(PACKAGE, 'up.svg'), '<svg/>')
    write(root, join(PACKAGE, 'source.jpg'), 'x')
    symlinkSync(join(root, PACKAGE, 'source.jpg'), join(root, PACKAGE, 'linked.jpg'))
    write(root, join(PACKAGE, '10-pilot.change.md'), '# Pilot\n\n![Linked](linked.jpg)\n')
    expect(packageStray(folder)).toEqual([
      'linked-by-stray.webp',
      'linked.jpg',
      'orphan.png',
      'source.jpg',
      'stray.md',
      'up.svg'
    ])
    const outcomes = folderOutcomes(root).closed
    expect(statuses(outcomes)).toEqual(['VIOLATION'])
    expect(outcomes[0]?.message).toContain('review images a Markdown page beside them links')
  })

  test('a review image beside its page is held to the same size limit', () => {
    const root = fixture()
    pkg(root)
    write(root, join(PACKAGE, '10-pilot.change.md'), '# Pilot\n\n![Big](big.png)\n')
    write(root, join(PACKAGE, 'big.png'), 'x'.repeat(REVIEW_IMAGE_FAIL_BYTES + 1))
    const outcomes = folderOutcomes(root).closed
    expect(statuses(outcomes)).toEqual(['FAIL'])
    expect(outcomes[0]?.subject).toBe(join(PACKAGE, 'big.png'))
  })

  test('a draft name other than one lower-case word fails', () => {
    const root = fixture()
    const folder = pkg(root)
    const names = ['10-pilot.Draft.md', '10-pilot.draft.v2.md', '10-pilot.draft1.md', '10-pilot.site-draft.md']
    for (const name of names) write(root, join(PACKAGE, name), '# x\n')
    expect([...packageStray(folder)].sort()).toEqual(names.sort())
  })

  test('a sub-package without a change document fails', () => {
    const root = fixture()
    pkg(root, ['10-pilot.change.md', 'viewer/'])
    write(root, join(PACKAGE, 'viewer', '_index.md'), '# ki.pilot.viewer\n\n## Changes\n\nNone\n')
    const outcomes = folderOutcomes(root).closed
    expect(outcomes.map((outcome) => outcome.subject)).toEqual(['work/ki/ki.pilot/viewer'])
    expect(outcomes[0]?.message).toContain('one or more change documents')
  })
})

describe('FOLDER-1 done/ folder of landed evidence', () => {
  test('a done/ file with its change document beside it passes', () => {
    const root = fixture()
    const folder = pkg(root)
    write(root, join(PACKAGE, 'done', '10-pilot.md'), '# Pilot\n\nLanded.\n')
    expect(packageStray(folder)).toEqual([])
    expect(statuses(folderOutcomes(root).closed)).toEqual(['PASS'])
    expect(workLayout(root)?.packages.map((entry) => entry.name)).toEqual(['ki.pilot'])
  })

  test('done/ in a sub-package passes too', () => {
    const root = fixture()
    const folder = pkg(root, ['10-pilot.change.md', 'viewer/'])
    write(root, join(PACKAGE, 'viewer', '_index.md'), '# ki.pilot+viewer\n\n## Changes\n\n- [x](20-view.change.md)\n')
    write(root, join(PACKAGE, 'viewer', '20-view.change.md'), '# View\n')
    write(root, join(PACKAGE, 'viewer', 'done', '20-view.md'), '# View\n')
    expect(packageStray(join(folder, 'viewer'))).toEqual([])
    expect(statuses(folderOutcomes(root).closed)).toEqual(['PASS'])
  })

  test('a done/ file with no change document, another name or a subfolder fails, naming it', () => {
    const root = fixture()
    const folder = pkg(root)
    write(root, join(PACKAGE, 'done', '10-pilot.md'), '# Pilot\n')
    write(root, join(PACKAGE, 'done', '20-gone.md'), '# Gone\n')
    write(root, join(PACKAGE, 'done', 'notes.md'), '# Notes\n')
    write(root, join(PACKAGE, 'done', '10-pilot.change.md'), '# Copy\n')
    write(root, join(PACKAGE, 'done', 'old', '10-pilot.md'), '# Old\n')
    expect(packageStray(folder)).toEqual(['done/10-pilot.change.md', 'done/20-gone.md', 'done/notes.md', 'done/old/'])
    const outcomes = folderOutcomes(root).closed
    expect(statuses(outcomes)).toEqual(['VIOLATION'])
    expect(outcomes[0]?.message).toContain('done/20-gone.md')
  })

  test('done/ with a number or slug differing from its change document fails', () => {
    const root = fixture()
    const folder = pkg(root)
    write(root, join(PACKAGE, 'done', '11-pilot.md'), '# x\n')
    write(root, join(PACKAGE, 'done', '10-other.md'), '# x\n')
    expect(packageStray(folder)).toEqual(['done/10-other.md', 'done/11-pilot.md'])
  })

  test('an empty done/ follows the no-empty-folders rule, and a done file is not a folder', () => {
    const root = fixture()
    const folder = pkg(root)
    mkdirSync(join(folder, 'done'))
    expect(packageStray(folder)).toEqual(['done/'])
    expect(statuses(folderOutcomes(root).closed)).toEqual(['VIOLATION'])
    rmSync(join(folder, 'done'), { recursive: true })
    write(root, join(PACKAGE, 'done'), 'x')
    expect(packageStray(folder)).toEqual(['done'])
  })

  test('a symlinked done/ fails', () => {
    const root = fixture()
    const folder = pkg(root)
    mkdirSync(join(root, 'elsewhere'))
    symlinkSync(join(root, 'elsewhere'), join(folder, 'done'))
    expect(packageStray(folder)).toEqual(['done'])
  })

  test('done/ is never a sub-package, even holding an _index.md, and that file fails', () => {
    const root = fixture()
    const folder = pkg(root)
    write(root, join(PACKAGE, 'done', '_index.md'), '# done\n')
    expect(workLayout(root)?.packages.map((entry) => entry.name)).toEqual(['ki.pilot'])
    expect(packageStray(folder)).toEqual(['done/_index.md'])
  })
})

describe('FOLDER-15 landed evidence size warnings', () => {
  /** A change document of exactly `bytes` bytes (or its head, when larger) holding the given steps. */
  const pad = (bytes: number, steps = '- [x] Landed step.\n'): string => {
    const head = `# Pilot\n\n## Steps\n\n${steps}\n`
    return head + 'x'.repeat(Math.max(0, bytes - head.length))
  }
  const change = (root: string, text: string): string => write(root, join(PACKAGE, '10-pilot.change.md'), text)

  test('constants are about 30 KB and 15 KB', () => {
    expect(CHANGE_DOCUMENT_WARN_BYTES).toBe(30 * 1024)
    expect(INDEX_WARN_BYTES).toBe(15 * 1024)
  })

  test('a change document at its limit passes', () => {
    const root = fixture()
    pkg(root)
    change(root, pad(CHANGE_DOCUMENT_WARN_BYTES))
    expect(statuses(folderOutcomes(root).landed)).toEqual(['PASS'])
  })

  test('a change document over 30 KB with ticked steps warns conditionally, naming its done/ file and must-not-lose', () => {
    const root = fixture()
    pkg(root)
    change(root, pad(CHANGE_DOCUMENT_WARN_BYTES + 100))
    const outcomes = folderOutcomes(root).landed
    expect(statuses(outcomes)).toEqual(['WARN'])
    expect(outcomes[0]?.subject).toBe('work/ki/ki.pilot/10-pilot.change.md')
    expect(outcomes[0]?.message).toContain('check whether it still carries landed evidence')
    expect(outcomes[0]?.message).toContain('move only that')
    expect(outcomes[0]?.message).toContain('done/10-pilot.md')
    expect(outcomes[0]?.message).toContain('must-not-lose stay in the change document')
    expect(statuses(folderOutcomes(root).closed)).toEqual(['PASS'])
  })

  test('a change document over 30 KB with no ticked step does not warn, nor does a ticked step in code or a small file', () => {
    const root = fixture()
    pkg(root)
    change(root, pad(CHANGE_DOCUMENT_WARN_BYTES + 100, '- [ ] Open step.\n'))
    expect(statuses(folderOutcomes(root).landed)).toEqual(['PASS'])
    change(root, pad(CHANGE_DOCUMENT_WARN_BYTES + 100, '```\n- [x] in code\n```\n'))
    expect(statuses(folderOutcomes(root).landed)).toEqual(['PASS'])
    change(root, pad(1000))
    expect(statuses(folderOutcomes(root).landed)).toEqual(['PASS'])
  })

  test('an _index.md over 15 KB names the change document with ticked steps, not a done/ file of its own', () => {
    const root = fixture()
    pkg(root)
    change(root, '# Pilot\n\n- [x] Landed.\n')
    write(root, join(PACKAGE, '_index.md'), `${index(['10-pilot.change.md'])}${'x'.repeat(INDEX_WARN_BYTES)}`)
    const outcomes = folderOutcomes(root).landed
    expect(statuses(outcomes)).toEqual(['WARN'])
    expect(outcomes[0]?.subject).toBe('work/ki/ki.pilot/_index.md')
    expect(outcomes[0]?.message).toContain('`10-pilot.change.md`')
    expect(outcomes[0]?.message).toContain('no `done/` file of its own')
    expect(outcomes[0]?.message).toContain('must-not-lose')
  })

  test('an _index.md over 15 KB with no change document to name says to slim its state section', () => {
    const root = fixture()
    pkg(root)
    write(root, join(PACKAGE, '_index.md'), `${index(['10-pilot.change.md'])}${'x'.repeat(INDEX_WARN_BYTES)}`)
    expect(statuses(folderOutcomes(root).landed)).toEqual(['WARN'])
    change(root, '# Pilot\n\n- [ ] Open.\n')
    const outcomes = folderOutcomes(root).landed
    expect(outcomes[0]?.message).toContain('slim its state section')
    expect(outcomes[0]?.message).not.toContain('done/')
  })

  test('sub-packages are read too', () => {
    const root = fixture()
    pkg(root, ['10-pilot.change.md', 'viewer/'])
    write(
      root,
      join(PACKAGE, 'viewer', '_index.md'),
      `${'x'.repeat(INDEX_WARN_BYTES + 1)}\n\n## Changes\n\n- [x](20-view.change.md)\n`
    )
    write(root, join(PACKAGE, 'viewer', '20-view.change.md'), '# View\n')
    const outcomes = folderOutcomes(root).landed
    expect(statuses(outcomes)).toEqual(['WARN'])
    expect(outcomes[0]?.subject).toBe('work/ki/ki.pilot/viewer/_index.md')
  })

  test('a done/ file is never warned for its size', () => {
    const root = fixture()
    pkg(root)
    write(root, join(PACKAGE, 'done', '10-pilot.md'), pad(CHANGE_DOCUMENT_WARN_BYTES * 2))
    expect(statuses(folderOutcomes(root).landed)).toEqual(['PASS'])
  })
})

describe('FOLDER-8 Changes links', () => {
  test('every change document and sub-package linked passes', () => {
    const root = fixture()
    pkg(root, ['10-pilot.change.md', './viewer/_index.md#goals'])
    write(root, join(PACKAGE, 'viewer', '_index.md'), '# v\n\n## Changes\n\n- [10](10-viewer.change.md)\n')
    write(root, join(PACKAGE, 'viewer', '10-viewer.change.md'), '# Viewer\n')
    expect(statuses(folderOutcomes(root).changes)).toEqual(['PASS'])
  })

  test('an unlinked change document or sub-package fails', () => {
    const root = fixture()
    const folder = pkg(root, [])
    write(root, join(PACKAGE, '20-more.change.md'), '# More\n')
    write(root, join(PACKAGE, 'viewer', '_index.md'), '# v\n\n## Changes\n\n- [10](10-viewer.change.md)\n')
    write(root, join(PACKAGE, 'viewer', '10-viewer.change.md'), '# Viewer\n')
    expect(unlinkedChanges(folder)).toEqual(['10-pilot.change.md', '20-more.change.md', 'viewer/'])
    expect(statuses(folderOutcomes(root).changes)).toEqual(['VIOLATION'])
  })

  test('a link outside the Changes section does not count', () => {
    const root = fixture()
    const folder = pkg(root, [])
    write(
      root,
      join(PACKAGE, '_index.md'),
      '# ki.pilot\n\n## Now\n\n- [10](10-pilot.change.md)\n\n## Changes\n\nNone\n'
    )
    expect(unlinkedChanges(folder)).toEqual(['10-pilot.change.md'])
  })

  test('sectionText reads a section up to the next H2', () => {
    expect(sectionText('# a\n\n## Now\n\nx\n\n### Deep\n\ny\n\n## Held\n\nz\n', 'Now')).toBe(
      '\n\nx\n\n### Deep\n\ny\n\n'
    )
    expect(sectionText('# a\n', 'Now')).toBeUndefined()
  })
})

describe('FOLDER-4 finished packages', () => {
  test("a finished work's package is due for close-out", () => {
    const root = fixture()
    pkg(root, undefined, 'finished')
    expect(folderOutcomes(root).finished.map((outcome) => outcome.subject)).toEqual(['work/ki/ki.pilot'])
  })

  test('live work passes', () => {
    const root = fixture()
    pkg(root)
    expect(statuses(folderOutcomes(root).finished)).toEqual(['PASS'])
  })
})

describe('FOLDER-9 change documents due a tidy', () => {
  const words = (count: number): string => Array.from({ length: count }, (_, index) => `word${index}`).join(' ')
  const change = (root: string, text: string): string => write(root, join(PACKAGE, '10-pilot.change.md'), text)

  test('a change document at the limit passes', () => {
    const root = fixture()
    pkg(root)
    const file = change(root, `# Pilot\n\n${words(CHANGE_WORD_LIMIT - 1)}\n`)
    expect(changeTidy(file).words).toBe(CHANGE_WORD_LIMIT)
    expect(statuses(folderOutcomes(root).tidy)).toEqual(['PASS'])
  })

  test('a change document over the limit is warned for a tidy', () => {
    const root = fixture()
    pkg(root)
    change(root, `# Pilot\n\n${words(CHANGE_WORD_LIMIT)}\n`)
    const outcomes = folderOutcomes(root).tidy
    expect(statuses(outcomes)).toEqual(['VIOLATION'])
    expect(outcomes[0]?.subject).toBe('work/ki/ki.pilot/10-pilot.change.md')
    expect(outcomes[0]?.message).toContain('runs to 1,501 words, past about 1,500')
    expect(outcomes[0]?.message).toContain('apply each decided point to the outline or Steps and remove it')
    expect(outcomes[0]?.message).toContain('delete the document once its work has landed')
  })

  test('a draft file past the limit is not warned', () => {
    const root = fixture()
    pkg(root)
    write(root, join(PACKAGE, '10-pilot.draft.md'), `# Pilot draft\n\n${words(CHANGE_WORD_LIMIT * 2)}\n\n## Decided\n`)
    expect(statuses(folderOutcomes(root).tidy)).toEqual(['PASS'])
  })

  test('front matter, fenced code, comments, link targets and table rules are not counted', () => {
    const root = fixture()
    pkg(root)
    const file = change(
      root,
      `---\nki-title: ${words(2000)}\n---\n# Pilot\n\n\`\`\`text\n${words(2000)}\n\`\`\`\n\n<!-- ${words(2000)} -->\n\n| A | B |\n| --- | --- |\n| one | [two](https://example.com/a/b) |\n`
    )
    expect(changeTidy(file).words).toBe(5)
    expect(statuses(folderOutcomes(root).tidy)).toEqual(['PASS'])
  })

  test('a Decided heading at level 2 or 3 is warned, whatever its number or what follows it', () => {
    const root = fixture()
    pkg(root)
    const file = change(
      root,
      '# Pilot\n\n## Decided\n\nx\n\n## 7. Open\n\n### 7.4 Decided on 24 November\n\ny\n\n### **Decided** points\n'
    )
    expect(changeTidy(file).decided).toEqual(['Decided', '7.4 Decided on 24 November', '**Decided** points'])
    const outcomes = folderOutcomes(root).tidy
    expect(statuses(outcomes)).toEqual(['VIOLATION'])
    expect(outcomes[0]?.message).toContain('holds a Decided section ("Decided", ')
  })

  test('a Decisions heading, Decided in running text or a heading in a code block is not warned', () => {
    const root = fixture()
    pkg(root)
    const file = change(
      root,
      '# Pilot\n\n## Decisions\n\nDecided points go to Steps.\n\n### Decidedly open\n\n```md\n## Decided\n```\n'
    )
    expect(changeTidy(file).decided).toEqual([])
    expect(statuses(folderOutcomes(root).tidy)).toEqual(['PASS'])
  })

  test('an emphasised Decided heading is warned', () => {
    const root = fixture()
    pkg(root)
    const file = change(root, '# Pilot\n\n## _Decided_\n\n### *Decided:* the rest\n')
    expect(changeTidy(file).decided).toEqual(['_Decided_', '*Decided:* the rest'])
  })

  test('a fence line with a language tag opens a fence and never closes one', () => {
    const root = fixture()
    pkg(root)
    const file = change(root, '# Pilot\n\n```md\n## Decided\n```js\n## Decided\n```\n\nafter the fence\n')
    expect(changeTidy(file)).toEqual({ words: 4, decided: [] })
  })

  test('a leading block is front matter only when it opens the file, closes and is a YAML mapping', () => {
    const root = fixture()
    pkg(root)
    const file = change(root, '---\nki-status: draft\n---\n# Pilot\n')
    expect(changeTidy(file).words).toBe(1)
    change(root, '\n---\nki-status: draft\n---\n# Pilot\n')
    expect(changeTidy(file).words).toBe(3)
    change(root, '---\nSome words here.\n---\n# Pilot\n')
    expect(changeTidy(file).words).toBe(4)
    change(root, '---\nki-status: [draft\n---\n# Pilot\n')
    expect(changeTidy(file).words).toBe(3)
  })

  test('unterminated front matter is read as body', () => {
    const root = fixture()
    pkg(root)
    const file = change(root, '---\nki-status: draft\n# Pilot\n\n## Decided\n')
    expect(changeTidy(file)).toEqual({ words: 4, decided: ['Decided'] })
  })

  test('an HTML comment opener inside inline code swallows no text', () => {
    const root = fixture()
    pkg(root)
    const file = change(root, '# Pilot\n\nWrite `<!--` to open one; these words count.\n\n## Decided\n')
    expect(changeTidy(file)).toEqual({ words: 9, decided: ['Decided'] })
    change(root, '# Pilot\n\nkept <!-- gone\nstill gone --> kept\n')
    expect(changeTidy(file).words).toBe(3)
  })

  test('CRLF line endings read the same', () => {
    const root = fixture()
    pkg(root)
    const file = change(
      root,
      '---\r\nki-status: draft\r\n---\r\n# Pilot\r\n\r\n```js\r\ncode words\r\n```\r\n\r\n## Decided\r\n'
    )
    expect(changeTidy(file)).toEqual({ words: 2, decided: ['Decided'] })
  })

  test("a sub-package's change documents are read too", () => {
    const root = fixture()
    pkg(root, ['10-pilot.change.md', 'viewer/'])
    write(root, join(PACKAGE, 'viewer', '_index.md'), '# v\n\n## Changes\n\n- [10](10-viewer.change.md)\n')
    write(root, join(PACKAGE, 'viewer', '10-viewer.change.md'), '# Viewer\n\n## Decided\n')
    expect(folderOutcomes(root).tidy.map((outcome) => outcome.subject)).toEqual([
      'work/ki/ki.pilot/viewer/10-viewer.change.md'
    ])
  })
})
