import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import type { FolderRubricContext, RepoRubricContext } from '../contexts/repository.ts'

const SOURCE = 'standard-repository.md'

const FOLDER_1: RubricItem<FolderRubricContext> = {
  code: 'FOLDER-1',
  title: 'Lowercase folder names',
  // UNPARK-TN: remove when True North is unparked: the tn parking sentence in this description
  description:
    'Every tracked folder name is lowercase, with no uppercase letter and no space, such as `engineering-practice/` and not `Engineering Practice/`, beneath the knowledge zones `admin/`, `journal/`, `pillars/` and `resources/` and their old names `Admin/`, `Calendar/`, `Pillars/` and `Resources/` as everywhere else, and a Title Case folder fails. Not read: everything inside a graph folder, any folder carrying `_graph.md`, the repository root included, whose graph leaves the working areas `+/` and `-/` and `docs/` plain; a folder whose name opens with a record identifier, capitalised segments joined by hyphens and ending in a number, as `PERSONAL-DOTFILES-UE-107`; the record folders `docs/roadmap/items/`, `docs/decisions/`, `admin/governance/decisions/` and `docs/housekeeping/` and everything in them; anything under an `intake/` or `received/` folder, where the harbour keeps what arrived under its own names; a chat-export folder and everything beneath it, a folder holding a `_chat.txt` or a `WhatsApp Chat*.txt`, or a folder named `WhatsApp` (in any case) holding a file named as a WhatsApp attachment, as `IMG-20200101-WA0001.jpg`, as `ki repo rename-files` reads it; hidden folders, a Homebrew tap’s root `Formula/` and `Casks/`, and a chezmoi source tree, whose names an outside tool fixes; and every repository of the tn territory (a folder named `tn-*` or inside a `tn` territory folder) while tn is parked, and, inside any repository, a folder named exactly `tn` with everything at and below it, a `tn-*` folder directly beneath it included (a `tn-*` folder elsewhere, `tnx` and `TN` are read), since no setting declares parking; that exemption lifts when True North is unparked, in one pass (standard 4.1.5). Code source trees are skipped, their case being a code convention: everything under the root `apps/`, `packages/` and `src/`, and under each workspace the root `package.json` declares. A folder in the working areas `+/` and `-/` warns rather than fails, since material keeps the name it arrived under.',
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    overrideLevels: ['WARN'],
    remediation: {
      class: 'diagnostic',
      guidance:
        'Name new folders in lowercase kebab-case. Migrate existing folders by the note-name migration route in standard-repository.md 4.1.4: `git mv` each folder (a case-only rename through a temporary name) and rewrite every link and wiki-link into it in the same commit. Conform never renames.'
    },
    audit: { phase: 'INSPECT', run: (context) => context.folder1 }
  }
}

const FOLDER_2: RubricItem<FolderRubricContext> = {
  code: 'FOLDER-2',
  title: 'Lowercase kebab-case file names',
  // UNPARK-TN: remove when True North is unparked: the tn parking sentence in this description
  description:
    'Every tracked file name is lowercase kebab-case, such as `change-format.change.md`: lowercase letters and digits joined by single hyphens, then any extensions, a leading underscore as in `_index.md` and an ISO 8601 basic timestamp such as `20261130T2019Z` read as they are. Not read: names a tool or a standard fixes, such as `README.md`, `AGENTS.md`, `CLAUDE.md`, `SKILL.md`, `CHANGELOG.md`, `ROADMAP.md`, `MEMORY.md`, the agent entry files `BOTS.md`, `SOUL.md`, `STORE.md`, `VOICE.md` and `CAPTURE.md` that bots, Orca and pasted capture prompts read by exact path, `LICENSE` and the build files tools find by name; Python modules, `.py` files, which are imported by name and so follow Python\u2019s snake case, whatever their case; hidden files; code source trees, as for FOLDER-1; everything inside a graph folder and a chezmoi source tree; the working areas `+/` and `-/`, whose names are as received or as delivered, except the session-digest folder `-/_digests/`, in any spelling, whose digests the system names, as `20261216T121500Z-review-pack.md`, its old-form digests warning like any other name; and the record folders `docs/roadmap/items/`, `docs/decisions/`, `admin/governance/decisions/` and `docs/housekeeping/`, whose names are the records\u2019 identifiers. A Title Case or otherwise non-kebab note, a `.md` file, fails; another file type, such as a page or a data file, warns. Also not read: a name that opens with a record identifier, capitalised segments joined by hyphens and ending in a number, as `PERSONAL-DOTFILES-UE-107-note.md`; files under an `intake/` or `received/` folder, where the harbour keeps what arrived under its own names; the files, notes included, inside a chat-export folder, as FOLDER-1 reads it, which keep the names the export gave them; and every repository of the tn territory (a folder named `tn-*` or inside a `tn` territory folder) while tn is parked, and, inside any repository, a folder named exactly `tn` with everything at and below it, a `tn-*` folder directly beneath it included (a `tn-*` folder elsewhere, `tnx` and `TN` are read), since no setting declares parking; that exemption lifts when True North is unparked, in one pass (standard 4.1.5). Conform renames nothing, since a rename breaks the links that point at the old name.',
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    overrideLevels: ['WARN'],
    remediation: {
      class: 'diagnostic',
      guidance:
        'Name new files in lowercase kebab-case. Migrate existing names by the note-name migration route in standard-repository.md 4.1.4: batch by batch, `git mv` each file (a case-only rename through a temporary name) and rewrite every link and wiki-link to it in the same commit, update the territory\u2019s other repositories, keep on its old name a note whose link cannot be updated, and confirm with LINK-1 that no link broke. Conform never renames.'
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
