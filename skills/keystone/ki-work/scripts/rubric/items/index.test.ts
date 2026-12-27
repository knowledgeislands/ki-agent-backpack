import { expect, test } from 'bun:test'
import catalogue from './index.ts'

test('the ki-work catalogue carries the housekeeping family with v1 diagnostic remediation', () => {
  expect(catalogue.contract).toBe(1)
  expect(catalogue.families.map((family) => family.code)).toEqual(['SELECT', 'LINEAR', 'PROJ', 'HOUSE'])
  const house = catalogue.families.find((family) => family.code === 'HOUSE')
  const item = house?.items[0] as {
    mechanical?: { remediation?: { class?: string; guidance?: string } }
  }
  expect(item.mechanical?.remediation?.class).toBe('diagnostic')
  expect(item.mechanical?.remediation?.guidance).not.toBe('')
})
