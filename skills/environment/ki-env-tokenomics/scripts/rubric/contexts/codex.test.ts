import { describe, expect, test } from 'bun:test'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import { codexContext } from './codex.ts'
import { createTokenomicsSession } from './tokenomics.ts'

describe('Codex tokenomics context', () => {
  test('reports only selected repository structural sources and unavailable session facts', () => {
    const home = tempDir('codex-tokenomics-')
    try {
      const repo = join(home, 'repo')
      mkdirSync(join(repo, '.agents', 'skills', 'local'), { recursive: true })
      mkdirSync(join(repo, '.codex', 'agents'), { recursive: true })
      writeFileSync(join(repo, '.codex', 'config.toml'), '[mcp_servers]\n')
      const session = createTokenomicsSession({ mode: 'audit', repository: repo, userHome: home, configuration: {} })
      const evidence = session.subjects[0]?.context().codex
      expect(evidence?.surfaces.map((item) => item.message).join(' ')).not.toContain('mcp_servers')
      expect(evidence?.unavailable.map((item) => item.message).join(' ')).toContain('Effective model')
      expect(session.proposal()).toEqual({ writes: [] })
    } finally {
      rmSync(home, { recursive: true, force: true })
    }
  })

  test('observes AGENTS.override.md and applies the 32 KiB project-doc cap', () => {
    const home = tempDir('codex-tokenomics-')
    try {
      const repo = join(home, 'repo')
      mkdirSync(repo, { recursive: true })
      writeFileSync(join(repo, 'AGENTS.override.md'), 'x'.repeat(20 * 1024))
      writeFileSync(join(repo, 'AGENTS.md'), 'y'.repeat(10 * 1024))
      const evidence = codexContext(repo, ['chatgpt-codex'])
      expect(evidence?.surfaces.some((item) => item.subject === 'AGENTS.override.md' && item.status === 'PASS')).toBe(
        true
      )
      expect(evidence?.cap).toEqual([])
      // The override replaces AGENTS.md in its directory, so a large AGENTS.md beside it adds nothing.
      writeFileSync(join(repo, 'AGENTS.md'), 'y'.repeat(40 * 1024))
      expect(codexContext(repo, ['chatgpt-codex']).cap).toEqual([])
      writeFileSync(join(repo, 'AGENTS.override.md'), 'x'.repeat(33 * 1024))
      expect(codexContext(repo, ['chatgpt-codex']).cap.map((item) => item.subject)).toEqual(['AGENTS.override.md'])
    } finally {
      rmSync(home, { recursive: true, force: true })
    }
  })

  test('fails malformed trusted project configuration', () => {
    const home = tempDir('codex-tokenomics-')
    try {
      const repo = join(home, 'repo')
      mkdirSync(join(repo, '.codex'), { recursive: true })
      writeFileSync(join(repo, '.codex', 'config.toml'), '=')
      const surface = codexContext(repo, ['chatgpt-codex']).surfaces
      expect(surface?.some((item) => item.status === 'VIOLATION' && item.message.includes('malformed'))).toBe(true)
    } finally {
      rmSync(home, { recursive: true, force: true })
    }
  })
  test('is not applicable only where neither supported_runtimes nor chatgpt_evidence selects chatgpt-codex', () => {
    const root = tempDir('codex-tokenomics-')
    try {
      writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo]\nsupported_runtimes = ["claude-code"]\n')
      const context = createTokenomicsSession({
        mode: 'audit',
        repository: root,
        userHome: root,
        configuration: {}
      }).subjects[0]?.context()
      expect(context?.codex.notApplicable?.[0]?.status).toBe('NOT_APPLICABLE')
      expect(context?.claude.notApplicable).toBeNull()
      const optedIn = createTokenomicsSession({
        mode: 'audit',
        repository: root,
        userHome: root,
        configuration: { chatgpt_evidence: true }
      }).subjects[0]?.context()
      expect(optedIn?.codex.notApplicable).toBeNull()
      expect(optedIn?.config.validates[0]?.status).toBe('PASS')
      // An unreadable declaration fails closed: the runtime's checks run.
      expect(codexContext(root, null).notApplicable).toBeNull()
    } finally {
      rmSync(root, { recursive: true, force: true })
    }
  })
})
