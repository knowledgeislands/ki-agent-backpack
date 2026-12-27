import { judgment, type RubricFamily } from '../../shared/rubric.ts'
import type { AcquisitionContext } from '../contexts/acquisition.ts'

export const GRANOLA = {
  code: 'GRANOLA',
  title: 'The Granola provider',
  standard: 'standard-provider-granola.md',
  description:
    'Complete enumeration, faithful source projections, folder evidence and visible receiver conflicts, separate retirement authority, the capture as the only record.',
  selectContext: (context) => context,
  items: [
    {
      code: 'GRANOLA-1',
      title: 'complete identity enumeration',
      description:
        'Global and every folder history are browsed through search_meetings without a query, owned notes only, paged to the end, with incomplete windows split, UUID deduplication, and fail-closed completeness.',
      sources: ['standard-provider-granola.md#412-complete-identity-enumeration'],
      judgment: judgment(
        'Does the evidence prove every global and folder window paged to the end, complete rather than incomplete, and deduplicated, with no list_meetings call?'
      ),
      verdict: 'judgment'
    },
    {
      code: 'GRANOLA-2',
      title: 'faithful read',
      description:
        'Details, complete transcripts, and MCP screenshot bytes are preserved with identities, hashes, and explicit omissions.',
      sources: ['standard-provider-granola.md#416-acquisition-fidelity'],
      judgment: judgment(
        'Does evidence reconcile attachment counts and UUIDs, validate transcripts and image bytes, and preserve hashes, provenance, and omissions?'
      ),
      verdict: 'judgment'
    },
    {
      code: 'GRANOLA-3',
      title: 'repeat runs are honest',
      description:
        'Acquired members are skipped on membership alone, existing captures are found by UUID and kept unless refreshed, and no skip claims unchanged content.',
      sources: ['standard-provider-granola.md#415-repeat-runs-and-amendments'],
      judgment: judgment(
        'Were existing captures found by UUID and kept or deliberately refreshed in place, with duplicate or foreign-account captures reported and no ledger written?'
      ),
      verdict: 'judgment'
    },
    {
      code: 'GRANOLA-4',
      title: 'Acquired marker is confirmed and verified',
      description:
        'Only a confirmed mark adds Acquired membership, after verifying the committed capture against fresh source hashes and preserving every original membership.',
      sources: ['standard-provider-granola.md#417-acquired-marker'],
      judgment: judgment(
        'Was each marker explicitly confirmed, checked against its single committed capture, and read back with every original membership intact?'
      ),
      verdict: 'judgment'
    },
    {
      code: 'GRANOLA-5',
      title: 'Triaged-to-Captured move never strands a note',
      description:
        'Declared capture_moves pair same-territory selected folders by ID, never alongside acquired_folder_id, and a confirmed move adds Captured and reads it back before removing Triaged and reading back again.',
      sources: ['standard-provider-granola.md#418-triaged-to-captured-moves'],
      judgment: judgment(
        'Was each move confirmed from exactly one Triaged folder into its private Captured pair, with both read-backs exact and no note left in neither folder?'
      ),
      verdict: 'judgment'
    },
    {
      code: 'GRANOLA-6',
      title: 'folder evidence reconciled',
      description:
        'Folder membership comes from complete query context, folders are named by fol_ ID beside any legacy UUID, and unfoldered identity is inferred only from the complete global-minus-folder union.',
      sources: ['standard-provider-granola.md#413-folder-routing'],
      judgment: judgment(
        'Does the routing evidence distinguish provider fields from query-derived folder and unfoldered inference?'
      ),
      verdict: 'judgment'
    },
    {
      code: 'GRANOLA-7',
      title: 'receiver conflicts fail closed',
      description:
        'Conflicting folder mappings require human selection; multi-repository acquisition requires explicit intentional duplication.',
      sources: ['standard-provider-granola.md#413-folder-routing'],
      judgment: judgment(
        'Are unmatched, overlapping, excluded, and conflicting identities visible without silent precedence or duplication?'
      ),
      verdict: 'judgment'
    },
    {
      code: 'GRANOLA-8',
      title: 'flag-only outcomes stay visible',
      description:
        'Explicit unfoldered and residual flag policies report identity evidence without reading content or claiming acquisition.',
      sources: ['standard-provider-granola.md#413-folder-routing'],
      judgment: judgment(
        'Are flagged identities reported on each run without detail or transcript reads, implicit routing, or acquired-content claims?'
      ),
      verdict: 'judgment'
    },
    {
      code: 'GRANOLA-9',
      title: 'central captures preserve every route',
      description:
        'Many selected folders may share one receiver; each UUID has one package preserving all memberships and explicit territory routes, with multi-territory packages awaiting review.',
      sources: ['standard-provider-granola.md#414-capture-packages'],
      judgment: judgment(
        'Does each UUID have one safe capture package with every observed membership, explicit territory mapping, and no silent choice between multiple territories?'
      ),
      verdict: 'judgment'
    },
    {
      code: 'GRANOLA-10',
      title: 'retirement separately authorised',
      description:
        'Reads and confirmed additive markers remain separate from retirement, which requires every evidence gate, a current exact manifest, and immediate human approval.',
      sources: ['standard-provider-granola.md#419-source-retirement'],
      judgment: judgment(
        'Does the proposed retirement refuse every missing or stale gate and fall back to a manual manifest when no safe API exists?'
      ),
      verdict: 'judgment'
    }
  ]
} satisfies RubricFamily<AcquisitionContext, AcquisitionContext>
