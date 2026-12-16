import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import type { AuthoringRubricContext, MarkdownRubricContext } from '../contexts/authoring.ts'

const SOURCE = 'standard-reading-review.md'

const READ_MODES: RubricItem<MarkdownRubricContext> = {
  code: 'READ-modes',
  title: 'reading and review are separate modes on one base',
  description:
    'A viewer draws every page on one shared base, adds a profile such as a change record on top, and offers reading and review as independent modes. Reading is the default; review is chosen, works on any ordinary document through its sidecar, and does not rewrite the source.',
  sources: [
    `${SOURCE}#41-one-base-with-profiles`,
    `${SOURCE}#42-reading-and-review-are-two-modes`,
    `${SOURCE}#43-the-review-sidecar`
  ],
  judgment: {
    scope: 'A viewer or its record that draws Markdown pages.',
    prompt:
      'Does the viewer use one base rendering with profiles on top, default to reading, offer review on any ordinary document through an optional sidecar without rewriting the source, and keep one note store?',
    outcomes: ['conforming', 'correction required', 'exclusion'],
    guidance:
      'Move profile structure onto the shared base, make review a chosen mode on any document, enter it without editing the source, and reuse the existing note store.'
  },
  verdict: 'judgment'
}

const READ_STABLE: RubricItem<MarkdownRubricContext> = {
  code: 'READ-stable',
  title: 'reading shows no generated numbers and keeps IDs, notes and links',
  description:
    'Normal reading draws no generated block numbers. Numbers the author wrote, heading and note anchors, question tags and links are kept in both modes and across edits elsewhere in the document.',
  sources: [`${SOURCE}#44-numbers-ids-and-links`],
  judgment: {
    scope: 'A viewer, and a document read in both modes after an edit.',
    prompt:
      'Does reading mode omit generated block numbers, and do authored numbering, anchors, note anchors, tags and links survive a change of mode and an edit elsewhere?',
    outcomes: ['conforming', 'correction required', 'exclusion'],
    guidance: 'Remove generated numbers from reading and keep every authored number, ID, note and link stable.'
  },
  verdict: 'judgment'
}

const READ_TABLES: RubricItem<MarkdownRubricContext> = {
  code: 'READ-tables',
  title: 'tables and wide blocks stay readable',
  description:
    'Columns balance by content, headings, short terms, identifiers and numbers never break mid-word, wide blocks may use spare width before the Sections rail while prose keeps its measure, and a wide table scrolls inside itself on a narrow screen.',
  sources: [`${SOURCE}#45-tables-and-wide-blocks`],
  judgment: {
    scope: 'The summary, Terms and definitions, and Changes tables, and any wide block, as a viewer draws them.',
    prompt:
      'Do columns balance by content, avoid mid-word breaks in headings, short terms, identifiers and numbers, use spare width without losing the prose measure, and scroll inside the table when narrow?',
    outcomes: ['conforming', 'correction required', 'exclusion'],
    guidance: 'Balance columns by content, stop mid-word breaks, and keep overflow inside the table.'
  },
  verdict: 'judgment'
}

const READ_STATES: RubricItem<MarkdownRubricContext> = {
  code: 'READ-states',
  title: 'questions, actions and completed records are drawn as separate forms',
  description:
    'A viewer draws Questions, actions and completed or answered records as three forms. State is read only from a tick or a labelled state field that opens a line, outside fences and quotes, and Agreed does not complete an action. It keeps every authored word and invents no recommendation or state.',
  sources: [`${SOURCE}#46-structured-questions-actions-and-completed-forms`],
  judgment: {
    scope: 'Change documents as a viewer draws their Steps and Open sections.',
    prompt:
      'Are questions, actions and completed records distinct, is state read only from a tick or labelled field outside fences and quotes, is an open question never shown answered, and are context, recommendation, confidence, reasoning, wording and provenance kept without invention?',
    outcomes: ['conforming', 'correction required', 'exclusion'],
    guidance:
      'Separate the three forms, read state only from ticks and labelled fields, and show authored text unchanged.'
  },
  verdict: 'judgment'
}

export const READING: RubricFamily<AuthoringRubricContext, MarkdownRubricContext> = {
  code: 'READ',
  title: 'Reading and review',
  description:
    'How a Markdown page is read and reviewed: one base, profiles, two modes, stable IDs and structured forms.',
  standard: SOURCE,
  selectContext: (context: AuthoringRubricContext) => context.markdown,
  items: [READ_MODES, READ_STABLE, READ_TABLES, READ_STATES]
}
