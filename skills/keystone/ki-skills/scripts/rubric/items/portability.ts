import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import {
  type KiSkillsRubricContext,
  type PortabilityRubricContext,
  selectKiSkillsContext
} from '../contexts/contexts.ts'
import { unqualifiedRuntimeAssumptions } from '../contexts/portability.ts'

const PORT_1: RubricItem<PortabilityRubricContext> = {
  code: 'PORT-1',
  title: 'portable contracts make runtime assumptions explicit',
  description:
    'Portable guidance has no unqualified vendor, runtime, or runtime-home reference. Put runtime text under a `Runtime binding` heading, as a runtime reference in a family lead does, declare a dedicated runtime-binding skill, attribute source material, as `sources.md` and the graph cards of a knowledge skill do, or compare multiple runtimes explicitly.',
  sources: ['KI'],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Decide whether each runtime reference is policy, a binding, source attribution, or comparison, then qualify or relocate it without changing the portable contract.'
    },
    audit: {
      phase: 'INSPECT',
      run: (context) => {
        const findings = unqualifiedRuntimeAssumptions(context).map(({ line, reference }) => ({
          status: 'VIOLATION' as const,
          message: `line ${line}: unqualified runtime reference to ${reference} — move it to a Runtime binding section, attribute it as source material, or compare runtimes explicitly`
        }))
        return findings.length > 0
          ? [findings[0] as (typeof findings)[number], ...findings.slice(1)]
          : [{ status: 'PASS', message: 'portable contracts make runtime assumptions explicit' }]
      }
    }
  }
}

export const PORTABILITY: RubricFamily<KiSkillsRubricContext, PortabilityRubricContext> = {
  code: 'PORT',
  title: 'Runtime portability',
  description: 'Portable contracts make runtime-specific boundaries explicit.',
  standard: 'standard-knowledge-islands.md#44-runtime-portability',
  selectContext: (context: KiSkillsRubricContext) => selectKiSkillsContext(context, 'portability'),
  items: [PORT_1]
}
