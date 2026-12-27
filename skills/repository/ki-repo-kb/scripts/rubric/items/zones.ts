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
    'admin/, journal/, pillars/ and resources/, lowercase and at the top level, never inside a wrapper folder, resolve through any declared zone alias to readable directories, including directory symlinks; a zone still under its old capitalised name, as `Calendar/` for `journal/`, is read where it stands and warns, the one-time migration renaming it. Beside them the top level holds only +/, -/, docs/ and a graph folder, any folder carrying `_graph.md` whatever its name, and the root files: README.md, AGENTS.md, CLAUDE.md, ROADMAP.md, LICENSE, any hidden file, and an engineering toolchain only where the base declares ki-engineering. A graph is accepted wherever it sits, and a `knowledge/` or `graph/` folder without `_graph.md` is a plain folder and warns; docs/ holds only design/, diagrams/, guides/, ideas/, specs/ and roadmap/, with its _index.md, and ideas/ warns in a repository whose `.ki.toml` names another repository as its Capital, since ideas belong in the Capital of the territory. A Streams/ folder is the old position and warns, the one-time migration moving its contents to docs/roadmap/; any other folder or file at the top level or in docs/ warns, as does a folder wrapping a zone. Hidden files and folders and an untracked or ignored folder are passed over.',
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    overrideLevels: ['WARN'],
    remediation: {
      class: 'diagnostic',
      guidance:
        'Correct the required zone layout; move an unknown top-level folder or file into a zone, docs/ or a working area, and an unknown docs/ folder into a zone, through the base owner. Leave Streams/ and the old capitalised zone names to the one-time migration.'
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
  description: 'The resolved admin zone carries MEMORY.md.',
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
    'A declared ki-repo-kb capability retains the exact -/_digests/README.md scaffold after digest records are removed.',
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    remediation: { class: 'automatic' },
    audit: { phase: 'INSPECT', run: (context) => context.digestScaffold },
    conform: { phase: 'PRIMARY', run: (context) => context.scaffoldDigestArea?.() }
  }
}

const ZONE_7 = mechanical(
  'ZONE-7',
  'a folder with _graph.md is a graph',
  'A folder carrying `_graph.md` beside its `_index.md`, at any depth, at the repository root and under any name, is a knowledge graph: its `_graph.md` is a root definition of card type graph, and its cards are checked against ki-knowledge-graph’s rules, the card-level note and link checks reading nothing inside it; a root graph keeps the zone checks, ZONE-1 to ZONE-6, whose subject is where things live, and leaves the working areas and docs/ plain. A folder without `_graph.md` is plain Markdown, checked as such.',
  'WARN',
  (context) => context.graphFolders
)

const ZONE_8: RubricItem<KbZoneContext> = {
  code: 'ZONE-8',
  title: 'a graph is judged as a graph and plain Markdown as plain',
  description:
    'The cards of a folder carrying `_graph.md` follow ki-knowledge-graph’s rules; a folder without it is held to no graph rule, such as card ids or typed links, and is never required to gain structure.',
  sources: [SOURCE],
  judgment: {
    scope: 'Each folder carrying `_graph.md`, and the plain Markdown folders beside it.',
    prompt:
      'Is each folder with `_graph.md` checked under ki-knowledge-graph, and is no plain Markdown folder held to graph rules?',
    outcomes: ['conforming', 'graph review required', 'plain folder wrongly held to graph rules'],
    guidance:
      'Run ki-knowledge-graph over each graph folder; leave a plain Markdown folder as it is, adding `_graph.md` only when its owner chooses to make it a graph.'
  },
  verdict: 'judgment'
}

const ZONE_9: RubricItem<KbZoneContext> = {
  code: 'ZONE-9',
  title: 'session digests are named by their timestamp and topic',
  description:
    'Each file in the session-digest folder, its README.md and hidden files aside, is named `<YYYYMMDDTHHMMSSZ>-<short-topic>.md`: an ISO 8601 basic UTC timestamp keeping its `T` and `Z`, then the topic in lowercase kebab-case, as `20261216T121500Z-review-pack.md`. While names migrate, the old form `<YYYY-MM-DDTHHMMSSZ> <Short Topic>.md`, the topic in Title Case, also counts, and `ki-repo`’s FOLDER-2 fails on it; the window closes when FOLDER-2 passes in every territory. Each name is read in its exact case from the folder’s listing, and a name in neither form warns; conform renames nothing.',
  sources: [SOURCE],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Name a new digest `<YYYYMMDDTHHMMSSZ>-<short-topic>.md`. Rename an old-form one with its territory’s migration, the timestamp losing its date hyphens and the topic becoming lowercase kebab-case, rewriting the links to it in the same commit; conform never renames.'
    },
    audit: { phase: 'INSPECT', run: (context) => context.digestNames }
  }
}

export const ZONE: RubricFamily<KbRubricContext, KbZoneContext> = {
  code: 'ZONE',
  title: 'zone layout',
  description:
    'Required zones, indexes, working areas, output placement, retained digest scaffold, graph folders, and digest names.',
  standard: SOURCE,
  selectContext: (context) => context.zones,
  items: [ZONE_1, ZONE_2, ZONE_3, ZONE_4, ZONE_5, ZONE_6, ZONE_7, ZONE_8, ZONE_9]
}
