import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import type { CodexEvidenceContext, CodexRubricContext } from '../contexts/codex.ts'

const SOURCE = 'standard-codex-tokenomics.md'
const SURF_1: RubricItem<CodexEvidenceContext> = {
  code: 'CODEX-SURF-1',
  title: 'Documented Codex surfaces are bounded',
  description:
    'Only directly observed selected-repository Codex configuration, instructions, skills, and custom-agent source structure is reported; user-memory and effective-session state are unavailable, and values that may be secret are not emitted.',
  sources: [SOURCE],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Adjust the selected Codex configuration or document the observed standing surface; hosted conform does not change runtime state.'
    },
    audit: { phase: 'INSPECT', run: (context) => context.surfaces }
  }
}
const SURF_2: RubricItem<CodexEvidenceContext> = {
  code: 'CODEX-SURF-2',
  title: 'Instruction files fit the project-doc cap',
  description:
    "The project instruction file Codex loads, `AGENTS.override.md` where present and otherwise `AGENTS.md`, stays within Codex's default `project_doc_max_bytes` of 32 KiB; instruction text beyond it is not loaded.",
  sources: [SOURCE],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance: 'Shorten the instruction files or move detail into skills so the loaded text fits within 32 KiB.'
    },
    audit: { phase: 'INSPECT', run: (context) => context.cap }
  }
}
export const SURF: RubricFamily<CodexRubricContext, CodexEvidenceContext> = {
  code: 'SURF',
  title: 'Codex standing surfaces',
  description: 'Bounded documented Codex evidence.',
  standard: SOURCE,
  selectContext: (context) => context.codex,
  items: [SURF_1, SURF_2]
}
