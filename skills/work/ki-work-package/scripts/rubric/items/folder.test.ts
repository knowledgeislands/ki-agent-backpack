import { afterEach, describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { BARRED_DRAFT_WORDS, clauseFindings, folderOutcomes } from '../contexts/work-package-layout.ts'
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
    const root = mkdtempSync(join(tmpdir(), 'ki-folder-defer-'))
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
      '2. [ ] **Bump rumdl to 0.3.5** with its MD076 reformat. **Defer:** Gilder · until 2026-12-02 16:30 UTC',
      '3. [ ] **Tidy.** **Defer:** run/tidy-pass · until 2026-12-04',
      '4. [ ] **Land it.** **Defer:** Ferris · after [Ready to pull (31)](31-ready-to-pull.change.md) step 4',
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

  test('warns on a clause out of form, two on one item, or an after link reaching no change document', () => {
    const found = findings(
      [
        '1. [ ] **A.** **Defer:** owner · later',
        '2. [ ] **B.** **Defer:** kris · until 2026-12-04',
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
      'ending with its clause. **Defer:** Gilder · until 2026-12-31 23:59 UTC'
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
    const root = mkdtempSync(join(tmpdir(), 'ki-folder-defer-'))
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
    expect(item?.mechanical?.level).toBe('WARN')
    const outcomes = item?.mechanical?.audit.run(folderOutcomes(root)) ?? []
    expect(outcomes.map(({ status }) => status)).toEqual(['VIOLATION'])
  })
})

describe('FOLDER-10 Blocked clauses', () => {
  const findings = (text: string, others: readonly string[] = []): readonly string[] => {
    const root = mkdtempSync(join(tmpdir(), 'ki-folder-blocked-'))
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
      "2. [ ] **Bump rumdl to 0.3.5** with its MD076 reformat. **Blocked:** Gilder · since 2026-12-02 16:30 UTC · on rumdl's 0.3.5 release",
      '3. [ ] **Tidy.** **Blocked:** run/tidy-pass · since 2026-12-04 · on the store being locked',
      '4. [ ] **Land it.** **Blocked:** Ferris · since 2026-12-01 · on [Ready to pull (31)](31-ready-to-pull.change.md) step 4',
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
        '2. [ ] **B.** **Blocked:** kris · since 2026-12-04 · on the release',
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
          '1. [ ] **A.** **Blocked:** Gilder · since 2026-12-02 · on `rumdl` 0.3.5',
          '2. [ ] **B.** **Blocked:** owner · since 2026-12-03 · on `ki-territory-mode`',
          '3. [ ] **C.** **Blocked:** owner · since 2026-12-03 · on <https://example.com/release> and https://example.com/notes'
        ].join('\n')
      )
    ).toEqual([])
    expect(findings('1. [ ] **A.** **Blocked:** Gilder · since 2026-12-32 · on `rumdl` 0.3.5')).toEqual([
      'a Blocked clause whose date names no real moment: "**Blocked:** Gilder · since 2026-12-32 · on `rumdl` 0.3.5"'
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
      'ending with its clause. **Blocked:** Gilder · since 2026-12-31 23:59 UTC · on the freeze'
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
    const root = mkdtempSync(join(tmpdir(), 'ki-folder-blocked-'))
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
