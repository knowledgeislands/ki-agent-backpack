import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import type { FolderRubricContext, RepoRubricContext } from '../contexts/repository.ts'

const SOURCE = 'standard-repository.md'

const FOLDER_1: RubricItem<FolderRubricContext> = {
  code: 'FOLDER-1',
  title: 'Lowercase folder names',
  description:
    'Every tracked folder name is lowercase, except everything beneath a Knowledge Base’s zones `admin/`, `journal/`, `pillars/` and `resources/`, or their old names `Admin/`, `Calendar/`, `Pillars/` and `Resources/`, whose case `ki-repo-kb` checks, and everything inside a graph folder, any folder carrying `_graph.md`, the repository root included, whose graph leaves the working areas `+/` and `-/` and `docs/` plain. Folders whose names an outside tool fixes are not read: hidden folders, a Homebrew tap’s root `Formula/` and `Casks/`, and a chezmoi source tree. Code source trees are skipped, their case being a code convention: everything under the root `apps/`, `packages/` and `src/`, and under each workspace the root `package.json` declares.',
  sources: [SOURCE],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Name new folders in lowercase; the one-time migration renames those that exist, a case-only rename going through a temporary name.'
    },
    audit: { phase: 'INSPECT', run: (context) => context.folder1 }
  }
}

export const FOLDER: RubricFamily<RepoRubricContext, FolderRubricContext> = {
  code: 'FOLDER',
  title: 'Folder names',
  description: 'The case of tracked folder names, read from a local Git checkout.',
  standard: SOURCE,
  selectContext: (context) => context.folders,
  items: [FOLDER_1]
}
