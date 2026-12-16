import { judgment, type RubricFamily } from '../../shared/rubric.ts'
import type { GranolaRubricContext } from '../contexts/granola.ts'

export const RETIRE = {
  code: 'RETIRE',
  title: 'Granola source retirement',
  standard: 'standard-granola-acquisition.md',
  description: 'Separate release authority, complete evidence gate, manual fallback.',
  selectContext: (context) => context,
  items: [
    {
      code: 'RETIRE-1',
      title: 'retirement separately authorised',
      description:
        'Reads and confirmed additive markers remain separate from retirement, which requires every evidence gate, a current exact manifest, and immediate human approval.',
      sources: ['standard-granola-acquisition.md#49-source-retirement'],
      judgment: judgment(
        'Does the proposed retirement refuse every missing or stale gate and fall back to a manual manifest when no safe API exists?'
      ),
      verdict: 'judgment'
    }
  ]
} satisfies RubricFamily<GranolaRubricContext, GranolaRubricContext>
