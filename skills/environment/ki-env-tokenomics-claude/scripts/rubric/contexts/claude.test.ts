import { describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createClaudeSession } from './claude.ts'

describe('Claude tokenomics context', () => {
  test('observes only selected repository sources and writes nothing', () => {
    const root = mkdtempSync(join(tmpdir(), 'claude-tokenomics-'))
    try {
      mkdirSync(join(root, '.claude', 'rules'), { recursive: true })
      writeFileSync(join(root, 'CLAUDE.md'), '@./notes.md\n```\n@./ignored.md\n```\n')
      writeFileSync(join(root, 'notes.md'), 'Grounding.\n')
      writeFileSync(join(root, '.claude', 'settings.json'), '{}')
      writeFileSync(join(root, '.mcp.json'), '{}')
      const session = createClaudeSession({
        mode: 'audit',
        repository: root,
        userHome: join(root, 'forbidden-home'),
        configuration: {}
      })
      const evidence = session.subjects[0]?.context().claude
      expect(evidence?.surface.some((item) => item.message.includes('ignored.md'))).toBe(false)
      expect(evidence?.surface.some((item) => item.status === 'PASS')).toBe(true)
      expect(evidence?.unavailable.map((item) => item.message).join(' ')).toContain('Effective model')
      expect(session.proposal()).toEqual({ writes: [] })
    } finally {
      rmSync(root, { recursive: true, force: true })
    }
  })

  test('observes CLAUDE.local.md and AGENTS.md as standing surfaces', () => {
    const root = mkdtempSync(join(tmpdir(), 'claude-tokenomics-'))
    try {
      writeFileSync(join(root, 'CLAUDE.local.md'), 'Local.\n')
      writeFileSync(join(root, 'AGENTS.md'), 'Agents.\n')
      const surface = createClaudeSession({
        mode: 'audit',
        repository: root,
        userHome: root,
        configuration: {}
      }).subjects[0]?.context().claude.surface
      const observed = (name: string) =>
        surface?.some((item) => item.status === 'PASS' && item.subject === name && item.message.includes('Observed'))
      expect(observed('CLAUDE.local.md')).toBe(true)
      expect(observed('AGENTS.md')).toBe(true)
    } finally {
      rmSync(root, { recursive: true, force: true })
    }
  })

  test('caps the import walk at four hops', () => {
    const root = mkdtempSync(join(tmpdir(), 'claude-tokenomics-'))
    try {
      writeFileSync(join(root, 'CLAUDE.md'), '@./h1.md\n')
      for (let hop = 1; hop <= 5; hop++)
        writeFileSync(join(root, `h${hop}.md`), hop < 5 ? `@./h${hop + 1}.md\n` : 'End.\n')
      const claude = createClaudeSession({
        mode: 'audit',
        repository: root,
        userHome: root,
        configuration: {}
      }).subjects[0]?.context().claude
      expect(claude?.hops.map((item) => item.subject)).toEqual(['h5.md'])
      expect(claude?.surface.some((item) => item.subject === 'h4.md' && item.status === 'PASS')).toBe(true)
      expect(claude?.surface.some((item) => item.subject === 'h5.md')).toBe(false)
    } finally {
      rmSync(root, { recursive: true, force: true })
    }
  })

  test('rejects importer-relative escape and malformed project sources', () => {
    const root = mkdtempSync(join(tmpdir(), 'claude-tokenomics-'))
    try {
      writeFileSync(join(root, 'CLAUDE.md'), '@../outside.md\n')
      mkdirSync(join(root, '.claude'), { recursive: true })
      writeFileSync(join(root, '.claude', 'settings.json'), '{bad')
      const session = createClaudeSession({ mode: 'audit', repository: root, userHome: root, configuration: {} })
      const evidence = session.subjects[0]?.context().claude.surface
      expect(evidence?.some((item) => item.status === 'VIOLATION' && item.message.includes('out-of-scope'))).toBe(true)
      expect(evidence?.some((item) => item.status === 'VIOLATION' && item.message.includes('malformed'))).toBe(true)
    } finally {
      rmSync(root, { recursive: true, force: true })
    }
  })
})
