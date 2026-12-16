import { afterEach, expect, test } from 'bun:test'
import { execFileSync } from 'node:child_process'
import { realpathSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tempDir } from '#temp-dir'
import { BRANCH } from '../items/branch.ts'
import { worktreeEvidence } from './worktrees.ts'

const roots: string[] = []
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true })
})

const git = (root: string, ...args: string[]): void => {
  execFileSync('git', ['-C', root, ...args], { stdio: 'ignore' })
}

/** A primary checkout with one commit, inside a scratch parent that also holds outside worktrees. */
const repository = (): { parent: string; primary: string } => {
  const parent = realpathSync(tempDir('ki-git-worktrees-'))
  roots.push(parent)
  const primary = join(parent, 'primary')
  execFileSync('git', ['init', '--quiet', '--initial-branch=main', primary])
  git(
    primary,
    '-c',
    'user.name=t',
    '-c',
    'user.email=t@example.com',
    'commit',
    '--quiet',
    '--allow-empty',
    '-m',
    'init'
  )
  return { parent, primary }
}

const item = BRANCH.items.find((candidate) => candidate.code === 'BRANCH-3')
const run = (root: string) => {
  if (!item?.mechanical) throw new Error('BRANCH-3 has no mechanical aspect')
  return item.mechanical.audit.run({ worktrees: worktreeEvidence(root) } as never)
}

test('BRANCH-3 keeps its judgment aspect and carries no verdict once mechanical', () => {
  expect(item?.judgment).toBeDefined()
  expect(item?.verdict).toBeUndefined()
  expect(item?.mechanical?.remediation.class).toBe('diagnostic')
})

test('BRANCH-3 does not apply without a linked worktree or a readable .git', () => {
  const { parent, primary } = repository()
  expect(run(primary).map((outcome) => outcome.status)).toEqual(['NOT_APPLICABLE'])
  expect(run(parent).map((outcome) => outcome.status)).toEqual(['NOT_APPLICABLE'])
})

test('BRANCH-3 passes a linked worktree outside the primary tree and its common directory', () => {
  const { parent, primary } = repository()
  const outside = join(parent, 'state', 'primary-task')
  git(primary, 'worktree', 'add', '--quiet', '-b', 'agent/task', outside)
  expect(run(primary)).toEqual([
    {
      status: 'PASS',
      message: `Linked worktree ${outside} is outside the primary working tree and Git common directory.`,
      subject: outside
    }
  ])
  // Audited from the linked worktree itself, the same repository-wide facts hold.
  expect(run(outside).map((outcome) => outcome.status)).toEqual(['PASS'])
})

test('BRANCH-3 fails a linked worktree inside the primary tree or under .git', () => {
  const { primary } = repository()
  const nested = join(primary, '.worktrees', 'task')
  const underGit = join(primary, '.git', 'scratch')
  git(primary, 'worktree', 'add', '--quiet', '-b', 'agent/nested', nested)
  git(primary, 'worktree', 'add', '--quiet', '-b', 'agent/under-git', underGit)
  const outcomes = run(primary)
  expect(outcomes).toHaveLength(2)
  expect(outcomes).toContainEqual({
    status: 'VIOLATION',
    message: `Linked worktree ${nested} is inside the primary working tree.`,
    subject: nested
  })
  expect(outcomes).toContainEqual({
    status: 'VIOLATION',
    message: `Linked worktree ${underGit} is inside the Git common directory.`,
    subject: underGit
  })
})
