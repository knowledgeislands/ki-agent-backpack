/**
 * Read-only worktree-location evidence for BRANCH-3.
 *
 * Boundary: reads the Git administrative files directly, never running Git, as `git worktree list --porcelain` does:
 * each `<common dir>/worktrees/<id>/gitdir` records the linked worktree's `.git` file, so its parent is the linked
 * working tree. The primary working tree is the parent of a common directory named `.git`; a bare repository has none.
 */
import { readdirSync, readFileSync, realpathSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import type { AuditOutcome } from '../../shared/rubric.ts'
import { gitLocation } from './git-config.ts'

export type WorktreeEvidence =
  | { readonly state: 'unavailable'; readonly reason: string }
  | {
      readonly state: 'available'
      /** The primary working tree, or null for a bare repository. */
      readonly primary: string | null
      readonly commonDir: string
      /** Each linked worktree's working-tree path. */
      readonly linked: readonly string[]
    }

const real = (path: string): string => {
  try {
    return realpathSync(path)
  } catch {
    return resolve(path)
  }
}

const readText = (path: string): string | undefined => {
  try {
    return readFileSync(path, 'utf8')
  } catch {
    return undefined
  }
}

/** The primary working tree, the common directory and every linked worktree path, read from Git's files. */
export const worktreeEvidence = (repository: string): WorktreeEvidence => {
  const location = gitLocation(resolve(repository))
  if (!location) return { state: 'unavailable', reason: 'the target has no readable `.git`' }
  const { commonDir } = location
  const primary = basename(commonDir) === '.git' ? real(dirname(commonDir)) : null
  let ids: string[] = []
  try {
    ids = readdirSync(join(commonDir, 'worktrees')).sort()
  } catch {
    ids = []
  }
  const linked = ids.flatMap((id) => {
    const pointer = readText(join(commonDir, 'worktrees', id, 'gitdir'))?.trim()
    return pointer ? [real(dirname(resolve(join(commonDir, 'worktrees', id), pointer)))] : []
  })
  return { state: 'available', primary, commonDir, linked }
}

const within = (path: string, root: string): boolean => path === root || path.startsWith(`${root}/`)

/** BRANCH-3: a linked worktree inside the primary working tree or the Git common directory is a violation. */
export const auditWorktreeLocation = (evidence: WorktreeEvidence): readonly AuditOutcome[] => {
  if (evidence.state === 'unavailable')
    return [{ status: 'NOT_APPLICABLE', message: `Worktree locations are not readable: ${evidence.reason}.` }]
  if (!evidence.linked.length) return [{ status: 'NOT_APPLICABLE', message: 'The repository has no linked worktree.' }]
  return evidence.linked.map((path): AuditOutcome => {
    if (within(path, evidence.commonDir))
      return {
        status: 'VIOLATION',
        message: `Linked worktree ${path} is inside the Git common directory.`,
        subject: path
      }
    if (evidence.primary !== null && within(path, evidence.primary))
      return {
        status: 'VIOLATION',
        message: `Linked worktree ${path} is inside the primary working tree.`,
        subject: path
      }
    return {
      status: 'PASS',
      message: `Linked worktree ${path} is outside the primary working tree and Git common directory.`,
      subject: path
    }
  })
}
