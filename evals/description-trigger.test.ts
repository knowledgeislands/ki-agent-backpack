/**
 * Lexical trigger check for the SKILL.md descriptions the bots load on every wake (SKILL-TEXT a, change 86).
 *
 * The cases live in `description-trigger.toml` and the scoring in `ki-skills`' COLL-3 engine
 * (`skills/keystone/ki-skills/scripts/rubric/contexts/description-trigger.ts`), so `ki repo audit` runs the same
 * check. It is not a model-based trigger eval: a pass is necessary evidence, not proof, of correct triggering.
 * `ki:harness:eval` (evals/harness.ts) is the model-based behavioural eval.
 *
 * `bun test evals/description-trigger.test.ts` asserts; `DESC_TRIGGER_REPORT=1` also prints every prompt's rank.
 */
import { describe, expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import {
  parseTriggerCases,
  rank,
  TRIGGER_CASES_PATH,
  triggerResults
} from '../skills/keystone/ki-skills/scripts/rubric/contexts/description-trigger.ts'

const ROOT = dirname(import.meta.dir)
const SKILLS_ROOT = process.env.DESC_SKILLS_ROOT ?? join(ROOT, 'skills')

function loadDescriptions(root: string): Map<string, string> {
  const out = new Map<string, string>()
  for (const group of readdirSync(root, { withFileTypes: true }).filter((e) => e.isDirectory())) {
    for (const skill of readdirSync(join(root, group.name), { withFileTypes: true }).filter((e) => e.isDirectory())) {
      let text: string
      try {
        text = readFileSync(join(root, group.name, skill.name, 'SKILL.md'), 'utf8')
      } catch {
        continue
      }
      const front = text.split('\n---')[0]?.replace(/^---\n/, '') ?? ''
      const parsed = Bun.YAML.parse(front) as { description?: unknown }
      out.set(skill.name, `${skill.name} ${String(parsed.description ?? '')}`)
    }
  }
  return out
}

const cases = parseTriggerCases(readFileSync(join(ROOT, TRIGGER_CASES_PATH), 'utf8'))
const docs = loadDescriptions(SKILLS_ROOT)
const report = process.env.DESC_TRIGGER_REPORT === '1'

describe('description trigger check (lexical)', () => {
  for (const skill of Object.keys(cases))
    test(`${skill} is in the catalogue`, () => {
      expect(docs.has(skill)).toBe(true)
    })
  for (const result of triggerResults(cases, docs)) {
    if (result.kind === 'yes') {
      if (report) console.log(`YES\t${result.skill}\t${result.position}\t${result.prompt}`)
      test(`${result.skill} ranks top three for: ${result.prompt}`, () => {
        if (!report) expect(result.ok).toBe(true)
      })
    } else {
      if (report) console.log(`NO\t${result.skill}\t${result.position}\t${result.first}\t${result.prompt}`)
      test(`${result.skill} does not rank first for: ${result.prompt}`, () => {
        if (!report && !result.knownLexicalMiss) expect(result.ok).toBe(true)
      })
    }
  }
})

test('the ranking weighs rare shared terms above common ones', () => {
  const ranked = rank('format the toml file', new Map([
    ['a', 'a format guide for markdown files'],
    ['b', 'b toml file formatting'],
    ['c', 'c file']
  ]))
  expect(ranked[0]).toBe('b')
})
