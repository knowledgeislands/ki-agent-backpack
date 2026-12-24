import { expect, test } from 'bun:test'
import { currentRig, type ServerEntry, targeted } from './binding.ts'

const stdio = (name: string, rigs?: readonly string[]): ServerEntry => ({
  name,
  clients: ['mcporter', 'chatgpt-codex'],
  command: 'node',
  args: [],
  env: {},
  ...(rigs ? { rigs } : {})
})

test('currentRig is the host name up to the first dot', () => {
  expect(currentRig('alpha')).toBe('alpha')
  expect(currentRig('alpha.local')).toBe('alpha')
  expect(currentRig('beta.example.invalid')).toBe('beta')
  expect(currentRig()).toMatch(/^[^.]+$/)
})

test('currentRig fails rather than guessing when the host name is empty', () => {
  expect(() => currentRig('')).toThrow('cannot tell which rig')
  expect(() => currentRig('.local')).toThrow('cannot tell which rig')
})

test('targeted selects by client and by rig, an entry without rigs belonging on every rig', () => {
  const entries = [stdio('everywhere'), stdio('alpha-only', ['alpha']), stdio('both', ['alpha', 'beta'])]
  expect(targeted(entries, 'mcporter', 'alpha').map(({ name }) => name)).toEqual(['everywhere', 'alpha-only', 'both'])
  expect(targeted(entries, 'mcporter', 'beta').map(({ name }) => name)).toEqual(['everywhere', 'both'])
  expect(targeted(entries, 'claude-code', 'alpha')).toEqual([])
})
