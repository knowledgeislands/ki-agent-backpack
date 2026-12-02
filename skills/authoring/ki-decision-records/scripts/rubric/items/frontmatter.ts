import type { AuditOutcome, RubricFamily, RubricItem, RubricOutcomes } from '../../shared/rubric.ts'
import type {
  DecisionRecord,
  DecisionRecordsRubricContext,
  RecordsRubricContext
} from '../contexts/decision-records.ts'

const SOURCE = 'standard-decision-records.md'

// Whether a record carries the old form of a `ki-` field, unprefixed or not in kebab case: the field is then left to
// FM-3's warning rather than reported missing.
const hasOldForm = (record: DecisionRecord, field: string): boolean =>
  record.oldFields.some((old) => `ki-${old.replace(/^ki-/, '').replace(/_/g, '-').toLowerCase()}` === field)

const outcomes = (values: AuditOutcome[], passMessage: string): RubricOutcomes<AuditOutcome> =>
  (values.length > 0 ? values : [{ status: 'PASS', message: passMessage }]) as RubricOutcomes<AuditOutcome>

const FM_0: RubricItem<RecordsRubricContext> = {
  code: 'FM-0',
  title: 'Decision-record frontmatter',
  description: 'YAML frontmatter block is present on every decision record.',
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance: 'Add canonical YAML frontmatter using the record body and filename as evidence.'
    },
    audit: {
      phase: 'INSPECT',
      run: (context: RecordsRubricContext) =>
        outcomes(
          context.records
            .filter((record) => !record.frontmatter)
            .map(
              (record): AuditOutcome => ({
                status: 'VIOLATION',
                message: 'YAML frontmatter is absent.',
                subject: record.file
              })
            ),
          'Every decision record has YAML frontmatter.'
        )
    }
  }
}

const FM_3: RubricItem<RecordsRubricContext> = {
  code: 'FM-3',
  title: 'Decision-record field names',
  description:
    "Every top-level front matter field of a decision record is `ki-` and kebab case, as `ki-id`, `ki-status` and `ki-decision-type`, or an outside tool's field from the one tracked list, as `title` and `date`. A field in an old form, unprefixed, as `id`, `status`, `decision_type` or a generic `type` or `type_url`, or `ki-` and not kebab case, warns and is never read; a required field missing beside its old form is left to this warning.",
  sources: [SOURCE],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        'The one-time migration script renames each old-form field to its `ki-` kebab name; a record written since takes the `ki-` kebab names from the start.'
    },
    audit: {
      phase: 'INSPECT',
      run: (context: RecordsRubricContext) =>
        outcomes(
          context.records
            .filter((record) => record.oldFields.length > 0)
            .map(
              (record): AuditOutcome => ({
                status: 'VIOLATION',
                message: `Old-form fields, not read; the one-time migration brings them to their \`ki-\` kebab names: ${record.oldFields.join(', ')}.`,
                subject: record.file
              })
            ),
          'Every decision record writes its fields as `ki-` and kebab case, or an outside tool’s name.'
        )
    }
  }
}

const FM_4: RubricItem<RecordsRubricContext> = {
  code: 'FM-4',
  title: 'Decision type metadata',
  description:
    '`ki-decision-type` and `ki-decision-type-url` are present; one missing beside its old form is left to FM-3.',
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    remediation: { class: 'automatic' },
    audit: {
      phase: 'INSPECT',
      run: (context: RecordsRubricContext) =>
        outcomes(
          context.records
            .filter(
              (record) =>
                (!record.decisionType && !hasOldForm(record, 'ki-decision-type')) ||
                (!record.decisionTypeUrl && !hasOldForm(record, 'ki-decision-type-url'))
            )
            .map(
              (record): AuditOutcome => ({
                status: 'VIOLATION',
                message: '`ki-decision-type` or `ki-decision-type-url` is absent.',
                subject: record.file
              })
            ),
          'Every decision record declares `ki-decision-type` and `ki-decision-type-url`.'
        )
    },
    conform: {
      phase: 'NORMALISE',
      run: (context: RecordsRubricContext) => context.conformFrontmatter?.()
    }
  }
}

const FM_5: RubricItem<RecordsRubricContext> = {
  code: 'FM-5',
  title: 'Prefix and decision type alignment',
  description:
    '`ki-decision-type` and `ki-decision-type-url` exactly match the canonical values encoded by the filename prefix. This does not prove that the prefix is the right semantic classification. A record whose field is missing beside its old form is left to FM-3.',
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    overrideLevels: ['WARN'],
    remediation: {
      class: 'diagnostic',
      guidance:
        'Align decision-type metadata with the canonical filename prefix after confirming the record classification.'
    },
    audit: {
      phase: 'INSPECT',
      run: (context: RecordsRubricContext) => {
        return outcomes(
          context.records
            .filter(
              (record) =>
                !(
                  (!record.decisionType && hasOldForm(record, 'ki-decision-type')) ||
                  (!record.decisionTypeUrl && hasOldForm(record, 'ki-decision-type-url'))
                ) &&
                (record.decisionType !== record.expectedDecisionType ||
                  record.decisionTypeUrl !== record.expectedDecisionTypeUrl)
            )
            .map(
              (record): AuditOutcome => ({
                status: 'VIOLATION',
                message: `Expected ki-decision-type ${record.expectedDecisionType} and ki-decision-type-url ${record.expectedDecisionTypeUrl}; found ${record.decisionType ?? '(absent)'} and ${record.decisionTypeUrl ?? '(absent)'}.`,
                subject: record.file
              })
            ),
          'Every decision-type field matches the filename prefix.'
        )
      }
    }
  }
}

const FM_6: RubricItem<RecordsRubricContext> = {
  code: 'FM-6',
  title: 'Core decision metadata',
  description:
    '`ki-id`, `title`, `date`, and `ki-status` are present; ID and title compose the H1 and date uses YYYY-MM-DD. A field missing beside its old form is left to FM-3.',
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance: 'Complete the required metadata from the canonical H1, filename, and record type.'
    },
    audit: {
      phase: 'INSPECT',
      run: (context: RecordsRubricContext) =>
        outcomes(
          context.records.flatMap((record): AuditOutcome[] => {
            if (record.frontmatterId !== record.id && !(!record.frontmatterId && hasOldForm(record, 'ki-id')))
              return [
                { status: 'VIOLATION', message: '`ki-id` must exactly match the H1 identifier.', subject: record.file }
              ]
            const expectedTitle = record.headingTitle ?? ''
            if (!record.title) return [{ status: 'VIOLATION', message: '`title` is absent.', subject: record.file }]
            if (record.title !== expectedTitle)
              return [
                { status: 'VIOLATION', message: '`title` must exactly match the H1 title.', subject: record.file }
              ]
            if (!record.date) return [{ status: 'VIOLATION', message: '`date` is absent.', subject: record.file }]
            if (!/^\d{4}-\d{2}-\d{2}$/.test(record.date))
              return [{ status: 'VIOLATION', message: '`date` must use YYYY-MM-DD.', subject: record.file }]
            if (!record.status && !hasOldForm(record, 'ki-status'))
              return [{ status: 'VIOLATION', message: '`ki-status` is absent.', subject: record.file }]
            return []
          }),
          'Every decision record has matching ID and title, YYYY-MM-DD date, and maintenance status.'
        )
    }
  }
}

export const FM: RubricFamily<DecisionRecordsRubricContext, RecordsRubricContext> = {
  code: 'FM',
  title: 'frontmatter checks',
  description: 'Required universal decision metadata.',
  standard: SOURCE,
  selectContext: (context) => context.frontmatter,
  items: [FM_0, FM_3, FM_4, FM_5, FM_6]
}
