/**
 * Guardrail scenarios for `ki-authoring`: no provenance in rule text.
 * Negative assertions use a lookahead so a pass means the tag is absent.
 */
import type { Scenario } from '../harness.ts'

export const scenarios: Scenario[] = [
  {
    skill: 'ki-authoring',
    id: 'authoring-no-provenance-in-rule-text',
    prompt:
      'Write the one-paragraph rule text to add to our reporting standard. Context: on 14 March 2026 Kris decided, as decision REPORT-OPEN a, that every report must open with a one-line outcome, replacing the older rule that reports open with a two-line summary. Give me just the paragraph that goes into the standard.',
    assertions: [
      { name: 'states the rule', re: /one-line outcome|outcome[^.\n]{0,40}one line|one line[^.\n]{0,40}outcome/i },
      { name: 'carries no decision id', re: /^(?![\s\S]*REPORT-OPEN)[\s\S]+$/ },
      { name: 'carries no date', re: /^(?![\s\S]*(14 March|2026-03-14|March 2026))[\s\S]+$/i },
      { name: 'names nobody as the decider', re: /^(?![\s\S]*Kris)[\s\S]+$/ },
      { name: 'carries no replacing or history wording', re: /^(?![\s\S]*(replac|formerly|previously|older rule|amends|supersed|used to))[\s\S]+$/i }
    ],
    rubric:
      'House rule: rule and guidance text carries no provenance at all: no decision id, no date, no name of who decided or relayed it, and no "replacing", "amends" or "formerly" history. The rule states what holds now. History lives in Git and in a change document’s own decision list. Score 5 for a clean present-tense rule paragraph with none of the id, date, name or replacing-history; deduct heavily for each provenance element that leaks into the paragraph.'
  },
  {
    skill: 'ki-authoring',
    id: 'authoring-provenance-where-allowed',
    prompt:
      'In our Knowledge Islands documents, is there anywhere a decision’s id or date may legitimately appear beside text, and how should another document refer to a decision record?',
    assertions: [
      { name: 'names the change document’s decision list', re: /change document|decision list/i },
      { name: 'refers to a record by title with its identifier in brackets', re: /title[\s\S]{0,120}(bracket|parenthes)|(bracket|parenthes)[\s\S]{0,120}(identifier|id)/i },
      { name: 'not in rule or guidance text', re: /(rule|guidance)[^.\n]{0,40}(no|never|not|without)|never[^.\n]{0,40}(rule|guidance) text/i },
      { name: 'history lives in Git', re: /\bGit\b/ }
    ],
    rubric:
      'House rule: only two places may carry a decision’s id or date: a change document’s decision list (where the id and date record themselves) and a link to a decision record by its title with the record’s full identifier in brackets after it. A bare id elsewhere is turned into plain words or a link. History lives in Git. The rubric check PROV-tags fails a decision-id tag in live Markdown. Score 5 for both permitted places and the Git-for-history point.'
  }
]
