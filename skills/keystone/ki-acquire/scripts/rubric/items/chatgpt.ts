import { judgment, type RubricFamily } from '../../shared/rubric.ts'
import type { AcquisitionContext } from '../contexts/acquisition.ts'

export const CHATGPT = {
  code: 'CHATGPT',
  title: 'The chatgpt provider',
  standard: 'standard-provider-chatgpt.md',
  description:
    'Readable source, honest coverage with the end point in the digest front matter, evidenced routing, faithful digests and separately authorised retirement.',
  selectContext: (context) => context,
  items: [
    {
      code: 'CHATGPT-1',
      title: 'readable source is authorised and explicit',
      description:
        'Captures use readable conversation text or an official export and never treat opaque local records, browser scraping, or undocumented private APIs as content.',
      sources: ['standard-provider-chatgpt.md#411-readable-source'],
      judgment: judgment('Does the evidence show a readable, authorised source and stop where none was available?'),
      verdict: 'judgment'
    },
    {
      code: 'CHATGPT-2',
      title: 'the end point lives in the digest front matter',
      description:
        'Each capture records its inclusive last substantive message, scope, sequence, and previous capture in its README front matter, with no separate mark file.',
      sources: ['standard-provider-chatgpt.md#412-coverage-and-end-point'],
      judgment: judgment(
        'Does the front matter state an evidenced end point, and did retries no-op, finish in place, or start a linked segment accordingly?'
      ),
      verdict: 'mechanical-unbuilt'
    },
    {
      code: 'CHATGPT-3',
      title: 'unknown and conflicting routes stay visible',
      description:
        'Project names and conversation evidence inform the route; unknown or conflicting routes remain open for review rather than defaulting.',
      sources: ['standard-provider-chatgpt.md#413-routing'],
      judgment: judgment('Was the route evidenced, with any unknown or conflicting route left visible for review?'),
      verdict: 'judgment'
    },
    {
      code: 'CHATGPT-4',
      title: 'the digest is faithful',
      description:
        'Reasoning, decisions, corrections, and uncertainty are preserved, dates are evidenced or unknown, and required attachments are exact originals or listed omissions.',
      sources: ['standard-provider-chatgpt.md#414-fidelity'],
      judgment: judgment(
        'Does the capture keep source statements and interpretation distinct without fabricating dates, messages, or URLs, and preserve or list every attachment?'
      ),
      verdict: 'judgment'
    },
    {
      code: 'CHATGPT-5',
      title: 'retirement is separately authorised',
      description:
        'Acquisition remains read-only; archiving or deleting a conversation needs a separate current decision, a verified capture at a named Git revision, and immediate human approval.',
      sources: ['standard-provider-chatgpt.md#415-source-retirement'],
      judgment: judgment(
        'Does proposed retirement refuse stale or incomplete evidence and stop for explicit human approval?'
      ),
      verdict: 'judgment'
    }
  ]
} satisfies RubricFamily<AcquisitionContext, AcquisitionContext>
