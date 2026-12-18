import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import type { AuthoringRubricContext, FolderPagesRubricContext } from '../contexts/authoring.ts'
import { heldOutcomes, passUnlessHeld } from './held.ts'

const PAGE_INDEX: RubricItem<FolderPagesRubricContext> = {
  code: 'PAGE-index',
  title: 'every folder below the root opens on `_index.md`',
  // UNPARK-TN: remove when True North is unparked: the tn parking sentence in this description
  description:
    "A folder's own page is its `_index.md`, in project repositories and Knowledge Bases alike: each `docs/` folder, each zone, each Pillar and its subfolders, Admin's subdivisions, the roadmap folder and each of its subfolders, and the decisions folder. A `README.md` as a folder's page below the repository root, or a same-name folder note, `<Folder>/<Folder>.md`, warns, naming the `_index.md` it becomes. The root's `README.md` and the working areas, `+/` and `-/` and everything in them, keep their READMEs; a graph folder, any folder carrying `_graph.md`, the repository root included, is not read, though a root graph leaves `docs/` plain; tn material, a folder named exactly `tn` and everything at and below it, is held: it is not read, and the check reports it as held, not evaluated, never as a clean pass, until True North is unparked, in one pass (`ki-repo` standard 4.1.5); hidden folder, such as `.github/`, holds no folder page; a skill's shipped `assets/templates/` hold pages for the repositories that adopt them; a vendored package tree, `packages/<name>/` beside a root `<name>-lock.json`, is another repository's copy and is not read; and a package's `README.md` beside its `package.json`, or one that its `pyproject.toml` names as `[project] readme`, is the package's own.",
  sources: ['standard-readme.md#46-folder-pages'],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        '`ki repo conform` has no operation that renames a folder page, so rename each by hand, `git mv README.md _index.md` in its folder (a same-name note, `git mv <Folder>.md _index.md`), then repair any link that named the old file; a folder page written since is `_index.md` from the start.'
    },
    audit: {
      phase: 'INSPECT',
      run: (context) => {
        if (!context.exists) return [{ status: 'NOT_APPLICABLE', message: 'audit target is missing' }]
        if (context.pages.length === 0)
          return passUnlessHeld(context.held, 'no folder below the root opens on a README.md or a same-name note')
        return [
          ...heldOutcomes(context.held),
          ...context.pages.map(({ path, kind }) => {
            const index = `${path.slice(0, path.lastIndexOf('/'))}/_index.md`
            return {
              status: 'VIOLATION' as const,
              message:
                kind === 'readme'
                  ? `a README.md folder page below the root; the folder's page is ${index}; rename it by hand with \`git mv ${path} ${index}\`, as \`ki repo conform\` has no rename operation`
                  : `a same-name folder note; the folder's page is ${index}; rename it by hand with \`git mv ${path} ${index}\`, as \`ki repo conform\` has no rename operation`,
              subject: path
            }
          })
        ]
      }
    }
  }
}

export const FOLDER_PAGES: RubricFamily<AuthoringRubricContext, FolderPagesRubricContext> = {
  code: 'PAGE',
  title: 'Folder pages',
  description: 'Every folder below the repository root opens on its `_index.md`, in both repository shapes.',
  standard: 'standard-readme.md#46-folder-pages',
  selectContext: (context: AuthoringRubricContext) => context.folderPages,
  items: [PAGE_INDEX]
}
