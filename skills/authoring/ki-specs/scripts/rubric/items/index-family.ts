import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import type { SpecIndexContext, SpecsRubricContext } from '../contexts/specs.ts'

const SOURCE = 'standard-specs.md'

const INDEX_1: RubricItem<SpecIndexContext> = {
  code: 'INDEX-1',
  title: 'docs/specs/_index.md is the corpus landing page',
  description:
    '`docs/specs/_index.md` exists as the corpus landing page, with no `index.md` beside it. Missing is a FAIL — there is no registry to validate against; an earlier `docs/specs/index.md` alone serves as the index and warns until its keeper renames it.',
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    overrideLevels: ['WARN'],
    remediation: {
      class: 'diagnostic',
      guidance:
        'Create `docs/specs/_index.md` with an authoritative areas table, renaming an earlier `index.md` and removing any `index.md` beside it, then rerun the audit.'
    },
    audit: {
      phase: 'INSPECT',
      run: (context) => [
        !context.applicable
          ? { status: 'NOT_APPLICABLE', message: 'ki-specs is not declared for this repository.' }
          : context.unavailableReason
            ? { status: 'VIOLATION', message: context.unavailableReason, subject: 'docs/specs/' }
            : // A docs folder's page is `_index.md` alone.
              context.legacyIndex
              ? {
                  status: 'VIOLATION',
                  level: 'WARN',
                  message:
                    'The Specifications index is still index.md; rename it to _index.md, the folder page, when its keeper next works there.',
                  subject: 'docs/specs/index.md'
                }
              : context.legacyBeside
                ? {
                    status: 'VIOLATION',
                    level: 'WARN',
                    message: 'An index.md sits beside docs/specs/_index.md; the corpus has _index.md alone.',
                    subject: 'docs/specs/index.md'
                  }
                : context.exists
                  ? { status: 'PASS', message: 'The Specifications index exists.', subject: '_index.md' }
                  : { status: 'VIOLATION', message: 'The Specifications index is missing.', subject: '_index.md' }
      ]
    }
  }
}

const INDEX_2: RubricItem<SpecIndexContext> = {
  code: 'INDEX-2',
  title: '_index.md contains a populated areas table',
  description:
    'The index, `_index.md` or an earlier `index.md`, contains at least one areas table with `Prefix` and `File` columns and at least one row.',
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance: 'Add a populated Prefix and File areas table to the index, then rerun the audit.'
    },
    audit: {
      phase: 'INSPECT',
      run: (context) => [
        !context.applicable
          ? { status: 'NOT_APPLICABLE', message: 'ki-specs is not declared for this repository.' }
          : context.unavailableReason
            ? { status: 'NOT_APPLICABLE', message: 'The areas table cannot be inspected until docs/specs/ is safe.' }
            : !context.exists
              ? {
                  status: 'NOT_APPLICABLE',
                  message: 'The areas table cannot be inspected until _index.md exists.',
                  subject: '_index.md'
                }
              : context.prefixToFile.size > 0
                ? {
                    status: 'PASS',
                    message: 'The index contains a populated Prefix and File areas table.',
                    subject: context.file
                  }
                : {
                    status: 'VIOLATION',
                    message: 'No populated areas table with Prefix and File columns was found.',
                    subject: context.file
                  }
      ]
    }
  }
}

const INDEX_3: RubricItem<SpecIndexContext> = {
  code: 'INDEX-3',
  title: 'each prefix has one registered area-file owner',
  description:
    'A prefix appears in one areas-table file cell only; duplicate registrations are reported rather than silently overwritten.',
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Choose the prefix’s one owning area file and remove the duplicate registration before rerunning the audit.'
    },
    audit: {
      phase: 'INSPECT',
      run: (context) =>
        !context.applicable
          ? [{ status: 'NOT_APPLICABLE', message: 'ki-specs is not declared for this repository.' }]
          : context.unavailableReason
            ? [{ status: 'NOT_APPLICABLE', message: 'Prefix ownership cannot be inspected until docs/specs/ is safe.' }]
            : context.duplicatePrefixRegistrations.length === 0
              ? [{ status: 'PASS', message: 'Every specification prefix has one registered area-file owner.' }]
              : context.duplicatePrefixRegistrations.map(({ prefix, firstFile, duplicateFile }) => ({
                  status: 'VIOLATION' as const,
                  message: `Prefix ${prefix} is registered to both ${firstFile} and ${duplicateFile}.`,
                  subject: context.file
                }))
    }
  }
}

export const INDEX: RubricFamily<SpecsRubricContext, SpecIndexContext> = {
  code: 'INDEX',
  title: 'specifications index',
  description: 'The corpus has a populated registry that maps prefixes to area files.',
  standard: SOURCE,
  selectContext: (context) => context.index,
  items: [INDEX_1, INDEX_2, INDEX_3]
}
