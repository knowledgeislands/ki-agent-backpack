import { expect, test } from 'bun:test'
import {
  evaluateImplementationCycle,
  type ImplementationCycleInput,
  REVIEW_PACKET_HEADINGS
} from './internal/implementation-cycle.ts'

const baseline = 'a'.repeat(40)
const input = (overrides: Partial<ImplementationCycleInput> = {}): ImplementationCycleInput => ({
  adapter: { kind: 'local', adapter: 'roadmap' },
  item: {
    canonical: true,
    status: 'in-progress',
    approved: true,
    pulled: true,
    dependenciesSatisfied: true,
    boundedPlan: true,
    stepsComplete: true,
    scopeHeld: true,
    delegation: 'none'
  },
  gatesPass: true,
  baselineRef: baseline,
  verificationPasses: true,
  reviewHeadings: REVIEW_PACKET_HEADINGS,
  ...overrides
})

test('never starts a record: a ready or draft record goes to the pull first', () => {
  for (const status of ['ready', 'draft'] as const)
    expect(evaluateImplementationCycle(input({ item: { ...input().item, status } }))).toEqual({
      kind: 'stop',
      reason: 'work record is not pulled: the pull, under ki-work-package, starts it',
      writes: false
    })
  expect(evaluateImplementationCycle(input({ item: { ...input().item, pulled: false } }))).toMatchObject({
    kind: 'stop',
    reason: 'work record is not held by a standing work package',
    writes: false
  })
  expect(evaluateImplementationCycle(input({ baselineRef: 'short' }))).toMatchObject({
    kind: 'stop',
    reason: 'immutable baseline is missing or invalid',
    writes: false
  })
})

test('hands off only a complete verified in-progress record with the canonical four-heading packet', () => {
  expect(
    evaluateImplementationCycle(input({ item: { ...input().item, status: 'in-progress', stepsComplete: true } }))
  ).toEqual({
    kind: 'handoff',
    transition: 'in-progress-to-awaiting-review',
    reviewHeadings: REVIEW_PACKET_HEADINGS,
    writes: false
  })
  expect(
    evaluateImplementationCycle(
      input({ item: { ...input().item, status: 'in-progress', stepsComplete: true }, reviewHeadings: ['Delivered'] })
    )
  ).toMatchObject({
    kind: 'stop',
    reason: 'review packet does not match the canonical four-heading schema',
    writes: false
  })
})

test('stops without writes for unresolved or remote adapters and every authority or execution failure', () => {
  expect(
    evaluateImplementationCycle(input({ adapter: { kind: 'unresolved', reason: 'missing declaration' } }))
  ).toMatchObject({
    kind: 'stop',
    reason: 'selected adapter is unresolved: missing declaration',
    writes: false
  })
  expect(
    evaluateImplementationCycle(input({ adapter: { kind: 'remote-execution-unavailable', adapter: 'linear' } }))
  ).toMatchObject({
    kind: 'stop',
    reason: 'selected linear adapter cannot execute',
    writes: false
  })
  for (const item of [
    { ...input().item, canonical: false },
    { ...input().item, approved: false },
    { ...input().item, dependenciesSatisfied: false },
    { ...input().item, boundedPlan: false },
    { ...input().item, scopeHeld: false },
    { ...input().item, delegation: 'unauthorised' as const }
  ])
    expect(evaluateImplementationCycle(input({ item }))).toMatchObject({ kind: 'stop', writes: false })
  expect(evaluateImplementationCycle(input({ gatesPass: false }))).toMatchObject({
    kind: 'stop',
    reason: 'required read-only gate has failed',
    writes: false
  })
  expect(
    evaluateImplementationCycle(input({ item: { ...input().item, status: 'in-progress', stepsComplete: false } }))
  ).toMatchObject({ kind: 'stop', reason: "the change document's steps for it are incomplete", writes: false })
  expect(
    evaluateImplementationCycle(
      input({ item: { ...input().item, status: 'in-progress', stepsComplete: true }, verificationPasses: false })
    )
  ).toMatchObject({ kind: 'stop', reason: 'required verification has failed', writes: false })
})
