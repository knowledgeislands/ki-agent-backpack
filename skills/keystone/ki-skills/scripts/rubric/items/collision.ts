import type { AuditOutcome, RubricFamily, RubricItem } from '../../shared/rubric.ts'
import { judgment } from '../../shared/rubric.ts'
import { type CollisionRubricContext, type KiSkillsRubricContext, selectKiSkillsContext } from '../contexts/contexts.ts'
import { TRIGGER_CASES_PATH, triggerResults } from '../contexts/description-trigger.ts'

const triggerPhrases = (description: string): string[] => {
  const phrases = new Set<string>()
  const quoted = /"([^"]{2,})"/g
  let match: RegExpExecArray | null
  // biome-ignore lint/suspicious/noAssignInExpressions: standard regex-exec loop
  while ((match = quoted.exec(description)) !== null) {
    const phrase = (match[1] as string).toLowerCase().replace(/\s+/g, ' ').trim()
    if (phrase) phrases.add(phrase)
  }
  return [...phrases]
}

const COLL_1: RubricItem<CollisionRubricContext> = {
  code: 'COLL-1',
  title: 'quoted trigger phrases are not shared across skills',
  description:
    '_Shared triggers._ Within a set of ≥ 2 skills, no two `description`s declare the **same quoted trigger phrase** (WARN — a shared trigger signals scopes that overlap and need separating).',
  sources: ['COMMUNITY', 'ki-agent-backpack README'],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Decide which skill owns each shared trigger, redesign the competing scopes, and add reciprocal off-ramps only where genuine adjacency remains.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ targets }) => {
        if (targets.length < 2)
          return [{ status: 'NOT_APPLICABLE', message: 'fewer than two skill descriptions to compare' }]
        const byPhrase = new Map<string, Set<string>>()
        for (const target of targets)
          for (const phrase of triggerPhrases(target.description)) {
            if (!byPhrase.has(phrase)) byPhrase.set(phrase, new Set())
            byPhrase.get(phrase)?.add(target.name)
          }
        const violations = [...byPhrase]
          .filter(([, skills]) => skills.size > 1)
          .map(([phrase, skills]) => ({
            status: 'VIOLATION' as const,
            message: `trigger "${phrase}" is shared by ${[...skills].sort().join(', ')} — confirm each names the other as an off-ramp (COLL-2)`
          }))
          .sort((left, right) => left.message.localeCompare(right.message))
        const [firstViolation, ...remainingViolations] = violations
        return firstViolation
          ? [firstViolation, ...remainingViolations]
          : [{ status: 'PASS', message: 'no quoted trigger phrases are shared across skills' }]
      }
    }
  }
}

const COLL_2: RubricItem<CollisionRubricContext> = {
  code: 'COLL-2',
  title: 'adjacent skills have non-overlapping scope and reciprocal off-ramps',
  description:
    "_Non-overlapping scope by design, with a reciprocal off-ramp where adjacency remains._ The first guard is **design**: skills are scoped so they don't compete for the same request, and each `description` is primarily **self-scoped** (what it does, and briefly what it doesn't). Where two skills are nonetheless genuinely adjacent, **each** description names the other as the off-ramp — the reciprocal pattern (`ki-repo-mcp` ↔ `ki-skills`); a one-directional guard is a half-fix. A COLL-1 hit means the scopes overlap and the **design** needs fixing first, before any off-ramp papers over it.",
  sources: ['standard-knowledge-islands.md §4.3', 'ki-agent-backpack README'],
  judgment: judgment(
    'Do adjacent skills have non-overlapping scopes and reciprocal off-ramps where their requests are genuinely adjacent?'
  ),
  verdict: 'judgment'
}

const COLL_3: RubricItem<CollisionRubricContext> = {
  code: 'COLL-3',
  title: 'description trigger cases rank their skill',
  description: `_Lexical trigger cases._ Where the repository keeps cases at \`${TRIGGER_CASES_PATH}\`, every skill they name is in the collection, each \`yes\` prompt ranks its skill in the top three and each \`no\` near-miss prompt does not rank its skill first, scoring every \`name\` and \`description\` by inverse-document-frequency term overlap. A near miss listed in \`known_lexical_misses\` is reported, not failed, because only meaning routes it. A lexical pass is necessary evidence, not proof, of correct triggering.`,
  sources: ['standard-knowledge-islands.md §4.3', 'SKILL-TEXT a'],
  mechanical: {
    level: 'FAIL',
    heuristic: true,
    remediation: {
      class: 'diagnostic',
      guidance:
        'Restore the words that tie the description to its prompts, or separate the sibling scopes it now shares; correct an unrealistic case, and list a near miss only meaning can route under `known_lexical_misses`.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ targets, triggerCases }) => {
        if (!triggerCases || triggerCases.state === 'absent')
          return [{ status: 'NOT_APPLICABLE', message: `no description trigger cases at ${TRIGGER_CASES_PATH}` }]
        if (triggerCases.state === 'unreadable')
          return [{ status: 'VIOLATION', message: `${TRIGGER_CASES_PATH} cannot be read: ${triggerCases.issue}` }]
        const docs = new Map(targets.map(({ name, description }) => [name, `${name} ${description}`]))
        const outcomes: AuditOutcome[] = Object.keys(triggerCases.cases)
          .filter((skill) => !docs.has(skill))
          .map((skill) => ({ status: 'VIOLATION', message: `${skill} has trigger cases but is not in the collection` }))
        const results = triggerResults(triggerCases.cases, docs).filter(({ skill }) => docs.has(skill))
        for (const result of results) {
          if (result.ok && result.knownLexicalMiss)
            outcomes.push({
              status: 'INFO',
              message: `${result.skill} no longer ranks first for its known lexical miss; drop it from known_lexical_misses: ${result.prompt}`
            })
          if (result.ok) continue
          outcomes.push(
            result.kind === 'yes'
              ? {
                  status: 'VIOLATION',
                  message: `${result.skill} ranks ${result.position}, not in the top three, for: ${result.prompt}`
                }
              : result.knownLexicalMiss
                ? {
                    status: 'INFO',
                    message: `${result.skill} ranks first for its known lexical miss: ${result.prompt}`
                  }
                : {
                    status: 'VIOLATION',
                    message: `${result.skill} ranks first for the near miss: ${result.prompt}`
                  }
          )
        }
        if (!outcomes.some(({ status }) => status === 'VIOLATION'))
          outcomes.unshift({
            status: 'PASS',
            message: `${results.length} trigger cases across ${Object.keys(triggerCases.cases).length} skills rank as expected`
          })
        return outcomes
      }
    }
  }
}

export const COLLISION: RubricFamily<KiSkillsRubricContext, CollisionRubricContext> = {
  code: 'COLL',
  title: 'Cross-skill collision',
  description: 'Selection boundaries across a set of skills.',
  standard: 'standard-knowledge-islands.md#43-cross-skill-collision',
  selectContext: (context: KiSkillsRubricContext) => selectKiSkillsContext(context, 'collision'),
  items: [COLL_1, COLL_2, COLL_3]
}
