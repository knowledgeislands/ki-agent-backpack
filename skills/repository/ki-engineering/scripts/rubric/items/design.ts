import type { RubricFamily } from '../../shared/rubric.ts'
import { auditEvidence, type DesignRubricContext, type EngineeringRubricContext } from '../contexts/engineering.ts'

export const DESIGN: RubricFamily<EngineeringRubricContext, DesignRubricContext> = {
  code: 'DESIGN',
  title: 'Code design',
  description: 'Comprehension-first modularity and deliberately restrained abstraction.',
  standard: 'standard-engineering.md',
  selectContext: (context) => context.design,
  items: [
    {
      code: 'DESIGN-1',
      title: 'Comprehension-first design',
      description:
        'Code keeps modules cohesive, makes important policies and ordinary control flow clear, and extracts reuse only for a stable shared concept; a shared component or library owns the layout, state and behaviour its consumers have in common, its consumers integrate it through modest configuration and enriching subcomponents, and an interactive product loads what the current view needs and keeps loading, empty and failed states distinct.',
      sources: ['standard-engineering.md#42-engineering-principles-and-code-design-language-neutral'],
      judgment: {
        scope:
          "Source modules, their imports and callers, public boundaries, and the corresponding contract tests; for a shared component or library, its public contract and its consumers' actual integrations; for a user-facing surface, a representative flow and any stated measurements.",
        prompt:
          'Do module boundaries match domain concerns and reasons to change; can a maintainer follow ordinary control flow and policy from clear names and interfaces; and does each shared abstraction retain the same meaning, lifecycle, and error semantics for every caller? Where a library is used in several places, is each integration mostly minor configuration, supplied data or subcomponents that enrich it, rather than code that duplicates what the library does; does core layout, state or behaviour repeated across those consumers point to a missing shared boundary or extension point in the library, while product-specific composition stays with the product; and do consumers meant to match select the same agreed variants? Where the software has a user-facing surface, does it load what the current view needs, reuse unchanged work, keep unrelated controls usable while content arrives, and treat loading, empty and failed as distinct states that each offer a next action, judged against a representative flow with any unverified limit stated rather than a universal threshold?',
        outcomes: ['conforming', 'gap', 'exception'],
        guidance:
          'Split a mixed-responsibility module at a domain seam, simplify or name an obscuring abstraction, or retain documented local duplication where it makes the domain clearer. Where consumers repeat core layout, state or behaviour, raise the missing shared boundary or extension point upstream; no duplication count or line threshold decides this, a wrapper is not a fault in itself, and no extra consumer is manufactured to prove a boundary. Measure a representative flow before proposing a performance budget, and give each distinct state its own explanation and next action.'
      }
    },
    {
      code: 'DESIGN-2',
      title: 'Module boundaries are stated and enforced',
      description:
        'Boundaries the repository relies on — layer direction, logic-free artifact shells, and the seam its tests exercise — are declared as dependency-cruiser rules, cruised over a graph proved to resolve, and covered by a test, run under Vitest or `bun test`, that proves the checker can still fail.',
      sources: ['standard-engineering.md#44-repo-shapes--flat-vs-monorepo-core'],
      mechanical: {
        level: 'FAIL',
        cost: 30,
        remediation: {
          class: 'diagnostic',
          guidance:
            'Restore the contained ruleset and isolated checker, fix graph resolution, or wire a native deliberate-crossing proof through the bare `vitest run` or `bun test` entrypoint. Unsupported runner or workspace execution needs a bounded proof adapter; choosing or rewriting architecture is not an automatic repair.'
        },
        audit: { phase: 'INSPECT', run: (context) => auditEvidence(context.design2, 'FAIL') }
      },
      judgment: {
        scope:
          'Declared module boundaries, selected `.dependency-cruiser.ts` or `.dependency-cruiser.mjs` rules and the roots they cruise, its resolution and transpiler configuration, the script that runs them, and the test that proves the checker still reports violations.',
        prompt:
          'Does every boundary the design depends on have a forbidden rule that a violating import would actually trip, does the cruise cover each root those rules name and resolve the imports they match on, and does a test prove the checker fails on a deliberate violation rather than reporting a clean graph it never read?',
        outcomes: ['conforming', 'gap', 'exception'],
        guidance:
          'State the missing boundary as a forbidden rule, widen the cruise to the roots its rules name, configure resolution and the transpiler so the graph is real, add the failure-proving test with its module floor, or record why a boundary is a convention this repository deliberately leaves unchecked.'
      }
    }
  ]
}
