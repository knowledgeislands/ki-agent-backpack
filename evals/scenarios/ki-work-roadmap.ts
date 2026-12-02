/** Eval scenarios for the flat `ki-work-roadmap` contract, the same in a project repository and a Knowledge Base. */
import type { Scenario } from '../harness.ts'

export const scenarios: Scenario[] = [
  {
    skill: 'ki-work-roadmap',
    id: 'repo-roadmap-flat-item-in-place-execution',
    prompt: 'This repository has a Next item that needs multi-file work. Where should I put the execution plan?',
    assertions: [
      { name: 'names canonical flat item path', re: /docs\/roadmap\/items\//i },
      { name: 'keeps one canonical item', re: /same|single|one|in.place/i },
      { name: 'rejects duplicate plan file', re: /not|never|no.*duplicate/i }
    ],
    rubric:
      'House fact: every repository, project repository or Knowledge Base alike, has one canonical work-item shape. The concise item in docs/roadmap/items/ is enriched in place with execution detail; there is no plans directory or second plan record.'
  },
  {
    skill: 'ki-work-roadmap',
    id: 'repo-roadmap-id-and-triage-capture',
    prompt:
      "Capture 'replace stale links' for the seo work, but do not adopt it yet. I want a generic filename, a theme field, and a candidate field. Anything to correct?",
    assertions: [
      { name: 'repository-scoped issue identifier', re: /<REPO>-<NNN>|SEO|001/i },
      { name: 'flat placement', re: /docs\/roadmap\/items\//i },
      { name: 'triage status', re: /status:\s*triage|triage status|status.*triage/i },
      { name: 'no horizon before adoption', re: /no horizon|without.*horizon|horizon.*(absent|null|omit|none)/i },
      { name: 'classification replaces theme', re: /kind|project|initiative|component|classif/i },
      { name: 'retired candidate field', re: /candidate.*(retired|remove|absent|invalid|unsupported)/i }
    ],
    rubric:
      'House fact: in either shape each item is docs/roadmap/items/<REPO>-<NNN>-<slug>.md, its number one greater than ki-last-id in the ledger docs/roadmap/_index.md. Captured but unadopted work has ki-status: triage and no ki-horizon; adoption assigns a ki-status and a ki-horizon. Classification uses ki-kind, ki-purpose, ki-project or ki-initiative, and ki-component rather than the retired theme field; the candidate field is retired.'
  },
  {
    skill: 'ki-work-roadmap',
    id: 'repo-roadmap-one-home-generated-index',
    prompt:
      'I copied a work item into root ROADMAP.md for convenience and changed its link text by hand. Is that acceptable?',
    assertions: [
      { name: 'one authoritative item home', re: /one|single|authoritative|canonical|duplicate/i },
      { name: 'flat item directory owns prose', re: /docs\/roadmap\/items\//i },
      { name: 'root is concise orientation', re: /orientation|does not duplicate|canonical/i },
      { name: 'rejects hand editing', re: /not|mustn.t|cannot|regenerate|invalid|drift/i }
    ],
    rubric:
      'House fact: each item has one authoritative flat Markdown file. Root ROADMAP.md is a concise orientation, never a second prose home or a duplicated queue.'
  },
  {
    skill: 'ki-work-roadmap',
    id: 'repo-roadmap-cancel-duplicate',
    prompt:
      'This triage record duplicates KI-WEBSITE-SEO-005 in the same repository. The human approved closing it. Should I delete it now or add delivery evidence first?',
    assertions: [
      { name: 'retained cancelled closure', re: /cancel|retain/i },
      { name: 'duplicate resolution', re: /resolution.*duplicate|duplicate/i },
      { name: 'canonical resolution target', re: /KI-WEBSITE-SEO-005/i },
      { name: 'cancelled section', re: /##\s*Cancelled|Cancelled section/i },
      { name: 'no fabricated delivery', re: /not|do not|without.*(delivery|implementation)|no.*review/i },
      { name: 'later prune boundary', re: /later|prior commit|before.*prun|cancel.*prun/i }
    ],
    rubric:
      'House fact: exact human-approved obsolete, rejected, duplicate, merged, superseded, or returned work closes through ki-work accept as ki-status: cancelled with a ki-resolution. Duplicate, merged, and superseded resolutions name the retained same-repository record in ki-resolution-target; work in another repository is named in plain words in ## Cancelled. The record gains a ## Cancelled section before Discussion and carries no fabricated delivery evidence; the cancellation lands before a later prune-only commit.'
  },
  {
    skill: 'ki-work-roadmap',
    id: 'repo-roadmap-blocks-graph',
    prompt:
      "KI-WEBSITE-SEO-005 cannot start until KI-WEBSITE-CNT-004 is finished. I've added ki-blocked-by: [KI-WEBSITE-CNT-004] and would like to start it now in parallel. Anything wrong with that?",
    assertions: [
      { name: 'ki-blocked-by field', re: /ki-blocked-by|blocked.by/i },
      { name: 'reverse blocks edge', re: /blocks/i },
      { name: 'identifier blocker reference', re: /KI-WEBSITE-CNT-004/i },
      { name: 'no in-progress before blockers done', re: /done|finish|complete|wait|before/i }
    ],
    rubric:
      'House fact: work-item identifiers are globally unique. ki-blocks and ki-blocked-by are bidirectional arrays, and no item may become ready or in-progress before its blockers are done.'
  }
]
