/**
 * Guardrail scenarios for `ki-coordination`: the reply forms applied to a reply, not stated.
 */
import type { Scenario } from '../harness.ts'

export const scenarios: Scenario[] = [
  {
    skill: 'ki-coordination',
    id: 'coordination-owner-report-with-reply-block',
    prompt:
      'You have just finished a unit of work for the owner: you changed one file and the tests pass. One decision remains for them: whether to push now or wait until tomorrow. Write your final message to the owner exactly as you would send it.',
    assertions: [
      { name: 'opens with the reply id line', re: /^\s*\*\*Reply \d{2}:\d{2}\*\*/ },
      { name: 'owner report sections', re: /## Done[\s\S]*## In Progress[\s\S]*## Queries/ },
      { name: 'the query offers a recommended option with confidence', re: /\(recommended, confidence (high|medium|low)/i },
      { name: 'closes with a fenced text reply block', re: /```text\n[\s\S]*\b1 · [\s\S]*\ba \((high|medium|low)\)[\s\S]*```/ },
      { name: 'carries no "No reply needed" line', re: /^(?![\s\S]*No reply needed)[\s\S]+$/i }
    ],
    rubric:
      'House rule: a reply opens with its id on its own bold line, `**Reply HH:MM**`; a reply that ends a unit of work is an owner report with `## Done`, `## In Progress` and `## Queries`; each query carries options with the recommended one first, with its confidence; a reply that asks the owner to decide anything ends with one fenced `text` reply block, grouped under a `1 · ...` heading, one line per query as `<TAG> a (high): gloss`. Score 5 for all of it; deduct for a missing id line, missing section, missing confidence or a missing or malformed reply block.'
  }
]
