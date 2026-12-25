import { expect, test } from 'bun:test'
import {
  type AcceptanceCycleInput,
  evaluateAcceptanceCycle,
  failsPathTest,
  type QuickLaneConditions,
  REVIEW_PACKET_HEADINGS
} from './internal/acceptance-cycle.ts'

const input = (overrides: Partial<AcceptanceCycleInput> = {}): AcceptanceCycleInput => ({
  adapter: { kind: 'local', adapter: 'roadmap', root: 'docs/roadmap/items' },
  item: {
    kind: 'delivery',
    id: 'KI-HARNESS-001',
    canonical: true,
    pathWithinRoot: true,
    status: 'awaiting-review',
    stepsComplete: true,
    deliveryEvidencePresent: true,
    reviewHeadings: REVIEW_PACKET_HEADINGS
  },
  authority: { kind: 'human', explicitApproval: true },
  housekeeping: { kind: 'none' },
  ...overrides
})

const cancelItem = (overrides: Partial<Extract<AcceptanceCycleInput['item'], { kind: 'cancel' }>> = {}) => ({
  kind: 'cancel' as const,
  id: 'KI-HARNESS-002',
  canonical: true,
  pathWithinRoot: true,
  status: 'triage' as const,
  resolution: 'rejected' as const,
  cancellationEvidence: 'The concern is no longer applicable.',
  repository: { code: 'KI-HARNESS', areas: [] },
  targetId: null,
  replacementRepository: null,
  ...overrides
})

test('accepts one canonical awaiting-review record with explicit human authority without writes', () => {
  expect(evaluateAcceptanceCycle(input())).toEqual({
    kind: 'accept',
    transition: 'awaiting-review-to-done',
    templateUpdate: null,
    writes: false
  })
})

test('accepts a record still carrying the earlier six-part packet, and stops on any other', () => {
  const item = input().item
  const legacy = [
    'Delivered',
    'Change Summary',
    'Verification',
    'Outstanding concerns',
    'Post-change review',
    'Mini recap'
  ]
  expect(
    evaluateAcceptanceCycle(input({ item: { ...item, reviewHeadings: legacy } as AcceptanceCycleInput['item'] })).kind
  ).toBe('accept')
  expect(
    evaluateAcceptanceCycle(
      input({ item: { ...item, reviewHeadings: ['Verification'] } as AcceptanceCycleInput['item'] })
    ).kind
  ).toBe('stop')
})

test('accepts a recorded grant naming a frozen wave closure and reconciles one successful housekeeping run', () => {
  expect(
    evaluateAcceptanceCycle(
      input({
        authority: {
          kind: 'grant',
          recorded: true,
          namesClosure: true,
          waveUnchanged: true,
          waveItemIds: ['KI-HARNESS-001']
        },
        housekeeping: {
          kind: 'accepted',
          activeRun: 'KI-HARNESS-001',
          itemId: 'KI-HARNESS-001',
          templateMatches: true,
          scheduledFor: '2026-08-12',
          completedOn: '2026-08-15',
          reviewedRevision: { ref: 'a'.repeat(40), verified: true }
        }
      })
    )
  ).toEqual({
    kind: 'accept',
    transition: 'awaiting-review-to-done',
    templateUpdate: { lastRun: '2026-08-15', lastRunRef: 'a'.repeat(40), activeRun: null },
    writes: false
  })
})

test('housekeeping completion requires actual completion and verified reviewed-revision evidence', () => {
  const accepted = {
    kind: 'accepted' as const,
    activeRun: 'KI-HARNESS-001',
    itemId: 'KI-HARNESS-001',
    templateMatches: true,
    scheduledFor: '2026-08-12',
    completedOn: '2026-08-15',
    commitThreshold: 100,
    reviewedRevision: { ref: 'a'.repeat(40), verified: true }
  }
  for (const housekeeping of [
    { ...accepted, completedOn: null },
    { ...accepted, completedOn: '2026-02-30' },
    { ...accepted, reviewedRevision: null },
    { ...accepted, reviewedRevision: { ref: 'a'.repeat(40), verified: false } },
    { ...accepted, reviewedRevision: { ref: 'HEAD', verified: true } },
    { ...accepted, itemId: 'wrong-id' }
  ])
    expect(evaluateAcceptanceCycle(input({ housekeeping }))).toMatchObject({ kind: 'stop', writes: false })
  expect(
    evaluateAcceptanceCycle(
      input({ housekeeping: { ...accepted, commitThreshold: undefined, reviewedRevision: null } })
    )
  ).toMatchObject({
    kind: 'accept',
    templateUpdate: { lastRun: '2026-08-15', lastRunRef: null, activeRun: null },
    writes: false
  })
})

test('cancels any explicitly approved open record without delivery evidence or writes', () => {
  for (const status of ['triage', 'draft', 'ready', 'in-progress', 'awaiting-review'] as const)
    expect(evaluateAcceptanceCycle(input({ item: cancelItem({ status }) }))).toEqual({
      kind: 'cancel',
      transition: 'open-to-cancelled',
      resolution: 'rejected',
      targetId: null,
      replacementRepository: null,
      writes: false
    })
  expect(evaluateAcceptanceCycle(input({ item: cancelItem({ resolution: 'obsolete' }) }))).toMatchObject({
    kind: 'cancel',
    resolution: 'obsolete'
  })
  // Returned work went back to ideas: ## Cancelled names where it waits, and it takes no target.
  expect(evaluateAcceptanceCycle(input({ item: cancelItem({ resolution: 'returned' }) }))).toMatchObject({
    kind: 'cancel',
    resolution: 'returned',
    targetId: null
  })
  expect(
    evaluateAcceptanceCycle(input({ item: cancelItem({ resolution: 'returned', targetId: 'KI-HARNESS-001' }) }))
  ).toMatchObject({ kind: 'stop', reason: 'returned cancellation must not name a target record' })
  for (const resolution of ['duplicate', 'merged', 'superseded'] as const)
    expect(
      evaluateAcceptanceCycle(
        input({ item: cancelItem({ resolution, targetId: 'KI-HARNESS-001', cancellationEvidence: 'Owned there.' }) })
      )
    ).toEqual({
      kind: 'cancel',
      transition: 'open-to-cancelled',
      resolution,
      targetId: 'KI-HARNESS-001',
      replacementRepository: null,
      writes: false
    })
  for (const targetId of ['KI-HARNESS-GOV-1001', 'KI-HARNESS-SKILLS-012'])
    expect(
      evaluateAcceptanceCycle(
        input({
          item: cancelItem({
            resolution: 'superseded',
            repository: { code: 'KI-HARNESS', areas: ['GOV', 'SKILLS'] },
            targetId,
            cancellationEvidence: 'Replaced here.'
          })
        })
      )
    ).toMatchObject({ kind: 'cancel', targetId })
})

test('cancels a replacement held in another repository with no target, named in plain words', () => {
  for (const resolution of ['duplicate', 'merged', 'superseded'] as const)
    expect(
      evaluateAcceptanceCycle(
        input({
          item: cancelItem({
            resolution,
            replacementRepository: 'tools-ki',
            cancellationEvidence:
              'Approved by Alder. The work-item parser change now lives in tools-ki, as its own work.'
          })
        })
      )
    ).toEqual({
      kind: 'cancel',
      transition: 'open-to-cancelled',
      resolution,
      targetId: null,
      replacementRepository: 'tools-ki',
      writes: false
    })
  expect(
    evaluateAcceptanceCycle(
      input({
        item: cancelItem({
          resolution: 'superseded',
          replacementRepository: 'tools-ki',
          cancellationEvidence: 'Replaces KI-HARNESS-001 here; the parser change now lives in tools-ki.'
        })
      })
    )
  ).toMatchObject({ kind: 'cancel', replacementRepository: 'tools-ki' })
})

test('refuses a foreign target and a cross-repository replacement that cites an identifier or link', () => {
  const superseded = (overrides: Parameters<typeof cancelItem>[0]) =>
    evaluateAcceptanceCycle(input({ item: cancelItem({ resolution: 'superseded', ...overrides }) }))
  for (const targetId of ['5GE-P2-001', 'KI-TOOLS-012', 'KI-HARNESSX-012'])
    expect(superseded({ targetId, cancellationEvidence: 'Replaced there.' })).toMatchObject({
      kind: 'stop',
      reason:
        "superseded cancellation target must name a record in this repository; name another repository's work in plain words in ## Cancelled",
      writes: false
    })
  expect(
    superseded({
      repository: { code: 'KI-HARNESS', areas: ['GOV'] },
      targetId: 'KI-HARNESS-WEB-012',
      cancellationEvidence: 'Replaced there.'
    })
  ).toMatchObject({ kind: 'stop', reason: expect.stringContaining('must name a record in this repository') })
  expect(
    superseded({ targetId: 'KI-HARNESS-001', replacementRepository: 'tools-ki', cancellationEvidence: 'In tools-ki.' })
  ).toMatchObject({
    kind: 'stop',
    reason: 'superseded cancellation names either a target record in this repository or another repository, not both'
  })
  for (const replacementRepository of [null, ' '])
    expect(superseded({ replacementRepository, cancellationEvidence: 'Replaced elsewhere.' })).toMatchObject({
      kind: 'stop',
      reason:
        'superseded cancellation must name a target record in this repository or the repository holding the replacing work'
    })
  expect(
    superseded({ replacementRepository: 'KI-HARNESS', cancellationEvidence: 'Replaced in KI-HARNESS.' })
  ).toMatchObject({
    kind: 'stop',
    reason: 'superseded cancellation of work in this repository must name its target record'
  })
  expect(superseded({ replacementRepository: 'tools-ki', cancellationEvidence: 'Replaced elsewhere.' })).toMatchObject({
    kind: 'stop',
    reason: 'superseded cancellation evidence must name the repository holding the replacing work'
  })
  for (const cancellationEvidence of [
    'Replaced by KI-TOOLS-012 in tools-ki.',
    'Replaced in tools-ki by [the parser record](../tools-ki/docs/roadmap/parser.md).',
    'Replaced in tools-ki: https://github.com/knowledgeislands/tools-ki/issues/1'
  ])
    expect(superseded({ replacementRepository: 'tools-ki', cancellationEvidence })).toMatchObject({
      kind: 'stop',
      reason:
        "superseded cancellation evidence must describe another repository's work in plain words, with no identifier or link"
    })
  expect(
    evaluateAcceptanceCycle(
      input({ item: cancelItem({ replacementRepository: 'tools-ki', cancellationEvidence: 'Moot in tools-ki.' }) })
    )
  ).toMatchObject({ kind: 'stop', reason: 'rejected cancellation must not name a replacing repository' })
})

test('requires an open record, exact human authority and complete cancellation evidence', () => {
  for (const status of ['done', 'cancelled'] as const)
    expect(evaluateAcceptanceCycle(input({ item: cancelItem({ status }) }))).toMatchObject({
      kind: 'stop',
      reason: `only an open record can be cancelled, not ${status}`
    })
  expect(
    evaluateAcceptanceCycle(
      input({
        item: cancelItem(),
        authority: {
          kind: 'grant',
          recorded: true,
          namesClosure: true,
          waveUnchanged: true,
          waveItemIds: ['KI-HARNESS-002']
        }
      })
    )
  ).toMatchObject({ kind: 'stop', reason: 'exact explicit human approval is required for cancellation' })
  expect(
    evaluateAcceptanceCycle(input({ item: cancelItem(), authority: { kind: 'human', explicitApproval: false } }))
  ).toMatchObject({ kind: 'stop', reason: 'exact explicit human approval is required for cancellation' })
  expect(evaluateAcceptanceCycle(input({ item: cancelItem({ cancellationEvidence: ' ' }) }))).toMatchObject({
    kind: 'stop',
    reason: 'cancellation evidence is required'
  })
  expect(evaluateAcceptanceCycle(input({ item: cancelItem({ targetId: 'KI-HARNESS-001' }) }))).toMatchObject({
    kind: 'stop',
    reason: 'rejected cancellation must not name a target record'
  })
  for (const resolution of ['duplicate', 'merged', 'superseded'] as const) {
    expect(evaluateAcceptanceCycle(input({ item: cancelItem({ resolution, targetId: ' ' }) }))).toMatchObject({
      kind: 'stop',
      reason: `${resolution} cancellation target must not be empty`
    })
    expect(
      evaluateAcceptanceCycle(input({ item: cancelItem({ resolution, targetId: 'not-canonical' }) }))
    ).toMatchObject({
      kind: 'stop',
      reason: `${resolution} cancellation target must be a canonical work-item identifier`
    })
    expect(
      evaluateAcceptanceCycle(input({ item: cancelItem({ resolution, targetId: 'KI-HARNESS-002' }) }))
    ).toMatchObject({
      kind: 'stop',
      reason: `${resolution} cancellation target must differ from the cancelled record`
    })
  }
  expect(
    evaluateAcceptanceCycle(
      input({
        item: cancelItem(),
        housekeeping: { kind: 'disposition', activeRun: 'KI-HARNESS-002', itemId: 'KI-HARNESS-002' }
      })
    )
  ).toMatchObject({ kind: 'stop', reason: 'cancellation cannot reconcile housekeeping state' })
})

test('stops without writes for unsupported adapters, invalid evidence, and unapproved closure', () => {
  expect(
    evaluateAcceptanceCycle(input({ adapter: { kind: 'unresolved', reason: 'missing declaration' } }))
  ).toMatchObject({
    kind: 'stop',
    reason: 'selected adapter is unresolved: missing declaration',
    writes: false
  })
  expect(
    evaluateAcceptanceCycle(input({ adapter: { kind: 'remote-execution-unavailable', adapter: 'linear' } }))
  ).toMatchObject({
    kind: 'stop',
    reason: 'selected linear adapter cannot accept',
    writes: false
  })
  const delivery = input().item
  if (delivery.kind !== 'delivery') throw new Error('expected delivery fixture')
  for (const item of [
    { ...delivery, canonical: false },
    { ...delivery, pathWithinRoot: false },
    { ...delivery, status: 'in-progress' as const },
    { ...delivery, stepsComplete: false },
    { ...delivery, deliveryEvidencePresent: false },
    { ...delivery, reviewHeadings: ['Delivered'] }
  ])
    expect(evaluateAcceptanceCycle(input({ item }))).toMatchObject({ kind: 'stop', writes: false })
  expect(evaluateAcceptanceCycle(input({ authority: { kind: 'human', explicitApproval: false } }))).toMatchObject({
    kind: 'stop',
    reason: 'explicit human approval, a recorded grant naming this closure or the quick lane is required',
    writes: false
  })
  expect(
    evaluateAcceptanceCycle(
      input({
        authority: {
          kind: 'grant',
          recorded: true,
          namesClosure: true,
          waveUnchanged: false,
          waveItemIds: ['KI-HARNESS-001']
        }
      })
    )
  ).toMatchObject({ kind: 'stop', writes: false })
})

const allConditions: QuickLaneConditions = {
  evidence: true,
  checksPass: true,
  independentReview: true,
  gitReversible: true,
  pathTest: true,
  noRiskFlag: true,
  notDeliveredByGovernor: true
}
const quickLane = (overrides: Partial<Extract<AcceptanceCycleInput['authority'], { kind: 'quick-lane' }>> = {}) => ({
  kind: 'quick-lane' as const,
  boundaryRecorded: true,
  paused: false,
  conditions: allConditions,
  touchedPaths: [
    'skills/keystone/ki-work/scripts/internal/acceptance-cycle.ts',
    'docs/roadmap/items/KI-HARNESS-001.md'
  ],
  skillDirectories: ['skills/keystone/ki-work'],
  ...overrides
})

test('the quick lane accepts a delivery for the owner only when all seven conditions hold', () => {
  expect(evaluateAcceptanceCycle(input({ authority: quickLane() }))).toEqual({
    kind: 'accept',
    transition: 'awaiting-review-to-done',
    templateUpdate: null,
    writes: false
  })
  for (const condition of Object.keys(allConditions) as (keyof QuickLaneConditions)[])
    expect(
      evaluateAcceptanceCycle(input({ authority: quickLane({ conditions: { ...allConditions, [condition]: false } }) }))
    ).toMatchObject({ kind: 'stop', writes: false })
})

test('the path test keeps every piece of skill text and agent instruction out of the quick lane', () => {
  const skills = ['skills/keystone/ki-work', './.claude/skills/local/']
  for (const path of [
    'skills/keystone/ki-work/SKILL.md',
    'skills/keystone/ki-work/references/standard-acceptance.md',
    'skills/keystone/ki-work/assets/design/model.md',
    'skills/keystone/ki-work/templates/record.md',
    'skills/keystone/ki-work/knowledge/_graph.md',
    '.claude/skills/local/assets/template.md',
    'AGENTS.md',
    'packages/demo/CLAUDE.md'
  ])
    expect(failsPathTest(path, skills)).toBe(true)
  for (const path of [
    'skills/keystone/ki-work/scripts/internal/acceptance-cycle.ts',
    'skills/keystone/ki-work-extra/assets/model.md',
    'claude/skills/local/assets/template.md',
    'docs/assets/diagram.svg',
    'README.md'
  ])
    expect(failsPathTest(path, skills)).toBe(false)
  expect(failsPathTest('references/standard.md', ['.'])).toBe(true)
  expect(
    evaluateAcceptanceCycle(
      input({ authority: quickLane({ touchedPaths: ['skills/keystone/ki-work/assets/design/model.md'] }) })
    )
  ).toMatchObject({ kind: 'stop', writes: false })
})

test('the quick lane stops when unrecorded or paused, and never cancels', () => {
  expect(evaluateAcceptanceCycle(input({ authority: quickLane({ boundaryRecorded: false }) }))).toMatchObject({
    kind: 'stop',
    writes: false
  })
  expect(evaluateAcceptanceCycle(input({ authority: quickLane({ paused: true }) }))).toMatchObject({
    kind: 'stop',
    writes: false
  })
  expect(evaluateAcceptanceCycle(input({ item: cancelItem(), authority: quickLane() }))).toMatchObject({
    kind: 'stop',
    reason: 'exact explicit human approval is required for cancellation'
  })
})

test('advances last-run only for accepted completion and requires an explicit recovery action for a non-successful run', () => {
  const accepted = {
    kind: 'accepted' as const,
    activeRun: 'wrong-id',
    itemId: 'KI-HARNESS-001',
    templateMatches: true,
    scheduledFor: '2026-08-12',
    completedOn: '2026-08-15',
    reviewedRevision: { ref: 'a'.repeat(40), verified: true }
  }
  expect(evaluateAcceptanceCycle(input({ housekeeping: accepted }))).toMatchObject({
    kind: 'stop',
    reason: 'linked housekeeping completion evidence is incomplete',
    writes: false
  })
  for (const outcome of ['failed', 'abandoned', 'superseded'] as const)
    expect(
      evaluateAcceptanceCycle(
        input({
          housekeeping: { kind: 'non-successful', outcome, activeRun: 'KI-HARNESS-001', itemId: 'KI-HARNESS-001' }
        })
      )
    ).toMatchObject({
      kind: 'stop',
      reason: 'non-successful housekeeping work retains its active link pending explicit disposition or replacement',
      writes: false
    })
  expect(
    evaluateAcceptanceCycle(
      input({ housekeeping: { kind: 'disposition', activeRun: 'KI-HARNESS-001', itemId: 'KI-HARNESS-001' } })
    )
  ).toEqual({
    kind: 'clear-housekeeping-link',
    templateUpdate: { activeRun: null, lastRunUnchanged: true },
    writes: false
  })
  expect(
    evaluateAcceptanceCycle(
      input({
        housekeeping: {
          kind: 'replacement',
          activeRun: 'KI-HARNESS-001',
          itemId: 'KI-HARNESS-001',
          replacementRun: 'KI-HARNESS-002',
          replacementMatches: true
        }
      })
    )
  ).toEqual({
    kind: 'replace-housekeeping-link',
    templateUpdate: { activeRun: 'KI-HARNESS-002', lastRunUnchanged: true },
    writes: false
  })
  expect(
    evaluateAcceptanceCycle(
      input({
        housekeeping: {
          kind: 'replacement',
          activeRun: 'KI-HARNESS-001',
          itemId: 'KI-HARNESS-001',
          replacementRun: 'KI-HARNESS-001',
          replacementMatches: true
        }
      })
    )
  ).toMatchObject({ kind: 'stop', reason: 'housekeeping replacement evidence is incomplete', writes: false })
})
