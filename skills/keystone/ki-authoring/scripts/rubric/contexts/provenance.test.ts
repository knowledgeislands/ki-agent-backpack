import { describe, expect, test } from 'bun:test'
import { mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import { PROVENANCE } from '../items/provenance.ts'
import { createAuthoringSession } from './authoring.ts'
import { provenanceTagHits } from './provenance.ts'

const hits = (path: string, content: string) => provenanceTagHits(path, content).map((hit) => hit.line)

describe('PROV-tags provenance in rule text', () => {
  test('finds a decision id with its letter, in brackets, bold or bare', () => {
    expect(hits('AGENTS.md', '# A\n\nKeep it small (NAME-STAYS a).\n')).toEqual([3])
    expect(hits('AGENTS.md', '# A\n\n**9 December 2026, SHARED-CONTRACTS a:** keep it.\n')).toEqual([3])
    expect(hits('AGENTS.md', '# A\n\n(LIFE-ADMIN a, Robin, 7 December 2026, relayed by Quill)\n')).toEqual([3])
    expect(hits('AGENTS.md', '# A\n\nA rule that holds (ITEMS-NONE a); and GD12-AUTO b, too.\n')).toEqual([3])
  })

  test('finds a name with a full date in brackets', () => {
    expect(hits('AGENTS.md', '# A\n\nKeep it (Robin, 13 November 2026): small.\n')).toEqual([3])
  })

  test('spares plain ids, links, prose and ordinary dates', () => {
    const text = [
      '# A',
      '',
      'See [ADR-PERSONAL-DOTFILES-003](decisions/ADR-PERSONAL-DOTFILES-003-x.md) and KI-HARNESS-GOV-235.',
      'Take a look at UTF-8 a character set, or HK-003 a signal review.',
      'Released on 3 December 2026 and checked in Q4-2026.',
      'The rubric item COLL-3 and the code GEN-1 stand.'
    ].join('\n')
    expect(hits('AGENTS.md', text)).toEqual([])
  })

  test('does not read fenced blocks or front matter', () => {
    expect(hits('AGENTS.md', '---\nkey: ROW-ONE a\n---\n\n# A\n\n```text\nWINDOW-BUILD a (high): go\n```\n')).toEqual(
      []
    )
  })

  test('does not read decision records, closed records or archived folders', () => {
    const tag = '# A\n\nKeep it (NAME-STAYS a).\n'
    expect(hits('skills/x/references/decisions/ADR-X-001-name.md', tag)).toEqual([])
    expect(hits('skills/x/references/XDR-X-001-name.md', tag)).toEqual([])
    expect(hits('skills/x/references/archive/old.md', tag)).toEqual([])
    expect(hits('AGENTS.md', `---\nki-decision-type: architecture\n---\n${tag}`)).toEqual([])
    expect(hits('AGENTS.md', `---\nki-status: cancelled\n---\n${tag}`)).toEqual([])
    expect(hits('AGENTS.md', `---\nki-status: done\n---\n${tag}`)).toEqual([])
    expect(hits('AGENTS.md', `---\nki-status: triage\n---\n${tag}`)).toEqual([6])
  })

  test('reads a change document everywhere but its decision list', () => {
    const text = [
      '---',
      'ki-document-type: change@2026-12-01T00:00:00Z',
      '---',
      '',
      '# Change',
      '',
      'Rule text (NAME-STAYS a).',
      '',
      '## Decisions',
      '',
      '- NAME-STAYS a, 7 December 2026: keep it.',
      '',
      '### Sub-decision',
      '',
      '- ITEMS-NONE b (Robin, 8 December 2026): never.',
      '',
      '## Planning',
      '',
      'More text (NAME-STAYS a).'
    ].join('\n')
    expect(hits('AGENTS.md', text)).toEqual([7, 19])
  })

  test('reads rule and guidance documents only', () => {
    const tag = '# A\n\nKeep it (NAME-STAYS a).\n'
    for (const path of [
      'AGENTS.md',
      'sub/CLAUDE.md',
      'souls/SOUL.md',
      'skills/x/SKILL.md',
      'skills/x/references/guide.md',
      'docs/standard-thing.md',
      'skills/x/references/standard-thing.md'
    ])
      expect(hits(path, tag)).toEqual([3])
    const change = `---\nki-document-type: change@2026-12-01T00:00:00Z\n---\n\n# Change\n\nRule text (NAME-STAYS a).\n`
    expect(hits('work/x/01-a.change.md', change)).toEqual([])
    for (const path of [
      'CHANGELOG.md',
      'README.md',
      'meetings/2026-12-01.md',
      'ROADMAP.md',
      'roadmap/item.md',
      'inbox/note.md',
      'apps/site/docs/page.md',
      'docs/guide.md',
      'references/guide.md',
      'BOTS.md',
      'bots/example.md',
      'bindings/runs.md'
    ])
      expect(hits(path, tag)).toEqual([])
  })

  test('reads the store pages only in a Cairn store', () => {
    const tag = '# A\n\nKeep it (NAME-STAYS a).\n'
    const store = (path: string) => provenanceTagHits(path, tag, true).map((hit) => hit.line)
    for (const path of ['BOTS.md', 'BINDINGS.md', 'STORE.md', 'bots/example.md', 'bindings/runs.md'])
      expect(store(path)).toEqual([3])
    for (const path of ['docs/BOTS.md', 'bots/x/notes.md', 'bindings/x/notes.md', 'record/x.md', 'README.md'])
      expect(store(path)).toEqual([])
  })

  test('the audit fails a tag in a rule document and passes a clean or exempt repository', () => {
    const repository = tempDir('ki-authoring-prov-')
    mkdirSync(join(repository, 'skills/x/references/decisions'), { recursive: true })
    writeFileSync(join(repository, 'AGENTS.md'), '# Agents\n\nKeep it small (NAME-STAYS a).\n')
    writeFileSync(join(repository, 'CHANGELOG.md'), '# Changelog\n\nKept (NAME-STAYS a).\n')
    writeFileSync(
      join(repository, 'skills/x/references/decisions/ADR-X-001-name.md'),
      '# ADR\n\nKept (NAME-STAYS a).\n'
    )
    const run = (): ReturnType<NonNullable<(typeof PROVENANCE.items)[0]['mechanical']>['audit']['run']> => {
      const session = createAuthoringSession(
        { mode: 'audit', repository, userHome: tmpdir(), configuration: {} },
        () => ({
          clean: true
        })
      )
      const subject = session.subjects.find((candidate) => candidate.families.includes('PROV'))
      const [item] = PROVENANCE.items
      return item?.mechanical?.audit.run(PROVENANCE.selectContext(subject?.context() as never)) as never
    }
    expect(run()).toEqual([
      {
        status: 'VIOLATION',
        message: 'line 3: provenance tag in rule text — Keep it small (NAME-STAYS a).',
        subject: 'AGENTS.md'
      }
    ])
    writeFileSync(join(repository, 'AGENTS.md'), '# Agents\n\nKeep it small.\n')
    expect(run()).toEqual([{ status: 'PASS', message: 'no rule or guidance document carries a provenance tag' }])
    expect(PROVENANCE.items[0]?.mechanical?.level).toBe('FAIL')
  })
})
