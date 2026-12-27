import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import type { KbNoteContext, KbRubricContext } from '../contexts/kb.ts'

const FRONTMATTER = 'standard-frontmatter.md'
const KB = 'standard-knowledge-base.md'

const NOTE_1: RubricItem<KbNoteContext> = {
  code: 'NOTE-1',
  title: 'declared required frontmatter',
  description:
    'When required_frontmatter is declared, each note with frontmatter carries those fields as declared; a field standing only in its old form, or a declaration naming an old form, warns; a typed document, whose ki-document-type names a format as <word>@<ref>, is set aside from the declared fields and follows its own format, and one still naming its format in the old-form type is not told to rename type to ki-note-type; otherwise field requirements remain a judgment call.',
  sources: [FRONTMATTER, KB],
  mechanical: {
    level: 'FAIL',
    overrideLevels: ['WARN'],
    remediation: {
      class: 'diagnostic',
      guidance:
        'Add the declared required frontmatter fields and declare them in their `ki-` kebab form, then rerun the audit; an old form is renamed by the one-time migration.'
    },
    audit: { phase: 'INSPECT', run: (context) => context.requiredFrontmatter }
  },
  judgment: {
    scope: 'The base frontmatter convention and its host guidance.',
    prompt:
      'When no required_frontmatter list is declared, are the required keys appropriate to this base and its host guidance?',
    outcomes: ['conforming', 'convention revision', 'not applicable'],
    guidance: 'Set required keys through the base owner’s convention; do not infer them from a mechanical finding.'
  }
}

const NOTE_1A: RubricItem<KbNoteContext> = {
  code: 'NOTE-1a',
  title: 'well-formed frontmatter fences',
  description: 'Every opening frontmatter fence closes; in a declared shared store it warns, counted apart.',
  sources: [FRONTMATTER],
  mechanical: {
    level: 'FAIL',
    overrideLevels: ['WARN'],
    remediation: { class: 'diagnostic', guidance: 'Close the affected frontmatter fence, then rerun the audit.' },
    audit: { phase: 'INSPECT', run: (context) => context.frontmatterFences }
  }
}

const NOTE_1B: RubricItem<KbNoteContext> = {
  code: 'NOTE-1b',
  title: '`ki-` kebab frontmatter fields',
  description:
    'Every top-level frontmatter field is `ki-` then kebab case, or a field an outside tool defines from the one tracked list; an unprefixed or prefix-then-snake field is an old form and warns. Nested keys keep their names.',
  sources: [FRONTMATTER],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Leave the old-form fields to the one-time migration, which renames them to their `ki-` kebab form; write new fields in that form.'
    },
    audit: { phase: 'INSPECT', run: (context) => context.frontmatterKeys }
  }
}

const NOTE_1C: RubricItem<KbNoteContext> = {
  code: 'NOTE-1c',
  title: 'explicit note type metadata',
  description:
    "Every KB-owned note frontmatter declares ki-note-type and never the retired handoff classification; an old note_type or type field warns and is not read; a typed document, whose ki-document-type names a format as <word>@<ref>, or one still naming it in the old-form type, is not a note and follows its own format, which ki-authoring's format checks read; roadmap records and the Project registry under docs/roadmap/, a Capital's ideas under docs/ideas/, and checkpoint records, remain with their owning skills; a retired working-area folder's contents, left to its folder warning, and a declared shared store's notes are not read for it.",
  sources: [FRONTMATTER],
  mechanical: {
    level: 'FAIL',
    overrideLevels: ['WARN'],
    remediation: {
      class: 'diagnostic',
      guidance:
        'Declare ki-note-type for KB notes; an old note_type or type is renamed by the one-time migration. Reclassify or remove a retired handoff record through the base owner rather than relabelling it; preserve adapter and protocol metadata.'
    },
    audit: { phase: 'INSPECT', run: (context) => context.noteType }
  }
}

const NOTE_2: RubricItem<KbNoteContext> = {
  code: 'NOTE-2',
  title: 'note naming convention',
  description: 'Journal notes are dated and other note names follow the base convention.',
  sources: [KB],
  judgment: {
    scope: 'Sampled notes and the base naming convention.',
    prompt: 'Do note names follow the base-specific naming convention?',
    outcomes: ['conforming', 'rename note', 'convention revision'],
    guidance: 'Apply the base owner’s naming convention without inventing a new taxonomy.'
  },
  verdict: 'mechanical-unbuilt'
}

const NOTE_3: RubricItem<KbNoteContext> = {
  code: 'NOTE-3',
  title: 'source and analysis distinction',
  description:
    'Facts are cited to a source path or reference, and analysis is labelled where the base distinguishes it.',
  sources: [KB],
  judgment: {
    scope: 'Sampled factual and analytical note content and the base convention.',
    prompt: 'Are facts sourced and analysis labelled according to the base convention?',
    outcomes: ['conforming', 'note revision', 'convention revision'],
    guidance: 'Add evidence or labels according to the base convention; do not manufacture sources.'
  },
  verdict: 'judgment'
}

const NOTE_4: RubricItem<KbNoteContext> = {
  code: 'NOTE-4',
  title: 'substantive source mirrors',
  description:
    'Declared source mirrors name one aliased store file in ki-mirrors, an allowed ki-mirror-type, ki-mirror-sha256 checksum syntax and, unless indexed, some body content; an old-form mirror field warns and is not read; fidelity remains judgment.',
  sources: [KB, 'standard-source-mirrors.md'],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Have the base owner reconcile mirror provenance and durable extracts; never open a source store during this audit.'
    },
    audit: { phase: 'INSPECT', run: (context) => context.sourceMirrors }
  },
  judgment: {
    scope: 'Sampled declared source mirrors and the base-owned enrichment record.',
    prompt:
      'Does each extract carry the durable facts a reader would otherwise open the binary for, without private detail of no enduring use? Are fidelity and checksum freshness verified only under base authority?',
    outcomes: ['conforming', 'mirror enrichment', 'not applicable'],
    guidance: 'A minimum word count is a pointer diagnostic, not evidence of source fidelity or authorisation.'
  }
}

export const NOTE: RubricFamily<KbRubricContext, KbNoteContext> = {
  code: 'NOTE',
  title: 'note conventions',
  description: 'Frontmatter mechanics and note-authoring judgment.',
  standard: FRONTMATTER,
  selectContext: (context) => context.notes,
  items: [NOTE_1, NOTE_1A, NOTE_1B, NOTE_1C, NOTE_2, NOTE_3, NOTE_4]
}
