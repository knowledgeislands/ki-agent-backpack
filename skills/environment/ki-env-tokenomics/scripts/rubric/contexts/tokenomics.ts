import { resolve } from 'node:path'
import type {
  AuditOutcome,
  RubricContextOptions,
  RubricPublicationContext,
  RubricSession
} from '../../shared/rubric.ts'
import { type ClaudeContext, claudeContext } from './claude.ts'
import { type CodexEvidenceContext, codexContext } from './codex.ts'
import { readRuntimeDeclaration } from './runtimes.ts'

const outcome = (status: AuditOutcome['status'], message: string, level?: 'FAIL' | 'WARN'): AuditOutcome =>
  status === 'VIOLATION' ? { status, message, ...(level ? { level } : {}) } : { status, message }

const one = (value: AuditOutcome): readonly AuditOutcome[] => [value]
const object = (value: unknown): Record<string, unknown> | undefined =>
  value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : undefined

const MODEL_TYPES = new Set(['frontier', 'reasoning', 'standard', 'fast'])
const BUDGETS = new Set(['instructions', 'memory_index', 'skills_surface', 'mcp_servers', 'total'])

export type TokenomicsConfigContext = {
  readonly validates: readonly AuditOutcome[]
  readonly budgetPolicy: readonly AuditOutcome[]
  readonly modelPurpose: readonly AuditOutcome[]
  readonly routing: readonly AuditOutcome[]
}

export type TokenomicsRubricContext = {
  readonly rubric: RubricPublicationContext
  readonly config: TokenomicsConfigContext
  /** The `claude` runtime reference's evidence. */
  readonly claude: ClaudeContext
  /** The `chatgpt` runtime reference's evidence. */
  readonly codex: CodexEvidenceContext
}

export const createTokenomicsSession = ({
  repository,
  configuration,
  publication
}: RubricContextOptions): RubricSession<TokenomicsRubricContext> => {
  const table = object(configuration)
  const unknown = Object.keys(table ?? {}).filter(
    (key) =>
      ![
        'headroom',
        'context_window_tokens',
        'preferred_model_type',
        'claude_evidence',
        'chatgpt_evidence',
        'budgets',
        'model_tier_bindings'
      ].includes(key)
  )
  const invalid: string[] = []
  if (table?.headroom !== undefined && !['required', 'recommended', 'off'].includes(String(table.headroom)))
    invalid.push('headroom')
  if (
    table?.context_window_tokens !== undefined &&
    (!Number.isInteger(table.context_window_tokens) || Number(table.context_window_tokens) <= 0)
  )
    invalid.push('context_window_tokens')
  if (table?.preferred_model_type !== undefined && !MODEL_TYPES.has(String(table.preferred_model_type)))
    invalid.push('preferred_model_type')
  for (const key of ['claude_evidence', 'chatgpt_evidence'])
    if (table?.[key] !== undefined && typeof table[key] !== 'boolean') invalid.push(key)
  if (table?.budgets !== undefined && !object(table.budgets)) invalid.push('budgets')
  if (table?.model_tier_bindings !== undefined && !object(table.model_tier_bindings))
    invalid.push('model_tier_bindings')
  for (const [key, value] of Object.entries(object(table?.budgets) ?? {}))
    if (!BUDGETS.has(key) || typeof value !== 'number' || value <= 0) invalid.push(`budgets.${key}`)
  for (const [key, value] of Object.entries(object(table?.model_tier_bindings) ?? {}))
    if (!MODEL_TYPES.has(key) || typeof value !== 'string' || !value.trim()) invalid.push(`model_tier_bindings.${key}`)
  const repo = resolve(repository)
  const runtimes = readRuntimeDeclaration(repo)
  const context: TokenomicsRubricContext = {
    rubric: { publication },
    claude: claudeContext(repo, runtimes, table?.claude_evidence === true),
    codex: codexContext(repo, runtimes, table?.chatgpt_evidence === true),
    config: {
      validates: invalid.length
        ? one(outcome('VIOLATION', `Malformed [skills.ki-env-tokenomics] value(s): ${invalid.join(', ')}`, 'FAIL'))
        : unknown.length
          ? one(outcome('VIOLATION', `Unknown [skills.ki-env-tokenomics] key(s): ${unknown.join(', ')}`, 'WARN'))
          : one(outcome('PASS', 'Selected repository [skills.ki-env-tokenomics] configuration validates down.')),
      budgetPolicy: one(
        outcome(
          'INFO',
          'Declared policy: budget overages are guide-rail WARNs; no measurement or overage was observed.'
        )
      ),
      modelPurpose: one(
        outcome(
          'INFO',
          'Declared policy: frontier, reasoning, standard, and fast are portable purposes; no effective model was observed.'
        )
      ),
      routing: one(
        outcome(
          'INFO',
          'Declared policy routes standing-surface findings to artifact owners and runtime references; no attribution was observed.'
        )
      )
    }
  }
  return {
    subjects: [
      {
        families: ['CFG', 'POL', 'SNAP'],
        subject: '[skills.ki-env-tokenomics]',
        context: () => context
      },
      { families: ['CLAUDESURF', 'CLAUDERUN', 'CODEXSURF', 'CODEXNA'], subject: repo, context: () => context },
      { families: ['RUBRIC'], subject: '[skills.ki-env-tokenomics]', context: () => context }
    ],
    proposal: () => ({ writes: [] })
  }
}
