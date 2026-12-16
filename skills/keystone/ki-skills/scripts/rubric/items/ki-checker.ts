import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import { judgment } from '../../shared/rubric.ts'
import { type KiCheckerRubricContext, type KiSkillsRubricContext, selectKiSkillsContext } from '../contexts/contexts.ts'

const KI_CHECKER_1: RubricItem<KiCheckerRubricContext> = {
  code: 'KI-CHECKER-1',
  title: 'rubric sessions scope subjects beneath the repository root',
  description:
    '`ki repo audit` and `ki repo conform` pass the repository root to `createSession`. The skill discovers only its governed subjects beneath that root and represents an absent scope explicitly with `NOT_APPLICABLE`; it does not reinterpret the root as its content directory, scan unrelated files, or claim a vacuous pass.',
  sources: [
    'standard-rubric-authoring.md#410-context-and-evidence',
    'standard-rubric-authoring.md#411-host-and-session-boundary'
  ],
  judgment: judgment(
    'Does the rubric session discover only its governed subjects and represent an absent scope explicitly?'
  ),
  verdict: 'judgment'
}

const KI_CHECKER_2: RubricItem<KiCheckerRubricContext> = {
  code: 'KI-CHECKER-2',
  title: 'skill implementation imports remain inside its own payload',
  description:
    "A skill's `scripts/**/*.ts` files contain no static `from`, dynamic `import()`, or CommonJS `require()` relative import that resolves outside its own `scripts/` directory, and no bare package import: only runtime built-ins (`node:*`, Node built-ins, `bun`, `bun:*`) and skill-local relative files are allowed, because an installed skill has no `node_modules` and the compiled `ki` binary cannot resolve packages from disk. A portable rubric dependency is copied into `scripts/shared/rubric.ts`, so every rubric item and context remains typecheckable inside the skill root.",
  sources: ['KI'],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Move the dependency inside the skill payload, replace a package with a runtime built-in such as `Bun.YAML`, materialise an explicitly declared shared module, or remove the import after resolving which component owns that code.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ imports }) => {
        const violations = imports
          .filter((entry) => entry.packageImport || !entry.resolvesInsideScripts)
          .map((entry) => ({
            status: 'VIOLATION' as const,
            message: entry.packageImport
              ? `\`scripts/${entry.entry}\` imports package \`${entry.specifier}\`; use a runtime built-in or a skill-local file`
              : `\`scripts/${entry.entry}\` imports \`${entry.specifier}\`, which resolves outside its own scripts directory`
          }))
        const [first, ...rest] = violations
        return first
          ? [first, ...rest]
          : [{ status: 'PASS', message: 'skill script imports remain inside its own payload' }]
      }
    }
  }
}

const KI_CHECKER_3: RubricItem<KiCheckerRubricContext> = {
  code: 'KI-CHECKER-3',
  title: 'ki-skills publishes the portable rubric contract',
  description:
    '`ki-skills` publishes the sole portable shared dependency, `scripts/shared/rubric.ts`, declared as `ki-shared-modules: [rubric]`. It provides catalogue authoring types for independently installed skills; `ki` owns execution, reporting, and transaction handling. The provider never declares a dependency on itself.',
  sources: ['ADR-KI-HARNESS-SKILLS-011'],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Align ki-skills frontmatter and its owned scripts/shared/rubric.ts with the sole provider contract, removing any self-dependency without overwriting authored module content.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ rootSkill, declaredSharedModules, sharedDependencies, rubricModuleExists }) => {
        if (!rootSkill)
          return [{ status: 'NOT_APPLICABLE', message: 'the audited skill is not the shared rubric-contract provider' }]
        const violations = []
        if (declaredSharedModules.length !== 1 || declaredSharedModules[0] !== 'rubric')
          violations.push({
            status: 'VIOLATION' as const,
            message: '`ki-skills` must expose only `rubric` under `ki-shared-modules:`'
          })
        if (!rubricModuleExists)
          violations.push({
            status: 'VIOLATION' as const,
            message: '`ki-skills` must ship `scripts/shared/rubric.ts` from its own files'
          })
        const selfDependencies = sharedDependencies.filter((dependency) => dependency.startsWith('ki-skills:'))
        if (selfDependencies.length > 0)
          violations.push({
            status: 'VIOLATION' as const,
            message: `\`ki-skills\` must use its owned rubric contract directly, not declare ${selfDependencies.join(', ')}`
          })
        const [first, ...rest] = violations
        return first
          ? [first, ...rest]
          : [{ status: 'PASS', message: 'ki-skills publishes the portable rubric contract' }]
      }
    }
  }
}

const KI_CHECKER_4: RubricItem<KiCheckerRubricContext> = {
  code: 'KI-CHECKER-4',
  title: 'structured rubric items follow the uniform family layout',
  description:
    '`scripts/rubric/items/index.ts` is catalogue wiring only. Each family is imported from one semantic family module, which exports only that complete ordered `RubricFamily`; item constants and helpers remain private. Rule definitions and execution callbacks do not live in the catalogue index.',
  sources: ['standard-rubric-authoring.md#45-rubric-families-and-items'],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Refactor the catalogue index to wiring only and move each rule into the correct semantic family module while preserving criterion order and behaviour.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ structuredRubricRequired, itemsIndexExists, itemsIndexDefinesRules, familyModules }) => {
        if (!structuredRubricRequired)
          return [{ status: 'NOT_APPLICABLE', message: 'the skill does not publish a structured rubric catalogue' }]
        const violations = []
        if (!itemsIndexExists)
          violations.push({ status: 'VIOLATION' as const, message: '`scripts/rubric/items/index.ts` is missing' })
        if (itemsIndexDefinesRules)
          violations.push({
            status: 'VIOLATION' as const,
            message: '`scripts/rubric/items/index.ts` defines rule execution instead of catalogue wiring only'
          })
        if (itemsIndexExists && familyModules.length === 0)
          violations.push({
            status: 'VIOLATION' as const,
            message: 'the rubric catalogue defines no imported family collections'
          })
        for (const family of familyModules) {
          if (family.source === null)
            violations.push({
              status: 'VIOLATION' as const,
              message: `family collection \`${family.collection}\` is not imported from an existing local family module`
            })
          else {
            if (!family.exportsOrderedCollection)
              violations.push({
                status: 'VIOLATION' as const,
                message: `family module for \`${family.collection}\` does not export its ordered collection`
              })
            if (family.unexpectedExports.length > 0)
              violations.push({
                status: 'VIOLATION' as const,
                message: `family module for \`${family.collection}\` exports additional public symbols: ${family.unexpectedExports.join(', ')}`
              })
          }
        }
        const [first, ...rest] = violations
        return first
          ? [first, ...rest]
          : [{ status: 'PASS', message: 'structured rubric items follow the uniform family layout' }]
      }
    }
  }
}

const KI_CHECKER_5: RubricItem<KiCheckerRubricContext> = {
  code: 'KI-CHECKER-5',
  title: 'shared and internal script packaging is explicit',
  description:
    'Private implementation belongs under `scripts/internal/`; cross-skill modules belong under `scripts/shared/`, whose non-test entries must exactly match the modules published through `ki-shared-modules:` or materialised through `ki-shared-dependencies:`.',
  sources: ['KI'],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Classify legacy scripts/lib code as private or shared, relocate it, and reconcile scripts/shared/ with the authored module and dependency declarations.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ declaredSharedModules, legacyLibPresent, presentSharedModules, sharedDependencies }) => {
        const violations = []
        if (legacyLibPresent)
          violations.push({
            status: 'VIOLATION' as const,
            message: 'classify `scripts/lib/` contents as shared or internal'
          })
        const dependencyModules = sharedDependencies
          .map((dependency) => dependency.split(':').at(-1))
          .filter((module): module is string => Boolean(module))
        const declared = [...new Set([...declaredSharedModules, ...dependencyModules])].sort()
        const present = [...new Set(presentSharedModules)].sort()
        if (declared.join('\n') !== present.join('\n'))
          violations.push({
            status: 'VIOLATION' as const,
            message: `\`scripts/shared/\` must exactly match published and materialised modules (declared: ${declared.join(', ') || 'none'}; present: ${present.join(', ') || 'none'})`
          })
        const [first, ...rest] = violations
        return first
          ? [first, ...rest]
          : [{ status: 'PASS', message: 'shared and internal script packaging is explicit' }]
      }
    }
  }
}

const KI_CHECKER_6: RubricItem<KiCheckerRubricContext> = {
  code: 'KI-CHECKER-6',
  title: 'every judgment-only item records its verdict',
  description:
    'Every rubric item with a judgment aspect and no mechanical aspect records a `verdict`: `judgment` where the criterion can never be checked mechanically, or `mechanical-unbuilt` where it is deterministic and its check is not yet built. A hybrid or mechanical item carries none. An item without a verdict is unreviewed and warns, so a later pass reviews only the unreviewed items; a catalogue that does not load, or an unknown or misplaced verdict, also warns.',
  sources: ['standard-rubric-authoring.md#45-rubric-families-and-items'],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        "Review each named item once: set `verdict: 'judgment'` where no deterministic check could decide it, or `verdict: 'mechanical-unbuilt'` where one could but its criticality does not yet warrant building it; drop any verdict on a mechanical or hybrid item."
    },
    audit: {
      phase: 'INSPECT',
      run: ({ structuredRubricRequired, verdicts }) => {
        if (!structuredRubricRequired || verdicts.state === 'absent')
          return [{ status: 'NOT_APPLICABLE', message: 'the skill publishes no structured rubric catalogue' }]
        if (verdicts.state === 'unloadable')
          return [
            {
              status: 'VIOLATION',
              message: `the rubric catalogue could not be loaded to read its verdicts: ${verdicts.issue}`
            }
          ]
        const findings = [
          ...(verdicts.unreviewed.length > 0
            ? [
                {
                  status: 'VIOLATION' as const,
                  message: `${verdicts.unreviewed.length} of ${verdicts.judgmentOnly} judgment-only items are unreviewed, with no verdict: ${verdicts.unreviewed.join(', ')}`
                }
              ]
            : []),
          ...verdicts.invalid.map((issue) => ({ status: 'VIOLATION' as const, message: issue }))
        ]
        const [first, ...rest] = findings
        return first
          ? [first, ...rest]
          : [{ status: 'PASS', message: `all ${verdicts.judgmentOnly} judgment-only items record a verdict` }]
      }
    }
  }
}

export const KI_CHECKER: RubricFamily<KiSkillsRubricContext, KiCheckerRubricContext> = {
  code: 'KI-CHECKER',
  title: 'Knowledge Islands rubric contract',
  description: 'Knowledge Islands catalogue, session, and packaging responsibilities.',
  standard: 'standard-rubric-authoring.md',
  selectContext: (context: KiSkillsRubricContext) => selectKiSkillsContext(context, 'checker'),
  items: [KI_CHECKER_1, KI_CHECKER_2, KI_CHECKER_3, KI_CHECKER_4, KI_CHECKER_5, KI_CHECKER_6]
}
