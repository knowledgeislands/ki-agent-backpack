/**
 * Lexical description trigger cases (COLL-3; SKILL-TEXT a). A repository may keep, at `evals/description-trigger.toml`,
 * realistic prompts each skill should win (`yes`) and near-miss prompts a sibling should win (`no`). Each prompt is
 * scored against every skill's `name` and `description` by deterministic term overlap: stopwords dropped, a light
 * suffix stem, and each shared term weighted by inverse document frequency across the whole skill set, with no length
 * normalisation, so a shorter description is not favoured for being short. A `yes` prompt passes when its skill ranks
 * in the top three; a `no` prompt passes when its skill does not rank first, unless it is listed in
 * `known_lexical_misses` because only meaning, not shared words, routes it correctly.
 *
 * This is not a model-based trigger eval. It shows that tightening a description kept the words that tie a skill to
 * its prompts; it cannot show how a model weighs meaning, synonyms or the skill body, so a pass is necessary evidence,
 * not proof, of correct triggering.
 */

export const TRIGGER_CASES_PATH = 'evals/description-trigger.toml'

export type TriggerCase = { yes: string[]; no: string[]; knownLexicalMisses: string[] }
export type TriggerCases = Record<string, TriggerCase>

const STOP = new Set(
  'a an and are as at be by can do does for from how i in into is it its me my of on or our so that the their then this to we what when where which who whose with without you your please'.split(
    ' '
  )
)

/** Lower-case terms, split on non-alphanumerics, stopwords dropped, one light suffix stripped. */
export function terms(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 1 && !STOP.has(w))
    .map((w) => w.replace(/(ing|ed|es|s)$/, (m, _s, i: number) => (i >= 3 ? '' : m)))
}

/** Skill names ranked best first for a prompt: sum of IDF of the prompt terms each skill's name and description holds. */
export function rank(prompt: string, docs: ReadonlyMap<string, string>): string[] {
  const sets = new Map([...docs].map(([name, text]) => [name, new Set(terms(text))]))
  const idf = (t: string) => {
    let n = 0
    for (const set of sets.values()) if (set.has(t)) n++
    return Math.log(1 + (sets.size - n + 0.5) / (n + 0.5))
  }
  const query = [...new Set(terms(prompt))]
  const score = (name: string) => query.reduce((sum, t) => sum + (sets.get(name)?.has(t) ? idf(t) : 0), 0)
  return [...sets.keys()].sort((a, b) => score(b) - score(a) || a.localeCompare(b))
}

const stringList = (value: unknown, where: string): string[] => {
  if (value === undefined) return []
  if (!Array.isArray(value) || value.some((item) => typeof item !== 'string'))
    throw new Error(`${where} must be an array of strings`)
  return value as string[]
}

/** Parses the cases file: one table per skill with `yes`, `no` and `known_lexical_misses` arrays. */
export function parseTriggerCases(text: string): TriggerCases {
  const parsed = Bun.TOML.parse(text) as Record<string, unknown>
  const cases: TriggerCases = {}
  for (const [skill, value] of Object.entries(parsed)) {
    if (typeof value !== 'object' || value === null || Array.isArray(value))
      throw new Error(`[${skill}] must be a table of yes, no and known_lexical_misses prompts`)
    const entry = value as Record<string, unknown>
    const unknown = Object.keys(entry).filter((key) => !['yes', 'no', 'known_lexical_misses'].includes(key))
    if (unknown.length > 0) throw new Error(`[${skill}] has unknown keys: ${unknown.join(', ')}`)
    const no = stringList(entry.no, `${skill}.no`)
    const knownLexicalMisses = stringList(entry.known_lexical_misses, `${skill}.known_lexical_misses`)
    const stray = knownLexicalMisses.filter((prompt) => !no.includes(prompt))
    if (stray.length > 0) throw new Error(`${skill}.known_lexical_misses lists prompts not in no: ${stray.join('; ')}`)
    cases[skill] = { yes: stringList(entry.yes, `${skill}.yes`), no, knownLexicalMisses }
  }
  return cases
}

export type TriggerResult = {
  skill: string
  kind: 'yes' | 'no'
  prompt: string
  /** The skill's 1-based rank for the prompt; 0 when the skill is not in the collection. */
  position: number
  /** The skill ranked first. */
  first: string
  /** Whether the prompt ranks as its kind requires. */
  ok: boolean
  knownLexicalMiss: boolean
}

/** Every case's result, in file order. `docs` maps each skill name to its `name description` text. */
export function triggerResults(cases: TriggerCases, docs: ReadonlyMap<string, string>): TriggerResult[] {
  return Object.entries(cases).flatMap(([skill, { yes, no, knownLexicalMisses }]) => [
    ...yes.map((prompt) => {
      const ranked = rank(prompt, docs)
      const position = ranked.indexOf(skill) + 1
      return {
        skill,
        kind: 'yes' as const,
        prompt,
        position,
        first: ranked[0] ?? '',
        ok: position > 0 && position <= 3,
        knownLexicalMiss: false
      }
    }),
    ...no.map((prompt) => {
      const ranked = rank(prompt, docs)
      const position = ranked.indexOf(skill) + 1
      return {
        skill,
        kind: 'no' as const,
        prompt,
        position,
        first: ranked[0] ?? '',
        ok: position !== 1,
        knownLexicalMiss: knownLexicalMisses.includes(prompt)
      }
    })
  ])
}
