import type { RubricFamily } from '../../shared/rubric.ts'
import { auditEvidence, type EngineeringRubricContext, type ReviewRubricContext } from '../contexts/engineering.ts'

export const REVIEW: RubricFamily<EngineeringRubricContext, ReviewRubricContext> = {
  code: 'REVIEW',
  title: 'Change-aware consistency review',
  description: 'Advisory evidence for a focused review of accumulated code changes.',
  standard: 'standard-engineering.md',
  selectContext: (context) => context.review,
  items: [
    {
      code: 'REVIEW-1',
      title: 'Change-aware consistency review',
      description:
        'Git trailers may identify the newest usable review boundary, but a reviewer decides whether the change since that boundary warrants a focused consistency review, which judges the actual change against its agreed purpose and keeps its conclusions within the evidence.',
      sources: ['standard-engineering.md#43-change-aware-consistency-review'],
      mechanical: {
        level: 'WARN',
        remediation: {
          class: 'diagnostic',
          guidance:
            'Treat unavailable trailer evidence as unavailable, not as a freshness signal; inspect the explicit Git range before deciding whether to record a new review.'
        },
        audit: { phase: 'INSPECT', run: (context) => auditEvidence(context.review1, 'WARN') }
      },
      judgment: {
        scope:
          'The newest usable KI-Consistency-Review trailer block, its exclusive-base-to-result Git range, the stated scope, and the affected source, public surfaces, and contract tests; the agreed brief and accepted changes the range implements, the reference where one exists, and the checks actually run.',
        prompt:
          "Does the accumulated change since the explicit boundary warrant a focused review; if it does, do module structure, naming, ownership, duplication, and public-surface treatment remain coherent in the examined range and scope? Does the change stay within the agreed intent, with any extra guarantee or scope change agreed rather than assumed, and with filtering, exclusion or access behaviour following an explicit requirement rather than introduced incidentally? Does each finding compare the actual change with the agreed reference where one exists, state the requested outcome, observed difference, evidence and smallest correction, and separate direct observation from source reasoning and unverified assumption? Were the checks proportionate to the phase and the change, is what was and was not checked stated without a focused check standing for a full pass, and was the evidence gathered without disturbing the user's working environment?",
        outcomes: ['not warranted', 'consistent', 'follow-up:<canonical-work-item-id>'],
        guidance:
          'Do not record a review when it is not warranted. Bound each conclusion by its evidence: a screenshot establishes no performance claim, and a local finding establishes no system-wide guarantee. When a review completes, put one final Base, Scope, Outcome trailer block on its outcome commit: use consistent, or follow-up:<canonical-work-item-id> and create that ordinary work item.'
      }
    }
  ]
}
