import { expect, test } from 'bun:test'
import { createAcquisitionSession } from '../contexts/acquisition.ts'
import { RUBRIC } from './publication.ts'

test('the session supplies one subject for each provider family and one focused publication subject', () => {
  const publication = {
    target: 'references/rubric.md',
    rendered: '',
    state: 'stale' as const,
    propose: () => undefined
  }
  const session = createAcquisitionSession({
    mode: 'audit',
    repository: process.cwd(),
    userHome: process.cwd(),
    configuration: {},
    packageScriptClaims: [],
    publication
  })
  const only = (family: string) =>
    session.subjects.filter(({ families }) => families.length === 1 && families[0] === family)

  expect(only('GRANOLA')).toHaveLength(1)
  expect(only('CHATGPT')).toHaveLength(1)
  expect(only('RUBRIC')).toHaveLength(1)
  expect(only('RUBRIC')[0]?.context().rubric.publication).toBe(publication)
  expect(RUBRIC.items[0]?.code).toBe('RUBRIC-1')
})
