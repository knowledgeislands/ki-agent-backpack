import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import type { FolderRubricContext, RepoRubricContext } from '../contexts/repository.ts'

const SOURCE = 'standard-repository.md'

const FOLDER_1: RubricItem<FolderRubricContext> = {
  code: 'FOLDER-1',
  title: 'Lowercase folder names',
  description:
    'Every tracked folder name is lowercase, except everything beneath a knowledge zone, `admin/`, `journal/`, `pillars/` or `resources/`, or its old name `Admin/`, `Calendar/`, `Pillars/` or `Resources/`, in any repository, declared Knowledge Base or not, since a repository holding only a zone is a partial knowledge base, whose case `ki-repo-kb` checks where it applies, and everything inside a graph folder, any folder carrying `_graph.md`, the repository root included, whose graph leaves the working areas `+/` and `-/` and `docs/` plain. Folders whose names an outside tool fixes are not read: hidden folders, a Homebrew tap’s root `Formula/` and `Casks/`, and a chezmoi source tree. Code source trees are skipped, their case being a code convention: everything under the root `apps/`, `packages/` and `src/`, and under each workspace the root `package.json` declares.',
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

const FOLDER_2: RubricItem<FolderRubricContext> = {
  code: 'FOLDER-2',
  title: 'Lowercase kebab-case file names',
  description:
    'Every tracked file name is lowercase kebab-case, such as `change-format.change.md`: lowercase letters and digits joined by single hyphens, then any extensions, a leading underscore as in `_index.md` and an ISO 8601 basic timestamp such as `20261130T2019Z` read as they are. Not read: names a tool or a standard fixes, such as `README.md`, `AGENTS.md`, `CLAUDE.md`, `SKILL.md`, `CHANGELOG.md`, `ROADMAP.md`, `MEMORY.md`, `LICENSE` and the build files tools find by name; hidden files; code source trees, as for FOLDER-1; everything inside a graph folder and a chezmoi source tree; the working areas `+/` and `-/`, whose names are as received or as delivered; the names a sibling skill\u2019s rule requires exactly: in a Knowledge Base, `ki-repo-kb`\u2019s entry points `admin/governance/Charter.md`, `Conformance.md` and `Known Lands.md` and `admin/operations/processes/Enactment Process.md` or a declared `process_note`; and the record folders `docs/roadmap/items/`, `docs/decisions/`, `admin/governance/decisions/` and `docs/housekeeping/`, whose names are the records\u2019 identifiers. While existing names migrate a finding is a warning, never a failure, and conform renames nothing, since a rename breaks the links that point at the old name. A repository that declares `kebab-note-names = false` in `[skills.ki-repo.checks]` keeps the names beneath its knowledge zones, `admin/`, `journal/`, `pillars/` and `resources/` or their old capitalised names, as its convention while they migrate: they are counted in one INFO note, never named, and every other name is read as before.',
  sources: [SOURCE],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Name new files in lowercase kebab-case. Migrate existing names by the note-name migration route in standard-repository.md 4.1.4: batch by batch, `git mv` each file (a case-only rename through a temporary name) and rewrite every link and wiki-link to it in the same commit, update the territory\u2019s other repositories, keep on its old name a note whose link cannot be updated, and confirm with LINK-1 that no link broke. A knowledge base whose note names are Title Case may declare `kebab-note-names = false` while it migrates. Conform never renames.'
    },
    audit: { phase: 'INSPECT', run: (context) => context.folder2 }
  }
}

export const FOLDER: RubricFamily<RepoRubricContext, FolderRubricContext> = {
  code: 'FOLDER',
  title: 'Folder and file names',
  description: 'The case of tracked folder names and the form of tracked file names, read from a local Git checkout.',
  standard: SOURCE,
  selectContext: (context) => context.folders,
  items: [FOLDER_1, FOLDER_2]
}
