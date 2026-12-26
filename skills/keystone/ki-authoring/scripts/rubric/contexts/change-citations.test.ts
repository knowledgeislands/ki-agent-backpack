import { expect, test } from 'bun:test'
import { changeCitationHits, changeCitationInScope, citesChangeDocument } from './change-citations.ts'

test('a link, a store address or a numbered name of a change document is a citation', () => {
  expect(citesChangeDocument('See [Rooms (50)](../cairn.summit/50-rooms.change.md#46-decided).')).toBe(true)
  expect(citesChangeDocument('Waits on [the site](20-site.change.md).')).toBe(true)
  expect(citesChangeDocument('At https://github.com/o/ki-cairn-store/blob/abc/work/x/x.y/12-names.change.md')).toBe(
    true
  )
  expect(citesChangeDocument('The file work/cairn/cairn.apex/20-learnings.change.md holds it.')).toBe(true)
  expect(citesChangeDocument('[c01]: https://github.com/o/s/blob/abc/work/c/c.s/01-forge.change.md')).toBe(true)
  expect(citesChangeDocument('[site]: 10-a.change.md')).toBe(true)
  expect(citesChangeDocument("under ki.apex change 70's tolerance window")).toBe(true)
  expect(citesChangeDocument("as the Cairn apex's change 16 sorts it")).toBe(true)
  expect(citesChangeDocument('origin: Cairn summit change 22 (12 November 2026)')).toBe(true)
  expect(citesChangeDocument("ki.summit's change Skills learning (23), step 1")).toBe(true)
})

test('a file-name pattern shown as code, a placeholder and the wrong form quoted are not citations', () => {
  expect(citesChangeDocument('a draft such as `20-site-layout.layout.md` beside `20-site-layout.change.md`')).toBe(
    false
  )
  expect(citesChangeDocument('as `[Case website](70-case-website.change.md)`')).toBe(false)
  expect(citesChangeDocument('Each is `NN-<slug>.change.md`.')).toBe(false)
  expect(
    citesChangeDocument('shown as `https://github.com/o/ki-cairn-store/blob/main/work/c/c.a/20-x.change.md`')
  ).toBe(false)
  expect(citesChangeDocument('shown as `work/cairn/cairn.apex/20-learnings.change.md`')).toBe(false)
  expect(citesChangeDocument('never "change 70" or "70" alone')).toBe(false)
  expect(citesChangeDocument('A change document uses the suffix pattern, `[<name>.]change.md`.')).toBe(false)
})

test('only authored Markdown outside work packages and test fixtures is read, fenced blocks excepted', () => {
  expect(changeCitationInScope('skills/a/references/standard.md')).toBe(true)
  expect(changeCitationInScope('docs/roadmap/items/X-1.md')).toBe(true)
  expect(changeCitationInScope('work/ki/ki.apex/_index.md')).toBe(false)
  expect(changeCitationInScope('meetings/ki.apex/2026-12-01-x/_index.md')).toBe(false)
  expect(changeCitationInScope('skills/a/scripts/fixtures/sample.md')).toBe(false)
  expect(changeCitationInScope('skills/a/scripts/x.ts')).toBe(false)
  const content =
    '# T\n\n```markdown\n[Learnings](20-learnings.change.md)\n```\n\n[Learnings](20-learnings.change.md)\n'
  expect(changeCitationHits('docs/a.md', content).map((hit) => hit.line)).toEqual([7])
})
