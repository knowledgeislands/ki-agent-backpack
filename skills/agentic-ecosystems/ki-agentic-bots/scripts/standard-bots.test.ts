import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

// The re-anchor tiers of the bot standard: light reading for a wake that only reads or replies, the full re-anchor
// for a wake that writes or acts, and the full re-anchor always for an owner chat. The tiers are stated in 4.2 and
// 4.3 and must agree, so no kind-of-wake line may name a tier the rule does not allow. This is the focused check
// for ki-agentic-bots, which ships no rubric catalogue.

const standard = readFileSync(resolve(import.meta.dir, '..', 'references', 'standard-bots.md'), 'utf8')
const section = (from: string, to: string): string => {
  const start = standard.indexOf(from)
  const end = standard.indexOf(to, start + from.length)
  expect(start).toBeGreaterThan(-1)
  expect(end).toBeGreaterThan(start)
  return standard.slice(start, end)
}
const bootstrap = section('### 4.2 The bootstrap on every wake', '### 4.3 By kind of wake')
const wakes = section('### 4.3 By kind of wake', '[Back to contents]')
const bullet = (label: string): string => {
  const line = wakes.split('\n').find((l) => l.startsWith(`- **${label}`))
  expect(line).toBeDefined()
  return line as string
}

test('4.2 names the three tiers and what picks them', () => {
  expect(bootstrap).toMatch(/only reads or replies takes light reading/)
  expect(bootstrap).toMatch(/writes to the store or acts takes the full re-anchor/)
  expect(bootstrap).toMatch(/chat with the owner always takes the full re-anchor/)
  expect(bootstrap).toMatch(/follows what the wake will do, not how it arrived/)
})

test('4.2 leaves the light subset and host bindings to the local bootstrap file', () => {
  expect(bootstrap).toMatch(/bootstrap file declares which of its sections are that subset and the host bindings/)
  expect(bootstrap).toMatch(/steps up to the full re-anchor before it does/)
})

test('4.3 states the tier rule and each kind of wake agrees with it', () => {
  expect(bullet('The tier follows the wake')).toMatch(/light reading.*full re-anchor.*always the full re-anchor/s)
  expect(bullet('A chat that opens with mail')).toMatch(/Light reading if .*full re-anchor if .*write/s)
  expect(bullet('A scheduled or event run')).toMatch(/Light reading, stepping up to the full re-anchor only if/)
})

test('no wake line still carries the superseded tiers', () => {
  expect(standard).not.toMatch(/read-only re-anchor/i)
  expect(bullet('A chat that opens with mail')).not.toMatch(
    /^- \*\*A chat that opens with mail\.\*\* The full re-anchor/
  )
})

test('the owner-opening condition, reports and marks are kept', () => {
  expect(wakes).toMatch(/Until the owner explicitly opens or resumes coordination of a package in that chat/)
  expect(bullet('A chat that opens with mail')).toMatch(/no Bootstrap report and no mark/)
  expect(bullet('A scheduled or event run')).toMatch(/no Bootstrap report and no mark/)
  expect(bullet('A scheduled or event run')).toMatch(/ends quietly/)
})
