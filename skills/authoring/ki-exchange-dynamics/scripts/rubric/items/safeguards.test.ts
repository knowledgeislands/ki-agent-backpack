import { expect, test } from 'bun:test'
import { SAFE } from './safeguards.ts'

const safe3 = SAFE.items.find(({ code }) => code === 'SAFE-3')

test('SAFE-3 takes employment and other sensitive exchanges, not legal alone, to the stronger tier', () => {
  if (!safe3) throw new Error('Missing SAFE-3')
  expect(safe3.description).toContain('An employment or otherwise sensitive exchange')
  expect(safe3.description).toContain('being legal alone does not trigger the tier')
  expect(safe3.description).not.toContain('A legal, employment')
})

test('SAFE-3 keeps the no-sharing clause as publishing care for sensitive and legal analyses', () => {
  if (!safe3) throw new Error('Missing SAFE-3')
  expect(safe3.description).toContain('a sensitive or legal analysis is never shared without the owner’s word')
})
