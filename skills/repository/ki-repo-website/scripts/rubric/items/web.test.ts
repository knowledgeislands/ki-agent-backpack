import { expect, test } from 'bun:test'
import { readdirSync } from 'node:fs'
import type { RubricItem } from '../../shared/rubric.ts'
import catalogue from './index.ts'

const items = catalogue.families
  .filter((family) => family.code === 'WEB')
  .flatMap((family) => family.items as readonly RubricItem<unknown>[])
const familyModules = readdirSync(import.meta.dir)
  .filter((file) => file.endsWith('.ts') && file !== 'index.ts' && !file.endsWith('.test.ts'))
  .sort()

test('the structured catalogue preserves the complete content rule surface', () => {
  expect(catalogue.contract).toBe(1)
  expect(catalogue.name).toBe('ki-repo-website')
  expect(catalogue.createSession).toBeFunction()
  expect(catalogue.families.map((family) => family.code)).toEqual(['RUBRIC', 'SITE', 'WEB', 'APP'])
  expect(items.map((item) => item.code)).toEqual(
    Array.from({ length: 44 }, (_, index) => `WEB-${index + 1}`).filter((code) => code !== 'WEB-7')
  )
  expect(new Set(items.map((item) => item.code)).size).toBe(items.length)
  expect(items.filter((item) => item.judgment).every((item) => Boolean(item.judgment?.prompt.trim()))).toBe(true)
  expect(items.filter((item) => item.mechanical).every((item) => Boolean(item.mechanical?.remediation))).toBe(true)
  expect(
    items
      .filter((item) => item.judgment)
      .every(
        (item) =>
          Boolean(item.judgment?.scope.trim()) &&
          item.judgment?.outcomes.length &&
          Boolean(item.judgment?.guidance.trim())
      )
  ).toBe(true)
  expect(items.every((item) => item.sources?.includes('standard-eleventy-site.md'))).toBe(true)
})

test('the content family module exports one complete family', async () => {
  expect(familyModules).toEqual(['app.ts', 'publication.ts', 'site.ts', 'web.ts'])
  const module = (await import('./web.ts')) as Record<string, unknown>
  expect(Object.keys(module)).toEqual(['WEB'])
  const family = module.WEB as { code?: unknown; items?: unknown }
  expect(family.code).toBe('WEB')
  expect(Array.isArray(family.items)).toBe(true)
})

test('the session exposes one stable repository subject for the WEB family', () => {
  const session = catalogue.createSession({
    mode: 'audit',
    repository: import.meta.dir,
    userHome: import.meta.dir,
    configuration: {}
  })
  expect(session.subjects.map((subject) => subject.families)).toEqual([['RUBRIC'], ['SITE'], ['WEB'], ['APP']])
  expect(session.subjects[2]?.context()).toBe(session.subjects[2]?.context())
  expect(session.proposal()).toEqual({ writes: [] })
})
