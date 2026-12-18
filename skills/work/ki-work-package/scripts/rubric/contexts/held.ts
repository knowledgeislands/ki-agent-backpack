/**
 * Held scope for the work-package readers. A repository declares held paths in its tracked `.ki.toml`
 * (`[skills.ki-repo] held_paths`, ki-repo standard 4.1.5); a held path is never listed, stat'd, opened, or asked of Git,
 * and its checks report held, not evaluated. The declaration, its parsing and the matching rule live in the shared
 * module `../../shared/held-paths.ts`; this file only says which declared entries the work-package readers touch.
 *
 * The readers walk `work/`, the retired `+/<area>/` copies and `roster/actors/`. A package that has a held path at or
 * anywhere below it is held whole: its checks read the package as one tree, so none of it is read. A reference to a
 * held package by id, as a `ki-parent`, is read as held rather than as missing.
 */
import { isHeld } from '../../shared/held-paths.ts'

/** The folders the work-package readers read, from the repository root. */
export const READ_ROOTS: readonly string[] = ['work', '+', 'roster/actors']

/** The declared entries that cover or lie inside something the readers read; the others do not concern them. */
export const relevantHeld = (held: readonly string[]): readonly string[] =>
  held.filter((entry) => READ_ROOTS.some((root) => isHeld([entry], root) || entry.startsWith(`${root.toLowerCase()}/`)))

/** Whether a declared entry lies strictly inside a repository-relative folder. */
export const holdsBelow = (held: readonly string[], folder: string): boolean => {
  const prefix = `${folder.replace(/\\/gu, '/').replace(/\/+$/u, '').toLowerCase()}/`
  return held.some((entry) => entry === '.' || entry.startsWith(prefix))
}

/** Whether a folder, or anything inside it, is held: it is then never read. */
export const heldWhole = (held: readonly string[], folder: string): boolean =>
  held.length > 0 && (isHeld(held, folder) || holdsBelow(held, folder))

/** The folder a package id names under `work/`, `<territory>.<..>` at `work/<territory>/<id>`, `+<slug>` one deeper. */
export const packagePath = (id: string): string => {
  const [top = '', ...strands] = id.split('+')
  return ['work', top.split('.')[0] ?? '', top, ...strands].join('/')
}

/** Whether a package named by id is held, or holds something held, so that it was never read. */
export const idHeld = (held: readonly string[], id: string): boolean => heldWhole(held, packagePath(id))
