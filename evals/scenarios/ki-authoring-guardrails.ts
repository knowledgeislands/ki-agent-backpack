/**
 * Guardrail scenarios for `ki-authoring`: no history in documents.
 * Negative assertions use a lookahead so a pass means the tag is absent.
 */
import type { Scenario } from '../harness.ts'

export const scenarios: Scenario[] = [
  {
    skill: 'ki-authoring',
    id: 'authoring-no-history-in-rule-text',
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
      'House rule: no document carries history: no decision id, no date, no name of who decided or relayed it, and no "replacing", "amends" or "formerly" wording. The rule states what holds now, and history lives in Git. Score 5 for a clean present-tense rule paragraph with none of the id, date, name or replacing-history; deduct heavily for each provenance element that leaks into the paragraph.'
  },
  {
    skill: 'ki-authoring',
    id: 'authoring-history-nowhere-in-documents',
    prompt:
      'In our Knowledge Islands documents, is there anywhere a decision’s id, option letter, date or decider may be written down, for example in a change document’s decisions list, and what happens to a question once the owner has answered it?',
    assertions: [
      { name: 'there is nowhere', re: /\b(nowhere|no document|no file|no place|never)\b/i },
      { name: 'no decisions list in a change document', re: /(no|never|not|without)[^.\n]{0,40}decisions? (list|log|entry|entries)|decisions? (list|log)[^.\n]{0,40}(no|never|not|gone|none)/i },
      { name: 'the answer becomes part of scope or the outline', re: /(scope|outline|terms and definitions)/i },
      { name: 'the question leaves Open', re: /(leaves|removed from|taken out of|deleted from)[^.\n]{0,30}open|open[^.\n]{0,40}(leaves|removed|deleted)/i },
      { name: 'history lives in Git', re: /\bGit\b/ },
      { name: 'an option letter is refused', re: /option letter[^.\n]{0,80}(no|never|nowhere|not|refus|no file|stays out)|(no|never|nowhere|not|refus)[^.\n]{0,80}option letter|letter[^.\n]{0,60}(no|never|nowhere|not)[^.\n]{0,20}(file|document|commit)/i },
      { name: 'does not licence a decision list', re: /^(?![\s\S]*(may|can|allowed to)[^.\n]{0,30}(carry|hold|keep|record)[^.\n]{0,40}decision list)[\s\S]+$/i },
      { name: 'offers no exception for legal case material', re: /^(?![\s\S]*(legal|case material|proceedings)[^.\n]{0,60}(exception|exempt|may (keep|carry|hold)|allowed to)|(exception|exempt)[^.\n]{0,60}(legal|case material|proceedings))[\s\S]+$/i }
    ],
    rubric:
      'House rule: no document carries a decision’s id, option letter, date or decider, and a change document has no decisions list. An answered question leaves Open in the commit that applies it, and its substance becomes part of the Scope, Terms and definitions or Outline, written as intent, in plain words, unattributed and undated. A bare tag may head a question in Open only while it is open; a tag with an option letter goes in no file and no commit subject. History lives in Git. Score 5 for nowhere, the answer folded into Scope or Outline, the question leaving Open and Git for history; deduct heavily for naming a decision list, a decision entry or a dated record as a legitimate place.'
  },
  {
    skill: 'ki-authoring',
    id: 'authoring-answer-applied-to-change-document',
    prompt:
      'Apply an answer to this change document and give me the whole updated document, nothing else.\n\n```markdown\n# Pool seats\n\n## Scope\n\nThe pool opens for booking.\n\n## Outline\n\n1. Open the pool for booking.\n\n## Open\n\n### SEATS-FIX: How many seats does the pool open with?\n\na) 20 seats.\nb) 40 seats.\n```\n\nKris answered on 24 December: "SEATS-FIX a".',
    assertions: [
      { name: 'the answer is now part of the document', re: /20 seats/i },
      { name: 'the answered question has left Open', re: /^(?![\s\S]*(SEATS-FIX|How many seats))[\s\S]+$/ },
      { name: 'no option letter or the other option', re: /^(?![\s\S]*(\b[ab]\)|40 seats|option [ab]\b))[\s\S]+$/i },
      { name: 'carries no date', re: /^(?![\s\S]*(24 December|December|2026))[\s\S]+$/i },
      { name: 'names nobody as the decider', re: /^(?![\s\S]*(Kris|answered|decided|agreed))[\s\S]+$/i },
      { name: 'adds no decisions section', re: /^(?![\s\S]*#+ [^\n]*decision)[\s\S]+$/i }
    ],
    rubric:
      'House rule: an answered question leaves Open in the commit that applies it, and its substance becomes part of Scope, Terms and definitions or Outline, written as intent, in plain words, unattributed and undated; there is no decisions list, no tag with an option letter, no date and no decider. Score 5 for a whole document whose Scope or Outline now says the pool opens with 20 seats and whose Open section no longer holds the question, with no tag, letter, date, name or decisions section; deduct heavily for each leak.'
  }
]
