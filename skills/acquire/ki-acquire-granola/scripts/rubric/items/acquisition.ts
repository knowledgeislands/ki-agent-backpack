import { judgment, type RubricFamily } from '../../shared/rubric.ts'
import type { GranolaRubricContext } from '../contexts/granola.ts'

export const ACQUIRE = {
  code: 'ACQUIRE',
  title: 'Granola acquisition fidelity',
  standard: 'standard-granola-acquisition.md',
  description: 'Complete enumeration, faithful source projections, the capture as the only record.',
  selectContext: (context) => context,
  items: [
    {
      code: 'ACQUIRE-1',
      title: 'complete identity enumeration',
      description:
        'Global and every folder history are browsed through search_meetings without a query, owned notes only, paged to the end, with incomplete windows split, UUID deduplication, and fail-closed completeness.',
      sources: ['standard-granola-acquisition.md#42-complete-identity-enumeration'],
      judgment: judgment(
        'Does the evidence prove every global and folder window paged to the end, complete rather than incomplete, and deduplicated, with no list_meetings call?'
      ),
      verdict: 'judgment'
    },
    {
      code: 'ACQUIRE-2',
      title: 'faithful read',
      description:
        'Details, complete transcripts, and MCP screenshot bytes are preserved with identities, hashes, and explicit omissions.',
      sources: ['standard-granola-acquisition.md#46-acquisition-fidelity'],
      judgment: judgment(
        'Does evidence reconcile attachment counts and UUIDs, validate transcripts and image bytes, and preserve hashes, provenance, and omissions?'
      ),
      verdict: 'judgment'
    },
    {
      code: 'ACQUIRE-3',
      title: 'repeat runs are honest',
      description:
        'Acquired members are skipped on membership alone, existing captures are found by UUID and kept unless refreshed, and no skip claims unchanged content.',
      sources: ['standard-granola-acquisition.md#45-repeat-runs-and-amendments'],
      judgment: judgment(
        'Were existing captures found by UUID and kept or deliberately refreshed in place, with duplicate or foreign-account captures reported and no ledger written?'
      ),
      verdict: 'judgment'
    },
    {
      code: 'ACQUIRE-4',
      title: 'Acquired marker is confirmed and verified',
      description:
        'Only a confirmed mark adds Acquired membership, after verifying the committed capture against fresh source hashes and preserving every original membership.',
      sources: ['standard-granola-acquisition.md#47-acquired-marker'],
      judgment: judgment(
        'Was each marker explicitly confirmed, checked against its single committed capture, and read back with every original membership intact?'
      ),
      verdict: 'judgment'
    },
    {
      code: 'ACQUIRE-5',
      title: 'Triaged-to-Captured move never strands a note',
      description:
        'Declared capture_moves pair same-territory selected folders by ID, never alongside acquired_folder_id, and a confirmed move adds Captured and reads it back before removing Triaged and reading back again.',
      sources: ['standard-granola-acquisition.md#48-triaged-to-captured-moves'],
      judgment: judgment(
        'Was each move confirmed from exactly one Triaged folder into its private Captured pair, with both read-backs exact and no note left in neither folder?'
      ),
      verdict: 'judgment'
    }
  ]
} satisfies RubricFamily<GranolaRubricContext, GranolaRubricContext>
