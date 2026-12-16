import { describe, expect, test } from 'bun:test'
import { mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import { createKiSkillsSession } from '../contexts/subjects.ts'
import { REFERENCES } from './references.ts'

const REF_2 = REFERENCES.items.find((item) => item.code === 'REF-2')

const outcomesFor = (files: Record<string, string>): Record<string, string> => {
  const repository = tempDir('ki-skills-ref-2-')
  const skill = join(repository, 'skills/group/ki-example')
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(skill, path, '..'), { recursive: true })
    writeFileSync(join(skill, path), text)
  }
  const session = createKiSkillsSession({
    mode: 'audit',
    repository,
    userHome: tmpdir(),
    configuration: {},
    packageScriptClaims: []
  })
  const statuses: Record<string, string> = {}
  for (const subject of session.subjects.filter((candidate) => candidate.families.includes('REF'))) {
    const [outcome] = REF_2?.mechanical?.audit.run(REFERENCES.selectContext(subject.context())) ?? []
    statuses[(subject.subject ?? '').replace('skills/group/ki-example/', '')] = outcome?.status ?? 'none'
  }
  return statuses
}

const SKILL = (body: string): string => `---\nname: ki-example\ndescription: Use for fixture work.\n---\n\n${body}\n`

describe('REF-2 orphan references', () => {
  test('is a hybrid FAIL item with no verdict', () => {
    expect(REF_2?.mechanical?.level).toBe('FAIL')
    expect(REF_2?.judgment).toBeDefined()
    expect(REF_2 && 'verdict' in REF_2).toBe(false)
  })

  test('passes references reached directly, transitively and by reference definition', () => {
    expect(
      outcomesFor({
        'SKILL.md': SKILL(
          'Read [the standard](references/standard.md#41-scope) first.\n\n[modes]: references/mode-a.md'
        ),
        'references/standard.md': 'See [sources](sources.md).\n',
        'references/sources.md': 'Sources.\n',
        'references/mode-a.md': 'Mode A.\n'
      })
    ).toEqual({ 'references/standard.md': 'PASS', 'references/sources.md': 'PASS', 'references/mode-a.md': 'PASS' })
  })

  test('fails an orphan, including one named only in code or reached only from another orphan', () => {
    expect(
      outcomesFor({
        'SKILL.md': SKILL('Read [the standard](references/standard.md).\n\n```md\n[x](references/coded.md)\n```'),
        'references/standard.md': 'Standard.\n',
        'references/coded.md': 'Coded.\n',
        'references/orphan.md': 'See [the hidden one](hidden.md).\n',
        'references/hidden.md': 'Hidden.\n'
      })
    ).toEqual({
      'references/standard.md': 'PASS',
      'references/coded.md': 'VIOLATION',
      'references/orphan.md': 'VIOLATION',
      'references/hidden.md': 'VIOLATION'
    })
  })

  test('does not apply outside the references folder', () => {
    expect(
      outcomesFor({
        'SKILL.md': SKILL('Body.'),
        'knowledge/card.md': 'Card.\n',
        'references/nested/deep.md': 'Deep.\n'
      })
    ).toEqual({ 'knowledge/card.md': 'NOT_APPLICABLE', 'references/nested/deep.md': 'NOT_APPLICABLE' })
  })
})
