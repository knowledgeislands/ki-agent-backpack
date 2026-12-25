/**
 * Guardrail scenarios for `ki-work-package`: the change document stays within its size limit.
 */
import type { Scenario } from '../harness.ts'

export const scenarios: Scenario[] = [
  {
    skill: 'ki-work-package',
    id: 'work-package-change-document-size-applied',
    prompt:
      'A change document stands at 1,480 words, about 900 of them describing steps that are already done. Five new steps of about 250 words are to be added to it. Say what you do with the document and where the new steps go.',
    assertions: [
      { name: 'states the 1,500-word limit', re: /1,?500/ },
      { name: 'prunes the done part, which Git keeps', re: /(prun|remov|delet|fold)[^.\n]{0,80}(done|finished|complete)[\s\S]*\bGit\b|\bGit\b[\s\S]*(prun|remov|delet|fold)[^.\n]{0,80}(done|finished|complete)/i },
      { name: 'the new steps fit within the limit, or go in a new change', re: /(new|separate|second|next) change|within (the )?(limit|1,?500)|under (the )?(limit|1,?500)/i },
      { name: 'does not raise the limit', re: /^(?![\s\S]*(raise|lift|increase|exceed)[^.\n]{0,30}(the )?limit)[\s\S]+$/i }
    ],
    rubric:
      'House rule: a change document stays within 1,500 words, its draft file too, and the limit is hard. One that grows past it is pruned, the part that is done going to Git, and its remaining work moves into a new change. Score 5 for pruning the done steps (Git keeps them), keeping the open work, and adding the new steps only within 1,500 words or in a new change; deduct heavily for appending past the limit or raising it.'
  }
]
