import { expect, test } from 'bun:test'
import { tmpdir } from 'node:os'
import definition from './index.ts'

test('the catalogue exposes the ordered Design criteria', () => {
  expect(definition.contract).toBe(1)
  expect(definition.name).toBe('ki-design')
  expect(definition.families.map((family) => family.code)).toEqual(['RUBRIC', 'DESIGN'])
  expect(definition.families.flatMap((family) => family.items.map((item) => item.code))).toEqual([
    'RUBRIC-1',
    'DESIGN-1',
    'DESIGN-2',
    'DESIGN-3',
    'DESIGN-4',
    'DESIGN-5',
    'DESIGN-6',
    'DESIGN-7',
    'DESIGN-8',
    'DESIGN-9',
    'DESIGN-10',
    'DESIGN-11'
  ])
})

test('the catalogue and family modules keep their public surfaces narrow', async () => {
  expect(Object.keys(await import('./index.ts'))).toEqual(['default'])
  expect(Object.keys(await import('./design.ts'))).toEqual(['DESIGN'])
  expect(Object.keys(await import('./catalogue.ts'))).toEqual(['CATALOGUE_ITEMS'])
})

test('the shaping criteria are judgment, and the design-folder criteria are mechanical', async () => {
  const session = await definition.createSession({
    mode: 'audit',
    repository: tmpdir(),
    userHome: tmpdir(),
    configuration: {},
    packageScriptClaims: []
  })
  expect(session.subjects.map((subject) => subject.families)).toEqual([['RUBRIC'], ['DESIGN']])
  const family = definition.families.find((candidate) => candidate.code === 'DESIGN')
  const shape = (family?.items ?? []).map((item) => [
    item.code,
    'mechanical' in item && item.mechanical !== undefined,
    item.judgment !== undefined
  ])
  expect(shape).toEqual([
    ['DESIGN-1', false, true],
    ['DESIGN-2', false, true],
    ['DESIGN-3', false, true],
    ['DESIGN-4', false, true],
    ['DESIGN-5', false, true],
    ['DESIGN-6', false, true],
    ['DESIGN-7', true, false],
    ['DESIGN-8', true, false],
    ['DESIGN-9', true, false],
    ['DESIGN-10', true, true],
    ['DESIGN-11', true, true]
  ])
})
