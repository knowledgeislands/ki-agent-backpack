import { afterEach, describe, expect, test } from 'bun:test'
import { execFileSync } from 'node:child_process'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import { parkedQuestionFindings } from '../contexts/set-aside.ts'
import {
  BARRED_DRAFT_WORDS,
  clauseFindings,
  datedWaitFindings,
  folderOutcomes,
  heldFindings,
  ownerWorkFindings
} from '../contexts/work-package-layout.ts'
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
    const root = tempDir('ki-folder-levels-')
    roots.push(root)
    write(root, join(PACKAGE, '_index.md'), '---\nid: ki.reg.held\nstate: finished\n---\n# ki.reg.held\n')
    write(root, join(PACKAGE, '10-held.change.md'), '# Held\n\n## Decided\n')
    write(root, join(PACKAGE, 'state.md'), '# state\n')
    write(
      root,
      join(PACKAGE, '20-later.change.md'),
      '# Later\n\n1. [ ] **Ship it.** **Defer:** owner · after [Gone (90)](90-gone.change.md)\n'
    )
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
    expect(found.map(({ code }) => code)).toEqual(['FOLDER-1', 'FOLDER-4', 'FOLDER-8', 'FOLDER-9', 'FOLDER-10'])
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

describe('FOLDER-10 Defer clauses', () => {
  const findings = (text: string, others: readonly string[] = []): readonly string[] => {
    const root = tempDir('ki-folder-defer-')
    roots.push(root)
    write(root, join(PACKAGE, '33-query-priority.change.md'), text)
    for (const other of others) write(root, other, '# Other\n')
    return clauseFindings(join(root, PACKAGE, '33-query-priority.change.md'))
  }

  test('passes the machine forms, holder and release included, and an item with no clause', () => {
    const text = [
      '# Query priority',
      '',
      '1. **CAPITAL-INOUT - what goes in and out?** Context. **Defer:** owner · after [Repository shapes (11)](../../cairn/cairn.summit/11-repository-shapes.change.md)',
      '2. [ ] **Bump rumdl to 0.3.5** with its MD076 reformat. **Defer:** Alder · until 2026-12-02 16:30 UTC',
      '3. [ ] **Tidy.** **Defer:** run/tidy-pass · until 2026-12-04',
      '4. [ ] **Land it.** **Defer:** Birch · after [Ready to pull (31)](31-ready-to-pull.change.md) step 4',
      '5. [ ] **Do it now.**',
      '',
      'The clause reads `**Defer:** owner · after later`, an example in inline code.',
      '',
      '```text',
      '**Defer:** whoever · someday',
      '```'
    ].join('\n')
    expect(
      findings(text, [
        join('work', 'cairn', 'cairn.summit', '11-repository-shapes.change.md'),
        join(PACKAGE, '31-ready-to-pull.change.md')
      ])
    ).toEqual([])
  })

  test('passes a Defer after plain text and an owner Do clause, code, URLs and autolinks counting as plain text', () => {
    expect(
      findings(
        [
          "1. [ ] **Merge it.** **Defer:** Cedar · after the HnR team merges hnr-backend's pull request",
          '2. [ ] **Await file.** **Defer:** owner · after a person sends `report.pdf` or https://example.com/x',
          '3. [ ] **Await site.** **Defer:** Alder · after <https://example.com/release> lands (see notes)',
          '4. [ ] **Upload the banner image.** **Do:** owner',
          '5. **Which banner?** Context. **Do:** owner',
          '6. [ ] **Long step.** Words that run on',
          '   across lines. **Do:** owner',
          '',
          'The clause reads `**Do:** owner` and `**Defer:** owner · after later`, examples in inline code.'
        ].join('\n')
      )
    ).toEqual([])
  })

  test('warns on a plain-text after holding a link or ending in a number, and on a malformed or doubled Do', () => {
    const found = findings(
      [
        '1. [ ] **A.** **Defer:** owner · after the notes [here](notes.md) land',
        '2. [ ] **B.** **Defer:** owner · after the review (12)',
        '3. [ ] **C.** **Defer:** owner · after [Gone](gone.md)',
        '4. [ ] **D.** **Do:** Alder',
        '5. [ ] **E.** **Do:** owner **Do:** owner',
        '6. [ ] **F.** **Do:** owner **Defer:** owner · after the merge',
        '7. [ ] **G.** **Blocked:** owner · on the merge **Do:** owner',
        '8. [ ] **H.** **Do:** owner now'
      ].join('\n')
    )
    expect(found.length).toBe(8)
    expect(found[0]).toStartWith('a Defer clause not in its machine form')
    expect(found[1]).toStartWith('a Defer clause not in its machine form')
    expect(found[2]).toStartWith('a Defer clause not in its machine form')
    expect(found[3]).toStartWith('a Do clause not in its machine form')
    expect(found[4]).toStartWith('more than one Do clause on one item')
    expect(found[5]).toStartWith('both a Do and a Defer clause on one item: "**Do:**')
    expect(found[6]).toStartWith('both a Do and a Blocked clause on one item: "**Blocked:**')
    expect(found[7]).toStartWith('a Do clause not in its machine form')
  })

  test('warns on a clause out of form, two on one item, or an after link reaching no change document', () => {
    const found = findings(
      [
        '1. [ ] **A.** **Defer:** owner · later',
        '2. [ ] **B.** **Defer:** alder · until 2026-12-04',
        '3. [ ] **C.** **Defer:** owner · until 4 December',
        '4. [ ] **D.** **Defer:** owner · until 2026-12-04 then more',
        '5. [ ] **E.** **Defer:** owner · until 2026-12-04 **Defer:** owner · until 2026-12-05',
        '6. [ ] **F.** **Defer:** owner · after [Gone (90)](90-gone.change.md)'
      ].join('\n')
    )
    expect(found.length).toBe(6)
    expect(found.slice(0, 4).every((finding) => finding.startsWith('a Defer clause not in its machine form'))).toBe(
      true
    )
    expect(found[4]).toStartWith('more than one Defer clause on one item')
    expect(found[5]).toBe('a Defer clause whose `after` link reaches no change document: "90-gone.change.md"')
  })

  test('reads an item whole, its continuation lines included', () => {
    const passing = [
      '1. **CAPITAL-INOUT - what goes in and out?**',
      '   Context, then the options.',
      '   **Defer:** owner · until 2026-12-04',
      '',
      '   - a. One option, nested.',
      '2. [ ] **Next.** Lazy continuation',
      'ending with its clause. **Defer:** Alder · until 2026-12-31 23:59 UTC'
    ].join('\n')
    expect(findings(passing)).toEqual([])
    const found = findings(
      [
        '1. [ ] **A.** **Defer:** owner · until 2026-12-04',
        '   and more after the clause.',
        '2. [ ] **B.** **Defer:** owner · until 2026-12-04',
        '   **Defer:** owner · until 2026-12-05',
        '',
        '   An indented paragraph that ends the item.'
      ].join('\n')
    )
    expect(found).toHaveLength(2)
    expect(found[0]).toStartWith('a Defer clause not in its machine form')
    expect(found[1]).toStartWith('more than one Defer clause on one item')
  })

  test('warns on a date that names no real moment, and on an after link that is not a relative path', () => {
    const found = findings(
      [
        '1. [ ] **A.** **Defer:** owner · until 2026-02-30',
        '2. [ ] **B.** **Defer:** owner · until 2026-12-04 24:00 UTC',
        '3. [ ] **C.** **Defer:** owner · until 2026-12-04 12:60 UTC',
        '4. [ ] **D.** **Defer:** owner · until 2026-13-01',
        '5. [ ] **E.** **Defer:** owner · after [Remote (11)](https://example.com/11-remote.change.md)',
        '6. [ ] **F.** **Defer:** owner · after [Rooted (11)](/work/ki/11-rooted.change.md)'
      ].join('\n')
    )
    expect(found).toHaveLength(6)
    expect(
      found.slice(0, 4).every((finding) => finding.startsWith('a Defer clause whose date names no real moment'))
    ).toBe(true)
    expect(
      found.slice(4).every((finding) => finding.startsWith('a Defer clause whose `after` link is not a relative path'))
    ).toBe(true)
  })

  test('FOLDER-10 warns through the folder outcomes, and names its anchor', () => {
    const root = tempDir('ki-folder-defer-')
    roots.push(root)
    write(
      root,
      join(PACKAGE, '_index.md'),
      '---\nid: ki.reg.held\n---\n# ki.reg.held\n\n## Changes\n\n- [Later (20)](20-later.change.md)\n'
    )
    write(root, join(PACKAGE, '20-later.change.md'), '# Later\n\n1. [ ] **Ship.** **Defer:** owner · someday\n')
    const item = FOLDER.items.find(({ code }) => code === 'FOLDER-10')
    expect(item?.sources).toContain('standard-work-package.md#defer-clause')
    expect(item?.sources).toContain('standard-work-package.md#blocked-clause')
    expect(item?.sources).toContain('standard-work-package.md#do-clause')
    expect(item?.mechanical?.level).toBe('WARN')
    const outcomes = item?.mechanical?.audit.run(folderOutcomes(root)) ?? []
    expect(outcomes.map(({ status }) => status)).toEqual(['VIOLATION'])
  })
})

describe('FOLDER-10 Blocked clauses', () => {
  const findings = (text: string, others: readonly string[] = []): readonly string[] => {
    const root = tempDir('ki-folder-blocked-')
    roots.push(root)
    write(root, join(PACKAGE, '33-query-priority.change.md'), text)
    for (const other of others) write(root, other, '# Other\n')
    return clauseFindings(join(root, PACKAGE, '33-query-priority.change.md'))
  }

  test('passes the machine forms, holder, since and on included, and an item with no clause', () => {
    const text = [
      '# Query priority',
      '',
      '1. **CAPITAL-INOUT - what goes in and out?** Context. **Blocked:** owner · since 2026-12-02 · on [Repository shapes (11)](../../cairn/cairn.summit/11-repository-shapes.change.md)',
      "2. [ ] **Bump rumdl to 0.3.5** with its MD076 reformat. **Blocked:** Alder · since 2026-12-02 16:30 UTC · on rumdl's 0.3.5 release",
      '3. [ ] **Tidy.** **Blocked:** run/tidy-pass · since 2026-12-04 · on the store being locked',
      '4. [ ] **Land it.** **Blocked:** Birch · since 2026-12-01 · on [Ready to pull (31)](31-ready-to-pull.change.md) step 4',
      '5. [ ] **Do it now.**',
      '',
      'The clause reads `**Blocked:** owner · since later`, an example in inline code.',
      '',
      '```text',
      '**Blocked:** whoever · someday',
      '```'
    ].join('\n')
    expect(
      findings(text, [
        join('work', 'cairn', 'cairn.summit', '11-repository-shapes.change.md'),
        join(PACKAGE, '31-ready-to-pull.change.md')
      ])
    ).toEqual([])
  })

  test('warns on a clause out of form, two on one item, a Defer beside it, or an on link reaching no change document', () => {
    const found = findings(
      [
        '1. [ ] **A.** **Blocked:** owner · on the release',
        '2. [ ] **B.** **Blocked:** alder · since 2026-12-04 · on the release',
        '3. [ ] **C.** **Blocked:** owner · since 4 December · on the release',
        '4. [ ] **D.** **Blocked:** owner · since 2026-12-04 · on see [the notes](notes.md)',
        '5. [ ] **E.** **Blocked:** owner · since 2026-12-04 · on X **Blocked:** owner · since 2026-12-05 · on Y',
        '6. [ ] **F.** **Blocked:** owner · since 2026-12-04 · on [Gone (90)](90-gone.change.md)',
        '7. [ ] **G.** **Defer:** owner · until 2026-12-04 **Blocked:** owner · since 2026-12-02 · on the release',
        '8. [ ] **H.** **Blocked:** owner · since 2026-12-02 · on the release **Defer:** owner · until 2026-12-04'
      ].join('\n')
    )
    expect(found.length).toBe(8)
    expect(found.slice(0, 4).every((finding) => finding.startsWith('a Blocked clause not in its machine form'))).toBe(
      true
    )
    expect(found[4]).toStartWith('more than one Blocked clause on one item')
    expect(found[5]).toBe('a Blocked clause whose `on` link reaches no change document: "90-gone.change.md"')
    expect(found[6]).toStartWith('both a Defer and a Blocked clause on one item: "**Defer:**')
    expect(found[7]).toStartWith('both a Defer and a Blocked clause on one item: "**Blocked:**')
  })

  test('reads inline code in a plain-text on as part of it, and quotes it back as written', () => {
    expect(
      findings(
        [
          '1. [ ] **A.** **Blocked:** Alder · since 2026-12-02 · on `rumdl` 0.3.5',
          '2. [ ] **B.** **Blocked:** owner · since 2026-12-03 · on `ki-territory-mode`',
          '3. [ ] **C.** **Blocked:** owner · since 2026-12-03 · on <https://example.com/release> and https://example.com/notes'
        ].join('\n')
      )
    ).toEqual([])
    expect(findings('1. [ ] **A.** **Blocked:** Alder · since 2026-12-32 · on `rumdl` 0.3.5')).toEqual([
      'a Blocked clause whose date names no real moment: "**Blocked:** Alder · since 2026-12-32 · on `rumdl` 0.3.5"'
    ])
  })

  test('reads an item whole, its continuation lines included', () => {
    const passing = [
      '1. **CAPITAL-INOUT - what goes in and out?**',
      '   Context, then the options.',
      '   **Blocked:** owner · since 2026-12-04 · on the pilot group',
      '',
      '   - a. One option, nested.',
      '2. [ ] **Next.** Lazy continuation',
      'ending with its clause. **Blocked:** Alder · since 2026-12-31 23:59 UTC · on the freeze'
    ].join('\n')
    expect(findings(passing)).toEqual([])
    const found = findings(
      [
        '1. [ ] **A.** **Blocked:** owner · since 2026-12-04 · on [Gone (90)](90-gone.change.md)',
        '   and more after the clause.',
        '2. [ ] **B.** **Blocked:** owner · since 2026-12-04 · on the release',
        '   **Defer:** owner · until 2026-12-05',
        '',
        '   An indented paragraph that ends the item.'
      ].join('\n')
    )
    expect(found).toHaveLength(2)
    expect(found[0]).toStartWith('a Blocked clause not in its machine form')
    expect(found[1]).toStartWith('both a Defer and a Blocked clause on one item')
  })

  test('warns on a date that names no real moment, and on an on link that is not a relative path', () => {
    const found = findings(
      [
        '1. [ ] **A.** **Blocked:** owner · since 2026-02-30 · on the release',
        '2. [ ] **B.** **Blocked:** owner · since 2026-12-04 24:00 UTC · on the release',
        '3. [ ] **C.** **Blocked:** owner · since 2026-12-04 12:60 UTC · on the release',
        '4. [ ] **D.** **Blocked:** owner · since 2026-13-01 · on the release',
        '5. [ ] **E.** **Blocked:** owner · since 2026-12-04 · on [Remote (11)](https://example.com/11-remote.change.md)',
        '6. [ ] **F.** **Blocked:** owner · since 2026-12-04 · on [Rooted (11)](/work/ki/11-rooted.change.md) step 2'
      ].join('\n')
    )
    expect(found).toHaveLength(6)
    expect(
      found.slice(0, 4).every((finding) => finding.startsWith('a Blocked clause whose date names no real moment'))
    ).toBe(true)
    expect(
      found.slice(4).every((finding) => finding.startsWith('a Blocked clause whose `on` link is not a relative path'))
    ).toBe(true)
  })

  test('FOLDER-10 warns through the folder outcomes on a Blocked clause out of form', () => {
    const root = tempDir('ki-folder-blocked-')
    roots.push(root)
    write(
      root,
      join(PACKAGE, '_index.md'),
      '---\nid: ki.reg.held\n---\n# ki.reg.held\n\n## Changes\n\n- [Later (20)](20-later.change.md)\n'
    )
    write(root, join(PACKAGE, '20-later.change.md'), '# Later\n\n1. [ ] **Ship.** **Blocked:** owner · someday\n')
    const item = FOLDER.items.find(({ code }) => code === 'FOLDER-10')
    const outcomes = item?.mechanical?.audit.run(folderOutcomes(root)) ?? []
    expect(outcomes.map(({ status }) => status)).toEqual(['VIOLATION'])
    expect(outcomes[0]?.message).toContain(
      '**Blocked:** <holder> · since <YYYY-MM-DD>[ <HH:MM> UTC] · on <what blocks it>'
    )
  })
})

const change = (status: string, title: string, extra = ''): string =>
  `---\nki-document-type: change@1\nki-status: ${status}\n---\n\n# ${title}\n\n## 7. Open\n\n### 7.1 Questions\n\n${extra}\n`

const gitIn = (root: string, ...args: string[]): void => {
  execFileSync(
    'git',
    ['-C', root, '-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', ...args],
    { stdio: 'ignore' }
  )
}

const asideOf = (root: string) => folderOutcomes(root).aside
const failing = (outcomes: ReturnType<typeof asideOf>) => outcomes.filter((outcome) => outcome.status === 'VIOLATION')

describe('FOLDER-11 a change is only ever open, done or cancelled', () => {
  const setup = (): string => {
    const root = tempDir('ki-folder-aside-')
    roots.push(root)
    write(root, join(PACKAGE, '_index.md'), '---\nki-id: ki.reg.held\n---\n# ki.reg.held\n')
    return root
  }

  test('passes open, done and cancelled changes', () => {
    const root = setup()
    for (const [index, status] of ['draft', 'review', 'agreed', 'rolling out', 'done', 'cancelled'].entries())
      write(root, join(PACKAGE, `${10 + index}-c${index}.change.md`), change(status, `C${index}`))
    expect(failing(asideOf(root))).toEqual([])
  })

  test('fails on hold or any other status, and warns on replaced', () => {
    const root = setup()
    write(root, join(PACKAGE, '10-held.change.md'), change('on hold', 'Held'))
    write(root, join(PACKAGE, '11-aside.change.md'), change('set aside', 'Aside'))
    write(root, join(PACKAGE, '12-old.change.md'), change('replaced', 'Old'))
    const found = failing(asideOf(root))
    expect(found.map((outcome) => [outcome.level, outcome.subject])).toEqual([
      ['FAIL', join(PACKAGE, '10-held.change.md')],
      ['FAIL', join(PACKAGE, '11-aside.change.md')],
      ['WARN', join(PACKAGE, '12-old.change.md')]
    ])
    expect(found[2]?.message).toContain('write `cancelled`')
  })

  test('fails a change removed while open, passes one removed done, cancelled or replaced, or brought back closed under a new number', () => {
    const root = setup()
    gitIn(root, 'init', '-q')
    const names: Record<string, string> = {
      '10-open.change.md': 'rolling out',
      '11-done.change.md': 'done',
      '12-cancelled.change.md': 'cancelled',
      '13-replaced.change.md': 'replaced',
      '14-draft.change.md': 'draft',
      '15-moved.change.md': 'agreed'
    }
    for (const [name, status] of Object.entries(names))
      write(root, join(PACKAGE, name), change(status, name.replace('.change.md', '')))
    gitIn(root, 'add', '-A')
    gitIn(root, 'commit', '-q', '-m', 'add')
    gitIn(root, 'rm', '-q', ...Object.keys(names).map((name) => join(PACKAGE, name)))
    gitIn(root, 'commit', '-q', '-m', 'remove')
    // 14 is brought back and closed in place; 15 comes back closed under a free number.
    write(root, join(PACKAGE, '14-draft.change.md'), change('cancelled', '14-draft'))
    write(root, join(PACKAGE, '25-moved.change.md'), change('done', '15-moved'))
    const found = failing(asideOf(root))
    expect(found.map((outcome) => outcome.subject)).toEqual([join(PACKAGE, '10-open.change.md')])
    expect(found[0]?.message).toContain('rolling out')
    expect(found[0]?.level).toBe('FAIL')
  })

  test('passes a change moved or renamed rather than removed, and one that carried no status', () => {
    const root = setup()
    gitIn(root, 'init', '-q')
    const body = (status: string, title: string): string =>
      `${change(status, title)}\n${'A line of the change that a move keeps.\n'.repeat(20)}`
    write(root, join(PACKAGE, '10-renamed.change.md'), body('draft', 'Renamed'))
    write(root, join(PACKAGE, '11-elsewhere.change.md'), change('draft', 'Moved elsewhere'))
    write(root, join(PACKAGE, '12-renumbered.change.md'), change('agreed', 'Renumbered'))
    write(root, join(PACKAGE, '13-retitled.change.md'), change('review', 'Old title'))
    write(root, join(PACKAGE, '14-old-format.change.md'), '# Old format\n\nstatus: draft\n')
    write(root, join(PACKAGE, '15-gone.change.md'), change('draft', 'Gone'))
    gitIn(root, 'add', '-A')
    gitIn(root, 'commit', '-q', '-m', 'add')
    // 10 moves to another territory with its text, which Git reads as a rename.
    mkdirSync(join(root, 'work', 'tc', 'tc.apex'), { recursive: true })
    gitIn(root, 'mv', join(PACKAGE, '10-renamed.change.md'), join('work', 'tc', 'tc.apex', '30-renamed.change.md'))
    // 13 is renumbered and retitled in the commit that removes it, keeping its slug.
    gitIn(root, 'rm', '-q', join(PACKAGE, '13-retitled.change.md'))
    write(root, join('work', 'ki', 'ki.apex', '40-retitled.change.md'), change('draft', 'New title'))
    gitIn(root, 'add', '-A')
    gitIn(root, 'commit', '-q', '-m', 'move')
    gitIn(
      root,
      'rm',
      '-q',
      ...['11-elsewhere', '12-renumbered', '14-old-format', '15-gone'].map((name) => join(PACKAGE, `${name}.change.md`))
    )
    gitIn(root, 'commit', '-q', '-m', 'remove')
    gitIn(root, 'rm', '-q', join('work', 'ki', 'ki.apex', '40-retitled.change.md'))
    gitIn(root, 'commit', '-q', '-m', 'close')
    // 11 stands later in another territory under its title, open; 12 stands in its territory under a new number.
    write(root, join('work', 'tc', 'tc.apex', '31-other.change.md'), change('draft', 'Moved elsewhere'))
    write(root, join('work', 'ki', 'ki.apex', '25-renumbered.change.md'), change('draft', 'Renumbered again'))
    // 10 is since retitled where it stands, so only Git's rename detection clears it.
    write(root, join('work', 'tc', 'tc.apex', '30-renamed.change.md'), body('done', 'Renamed later'))
    const found = failing(asideOf(root))
    expect(found.map((outcome) => outcome.subject).sort()).toEqual([
      join('work', 'ki', 'ki.apex', '40-retitled.change.md'),
      join(PACKAGE, '15-gone.change.md')
    ])
  })

  test('gives no finding for a change removed open before 5 December 2026, and fails one removed on that day', () => {
    const root = setup()
    gitIn(root, 'init', '-q')
    write(root, join(PACKAGE, '10-before.change.md'), change('draft', 'Before'))
    write(root, join(PACKAGE, '11-after.change.md'), change('draft', 'After'))
    gitIn(root, 'add', '-A')
    gitIn(root, 'commit', '-q', '-m', 'add')
    const at = (date: string, name: string): void => {
      gitIn(root, 'rm', '-q', join(PACKAGE, name))
      execFileSync(
        'git',
        ['-C', root, '-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false'].concat([
          'commit',
          '-q',
          '-m',
          `remove ${name}`
        ]),
        { stdio: 'ignore', env: { ...process.env, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date } }
      )
    }
    at('2026-12-04T23:59:59Z', '10-before.change.md')
    at('2026-12-05T00:00:00Z', '11-after.change.md')
    const found = failing(asideOf(root))
    expect(found.map((outcome) => [outcome.level, outcome.subject])).toEqual([
      ['FAIL', join(PACKAGE, '11-after.change.md')]
    ])
  })

  test('a reviewed-removal mark quiets only the document and commit it names', () => {
    const root = setup()
    gitIn(root, 'init', '-q')
    const marks = (...entries: string[]): string =>
      `---\nki-id: ki.reg.held\nki-reviewed-removals:\n${entries.map((entry) => `  - ${entry}`).join('\n')}\n---\n# ki.reg.held\n`
    const head = (): string => execFileSync('git', ['-C', root, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
    for (const [number, title] of [
      ['10', 'First'],
      ['20', 'Second'],
      ['30', 'Third']
    ] as const)
      write(root, join(PACKAGE, `${number}-${title.toLowerCase()}.change.md`), change('draft', title))
    gitIn(root, 'add', '-A')
    gitIn(root, 'commit', '-q', '-m', 'add')
    gitIn(root, 'rm', '-q', join(PACKAGE, '10-first.change.md'), join(PACKAGE, '20-second.change.md'))
    gitIn(root, 'commit', '-q', '-m', 'remove two')
    const first = head().slice(0, 9)
    const subjects = (): (string | undefined)[] => failing(asideOf(root)).map((outcome) => outcome.subject)
    // Unmarked: both removals are reported, and the message names the form of the mark.
    expect(subjects()).toEqual([join(PACKAGE, '10-first.change.md'), join(PACKAGE, '20-second.change.md')])
    expect(failing(asideOf(root))[0]?.message).toContain(`${first}:10-first.change.md`)
    // NEGATIVE: a bare commit prefix, the earlier loose form, names no document and quiets nothing.
    write(root, join(PACKAGE, '_index.md'), marks(first))
    expect(subjects()).toEqual([join(PACKAGE, '10-first.change.md'), join(PACKAGE, '20-second.change.md')])
    // NEGATIVE: marking one document in the commit leaves the other removed document reported.
    write(root, join(PACKAGE, '_index.md'), marks(`${first}:10-first.change.md`))
    expect(subjects()).toEqual([join(PACKAGE, '20-second.change.md')])
    // NEGATIVE: a mark naming the right document under another commit quiets nothing.
    write(root, join(PACKAGE, '_index.md'), marks(`${'0'.repeat(9)}:10-first.change.md`))
    expect(subjects()).toHaveLength(2)
    // NEGATIVE: a commit prefix too short to name a commit quiets nothing.
    write(root, join(PACKAGE, '_index.md'), marks(`${first.slice(0, 4)}:10-first.change.md`))
    expect(subjects()).toHaveLength(2)
    // Marking both documents by name quiets both.
    write(root, join(PACKAGE, '_index.md'), marks(`${first}:10-first.change.md`, `${first}:20-second.change.md`))
    expect(subjects()).toEqual([])
    // NEGATIVE: a later removal in the same package is still reported.
    gitIn(root, 'rm', '-q', join(PACKAGE, '30-third.change.md'))
    gitIn(root, 'commit', '-q', '-m', 'remove third')
    expect(subjects()).toEqual([join(PACKAGE, '30-third.change.md')])
    // The remedy keeps working: restore the change, close it, and nothing is read as removed for it.
    write(root, join(PACKAGE, '_index.md'), marks(first))
    write(root, join(PACKAGE, '30-third.change.md'), change('done', 'Third'))
    expect(subjects()).toEqual([join(PACKAGE, '10-first.change.md'), join(PACKAGE, '20-second.change.md')])
  })

  test('says nothing about removals where there is no Git history', () => {
    const root = setup()
    write(root, join(PACKAGE, '10-open.change.md'), change('done', 'Open'))
    expect(failing(asideOf(root))).toEqual([])
  })

  test('reads a shallow clone without failing, missing parents read as no removal', () => {
    const source = setup()
    gitIn(source, 'init', '-q')
    write(source, join(PACKAGE, '10-open.change.md'), change('draft', 'Open'))
    gitIn(source, 'add', '-A')
    gitIn(source, 'commit', '-q', '-m', 'add')
    gitIn(source, 'rm', '-q', join(PACKAGE, '10-open.change.md'))
    gitIn(source, 'commit', '-q', '-m', 'remove')
    const clone = tempDir('ki-folder-shallow-')
    roots.push(clone)
    execFileSync('git', ['clone', '-q', '--depth', '1', `file://${source}`, join(clone, 'store')], { stdio: 'ignore' })
    expect(failing(asideOf(join(clone, 'store')))).toEqual([])
    expect(failing(asideOf(source)).map((outcome) => outcome.subject)).toEqual([join(PACKAGE, '10-open.change.md')])
  })
})

describe('FOLDER-12 no question is parked or set aside', () => {
  test('passes questions in Open, withdrawn ones and prose that only mentions parking', () => {
    expect(
      parkedQuestionFindings(
        change(
          'draft',
          'Fine',
          '1. **TAG a:** Which way?\n2. ~~**OLD a:** withdrawn.~~\n\nThe car was parked outside.\n\n```text\n- [parked] example\n```'
        )
      )
    ).toEqual([])
  })

  test('fails a question marked parked or set aside in Open, and a Parked or Set-aside section', () => {
    expect(parkedQuestionFindings(change('draft', 'A', '1. **[parked] SHORT-FI:** later?'))).toHaveLength(1)
    expect(parkedQuestionFindings(change('draft', 'B', '1. (set aside) **SCHED a:** when?'))).toHaveLength(1)
    expect(parkedQuestionFindings(change('draft', 'C', '1. Parked: **SCHED b:** when?'))).toHaveLength(1)
    expect(parkedQuestionFindings(`${change('draft', 'D')}\n## 8. Parked questions\n\n1. Something.\n`)).toEqual([
      'a "8. Parked questions" section'
    ])
    expect(parkedQuestionFindings(`${change('draft', 'E')}\n### Set aside\n`)).toEqual(['a "Set aside" section'])
  })

  test('the audit item fails the change document that holds one', () => {
    const root = tempDir('ki-folder-parked-')
    roots.push(root)
    write(root, join(PACKAGE, '_index.md'), '---\nki-id: ki.reg.held\n---\n# ki.reg.held\n')
    write(root, join(PACKAGE, '10-q.change.md'), change('draft', 'Q', '1. **[parked] TAG a:** later?'))
    const item = FOLDER.items.find(({ code }) => code === 'FOLDER-12')
    const outcomes = item?.mechanical?.audit.run(folderOutcomes(root)) ?? []
    expect(outcomes.map((outcome) => outcome.status)).toEqual(['VIOLATION'])
    expect(outcomes[0]?.subject).toBe(join(PACKAGE, '10-q.change.md'))
  })
})

describe('FOLDER-13 no open change waits on a date', () => {
  test('warns on a Defer until a date and a Waits on a date in Steps or Open, never on anything else', () => {
    const text = [
      '---',
      'ki-status: draft',
      '---',
      '# Dated',
      '',
      '## Steps',
      '',
      '1. [ ] **Run the trial.** **Defer:** owner · until 2026-12-18',
      '2. [ ] **Review.** Waits on: 18 December 2026.',
      '3. [ ] **Ship.** **Waits on:** until 2026-12-20',
      '- [ ] **Prose.** Waits on: Summit, which closes on 20 December 2026.',
      '4. [x] **Done.** **Defer:** owner · until 2026-12-01',
      '5. [ ] **After work.** **Defer:** owner · after [Other (11)](11-other.change.md)',
      '6. [ ] **Plain.** Waits on: the keeper.',
      '7. [ ] **Example.** `**Defer:** owner · until 2026-12-18` is the old form.',
      '',
      '## Open',
      '',
      '1. **Q.** Context. **Defer:** owner · until 2026-12-10 16:30 UTC',
      '',
      '## Notes',
      '',
      '1. [ ] Waits on: 2026-12-18 but outside Steps and Open.'
    ].join('\n')
    expect(datedWaitFindings(text).map((item) => item.slice(0, 20))).toEqual([
      '1. [ ] **Run the tri',
      '2. [ ] **Review.** W',
      '3. [ ] **Ship.** **W',
      '1. **Q.** Context. *'
    ])
    const long = `1. [ ] **Long.** ${'Words of context. '.repeat(8)}**Defer:** owner · until 2026-12-18`
    expect(datedWaitFindings(`## Steps\n\n${long}\n`)).toEqual([
      `${long.slice(0, 60)} … **Defer:** owner · until 2026-12-18`
    ])
  })

  test('warns for an open change and not for a closed one', () => {
    const root = tempDir('ki-folder-dated-')
    roots.push(root)
    write(root, join(PACKAGE, '_index.md'), '---\nki-id: ki.reg.held\n---\n# ki.reg.held\n')
    const body = (status: string): string =>
      `---\nki-status: ${status}\n---\n# C\n\n## Steps\n\n1. [ ] **Go.** **Defer:** owner · until 2026-12-18\n`
    write(root, join(PACKAGE, '10-open.change.md'), body('agreed'))
    write(root, join(PACKAGE, '11-done.change.md'), body('done'))
    const found = folderOutcomes(root).dated
    expect(found.map((outcome) => [outcome.status, outcome.level, outcome.subject])).toEqual([
      ['VIOLATION', 'WARN', join(PACKAGE, '10-open.change.md')]
    ])
    expect(found[0]?.message).toContain('no change in a package waits on a date')
  })
})

describe('FOLDER-14 a supervisor state means the owner has something to do now', () => {
  test('reads owner work: open questions and unticked Do steps without Defer or Blocked', () => {
    const text = [
      '## Steps',
      '',
      '1. [ ] **Upload.** **Do:** owner',
      '2. [ ] **Later.** **Do:** owner',
      '3. [x] **Done.** **Do:** owner',
      '4. [ ] **Worker.** Plain step.',
      '',
      '## Open',
      '',
      '### Questions',
      '',
      '1. **Q.** Context.',
      '2. **Q2.** Context. **Defer:** owner · after [Other (11)](11-other.change.md)',
      '',
      '### Gaps',
      '',
      '1. **G.** A gap.'
    ].join('\n')
    expect(ownerWorkFindings(text).map((item) => item.slice(0, 12))).toEqual([
      '[ ] **Upload',
      '[ ] **Later.',
      '**Q.** Conte'
    ])
    expect(ownerWorkFindings('## Steps\n\n1. [ ] **A.** **Do:** owner **Defer:** owner · after x\n')).toEqual([])
    expect(ownerWorkFindings('## Open\n\n1. None.\n')).toEqual([])
  })

  test('warns on a supervisor-state package with nothing for the owner, and on no other', () => {
    const root = tempDir('ki-folder-supervisor-')
    roots.push(root)
    const index = (state: string): string => `---\nki-id: x\nki-state: ${state}\n---\n# x\n`
    const change = (open: string): string => `---\nki-status: agreed\n---\n# C\n\n## Open\n\n${open}\n`
    write(root, join('work', 'ki', 'a.none', '_index.md'), index('with-supervisor'))
    write(root, join('work', 'ki', 'a.none', '10-c.change.md'), change('1. None.'))
    write(root, join('work', 'ki', 'b.asks', '_index.md'), index('handoff-to-supervisor'))
    write(root, join('work', 'ki', 'b.asks', '10-c.change.md'), change('1. **Q.** Context.'))
    write(root, join('work', 'ki', 'c.worker', '_index.md'), index('with-worker'))
    write(root, join('work', 'ki', 'c.worker', '10-c.change.md'), change('1. None.'))
    const found = folderOutcomes(root).supervisor
    expect(found.map((outcome) => [outcome.status, outcome.level, outcome.subject])).toEqual([
      ['VIOLATION', 'WARN', join('work', 'ki', 'a.none', '_index.md')]
    ])
    expect(found[0]?.message).toContain('nothing for the owner to do now')
  })
})

describe('FOLDER-16 waiting work sits in its one home', () => {
  const folder = join('work', 'ki', 'a.held')
  const held = (lines: string[]): string =>
    `---\nki-id: a.held\n---\n# a.held\n\n## Held\n\n${lines.join('\n')}\n\n## Changes\n`

  test('reads a Held line that runs over lines, carries a date, says parked, or links a missing or closed change', () => {
    const root = tempDir('ki-folder-waiting-')
    roots.push(root)
    write(root, join(folder, '10-open.change.md'), '---\nki-status: agreed\n---\n# Open\n')
    write(root, join(folder, '20-done.change.md'), '---\nki-status: done\n---\n# Done\n')
    const path = join(root, folder)
    const text = held([
      '- Send the notes to Alder when the run ends.',
      '- Waits on [Open](10-open.change.md) landing.',
      '- Wraps over two',
      '  lines.',
      '- Review on 2026-12-18.',
      '- This one is parked.',
      '- Waits on [Gone](30-gone.change.md).',
      '- Waits on [Done](20-done.change.md).',
      '- Example `2026-12-18 parked` in code.'
    ])
    expect(heldFindings(text, path).map((finding) => finding.replace(/: ".*$/, ''))).toEqual([
      'a Held line runs over 2 lines',
      'a Held line carries a date',
      'a Held line says parked, set aside or on hold',
      'a Held line links a change document that does not exist',
      'a Held line links a change document that is closed'
    ])
  })

  test('reads nothing outside the Held section, in fenced code, or where Held holds no list', () => {
    const root = tempDir('ki-folder-waiting-none-')
    roots.push(root)
    expect(heldFindings('## Now\n\n- Review on 2026-12-18, parked.\n', root)).toEqual([])
    expect(heldFindings('## Held\n\nNone.\n', root)).toEqual([])
    expect(heldFindings('## Held\n\n```\n- 2026-12-18 parked\n```\n', root)).toEqual([])
  })

  test('warns per entry file, at WARN, and on no clean package', () => {
    const root = tempDir('ki-folder-waiting-outcomes-')
    roots.push(root)
    write(root, join(folder, '_index.md'), held(['- Review on 2026-12-18.']))
    write(root, join('work', 'ki', 'b.clean', '_index.md'), held(['- Send the notes to Alder when the run ends.']))
    const found = folderOutcomes(root).waiting
    expect(found.map((outcome) => [outcome.status, outcome.level, outcome.subject])).toEqual([
      ['VIOLATION', 'WARN', join(folder, '_index.md')]
    ])
  })
})
