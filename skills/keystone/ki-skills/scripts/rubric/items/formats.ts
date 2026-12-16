import type { AuditOutcome, RubricFamily, RubricItem } from '../../shared/rubric.ts'
import { AUTOMATIC_REMEDIATION } from '../../shared/rubric.ts'
import { type KiSkillsRubricContext, selectKiSkillsContext } from '../contexts/contexts.ts'
import type { SkillFormatsRubricContext } from '../contexts/formats.ts'

// A format's version is a semantic version in which `x` marks any part still moving, as `0.x.x`; a file's version ref
// names the line it follows. An older ref, a UTC time or a Git ref, is not a version line and is left to review.
const VERSION_LINE = /^(?:\d+|x)\.(?:\d+|x)\.(?:\d+|x)$/

/**
 * How a followed version line stands against the format's current one: parts are compared left to right, major,
 * minor, then patch, and the first fixed part that differs decides, as numbers: out of date when the followed part is
 * lower, ahead when higher. An `x` part, in either line, stops the comparison as current. A ref or a current version
 * that is not a version line is not compared.
 */
const versionStanding = (followed: string, current: string): 'current' | 'out-of-date' | 'ahead' | undefined => {
  if (!VERSION_LINE.test(followed) || !VERSION_LINE.test(current)) return undefined
  const mine = followed.split('.')
  const theirs = current.split('.')
  for (let index = 0; index < 3; index++) {
    const part = mine[index] ?? 'x'
    const now = theirs[index] ?? 'x'
    if (part === 'x' || now === 'x') return 'current'
    if (part !== now) return Number(part) > Number(now) ? 'ahead' : 'out-of-date'
  }
  return 'current'
}
const TYPED = /^([a-z][a-z0-9-]*)@(\S+)$/

const notKnowledgeIslands = (context: SkillFormatsRubricContext): readonly AuditOutcome[] | undefined =>
  context.knowledgeIslandsSkill
    ? undefined
    : [{ status: 'NOT_APPLICABLE', message: 'the skill file formats are a convention of the `ki-*` set' }]

const SKILL_FMT_1: RubricItem<SkillFormatsRubricContext> = {
  code: 'SKILL-FMT-1',
  title: 'each skill file names its format in `ki-document-type`',
  description:
    "_Skill files have formats._ `SKILL.md` writes `ki-document-type: skill@<version>` as the field after `name`; each `references/mode-<verb>.md` writes `mode@<version>`, `references/exemplars.md` `exemplars@<version>`, and the generated `references/rubric.md` `rubric@<version>`, the word naming the file's format standard beside this rubric. A file without the field, or naming another word, warns, never fails, while the skills are swept.",
  sources: [
    'standard-formats-skill.md#45-validation',
    'standard-formats-mode.md#44-validation',
    'standard-formats-exemplars.md#44-validation',
    'standard-formats-rubric.md#44-validation'
  ],
  mechanical: {
    level: 'WARN',
    remediation: AUTOMATIC_REMEDIATION,
    audit: {
      phase: 'INSPECT',
      run: (context) => {
        const skipped = notKnowledgeIslands(context)
        if (skipped) return skipped
        const findings: AuditOutcome[] = context.files.flatMap((file) => {
          if (!file.documentType)
            return [
              {
                status: 'VIOLATION' as const,
                message:
                  file.word === 'rubric'
                    ? `${file.path} has no \`ki-document-type\`; regenerate it with \`ki dev skill rubric <skill> --write\``
                    : `${file.path} has no \`ki-document-type\`; its format is \`${file.word}\``
              }
            ]
          const word = TYPED.exec(file.documentType)?.[1]
          return word === file.word
            ? []
            : [
                {
                  status: 'VIOLATION' as const,
                  message: `${file.path} names \`${file.documentType}\`; its format is \`${file.word}@<version>\`, to correct by hand`
                }
              ]
        })
        if (context.documentTypeFollowsName === false)
          findings.push({
            status: 'VIOLATION',
            message: 'SKILL.md: `ki-document-type` is not the field after `name`; move it there'
          })
        return findings.length > 0
          ? findings
          : [{ status: 'PASS', message: `${context.files.length} skill files name their format` }]
      }
    },
    conform: {
      phase: 'NORMALISE',
      // Inserts only a missing field, never replacing a word a file names; a generated rubric is regenerated instead.
      run: (context) => {
        if (!context.knowledgeIslandsSkill) return
        for (const file of context.files) {
          const version = context.standards.get(file.word)
          if (file.documentType || file.word === 'rubric' || !version) continue
          context.addDocumentType?.(file.path, `${file.word}@${version}`)
        }
      }
    }
  }
}

const SKILL_FMT_2: RubricItem<SkillFormatsRubricContext> = {
  code: 'SKILL-FMT-2',
  title: 'each skill file follows its format at its current version',
  description:
    "The version ref in a skill file's `ki-document-type` names the version line of its format standard, the standard's `ki-version`, a semantic version in which `x` marks any part still moving. The file is out of date only when a fixed part of the line it follows differs from the current version, to be brought into line when the file is next changed, or for a rubric when it is next regenerated; a fixed part later than the current one names no version of the format. A time or a commit ref, the older forms, is left to review.",
  sources: ['standard-formats-skill.md#45-validation', 'standard-formats-rubric.md#44-validation'],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        'When the file is next changed, bring it into line with the current format and move its `ki-document-type` up to that version; regenerate a rubric.'
    },
    audit: {
      phase: 'INSPECT',
      run: (context) => {
        const skipped = notKnowledgeIslands(context)
        if (skipped) return skipped
        const findings = context.files.flatMap((file) => {
          const typed = TYPED.exec(file.documentType ?? '')
          const version = context.standards.get(file.word)
          const ref = typed?.[2]
          const standing = version && ref ? versionStanding(ref, version) : undefined
          if (!typed || typed[1] !== file.word || !version || !ref || !standing || standing === 'current') return []
          return [
            {
              status: 'VIOLATION' as const,
              message:
                standing === 'out-of-date'
                  ? `${file.path} is out of date: follows ${file.word}@${ref}, the format is now at ${version}`
                  : `${file.path} names ${file.word}@${ref}, later than the format's current version, ${version}`
            }
          ]
        })
        return findings.length > 0
          ? findings
          : [
              {
                status: 'PASS',
                message: 'every skill file with a version line follows its format at its current version'
              }
            ]
      }
    }
  }
}

const SKILL_FMT_3: RubricItem<SkillFormatsRubricContext> = {
  code: 'SKILL-FMT-3',
  title: "`SKILL.md`'s KI fields carry the `ki-` prefix",
  description:
    'Every top-level field of `SKILL.md` is either one the Agent Skills specification or a runtime defines, which keeps its name, as `name`, `description` and `argument-hint`, or one Knowledge Islands defines, written with the `ki-` prefix. While the skills are swept, the older `requires`, `contributes` and `owns` are read under their `ki-` names and warned on, never failed; a field neither defines warns too.',
  sources: ['standard-formats-skill.md#42-fields', 'standard-formats-skill.md#45-validation'],
  mechanical: {
    level: 'WARN',
    remediation: AUTOMATIC_REMEDIATION,
    audit: {
      phase: 'INSPECT',
      run: (context) => {
        const skipped = notKnowledgeIslands(context)
        if (skipped) return skipped
        const findings: AuditOutcome[] = [
          ...(context.unprefixed.length > 0
            ? [
                {
                  status: 'VIOLATION' as const,
                  message: `SKILL.md: fields without the \`ki-\` prefix, read under their \`ki-\` names: ${context.unprefixed.join(', ')}; CONFORM renames each whose \`ki-\` form is absent`
                }
              ]
            : []),
          ...(context.unknown.length > 0
            ? [
                {
                  status: 'VIOLATION' as const,
                  message: `SKILL.md: fields neither the specification, a runtime nor Knowledge Islands defines: ${context.unknown.join(', ')}; set each in the Knowledge Islands standard first, prefix it, or remove it`
                }
              ]
            : [])
        ]
        return findings.length > 0
          ? findings
          : [{ status: 'PASS', message: "SKILL.md's KI fields carry the `ki-` prefix" }]
      }
    },
    conform: {
      phase: 'NORMALISE',
      // Renames only the three older KI fields, keeping their values; a field whose `ki-` form exists is left alone.
      run: ({ knowledgeIslandsSkill, unprefixed, prefixFields }) => {
        if (knowledgeIslandsSkill && unprefixed.length > 0) prefixFields?.(unprefixed)
      }
    }
  }
}

const SKILL_FMT_4: RubricItem<SkillFormatsRubricContext> = {
  code: 'SKILL-FMT-4',
  title: 'each skill file has its format’s shape',
  description:
    '`SKILL.md` opens its body with an H1 and routes to every reference; a mode file opens with an H1 naming its mode, `Mode <VERB>`, states its preconditions before numbered steps and links the standard it applies rather than restating it; an exemplars file opens with a lead paragraph and holds one exemplar to a heading, each naming the rule it shows.',
  sources: [
    'standard-formats-skill.md#43-shape',
    'standard-formats-mode.md#42-shape',
    'standard-formats-exemplars.md#42-shape'
  ],
  judgment: {
    scope: "The skill's `SKILL.md`, its `references/mode-<verb>.md` files and its `references/exemplars.md`.",
    prompt: "Assess each skill file's shape against its format standard's Shape section.",
    outcomes: ['conforming', 'reshape required'],
    guidance: 'Bring a file to its format when it is next changed.'
  },
  verdict: 'mechanical-unbuilt'
}

export const SKILL_FORMATS: RubricFamily<KiSkillsRubricContext, SkillFormatsRubricContext> = {
  code: 'SKILL-FMT',
  title: 'Skill file formats',
  description:
    "A skill's own files, `SKILL.md`, its mode files, `exemplars.md` and the generated `rubric.md`, follow the format their `ki-document-type` names, at its current version.",
  standard: 'standard-formats-skill.md',
  selectContext: (context: KiSkillsRubricContext) => selectKiSkillsContext(context, 'formats'),
  items: [SKILL_FMT_1, SKILL_FMT_2, SKILL_FMT_3, SKILL_FMT_4]
}
