import { expect, test } from 'bun:test'
import type { RubricItem } from '../../shared/rubric.ts'
import catalogue from './index.ts'

const items = catalogue.families.flatMap((family) => family.items as readonly RubricItem<unknown>[])

test("the family lead owns portable criteria and each runtime reference's source criteria", () => {
  expect(catalogue.name).toBe('ki-subagents')
  expect(items.map((item) => item.code)).toEqual([
    'PORTABLE-1',
    'PORTABLE-2',
    'PORTABLE-3',
    'HOST-1',
    'REGISTER-1',
    'CLAUDE-1',
    'CLAUDE-2',
    'CLAUDE-3',
    'CLAUDE-4',
    'CLAUDE-5',
    'CODEX-1',
    'CODEX-2',
    'CODEX-3',
    'CODEX-4',
    'RUBRIC-1'
  ])
  const portable = ['PORTABLE-1', 'PORTABLE-2', 'PORTABLE-3', 'HOST-1']
  expect(items.filter((item) => portable.includes(item.code)).every((item) => !item.mechanical)).toBe(true)
})
