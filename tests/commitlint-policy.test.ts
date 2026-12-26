import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { DECISION_TAG } from '../skills/keystone/ki-authoring/scripts/rubric/contexts/provenance.ts'
import {
  COMMITLINT_CONFIGURATION,
  DECISION_TAG_SOURCE
} from '../skills/repository/ki-engineering/scripts/rubric/contexts/git-hooks.ts'

const root = join(import.meta.dir, '..')

test('the canonical commit policy carries ki-authoring’s decision-tag pattern unchanged', () => {
  expect(DECISION_TAG_SOURCE).toBe(DECISION_TAG.source)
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
