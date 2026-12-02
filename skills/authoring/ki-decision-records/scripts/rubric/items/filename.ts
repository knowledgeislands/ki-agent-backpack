import type { AuditOutcome, RubricFamily, RubricItem, RubricOutcomes } from '../../shared/rubric.ts'
import type { DecisionRecordsRubricContext, FilenameRubricContext } from '../contexts/decision-records.ts'

const SOURCE = 'standard-decision-records.md'

const outcomes = (values: AuditOutcome[], passMessage: string): RubricOutcomes<AuditOutcome> =>
  (values.length > 0 ? values : [{ status: 'PASS', message: passMessage }]) as RubricOutcomes<AuditOutcome>

const FILENAME_0: RubricItem<FilenameRubricContext> = {
  code: 'FILENAME-0',
  title: 'Every decision-directory Markdown file has a canonical record heading',
  description:
    'Every Markdown file other than the collection index under the selected decisions directory has a parseable `# <PREFIX>-<SCOPE>-NNN: <title>` heading. Files that do not expose an identity are reported rather than silently skipped.',
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Move supporting material outside the decisions directory or add the canonical Decision Record heading before rerunning the audit.'
    },
    audit: {
      phase: 'INSPECT',
      run: (context) =>
        outcomes(
          context.unparseableFiles.map(
            (file): AuditOutcome => ({
              status: 'VIOLATION',
              message: 'Decision-directory Markdown file has no parseable canonical Decision Record heading.',
              subject: file
            })
          ),
          'Every Markdown file in the selected decisions directory exposes a canonical Decision Record identity.'
        )
    }
  }
}

const FILENAME_1: RubricItem<FilenameRubricContext> = {
  code: 'FILENAME-1',
  title: 'Canonical decision-record filename',
  description:
    'Filename is `<ID>-<title-slug>.md`: the canonical uppercase record ID, a dash, then the title lowercased with each non-alphanumeric run replaced by one dash and leading or trailing dashes removed.',
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance: 'Rename the record to its canonical ID and title slug, then update every affected citation.'
    },
    audit: {
      phase: 'INSPECT',
      run: (context: FilenameRubricContext) =>
        outcomes(
          context.invalidFilenames.map(
            (file): AuditOutcome => ({
              status: 'VIOLATION',
              message: 'Filename is not the canonical ID followed by the slugified title.',
              subject: file
            })
          ),
          'Every decision-record filename is the canonical ID followed by the slugified title.'
        )
    }
  }
}

const FILENAME_2: RubricItem<FilenameRubricContext> = {
  code: 'FILENAME-2',
  title: 'Unique serial within prefix and scope',
  description:
    'NNN is unique per prefix within its `<SCOPE>` namespace; two files may share the same integer if they carry different prefixes; no two files share the same prefix+scope+serial combination. `XXX` files are exempt from uniqueness.',
  sources: [SOURCE],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Choose the canonical record identity, then rename or retire the duplicate and update affected citations.'
    },
    audit: {
      phase: 'INSPECT',
      run: (context: FilenameRubricContext) =>
        outcomes(
          [...context.duplicateIds].map(
            ([id, files]): AuditOutcome => ({
              status: 'VIOLATION',
              message: `Decision-record ID is shared by ${files.length} files.`,
              subject: id
            })
          ),
          'Every decision-record ID is unique within its prefix and scope.'
        )
    }
  }
}

const FILENAME_5: RubricItem<FilenameRubricContext> = {
  code: 'FILENAME-5',
  title: 'Contiguous serial series',
  description:
    'Within each prefix+scope series the serials start at `001` and are contiguous. A gap left by a removed or reclassified record is closed by renumbering the series and sweeping every citation of the shifted codes in the same change. `XXX` pending files are exempt.',
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance: 'Renumber the series contiguously from 001 and update every citation of each shifted record ID.'
    },
    audit: {
      phase: 'INSPECT',
      run: (context: FilenameRubricContext) =>
        outcomes(
          [...context.serialGaps].map(
            ([series, serials]): AuditOutcome => ({
              status: 'VIOLATION',
              message: `Serial series is missing ${serials.map((serial) => String(serial).padStart(3, '0')).join(', ')}.`,
              subject: series
            })
          ),
          'Every numbered decision-record series starts at 001 and is contiguous.'
        )
    }
  }
}

const FILENAME_4: RubricItem<FilenameRubricContext> = {
  code: 'FILENAME-4',
  title: 'Self-contained collection',
  description:
    'The decisions directory holds only Decision Records and their index: no `references/` or other subdirectory and no supporting file. Working material lives in the run packet and the work package’s change document, and goes once consolidated.',
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Consolidate what the record needs into its own words, move live working material into the work package’s change document, and delete the rest.'
    },
    audit: {
      phase: 'INSPECT',
      run: (context: FilenameRubricContext) =>
        outcomes(
          context.strayEntries.map(
            (entry): AuditOutcome => ({
              status: 'VIOLATION',
              message: 'Decisions directory holds a subdirectory or supporting file.',
              subject: entry
            })
          ),
          'The decisions directory holds only Decision Records and their index.'
        )
    }
  }
}

export const FILENAME: RubricFamily<DecisionRecordsRubricContext, FilenameRubricContext> = {
  code: 'FILENAME',
  title: 'file and naming checks',
  description: 'Canonical decision-record filenames and serial namespaces.',
  standard: SOURCE,
  selectContext: (context) => context.filename,
  items: [FILENAME_0, FILENAME_1, FILENAME_2, FILENAME_4, FILENAME_5]
}
