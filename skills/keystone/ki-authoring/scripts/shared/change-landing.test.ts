import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const standard = readFileSync(new URL('../../references/standard-formats-change.md', import.meta.url), 'utf8')

test('the change format records a landed step once', () => {
  expect(standard).toContain('**Record once, when a step lands.**')
  expect(standard).toContain('One commit per landed step, or per completed batch of steps')
  expect(standard).toContain('holds the result, its evidence and the commit id')
  expect(standard).toContain('one line on that step in the next landing commit, not a commit of its own')
  expect(standard).toContain('the deployment declares that its record keeps every event')
})
