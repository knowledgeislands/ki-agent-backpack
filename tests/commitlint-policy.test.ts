import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { DECISION_TAG } from '../skills/keystone/ki-authoring/scripts/rubric/contexts/provenance.ts'
import {
  COMMITLINT_CONFIGURATION,
  DECISION_TAG_SOURCE
} from '../skills/repository/ki-engineering/scripts/rubric/contexts/git-hooks.ts'

const root = join(import.meta.dir, '..')

/**
 * Writes each `\uXXXX` escape of a non-ASCII character as the character itself and leaves every other escape as
 * written, so two sources compare by what they match: Bun 1.4 renders `RegExp.prototype.source` with non-ASCII
 * characters escaped and Bun 1.5 renders them literally. ASCII escapes stay, since `\u005B` and `[` differ in meaning.
 */
const literalNonAscii = (source: string): string =>
  source.replace(/\\(u[0-9A-Fa-f]{4}|[^])/g, (escape, body: string) => {
    const code = body.length === 5 ? Number.parseInt(body.slice(1), 16) : 0
    return code > 0x7f ? String.fromCharCode(code) : escape
  })

test('the canonical commit policy carries ki-authoring’s decision-tag pattern unchanged', () => {
  expect(literalNonAscii(DECISION_TAG_SOURCE)).toBe(literalNonAscii(DECISION_TAG.source))
  // The written policy's literal carries no flags, so a flag on ki-authoring's pattern is drift too.
  expect(DECISION_TAG.flags).toBe('')
})

test('the canonical decision-tag pattern is ASCII, so the written commit policy is too', () => {
  expect(DECISION_TAG_SOURCE).toMatch(/^[\x20-\x7e]*$/)
})

test('the backpack’s own commit policy is the canonical text', () => {
  expect(readFileSync(join(root, 'commitlint.config.ts'), 'utf8')).toBe(COMMITLINT_CONFIGURATION)
})

test('the canonical policy refuses a subject carrying a decision tag with its option letter', async () => {
  const config = (await import(join(root, 'commitlint.config.ts'))).default as {
    plugins: { rules: Record<string, (parsed: { subject?: string | null }) => [boolean, string]> }[]
  }
  const rule = config.plugins[0]?.rules['subject-no-decision-tag']
  if (!rule) throw new Error('subject-no-decision-tag is missing')
  expect(rule({ subject: 'approve every theme (NOTEWORTHY-SIGNOFF a)' })[0]).toBe(false)
  expect(rule({ subject: 'go faster, FASTER a' })[0]).toBe(false)
  expect(rule({ subject: 'apply the NOTEWORTHY-SIGNOFF answer' })[0]).toBe(true)
  expect(rule({ subject: null })[0]).toBe(true)
})
