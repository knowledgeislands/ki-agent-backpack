import type { AuditOutcome, RubricFamily, RubricItem } from '../../shared/rubric.ts'
import type { CodexContext, CodexDefinition } from '../contexts/codex.ts'
import { CODEX_KEY, undeclaredRuntime } from '../contexts/runtimes.ts'
import type { SubagentsContext } from '../contexts/session.ts'

const STANDARD = 'standard-runtime-chatgpt.md'
const fields = new Set([
  'name',
  'description',
  'developer_instructions',
  'model',
  'model_reasoning_effort',
  'model_reasoning_summary',
  'model_verbosity',
  'features',
  'skills'
])
const nested: Readonly<Record<string, ReadonlySet<string>>> = {
  features: new Set(['shell_tool', 'apps', 'plugins', 'memories', 'request_permissions_tool']),
  skills: new Set(['config', 'bundled', 'include_instructions'])
}
const unsupportedKeys = (values: ReadonlyMap<string, unknown>): string[] =>
  [...values.entries()].flatMap(([key, value]) => {
    if (!fields.has(key)) return [key]
    const allowed = nested[key]
    if (!allowed) return []
    if (!value || typeof value !== 'object' || Array.isArray(value)) return [key]
    return Object.keys(value)
      .filter((child) => !allowed.has(child))
      .map((child) => `${key}.${child}`)
  })
const blocked = (context: CodexContext): readonly AuditOutcome[] | null => {
  if (!context.declared) return [undeclaredRuntime('chatgpt-codex', CODEX_KEY, '.codex/agents')]
  if (context.unsafePath)
    return [
      {
        status: 'VIOLATION',
        message: 'The Codex source path is unreadable, non-physical, or a symbolic link.',
        subject: context.unsafePath
      }
    ]
  if (context.rootState === 'absent')
    return [
      {
        status: 'NOT_APPLICABLE',
        message:
          'No candidate Codex source payload exists at .codex/agents/. Publication and activation remain unavailable.',
        subject: '.codex/agents'
      }
    ]
  if (context.rootState === 'unsafe')
    return [{ status: 'VIOLATION', message: '.codex/agents is not a physical directory.', subject: '.codex/agents' }]
  if (!context.definition)
    return [
      {
        status: 'NOT_APPLICABLE',
        message: 'No physical Codex source definition is available.',
        subject: '.codex/agents'
      }
    ]
  return null
}
const source = (definition: CodexDefinition): string => definition.file
const CODEX_1: RubricItem<CodexContext> = {
  code: 'CODEX-1',
  title: 'Parseable physical TOML',
  description: 'Each candidate is a physical TOML file with a parseable root table.',
  sources: [`${STANDARD}#411-source-format`, 'CODEX'],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance: 'Repair the candidate source through its owner; do not publish it from this audit.'
    },
    audit: {
      phase: 'INSPECT',
      run: (context) => {
        const unavailable = blocked(context)
        if (unavailable) return unavailable
        const definition = context.definition as CodexDefinition
        return [
          {
            status: definition.parseError ? 'VIOLATION' : 'PASS',
            message: definition.parseError
              ? `TOML does not parse: ${definition.parseError}`
              : 'Physical TOML source shape is valid.',
            subject: source(definition)
          }
        ]
      }
    }
  }
}
const CODEX_2: RubricItem<CodexContext> = {
  code: 'CODEX-2',
  title: 'Required `chatgpt-codex` fields',
  description: 'name, description, and developer_instructions are non-empty strings.',
  sources: [`${STANDARD}#412-required-fields`, 'CODEX'],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance: 'Add the required `chatgpt-codex` fields through the source-payload owner.'
    },
    audit: {
      phase: 'PRIMARY',
      run: (context) => {
        const unavailable = blocked(context)
        if (unavailable || !context.definition || context.definition.parseError)
          return unavailable ?? [{ status: 'NOT_APPLICABLE', message: 'Malformed TOML cannot provide field evidence.' }]
        const missing = ['name', 'description', 'developer_instructions'].filter((field) => {
          const value = context.definition?.values.get(field)
          return typeof value !== 'string' || !value.trim()
        })
        return [
          {
            status: missing.length ? 'VIOLATION' : 'PASS',
            message: missing.length
              ? `Codex source requires non-empty string ${missing.join(', ')}.`
              : 'Required Codex fields are present.',
            subject: source(context.definition)
          }
        ]
      }
    }
  }
}
const CODEX_3: RubricItem<CodexContext> = {
  code: 'CODEX-3',
  title: 'Supported custom-agent keys',
  description: 'The root table contains only documented custom-agent projection keys.',
  sources: [`${STANDARD}#413-supported-keys`, 'CODEX'],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance: 'Remove or route an unsupported key through the source-payload owner.'
    },
    audit: {
      phase: 'PRIMARY',
      run: (context) => {
        const unavailable = blocked(context)
        if (unavailable || !context.definition || context.definition.parseError)
          return unavailable ?? [{ status: 'NOT_APPLICABLE', message: 'Malformed TOML cannot provide key evidence.' }]
        const unsupported = unsupportedKeys(context.definition.values)
        return [
          {
            status: unsupported.length ? 'VIOLATION' : 'PASS',
            message: unsupported.length
              ? `Unsupported Codex keys: ${unsupported.join(', ')}.`
              : 'All keys are supported custom-agent projection keys.',
            subject: source(context.definition)
          }
        ]
      }
    }
  }
}
const CODEX_4: RubricItem<CodexContext> = {
  code: 'CODEX-4',
  title: 'Unique source names',
  description: 'Candidate source definitions do not duplicate a declared name.',
  sources: [`${STANDARD}#411-source-format`],
  mechanical: {
    level: 'FAIL',
    remediation: { class: 'diagnostic', guidance: 'Resolve the duplicate through the source-payload owner.' },
    audit: {
      phase: 'DERIVED',
      run: (context) => {
        const unavailable = blocked(context)
        if (unavailable || !context.definition || context.definition.parseError) return unavailable ?? []
        const name = context.definition.values.get('name')
        const duplicates =
          typeof name === 'string'
            ? context.definitions.filter((candidate) => candidate.values.get('name') === name).length
            : 0
        return [
          {
            status: duplicates > 1 ? 'VIOLATION' : 'PASS',
            message: duplicates > 1 ? `Codex source name "${name}" is duplicated.` : 'Codex source name is unique.',
            subject: source(context.definition)
          }
        ]
      }
    }
  }
}
export const CODEX: RubricFamily<SubagentsContext, CodexContext> = {
  code: 'CODEX',
  title: '`chatgpt-codex` runtime binding',
  description:
    'Where the repository declares the `chatgpt-codex` runtime, holds its sources or sets `chatgpt_sources`, native TOML source shape only; no host publication or activation assurance.',
  standard: STANDARD,
  selectContext: ({ codex }) => codex,
  items: [CODEX_1, CODEX_2, CODEX_3, CODEX_4]
}
