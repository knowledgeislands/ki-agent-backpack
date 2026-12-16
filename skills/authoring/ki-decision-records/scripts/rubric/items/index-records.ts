import type { AuditOutcome, RubricFamily, RubricItem, RubricOutcomes } from '../../shared/rubric.ts'
import type { DecisionRecordsRubricContext, IndexRubricContext } from '../contexts/decision-records.ts'

const SOURCE = 'standard-decision-records.md'

const outcomes = (values: AuditOutcome[], passMessage: string): RubricOutcomes<AuditOutcome> =>
  (values.length > 0 ? values : [{ status: 'PASS', message: passMessage }]) as RubricOutcomes<AuditOutcome>

const INDEX_1: RubricItem<IndexRubricContext> = {
  code: 'INDEX-1',
  title: 'Decision index exists',
  description:
    "The index is the decisions folder's page, `_index.md`, in both repository shapes, with no other page beside it. A `README.md` or a same-name `Decisions.md` there is a page in an old position: it warns, naming `_index.md`, and is never read, so a collection whose index stands only there is checked by no other INDEX item.",
  sources: [SOURCE, '../../../keystone/ki-authoring/references/standard-readme.md#46-folder-pages'],
  mechanical: {
    level: 'FAIL',
    overrideLevels: ['WARN'],
    remediation: {
      class: 'diagnostic',
      guidance:
        'Create the decision index at _index.md; the one-time migration script renames a README.md or Decisions.md index to _index.md.'
    },
    audit: {
      phase: 'PREPARE',
      run: (context: IndexRubricContext): AuditOutcome[] => {
        if (context.oldPages.length > 0)
          return context.oldPages.map((page) => ({
            status: 'VIOLATION',
            level: 'WARN',
            message: context.indexExists
              ? `${page} sits beside the decision index; the folder's page is _index.md alone.`
              : `The decision index is ${page}, an old position, and is not read; the folder's page is _index.md, to which the one-time migration renames it.`,
            subject: page
          }))
        return [
          {
            status: context.indexExists ? 'PASS' : 'VIOLATION',
            message: 'Required decision index exists.',
            subject: context.indexFile
          }
        ]
      }
    }
  }
}

const INDEX_2: RubricItem<IndexRubricContext> = {
  code: 'INDEX-2',
  title: 'Exactly one index entry per record',
  description: 'Every decision-record file has exactly one entry in the index list, linked by ID.',
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    remediation: { class: 'automatic' },
    audit: {
      phase: 'DERIVED',
      run: (context: IndexRubricContext) => {
        if (!context.indexExists)
          return [{ status: 'NOT_APPLICABLE', message: 'The index is absent.', subject: context.indexFile }] as const
        return outcomes(
          context.records
            .filter((record) => (context.indexCounts.get(record.id) ?? 0) !== 1)
            .map(
              (record): AuditOutcome => ({
                status: 'VIOLATION',
                message: `Expected exactly one index entry; found ${context.indexCounts.get(record.id) ?? 0}.`,
                subject: record.id
              })
            ),
          'Every decision record has exactly one index entry.'
        )
      }
    },
    conform: {
      phase: 'DERIVED',
      run: (context: IndexRubricContext) => {
        context.appendMissingEntries?.()
      }
    }
  }
}

const INDEX_3: RubricItem<IndexRubricContext> = {
  code: 'INDEX-3',
  title: 'No stale index entries',
  description: 'No index entry references a decision-record file that does not exist.',
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance: 'Remove or correct each stale index entry after confirming the record history.'
    },
    audit: {
      phase: 'DERIVED',
      run: (context: IndexRubricContext) => {
        if (!context.indexExists)
          return [{ status: 'NOT_APPLICABLE', message: 'The index is absent.', subject: context.indexFile }] as const
        const ids = new Set(context.records.map((record) => record.id))
        return outcomes(
          context.indexIds
            .filter((id) => !ids.has(id))
            .map(
              (id): AuditOutcome => ({
                status: 'VIOLATION',
                message: 'Index entry has no matching decision-record file.',
                subject: id
              })
            ),
          'Every index entry has a matching decision-record file.'
        )
      }
    }
  }
}

const INDEX_4: RubricItem<IndexRubricContext> = {
  code: 'INDEX-4',
  title: 'Index links resolve to their named record',
  description:
    'Every ordered Decision Record index entry links its displayed record ID to that record’s canonical filename, and decision links are not hidden in unordered bullets or other prose.',
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    remediation: { class: 'automatic' },
    audit: {
      phase: 'DERIVED',
      run: (context) => {
        if (!context.indexExists)
          return [{ status: 'NOT_APPLICABLE', message: 'The index is absent.', subject: context.indexFile }] as const
        const expectedFiles = new Map(context.records.map((record) => [record.id, record.file]))
        return outcomes(
          [
            ...context.unorderedIndexLinks.map(
              (line): AuditOutcome => ({
                status: 'VIOLATION',
                message: 'Decision Record links must appear in the index’s ordered list form.',
                subject: line.trim()
              })
            ),
            ...context.indexLinks
              .filter(({ id, target }) => expectedFiles.get(id) !== target)
              .map(
                ({ id, target }): AuditOutcome => ({
                  status: 'VIOLATION',
                  message: `Index link target ${target} does not match ${expectedFiles.get(id) ?? 'a current record file'}.`,
                  subject: id
                })
              )
          ],
          'Every Decision Record index link resolves to its named canonical record file.'
        )
      }
    },
    conform: {
      phase: 'DERIVED',
      run: (context) => {
        context.repairCanonicalLinks?.()
      }
    }
  }
}

const INDEX_6: RubricItem<IndexRubricContext> = {
  code: 'INDEX-6',
  title: 'Reveal order',
  description:
    'Entries are in a sensible reveal order: a from-scratch build narrative with roots first, then dependents, weaving sub-scopes in.',
  sources: [SOURCE],
  judgment: {
    scope: 'The ordered entries of the active decision index.',
    prompt: 'Assess whether index entries form a sensible from-scratch reveal order with roots before dependents.',
    outcomes: ['conforming', 'gap', 'exclusion'],
    guidance: 'Reorder the index to improve the reading path, record a named Gap, or record an explicit exclusion.'
  },
  verdict: 'judgment'
}

const INDEX_7: RubricItem<IndexRubricContext> = {
  code: 'INDEX-7',
  title: 'Index gloss states the decision',
  description: "An entry's gloss is a short statement of what the linked decision record decides.",
  sources: [SOURCE],
  judgment: {
    scope: 'Every active decision-index entry and its linked decision record.',
    prompt:
      'Assess whether every index gloss briefly and accurately states what its decision record decides, not merely its subject or topic.',
    outcomes: ['conforming', 'gap', 'exclusion'],
    guidance: 'Rewrite the gloss to state what the record decides, record a named Gap, or record an explicit exclusion.'
  },
  verdict: 'mechanical-unbuilt'
}

const INDEX_8: RubricItem<IndexRubricContext> = {
  code: 'INDEX-8',
  title: 'Ascending serial reveal order',
  description:
    'Within each prefix, serials ascend in reveal order; a higher serial never precedes a lower serial. A violation is fixed by renumbering rather than reordering out of sequence.',
  sources: [SOURCE],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance: 'Renumber the affected records and citations rather than reordering serials out of sequence.'
    },
    audit: {
      phase: 'DERIVED',
      run: (context: IndexRubricContext) =>
        outcomes(
          context.outOfOrderIds.map(
            ({ id, previous }): AuditOutcome => ({
              status: 'VIOLATION',
              message: `Serial appears after ${String(previous).padStart(3, '0')}.`,
              subject: id
            })
          ),
          'Decision-record serials ascend within each prefix in reveal order.'
        )
    }
  }
}

export const INDEX: RubricFamily<DecisionRecordsRubricContext, IndexRubricContext> = {
  code: 'INDEX',
  title: 'index checks',
  description: 'Complete, current, and readable decision-record indexes.',
  standard: SOURCE,
  selectContext: (context) => context.index,
  items: [INDEX_1, INDEX_2, INDEX_3, INDEX_4, INDEX_6, INDEX_7, INDEX_8]
}
