import type { RubricFamily } from '../../shared/rubric.ts'
import type { ChangeManagementRubricContext } from '../types.ts'

const SOURCE = 'standard-project-registry.md'

// PROJ-1 and PROJ-2 were ki-repo-kb-streams' STREAM-10 and STREAM-11 until 22 November 2026; PROJ-7 was ki-repo-kb's
// STREAM-9 until the registry moved to docs/roadmap/ on 2 December 2026.
export const PROJ: RubricFamily<ChangeManagementRubricContext, ChangeManagementRubricContext['projects']> = {
  code: 'PROJ',
  title: 'Project registry',
  description:
    "A Capital's Projects, in `docs/roadmap/projects/`, are assessed before they close, its idea-stage Projects stay within their caps, its outline Projects turn active once taken on, its registry notes carry `ki-` kebab fields and link upwards only, its registry folders open on `_index.md`, and ideas reach them by the two routes out of the estate Harbour.",
  standard: SOURCE,
  selectContext: (context) => context.projects,
  items: [
    {
      code: 'PROJ-1',
      title: 'Project close-out assessment',
      description:
        "A Capital's active or paused Project with no open record in any locally registered checkout, or a completed or cancelled Project, carries a ### Close-out assessment in its ## Notes before its lead closes it.",
      sources: [`${SOURCE}#45-close-out-assessment`],
      mechanical: {
        level: 'WARN',
        remediation: {
          class: 'diagnostic',
          guidance:
            "Assess what was delivered against the Project's Outcome and whether follow-up or remedial work is needed, capture that work as triage records in the owning repositories, and write the assessment in ## Notes; the lead then decides whether to close the Project."
        },
        audit: { phase: 'INSPECT', run: (context) => context.closeOut }
      }
    },
    {
      code: 'PROJ-2',
      title: 'idea-stage Projects',
      description:
        "A Capital's idea-stage Project, planned with a decision as its outcome, is named by no open record, and there is at most one per theme and three across the territory.",
      sources: [`${SOURCE}#43-idea-stage-project`],
      mechanical: {
        level: 'WARN',
        remediation: {
          class: 'diagnostic',
          guidance:
            'Graduate an idea-stage Project to active with a delivery Outcome before records name it; over a cap, graduate or fold an idea-stage Project, or have its lead lift the cap.'
        },
        audit: { phase: 'INSPECT', run: (context) => context.ideaStage }
      }
    },
    {
      code: 'PROJ-3',
      title: 'outline Projects become active',
      description:
        "A Capital's outline Project, `planned` with a delivery outcome, becomes a full Project, `active`, once a record under it is past `triage`: draft, ready, in progress, awaiting review or done. Records are counted in the Capital and, through the local ki registry, in every registered checkout; where the registry cannot be read only the Capital's own records are counted. Beside PROJ-2, which covers idea-stage Projects.",
      sources: [`${SOURCE}#42-project-note`, `${SOURCE}#48-rooting`],
      mechanical: {
        level: 'WARN',
        remediation: { class: 'automatic' },
        audit: { phase: 'INSPECT', run: (context) => context.outline },
        conform: { phase: 'DERIVED', run: (context) => context.activate?.() }
      }
    },
    {
      code: 'PROJ-4',
      title: "the territory's governor creates outline Projects",
      description:
        "Each outline Project in a Capital's `docs/roadmap/projects/` was created by the territory's governor, from an idea that left the Capital's Harbour area or came straight from the estate Harbour, its note starting as a high-level outline in its `## Outcome` and `## Notes`.",
      sources: [`${SOURCE}#48-rooting`],
      judgment: {
        scope: "Every outline Project in the Capital's `docs/roadmap/projects/`, and the commits that created them.",
        prompt:
          "Review whether each outline Project was created by the territory's governor from an idea that had left Ideation, and whether its note starts as a high-level outline rather than a roadmap.",
        outcomes: ['conforming', 'created by another seat', 'no idea behind it', 'exclusion'],
        guidance:
          "Ask the territory's governor to confirm or take over an outline Project created by another seat; send a Project with no idea behind it back to the Harbour area or fold it into the nearest Project's `## Notes`."
      }
    },
    {
      code: 'PROJ-5',
      title: 'two routes out of the estate Harbour',
      description:
        "An idea leaves the estate Harbour by one of two routes, proposed by Harbour's keeper and confirmed by the owner: one rooted in a single territory goes into that Capital's Harbour area, `+/_HARBOUR/`, kept by the territory's leader, and becomes an outline Project there when it is ready; one that spans territories goes straight to an outline Project in each territory it touches. Estate-wide work goes from the Harbour to work packages in the Cairn store.",
      sources: [`${SOURCE}#48-rooting`],
      judgment: {
        scope: "Every outline Project and every idea in the Capital's Harbour area that came from the estate Harbour.",
        prompt:
          "Review whether each idea that left the estate Harbour took the route its reach calls for, one territory through the Capital's Harbour area and several straight to an outline Project in each, and whether the owner confirmed Harbour's keeper's proposal.",
        outcomes: ['conforming', 'wrong route', 'route not confirmed', 'exclusion'],
        guidance:
          "Ask Harbour's keeper to propose the route an idea should have taken and the owner to confirm it; move the idea or outline Project accordingly, never deleting what the territory has written."
      }
    },
    {
      code: 'PROJ-6',
      title: 'registry note fields',
      description:
        "Each Project note in a Capital's `docs/roadmap/projects/` and theme page in `docs/roadmap/themes/` carries its top-level front matter fields `ki-` and kebab case, as `ki-slug`, `ki-lifecycle` and `ki-theme`, `title` and the other fields an outside tool defines keeping their names. A note on an old form, such as `note_type`, `slug` or `lifecycle`, warns, one finding naming its old fields, and the other registry checks do not read it.",
      sources: [`${SOURCE}#42-project-note`],
      mechanical: {
        level: 'WARN',
        remediation: {
          class: 'diagnostic',
          guidance:
            'The one-time migration renames each old field to its `ki-` kebab form; no conform step renames them.'
        },
        audit: { phase: 'INSPECT', run: (context) => context.noteFields }
      }
    },
    {
      code: 'PROJ-7',
      title: 'upward-only registry notes',
      description:
        'Each Project note in `docs/roadmap/projects/` and theme page in `docs/roadmap/themes/` names no work-record identifier, Decision Record identifiers apart, and carries no dated `## Update` section: records name their Project or theme, and `ki` views derive the downward lists. A note on old forms is left to PROJ-6.',
      sources: [`${SOURCE}#49-links-point-upwards`],
      mechanical: {
        level: 'FAIL',
        remediation: {
          class: 'diagnostic',
          guidance:
            'Remove record lists, record links and status narrative from the note, keeping any idea or context in ## Notes. Records carry their own Project or theme, and ki views list them.'
        },
        audit: { phase: 'INSPECT', run: (context) => context.upward }
      }
    },
    {
      code: 'PROJ-8',
      title: 'registry folders',
      description:
        "A Capital's `docs/roadmap/projects/` and `docs/roadmap/themes/`, each made only when something goes in it, open on their `_index.md` folder pages and hold flat notes, one file each. A `Projects.md` or `Themes.md` index note, a subfolder in either, and a `Streams/Projects/` or `Streams/Themes/` folder are old positions and warn, never read; the one-time migration moves them.",
      sources: [`${SOURCE}#41-location`],
      mechanical: {
        level: 'WARN',
        remediation: {
          class: 'diagnostic',
          guidance:
            'Write the missing `_index.md` folder page; the one-time migration moves the old positions, and no conform step moves or renames them.'
        },
        audit: { phase: 'INSPECT', run: (context) => context.folders }
      }
    }
  ]
}
