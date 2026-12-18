import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import { withHeldScope } from '../contexts/held.ts'
import type { KbRubricContext } from '../contexts/kb.ts'
import type { LiveArtifactsFrontmatterContext } from '../contexts/live-artifacts.ts'

const SOURCE = 'standard-live-artifacts.md'

const LA_F_1: RubricItem<LiveArtifactsFrontmatterContext> = {
  code: 'LA-F-1',
  title: 'artifact status',
  description:
    'Each artifact source declares ki-status: active or ki-status: archived; an old-form field warns and is not read.',
  sources: [SOURCE],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance: 'Correct the artifact status from authoritative live-artifact evidence.'
    },
    audit: { phase: 'INSPECT', run: (context) => context.status }
  }
}

const LA_F_2: RubricItem<LiveArtifactsFrontmatterContext> = {
  code: 'LA-F-2',
  title: 'render declaration',
  description:
    'Each frontmatter block includes html in its ki-renders declaration; CONFORM adds a missing one, never beside an old-form renders field.',
  sources: [SOURCE],
  mechanical: {
    level: 'WARN',
    remediation: { class: 'automatic' },
    audit: { phase: 'INSPECT', run: (context) => context.renders },
    conform: {
      phase: 'NORMALISE',
      run: (context) => {
        context.ensureRenders?.()
      }
    }
  }
}

const LA_F_3: RubricItem<LiveArtifactsFrontmatterContext> = {
  code: 'LA-F-3',
  title: 'artifact owner',
  description: 'Each artifact source declares in ki-author the author who owns and maintains it.',
  sources: [SOURCE],
  mechanical: {
    level: 'WARN',
    remediation: { class: 'diagnostic', guidance: 'Correct the artifact owner through the responsible author.' },
    audit: { phase: 'INSPECT', run: (context) => context.author }
  }
}

export const LA_FRONTMATTER: RubricFamily<KbRubricContext, LiveArtifactsFrontmatterContext> = withHeldScope(
  {
    code: 'LA-F',
    title: 'artifact frontmatter',
    description: 'Required metadata on Markdown artifact sources.',
    standard: SOURCE,
    selectContext: (context) => context.liveArtifacts.frontmatter,
    items: [LA_F_1, LA_F_2, LA_F_3]
  },
  (context) => context.held
)
