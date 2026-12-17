import type { RubricPublicationContext } from '../../shared/rubric.ts'
import type { SkillDependencyNode, SkillMention } from './dependencies.ts'
import type { TriggerCases } from './description-trigger.ts'
import type { SkillFormatsRubricContext } from './formats.ts'
import type { ParsedFrontmatter } from './frontmatter.ts'
import type { RefreshContext } from './longevity.ts'
import { hintVerbs, isProcessSkill } from './modes.ts'
import type { PrivateNameHit } from './private-names.ts'
import type { UnlinkedSkill } from './skill-mentions.ts'

export type DescriptionRubricContext = {
  description: string | undefined
}

export type FrontmatterRubricContext = {
  hasBlock: boolean
  isMapping: boolean
}

export type NameRubricContext = {
  name: string | undefined
  directoryName: string
  localGovernanceSource: boolean
  reservedVendorNameAllowed: boolean
  setName?: (name: string) => void
}

export type OptionalRubricContext = {
  compatibility: string | undefined
  metadataPresent: boolean
  metadata: unknown
  allowedToolsPresent: boolean
  allowedTools: unknown
  disallowedToolsPresent: boolean
  disallowedTools: unknown
  licensePresent: boolean
  license: unknown
}

export type SizeRubricContext = {
  bodyLines?: number
  bodyTokens?: number
}

export type ReferencesRubricContext = {
  lineCount: number
  content: string
  /**
   * For a file directly in the skill's `references/` folder, whether `SKILL.md` reaches it through relative Markdown
   * links, directly or through other skill files; `null` for every other supporting Markdown file.
   */
  reachableFromSkill: boolean | null
}

export type ScriptHelpEvidence = {
  subject: string
  declaresPurpose: boolean
  declaresCanonicalRun: boolean
  declaresBoundary: boolean
  declaresShortHelp: boolean
  declaresLongHelp: boolean
  declaresUsageText: boolean
}

export type ScriptsRubricContext = {
  helpEvidence: readonly ScriptHelpEvidence[]
}

export type LayoutRubricContext = {
  markdown?: string
  sourceMarkdown?: string
  subject?: string
  writeMarkdown?: (markdown: string) => void
  missingSkillRoot?: boolean
  noSkillsFound?: boolean
  standaloneMarkdownFile?: boolean
  supportDirectories?: readonly string[]
  /** Whether the skill holds a knowledge graph, opened by `knowledge/_graph.md`. */
  knowledgeGraph?: boolean
}

export type KiLinkRubricContext = {
  markdown: string
  relativeTargetExists: (target: string) => boolean
  /** Other skills of the repository this file names in prose and never links, from {@link unlinkedSkillMentions}. */
  unlinkedSkills: readonly UnlinkedSkill[]
}

export type PortabilityRubricContext = {
  markdown: string
  subject: string
  runtimeBinding: boolean
  attributedSourceMaterial: boolean
}

type CheckerImport = {
  entry: string
  specifier: string
  /** A bare package specifier, which an installed skill or compiled `ki` binary cannot resolve. */
  packageImport: boolean
  resolvesInsideScripts: boolean
}

type RubricFamilyModule = {
  collection: string
  source: string | null
  exportsOrderedCollection: boolean
  unexpectedExports: readonly string[]
}

export type KiCheckerRubricContext = {
  imports: readonly CheckerImport[]
  rootSkill: boolean
  declaredSharedModules: readonly string[]
  sharedDependencies: readonly string[]
  legacyLibPresent: boolean
  presentSharedModules: readonly string[]
  rubricModuleExists: boolean
  structuredRubricRequired: boolean
  itemsIndexExists: boolean
  itemsIndexDefinesRules: boolean
  familyModules: readonly RubricFamilyModule[]
  /** Each judgment-only item's review verdict, read by loading the skill's own catalogue. */
  verdicts: JudgmentVerdictEvidence
}

export type JudgmentVerdictEvidence =
  | { state: 'absent' }
  | { state: 'unloadable'; issue: string }
  | { state: 'loaded'; judgmentOnly: number; unreviewed: readonly string[]; invalid: readonly string[] }

export type RubricPublicationRubricContext = RubricPublicationContext

type CollisionTarget = {
  name: string
  description: string
}

/** The repository's lexical trigger cases, when it keeps them. */
export type TriggerCaseEvidence =
  | { state: 'absent' }
  | { state: 'unreadable'; issue: string }
  | { state: 'read'; cases: TriggerCases }

export type CollisionRubricContext = { targets: readonly CollisionTarget[]; triggerCases?: TriggerCaseEvidence }

/** One skill's private-name scan: its hits, and which name sources the scan held. */
export type GeneralMethodRubricContext = {
  hits: readonly PrivateNameHit[]
  /** Whether the repository declares `private_names` names. */
  namesDeclared: boolean
  /** Whether the store roster was read through the registry. */
  rosterRead: boolean
}

export type LongevityRubricContext = RefreshContext

type OwnershipCollision = {
  file: string
  skills: readonly string[]
}

/** One Markdown file of a skill's knowledge graph, as the rubric reads it. */
export type KnowledgeCardEvidence = {
  /** The front-matter `type`, or null when it has none. */
  type: string | null
  /** The front-matter `status`, or null when it has none. */
  status: string | null
  /** Relative link destinations, outside code, that resolve to no file. */
  brokenLinks: readonly string[]
  /** Null without a `## Next` section; otherwise the cards it links, as paths relative to `knowledge/`. */
  next: readonly string[] | null
}

export type KiShapeSkillContext = {
  name: string
  knowledgeIslandsSkill: boolean
  kiKindPresent: boolean
  kiKind: string
  applicabilityPresent: boolean
  applicability: string
  detectsPresent: boolean
  detects: string
  /** The guild the skill declares itself a member of, `ki-guild:`. */
  guildPresent: boolean
  guild: string
  /** The guild a lead skill declares it leads, `ki-leads:`. */
  leadsPresent: boolean
  leads: string
  governanceSkill: boolean
  localGovernanceSource: boolean
  sourceBackpackName?: string
  argumentHint: string | undefined
  hintVerbs: readonly string[]
  scriptNames: readonly string[]
  rubricCatalogue: boolean
  referencePaths: readonly string[]
  /** Every file under the skill's `knowledge/` folder, relative to it: the graph's root definition and its cards. */
  knowledgePaths: readonly string[]
  /** Front-matter ids of the Markdown files under `knowledge/` that declare one, keyed by path relative to it. */
  knowledgeIds: Readonly<Record<string, string>>
  /** What each Markdown file under `knowledge/` says of itself, keyed by path relative to it. */
  knowledgeCards: Readonly<Record<string, KnowledgeCardEvidence>>
  /** The card types the graph's root definition declares in its Card types table. */
  knowledgeCardTypes: readonly string[]
  operatingModesSection: string | null
  bodyModes: ReadonlySet<string>
  operatingModesIntro: string
  flatModeHeadings: readonly string[]
  bareModeHeadings: readonly string[]
  refreshText: string
  retiredExtensionFiles: readonly string[]
  strongGate: boolean
  anchorMentioned: boolean
  rubricReadsAnchor: boolean
  mechanicalRubricCount: number
  hasMechanicalImplementation: boolean
  documentsMechanicalDelegation: boolean
  dependsOnPresent: boolean
  dependsOn: string
  optionalDependsOnPresent: boolean
  optionalDependsOn: string
  /** Declared edges of every sibling skill in the same collection, when the session supplies them. */
  dependencyGraph?: readonly SkillDependencyNode[]
  /** Backticked `ki-*` skill names mentioned in the body, with reliance-cue classification. */
  skillMentions: readonly SkillMention[]
  supportedRuntimesPresent: boolean
  supportedRuntimes: string
  runtimeBinding: boolean
  owns: readonly string[]
  contributes: readonly string[]
  requires: readonly string[]
  implementationSource: string | null
}

export type KiShapeRubricContext = {
  skill: KiShapeSkillContext | null
  ownershipCollisions: readonly OwnershipCollision[]
  addArgumentHintVerbs?: (verbs: readonly string[]) => void
}

export const createKiShapeFrontmatterEvidence = ({
  frontmatter,
  scriptNames,
  localGovernanceSource = false
}: {
  frontmatter: ParsedFrontmatter
  scriptNames: readonly string[]
  localGovernanceSource?: boolean
}): Pick<
  KiShapeSkillContext,
  | 'name'
  | 'knowledgeIslandsSkill'
  | 'kiKindPresent'
  | 'kiKind'
  | 'applicabilityPresent'
  | 'applicability'
  | 'detectsPresent'
  | 'detects'
  | 'guildPresent'
  | 'guild'
  | 'leadsPresent'
  | 'leads'
  | 'governanceSkill'
  | 'localGovernanceSource'
  | 'argumentHint'
  | 'hintVerbs'
  | 'scriptNames'
> => {
  const argumentHint = frontmatter.keys.get('argument-hint')
  const kiKind = (frontmatter.keys.get('ki-kind') ?? '').trim()
  return {
    name: frontmatter.keys.get('name') ?? '',
    knowledgeIslandsSkill: (frontmatter.keys.get('name') ?? '').startsWith('ki-'),
    kiKindPresent: frontmatter.present.has('ki-kind'),
    kiKind,
    applicabilityPresent: frontmatter.present.has('ki-applicability'),
    applicability: (frontmatter.keys.get('ki-applicability') ?? '').trim(),
    detectsPresent: frontmatter.present.has('ki-detects'),
    detects: (frontmatter.keys.get('ki-detects') ?? '').trim(),
    guildPresent: frontmatter.present.has('ki-guild'),
    guild: (frontmatter.keys.get('ki-guild') ?? '').trim(),
    leadsPresent: frontmatter.present.has('ki-leads'),
    leads: (frontmatter.keys.get('ki-leads') ?? '').trim(),
    governanceSkill: !isProcessSkill(kiKind) && kiKind === 'governance',
    localGovernanceSource,
    argumentHint,
    hintVerbs: hintVerbs(argumentHint ?? ''),
    scriptNames
  }
}

const emptyKiShapeSkill: KiShapeSkillContext = {
  name: '',
  knowledgeIslandsSkill: false,
  kiKindPresent: false,
  kiKind: '',
  applicabilityPresent: false,
  applicability: '',
  detectsPresent: false,
  detects: '',
  guildPresent: false,
  guild: '',
  leadsPresent: false,
  leads: '',
  governanceSkill: false,
  localGovernanceSource: false,
  sourceBackpackName: undefined,
  argumentHint: undefined,
  hintVerbs: [],
  scriptNames: [],
  rubricCatalogue: false,
  referencePaths: [],
  knowledgePaths: [],
  knowledgeIds: {},
  knowledgeCards: {},
  knowledgeCardTypes: [],
  operatingModesSection: null,
  bodyModes: new Set(),
  operatingModesIntro: '',
  flatModeHeadings: [],
  bareModeHeadings: [],
  refreshText: '',
  retiredExtensionFiles: [],
  strongGate: false,
  anchorMentioned: false,
  rubricReadsAnchor: false,
  mechanicalRubricCount: 0,
  hasMechanicalImplementation: false,
  documentsMechanicalDelegation: false,
  dependsOnPresent: false,
  dependsOn: '',
  optionalDependsOnPresent: false,
  optionalDependsOn: '',
  dependencyGraph: undefined,
  skillMentions: [],
  supportedRuntimesPresent: false,
  supportedRuntimes: '',
  runtimeBinding: false,
  owns: [],
  contributes: [],
  requires: [],
  implementationSource: null
}

export const createKiShapeContext = ({
  skill,
  ownershipCollisions = [],
  addArgumentHintVerbs
}: {
  skill: Partial<KiShapeSkillContext> | null
  ownershipCollisions?: readonly OwnershipCollision[]
  addArgumentHintVerbs?: (verbs: readonly string[]) => void
}): KiShapeRubricContext => ({
  skill: skill === null ? null : { ...emptyKiShapeSkill, ...skill },
  ownershipCollisions,
  addArgumentHintVerbs
})

type KiSkillsRubricFacets = {
  layout: LayoutRubricContext
  frontmatter: FrontmatterRubricContext
  name: NameRubricContext
  description: DescriptionRubricContext
  optional: OptionalRubricContext
  size: SizeRubricContext
  references: ReferencesRubricContext
  scripts: ScriptsRubricContext
  checker: KiCheckerRubricContext
  rubric: RubricPublicationRubricContext
  link: KiLinkRubricContext
  portability: PortabilityRubricContext
  general: GeneralMethodRubricContext
  shape: KiShapeRubricContext
  collision: CollisionRubricContext
  longevity: LongevityRubricContext
  formats: SkillFormatsRubricContext
}

/** A subject supplies only the evidence facets declared by its applicable families. */
export type KiSkillsRubricContext = Partial<KiSkillsRubricFacets>

/** Fail closed when subject routing does not supply a family's required evidence. */
export const selectKiSkillsContext = <Facet extends keyof KiSkillsRubricFacets>(
  context: KiSkillsRubricContext,
  facet: Facet
): KiSkillsRubricFacets[Facet] => {
  const selected = context[facet]
  if (selected === undefined) throw new Error(`ki-skills subject does not provide ${facet} evidence`)
  return selected
}
