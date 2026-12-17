import { existsSync, lstatSync, readFileSync, realpathSync, statSync } from 'node:fs'
import { basename, dirname, extname, join, relative, resolve, sep } from 'node:path'
import type { RubricContextOptions, RubricSession, RubricSubject } from '../../shared/rubric.ts'
import { type ConformDocumentState, createConformDocumentState, createSkillConformState } from './conform.ts'
import { createKiShapeContext, type KiSkillsRubricContext, type TriggerCaseEvidence } from './contexts.ts'
import { parseTriggerCases, TRIGGER_CASES_PATH } from './description-trigger.ts'
import { kiSkillField } from './formats.ts'
import { parseFrontmatter } from './frontmatter.ts'
import { createRefreshContext } from './longevity.ts'
import { filesUnder, type PrivateNames, privateNameHits, readPrivateNames, rosterActors } from './private-names.ts'
import { createSkillRubricContext, frontmatterList, skillDependencyNode } from './skill.ts'
import { discoverSkillDirs, listMarkdownFiles, markdownReachableFromSkill } from './skill-files.ts'
import { unlinkedSkillMentions } from './skill-mentions.ts'
import { stripCode } from './text.ts'

type KiSkillsSubjectScope =
  | 'target'
  | 'invalidSkill'
  | 'skill'
  | 'rubric'
  | 'markdown'
  | 'reference'
  | 'portability'
  | 'general'
  | 'longevity'
  | 'collision'
  | 'ownership'

type KiSkillsSubject = RubricSubject<KiSkillsRubricContext> & {
  scope: KiSkillsSubjectScope
}

/** Applicable rubric families for each kind of evidence subject. */
const KI_SKILLS_SUBJECT_FAMILIES = {
  target: ['LAY'],
  invalidSkill: ['LAY', 'FM'],
  skill: [
    'LAY',
    'FM',
    'NAME',
    'DESC',
    'OPT',
    'SIZE',
    'BODY',
    'SCRIPT',
    'KI-CHECKER',
    'KI-SHAPE',
    'KI-INVOKE',
    'PROC',
    'SKILL-FMT'
  ],
  rubric: ['RUBRIC'],
  markdown: ['LAY', 'KI-LINK'],
  reference: ['LAY', 'KI-LINK', 'REF'],
  portability: ['PORT'],
  general: ['GEN'],
  longevity: ['LONG'],
  collision: ['COLL'],
  ownership: ['KI-SHAPE']
} as const satisfies Record<KiSkillsSubjectScope, readonly string[]>

const rubricSubject = (
  scope: KiSkillsSubjectScope,
  context: KiSkillsRubricContext,
  subject?: string
): KiSkillsSubject => ({
  scope,
  families: KI_SKILLS_SUBJECT_FAMILIES[scope],
  context: () => context,
  ...(subject ? { subject } : {})
})

const markdownSubject = ({
  file,
  reportTarget,
  document,
  reachableFromSkill,
  skillName,
  skillNames
}: {
  file: string
  reportTarget: string
  document?: ConformDocumentState
  reachableFromSkill: boolean | null
  skillName: string
  skillNames: readonly string[]
}): KiSkillsSubject => {
  const isSkill = basename(file) === 'SKILL.md'
  const subject = relative(reportTarget, file)
  const scope = isSkill ? 'markdown' : 'reference'
  const markdown = document?.read() ?? readFileSync(file, 'utf8')
  const text = stripCode(markdown)
  return rubricSubject(
    scope,
    {
      layout: {
        markdown: text,
        sourceMarkdown: markdown,
        subject,
        ...(document ? { writeMarkdown: document.write } : {})
      },
      link: {
        markdown: text,
        relativeTargetExists: (target) => existsSync(resolve(dirname(file), target)),
        unlinkedSkills: unlinkedSkillMentions(markdown, skillName, skillNames)
      },
      references: { lineCount: markdown.split(/\r?\n/).length, content: markdown, reachableFromSkill }
    },
    subject
  )
}

const ownershipCollisions = (directories: readonly string[]): { file: string; skills: string[] }[] => {
  const byFile = new Map<string, Set<string>>()
  for (const directory of directories) {
    const owns = frontmatterList(
      kiSkillField(parseFrontmatter(readFileSync(join(directory, 'SKILL.md'), 'utf8')), 'owns')
    )
    for (const file of owns) {
      if (!byFile.has(file)) byFile.set(file, new Set())
      byFile.get(file)?.add(basename(directory))
    }
  }
  return [...byFile].flatMap(([file, skills]) => (skills.size > 1 ? [{ file, skills: [...skills] }] : []))
}

const isSafeSkillSource = (repository: string, directory: string): boolean => {
  const skillFile = join(directory, 'SKILL.md')
  try {
    const root = realpathSync(repository)
    const resolvedDirectory = realpathSync(directory)
    const directoryState = lstatSync(directory)
    const fileState = lstatSync(skillFile)
    return (
      directoryState.isDirectory() &&
      !directoryState.isSymbolicLink() &&
      fileState.isFile() &&
      !fileState.isSymbolicLink() &&
      (resolvedDirectory === root || resolvedDirectory.startsWith(`${root}${sep}`))
    )
  } catch {
    return false
  }
}

/** The repository's trigger cases file, read once: absent, unreadable, or parsed. */
const readTriggerCases = (repository: string): TriggerCaseEvidence => {
  const path = join(repository, TRIGGER_CASES_PATH)
  if (!existsSync(path)) return { state: 'absent' }
  try {
    return { state: 'read', cases: parseTriggerCases(readFileSync(path, 'utf8')) }
  } catch (error) {
    return { state: 'unreadable', issue: (error as Error).message }
  }
}

/** Build one operation-scoped repository session for the generic KI rubric host. */
export const createKiSkillsSession = ({
  mode,
  repository,
  userHome,
  configuration,
  publication
}: RubricContextOptions): RubricSession<KiSkillsRubricContext> => {
  const reportTarget = repository
  const skillDirectories = discoverSkillDirs(repository).sort()
  const subjects: KiSkillsSubject[] = []
  const documents: ConformDocumentState[] = []

  const target = resolve(repository)
  if (existsSync(target)) {
    const stat = statSync(target)
    const discovered = discoverSkillDirs(target)
    const context: KiSkillsRubricContext = {
      layout: {
        missingSkillRoot: stat.isDirectory() && discovered.length === 0 && !existsSync(join(target, 'SKILL.md')),
        standaloneMarkdownFile: stat.isFile() && extname(target).toLowerCase() === '.md'
      }
    }
    subjects.push(rubricSubject('target', context))
  }

  if (skillDirectories.length === 0) {
    if (subjects.length === 0) {
      const context: KiSkillsRubricContext = { layout: { noSkillsFound: true } }
      subjects.push(rubricSubject('target', context))
    }
    return { subjects, proposal: () => ({ writes: [] }) }
  }

  const declaredNames = readPrivateNames(configuration ?? {})
  const roster = rosterActors(process.env, userHome)
  const privateNames: PrivateNames = {
    ...declaredNames.names,
    actors: [...declaredNames.names.actors, ...roster.actors]
  }
  const namesDeclared = Object.values(declaredNames.names).some((list) => list.length > 0)
  const nameRoot = existsSync(target) && statSync(target).isDirectory() ? target : dirname(target)

  const skillNames = skillDirectories.map((directory) => basename(directory))
  const dependencyGraph = skillDirectories.map((directory) =>
    skillDependencyNode(parseFrontmatter(readFileSync(join(directory, 'SKILL.md'), 'utf8')))
  )

  for (const skillDirectory of skillDirectories) {
    // Each of the skill's other Markdown files has one shared draft in CONFORM, keyed by its absolute path.
    const skillDocuments = new Map<string, ConformDocumentState>()
    const conform =
      mode === 'conform' && isSafeSkillSource(reportTarget, skillDirectory)
        ? createSkillConformState(skillDirectory, reportTarget, (path) =>
            skillDocuments.get(join(skillDirectory, path))
          )
        : undefined
    const skill = createSkillRubricContext(skillDirectory, conform?.capabilities, publication, dependencyGraph)
    const skillSubject = relative(reportTarget, skillDirectory) || '.'
    subjects.push(rubricSubject(skill.validFrontmatter ? 'skill' : 'invalidSkill', skill.context, skillSubject))
    if (conform) documents.push(conform.document)
    if (!skill.validFrontmatter) continue

    if (basename(skillDirectory) === 'ki-skills') subjects.push(rubricSubject('rubric', skill.context, skillSubject))

    const skillFrontmatter = parseFrontmatter(readFileSync(join(skillDirectory, 'SKILL.md'), 'utf8')).values
    const runtimeBinding = skillFrontmatter['ki-runtime-binding'] === true
    // A knowledge skill's graph cards, and its proposals for them, record outside usage, such as each vendor's own
    // words, as attributed evidence.
    const knowledgeSkill = skillFrontmatter['ki-kind'] === 'knowledge'
    const knowledgeGraphFolder = knowledgeSkill ? `${join(skillDirectory, 'knowledge')}${sep}` : null
    const knowledgeProposal = (file: string): boolean =>
      knowledgeSkill && dirname(file) === join(skillDirectory, 'references') && basename(file).endsWith('-proposal.md')

    const referencesDirectory = join(skillDirectory, 'references')
    const reachable = markdownReachableFromSkill(skillDirectory)
    for (const file of listMarkdownFiles(skillDirectory)) {
      const document =
        mode === 'conform'
          ? file === join(skillDirectory, 'SKILL.md')
            ? conform?.document
            : createConformDocumentState(file, reportTarget)
          : undefined
      if (document && document !== conform?.document) {
        documents.push(document)
        skillDocuments.set(file, document)
      }
      subjects.push(
        markdownSubject({
          file,
          reportTarget,
          document,
          reachableFromSkill: dirname(file) === referencesDirectory ? reachable.has(file) : null,
          skillName: basename(skillDirectory),
          skillNames
        })
      )
      const subject = relative(reportTarget, file)
      subjects.push(
        rubricSubject(
          'portability',
          {
            portability: {
              markdown: document?.read() ?? readFileSync(file, 'utf8'),
              subject,
              runtimeBinding,
              attributedSourceMaterial:
                basename(file) === 'sources.md' ||
                (knowledgeGraphFolder !== null && file.startsWith(knowledgeGraphFolder)) ||
                knowledgeProposal(file)
            }
          },
          subject
        )
      )
    }

    const skillFiles = filesUnder(skillDirectory).flatMap((file) => {
      try {
        return [{ file: relative(nameRoot, file), text: readFileSync(file, 'utf8') }]
      } catch {
        return []
      }
    })
    subjects.push(
      rubricSubject(
        'general',
        {
          general: {
            hits: privateNameHits(skillFiles, privateNames, declaredNames.allowed),
            namesDeclared,
            rosterRead: roster.read
          }
        },
        skillSubject
      )
    )

    const sourcesPath = join(skillDirectory, 'references', 'sources.md')
    if (existsSync(sourcesPath)) {
      const context: KiSkillsRubricContext = { longevity: createRefreshContext(readFileSync(sourcesPath, 'utf8')) }
      subjects.push(rubricSubject('longevity', context))
    }
  }

  const collision: KiSkillsRubricContext = {
    collision: {
      targets: skillDirectories.map((directory) => ({
        name: basename(directory),
        description: parseFrontmatter(readFileSync(join(directory, 'SKILL.md'), 'utf8')).keys.get('description') ?? ''
      })),
      triggerCases: readTriggerCases(nameRoot)
    }
  }
  subjects.push(rubricSubject('collision', collision))

  const ownership: KiSkillsRubricContext = {
    shape: createKiShapeContext({ skill: null, ownershipCollisions: ownershipCollisions(skillDirectories) })
  }
  subjects.push(rubricSubject('ownership', ownership))

  return {
    subjects,
    proposal: () => ({
      writes: documents
        .flatMap((document) => {
          const write = document.proposal()
          return write ? [write] : []
        })
        .sort((left, right) => left.path.localeCompare(right.path))
    })
  }
}
