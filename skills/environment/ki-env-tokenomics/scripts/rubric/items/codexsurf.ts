import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import type { CodexEvidenceContext } from '../contexts/codex.ts'
import type { TokenomicsRubricContext } from '../contexts/tokenomics.ts'

const SOURCE = 'standard-runtime-chatgpt.md'
const SURF_1: RubricItem<CodexEvidenceContext> = {
  code: 'CODEXSURF-1',
  title: 'Documented `chatgpt-codex` surfaces are bounded',
  description:
    'Only directly observed selected-repository configuration, instructions, skills, and custom-agent source structure is reported; user-memory and effective-session state are unavailable, and values that may be secret are not emitted.',
  sources: [SOURCE],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Adjust the selected project configuration or document the observed standing surface; hosted conform does not change runtime state.'
    },
    audit: { phase: 'INSPECT', run: (context) => context.notApplicable ?? context.surfaces }
  }
}
const SURF_2: RubricItem<CodexEvidenceContext> = {
  code: 'CODEXSURF-2',
  title: 'Instruction files fit the project-doc cap',
  description:
    "The project instruction file the runtime loads, `AGENTS.override.md` where present and otherwise `AGENTS.md`, stays within the runtime's default `project_doc_max_bytes` of 32 KiB; instruction text beyond it is not loaded.",
  sources: [SOURCE],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance: 'Shorten the instruction files or move detail into skills so the loaded text fits within 32 KiB.'
    },
    audit: { phase: 'INSPECT', run: (context) => context.notApplicable ?? context.cap }
  }
}
export const CODEXSURF: RubricFamily<TokenomicsRubricContext, CodexEvidenceContext> = {
  code: 'CODEXSURF',
  title: '`chatgpt-codex` standing surfaces',
  description: 'Bounded documented `chatgpt-codex` evidence, where the repository selects `chatgpt-codex`.',
  standard: SOURCE,
  selectContext: (context) => context.codex,
  items: [SURF_1, SURF_2]
}
