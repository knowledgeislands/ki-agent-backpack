import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import type { KbConfigContext, KbRubricContext } from '../contexts/kb.ts'

const SOURCE = 'standard-knowledge-base.md'

const mechanical = (
  code: string,
  title: string,
  description: string,
  evidence: (context: KbConfigContext) => KbConfigContext['knownKeys']
): RubricItem<KbConfigContext> => ({
  code,
  title,
  description,
  sources: [SOURCE],
  mechanical: {
    level: 'WARN',
    overrideLevels: code === 'CONFIG-1' ? ['FAIL'] : undefined,
    remediation: {
      class: 'diagnostic',
      guidance: 'Correct the selected ki-repo-kb configuration evidence, then rerun the audit.'
    },
    audit: { phase: 'INSPECT', run: evidence }
  }
})

const CONFIG_0: RubricItem<KbConfigContext> = {
  code: 'CONFIG-0',
  title: 'parseable KB configuration',
  description: 'When present, .ki.toml parses before the KB table is evaluated.',
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    remediation: { class: 'diagnostic', guidance: 'Correct the TOML syntax before relying on KB configuration.' },
    audit: { phase: 'PREPARE', run: (context) => context.parseable }
  }
}

const CONFIG_1 = mechanical(
  'CONFIG-1',
  'known configuration keys',
  'Only required_frontmatter, preflight, zones, templates, boolean strict_link_resolution, and the folded bindings activities_dir, backpack, artifacts_dir, sync_threshold_hours and process_note are recognised beneath [skills.ki-repo-kb].',
  (context) => context.knownKeys
)
const CONFIG_2 = mechanical(
  'CONFIG-2',
  'non-redundant zone aliases',
  'A zone alias does not restate its canonical folder name.',
  (context) => context.nonRedundantAliases
)
const CONFIG_3 = mechanical(
  'CONFIG-3',
  'canonical zone alias keys',
  'Every [skills.ki-repo-kb.zones] key names a canonical zone or working area; a Streams key names the retired Streams/ zone and warns as an old form.',
  (context) => context.canonicalAliasKeys
)
const CONFIG_4 = mechanical(
  'CONFIG-4',
  'KB configuration boundary',
  'The checker validates only the ki-repo-kb table; shared ki-repo store_roles metadata selects mirror applicability without validating sibling tables.',
  (context) => context.boundary
)
const CONFIG_5 = mechanical(
  'CONFIG-5',
  'declared preflight paths',
  'Literal preflight paths resolve under the base; globs remain runtime-resolved.',
  (context) => context.preflightPaths
)

// Was ki-repo-kb-streams' CONFIG-2 before the fold of 22 November 2026; its table's other checks are CONFIG-0 and -1.
const CONFIG_6 = mechanical(
  'CONFIG-6',
  'contained process note binding',
  'When process_note is declared, it resolves to a regular file beneath the base without symlink traversal.',
  (context) => context.processNote
)

export const CONFIG: RubricFamily<KbRubricContext, KbConfigContext> = {
  code: 'CONFIG',
  title: 'KB configuration',
  description: 'Validate-down `[skills.ki-repo-kb]` configuration and zone aliases.',
  standard: SOURCE,
  selectContext: (context) => context.config,
  items: [CONFIG_0, CONFIG_1, CONFIG_2, CONFIG_3, CONFIG_4, CONFIG_5, CONFIG_6]
}
