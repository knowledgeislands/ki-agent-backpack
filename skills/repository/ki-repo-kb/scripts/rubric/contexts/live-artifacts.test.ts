import { afterEach, describe, expect, spyOn, test } from 'bun:test'
import * as fs from 'node:fs'
import { mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import type { RubricContextOptions } from '../../shared/rubric.ts'
import { LA_FRONTMATTER } from '../items/live-artifacts-frontmatter.ts'
import { LA_STRUCTURE } from '../items/live-artifacts-structure.ts'
import { createLiveArtifactsSession } from './live-artifacts.ts'

const roots: string[] = []

afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true })
})

const repository = (): string => {
  const root = tempDir('ki-repo-kb-live-artifacts-session-')
  roots.push(root)
  return root
}

const options = (root: string, mode: 'audit' | 'conform'): RubricContextOptions => ({
  mode,
  repository: root,
  userHome: root,
  configuration: {}
})

const rootContext = (session: ReturnType<typeof createLiveArtifactsSession>) => {
  const [subject] = session.subjects
  if (!subject) throw new Error('ki-repo-kb-live-artifacts session did not expose its repository subject')
  return subject.context()
}

const fixture = (): { root: string; directory: string; source: string } => {
  const root = repository()
  const directory = join(root, 'admin', 'operations', 'live-artifacts')
  mkdirSync(directory, { recursive: true })
  const source = join(directory, 'Status Board.md')
  writeFileSync(
    source,
    `---
ki-status: active
ki-author: Operations
---
# Status Board
`
  )
  writeFileSync(join(directory, 'Orphan.html'), '<p>orphan</p>\n')
  return { root, directory, source }
}

describe('ki-repo-kb-live-artifacts session', () => {
  test('coalesces safe index and frontmatter drafts without rendering or deleting', () => {
    const { root, source } = fixture()
    const original = readFileSync(source, 'utf8')
    const session = createLiveArtifactsSession(options(root, 'conform'))
    const context = rootContext(session)
    LA_STRUCTURE.items.find((item) => item.code === 'LA-S-1')?.mechanical?.conform?.run(context.structure)
    LA_FRONTMATTER.items.find((item) => item.code === 'LA-F-2')?.mechanical?.conform?.run(context.frontmatter)

    const proposal = session.proposal()
    expect(proposal.writes.map((write) => write.path)).toEqual([
      'admin/operations/live-artifacts/_index.md',
      'admin/operations/live-artifacts/Status Board.md'
    ])
    expect(proposal.writes[0]?.create).toBe(true)
    expect(proposal.writes[0]?.content).toContain('[Status Board](Status Board.md)')
    expect(proposal.writes[1]?.content).toContain('ki-renders: html')
    expect(readFileSync(source, 'utf8')).toBe(original)
    expect(proposal.writes.some((write) => write.path.endsWith('.html'))).toBe(false)
    expect(session.proposal()).toEqual(proposal)
  })

  test('the default folder is admin/operations/live-artifacts/, and an unmigrated Live Artifacts folder is read where it stands', () => {
    const root = repository()
    const old = join(root, 'Admin', 'Operations', 'Live Artifacts')
    mkdirSync(old, { recursive: true })
    writeFileSync(join(old, 'Status Board.md'), '---\nki-status: active\nki-author: Operations\n---\n# Status Board\n')
    const session = createLiveArtifactsSession(options(root, 'conform'))
    const context = rootContext(session)
    LA_STRUCTURE.items.find((item) => item.code === 'LA-S-1')?.mechanical?.conform?.run(context.structure)
    expect(session.proposal().writes.map((write) => write.path)).toEqual(['Admin/Operations/Live Artifacts/_index.md'])
    const fresh = repository()
    mkdirSync(join(fresh, 'admin', 'operations', 'live-artifacts'), { recursive: true })
    writeFileSync(
      join(fresh, 'admin', 'operations', 'live-artifacts', 'Board.md'),
      '---\nki-status: active\nki-author: Operations\n---\n# Board\n'
    )
    const next = createLiveArtifactsSession(options(fresh, 'conform'))
    LA_STRUCTURE.items.find((item) => item.code === 'LA-S-1')?.mechanical?.conform?.run(rootContext(next).structure)
    expect(next.proposal().writes.map((write) => write.path)).toEqual(['admin/operations/live-artifacts/_index.md'])
  })

  test('audit is read-only and exposes no draft capabilities', () => {
    const { root } = fixture()
    const session = createLiveArtifactsSession(options(root, 'audit'))
    const context = rootContext(session)

    expect(context.structure.ensureIndex).toBeUndefined()
    expect(context.frontmatter.ensureRenders).toBeUndefined()
    expect(session.proposal()).toEqual({ writes: [] })
  })

  test('reports and safely appends mechanically missing index entries', () => {
    const { root, directory } = fixture()
    writeFileSync(join(directory, '_index.md'), '# Live Artifacts\n')
    const session = createLiveArtifactsSession(options(root, 'conform'))
    const context = rootContext(session)

    expect(context.structure.index[0]?.status).toBe('INFO')
    context.structure.ensureIndex?.()
    expect(session.proposal().writes).toEqual([
      {
        path: 'admin/operations/live-artifacts/_index.md',
        content: '# Live Artifacts\n- [Status Board](Status Board.md) — _(description — see manual TODO)_\n'
      }
    ])
  })

  test('refuses to replace a symlinked index', () => {
    const { root, directory } = fixture()
    writeFileSync(join(root, 'outside.md'), '# Outside\n')
    symlinkSync(join(root, 'outside.md'), join(directory, '_index.md'))
    const session = createLiveArtifactsSession(options(root, 'conform'))
    const context = rootContext(session)

    expect(context.structure.ensureIndex).toBeUndefined()
    expect(session.proposal()).toEqual({ writes: [] })
  })

  test('does not duplicate an existing empty renders key', () => {
    const { root, source } = fixture()
    writeFileSync(source, '---\nki-status: active\nki-renders:\nki-author: Operations\n---\n')
    const session = createLiveArtifactsSession(options(root, 'conform'))
    const context = rootContext(session)

    expect(context.frontmatter.renders[0]?.status).toBe('VIOLATION')
    expect(context.frontmatter.ensureRenders).toBeUndefined()
    expect(session.proposal()).toEqual({ writes: [] })
  })

  test('honours a safe configured artifacts directory', () => {
    const root = repository()
    writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo-kb]\nartifacts_dir = "Operational/Boards"\n')
    mkdirSync(join(root, 'Operational', 'Boards'), { recursive: true })
    writeFileSync(
      join(root, 'Operational', 'Boards', 'Queue.md'),
      '---\nki-status: active\nki-renders: html\nki-author: Ops\n---\n'
    )
    const session = createLiveArtifactsSession(options(root, 'conform'))
    const context = rootContext(session)
    context.structure.ensureIndex?.()

    expect(session.proposal().writes[0]?.path).toBe('Operational/Boards/_index.md')
  })

  test('an old same-name index and old-form fields warn once, unread, and gain nothing beside them', () => {
    const { root, directory, source } = fixture()
    writeFileSync(join(directory, 'Live Artifacts.md'), '# Live Artifacts\n\n- Status Board\n')
    writeFileSync(source, '---\nstatus: active\nrenders: html\nki-author: Operations\n---\n# Status Board\n')
    const session = createLiveArtifactsSession(options(root, 'conform'))
    const context = rootContext(session)
    const subject = 'admin/operations/live-artifacts/Status Board.md'

    expect(context.structure.index).toEqual([
      {
        status: 'VIOLATION',
        message:
          'admin/operations/live-artifacts/Live Artifacts.md is the old form of the folder page admin/operations/live-artifacts/_index.md; the one-time migration renames it',
        subject: 'admin/operations/live-artifacts/Live Artifacts.md'
      }
    ])
    expect(context.frontmatter.status).toEqual([
      {
        status: 'VIOLATION',
        message: '`status` is the old form of `ki-status`; the one-time migration renames it',
        subject
      }
    ])
    expect(context.frontmatter.renders).toEqual([
      {
        status: 'VIOLATION',
        message: '`renders` is the old form of `ki-renders`; the one-time migration renames it',
        subject
      }
    ])
    expect(context.structure.ensureIndex).toBeUndefined()
    expect(context.frontmatter.ensureRenders).toBeUndefined()
    expect(session.proposal()).toEqual({ writes: [] })
  })

  test('fails closed for malformed configuration and proposes no derived writes', () => {
    const { root } = fixture()
    writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo-kb]\nartifacts_dir =\n')
    const session = createLiveArtifactsSession(options(root, 'conform'))
    const context = rootContext(session)

    expect(context.structure.configuration[0]).toMatchObject({ status: 'VIOLATION' })
    context.structure.ensureIndex?.()
    expect(session.proposal()).toEqual({ writes: [] })
  })

  test('fails closed for a configured directory reached through a symlink', () => {
    const root = repository()
    const outside = repository()
    mkdirSync(join(outside, 'Boards'), { recursive: true })
    symlinkSync(outside, join(root, 'linked'))
    writeFileSync(join(root, '.ki.toml'), '[skills.ki-repo-kb]\nartifacts_dir = "linked/Boards"\n')
    const context = rootContext(createLiveArtifactsSession(options(root, 'audit')))

    expect(context.structure.index[0]).toMatchObject({ status: 'NOT_APPLICABLE' })
  })

  test('orphaned renders and sources are listed in path order however the folder is listed', () => {
    const { root, directory } = fixture()
    writeFileSync(join(directory, 'Another Orphan.html'), '<p>orphan</p>\n')
    writeFileSync(join(directory, 'Agenda.md'), '---\nki-status: active\nki-author: Operations\n---\n# Agenda\n')
    const read = () => {
      const { structure } = rootContext(createLiveArtifactsSession(options(root, 'audit')))
      return {
        orphaned: structure.orphanedRenders.map((outcome) => outcome.subject),
        unpublished: structure.publishedSources.map((outcome) => outcome.subject)
      }
    }
    const expected = {
      orphaned: ['admin/operations/live-artifacts/Another Orphan.html', 'admin/operations/live-artifacts/Orphan.html'],
      unpublished: ['admin/operations/live-artifacts/Agenda.md', 'admin/operations/live-artifacts/Status Board.md']
    }
    expect(read()).toEqual(expected)
    // Every listing comes back reversed, as a file system with another directory order would give it.
    const original = fs.readdirSync
    const reversed = spyOn(fs, 'readdirSync').mockImplementation(((...args: Parameters<typeof original>) =>
      [...original(...args)].reverse()) as typeof original)
    try {
      expect(read()).toEqual(expected)
      expect(reversed).toHaveBeenCalled()
    } finally {
      reversed.mockRestore()
    }
  })
})
