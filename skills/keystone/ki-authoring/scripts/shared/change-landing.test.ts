import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const standard = readFileSync(new URL('../../references/standard-formats-change.md', import.meta.url), 'utf8')

test('the change format deletes a landed step', () => {
  expect(standard).toContain('**Record once, when a step lands.**')
  expect(standard).toContain('One commit per landed step, or per completed batch of steps')
  expect(standard).toContain('deletes the step')
  expect(standard).not.toMatch(/\*\*(?:Landed|Released|Check):\*\*/)
})
