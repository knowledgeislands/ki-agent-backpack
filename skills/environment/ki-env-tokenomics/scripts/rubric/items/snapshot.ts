import { judgment, type RubricFamily, type RubricItem } from '../../shared/rubric.ts'
import type { TokenomicsRubricContext } from '../contexts/tokenomics.ts'

const SOURCE = 'standard-snapshot.md'
const SNAP_1: RubricItem<TokenomicsRubricContext> = {
  code: 'SNAP-1',
  title: 'Snapshot is authorised and holds totals only',
  description:
    'The snapshot was asked for by the owner or taken on a cadence the owner set, read the logs read-only on each machine, and holds no message text, paths from the machine or secrets.',
  sources: [`${SOURCE}#41-authority-and-privacy`],
  judgment: judgment(
    'Was the snapshot authorised by the owner, collected read-only on each machine, and does it hold totals only, with no message text, machine paths or secrets?'
  ),
  verdict: 'judgment'
}
const SNAP_2: RubricItem<TokenomicsRubricContext> = {
  code: 'SNAP-2',
  title: 'Window, coverage and weights are stated',
  description:
    'The window is seven days to a stated UTC end matching the stem, every machine running agents is collected or its absence stated, and the weights are recorded.',
  sources: [`${SOURCE}#48-a-good-snapshot`],
  judgment: judgment(
    'Does the snapshot state its seven-day window and UTC end, cover every machine running agents or state the gap, and record its cost weights?'
  ),
  verdict: 'judgment'
}
const SNAP_3: RubricItem<TokenomicsRubricContext> = {
  code: 'SNAP-3',
  title: 'Data file follows the format and reconciles',
  description:
    'The data file carries the format’s schema, kind, taken, method, previous and weights fields, stores no derived totals, and its per-agent figures reconcile.',
  sources: [`${SOURCE}#47-data-format`],
  judgment: judgment(
    'Does the data file follow the declared format version, store each figure once with derived totals left to the reader, and reconcile per agent?'
  ),
  verdict: 'mechanical-unbuilt'
}
const SNAP_4: RubricItem<TokenomicsRubricContext> = {
  code: 'SNAP-4',
  title: 'Report shows change and routes each finding',
  description:
    'The report opens with the change since the previous snapshot, states its gaps, and sends each finding to the owner of its lever with an estimate labelled ~ and a confidence.',
  sources: [`${SOURCE}#49-findings-and-their-owners`],
  judgment: judgment(
    'Does the report open with the change since the previous snapshot, state its gaps, and route each finding to its lever’s owner with a labelled estimate and confidence?'
  ),
  verdict: 'judgment'
}
export const SNAP: RubricFamily<TokenomicsRubricContext, TokenomicsRubricContext> = {
  code: 'SNAP',
  title: 'Token snapshot',
  description: 'A snapshot entry’s authority, privacy, coverage, format and routing.',
  standard: SOURCE,
  selectContext: (context) => context,
  items: [SNAP_1, SNAP_2, SNAP_3, SNAP_4]
}
