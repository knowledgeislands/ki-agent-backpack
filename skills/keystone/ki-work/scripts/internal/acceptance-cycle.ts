import { workIdentifier, workIdentifierSource } from '../shared/work-identifiers.ts'

export const REVIEW_PACKET_HEADINGS = [
  'Delivered',
  'Verification',
  'Outstanding concerns',
  'Post-change review'
] as const
/** The earlier six-part packet, which an in-flight record may still carry and which closes like the current one. */
const LEGACY_REVIEW_PACKET_HEADINGS = [
  'Delivered',
  'Change Summary',
  'Verification',
  'Outstanding concerns',
  'Post-change review',
  'Mini recap'
] as const

const WORK_ITEM_ID_RE = workIdentifier()
const EMBEDDED_WORK_ITEM_ID_RE = new RegExp(`(?<![A-Z0-9-])${workIdentifierSource()}(?![A-Z0-9-])`, 'g')
const LINK_RE = /\]\(|https?:\/\//

export type AcceptanceAdapter =
  | { kind: 'local'; adapter: 'roadmap'; root: 'docs/roadmap/items' }
  | { kind: 'remote-execution-unavailable'; adapter: 'linear' }
  | { kind: 'unresolved'; reason: string }

export type ClosureAuthority =
  | { kind: 'human'; explicitApproval: boolean }
  | {
      kind: 'grant'
      recorded: boolean
      namesClosure: boolean
      waveUnchanged: boolean
      waveItemIds: readonly string[]
    }
  | {
      /** The owner's recorded quick lane, in which the territory's governor accepts a delivered record for the owner. */
      kind: 'quick-lane'
      /** The lane is recorded by its scope, its date and where it was given, and its rule text is in place. */
      boundaryRecorded: boolean
      /** A reopen has paused the lane and the owner has not yet said it resumes. */
      paused: boolean
      conditions: QuickLaneConditions
      /** Every repository path the delivery touches, which the path test's mechanical part checks. */
      touchedPaths: readonly string[]
      /** The repository's skill folders, each a directory holding a `SKILL.md`, relative to the repository root. */
      skillDirectories: readonly string[]
    }

/** The seven conditions the quick lane requires, every one checked afresh against the record. */
export type QuickLaneConditions = {
  evidence: boolean
  checksPass: boolean
  independentReview: boolean
  gitReversible: boolean
  pathTest: boolean
  noRiskFlag: boolean
  notDeliveredByGovernor: boolean
}

export type HousekeepingCompletion =
  | { kind: 'none' }
  | {
      kind: 'accepted'
      activeRun: string | null
      itemId: string
      templateMatches: boolean
      scheduledFor: string | null
      completedOn: string | null
      reviewedRevision: { ref: string; verified: boolean } | null
      commitThreshold?: number
    }
  | {
      kind: 'non-successful'
      outcome: 'failed' | 'abandoned' | 'superseded'
      activeRun: string | null
      itemId: string
    }
  | { kind: 'disposition'; activeRun: string | null; itemId: string }
  | {
      kind: 'replacement'
      activeRun: string | null
      itemId: string
      replacementRun: string
      replacementMatches: boolean
    }

export type CancelResolution = 'obsolete' | 'rejected' | 'duplicate' | 'merged' | 'superseded' | 'returned'

const TARGETED_RESOLUTIONS: ReadonlySet<CancelResolution> = new Set(['duplicate', 'merged', 'superseded'])
const OPEN_STATUSES: ReadonlySet<string> = new Set(['triage', 'draft', 'ready', 'in-progress', 'awaiting-review'])

export type AcceptanceCycleItem =
  | {
      kind: 'delivery'
      id: string
      canonical: boolean
      pathWithinRoot: boolean
      status: 'triage' | 'draft' | 'ready' | 'in-progress' | 'awaiting-review' | 'done' | 'cancelled'
      stepsComplete: boolean
      deliveryEvidencePresent: boolean
      reviewHeadings: readonly string[]
    }
  | {
      kind: 'cancel'
      id: string
      canonical: boolean
      pathWithinRoot: boolean
      status: 'triage' | 'draft' | 'ready' | 'in-progress' | 'awaiting-review' | 'done' | 'cancelled'
      resolution: CancelResolution
      cancellationEvidence: string
      /** The selected repository's `repo_code` and declared issuing areas, which bound a local target. */
      repository: { code: string; areas: readonly string[] }
      /** A same-repository replacing record, for duplicate, merged or superseded. */
      targetId: string | null
      /** The repository holding replacing work elsewhere, named in plain words instead of a target. */
      replacementRepository: string | null
    }

export type AcceptanceCycleInput = {
  adapter: AcceptanceAdapter
  item: AcceptanceCycleItem
  authority: ClosureAuthority
  housekeeping: HousekeepingCompletion
}

export type AcceptanceCycleOutcome =
  | { kind: 'accept'; transition: 'awaiting-review-to-done'; templateUpdate: null; writes: false }
  | {
      kind: 'accept'
      transition: 'awaiting-review-to-done'
      templateUpdate: { lastRun: string; lastRunRef: string | null; activeRun: null }
      writes: false
    }
  | { kind: 'clear-housekeeping-link'; templateUpdate: { activeRun: null; lastRunUnchanged: true }; writes: false }
  | {
      kind: 'replace-housekeeping-link'
      templateUpdate: { activeRun: string; lastRunUnchanged: true }
      writes: false
    }
  | {
      kind: 'cancel'
      transition: 'open-to-cancelled'
      resolution: CancelResolution
      targetId: string | null
      replacementRepository: string | null
      writes: false
    }
  | { kind: 'stop'; reason: string; writes: false }

const sameHeadings = (headings: readonly string[], expected: readonly string[]): boolean =>
  headings.length === expected.length && headings.every((heading, index) => heading === expected[index])

const matchesReviewPacket = (headings: readonly string[]): boolean =>
  sameHeadings(headings, REVIEW_PACKET_HEADINGS) || sameHeadings(headings, LEGACY_REVIEW_PACKET_HEADINGS)

/** A skill's text, beside its `SKILL.md`: its references, its templates and other assets, and its knowledge graph. */
const SKILL_TEXT_FOLDERS = ['references', 'assets', 'templates', 'knowledge'] as const

/** Agent instruction files, which carry rules wherever they sit. */
const AGENT_INSTRUCTION_FILES = new Set(['SKILL.md', 'AGENTS.md', 'CLAUDE.md'])

/**
 * The path test's mechanical part: a path fails it when it is a `SKILL.md`, an `AGENTS.md` or a `CLAUDE.md`, or lies
 * under a skill's `references/`, `assets/`, `templates/` or `knowledge/`, so that no skill text enters the quick lane.
 * The test's other exclusions, such as rosters, Decision Records and publishing setup, stay with the governor's check.
 */
export const failsPathTest = (path: string, skillDirectories: readonly string[]): boolean => {
  if (AGENT_INSTRUCTION_FILES.has(path.split('/').pop() ?? '')) return true
  return skillDirectories.some((directory) => {
    const root = directory.replace(/^\.(?:\/|$)|\/+$/g, '')
    return SKILL_TEXT_FOLDERS.some((folder) => path.startsWith(root ? `${root}/${folder}/` : `${folder}/`))
  })
}

const closureAuthorised = (authority: ClosureAuthority, itemId: string): boolean => {
  if (authority.kind === 'human') return authority.explicitApproval
  if (authority.kind === 'quick-lane')
    return (
      authority.boundaryRecorded &&
      !authority.paused &&
      Object.values(authority.conditions).every(Boolean) &&
      !authority.touchedPaths.some((path) => failsPathTest(path, authority.skillDirectories))
    )
  return (
    authority.recorded && authority.namesClosure && authority.waveUnchanged && authority.waveItemIds.includes(itemId)
  )
}

/** An identifier names a record of this repository: its code and, when areas are declared, one declared area. */
const isLocalIdentifier = (id: string, repository: { code: string; areas: readonly string[] }): boolean => {
  if (!id.startsWith(`${repository.code}-`)) return false
  const rest = id.slice(repository.code.length + 1)
  if (!repository.areas.length) return /^\d{3,}$/.test(rest)
  const [area, serial, ...extra] = rest.split('-')
  return repository.areas.includes(area as string) && /^\d{3,}$/.test(serial ?? '') && !extra.length
}

type CancelItem = Extract<AcceptanceCycleItem, { kind: 'cancel' }>

/** Why a targeted resolution's replacement is not acceptable, or null when it is. */
const targetedReplacementProblem = (item: CancelItem): string | null => {
  const { resolution, targetId, replacementRepository, repository, cancellationEvidence } = item
  if (targetId !== null) {
    if (!targetId.trim()) return `${resolution} cancellation target must not be empty`
    if (!WORK_ITEM_ID_RE.test(targetId))
      return `${resolution} cancellation target must be a canonical work-item identifier`
    if (targetId === item.id) return `${resolution} cancellation target must differ from the cancelled record`
    if (!isLocalIdentifier(targetId, repository))
      return `${resolution} cancellation target must name a record in this repository; name another repository's work in plain words in ## Cancelled`
    if (replacementRepository !== null)
      return `${resolution} cancellation names either a target record in this repository or another repository, not both`
    return null
  }
  if (!replacementRepository?.trim())
    return `${resolution} cancellation must name a target record in this repository or the repository holding the replacing work`
  if (replacementRepository.trim().toUpperCase() === repository.code)
    return `${resolution} cancellation of work in this repository must name its target record`
  if (!cancellationEvidence.toLowerCase().includes(replacementRepository.trim().toLowerCase()))
    return `${resolution} cancellation evidence must name the repository holding the replacing work`
  const foreignIds = [...cancellationEvidence.matchAll(EMBEDDED_WORK_ITEM_ID_RE)].filter(
    ([id]) => !isLocalIdentifier(id, repository)
  )
  if (foreignIds.length || LINK_RE.test(cancellationEvidence))
    return `${resolution} cancellation evidence must describe another repository's work in plain words, with no identifier or link`
  return null
}

export const evaluateAcceptanceCycle = ({
  adapter,
  item,
  authority,
  housekeeping
}: AcceptanceCycleInput): AcceptanceCycleOutcome => {
  if (adapter.kind === 'unresolved')
    return { kind: 'stop', reason: `selected adapter is unresolved: ${adapter.reason}`, writes: false }
  if (adapter.kind === 'remote-execution-unavailable')
    return {
      kind: 'stop',
      reason: `selected ${adapter.adapter} adapter cannot accept`,
      writes: false
    }
  if (!item.canonical || !item.pathWithinRoot)
    return { kind: 'stop', reason: 'work record is not canonical beneath the selected adapter root', writes: false }

  if (item.kind === 'cancel') {
    if (!OPEN_STATUSES.has(item.status))
      return { kind: 'stop', reason: `only an open record can be cancelled, not ${item.status}`, writes: false }
    if (housekeeping.kind !== 'none')
      return { kind: 'stop', reason: 'cancellation cannot reconcile housekeeping state', writes: false }
    if (authority.kind !== 'human' || !authority.explicitApproval)
      return { kind: 'stop', reason: 'exact explicit human approval is required for cancellation', writes: false }
    if (!item.cancellationEvidence.trim())
      return { kind: 'stop', reason: 'cancellation evidence is required', writes: false }
    if (!TARGETED_RESOLUTIONS.has(item.resolution)) {
      if (item.targetId !== null)
        return { kind: 'stop', reason: `${item.resolution} cancellation must not name a target record`, writes: false }
      if (item.replacementRepository !== null)
        return {
          kind: 'stop',
          reason: `${item.resolution} cancellation must not name a replacing repository`,
          writes: false
        }
    } else {
      const problem = targetedReplacementProblem(item)
      if (problem) return { kind: 'stop', reason: problem, writes: false }
    }
    return {
      kind: 'cancel',
      transition: 'open-to-cancelled',
      resolution: item.resolution,
      targetId: item.targetId,
      replacementRepository: item.replacementRepository,
      writes: false
    }
  }

  if (housekeeping.kind === 'non-successful')
    return {
      kind: 'stop',
      reason: 'non-successful housekeeping work retains its active link pending explicit disposition or replacement',
      writes: false
    }
  if (housekeeping.kind === 'disposition') {
    if (housekeeping.activeRun !== item.id)
      return { kind: 'stop', reason: 'housekeeping disposition does not name the active run', writes: false }
    return {
      kind: 'clear-housekeeping-link',
      templateUpdate: { activeRun: null, lastRunUnchanged: true },
      writes: false
    }
  }
  if (housekeeping.kind === 'replacement') {
    if (
      housekeeping.activeRun !== item.id ||
      !housekeeping.replacementMatches ||
      housekeeping.replacementRun === item.id
    )
      return { kind: 'stop', reason: 'housekeeping replacement evidence is incomplete', writes: false }
    return {
      kind: 'replace-housekeeping-link',
      templateUpdate: { activeRun: housekeeping.replacementRun, lastRunUnchanged: true },
      writes: false
    }
  }

  if (item.status !== 'awaiting-review')
    return { kind: 'stop', reason: 'work record is not awaiting review', writes: false }
  if (!item.stepsComplete) return { kind: 'stop', reason: 'approved plan steps are incomplete', writes: false }
  if (!item.deliveryEvidencePresent) return { kind: 'stop', reason: 'delivery evidence is incomplete', writes: false }
  if (!matchesReviewPacket(item.reviewHeadings))
    return { kind: 'stop', reason: 'review packet does not match the canonical four-heading schema', writes: false }
  if (!closureAuthorised(authority, item.id))
    return {
      kind: 'stop',
      reason: 'explicit human approval, a recorded grant naming this closure or the quick lane is required',
      writes: false
    }

  if (housekeeping.kind === 'accepted') {
    const validDate = (value: string | null): value is string => {
      if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
      const date = new Date(`${value}T00:00:00.000Z`)
      return Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === value
    }
    const revision = housekeeping.reviewedRevision
    if (
      housekeeping.activeRun !== item.id ||
      housekeeping.itemId !== item.id ||
      !housekeeping.templateMatches ||
      !validDate(housekeeping.scheduledFor) ||
      !validDate(housekeeping.completedOn) ||
      (housekeeping.commitThreshold !== undefined && revision === null) ||
      (revision !== null && (!revision.verified || !/^(?:[0-9a-f]{40}|[0-9a-f]{64})$/.test(revision.ref)))
    )
      return { kind: 'stop', reason: 'linked housekeeping completion evidence is incomplete', writes: false }
    return {
      kind: 'accept',
      transition: 'awaiting-review-to-done',
      templateUpdate: { lastRun: housekeeping.completedOn, lastRunRef: revision?.ref ?? null, activeRun: null },
      writes: false
    }
  }
  return { kind: 'accept', transition: 'awaiting-review-to-done', templateUpdate: null, writes: false }
}
