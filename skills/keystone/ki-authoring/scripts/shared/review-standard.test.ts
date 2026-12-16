import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const standard = readFileSync(new URL('../../references/standard-review.md', import.meta.url), 'utf8')

test('the review standard names the four faults that hold a change back', () => {
  for (const fault of [
    'it loses or corrupts data',
    'it gets legal text or figures wrong',
    'it breaks an install or a running app',
    'it exposes something private'
  ])
    expect(standard).toContain(fault)
  expect(standard).toContain('A change lands on its first review.')
})

test('the review standard makes screenshot evidence light mode by default', () => {
  expect(standard).toContain('Screenshot evidence is light mode, at the width the change is for.')
  expect(standard).toContain('only when the change touches colours, theme or layout')
  expect(standard).toContain('One spot check of dark mode across the apps is made each week.')
})

test('the review standard gives each change one named reviewer and one pass', () => {
  expect(standard).toContain('**One named reviewer, one pass.**')
  expect(standard).toContain('names one reviewer, who makes one pass over the source')
  expect(standard).toContain('only for a named legal, privacy, data-integrity or installer concern')
  expect(standard).toContain('exceptions to the one pass and do not widen it')
})
