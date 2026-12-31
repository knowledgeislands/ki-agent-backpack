import { judgment, type RubricFamily } from '../../shared/rubric.ts'
import type { AcquisitionContext } from '../contexts/acquisition.ts'

export const GRANOLA = {
  code: 'GRANOLA',
  title: 'The Granola provider',
  standard: 'standard-provider-granola.md',
  description:
    'Coverage by time from a finished listing, whole meetings or visible waits, owner-filed folder routing, one capture per meeting, Granola only read, the capture as the only record.',
  selectContext: (context) => context,
  items: [
    {
      code: 'GRANOLA-1',
      title: 'coverage by time',
      description:
        'Each run lists owned meetings through search_meetings without a query, paged to the end, takes those created after the progress time plus those waiting, and moves the time only after a finished listing and only to the newest meeting it returned.',
      sources: ['standard-provider-granola.md#412-coverage-by-time'],
      judgment: judgment(
        'Does the evidence show a finished listing with no list_meetings call, and a progress time left unmoved on any stop or moved only to the newest listed meeting?'
      ),
      verdict: 'judgment'
    },
    {
      code: 'GRANOLA-2',
      title: 'meetings are taken whole',
      description:
        'Notes, private notes, complete transcripts and MCP screenshot bytes come together with their manifest and explicit omissions, or the meeting waits.',
      sources: ['standard-provider-granola.md#416-acquisition-fidelity'],
      judgment: judgment(
        'Does evidence reconcile screenshot counts and IDs, validate transcripts and image bytes, and leave any meeting not given whole waiting rather than captured in part?'
      ),
      verdict: 'judgment'
    },
    {
      code: 'GRANOLA-3',
      title: 'repeat runs are honest',
      description:
        'An existing capture is found by meeting ID and kept as it is, no list of meetings taken is kept, and no skip claims unchanged content.',
      sources: ['standard-provider-granola.md#415-repeat-runs-and-waiting-meetings'],
      judgment: judgment(
        'Were existing captures found by meeting ID and kept rather than overwritten, with only the progress file beside the captures?'
      ),
      verdict: 'judgment'
    },
    {
      code: 'GRANOLA-4',
      title: 'waiting meetings stay visible',
      description:
        'Every meeting that cannot be taken yet is named in the progress file and reported with its reason on each run, and each that stops waiting is reported too.',
      sources: ['standard-provider-granola.md#415-repeat-runs-and-waiting-meetings'],
      judgment: judgment(
        'Is each waiting meeting reported with its reason, an unfiled one with a suggested folder, and is each dropped meeting named?'
      ),
      verdict: 'judgment'
    },
    {
      code: 'GRANOLA-5',
      title: 'routing follows owner filing',
      description:
        'Folders are selected by ID, a meeting in no territory folder waits unread, and one whose folders map to several territories is held for owner routing.',
      sources: ['standard-provider-granola.md#413-folder-routing'],
      judgment: judgment(
        'Was each route taken from mapped folder IDs, with no territory guessed from content and no silent choice between territories?'
      ),
      verdict: 'judgment'
    },
    {
      code: 'GRANOLA-6',
      title: 'one capture package per meeting',
      description:
        'Each meeting has one package with every folder membership and territory route, its screenshot manifest in Git and the screenshots in the source store.',
      sources: ['standard-provider-granola.md#414-capture-packages'],
      judgment: judgment(
        'Does each meeting have one whole capture package with its memberships, routes and screenshot manifest, and its screenshot bytes outside Git?'
      ),
      verdict: 'judgment'
    },
    {
      code: 'GRANOLA-7',
      title: 'Granola is only read',
      description:
        'The import files, marks, archives and deletes nothing in Granola; only the owner deletes a captured meeting.',
      sources: ['standard-provider-granola.md#417-source-retirement'],
      judgment: judgment(
        'Does the evidence show no Granola mutation by the executor, and no deletion claimed on the strength of a capture?'
      ),
      verdict: 'judgment'
    }
  ]
} satisfies RubricFamily<AcquisitionContext, AcquisitionContext>
