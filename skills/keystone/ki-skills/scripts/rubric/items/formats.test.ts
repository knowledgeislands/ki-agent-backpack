import { afterEach, expect, test } from 'bun:test'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import type { AuditOutcome, RubricItem } from '../../shared/rubric.ts'
import {
  inspectSkillFormatStandards,
  inspectSkillFormats,
  type SkillFormatsRubricContext
} from '../contexts/formats.ts'
import { parseFrontmatter } from '../contexts/frontmatter.ts'
import { createKiSkillsSession } from '../contexts/subjects.ts'
import { SKILL_FORMATS } from './formats.ts'

const T = '0.2.x'
const OLD = '0.1.x'
const standards = new Map([
  ['skill', T],
  ['mode', T],
  ['exemplars', T],
  ['rubric', T]
])
const roots: string[] = []
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true })
})

const item = (code: string) =>
  SKILL_FORMATS.items.find((candidate) => candidate.code === code) as RubricItem<SkillFormatsRubricContext>
const audit = (code: string, context: SkillFormatsRubricContext): readonly AuditOutcome[] => {
  const run = item(code).mechanical?.audit.run
  if (!run) throw new Error(`${code} has no mechanical audit`)
  return run(context) as readonly AuditOutcome[]
}

const skill = (skillMd: string, references: Record<string, string> = {}, current = standards) => {
  const root = tempDir('skill-formats-')
  roots.push(root)
  writeFileSync(join(root, 'SKILL.md'), skillMd)
  mkdirSync(join(root, 'references'))
  for (const [name, content] of Object.entries(references)) writeFileSync(join(root, 'references', name), content)
  return inspectSkillFormats(root, skillMd, parseFrontmatter(skillMd), true, current)
}

const typed = `---\nname: ki-example\nki-document-type: skill@${T}\nki-kind: process\ndescription: An example.\nargument-hint: 'help'\n---\n\n# Example\n`

test('the formats standards beside the rubric give each word its current version', () => {
  const found = inspectSkillFormatStandards()
  expect([...found.keys()].sort()).toEqual(['exemplars', 'mode', 'rubric', 'skill'])
  expect([...found.values()]).toEqual(['0.x.x', '0.x.x', '0.x.x', '0.x.x'])
})

test('a skill whose files all name their format at the current version passes', () => {
  const context = skill(typed, {
    'mode-audit.md': `---\nki-document-type: mode@${T}\n---\n\n# Mode AUDIT\n`,
    'exemplars.md': `---\nki-document-type: exemplars@${T}\n---\n\n# Exemplars\n`,
    'rubric.md': `---\nki-document-type: rubric@${T}\n---\n\n# Generated rubric\n`,
    'standard-example.md': '# Not a skill file\n'
  })
  expect(context.files.map((file) => file.path)).toEqual([
    'SKILL.md',
    'references/exemplars.md',
    'references/mode-audit.md',
    'references/rubric.md'
  ])
  for (const code of ['SKILL-FMT-1', 'SKILL-FMT-2', 'SKILL-FMT-3'])
    expect(audit(code, context).map((outcome) => outcome.status)).toEqual(['PASS'])
})

test('a missing, misplaced or wrong field warns', () => {
  const context = skill(`---\nname: ki-example\nki-kind: process\nki-document-type: mode@${T}\n---\n`, {
    'mode-audit.md': '# Mode AUDIT\n'
  })
  expect(audit('SKILL-FMT-1', context).map((outcome) => outcome.message)).toEqual([
    `SKILL.md names \`mode@${T}\`; its format is \`skill@<version>\`, to correct by hand`,
    'references/mode-audit.md has no `ki-document-type`; its format is `mode`',
    'SKILL.md: `ki-document-type` is not the field after `name`; move it there'
  ])
  expect(item('SKILL-FMT-1').mechanical?.level).toBe('WARN')
})

test('an older version is out of date', () => {
  const context = skill(typed.replace(T, OLD))
  expect(audit('SKILL-FMT-2', context).map((outcome) => outcome.message)).toEqual([
    `SKILL.md is out of date: follows skill@${OLD}, the format is now at ${T}`
  ])
})

test('a moving line, a time ref or a later line is judged by its fixed parts only', () => {
  expect(audit('SKILL-FMT-2', skill(typed.replace(T, '0.x.x'))).map((outcome) => outcome.status)).toEqual(['PASS'])
  expect(
    audit('SKILL-FMT-2', skill(typed.replace(T, '2026-11-01T00:00:00Z'))).map((outcome) => outcome.status)
  ).toEqual(['PASS'])
  expect(audit('SKILL-FMT-2', skill(typed.replace(T, '0.3.x'))).map((outcome) => outcome.message)).toEqual([
    `SKILL.md names skill@0.3.x, later than the format's current version, ${T}`
  ])
})

test('major, minor and patch rollover: the first differing fixed part decides', () => {
  const standing = (followed: string, current: string) => {
    const only = new Map([['skill', current]])
    const md = typed.replace(T, followed)
    return audit('SKILL-FMT-2', skill(md, {}, only)).map((outcome) =>
      outcome.status === 'PASS' ? 'PASS' : outcome.message
    )
  }
  expect(standing('0.9.x', '1.0.x')).toEqual([
    'SKILL.md is out of date: follows skill@0.9.x, the format is now at 1.0.x'
  ])
  expect(standing('1.0.x', '0.9.x')).toEqual([
    "SKILL.md names skill@1.0.x, later than the format's current version, 0.9.x"
  ])
  expect(standing('1.2.x', '1.3.x')).toEqual([
    'SKILL.md is out of date: follows skill@1.2.x, the format is now at 1.3.x'
  ])
  expect(standing('1.2.x', '1.10.x')).toEqual([
    'SKILL.md is out of date: follows skill@1.2.x, the format is now at 1.10.x'
  ])
  expect(standing('0.x.x', '0.9.x')).toEqual(['PASS'])
  expect(standing('0.x.x', '0.x.x')).toEqual(['PASS'])
})

test('the older bare KI fields and unknown fields warn, and the bare names are still read', () => {
  const context = skill(
    typed.replace('ki-kind: process\n', "ki-kind: process\nowns: []\ncontributes: ['.ki.toml']\nfoo: bar\n")
  )
  expect(audit('SKILL-FMT-3', context).map((outcome) => outcome.message)).toEqual([
    'SKILL.md: fields without the `ki-` prefix, read under their `ki-` names: owns, contributes; CONFORM renames each whose `ki-` form is absent',
    'SKILL.md: fields neither the specification, a runtime nor Knowledge Islands defines: foo; set each in the Knowledge Islands standard first, prefix it, or remove it'
  ])
})

test('a skill outside the ki-* set is not applicable', () => {
  const root = tempDir('skill-formats-')
  roots.push(root)
  const content = '---\nname: other\n---\n'
  writeFileSync(join(root, 'SKILL.md'), content)
  const context = inspectSkillFormats(root, content, parseFrontmatter(content), false, standards)
  expect(audit('SKILL-FMT-1', context).map((outcome) => outcome.status)).toEqual(['NOT_APPLICABLE'])
})

test('SKILL-FMT-1 conform inserts only missing fields, at the current version, and is idempotent', () => {
  const repository = tempDir('ki-skills-fmt-1-')
  roots.push(repository)
  const directory = join(repository, 'skills/ki-example')
  mkdirSync(join(directory, 'references'), { recursive: true })
  const files: Record<string, string> = {
    'SKILL.md': '---\nname: ki-example\nki-kind: process\ndescription: Use for fixture work.\n---\n\n# Example\n',
    'references/mode-audit.md': '# Mode AUDIT\n',
    'references/exemplars.md': '---\nki-revised: 2026-01-01\n---\n\n# Exemplars\n',
    'references/mode-other.md': '---\nki-document-type: exemplars@0.x.x\n---\n\n# Mode OTHER\n',
    'references/rubric.md': '# Rubric\n'
  }
  for (const [path, text] of Object.entries(files)) writeFileSync(join(directory, path), text)
  const fmt1 = item('SKILL-FMT-1')
  const session = (mode: 'audit' | 'conform') => {
    const created = createKiSkillsSession({
      mode,
      repository,
      userHome: tmpdir(),
      configuration: {},
      packageScriptClaims: []
    })
    const subject = created.subjects.find((candidate) => candidate.families.includes('SKILL-FMT'))
    return { created, context: SKILL_FORMATS.selectContext(subject?.context() ?? {}) }
  }
  const version = (word: string) => inspectSkillFormatStandards().get(word)

  const first = session('conform')
  expect(fmt1.mechanical?.remediation.class).toBe('automatic')
  fmt1.mechanical?.conform?.run(first.context)
  const writes = first.created.proposal().writes
  expect(
    Object.fromEntries(writes.map((write) => [write.path.replace('skills/ki-example/', ''), write.content]))
  ).toEqual({
    'SKILL.md': files['SKILL.md']?.replace(
      'name: ki-example\n',
      `name: ki-example\nki-document-type: skill@${version('skill')}\n`
    ),
    'references/mode-audit.md': `---\nki-document-type: mode@${version('mode')}\n---\n\n# Mode AUDIT\n`,
    'references/exemplars.md': `---\nki-document-type: exemplars@${version('exemplars')}\nki-revised: 2026-01-01\n---\n\n# Exemplars\n`
  })
  for (const write of writes) writeFileSync(join(repository, write.path), write.content)

  const second = session('conform')
  fmt1.mechanical?.conform?.run(second.context)
  expect(second.created.proposal()).toEqual({ writes: [] })
  expect(readFileSync(join(directory, 'references/mode-other.md'), 'utf8')).toBe(files['references/mode-other.md'])
  expect(audit('SKILL-FMT-1', session('audit').context).map((outcome) => outcome.message)).toEqual([
    'references/mode-other.md names `exemplars@0.x.x`; its format is `mode@<version>`, to correct by hand',
    'references/rubric.md has no `ki-document-type`; regenerate it with `ki dev skill rubric <skill> --write`'
  ])
})

test('SKILL-FMT-3 conform renames the older KI fields in place, keeps a present ki- form, and is idempotent', () => {
  const repository = tempDir('ki-skills-fmt-3-')
  roots.push(repository)
  const directory = join(repository, 'skills/ki-example')
  mkdirSync(directory, { recursive: true })
  const skillFile = join(directory, 'SKILL.md')
  const original =
    "---\nname: ki-example\nki-kind: process\nowns:\n  - a.md\ncontributes: ['.ki.toml']\nrequires: [x]\nki-requires: [y]\nfoo: bar\ndescription: Use for fixture work.\n---\n\n# Example\nowns: body text\n"
  writeFileSync(skillFile, original)
  const fmt3 = item('SKILL-FMT-3')
  const session = (mode: 'audit' | 'conform') => {
    const created = createKiSkillsSession({
      mode,
      repository,
      userHome: tmpdir(),
      configuration: {},
      packageScriptClaims: []
    })
    const subject = created.subjects.find((candidate) => candidate.families.includes('SKILL-FMT'))
    return { created, context: SKILL_FORMATS.selectContext(subject?.context() ?? {}) }
  }
  const first = session('conform')
  expect(fmt3.mechanical?.remediation.class).toBe('automatic')
  fmt3.mechanical?.conform?.run(first.context)
  const [write, ...rest] = first.created.proposal().writes
  expect(rest).toEqual([])
  expect(write?.content).toBe(original.replace('owns:\n', 'ki-owns:\n').replace('contributes:', 'ki-contributes:'))
  writeFileSync(skillFile, write?.content ?? '')
  const second = session('conform')
  fmt3.mechanical?.conform?.run(second.context)
  expect(second.created.proposal()).toEqual({ writes: [] })
  expect(audit('SKILL-FMT-3', session('audit').context).map((outcome) => outcome.status)).toEqual([
    'VIOLATION',
    'VIOLATION'
  ])
})
