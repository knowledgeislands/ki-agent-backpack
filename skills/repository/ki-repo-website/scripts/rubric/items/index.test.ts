import { expect, test } from 'bun:test'
import catalogue from './index.ts'

test('publishes the website rubric as one session over the core and both implementations', () => {
  expect(catalogue.name).toBe('ki-repo-website')
  expect(catalogue.packageScripts).toEqual(['ki:site:build', 'ki:site:clean', 'ki:site:dev'])
  expect(catalogue.families.map((family) => family.code)).toEqual(['RUBRIC', 'SITE', 'WEB', 'APP'])
  expect(catalogue.families[1]?.items.map((item) => item.code)).toEqual(
    Array.from({ length: 8 }, (_, index) => `SITE-${index + 1}`)
  )
  expect(catalogue.families[3]?.items.map((item) => item.code)).toEqual(
    Array.from({ length: 11 }, (_, index) => `APP-${index + 1}`)
  )
})
