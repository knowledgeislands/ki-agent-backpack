import { judgment, type RubricFamily } from '../../shared/rubric.ts'
import type { AcquisitionContext } from '../contexts/acquisition.ts'

export const CHATGPT = {
  code: 'CHATGPT',
  title: 'The chatgpt provider',
  standard: 'standard-provider-chatgpt.md',
  description:
    'Readable source, honest coverage with the end point in the digest front matter, evidenced routing, faithful digests, and archiving on a verified capture with deletion only from an approved list.',
  selectContext: (context) => context,
  items: [
    {
      code: 'CHATGPT-1',
      title: 'readable source is authorised and explicit',
      description:
        "Captures use readable conversation text, an official export, or the owner's own stored record, read-only, gently paced and hash-checked in the owner's own signed-in session; any other browser scraping, any other private or undocumented API use, and any other account's conversations are banned, and no opaque local record is content.",
      sources: ['standard-provider-chatgpt.md#411-readable-source'],
      judgment: judgment(
        "Does the evidence show a readable, authorised source, with any browser read confined to the owner's own record in the owner's own session, read-only, gently paced and hash-checked, no banned method used, and a stop where no such source was available?"
      ),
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
      title: 'archiving follows verification; deletion follows an approved list',
      description:
        "A yes verdict from the receiving repository's safe-to-delete check on a capture verified at a named Git revision may archive the conversation; an archived conversation is deleted only from a deletion list the owner has approved, and while any proceedings are live no family or legal conversation goes on one.",
      sources: ['standard-provider-chatgpt.md#415-source-retirement'],
      judgment: judgment(
        'Was each archive backed by a yes verdict on a verified capture at a named Git revision, with stale or incomplete evidence refused, and was each deletion named on an owner-approved list that holds no family or legal conversation while any proceedings are live?'
      ),
      verdict: 'judgment'
    }
  ]
} satisfies RubricFamily<AcquisitionContext, AcquisitionContext>
