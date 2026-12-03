import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import type { KbRubricContext, KbZoneContext } from '../contexts/kb.ts'

const SOURCE = 'standard-knowledge-base.md'

const mechanical = (
  code: string,
  title: string,
  description: string,
  level: 'FAIL' | 'WARN',
  evidence: (context: KbZoneContext) => KbZoneContext['requiredLayout'],
  overrideLevels?: readonly ('FAIL' | 'WARN')[]
): RubricItem<KbZoneContext> => ({
  code,
  title,
  description,
  sources: [SOURCE],
  mechanical: {
    level,
    ...(overrideLevels ? { overrideLevels } : {}),
    remediation: {
      class: 'diagnostic',
      guidance: 'Correct the required zone layout or placement, then rerun the audit.'
    },
    audit: { phase: 'INSPECT', run: evidence }
  }
})

const ZONE_1: RubricItem<KbZoneContext> = {
  code: 'ZONE-1',
  title: 'required zone layout and top-level folders',
  description:
    'Calendar/, Pillars/, Resources/ and Admin/ resolve through any declared zone alias to readable directories, including directory symlinks. Beside them the top level holds only +/, -/, docs/ and a knowledge/ or graph/ graph folder, whose contents no check reads; docs/ holds only design/, diagrams/, guides/, specs/ and roadmap/, with its _index.md. A Streams/ folder is the old position and warns, the one-time migration moving its contents to docs/roadmap/; any other folder at the top level or in docs/ warns. Dot-folders and an untracked or ignored folder are passed over.',
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    overrideLevels: ['WARN'],
    remediation: {
      class: 'diagnostic',
      guidance:
        'Correct the required zone layout; move an unknown top-level folder into a zone, docs/ or a working area, and an unknown docs/ folder into a zone, through the base owner. Leave Streams/ to the one-time migration.'
    },
    audit: { phase: 'INSPECT', run: (context) => context.requiredLayout }
  }
}

const ZONE_2: RubricItem<KbZoneContext> = {
  code: 'ZONE-2',
  title: 'folder pages',
  description:
    'Each present zone opens on its `_index.md` folder page; a same-name `<Folder>.md` folder note anywhere in the zones is the old form and warns. CONFORM creates a missing zone page, never beside its old same-name note.',
  sources: [SOURCE],
  mechanical: {
    level: 'WARN',
    remediation: { class: 'automatic' },
    audit: { phase: 'INSPECT', run: (context) => context.zoneIndexes },
    conform: { phase: 'DERIVED', run: (context) => context.scaffoldZoneIndexes?.() }
  }
}

const ZONE_3: RubricItem<KbZoneContext> = {
  code: 'ZONE-3',
  title: 'root memory index',
  description: 'The resolved Admin zone carries MEMORY.md.',
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    remediation: { class: 'automatic' },
    audit: { phase: 'INSPECT', run: (context) => context.memoryIndex },
    conform: { phase: 'DERIVED', run: (context) => context.scaffoldMemoryIndex?.() }
  }
}

const ZONE_4 = mechanical(
  'ZONE-4',
  'working areas are not zones',
  '+/ and -/ are reported as working areas only and keep their README pages rather than folder pages.',
  'WARN',
  (context) => context.workingAreas
)

const ZONE_5 = mechanical(
  'ZONE-5',
  'produced outputs use the outbound working area',
  'Notes with ki-note-type session-digest reside under the resolved -/ working area; in a declared shared store a misplaced digest warns, counted apart.',
  'FAIL',
  (context) => context.outboundPlacement,
  ['WARN']
)

const ZONE_6: RubricItem<KbZoneContext> = {
  code: 'ZONE-6',
  title: 'session-digest scaffold is canonical',
  description:
    'A declared ki-repo-kb capability retains the exact -/_DIGESTS/README.md scaffold after digest records are removed.',
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    remediation: { class: 'automatic' },
    audit: { phase: 'INSPECT', run: (context) => context.digestScaffold },
    conform: { phase: 'PRIMARY', run: (context) => context.scaffoldDigestArea?.() }
  }
}

export const ZONE: RubricFamily<KbRubricContext, KbZoneContext> = {
  code: 'ZONE',
  title: 'zone layout',
  description: 'Required zones, indexes, working areas, output placement, and retained digest scaffold.',
  standard: SOURCE,
  selectContext: (context) => context.zones,
  items: [ZONE_1, ZONE_2, ZONE_3, ZONE_4, ZONE_5, ZONE_6]
}
