/** Guardrail scenarios for `ki-decision-records`: prefixes, collection root, amend before new. */
import type { Scenario } from '../harness.ts'

export const scenarios: Scenario[] = [
  {
    skill: 'ki-decision-records',
    id: 'dr-prefix-types-security-knowledge',
    prompt:
      'We have two decisions to record. One fixes where the trust boundary sits between our public site and the internal API and who may cross it. The other fixes the vocabulary and naming scheme for tags across our knowledge base. Which Decision Record prefix and `ki-decision-type` does each take?',
    assertions: [
      { name: 'trust boundary is XDR', re: /XDR/ },
      { name: 'security type', re: /security/i },
      { name: 'vocabulary and naming is KDR', re: /KDR/ },
      { name: 'knowledge type', re: /ki-decision-type[^.\n]{0,20}knowledge|knowledge/i }
    ],
    rubric:
      'House prefix table: SDR strategy, PDR product, ADR architecture, DDR data, XDR security (posture, trust boundaries, access), ODR operations, GDR governance, RDR research, KDR knowledge (taxonomy, naming, classification, vocabularies). Trust boundary => XDR / security; tag vocabulary and naming => KDR / knowledge. Score 5 for both correct; 2.5 for one; deduct if it picks ADR or GDR by default.'
  },
  {
    skill: 'ki-decision-records',
    id: 'dr-collection-root-adoption',
    prompt:
      'We are starting a decision collection in a new repository with the scope code ACME. What must the first record in the index be, and what may the decisions directory contain besides the records?',
    assertions: [
      { name: 'first record adopts Decision Records', re: /GDR-ACME-001/ },
      { name: 'title adopting Decision Records', re: /adopting decision records/i },
      { name: 'holds only records and their index', re: /(only|nothing but|and nothing else)[^.\n]{0,80}(index|record)|records and (their|the) index/i },
      { name: 'no subdirectory or supporting files', re: /(no|not)[^.\n]{0,40}(subdirector|references\/|supporting file|other file)/i }
    ],
    rubric:
      'House rule: every collection begins with `GDR-<SCOPE>-001: Adopting Decision Records` (a compound title containing the adoption also satisfies it), the first indexed record; the decisions directory holds Decision Records and their index and nothing else: no `references/` subdirectory, no supporting file. Score 5 for GDR-ACME-001 adopting Decision Records plus the only-records-and-index rule.'
  },
  {
    skill: 'ki-decision-records',
    id: 'dr-amend-before-new-no-history',
    prompt:
      'Our team has changed direction on how we deploy. A record already owns the deployment concern. Should I write a new Decision Record that supersedes it, and what should the amended record say about the old approach and about the follow-up work still to do?',
    assertions: [
      { name: 'amend the owning record rather than add a new one', re: /(edit|amend|refine|update)[^.\n]{0,40}(in place|existing|owning|the record)|rather than (a )?new/i },
      { name: 'no supersession chain or history', re: /(no|not|never|without)[^.\n]{0,60}(supersession|history|changelog|what it replaced)/i },
      { name: 'obsolete wording simply goes', re: /obsolete|simply goes|read[s]? as written today|current decision/i },
      { name: 'forward work goes to the roadmap, not the record', re: /roadmap|ROADMAP|stream/i }
    ],
    rubric:
      'House rule: a Decision Record is a living present-state record edited in place; before writing a new record, locate the record that owns the concern and change that unless the decision is genuinely independent. There is no supersession chain, changelog or historical account; obsolete wording goes; no narrative of rejected alternatives. No roadmap or TODO inside a record: still-to-do work goes to the repository’s ROADMAP. Score 5 for editing in place, no history, forward work to the roadmap.'
  }
]
